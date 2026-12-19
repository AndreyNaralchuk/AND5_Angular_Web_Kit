import { spawnSync } from 'node:child_process';
import { existsSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import http from 'node:http';
import type { AddressInfo } from 'node:net';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

import puppeteer, { type Browser, type Page } from 'puppeteer-core';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';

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
        for (const page of ['index.html', 'blog/index.html', 'blog/russian-article/index.html']) {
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
        const html = readFileSync(path.join(DIST, 'blog/russian-article/index.html'), 'utf8');

        expect(html).toContain('<html lang="ru"');
        expect(html).toContain('<link rel="canonical" href="https://example.com/blog/russian-article/">');
        expect(html).toContain('"@type":"BlogPosting"');
        expect(html).toContain('href="./../markdown-elements/"');
        expect(html.match(/<h1[\s>]/g)).toHaveLength(1);
    });
});

describe('in the browser', () => {
    it('draws the diagram and adds copy buttons', async () => {
        const { page, errors } = await open(base + '/blog/markdown-elements/');
        await page.waitForSelector('.mermaid svg');

        expect(await page.$$eval('.a5-code__copy', (items) => items.length)).toBe(1);
        expect(errors).toEqual([]);
        await page.close();
    });

    it('keeps the theme after a reload', async () => {
        const { page } = await open(base + '/');
        const theme = () => page.evaluate(() => document.documentElement.dataset['theme']);
        const color = () => page.evaluate(() => getComputedStyle(document.body).backgroundColor);
        const before = await color();
        await page.click('[data-a5-theme-toggle]');
        const chosen = await theme();

        expect(['light', 'dark']).toContain(chosen);
        expect(await color()).not.toBe(before);
        await page.reload();
        expect(await theme()).toBe(chosen);
        await page.evaluate(() => localStorage.clear());
        await page.close();
    });

    it.each(['/', '/blog/', '/blog/markdown-elements/', '/blog/russian-article/', '/tags/', '/contact/'])(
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
        await page.waitForSelector('#a5-contact-error-email');
        expect(await page.$$eval('and5-contact-form .error', (items) => items.length)).toBe(3);

        await page.type('#a5-contact-name', 'Test');
        await page.type('#a5-contact-email', 'test@example.com');
        await page.type('#a5-contact-message', 'Hello');
        apiStatus = 500;
        await page.click('and5-contact-form button');
        await page.waitForSelector('and5-contact-form [role=alert]');
        expect(await page.$eval('#a5-contact-message', (item) => (item as HTMLTextAreaElement).value)).toBe('Hello');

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
            writeFileSync(path.join(folder, 'a.md'), '# A\n\n```mermaid\nflowchart LR\n    A --> B\n```\n');
            spawnSync(process.execPath, [path.join(ROOT, 'out/md/cli.js'), 'a.md', 'out'], {
                cwd: folder,
            });
            const { page, errors } = await open(pathToFileURL(path.join(folder, 'out/a.html')).href);
            await page.waitForSelector('.mermaid svg');

            expect(errors).toEqual([]);
            await page.close();
        } finally {
            rmSync(folder, { recursive: true, force: true });
        }
    });
});
