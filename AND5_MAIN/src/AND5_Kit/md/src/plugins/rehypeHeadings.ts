import GithubSlugger from 'github-slugger';
import type { Element, Root } from 'hast';
import { toString } from 'hast-util-to-string';
import { visit } from 'unist-util-visit';
import type { VFile } from 'vfile';

import { getLabels } from '../labels.ts';
import { getPageLang, getReport } from '../report.ts';

const FOOTNOTE_LABEL_ID = 'footnote-label';

//--------------------------------------------------------------------
//  rehypeHeadings / 2026-12-17 / ANa
//--------------------------------------------------------------------
// Gives each heading an id by the GitHub rules ("## My part" -> "my-part") and a link to itself.
// An id that the author set with <a id="..."> is never used twice: the heading gets "-1".
export function rehypeHeadings(options: { lang: string }) {
    return (tree: Root, file: VFile): void => {
        const report = getReport(file);
        const slugger = new GithubSlugger();
        const headings: Element[] = [];

        visit(tree, 'element', (element) => {
            if (typeof element.properties['id'] === 'string') {
                slugger.slug(element.properties['id']);
            }

            if (/^h[1-6]$/.test(element.tagName)) {
                headings.push(element);
            }
        });

        for (const heading of headings) {
            const ownId = heading.properties['id'];

            if (ownId === FOOTNOTE_LABEL_ID) {
                heading.children = [{ type: 'text', value: getLabels(getPageLang(file, options.lang)).footnotes }];
                continue;
            }

            const text = toString(heading).trim();
            const depth = Number(heading.tagName.slice(1));
            const slug = typeof ownId === 'string' ? ownId : slugger.slug(text === '' ? 'section' : text);

            heading.properties['id'] = slug;
            report.headings.push({ depth, slug, text });

            // The "#" sign comes from CSS: the text of the heading stays clean for Astro and for search.
            if (depth > 1) {
                heading.children.push({
                    type: 'element',
                    tagName: 'a',
                    properties: { className: ['and5-anchor'], href: '#' + slug, ariaHidden: 'true', tabIndex: -1 },
                    children: [],
                });
            }
        }
    };
}
