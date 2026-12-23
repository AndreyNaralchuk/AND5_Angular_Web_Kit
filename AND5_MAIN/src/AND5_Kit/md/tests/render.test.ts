import { readFileSync } from 'node:fs';
import path from 'node:path';

import type { Element } from 'hast';
import rehypeParse from 'rehype-parse';
import { createCssVariablesTheme } from 'shiki/core';
import { unified } from 'unified';
import { visit } from 'unist-util-visit';
import { describe, expect, it } from 'vitest';

import * as browserHighlight from '../src/highlight.browser.ts';
import * as nodeHighlight from '../src/highlight.ts';
import { renderMarkdown, renderPage, renderToc, type MdWarningRule } from '../src/index.ts';

async function rulesOf(source: string): Promise<MdWarningRule[]> {
    return (await renderMarkdown(source)).warnings.map((warning) => warning.rule);
}

describe('front matter', () => {
    it('gives the typed fields and keeps unknown ones', async () => {
        const { frontMatter, warnings } = await renderMarkdown(
            '---\ntitle: T\ndate: 2026-12-17\ntags: [a, b]\ndraft: true\nown: 5\n---\nText',
        );

        expect(frontMatter).toMatchObject({ title: 'T', date: '2026-12-17', tags: ['a', 'b'], draft: true });
        expect(frontMatter.data['own']).toBe(5);
        expect(warnings).toEqual([]);
    });

    it('gives the fields of the head', async () => {
        const { frontMatter, warnings } = await renderMarkdown(
            '---\nsection: ai\nsection_title: ИИ\nauthor: A B\nauthor_role: R\nauthor_initials: X\n---\nText',
        );

        expect(frontMatter).toMatchObject({
            section: 'ai',
            sectionTitle: 'ИИ',
            author: 'A B',
            authorRole: 'R',
            authorInitials: 'X',
        });
        expect(warnings).toEqual([]);
        expect((await renderMarkdown('---\nauthor: 5\n---\nText')).warnings[0]?.message).toBe(
            '"author" must be a text',
        );
    });

    it('reports wrong fields and leaves them out', async () => {
        const { frontMatter, warnings } = await renderMarkdown('---\ntitle: 5\ndate: 2026-02-31\ntags: a\n---\nText');

        expect(frontMatter.title).toBeUndefined();
        expect(frontMatter.date).toBeUndefined();
        expect(warnings.map((warning) => warning.rule)).toEqual(['front-matter', 'front-matter', 'front-matter']);
    });

    it('handles a wrong "draft" value as a draft', async () => {
        const { frontMatter } = await renderMarkdown('---\ndraft: "yes"\n---\nText');

        expect(frontMatter.draft).toBe(true);
    });

    it('throws for broken YAML', async () => {
        await expect(renderMarkdown('---\ntitle: "a\n---\nText')).rejects.toThrow('Front matter is not valid YAML');
        await expect(renderMarkdown('---\njust text\n---\nText')).rejects.toThrow('Front matter must have lines');
    });

    it('accepts an empty block, a BOM and an empty file', async () => {
        expect((await renderMarkdown('---\n---\nText')).html).toBe('<p>Text</p>');
        expect((await renderMarkdown('\uFEFF---\ntitle: T\n---\nText')).title).toBe('T');
        expect((await renderMarkdown('\uFEFF# T')).title).toBe('T');
        expect((await renderMarkdown('')).html).toBe('');
    });
});

describe('title', () => {
    it('comes from the front matter, then the first h1, then the file name', async () => {
        expect((await renderMarkdown('---\ntitle: A\n---\n# B')).title).toBe('A');
        expect((await renderMarkdown('## C\n\n# B')).title).toBe('B');
        expect((await renderMarkdown('Text', {}, 'folder/my-page.md')).title).toBe('my-page');
    });
});

// Reads the HTML as a browser does: text inside an attribute is not a tag.
function readElements(html: string): Element[] {
    const elements: Element[] = [];
    visit(unified().use(rehypeParse, { fragment: true }).parse(html), 'element', (element) => {
        elements.push(element);
    });

    return elements;
}

const BAD_TAGS = ['script', 'svg', 'math', 'iframe', 'object', 'base', 'meta', 'style', 'noscript'];

describe('safe HTML', () => {
    const attacks = [
        '<script>alert(1)</script>',
        '<img src=x onerror=alert(1) alt=x>',
        '<a href="  javascript:alert(1)">x</a>',
        '<a href="java&#115;cript:alert(1)">x</a>',
        '[x](<javascript:alert(1)>)',
        '<svg onload=alert(1)></svg>',
        '<math><mtext><script>alert(1)</script></mtext></math>',
        '<iframe srcdoc="<script>alert(1)</script>"></iframe>',
        '<object data="x"></object>',
        '<div style="position:fixed">x</div>',
        '<base href="https://example.com">',
        '<meta http-equiv="refresh" content="0">',
        '<noscript><p title="</noscript><img src=x onerror=alert(1)>">',
        '```ts title="<script>alert(1)</script>"\na\n```',
        '```mermaid\n<script>alert(1)</script>\n```',
    ];

    it.each(attacks)('%s', async (source) => {
        const { html } = await renderMarkdown(source);

        for (const element of readElements(html)) {
            expect(BAD_TAGS).not.toContain(element.tagName);

            for (const [name, value] of Object.entries(element.properties)) {
                expect(name).not.toMatch(/^(?:on.*|style|srcDoc)$/i);
                expect(name === 'href' || name === 'src' ? String(value) : '').not.toMatch(/^\s*javascript:/i);
            }
        }
    });

    it('keeps the HTML in the mode "trusted"', async () => {
        const { html, warnings } = await renderMarkdown('<div style="color:red">x</div>', { html: 'trusted' });

        expect(html).toBe('<div style="color:red">x</div>');
        expect(warnings).toEqual([]);
    });
});

describe('code blocks', () => {
    it('never use style attributes: a strict Content-Security-Policy blocks them', async () => {
        for (const lang of ['ts', 'php', 'css', 'json', 'diff', 'markdown', 'sql', 'html']) {
            const { html } = await renderMarkdown('```' + lang + '\n// **a** "b" <i>1</i>\n+ x\n```');
            expect(html, lang).not.toContain('style=');
        }
    });

    it('keep the text unchanged', async () => {
        const text = 'if (a < b && c) {\n\treturn "&amp;";\n}';
        const { html } = await renderMarkdown('```js\n' + text + '\n```');
        const plain = html
            .replace(/<[^>]+>/g, '')
            .replace(/&#x3C;|&lt;/g, '<')
            .replace(/&#x26;|&amp;/g, '&');

        expect(plain).toBe(text);
    });
});

describe('warnings', () => {
    it('have the line of the Markdown file, also after a front matter', async () => {
        const { warnings } = await renderMarkdown('---\ntitle: T\n---\n\nText\n\n[x](#nope)');

        expect(warnings).toEqual([{ rule: 'missing-anchor', message: '#nope does not exist in this page', line: 7 }]);
    });

    it('are given for an unknown language, an image without a text and removed HTML', async () => {
        expect(await rulesOf('```nolang\na\n```')).toEqual(['unknown-language']);
        expect(await rulesOf('![](a.png)')).toEqual(['image-alt']);
        expect(await rulesOf('<script>a</script>')).toEqual(['html-removed']);
    });

    it('are not given for a correct page', async () => {
        expect(await rulesOf('# A\n\n[a](#a) [b](#%D0%B1)\n\n## б\n\nText[^1]\n\n[^1]: Note')).toEqual([]);
    });
});

describe('links between pages', () => {
    const source = '[a](other.md#x) [b](./sub/page.md) [c](../up.md) [d](sub/index.md) [e](a.csv)';

    it('mode "folder" fits to pages that are folders', async () => {
        const { html } = await renderMarkdown(source, { links: 'folder' }, 'blog/page.md');

        expect(html.match(/href="[^"]*"/g)).toEqual([
            'href="../other/#x"',
            'href="../sub/page/"',
            'href="../../up/"',
            'href="../sub/"',
            'href="a.csv"',
        ]);
    });

    it('mode "folder" fits to articles "<slug>/index.md"', async () => {
        const { html } = await renderMarkdown('[a](../other/index.md#x)', { links: 'folder' }, 'blog/page/index.md');

        expect(html).toContain('href="./../other/#x"');
    });

    it('mode "keep" changes nothing', async () => {
        expect((await renderMarkdown(source, { links: 'keep' })).html).toContain('href="other.md#x"');
    });
});

describe('page', () => {
    const options = { lang: 'en', cssHref: 'a.css', mermaidHref: 'm.js', hasToc: true };

    it('escapes the title and adds h1 only when the text has none', async () => {
        const page = renderPage(await renderMarkdown('---\ntitle: A <b> & "c"\n---\nText'), options);
        const withHeading = renderPage(await renderMarkdown('# Own'), options);

        expect(page).toContain('<title>A &lt;b&gt; &amp; &quot;c&quot;</title>');
        expect(page).toContain('<h1>A &lt;b&gt; &amp; &quot;c&quot;</h1>');
        expect(withHeading.match(/<h1/g)).toHaveLength(1);
    });

    it('loads Mermaid only for a page with a diagram', async () => {
        expect(renderPage(await renderMarkdown('Text'), options)).not.toContain('<script src=');
        expect(renderPage(await renderMarkdown('```mermaid\npie\n```'), options)).toContain('<script src="m.js">');
    });

    it('applies the theme of the home page before the CSS', async () => {
        const page = renderPage(await renderMarkdown('Text'), options);

        expect(page).toMatch(/localStorage\.getItem\('and5-theme'\)[\s\S]*<link rel="stylesheet"/);
    });

    it('puts the contents bar above the head, the head above the text', async () => {
        const page = renderPage(await renderMarkdown('# A\n\nText\n\n## B\n\n## C'), options);

        expect(page).toMatch(/<main class="and5-article">\n<details class="and5-toc">[\s\S]*<\/details>\n<header/);
        expect(page).toMatch(/<header class="and5-article__head">\n<h1[^>]*>A[\s\S]*<\/header>\n<p>Text<\/p>/);
        expect(page.match(/<h1/g)).toHaveLength(1);
    });

    it('has contents from the headings of level 2 and 3, numbers only for level 2', async () => {
        const { headings } = await renderMarkdown('# A\n\n## B\n\n### C\n\n#### D\n\n## E');
        const toc = renderToc(headings, 'en');

        expect(renderToc(headings, 'ru')).toContain('Содержание');
        expect(toc.match(/<li /g)).toHaveLength(3);
        expect(toc.match(/<span class="and5-toc__num">\d+<\/span>/g)).toEqual([
            '<span class="and5-toc__num">01</span>',
            '<span class="and5-toc__num">02</span>',
        ]);
        expect(renderToc(headings.slice(0, 2), 'en')).toBe('');
    });

    const head = [
        '---',
        'title: T',
        'description: Lead <text>',
        'date: 2026-12-12',
        'tags: [ai, web]',
        'lang: ru',
        'section: ai',
        'section_title: ИИ',
        'author: Андрей Наральчук',
        'author_role: Автор',
        '---',
        'Text',
    ].join('\n');

    it('shows the front matter in the head: breadcrumbs, tags, lead text, author bar', async () => {
        const page = renderPage(await renderMarkdown(head), options);

        expect(page).toContain('<span>Блог</span><span aria-hidden="true">/</span><span>ИИ</span>');
        expect(page).toContain('<ul class="and5-tags" aria-label="Теги">\n<li><span>ai</span></li>');
        // The description with the author under it is the last block of the article.
        expect(page).toContain(
            '<p class="and5-article__lead">Lead &lt;text&gt;</p>\n<div class="and5-article__author">\n<span class="and5-byline__avatar" aria-hidden="true">',
        );
        expect(page).toContain('<p class="and5-byline__role">Автор</p>\n</div>\n</main>');
        expect(page).toContain('<span class="and5-byline__avatar" aria-hidden="true">АН</span>');
        expect(page).toContain('<p class="and5-byline__role">Автор</p>');
        expect(page).toContain('<time datetime="2026-12-12">12 дек. 2026 г.</time>');
        expect(page).toContain('<span>1 мин чтения</span>');
        expect(page).not.toContain('<footer');
    });

    it('links the head to the site and adds the footer with --site', async () => {
        const page = renderPage(await renderMarkdown(head), { ...options, siteHref: '../', siteName: 'andrey.fi' });

        expect(page).toContain('<a href="../#shelves">Блог</a>');
        expect(page).toContain('<a href="../#shelf-ai">ИИ</a>');
        expect(page).toContain('<li><a href="../#shelf-web">web</a></li>');
        expect(page).toContain('<a class="and5-byline__name" href="../">Андрей Наральчук</a>');
        expect(page).toMatch(/<footer class="and5-footer">[\s\S]*<a href="..\/#projects">Мои проекты<\/a>/);
        expect(page).toMatch(/<span>© \d{4} andrey\.fi<\/span>\n<\/footer>/);
    });

    it('has no head lines without the fields', async () => {
        const page = renderPage(await renderMarkdown('Text'), options);

        expect(page).not.toContain('and5-article__top');
        expect(page).not.toContain('and5-byline');
        expect(page).not.toContain('and5-article__lead');
    });

    it('adds the copy button script only for a page with code, in the language of the page', async () => {
        const page = renderPage(await renderMarkdown('---\nlang: fi\n---\n```ts\nlet a = 1;\n```'), options);

        expect(page).toContain('"Kopioi"');
        expect(renderPage(await renderMarkdown('Text'), options)).not.toContain('and5-code__copy');
    });
});

it('keeps the callout block in the mode "safe"', async () => {
    const { html, warnings } = await renderMarkdown('<div class="and5-callout">\n\n**Tip:** x\n\n</div>');

    expect(html).toContain('<div class="and5-callout">');
    expect(warnings).toEqual([]);
});

it('counts words without code blocks', async () => {
    const { words, readingMinutes } = await renderMarkdown('One два three-four.\n\n```\nnot counted\n```');

    expect(words).toBe(3);
    expect(readingMinutes).toBe(1);
});

describe('@and5/md/browser', () => {
    it('loads no module of Node.js', () => {
        const source = path.resolve(import.meta.dirname, '../src');
        const queue = [path.join(source, 'browser.ts')];
        const seen = new Set<string>();

        for (let file = queue.pop(); file !== undefined; file = queue.pop()) {
            if (seen.has(file)) {
                continue;
            }
            seen.add(file);

            for (const [, target = ''] of readFileSync(file, 'utf8').matchAll(/from '([^']+)'/g)) {
                expect(target, file).not.toMatch(/^node:/);
                if (target.startsWith('.')) {
                    queue.push(path.resolve(path.dirname(file), target));
                }
            }
        }

        expect(seen.size).toBeGreaterThan(10);
    });

    it('colors code without WebAssembly, the same as in Node.js', async () => {
        const theme = createCssVariablesTheme({ name: 'and5' });
        const samples = {
            ts: 'const a: number = 1; // text',
            ps1: 'Get-ChildItem -Path $env:TEMP | Select-Object -First 3',
            json: '{ "a": [1, true, "b"] }',
            sql: "SELECT * FROM node WHERE name = 'a'",
            php: '<?php echo $a["b"] ?? 1;',
        };

        for (const [lang, text] of Object.entries(samples)) {
            const inBrowser = await browserHighlight.codeToHast(text, { theme, lang });
            expect(inBrowser, lang).toEqual(await nodeHighlight.codeToHast(text, { theme, lang }));
        }

        expect(browserHighlight.hasLanguage('toString')).toBe(false);
    });
});
