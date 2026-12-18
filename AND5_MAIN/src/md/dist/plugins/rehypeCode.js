import { toString } from 'hast-util-to-string';
import { bundledLanguages, bundledLanguagesAlias, codeToHast, createCssVariablesTheme, } from 'shiki';
import { visit } from 'unist-util-visit';
import { addWarning, getReport } from "../report.js";
const PLAIN_LANGUAGES = ['', 'text', 'txt', 'plain', 'plaintext'];
const THEME = createCssVariablesTheme({ name: 'and5', variablePrefix: '--a5-', fontStyle: true });
// Shiki writes the color as style="color:var(--a5-token-keyword)". Classes are used instead:
// a strict Content-Security-Policy blocks style attributes.
const STYLE_TO_CLASS = {
    name: 'and5-style-to-class',
    span(span) {
        const style = String(span.properties['style'] ?? '');
        const token = /--a5-token-([a-z-]+)/.exec(style)?.[1];
        const classNames = [];
        if (token !== undefined) {
            classNames.push('a5-tk-' + token);
        }
        if (/font-style:\s*italic/.test(style)) {
            classNames.push('a5-tk-italic');
        }
        if (/font-weight:\s*bold/.test(style)) {
            classNames.push('a5-tk-bold');
        }
        span.properties = classNames.length === 0 ? {} : { className: classNames };
    },
};
//--------------------------------------------------------------------
//  rehypeCode / 2026-12-17 / ANa
//--------------------------------------------------------------------
// Colors code blocks at build time (Shiki, classes a5-tk-...). "mermaid" blocks become <pre class="mermaid">:
// the browser draws them. An unknown language gives a warning and plain text.
export function rehypeCode() {
    return async (tree, file) => {
        const blocks = [];
        visit(tree, 'element', (element) => {
            const block = element.tagName === 'pre' ? readBlock(element) : undefined;
            if (block !== undefined) {
                blocks.push(block);
            }
        });
        for (const block of blocks) {
            if (block.lang === 'mermaid') {
                const diagram = makeElement('pre', { className: ['mermaid'] }, [{ type: 'text', value: block.text }]);
                getReport(file).hasMermaid = true;
                replaceWithFigure(block.pre, { className: ['a5-diagram'] }, [diagram]);
            }
            else {
                replaceWithFigure(block.pre, { className: ['a5-code'], dataLang: block.lang === '' ? 'text' : block.lang }, await renderCode(block, file));
            }
        }
    };
}
// <pre><code class="language-ts" data-title="api.ts">. Other <pre> elements are not code blocks.
function readBlock(pre) {
    const code = pre.children[0];
    if (pre.children.length !== 1 || code?.type !== 'element' || code.tagName !== 'code') {
        return undefined;
    }
    const classNames = Array.isArray(code.properties['className']) ? code.properties['className'].map(String) : [];
    const langClass = classNames.find((name) => name.startsWith('language-')) ?? '';
    const title = code.properties['dataTitle'];
    return {
        pre,
        lang: langClass.slice('language-'.length).toLowerCase(),
        title: typeof title === 'string' ? title : '',
        text: toString(code).replace(/\n$/, ''),
    };
}
async function renderCode(block, file) {
    const isKnown = Object.hasOwn(bundledLanguages, block.lang) || Object.hasOwn(bundledLanguagesAlias, block.lang);
    if (!isKnown && !PLAIN_LANGUAGES.includes(block.lang)) {
        addWarning(file, 'unknown-language', `No syntax colors for "${block.lang}"`, block.pre.position?.start.line);
    }
    const code = isKnown ? await highlight(block) : makeElement('code', {}, [{ type: 'text', value: block.text }]);
    // tabindex: a wide block can be scrolled with the keyboard.
    const content = [makeElement('pre', { tabIndex: 0 }, [code])];
    if (block.title !== '') {
        const title = { type: 'text', value: block.title };
        content.unshift(makeElement('figcaption', { className: ['a5-code__title'] }, [title]));
    }
    return content;
}
// The <code> element with one <span class="line"> for each line.
async function highlight(block) {
    const root = await codeToHast(block.text, { lang: block.lang, theme: THEME, transformers: [STYLE_TO_CLASS] });
    const pre = root.children[0];
    const code = pre?.type === 'element' ? pre.children[0] : undefined;
    if (code?.type !== 'element') {
        throw new Error(`Shiki gave no <code> for "${block.lang}"`);
    }
    return code;
}
function makeElement(tagName, properties, children) {
    return { type: 'element', tagName, properties, children };
}
function replaceWithFigure(node, properties, children) {
    node.tagName = 'figure';
    node.properties = properties;
    node.children = children;
}
