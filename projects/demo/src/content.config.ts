import { ArticleSchema } from '@and5/astro/schema';
import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';

// One article is one folder: <slug>/index.md and its images.
export const collections = {
    blog: defineCollection({
        loader: glob({ base: './src/content/blog', pattern: '**/index.{md,mdx}' }),
        schema: ArticleSchema,
    }),
};
