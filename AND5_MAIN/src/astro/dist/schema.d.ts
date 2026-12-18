import { z } from 'astro/zod';
export declare const ArticleSchema: z.ZodObject<{
    title: z.ZodString;
    description: z.ZodString;
    date: z.ZodCoercedDate<unknown>;
    updated: z.ZodOptional<z.ZodCoercedDate<unknown>>;
    tags: z.ZodArray<z.ZodString>;
    lang: z.ZodEnum<{
        en: "en";
        ru: "ru";
        fi: "fi";
    }>;
    draft: z.ZodDefault<z.ZodBoolean>;
}, z.core.$strip>;
export type ArticleData = z.infer<typeof ArticleSchema>;
