import { readdirSync, readFileSync } from 'node:fs';
import path from 'node:path';

import { parseFrontMatter, renderMarkdown } from '@and5/md';
import { describe, expect, it } from 'vitest';

import { createArticleProcessor } from '../src/AND5_Kit/astro/src/processor.ts';

const FOLDER = path.resolve(import.meta.dirname, '../src/AND5_Kit/md/tests/fixtures');
// images.md: Astro replaces local images with its own optimized files.
const names = readdirSync(FOLDER).filter((name) => name.endsWith('.md') && name !== 'images.md');

// The main rule of the framework: the tool and the site make the same HTML from the same article.
describe('and5-md and Astro give the same HTML', () => {
    it.each(names)('%s', async (name) => {
        const source = readFileSync(path.join(FOLDER, name), 'utf8');
        const { body, frontMatter } = parseFrontMatter(source);
        const processor = createArticleProcessor({ html: 'safe', lang: 'en' });
        // The same option as in defineAnd5Site.
        const astro = await processor.createRenderer({ syntaxHighlight: false });
        const fromAstro = await astro.render(body, {
            fileURL: new URL('file:///C:/blog/' + name),
            frontmatter: { ...frontMatter.data },
        });
        const fromTool = await renderMarkdown(source, { links: 'folder' }, 'C:/blog/' + name);

        expect(fromAstro.code).toBe(fromTool.html);
        expect(fromAstro.metadata.frontmatter['and5']).toEqual({
            words: fromTool.words,
            readingMinutes: fromTool.readingMinutes,
            hasMermaid: fromTool.hasMermaid,
        });
    });
});
