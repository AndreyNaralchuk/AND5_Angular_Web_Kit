// The report of this file. The first plugin that needs it makes it.
export function getReport(file) {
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
export function addWarning(file, rule, message, line) {
    getReport(file).warnings.push({ rule, message, line: line ?? 0 });
}
// Astro and renderMarkdown keep the front matter in the same place: file.data.astro.frontmatter.
export function getFrontMatterData(file) {
    const astro = Reflect.get(file.data, 'astro');
    if (typeof astro !== 'object' || astro === null) {
        return {};
    }
    const data = Reflect.get(astro, 'frontmatter');
    return isRecord(data) ? data : {};
}
// Language of the page: front matter first, then the option.
export function getPageLang(file, fallback) {
    const lang = getFrontMatterData(file)['lang'];
    return typeof lang === 'string' && lang !== '' ? lang : fallback;
}
export function isRecord(value) {
    return typeof value === 'object' && value !== null && !Array.isArray(value);
}
