import { renderArticleEnd, renderArticleHead, type FrontMatter, type PageLinks } from '@and5/md';

import type { ArticleData } from './schema.ts';

export type ArticleParts = {
    // Breadcrumbs, tags, title, author bar.
    head: string;
    // Description as a big quote with the author.
    end: string;
};

export type ArticlePartsOptions = {
    article: ArticleData;
    // Used when the article has no `author`.
    author: string;
    authorRole?: string | undefined;
    readingMinutes: number;
    // false: the text has its own "# Title".
    hasTitle: boolean;
    links: PageLinks;
};

const NOT_FOR_SEARCH = /<(\w+) class="(and5-toc|and5-article__top|and5-byline|and5-article__author)"/g;

//--------------------------------------------------------------------
//  buildArticleParts / 2026-12-23 / ANa
//--------------------------------------------------------------------
// The HTML around the text of an article. @and5/md makes it: the site and the tool and5-md have the same page design.
export function buildArticleParts(options: ArticlePartsOptions): ArticleParts {
    const { article, readingMinutes, links } = options;
    const role = article.author_role ?? options.authorRole;
    const frontMatter: FrontMatter = {
        title: article.title,
        description: article.description,
        date: article.date.toISOString(),
        tags: article.tags,
        lang: article.lang,
        draft: article.draft,
        author: article.author ?? options.author,
        ...(article.updated === undefined ? {} : { updated: article.updated.toISOString() }),
        ...(article.section === undefined ? {} : { section: article.section }),
        ...(article.section_title === undefined ? {} : { sectionTitle: article.section_title }),
        ...(role === undefined ? {} : { authorRole: role }),
        ...(article.author_initials === undefined ? {} : { authorInitials: article.author_initials }),
        data: {},
    };
    const title = options.hasTitle ? article.title : '';

    return {
        head: hideFromSearch(renderArticleHead({ frontMatter, title, readingMinutes, lang: article.lang, links })),
        end: hideFromSearch(renderArticleEnd(frontMatter, links)),
    };
}

// Pagefind must not index the parts that repeat on each page: contents, tags, author.
export function hideFromSearch(html: string): string {
    return html.replace(NOT_FOR_SEARCH, '<$1 data-pagefind-ignore class="$2"');
}
