// Syntax colors in Node.js: all languages of Shiki. In a browser the bundler takes highlight.browser.ts instead:
// see "browser" in package.json.
import { bundledLanguages, bundledLanguagesAlias, codeToHast } from 'shiki';

export { codeToHast };

export function hasLanguage(lang: string): boolean {
    return Object.hasOwn(bundledLanguages, lang) || Object.hasOwn(bundledLanguagesAlias, lang);
}
