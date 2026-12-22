import { slug } from 'github-slugger';

import { getLabels, type Labels } from './labels.ts';
import type { FrontMatter, MdHeading, MdResult } from './types.ts';

export type PageOptions = {
    // Language for <html lang>, when the front matter has no `lang`.
    lang: string;
    cssHref: string;
    // '' = no script. Used only when the page has diagrams.
    mermaidHref: string;
    hasToc: boolean;
    // Home page of the site, for example "https://andrey.fi/" or "../index.html".
    // Links of the breadcrumbs ("#shelves", "#shelf-<section>"), of the tags ("#shelf-<tag>"), of the author
    // and the footer ("#shelves", "#projects"). '' = the same texts without links, no footer.
    siteHref?: string;
    // Name in the footer: "© 2026 <siteName>".
    siteName?: string;
};

const ARROW =
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>';
const FIRST_H1 = /<h1\b[^>]*>[\s\S]*?<\/h1>\n?/;

// Theme that the user selected on the home page of the site: localStorage "and5-theme" = "light" or "dark".
// No value: the theme of the system. tokens.css reads <html data-theme>. A change in another tab comes at once.
export const THEME_KEY = 'and5-theme';
const THEME_SCRIPT = `{
  const apply = (theme) => {
    if (theme === 'light' || theme === 'dark') document.documentElement.dataset.theme = theme;
    else delete document.documentElement.dataset.theme;
  };
  try { apply(localStorage.getItem('${THEME_KEY}')); } catch {}
  addEventListener('storage', (e) => { if (e.key === '${THEME_KEY}') apply(e.newValue); });
}`;

//--------------------------------------------------------------------
//  renderPage / 2026-12-17 / ANa
//--------------------------------------------------------------------
// A complete HTML file around the article. It works from the disk, without a server and without a network.
// Order: contents bar, head (breadcrumbs, tags, title, author bar), text, description as a big quote, footer of the site.
export function renderPage(result: MdResult, options: PageOptions): string {
    const { frontMatter } = result;
    const lang = frontMatter.lang ?? options.lang;
    const labels = getLabels(lang);
    const site = options.siteHref ?? '';
    const head = [
        '<meta charset="utf-8">',
        '<meta name="viewport" content="width=device-width, initial-scale=1">',
        `<title>${escapeHtml(result.title)}</title>`,
    ];

    if (frontMatter.description !== undefined) {
        head.push(`<meta name="description" content="${escapeHtml(frontMatter.description)}">`);
    }
    // Before the CSS: the page does not flash in the other theme.
    head.push(`<script>\n${THEME_SCRIPT}\n</script>`, `<link rel="stylesheet" href="${escapeHtml(options.cssHref)}">`);

    // An own "# Title" of the text goes into the head, above the author bar.
    const hasOwnTitle = result.headings.some((heading) => heading.depth === 1);
    const ownTitle = hasOwnTitle ? (FIRST_H1.exec(result.html)?.[0].trim() ?? '') : '';
    const html = ownTitle === '' ? result.html : result.html.replace(FIRST_H1, '');
    const title = ownTitle === '' ? `<h1>${escapeHtml(result.title)}</h1>` : ownTitle;
    const toc = options.hasToc ? renderToc(result.headings, lang) : '';
    // The main thought of the article (description): a big quote at the end, after the footnotes.
    const lead =
        frontMatter.description === undefined
            ? ''
            : `<p class="a5-article__lead">${escapeHtml(frontMatter.description)}</p>`;
    const hasCode = html.includes('class="a5-code"');
    const scripts = [
        ...(toc === '' ? [] : [`<script>\n${tocScript(labels)}\n</script>`]),
        ...(hasCode ? [`<script>\n${copyScript(labels)}\n</script>`] : []),
        ...(result.hasMermaid && options.mermaidHref !== ''
            ? [
                  `<script src="${escapeHtml(options.mermaidHref)}"></script>`,
                  '<script>mermaid.initialize({ startOnLoad: true });</script>',
              ]
            : []),
    ];

    return [
        '<!DOCTYPE html>',
        `<html lang="${escapeHtml(lang)}">`,
        '<head>',
        ...head,
        '</head>',
        '<body>',
        '<main class="a5-article">',
        ...[toc, renderHead(result, title, labels, lang, site), html, lead].filter((part) => part !== ''),
        '</main>',
        ...(site === '' ? [] : [renderFooter(labels, site, options.siteName ?? '')]),
        ...scripts,
        '</body>',
        '</html>',
        '',
    ].join('\n');
}

// Table of contents from the headings of level 2 and 3. '' when there are fewer than two.
// A bar that stays at the top of the window: it shows the current section; a click opens the list.
// Level 2 has the numbers 01, 02 ..., level 3 has none.
export function renderToc(headings: MdHeading[], lang: string): string {
    const items = headings.filter((heading) => heading.depth === 2 || heading.depth === 3);

    if (items.length < 2) {
        return '';
    }

    const title = escapeHtml(getLabels(lang).contents);
    let number = 0;
    const lines = items.map((item) => {
        const text = item.depth === 2 ? String(++number).padStart(2, '0') : '';

        return (
            `<li class="a5-toc__item a5-toc__item--${item.depth}"><a href="#${escapeHtml(item.slug)}">` +
            `<span class="a5-toc__num">${text}</span>${escapeHtml(item.text)}</a></li>`
        );
    });

    return [
        '<details class="a5-toc">',
        `<summary class="a5-toc__title"><span class="a5-toc__label"><span class="a5-toc__num" hidden></span><span class="a5-toc__text">${title}</span></span>${ARROW}</summary>`,
        `<nav aria-label="${title}">`,
        '<ul>',
        ...lines,
        '</ul>',
        '</nav>',
        '</details>',
    ].join('\n');
}

export function escapeHtml(text: string): string {
    return text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

function renderHead(result: MdResult, title: string, labels: Labels, lang: string, site: string): string {
    return [
        '<header class="a5-article__head">',
        renderTop(result.frontMatter, labels, site),
        title,
        renderByline(result, labels, lang, site),
        '</header>',
    ]
        .filter((part) => part !== '')
        .join('\n');
}

// Breadcrumbs "Blog / <section>" at the left, tags at the right. '' without section and tags.
function renderTop(frontMatter: FrontMatter, labels: Labels, site: string): string {
    const parts: string[] = [];

    if (frontMatter.section !== undefined) {
        const section = frontMatter.sectionTitle ?? frontMatter.section;
        parts.push(
            '<div class="a5-article__where">',
            `<nav class="a5-crumbs" aria-label="${escapeHtml(labels.path)}">` +
                link(site, '#shelves', labels.blog, '') +
                '<span aria-hidden="true">/</span>' +
                link(site, '#shelf-' + slug(frontMatter.section), section, '') +
                '</nav>',
            '</div>',
        );
    }

    if (frontMatter.tags.length > 0) {
        const tags = frontMatter.tags.map((tag) => `<li>${link(site, '#shelf-' + slug(tag), tag, '')}</li>`);
        parts.push(`<ul class="a5-tags" aria-label="${escapeHtml(labels.tags)}">`, ...tags, '</ul>');
    }

    return parts.length === 0 ? '' : ['<div class="a5-article__top">', ...parts, '</div>'].join('\n');
}

// Author at the left (circle with initials, name, role), date and reading time at the right. '' without both.
function renderByline(result: MdResult, labels: Labels, lang: string, site: string): string {
    const { frontMatter } = result;
    const author = frontMatter.author;

    if (author === undefined && frontMatter.date === undefined) {
        return '';
    }

    const lines = ['<div class="a5-byline">'];

    if (author !== undefined) {
        const initials = frontMatter.authorInitials ?? getInitials(author);
        lines.push(
            '<div class="a5-byline__author">',
            `<span class="a5-byline__avatar" aria-hidden="true">${escapeHtml(initials)}</span>`,
            '<div class="a5-byline__who">',
            link(site, '', author, 'a5-byline__name'),
            ...(frontMatter.authorRole === undefined
                ? []
                : [`<p class="a5-byline__role">${escapeHtml(frontMatter.authorRole)}</p>`]),
            '</div>',
            '</div>',
        );
    }

    const minutes = `<span>${result.readingMinutes} ${escapeHtml(labels.minutes)}</span>`;

    if (frontMatter.date === undefined) {
        lines.push(`<p class="a5-byline__meta">${minutes}</p>`);
    } else {
        const day = frontMatter.date.slice(0, 10);
        lines.push(
            `<p class="a5-byline__meta"><time datetime="${day}">${escapeHtml(formatDay(day, lang))}</time>` +
                `<span class="a5-byline__dot" aria-hidden="true">·</span>${minutes}</p>`,
        );
    }
    lines.push('</div>');

    return lines.join('\n');
}

function renderFooter(labels: Labels, site: string, siteName: string): string {
    const copyright = `© ${new Date().getUTCFullYear()}${siteName === '' ? '' : ' ' + siteName}`;

    return [
        '<footer class="a5-footer">',
        link(site, '#shelves', labels.articles, ''),
        link(site, '#projects', labels.projects, ''),
        link(site, '', labels.search, ''),
        `<span>${escapeHtml(copyright)}</span>`,
        '</footer>',
    ].join('\n');
}

// A link to the site, or the same text in a <span> when the site is not known.
function link(site: string, hash: string, text: string, className: string): string {
    const attribute = className === '' ? '' : ` class="${className}"`;

    return site === ''
        ? `<span${attribute}>${escapeHtml(text)}</span>`
        : `<a${attribute} href="${escapeHtml(site + hash)}">${escapeHtml(text)}</a>`;
}

// "Андрей Наральчук" -> "АН". Letters, not UTF-16 parts.
function getInitials(name: string): string {
    return name
        .split(/\s+/)
        .filter((word) => word !== '')
        .slice(0, 2)
        .map((word) => [...word][0] ?? '')
        .join('')
        .toUpperCase();
}

// "2026-12-12" -> "12 дек. 2026 г." (ru), "Dec 12, 2026" (en). An unknown language gives the date as it is.
function formatDay(day: string, lang: string): string {
    try {
        return new Intl.DateTimeFormat(lang, {
            day: 'numeric',
            month: 'short',
            year: 'numeric',
            timeZone: 'UTC',
        }).format(new Date(day + 'T00:00:00Z'));
    } catch {
        return day;
    }
}

// Contents bar: the current section in the bar (aria-current in the list), a line of the read part of the article,
// a click on an item closes the list.
function tocScript(labels: Labels): string {
    return `{
  const toc = document.querySelector('.a5-toc');
  const article = document.querySelector('.a5-article');
  const links = [...toc.querySelectorAll('nav a')];
  const heads = links.map((a) => document.getElementById(decodeURIComponent(a.hash.slice(1))));
  const titleNum = toc.querySelector('summary .a5-toc__num');
  const titleText = toc.querySelector('summary .a5-toc__text');
  const progress = document.createElement('div');
  progress.className = 'a5-toc__progress';
  progress.setAttribute('aria-hidden', 'true');
  // In <summary>: a closed <details> does not draw its other content.
  toc.querySelector('summary').append(progress);
  // A subsection has no number: the number of the section above it.
  let lastNum = '';
  const nums = links.map((a) => (lastNum = a.querySelector('.a5-toc__num').textContent || lastNum));
  let shown = -2;
  const update = () => {
    // A section is current when its heading is above one third of the window.
    const line = Math.max(toc.getBoundingClientRect().bottom + 40, innerHeight / 3);
    let current = -1;
    // At the end of the page the last sections do not reach one third: the current one is the last visible one.
    const atEnd = innerHeight + scrollY >= document.documentElement.scrollHeight - 1;
    heads.forEach((h, i) => { if (h && h.getBoundingClientRect().top <= (atEnd ? innerHeight : line)) current = i; });
    if (current !== shown) {
      shown = current;
      links.forEach((a, i) => a.toggleAttribute('aria-current', i === current));
      titleNum.hidden = current < 0;
      titleNum.textContent = current < 0 ? '' : nums[current];
      titleText.textContent = current < 0 ? ${JSON.stringify(labels.contents)} : links[current].lastChild.textContent;
    }
    // Read: 0 % = start of the article at the top of the window, 100 % = its end at the bottom.
    const box = article.getBoundingClientRect();
    const range = box.height - innerHeight;
    const part = atEnd || range <= 0 ? 1 : -box.top / range;
    progress.style.width = (Math.min(1, Math.max(0, part)) * 100).toFixed(2) + '%';
  };
  addEventListener('scroll', update, { passive: true });
  addEventListener('resize', update);
  update();
  toc.querySelector('nav').addEventListener('click', (e) => { if (e.target.closest('a')) toc.open = false; });
}`;
}

// "Copy" button in each code block, the same as CodeCopy.astro of @and5/astro. No Clipboard API: no button.
function copyScript(labels: Labels): string {
    return `if (navigator.clipboard !== undefined) {
  const copy = ${JSON.stringify(labels.copy)};
  const copied = ${JSON.stringify(labels.copied)};
  const icon = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="9" y="9" width="12" height="12" rx="2"/><path d="M5 15H4a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h10a1 1 0 0 1 1 1v1"/></svg>';
  const done = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m5 12 5 5 9-10"/></svg>';
  for (const figure of document.querySelectorAll('.a5-code')) {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'a5-code__copy';
    const show = (svg, text) => { button.innerHTML = svg + '<span aria-live="polite">' + text + '</span>'; };
    show(icon, copy);
    let timer = 0;
    button.addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(figure.querySelector('code')?.textContent ?? '');
        show(done, copied);
        button.dataset.done = '';
        clearTimeout(timer);
        timer = setTimeout(() => { show(icon, copy); delete button.dataset.done; }, 2000);
      } catch (ex) {
        console.error('Clipboard write failed', ex);
      }
    });
    figure.append(button);
  }
}`;
}
