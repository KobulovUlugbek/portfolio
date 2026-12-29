import { getCollection } from "astro:content";

export async function getPublishedProjects() {
  const entries = await getCollection("projects", ({ data }) => data.published);
  return entries.sort((a, b) => a.data.order - b.data.order || a.data.title.localeCompare(b.data.title, "de"));
}

export async function getFeaturedProjects() {
  const projects = await getPublishedProjects();
  return projects.filter(({ data }) => data.featured);
}

export function getSafeProjectLinks(data: {
  repositoryUrl?: string;
  demoUrl?: string;
  demoVerified: boolean;
  officialUrl?: string;
  officialUrlVerified: boolean;
}) {
  return {
    repositoryUrl: data.repositoryUrl,
    demoUrl: data.demoVerified ? data.demoUrl : undefined,
    officialUrl: data.officialUrlVerified ? data.officialUrl : undefined,
  };
}

export const categoryLabels = {
  frontend: 'Frontend',
  fullstack: 'Fullstack',
  cms: 'CMS',
  integration: 'Integration',
} as const;

export function projectLabel(data: {
  projectType: 'personal' | 'employment';
  category: keyof typeof categoryLabels;
  company?: string;
}) {
  return data.projectType === 'employment'
    ? ['Beruflicher Beitrag', data.company].filter(Boolean).join(' · ')
    : `Eigenes Projekt · ${categoryLabels[data.category]}`;
}
