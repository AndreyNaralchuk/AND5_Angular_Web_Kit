type ArticleEntry = {
    data: {
        date: Date;
        draft: boolean;
        tags: string[];
    };
};
export type TagPage<T> = {
    slug: string;
    name: string;
    articles: T[];
};
export declare function selectArticles<T extends ArticleEntry>(entries: T[], withDrafts: boolean): T[];
export declare function listTags<T extends ArticleEntry>(articles: T[]): TagPage<T>[];
export declare function getTagSlug(name: string): string;
export {};
