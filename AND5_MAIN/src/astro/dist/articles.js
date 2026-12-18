import { slug } from 'github-slugger';
// Articles for pages, lists, tags and RSS: newest first, drafts only when asked (`import.meta.env.DEV`).
// Astro does not hide drafts. Never use the result of getCollection without this function.
export function selectArticles(entries, withDrafts) {
    return entries
        .filter((entry) => withDrafts || !entry.data.draft)
        .toSorted((a, b) => b.data.date.getTime() - a.data.date.getTime());
}
// One page for each tag, sorted by name. "CSS" and "css" are the same tag: the first spelling is shown.
// Give it the result of selectArticles: a tag that only drafts use must not be visible.
export function listTags(articles) {
    const pages = new Map();
    for (const article of articles) {
        for (const name of article.data.tags) {
            const key = getTagSlug(name);
            const page = pages.get(key) ?? { slug: key, name, articles: [] };
            if (!page.articles.includes(article)) {
                page.articles.push(article);
            }
            pages.set(key, page);
        }
    }
    return [...pages.values()].toSorted((a, b) => a.name.localeCompare(b.name));
}
// "C#" and "C++" have no letters for the difference, so the signs become words.
export function getTagSlug(name) {
    return slug(name.replace(/#/g, '-sharp').replace(/\+/g, '-plus'));
}
