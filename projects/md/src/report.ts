import type { VFile } from 'vfile';

import type { MdReport, MdWarningRule } from './types.ts';

declare module 'vfile' {
    interface DataMap {
        and5: MdReport;
    }
}

// The report of this file. The first plugin that needs it makes it.
export function getReport(file: VFile): MdReport {
    file.data.and5 ??= {
        headings: [],
        images: [],
        links: [],
        ids: [],
        hasMermaid: false,
        words: 0,
        readingMinutes: 0,
        warnings: [],
    };

    return file.data.and5;
}

export function addWarning(file: VFile, rule: MdWarningRule, message: string, line: number | undefined): void {
    getReport(file).warnings.push({ rule, message, line: line ?? 0 });
}

// Astro and renderMarkdown keep the front matter in the same place: file.data.astro.frontmatter.
export function getFrontMatterData(file: VFile): Record<string, unknown> {
    const astro: unknown = Reflect.get(file.data, 'astro');

    if (typeof astro !== 'object' || astro === null) {
        return {};
    }

    const data: unknown = Reflect.get(astro, 'frontmatter');

    return isRecord(data) ? data : {};
}

// Language of the page: front matter first, then the option.
export function getPageLang(file: VFile, fallback: string): string {
    const lang = getFrontMatterData(file)['lang'];

    return typeof lang === 'string' && lang !== '' ? lang : fallback;
}

export function isRecord(value: unknown): value is Record<string, unknown> {
    return typeof value === 'object' && value !== null && !Array.isArray(value);
}
