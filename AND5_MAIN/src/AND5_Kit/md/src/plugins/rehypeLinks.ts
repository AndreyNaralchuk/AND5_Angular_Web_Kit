import type { Element, Root } from 'hast';
import { visit } from 'unist-util-visit';
import type { VFile } from 'vfile';

import { addWarning, getReport } from '../report.ts';
import type { LinkMode, MdReport } from '../types.ts';

// "https:", "mailto:", "//host"
const EXTERNAL_PATTERN = /^(?:[a-z][a-z0-9+.-]*:|\/\/)/i;
const HREF_PATTERN = /^([^?#]*)(\?[^#]*)?(#.*)?$/;

//--------------------------------------------------------------------
//  rehypeLinks / 2026-12-17 / ANa
//--------------------------------------------------------------------
// Collects the ids, local links and images of the page, changes links to .md files to links to pages,
// checks "#id" links. Runs after all plugins that add ids.
export function rehypeLinks(options: { links: LinkMode }) {
    return (tree: Root, file: VFile): void => {
        const report = getReport(file);
        const ownAnchors: { id: string; line: number }[] = [];
        let imageCount = 0;

        visit(tree, 'element', (element) => {
            const { id, href } = element.properties;

            if (typeof id === 'string') {
                report.ids.push(id);
            }

            if (element.tagName === 'img') {
                handleImage(element, imageCount === 0, file);
                imageCount++;
            }

            if (element.tagName === 'a' && typeof href === 'string') {
                if (href.startsWith('#') && href.length > 1) {
                    ownAnchors.push({ id: decode(href.slice(1)), line: element.position?.start.line ?? 0 });
                } else {
                    handleLink(element, href, options.links, file, report);
                }
            }
        });

        for (const anchor of ownAnchors) {
            if (!report.ids.includes(anchor.id)) {
                addWarning(file, 'missing-anchor', `#${anchor.id} does not exist in this page`, anchor.line);
            }
        }
    };
}

function handleLink(link: Element, href: string, mode: LinkMode, file: VFile, report: MdReport): void {
    if (EXTERNAL_PATTERN.test(href)) {
        if (/^(?:https?:)?\/\//i.test(href)) {
            link.properties['rel'] = ['noopener'];
        }
        return;
    }

    const [, linkPath = '', query = '', hash = ''] = HREF_PATTERN.exec(href) ?? [];

    // "/blog/" is an address of the site, not a file near this page.
    if (linkPath === '' || linkPath.startsWith('/')) {
        return;
    }

    report.links.push({
        path: decode(linkPath),
        anchor: decode(hash.slice(1)),
        line: link.position?.start.line ?? 0,
    });

    if (/\.mdx?$/i.test(linkPath)) {
        link.properties['href'] = rewriteMdLink(linkPath, mode, file) + query + hash;
    }
}

function handleImage(image: Element, isFirst: boolean, file: VFile): void {
    const { src, alt } = image.properties;
    const source = typeof src === 'string' ? src : '';

    if (typeof alt !== 'string' || alt.trim() === '') {
        addWarning(file, 'image-alt', `Image without a text: ${source}`, image.position?.start.line);
    }

    if (source !== '' && !source.startsWith('/') && !EXTERNAL_PATTERN.test(source)) {
        getReport(file).images.push({
            path: decode(source.replace(/[?#].*$/, '')),
            anchor: '',
            line: image.position?.start.line ?? 0,
        });
    }

    // The first image is often visible at once: lazy loading would make it slower.
    if (!isFirst) {
        image.properties['loading'] = 'lazy';
    }
    image.properties['decoding'] = 'async';
}

function rewriteMdLink(linkPath: string, mode: LinkMode, file: VFile): string {
    if (mode === 'keep') {
        return linkPath;
    }

    if (mode === 'file') {
        return linkPath.replace(/\.mdx?$/i, '.html');
    }

    // The page "a.md" is the folder "a/", so its neighbour is one level higher. "index.md" is the folder itself.
    const prefix = file.stem?.toLowerCase() === 'index' ? './' : '../';
    const page = linkPath.replace(/^\.\//, '').replace(/\.mdx?$/i, '/');

    return prefix + page.replace(/(^|\/)index\/$/i, '$1');
}

// "%D1%84" -> "ф". A wrong code stays as it is.
function decode(text: string): string {
    try {
        return decodeURIComponent(text);
    } catch {
        return text;
    }
}
