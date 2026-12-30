import { useEffect, useRef, useState } from 'react';

type Category = 'frontend' | 'fullstack' | 'cms' | 'integration';
type Filter = 'all' | 'frontend' | 'fullstack' | 'cms' | 'integration' | 'employment';

interface Project {
  id: string;
  title: string;
  type: 'personal' | 'employment';
  category: Category;
  label: string;
  summary: string;
  contribution: string;
  technologies: string[];
}

const filters: { id: Filter; label: string }[] = [
  { id: 'all', label: 'Alle' },
  { id: 'frontend', label: 'Frontend' },
  { id: 'fullstack', label: 'Fullstack' },
  { id: 'cms', label: 'WordPress & CMS' },
  { id: 'integration', label: 'Integration' },
  { id: 'employment', label: 'Berufliche Beiträge' },
];

function normalize(value: string) {
  return value.toLocaleLowerCase('de-DE').normalize('NFD').replace(/\p{M}/gu, '');
}

export default function ProjectGallery({ catalog }: { catalog: Project[] }) {
  const [ready, setReady] = useState(false);
  const [filter, setFilter] = useState<Filter>('all');
  const [query, setQuery] = useState('');
  const [active, setActive] = useState<Project | null>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const search = useRef<HTMLInputElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const words = normalize(query.trim()).split(/\s+/u);
  const matches = catalog.filter((project) => {
    const matchesCategory = filter === project.category || (filter === 'cms' && project.technologies.some((technology) => /\b(wordpress|cms)\b/i.test(technology)));
    if (filter !== 'all' && filter !== project.type && !matchesCategory) return false;
    const haystack = normalize([project.title, project.label, project.summary, project.contribution, ...project.technologies].join(' '));
    return words.every((word) => haystack.includes(word));
  });

  useEffect(() => {
    const archive = document.getElementById('projektarchiv');
    if (!archive) return;

    const buttons = archive.querySelectorAll<HTMLButtonElement>('[data-quick]');
    const openQuickView = (event: MouseEvent) => {
      if (!(event.target instanceof Element)) return;
      const button = event.target.closest<HTMLButtonElement>('[data-quick]');
      const project = catalog.find(({ id }) => id === button?.dataset.quick);
      if (!button || !project) return;
      trigger.current = button;
      setActive(project);
    };

    if (typeof dialog.current?.showModal === 'function') {
      buttons.forEach((button) => { button.hidden = false; });
      archive.addEventListener('click', openQuickView);
    }

    setReady(true);
    return () => {
      archive.removeEventListener('click', openQuickView);
      buttons.forEach((button) => { button.hidden = true; });
      archive.querySelectorAll<HTMLElement>('[data-project], [data-project-group]').forEach((element) => { element.hidden = false; });
    };
  }, [catalog]);

  useEffect(() => {
    const archive = document.getElementById('projektarchiv');
    const visible = new Set(matches.map(({ id }) => id));
    const visibleGroups = new Set<string>(matches.map(({ type }) => type));
    archive?.querySelectorAll<HTMLElement>('[data-project]').forEach((card) => {
      card.hidden = !visible.has(card.dataset.project ?? '');
    });
    archive?.querySelectorAll<HTMLElement>('[data-project-group]').forEach((group) => {
      group.hidden = !visibleGroups.has(group.dataset.projectGroup ?? '');
    });
  }, [matches]);

  useEffect(() => {
    if (active && dialog.current && !dialog.current.open) dialog.current.showModal();
  }, [active]);

  function closeQuickView() {
    setActive(null);
    trigger.current?.focus();
    trigger.current = null;
  }

  function resetFilters() {
    setFilter('all');
    setQuery('');
    search.current?.focus();
  }

  return (
    <>
      <div className="archive-controls" hidden={!ready}>
        <div className="filter-row" role="group" aria-label="Projekte filtern">
          {filters.map(({ id, label }) => <button key={id} type="button" aria-pressed={filter === id} onClick={() => setFilter(id)}>{label}</button>)}
        </div>
        <label className="search-label">
          <span>Projekte durchsuchen</span>
          <input ref={search} type="search" placeholder="Name oder Technologie" value={query} onChange={(event) => setQuery(event.target.value)} />
        </label>
      </div>
      {ready && <p className="archive-count" role="status">{matches.length} {matches.length === 1 ? 'Projekt' : 'Projekte'} gefunden</p>}
      {ready && matches.length === 0 && <div className="empty-state">
        <h2>Keine passenden Projekte</h2>
        <p>Ändere den Suchbegriff oder setze die Filter zurück.</p>
        <button type="button" className="button button-outline" onClick={resetFilters}>Filter zurücksetzen</button>
      </div>}
      <dialog ref={dialog} onClose={closeQuickView} className="quick-dialog" aria-labelledby="quick-title">
        {active && <div className="dialog-content">
          <form method="dialog"><button className="button button-outline dialog-close" autoFocus type="submit">Schließen <span aria-hidden="true">×</span></button></form>
          <p className="eyebrow">{active.label}</p>
          <h2 id="quick-title">{active.title}</h2>
          <p>{active.summary}</p>
          <h3>Mein Beitrag</h3>
          <p>{active.contribution}</p>
          <ul className="tags" aria-label="Technologien">{active.technologies.map((technology) => <li key={technology}>{technology}</li>)}</ul>
          <a className="button button-primary" href={`/projekte/${active.id}/`}>Projektseite öffnen <span aria-hidden="true">↗</span></a>
        </div>}
      </dialog>
    </>
  );
}
