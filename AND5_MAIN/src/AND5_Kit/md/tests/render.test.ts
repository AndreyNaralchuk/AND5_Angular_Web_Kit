import type { Element } from 'hast';
import rehypeParse from 'rehype-parse';
import { unified } from 'unified';
import { visit } from 'unist-util-visit';
import { describe, expect, it } from 'vitest';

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
        expect(renderPage(await renderMarkdown('Text'), options)).not.toContain('<script');
        expect(renderPage(await renderMarkdown('```mermaid\npie\n```'), options)).toContain('<script src="m.js">');
    });

    it('puts the contents after the title', async () => {
        const page = renderPage(await renderMarkdown('# A\n\nText\n\n## B\n\n## C'), options);

        expect(page).toMatch(/<\/h1>\n<nav class="a5-toc"/);
    });

    it('has contents from the headings of level 2 and 3', async () => {
        const { headings } = await renderMarkdown('# A\n\n## B\n\n### C\n\n#### D');

        expect(renderToc(headings, 'ru')).toContain('Содержание');
        expect(renderToc(headings, 'en').match(/<li /g)).toHaveLength(2);
        expect(renderToc(headings.slice(0, 2), 'en')).toBe('');
    });
});

it('counts words without code blocks', async () => {
    const { words, readingMinutes } = await renderMarkdown('One два three-four.\n\n```\nnot counted\n```');

    expect(words).toBe(3);
    expect(readingMinutes).toBe(1);
});
