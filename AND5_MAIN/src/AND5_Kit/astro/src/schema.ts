import { z } from 'astro/zod';

//--------------------------------------------------------------------
//  ArticleSchema / 2026-12-17 / ANa
//--------------------------------------------------------------------
// Front matter of an article. The build stops when a field is missing or wrong.
export const ArticleSchema = z.object({
    title: z.string().trim().min(1).max(110),
    description: z.string().trim().min(1).max(300),
    date: z.coerce.date(),
    updated: z.coerce.date().optional(),
    tags: z.array(z.string().trim().min(1)).min(1),
    lang: z.enum(['en', 'ru', 'fi']),
    draft: z.boolean().default(false),
    // Breadcrumbs "Blog / <section_title or section>".
    section: z.string().trim().min(1).optional(),
    section_title: z.string().trim().min(1).optional(),
    // Author bar. Without `author`: the author of the site.
    author: z.string().trim().min(1).optional(),
    author_role: z.string().trim().min(1).optional(),
    author_initials: z.string().trim().min(1).max(3).optional(),
});

export type ArticleData = z.infer<typeof ArticleSchema>;
