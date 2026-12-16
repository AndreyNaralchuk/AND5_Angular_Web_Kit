import { getLabels } from './labels.ts';
import type { MdHeading, MdResult } from './types.ts';

export type PageOptions = {
    // Language for <html lang>, when the front matter has no `lang`.
    lang: string;
    cssHref: string;
    // '' = no script. Used only when the page has diagrams.
    mermaidHref: string;
    hasToc: boolean;
};

//--------------------------------------------------------------------
//  renderPage / 2026-12-17 / ANa
//--------------------------------------------------------------------
// A complete HTML file around the article. It works from the disk, without a server and without a network.
export function renderPage(result: MdResult, options: PageOptions): string {
    const { frontMatter } = result;
    const lang = frontMatter.lang ?? options.lang;
    const hasOwnTitle = result.headings.some((heading) => heading.depth === 1);
    const head = [
        '<meta charset="utf-8">',
        '<meta name="viewport" content="width=device-width, initial-scale=1">',
        `<title>${escapeHtml(result.title)}</title>`,
    ];
    const body: string[] = [];

    if (frontMatter.description !== undefined) {
        head.push(`<meta name="description" content="${escapeHtml(frontMatter.description)}">`);
    }
    head.push(`<link rel="stylesheet" href="${escapeHtml(options.cssHref)}">`);

    if (!hasOwnTitle) {
        body.push(`<h1>${escapeHtml(result.title)}</h1>`);
    }

    if (frontMatter.date !== undefined) {
        const day = frontMatter.date.slice(0, 10);
        body.push(`<p class="a5-article__meta"><time datetime="${day}">${day}</time></p>`);
    }

    const toc = options.hasToc ? renderToc(result.headings, lang) : '';

    // The contents stand after the title, also when the title is in the Markdown text.
    if (hasOwnTitle) {
        body.push(result.html.replace('</h1>', () => '</h1>\n' + toc));
    } else {
        body.push(toc, result.html);
    }

    const scripts =
        result.hasMermaid && options.mermaidHref !== ''
            ? [
                  `<script src="${escapeHtml(options.mermaidHref)}"></script>`,
                  '<script>mermaid.initialize({ startOnLoad: true });</script>',
              ]
            : [];

    return [
        '<!DOCTYPE html>',
        `<html lang="${escapeHtml(lang)}">`,
        '<head>',
        ...head,
        '</head>',
        '<body>',
        '<main class="a5-article">',
        ...body.filter((part) => part !== ''),
        '</main>',
        ...scripts,
        '</body>',
        '</html>',
        '',
    ].join('\n');
}

// Table of contents from the headings of level 2 and 3. '' when there are fewer than two.
export function renderToc(headings: MdHeading[], lang: string): string {
    const items = headings.filter((heading) => heading.depth === 2 || heading.depth === 3);

    if (items.length < 2) {
        return '';
    }

    const title = escapeHtml(getLabels(lang).contents);
    const lines = items.map(
        (item) =>
            `<li class="a5-toc__item a5-toc__item--${item.depth}"><a href="#${escapeHtml(item.slug)}">${escapeHtml(item.text)}</a></li>`,
    );

    return [
        `<nav class="a5-toc" aria-label="${title}">`,
        `<p class="a5-toc__title">${title}</p>`,
        '<ul>',
        ...lines,
        '</ul>',
        '</nav>',
    ].join('\n');
}

export function escapeHtml(text: string): string {
    return text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}
