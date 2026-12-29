import ftplib
import hashlib
import io
import json
import os
import pathlib
import ssl
import subprocess
import tarfile
import tempfile
import uuid

ROOT = pathlib.Path(os.environ["RUNNER_TEMP"])
BUILD = pathlib.Path("dist")
OUTPUT = ROOT / "portfolio-backup"
PROTECTED = {"boeckh", "join", "jump-and-run", "recorder", "trailerflix"}

def required(name):
    value = os.environ.get(name, "")
    if not value:
        raise RuntimeError(f"Missing required secret: {name}")
    return value

def connect():
    ftp = ftplib.FTP_TLS(context=ssl.create_default_context(), timeout=60, encoding="utf-8")
    ftp.connect(required("FTPS_SERVER"), 21)
    ftp.login(required("FTPS_USERNAME"), required("FTPS_PASSWORD"))
    ftp.prot_p()
    ftp.set_pasv(True)
    ftp.cwd("/")
    return ftp

def entries(ftp, path):
    return [(name, facts) for name, facts in ftp.mlsd(path, facts=["type", "size"]) if name not in {".", ".."} and facts.get("type") not in {"cdir", "pdir"}]

def safe_name(name):
    if not name or name in {".", ".."} or "/" in name or "\\" in name or any(ord(char) < 32 for char in name):
        raise RuntimeError("Unexpected remote filename")
    return name

def fingerprint(path):
    digest = hashlib.sha256()
    with path.open("rb") as file:
        for chunk in iter(lambda: file.read(1024 * 1024), b""):
            digest.update(chunk)
    return digest.hexdigest()

def mirror(ftp, remote, destination, manifest):
    destination.mkdir(parents=True, exist_ok=True)
    for name, facts in entries(ftp, remote):
        safe_name(name)
        child = remote.rstrip("/") + "/" + name
        target = destination / name
        kind = facts.get("type")
        if kind == "dir":
            mirror(ftp, child, target, manifest)
        elif kind == "file":
            with target.open("wb") as file:
                ftp.retrbinary("RETR " + child, file.write)
            expected_size = facts.get("size")
            if expected_size is not None and target.stat().st_size != int(expected_size):
                raise RuntimeError("Remote file size changed during backup")
            manifest[child.lstrip("/")] = {"bytes": target.stat().st_size, "sha256": fingerprint(target)}
        else:
            raise RuntimeError("Unsupported remote entry type: backup aborted")

def compare(build, manifest):
    same, different, missing = 0, 0, 0
    for path in build.rglob("*"):
        if not path.is_file():
            continue
        rel = path.relative_to(build).as_posix()
        if rel not in manifest:
            missing += 1
        elif fingerprint(path) == manifest[rel]["sha256"]:
            same += 1
        else:
            different += 1
    print(f"Build comparison: {same} identical, {different} different, {missing} absent on server.")
    return {"identical": same, "different": different, "missing": missing}

def verify_write(ftp):
    name = "/.portfolio-connection-test-" + uuid.uuid4().hex + ".txt"
    data = b"Portfolio FTPS connection check"
    created = False
    try:
        ftp.storbinary("STOR " + name, io.BytesIO(data))
        created = True
        read = io.BytesIO()
        ftp.retrbinary("RETR " + name, read.write)
        if read.getvalue() != data:
            raise RuntimeError("Read-back verification failed")
    finally:
        if created:
            ftp.delete(name)
    if any(entry == name.lstrip("/") for entry, _ in entries(ftp, "/")):
        raise RuntimeError("Test file was not removed")
    print("FTPS write, read-back and cleanup verified.")

def main():
    key = required("BACKUP_PASSPHRASE")
    if len(key) < 32 or "\n" in key or "\r" in key:
        raise RuntimeError("Backup passphrase must have at least 32 characters and no newline")
    OUTPUT.mkdir(mode=0o700, exist_ok=True)
    ftp = connect()
    try:
        top = {name for name, _ in entries(ftp, "/")}
        if "index.html" not in top or not PROTECTED.issubset(top):
            raise RuntimeError("Unexpected remote root; no files written")
        print("Verified explicit TLS, authenticated FTP session and expected portfolio root.")
        with tempfile.TemporaryDirectory(dir=ROOT) as temp:
            temporary = pathlib.Path(temp)
            webroot = temporary / "webroot"
            manifest = {}
            mirror(ftp, "/", webroot, manifest)
            if not manifest or "index.html" not in manifest:
                raise RuntimeError("Backup missing expected files")
            result = compare(BUILD, manifest)
            manifest_path = temporary / "manifest.json"
            manifest_path.write_text(json.dumps({"files": manifest, "comparison": result}, indent=2), encoding="utf-8")
            archive = temporary / "portfolio.tar.gz"
            with tarfile.open(archive, "w:gz") as tar:
                tar.add(webroot, arcname="webroot")
                tar.add(manifest_path, arcname="manifest.json")
            encrypted = OUTPUT / "portfolio.tar.gz.gpg"
            subprocess.run(
                ["gpg", "--batch", "--yes", "--pinentry-mode", "loopback", "--passphrase-fd", "0", "--symmetric", "--cipher-algo", "AES256", "--s2k-mode", "3", "--s2k-digest-algo", "SHA512", "--s2k-count", "65011712", "--output", str(encrypted), str(archive)],
                input=(key + "\n").encode(),
                check=True,
                stdout=subprocess.DEVNULL,
            )
            if encrypted.stat().st_size == 0:
                raise RuntimeError("Encrypted backup is empty")
            restored = temporary / "verify.tar.gz"
            subprocess.run(
                ["gpg", "--batch", "--yes", "--pinentry-mode", "loopback", "--passphrase-fd", "0", "--output", str(restored), "--decrypt", str(encrypted)],
                input=(key + "\n").encode(),
                check=True,
                stdout=subprocess.DEVNULL,
            )
            if fingerprint(restored) != fingerprint(archive):
                raise RuntimeError("Backup decryption verification failed")
            print(f"Encrypted backup integrity verified: {len(manifest)} files, {sum(x['bytes'] for x in manifest.values())} bytes.")
    finally:
        ftp.quit()

if __name__ == "__main__":
    main()
