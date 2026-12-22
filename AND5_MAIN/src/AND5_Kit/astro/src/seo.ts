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

// schema.org data of an article for search engines.
export function buildArticleJsonLd(article: ArticleSeo): Record<string, unknown> {
    return {
        '@context': 'https://schema.org',
        '@type': 'BlogPosting',
        headline: article.title,
        description: article.description,
        url: article.url,
        mainEntityOfPage: article.url,
        inLanguage: article.lang,
        datePublished: article.date.toISOString(),
        dateModified: (article.updated ?? article.date).toISOString(),
        author: { '@type': 'Person', name: article.author },
        ...(article.tags.length > 0 ? { keywords: article.tags.join(', ') } : {}),
    };
}

// JSON for <script type="application/ld+json">. "<" is escaped: a title with "</script>" must not end the script.
export function serializeJsonLd(data: Record<string, unknown>): string {
    return JSON.stringify(data).replace(/</g, '\\u003c');
}

// "/blog/a/" + "https://andrey.fi" -> "https://andrey.fi/blog/a/". Query and hash are not part of the address.
export function buildCanonicalUrl(pathname: string, site: URL): string {
    const url = new URL(pathname, site);
    url.search = '';
    url.hash = '';

    return url.href;
}

// "2026-12-17" in the form of the language, always the same day in each time zone.
// `medium` is the short form for cards: "Dec 17, 2026".
export function formatDate(date: Date, lang: string, dateStyle: 'long' | 'medium' = 'long'): string {
    return new Intl.DateTimeFormat(lang, { dateStyle, timeZone: 'UTC' }).format(date);
}
