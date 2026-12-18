export type FrontMatter = {
    title?: string;
    description?: string;
    date?: string;
    updated?: string;
    tags: string[];
    lang?: string;
    draft: boolean;
    data: Record<string, unknown>;
};
export type MdHeading = {
    depth: number;
    slug: string;
    text: string;
};
export type MdWarningRule = 'front-matter' | 'html-removed' | 'unknown-language' | 'image-alt' | 'missing-anchor' | 'missing-file' | 'file-not-copied';
export type MdWarning = {
    rule: MdWarningRule;
    message: string;
    line: number;
};
export type MdLink = {
    path: string;
    anchor: string;
    line: number;
};
export type HtmlMode = 'safe' | 'trusted';
export type LinkMode = 'file' | 'folder' | 'keep';
export type MdOptions = {
    html?: HtmlMode;
    links?: LinkMode;
    lang?: string;
};
export type MdReport = {
    headings: MdHeading[];
    images: MdLink[];
    links: MdLink[];
    ids: string[];
    hasMermaid: boolean;
    words: number;
    readingMinutes: number;
    warnings: MdWarning[];
};
export type MdResult = MdReport & {
    html: string;
    title: string;
    frontMatter: FrontMatter;
};
