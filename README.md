# Ulugbek Kobulov · Entwicklerportfolio

Statische Website mit Astro, TypeScript, Tailwind CSS 4, lokalen Schriften und einer React-Insel für Projektfilter, Suche und Kurzansicht. Die Projektkarten und alle Detailseiten stehen als HTML zur Verfügung.

## Lokal starten

Node.js ab 22.12 und npm verwenden. Die exakten Paketversionen stehen in `package-lock.json`.

```sh
npm ci
npm run dev
npm run typecheck
npm run build
npm run preview
```

## Inhalte bearbeiten

- **Projekte** · Eine `.mdx`-Datei in `src/content/projects/` ergänzen. Der Dateiname bestimmt den URL-Slug. `published` aktiviert die Seite, `order` bestimmt die Reihenfolge, `archived` markiert frühere Arbeiten. Die Auswahl auf der Startseite steht in `src/pages/index.astro`. `CONTENT_SEED.json` enthält die ursprünglichen V5-Inhalte als Referenz.
- **Verlinkungen** · Öffentliche Projekt-Repositories über `repositoryUrl` hinterlegen. Demos und offizielle Websites werden nur bei gesetztem `demoVerified` bzw. `officialUrlVerified` verlinkt.
- **Profil und Stationen** · `src/data/` pflegen. Das Porträt in `src/assets/ulugbek-portrait.webp`, Projektillustrationen und Originalscreenshots in `src/assets/projects/` und das Vorschaubild in `public/og-portfolio.jpg` austauschen. Die Farbwerte stehen in `src/styles/tokens.css`.
- **Rechtliche Texte** · Die Originaltexte stehen in `src/content/legal/impressum.html` und `src/content/legal/datenschutz.html`. Hinweise zur Übernahme stehen in `BEFORE_PUBLISHING.md`.

## Statisch hosten

Nach Abschluss der offenen Veröffentlichungspunkte `npm run build` ausführen und `dist/` beim statischen Hoster als Webroot verwenden. Verzeichnis-URLs sollen ihre `index.html` ausliefern, unbekannte Adressen `404.html` mit HTTP 404. Die Domain beim Hoster zuordnen, DNS und HTTPS prüfen und gegebenenfalls Weiterleitungen für bestehende öffentliche URLs einrichten.

Nach dem Start die Domain in der Google Search Console bestätigen, `/sitemap-index.xml` einreichen und die Startseite sowie wichtige Projektseiten zur Indexierung anfragen.
