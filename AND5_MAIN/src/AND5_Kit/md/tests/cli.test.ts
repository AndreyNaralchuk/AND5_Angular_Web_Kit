import { spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';

import { afterEach, beforeEach, describe, expect, it } from 'vitest';

const CLI = path.resolve(import.meta.dirname, '../../../../out/md/cli.js');
let root = '';

// Runs the built tool, as a user does. `npm test` builds it first.
function runCli(...args: string[]): { code: number | null; text: string } {
    const result = spawnSync(process.execPath, [CLI, ...args], { encoding: 'utf8', cwd: root });

    return { code: result.status, text: result.stdout + result.stderr };
}

function write(name: string, text: string): void {
    const file = path.join(root, name);
    mkdirSync(path.dirname(file), { recursive: true });
    writeFileSync(file, text, 'utf8');
}

function read(name: string): string {
    return readFileSync(path.join(root, name), 'utf8');
}

beforeEach(() => {
    root = mkdtempSync(path.join(tmpdir(), 'and5-md-'));
});

afterEach(() => {
    rmSync(root, { recursive: true, force: true });
});

describe('and5-md', () => {
    it('converts a folder with subfolders, images and linked files', () => {
        write(
            'in/README.md',
            '# Start\n\n[part](docs/Часть 1.md#b) ![i](img/a.png) [csv](data.csv)'.replace(
                'Часть 1',
                '%D0%A7%D0%B0%D1%81%D1%82%D1%8C%201',
            ),
        );
        write('in/docs/Часть 1.md', '# Part\n\n## B\n\n[back](../README.md)');
        write('in/img/a.png', 'png');
        write('in/data.csv', 'a;b');
        write('in/not-linked.txt', 'x');
        write('in/node_modules/x/README.md', '# No');

        const { code, text } = runCli('in', 'out');

        expect(text).toContain('2 pages ok, 0 failed, 0 drafts skipped, 0 warnings, 2 files copied');
        expect(code).toBe(0);
        expect(read('out/README.html')).toContain('href="and5-article.css"');
        expect(read('out/docs/Часть 1.html')).toContain('href="../and5-article.css"');
        expect(read('out/docs/Часть 1.html')).toContain('href="../README.html"');
        expect(read('out/and5-article.css')).toContain('--and5-accent');
        expect(read('out/and5-article.css')).toContain('.and5-byline');
        expect(existsSync(path.join(root, 'out/fonts/Inter-normal-latin.woff2'))).toBe(true);
        expect(read('out/img/a.png')).toBe('png');
        expect(existsSync(path.join(root, 'out/not-linked.txt'))).toBe(false);
        expect(existsSync(path.join(root, 'out/node_modules'))).toBe(false);
        expect(existsSync(path.join(root, 'out/mermaid.min.js'))).toBe(false);
    });

    it('converts one file and copies Mermaid for a diagram', () => {
        write('a.md', '```mermaid\nflowchart LR\n```');

        expect(runCli('a.md', 'out').code).toBe(0);
        expect(existsSync(path.join(root, 'out/mermaid.min.js'))).toBe(true);
    });

    it('goes on after a bad page and gives the exit code 1', () => {
        write('in/a.md', '---\ntitle: "x\n---\n');
        write('in/b.md', '[a](a.md)');

        const { code, text } = runCli('in', 'out');

        expect(code).toBe(1);
        expect(text).toContain('Front matter is not valid YAML');
        expect(text).toContain('a.md is not converted');
        expect(existsSync(path.join(root, 'out/b.html'))).toBe(true);
        expect(existsSync(path.join(root, 'out/a.html'))).toBe(false);
    });

    it('skips drafts, --drafts converts them', () => {
        write('in/a.md', '---\ndraft: true\n---\nSecret ![x](secret.png)');
        write('in/secret.png', 'x');
        write('in/b.md', 'Text');

        expect(runCli('in', 'out').text).toContain('1 pages ok, 0 failed, 1 drafts skipped');
        expect(existsSync(path.join(root, 'out/a.html'))).toBe(false);
        expect(existsSync(path.join(root, 'out/secret.png'))).toBe(false);

        runCli('in', 'out', '--drafts');
        expect(existsSync(path.join(root, 'out/a.html'))).toBe(true);
    });

    it('finds broken links, --strict makes them an error', () => {
        write('in/a.md', '[x](nope.md)\n\n[y](b.md#nope)\n\n![z](nope.png)\n\n[up](../outside.txt)\n\n[m](c.mdx)');
        write('in/c.mdx', '# C');
        write('in/b.md', '# B');
        write('outside.txt', 'private');

        const { code, text } = runCli('in', 'out');

        expect(code).toBe(0);
        expect(text).toMatch(/a\.md:1 missing-file: nope\.md does not exist/);
        expect(text).toMatch(/a\.md:3 missing-anchor: #nope does not exist in b\.md/);
        expect(text).toMatch(/a\.md:5 missing-file: nope\.png does not exist/);
        expect(text).toMatch(/a\.md:7 file-not-copied: \.\.\/outside\.txt/);
        expect(text).toMatch(/a\.md:9 file-not-copied: c\.mdx/);
        expect(existsSync(path.join(root, 'out/c.mdx'))).toBe(false);
        expect(runCli('in', 'out', '--strict').code).toBe(1);
    });

    it('--site links the head to the site and adds the footer', () => {
        write('a.md', '---\nsection: web\ntags: [x]\n---\nText');
        runCli('a.md', 'out', '--site', 'https://example.com/', '--site-name', 'Example');

        expect(read('out/a.html')).toContain('<a href="https://example.com/#shelf-web">web</a>');
        expect(read('out/a.html')).toMatch(/<footer class="and5-footer">[\s\S]*© \d{4} Example/);
    });

    it('--check writes nothing', () => {
        write('in/a.md', '# A');

        expect(runCli('in', '--check').code).toBe(0);
        expect(existsSync(path.join(root, 'and5-md-check'))).toBe(false);
    });

    it('--fragment writes only the article', () => {
        write('a.md', 'Text');
        runCli('a.md', 'out', '--fragment');

        expect(read('out/a.html')).toBe('<p>Text</p>\n');
        expect(existsSync(path.join(root, 'out/and5-article.css'))).toBe(false);
    });

    it('does not convert its own output folder', () => {
        write('in/a.md', '# A');
        write('in/out/b.md', '# B');

        expect(runCli('in', 'in/out').text).toContain('1 pages ok');
    });

    it('gives the exit code 2 for wrong arguments and a missing input', () => {
        write('a.txt', 'x');

        expect(runCli().code).toBe(2);
        expect(runCli('a.md').code).toBe(2);
        expect(runCli('nope.md', 'out').text).toContain('Input not found');
        expect(runCli('nope.md', 'out').code).toBe(2);
        expect(runCli('a.txt', 'out').code).toBe(2);
        expect(runCli('a.txt', 'out', '--unknown').code).toBe(2);
        expect(runCli('a.txt', 'out', '--html', 'x').code).toBe(2);
        expect(runCli('--help').code).toBe(0);
        expect(runCli('--version').text).toMatch(/^\d+\.\d+\.\d+/);
    });
});
