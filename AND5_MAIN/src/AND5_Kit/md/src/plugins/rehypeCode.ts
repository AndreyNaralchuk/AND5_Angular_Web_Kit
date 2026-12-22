import type { Element, ElementContent, Root } from 'hast';
import { toString } from 'hast-util-to-string';
import {
    bundledLanguages,
    bundledLanguagesAlias,
    codeToHast,
    createCssVariablesTheme,
    type ShikiTransformer,
} from 'shiki';
import { visit } from 'unist-util-visit';
import type { VFile } from 'vfile';

import { addWarning, getReport } from '../report.ts';

const PLAIN_LANGUAGES = ['', 'text', 'txt', 'plain', 'plaintext'];
const THEME = createCssVariablesTheme({ name: 'and5', variablePrefix: '--and5-', fontStyle: true });

// Shiki writes the color as style="color:var(--and5-token-keyword)". Classes are used instead:
// a strict Content-Security-Policy blocks style attributes.
const STYLE_TO_CLASS: ShikiTransformer = {
    name: 'and5-style-to-class',
    span(span) {
        const style = String(span.properties['style'] ?? '');
        const token = /--and5-token-([a-z-]+)/.exec(style)?.[1];
        const classNames: string[] = [];

        if (token !== undefined) {
            classNames.push('and5-tk-' + token);
        }

        if (/font-style:\s*italic/.test(style)) {
            classNames.push('and5-tk-italic');
        }

        if (/font-weight:\s*bold/.test(style)) {
            classNames.push('and5-tk-bold');
        }

        span.properties = classNames.length === 0 ? {} : { className: classNames };
    },
};

type CodeBlock = {
    pre: Element;
    lang: string;
    title: string;
    text: string;
};

//--------------------------------------------------------------------
//  rehypeCode / 2026-12-17 / ANa
//--------------------------------------------------------------------
// Colors code blocks at build time (Shiki, classes and5-tk-...). "mermaid" blocks become <pre class="mermaid">:
// the browser draws them. An unknown language gives a warning and plain text.
export function rehypeCode() {
    return async (tree: Root, file: VFile): Promise<void> => {
        const blocks: CodeBlock[] = [];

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
                replaceWithFigure(block.pre, { className: ['and5-diagram'] }, [diagram]);
            } else {
                replaceWithFigure(
                    block.pre,
                    { className: ['and5-code'], dataLang: block.lang === '' ? 'text' : block.lang },
                    await renderCode(block, file),
                );
            }
        }
    };
}

// <pre><code class="language-ts" data-title="api.ts">. Other <pre> elements are not code blocks.
function readBlock(pre: Element): CodeBlock | undefined {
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

async function renderCode(block: CodeBlock, file: VFile): Promise<ElementContent[]> {
    const isKnown = Object.hasOwn(bundledLanguages, block.lang) || Object.hasOwn(bundledLanguagesAlias, block.lang);

    if (!isKnown && !PLAIN_LANGUAGES.includes(block.lang)) {
        addWarning(file, 'unknown-language', `No syntax colors for "${block.lang}"`, block.pre.position?.start.line);
    }

    const code = isKnown ? await highlight(block) : makeElement('code', {}, [{ type: 'text', value: block.text }]);
    // tabindex: a wide block can be scrolled with the keyboard.
    const content: ElementContent[] = [makeElement('pre', { tabIndex: 0 }, [code])];

    if (block.title !== '') {
        const title: ElementContent = { type: 'text', value: block.title };
        content.unshift(makeElement('figcaption', { className: ['and5-code__title'] }, [title]));
    }

    return content;
}

// The <code> element with one <span class="line"> for each line.
async function highlight(block: CodeBlock): Promise<Element> {
    const root = await codeToHast(block.text, { lang: block.lang, theme: THEME, transformers: [STYLE_TO_CLASS] });
    const pre = root.children[0];
    const code = pre?.type === 'element' ? pre.children[0] : undefined;

    if (code?.type !== 'element') {
        throw new Error(`Shiki gave no <code> for "${block.lang}"`);
    }

    return code;
}

function makeElement(tagName: string, properties: Element['properties'], children: ElementContent[]): Element {
    return { type: 'element', tagName, properties, children };
}

function replaceWithFigure(node: Element, properties: Element['properties'], children: ElementContent[]): void {
    node.tagName = 'figure';
    node.properties = properties;
    node.children = children;
}
