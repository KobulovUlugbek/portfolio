export const experience = [
  {
    company: 'BZ.medien Digital GmbH',
    role: 'Frontend-Entwickler',
    start: '2024-10',
    end: '2026-06',
    location: 'Freiburg im Breisgau',
    technologies: ['WordPress', 'PHP', 'JavaScript', 'Tailwind CSS', 'REST API'],
    summary: 'Frontend-Entwicklung für Medien-, Unternehmens- und Veranstaltungswebsites.',
    details: [
      'Frontend der regionalen Veranstaltungsplattform BZ-Ticket mit responsiven Ansichten, Navigation und wiederverwendbaren Komponenten umgesetzt.',
      'WordPress-Templates und eigene PHP-Erweiterungen entwickelt, darunter mehrstufige Formulare mit Validierung, Upload und dynamischer Preisberechnung.',
      'Externe REST-Schnittstellen angebunden und Recruiting-Daten mit PHP aufbereitet und zwischengespeichert.',
    ],
    projectIds: ['bz-ticket', 'orangebox', 'wzo', 'bz-medien', 'jobstartboerse'],
  },
  {
    company: 'DIGITAL A-TEAM',
    role: 'Frontend-Entwickler',
    start: '2023-11',
    end: '2024-07',
    location: 'Waghäusel · Remote',
    technologies: ['React', 'TypeScript', 'Ant Design', 'GraphQL', 'Figma'],
    summary: 'Komponenten und Frontend-Funktionen für die B2B-Anwendung Vertriebsbutler.',
    details: [
      'Figma-Entwürfe in responsive React-Komponenten mit TypeScript und Ant Design umgesetzt.',
      'GraphQL-Daten in vorhandene Oberflächen eingebunden und an Webprojekten mit VideoAsk und Make mitgewirkt.',
    ],
    projectIds: ['vertriebsbutler'],
  },
] as const;
