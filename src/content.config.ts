import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const mods = defineCollection({
  loader: glob({ pattern: '*.md', base: './src/content/mods' }),
  schema: z.object({
    title: z.string(),
    summary: z.string().optional(),
  }),
});

const guides = defineCollection({
  loader: glob({ pattern: '*.md', base: './src/content/guides' }),
  schema: z.object({
    title: z.string(),
    description: z.string(),
    order: z.number().int().default(100),
    category: z.string().default('Guide'),
  }),
});

export const collections = { mods, guides };
