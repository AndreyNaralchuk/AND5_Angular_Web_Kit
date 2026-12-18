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
});

export type ArticleData = z.infer<typeof ArticleSchema>;
