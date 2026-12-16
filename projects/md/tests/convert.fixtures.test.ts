import { readdirSync, readFileSync } from 'node:fs';
import path from 'node:path';

import { describe, expect, it } from 'vitest';

import { renderMarkdown } from '../src/index.ts';

const FOLDER = path.join(import.meta.dirname, 'fixtures');
const names = readdirSync(FOLDER)
    .filter((name) => name.endsWith('.md'))
    .map((name) => name.slice(0, -3));

// fixtures/<name>.md -> fixtures/<name>.expected.html. A new result: npm run test:update, then read the difference.
describe('Markdown file gives the expected HTML', () => {
    it.each(names)('%s', async (name) => {
        const result = await renderMarkdown(readFileSync(path.join(FOLDER, name + '.md'), 'utf8'), {}, name + '.md');

        await expect(result.html + '\n').toMatchFileSnapshot(path.join(FOLDER, name + '.expected.html'));
    });

    it('is the same for a file with Windows line ends', async () => {
        for (const name of names) {
            const source = readFileSync(path.join(FOLDER, name + '.md'), 'utf8').replace(/\r\n/g, '\n');
            const unix = await renderMarkdown(source);
            const windows = await renderMarkdown(source.replace(/\n/g, '\r\n'));

            expect(windows.html.replace(/\r\n/g, '\n'), name).toBe(unix.html);
        }
    });
});
