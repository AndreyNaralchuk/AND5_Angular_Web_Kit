import type { MdHeading, MdResult } from './types.ts';
export type PageOptions = {
    lang: string;
    cssHref: string;
    mermaidHref: string;
    hasToc: boolean;
};
export declare function renderPage(result: MdResult, options: PageOptions): string;
export declare function renderToc(headings: MdHeading[], lang: string): string;
export declare function escapeHtml(text: string): string;
