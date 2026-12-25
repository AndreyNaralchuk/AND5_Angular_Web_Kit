import { spawnSync } from 'node:child_process';
import { existsSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import http from 'node:http';
import type { AddressInfo } from 'node:net';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

import puppeteer, { type Browser, type Page } from 'puppeteer-core';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';

import { THEME_KEY } from '../../../md/src/page.ts';

// ROOT is AND5_MAIN: tests/e2e -> demo -> AND5_Kit -> src -> AND5_MAIN.
const ROOT = path.resolve(import.meta.dirname, '../../../../..');
const DIST = path.join(ROOT, 'out/site');
const BROWSERS = [
    process.env['AND5_BROWSER'] ?? '',
    'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
    'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
];
const TYPES: Record<string, string> = {
    '.html': 'text/html; charset=utf-8',
    '.js': 'text/javascript',
    '.css': 'text/css',
    '.svg': 'image/svg+xml',
};

let browser: Browser;
let server: http.Server;
let base = '';
let apiStatus = 200;
const apiBodies: string[] = [];

// Static files of the demo and a replacement for the PHP API.
function answer(request: http.IncomingMessage, response: http.ServerResponse): void {
    const pathname = decodeURIComponent(new URL(request.url ?? '/', 'http://localhost').pathname);

    if (request.method === 'POST' && pathname === '/api/contact') {
        let body = '';
        request.on('data', (chunk) => (body += String(chunk)));
        request.on('end', () => {
            apiBodies.push(body);
            response.writeHead(apiStatus).end();
        });
        return;
    }

    const file = path.join(DIST, pathname.endsWith('/') ? pathname + 'index.html' : pathname);

    if (!file.startsWith(DIST) || !existsSync(file)) {
        response.writeHead(404).end();
        return;
    }
    response.writeHead(200, { 'Content-Type': TYPES[path.extname(file)] ?? 'application/octet-stream' });
    response.end(readFileSync(file));
}

// Opens a page. Each error of the page goes to `errors`.
async function open(address: string): Promise<{ page: Page; errors: string[] }> {
    const page = await browser.newPage();
    const errors: string[] = [];
    page.on('pageerror', (error) => errors.push(String(error)));
    page.on('console', (message) => {
        if (message.type() === 'error') {
            errors.push(message.text());
        }
    });
    page.on('response', (response) => {
        if (response.status() >= 400) {
            errors.push(`${response.status()} ${response.url()}`);
        }
    });
    await page.goto(address, { waitUntil: 'networkidle0' });

    return { page, errors };
}

// Texts of the diagrams that are wider than the box around them. Mermaid calculates the boxes for its own font:
// a style of the page that changes the font of the <svg> makes the text too wide.
function findWideTexts(page: Page): Promise<string[]> {
    return page.$$eval('.and5-diagram svg g.node', (nodes) =>
        nodes.flatMap((node) => {
            const box = node.querySelector('rect, polygon, path')?.getBoundingClientRect();

            return [...node.querySelectorAll('text')]
                .filter((text) => box === undefined || text.getBoundingClientRect().width > box.width)
                .map((text) => text.textContent ?? '');
        }),
    );
}

beforeAll(async () => {
    const executablePath = BROWSERS.find((file) => file !== '' && existsSync(file));

    if (executablePath === undefined) {
        throw new Error('No Edge or Chrome. Set AND5_BROWSER to the browser program.');
    }
    if (!existsSync(DIST)) {
        throw new Error('The demo is not built. Run: npm run build:demo');
    }

    server = http.createServer(answer);
    await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve));
    base = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
    browser = await puppeteer.launch({ executablePath, headless: true });
});

afterAll(async () => {
    await browser?.close();
    server?.close();
});

describe('static files', () => {
    it('a page without an island loads no JavaScript file', () => {
        for (const page of ['index.html', 'blog/index.html', 'blog/tables-and-code/index.html']) {
            expect(readFileSync(path.join(DIST, page), 'utf8'), page).not.toMatch(/<script[^>]*\ssrc=|<astro-island/);
        }
    });

    it('a draft, its tag and Markdown files are nowhere in the build', () => {
        for (const file of readdirSync(DIST, { recursive: true, encoding: 'utf8' })) {
            expect(file).not.toMatch(/draft-article|secret-tag/);
            // The sources of the articles must not go to the server.
            expect(file).not.toMatch(/\.mdx?$/);
            if (/\.(?:html|xml)$/.test(file)) {
                expect(readFileSync(path.join(DIST, file), 'utf8'), file).not.toMatch(
                    /DRAFT-TEXT|draft-article|secret-tag/,
                );
            }
        }
    });

    it('an article has canonical address, description and JSON-LD', () => {
        const html = readFileSync(path.join(DIST, 'blog/tables-and-code/index.html'), 'utf8');

        expect(html).toContain('<html lang="en"');
        expect(html).toContain('<link rel="canonical" href="https://example.com/blog/tables-and-code/">');
        expect(html).toContain('"@type":"BlogPosting"');
        expect(html).toContain('href="./../markdown-elements/"');
        expect(html.match(/<h1[\s>]/g)).toHaveLength(1);
    });
});

describe('in the browser', () => {
    it('draws the diagram and adds copy buttons', async () => {
        const { page, errors } = await open(base + '/blog/markdown-elements/');
        await page.waitForSelector('.mermaid svg');

        expect(await findWideTexts(page)).toEqual([]);
        expect(await page.$$eval('.and5-code__copy', (items) => items.length)).toBe(1);
        expect(errors).toEqual([]);
        await page.close();
    });

    it.each(['/', '/blog/'])('keeps the theme after a reload: %s', async (address) => {
        const { page } = await open(base + address);
        const theme = () => page.evaluate(() => document.documentElement.dataset['theme']);
        const color = () => page.evaluate(() => getComputedStyle(document.body).backgroundColor);
        const before = await color();
        await page.click('[data-and5-theme-toggle]');
        const chosen = await theme();

        expect(['light', 'dark']).toContain(chosen);
        expect(await color()).not.toBe(before);
        // One key for the site and for the pages of the tool and5-md.
        expect(await page.evaluate(() => ({ ...localStorage }))).toEqual({ [THEME_KEY]: chosen });
        await page.reload();
        expect(await theme()).toBe(chosen);
        await page.evaluate(() => localStorage.clear());
        await page.close();
    });

    it('article: contents bar, own fonts, author under the quote', async () => {
        const { page, errors } = await open(base + '/blog/markdown-elements/');
        const title = () => page.$eval('.and5-toc__text', (item) => item.textContent);

        expect(await title()).toBe('Contents');
        await page.click('.and5-toc summary');
        await page.click('.and5-toc a[href="#table"]');
        await page.waitForFunction(() => document.querySelector('.and5-toc__text')?.textContent === 'Table', {
            timeout: 5000,
        });
        expect(await page.$eval('.and5-toc', (item) => (item as HTMLDetailsElement).open)).toBe(false);
        // The bar stays at the top of the window.
        expect(await page.$eval('.and5-toc', (item) => Math.round(item.getBoundingClientRect().top))).toBe(0);
        expect(await page.evaluate(() => document.fonts.check('16px Inter'))).toBe(true);
        expect(await page.$$eval('main > :last-child', (items) => items.map((item) => item.className))).toEqual([
            'and5-article__author',
        ]);
        expect(errors).toEqual([]);
        await page.close();
    });

    it('home page: menu, side panel, shelves and links on the picture', async () => {
        const { page, errors } = await open(base + '/');
        const button = '.and5-home__drop-button';
        const isOpen = () => page.$eval('.and5-home__drop-menu', (item) => getComputedStyle(item).display !== 'none');
        const current = () =>
            page.$$eval('.and5-home__side-link[aria-current]', (all) => all.map((a) => a.getAttribute('href')));

        expect(await isOpen()).toBe(false);
        await page.click(button);
        expect(await isOpen()).toBe(true);
        await page.keyboard.press('Escape');
        expect(await isOpen()).toBe(false);
        await page.click(button);
        await page.click('h1');
        expect(await isOpen()).toBe(false);

        expect(await current()).toEqual(['#shelves']);
        await page.click('.and5-home__side-link[href="#shelf-markdown"]');
        // The page marks the topic in the event hashchange, a moment after the click.
        await page.waitForSelector('.and5-home__side-link[href="#shelf-markdown"][aria-current]', { timeout: 5000 });
        expect(await current()).toEqual(['#shelf-markdown']);

        // Each link inside the page has its target.
        const broken = await page.$$eval('a[href^="#"]', (links) =>
            links
                .map((link) => decodeURIComponent(link.getAttribute('href') ?? ''))
                .filter((href) => document.getElementById(href.slice(1)) === null),
        );
        expect(broken).toEqual([]);
        expect(await page.$$eval('.and5-home__hero rect', (items) => items.length)).toBe(3);
        // Each shelf after the first one has the same distance.
        expect(
            await page.$$eval('.and5-home__shelf', (all) => all.map((shelf) => getComputedStyle(shelf).marginTop)),
        ).toEqual(['0px', '56px', '56px', '56px', '56px']);
        expect(errors).toEqual([]);
        await page.close();
    });

    it('home page: the buttons scroll a shelf', async () => {
        const { page } = await open(base + '/');
        // The demo has few articles: the cards are copied so that the shelf is longer than the window.
        await page.evaluate(() => {
            const row = document.querySelector('.and5-home__shelf-row')!;
            for (let i = 0; i < 9; i++) {
                row.append(row.firstElementChild!.cloneNode(true));
            }
            dispatchEvent(new Event('resize'));
        });
        const states = () =>
            page.$eval('.and5-home__shelf-nav', (nav) => [...nav.querySelectorAll('button')].map((b) => b.disabled));

        expect(await states()).toEqual([true, false]);
        await page.click('.and5-home__shelf-nav [data-and5-step="1"]');
        await page.waitForFunction(() => document.querySelector('.and5-home__shelf-row')!.scrollLeft > 100);
        await page.waitForSelector('.and5-home__shelf-nav [data-and5-step="-1"]:enabled', { timeout: 5000 });
        await page.close();
    });

    it.each(['/', '/blog/', '/blog/markdown-elements/', '/blog/tables-and-code/', '/tags/', '/contact/'])(
        'fits to a phone: %s',
        async (address) => {
            const { page, errors } = await open(base + address);
            await page.setViewport({ width: 360, height: 740 });

            expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(360);
            expect(errors).toEqual([]);
            await page.close();
        },
    );

    it.each(['/contact/', '/blog/island-in-article/'])('Angular form checks, fails and sends: %s', async (address) => {
        const { page } = await open(base + address);
        await page.waitForSelector('astro-island:not([ssr])');
        await page.click('and5-contact-form button');
        await page.waitForSelector('#and5-contact-error-email');
        expect(await page.$$eval('and5-contact-form .error', (items) => items.length)).toBe(3);

        await page.type('#and5-contact-name', 'Test');
        await page.type('#and5-contact-email', 'test@example.com');
        await page.type('#and5-contact-message', 'Hello');
        apiStatus = 500;
        await page.click('and5-contact-form button');
        await page.waitForSelector('and5-contact-form [role=alert]');
        expect(await page.$eval('#and5-contact-message', (item) => (item as HTMLTextAreaElement).value)).toBe('Hello');

        apiStatus = 200;
        await page.click('and5-contact-form button');
        await page.waitForSelector('and5-contact-form [role=status]');
        expect(JSON.parse(apiBodies.at(-1) ?? '')).toEqual({
            name: 'Test',
            email: 'test@example.com',
            message: 'Hello',
        });
        await page.close();
    });

    it('a page of and5-md works from the disk', async () => {
        const folder = mkdtempSync(path.join(tmpdir(), 'and5-e2e-'));

        try {
            writeFileSync(
                path.join(folder, 'a.md'),
                '# A\n\n```mermaid\nclassDiagram\n    class MdResult {\n        frontMatter FrontMatterWithLongName\n    }\n```\n',
            );
            spawnSync(process.execPath, [path.join(ROOT, 'out/md/cli.js'), 'a.md', 'out'], {
                cwd: folder,
            });
            const { page, errors } = await open(pathToFileURL(path.join(folder, 'out/a.html')).href);
            await page.waitForSelector('.mermaid svg g.node');

            expect(await findWideTexts(page)).toEqual([]);
            expect(errors).toEqual([]);
            await page.close();
        } finally {
            rmSync(folder, { recursive: true, force: true });
        }
    });
});
