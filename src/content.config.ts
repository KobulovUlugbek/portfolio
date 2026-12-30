import { defineCollection } from "astro:content";
import { glob } from "astro/loaders";
import { z } from "astro/zod";

const projects = defineCollection({
  loader: glob({ pattern: "**/*.mdx", base: "./src/content/projects" }),
  schema: z.object({
    title: z.string().min(3),
    summary: z.string().min(20),
    projectType: z.enum(["personal", "employment"]),
    category: z.enum(["frontend", "fullstack", "cms", "integration"]),
    company: z.string().optional(),
    role: z.string(),
    myContribution: z.string(),
    technologies: z.array(z.string()).min(1),
    published: z.boolean().default(false),
    featured: z.boolean().default(false),
    archived: z.boolean().default(false),
    order: z.number().int().default(999),
    preview: z.string().optional(),
    screenshot: z.string().optional(),
    screenshotAlt: z.string().optional(),
    gallery: z.array(z.object({ file: z.string(), alt: z.string(), caption: z.string() })).default([]),
    previewType: z.enum(["original-illustration", "owner-image", "none"]).default("original-illustration"),
    repositoryUrl: z.string().url().optional(),
    demoUrl: z.string().url().optional(),
    demoVerified: z.boolean().default(false),
    officialUrl: z.string().url().optional(),
    officialUrlVerified: z.boolean().default(false),
    sourceBasis: z.string().optional(),
  }),
});

export const collections = { projects };
