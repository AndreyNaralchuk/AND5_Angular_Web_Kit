import { describe, expect, it } from 'vitest';

import { buildArticleParts } from './and5-article.ts';
import { getTagSlug, listTags, selectArticles } from './articles.ts';
import { ArticleSchema } from './schema.ts';
import { buildArticleJsonLd, buildCanonicalUrl, formatDate, serializeJsonLd } from './seo.ts';

const ARTICLE = { title: 'T', description: 'D', date: '2026-12-17', tags: ['a'], lang: 'ru' };

describe('ArticleSchema', () => {
    it('accepts the required fields', () => {
        expect(ArticleSchema.parse(ARTICLE)).toMatchObject({ draft: false, lang: 'ru', tags: ['a'] });
    });

    it.each([
        ['no description', { ...ARTICLE, description: undefined }],
        ['no tags', { ...ARTICLE, tags: undefined }],
        ['empty tags', { ...ARTICLE, tags: [] }],
        ['no language', { ...ARTICLE, lang: undefined }],
        ['empty title', { ...ARTICLE, title: ' ' }],
        ['wrong date', { ...ARTICLE, date: 'soon' }],
        ['wrong language', { ...ARTICLE, lang: 'xx' }],
        ['draft is a text', { ...ARTICLE, draft: 'yes' }],
    ])('refuses: %s', (_name, data) => {
        expect(ArticleSchema.safeParse(data).success).toBe(false);
    });
});

it('selectArticles sorts by date and hides drafts', () => {
    const entry = (id: string, date: string, draft = false) => ({
        id,
        data: { date: new Date(date), draft, tags: [] },
    });
    const entries = [entry('old', '2026-01-01'), entry('draft', '2026-03-01', true), entry('new', '2026-02-01')];

    expect(selectArticles(entries, false).map((item) => item.id)).toEqual(['new', 'old']);
    expect(selectArticles(entries, true).map((item) => item.id)).toEqual(['draft', 'new', 'old']);
});

it('listTags joins the spellings of one tag and keeps C, C# and C++ apart', () => {
    const entry = (id: string, tags: string[]) => ({ id, data: { date: new Date('2026-01-01'), draft: false, tags } });
    const tags = listTags([entry('1', ['CSS', 'C#']), entry('2', ['css', 'Open Source', 'C++', 'C'])]);

    expect(Object.fromEntries(tags.map((tag) => [tag.slug, tag.articles.length]))).toEqual({
        c: 1,
        'c-sharp': 1,
        'c-plus-plus': 1,
        css: 2,
        'open-source': 1,
    });
    expect(getTagSlug('демо')).toBe('демо');
});

describe('buildArticleParts', () => {
    const links = { blog: '/blog/', author: '/', section: () => '', tag: (name: string) => `/tags/${name}/` };
    const build = (data: object, hasTitle = true) =>
        buildArticleParts({
            article: ArticleSchema.parse({ ...ARTICLE, ...data }),
            author: 'Site Author',
            authorRole: 'Role',
            readingMinutes: 3,
            hasTitle,
            links,
        });

    it('shows the fields of the article and hides the repeated parts from the search', () => {
        const { head, end } = build({ title: 'A <b>', section: 's', section_title: 'Section', updated: '2026-12-18' });

        expect(head).toContain('<h1>A &lt;b&gt;</h1>');
        expect(head).toContain('<a href="/blog/">Блог</a><span aria-hidden="true">/</span><span>Section</span>');
        expect(head).toContain('<li><a href="/tags/a/">a</a></li>');
        expect(head).toContain('<div data-pagefind-ignore class="and5-byline">');
        expect(head).toContain('<span>обновлено <time datetime="2026-12-18">');
        expect(head).toContain('<span>3 мин чтения</span>');
        expect(end).toContain('<p class="and5-article__lead">D</p>');
        expect(end).toContain('<a class="and5-byline__name" href="/">Site Author</a>');
    });

    it('the author of the article wins, an own title of the text is not repeated', () => {
        const { head } = build({ author: 'Guest Writer', author_role: 'Guest' }, false);

        expect(head).toContain('>GW</span>');
        expect(head).toContain('<p class="and5-byline__role">Guest</p>');
        expect(head).not.toContain('<h1>');
    });
});

describe('SEO data', () => {
    it('JSON-LD has the dates and cannot end the script element', () => {
        const data = buildArticleJsonLd({
            title: '</script><script>alert(1)</script>',
            description: 'D',
            url: 'https://example.com/blog/a/',
            lang: 'en',
            date: new Date('2026-12-17'),
            tags: ['a', 'b'],
            author: 'A',
        });
        const text = serializeJsonLd(data);

        expect(text).not.toContain('<');
        expect(JSON.parse(text)).toMatchObject({
            '@type': 'BlogPosting',
            datePublished: '2026-12-17T00:00:00.000Z',
            dateModified: '2026-12-17T00:00:00.000Z',
            keywords: 'a, b',
        });
    });

    it('canonical address has no query and no hash', () => {
        expect(buildCanonicalUrl('/blog/a/?x=1#b', new URL('https://example.com'))).toBe('https://example.com/blog/a/');
    });

    it('date does not depend on the time zone of the PC', () => {
        expect(formatDate(new Date('2026-12-17'), 'en')).toBe('December 17, 2026');
        expect(formatDate(new Date('2026-12-17'), 'ru')).toMatch(/^17 декабря 2026/);
    });
});
