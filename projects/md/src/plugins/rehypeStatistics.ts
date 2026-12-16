import type { Root } from 'hast';
import { SKIP, visit } from 'unist-util-visit';
import type { VFile } from 'vfile';

import { getFrontMatterData, getReport } from '../report.ts';

const WORDS_PER_MINUTE = 200;

// Counts the words without code blocks. Astro gives the numbers to the page as `remarkPluginFrontmatter.and5`.
export function rehypeStatistics() {
    return (tree: Root, file: VFile): void => {
        const report = getReport(file);
        let text = '';

        visit(tree, (node) => {
            if (node.type === 'element' && node.tagName === 'pre') {
                return SKIP;
            }

            if (node.type === 'text') {
                text += node.value;
            } else if (node.type === 'element') {
                text += ' ';
            }

            return undefined;
        });

        report.words = text.match(/[\p{L}\p{N}][\p{L}\p{N}'’-]*/gu)?.length ?? 0;
        report.readingMinutes = Math.max(1, Math.round(report.words / WORDS_PER_MINUTE));
        getFrontMatterData(file)['and5'] = {
            words: report.words,
            readingMinutes: report.readingMinutes,
            hasMermaid: report.hasMermaid,
        };
    };
}
