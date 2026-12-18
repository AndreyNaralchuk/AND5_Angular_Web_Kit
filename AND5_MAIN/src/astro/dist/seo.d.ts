export type ArticleSeo = {
    title: string;
    description: string;
    url: string;
    lang: string;
    date: Date;
    updated?: Date | undefined;
    tags: string[];
    author: string;
};
export declare function buildArticleJsonLd(article: ArticleSeo): Record<string, unknown>;
export declare function serializeJsonLd(data: Record<string, unknown>): string;
export declare function buildCanonicalUrl(pathname: string, site: URL): string;
export declare function formatDate(date: Date, lang: string): string;
