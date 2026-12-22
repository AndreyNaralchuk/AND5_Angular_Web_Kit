// Front matter fields that the framework knows. All fields, also unknown ones, are in `data`.
export type FrontMatter = {
    title?: string;
    description?: string;
    date?: string;
    updated?: string;
    tags: string[];
    lang?: string;
    draft: boolean;
    // Head of the page (renderPage): breadcrumbs and the author bar.
    // section: name for the link to the shelf of the site, sectionTitle: its text (else section).
    section?: string;
    sectionTitle?: string;
    author?: string;
    authorRole?: string;
    // Text in the circle of the author bar (else the first letters of `author`).
    authorInitials?: string;
    data: Record<string, unknown>;
};

export type MdHeading = {
    depth: number;
    slug: string;
    text: string;
};

export type MdWarningRule =
    | 'front-matter'
    | 'html-removed'
    | 'unknown-language'
    | 'image-alt'
    | 'missing-anchor'
    | 'missing-file'
    | 'file-not-copied';

export type MdWarning = {
    rule: MdWarningRule;
    message: string;
    // Line in the Markdown file, 0 = not known.
    line: number;
};

export type MdLink = {
    path: string;
    anchor: string;
    line: number;
};

// safe:    HTML inside Markdown is cleaned: no scripts, styles, event handlers, "javascript:" links.
// trusted: HTML inside Markdown stays as it is. Only for own texts.
export type HtmlMode = 'safe' | 'trusted';

// file:   other.md -> other.html (pages are files)
// folder: other.md -> ../other/ (each page is a folder with index.html, as in Astro)
// keep:   no change
export type LinkMode = 'file' | 'folder' | 'keep';

export type MdOptions = {
    html?: HtmlMode;
    links?: LinkMode;
    // Language of the texts that the converter adds, when the front matter has no `lang`.
    lang?: string;
};

// What the plugins collect for one file. It is in `file.data.and5`.
export type MdReport = {
    headings: MdHeading[];
    // Local files of the page, as written in the Markdown file, without "?..." and "#...".
    images: MdLink[];
    links: MdLink[];
    // All ids of the page: targets for "page.md#id".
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
