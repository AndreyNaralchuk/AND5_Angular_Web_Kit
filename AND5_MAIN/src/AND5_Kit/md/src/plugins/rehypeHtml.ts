import type { Root } from 'hast';
import rehypeRaw from 'rehype-raw';
import rehypeSanitize, { defaultSchema, type Options as Schema } from 'rehype-sanitize';
import { visit } from 'unist-util-visit';
import type { VFile } from 'vfile';

import { addWarning } from '../report.ts';
import type { HtmlMode } from '../types.ts';

// GitHub rules plus the marks that the remark plugins of this package add.
const SCHEMA: Schema = {
    ...defaultSchema,
    // Ids stay as the author wrote them: links "#id" must work.
    clobberPrefix: '',
    strip: ['script', 'style', 'iframe', 'object', 'embed', 'noscript', 'template', 'title', 'textarea'],
    tagNames: [...(defaultSchema.tagNames ?? []), 'abbr', 'figure', 'figcaption', 'mark', 'small', 'time', 'u'],
    attributes: {
        ...defaultSchema.attributes,
        '*': [...(defaultSchema.attributes?.['*'] ?? []), 'id', 'title', 'lang'],
        code: [['className', /^language-./], 'dataTitle'],
        div: [
            ...(defaultSchema.attributes?.['div'] ?? []),
            ['className', /^and5-alert/, 'and5-callout'],
            ['role', 'note'],
        ],
        p: [['className', 'and5-alert__title']],
        time: ['dateTime'],
    },
    protocols: {
        ...defaultSchema.protocols,
        href: [...(defaultSchema.protocols?.['href'] ?? []), 'tel'],
    },
};

const ALLOWED_TAGS = new Set(SCHEMA.tagNames);

//--------------------------------------------------------------------
//  rehypeHtml / 2026-12-17 / ANa
//--------------------------------------------------------------------
// Parses the HTML inside Markdown. In the mode "safe" it removes everything that can run code or break the page
// design, and gives a warning for it. MDX files are skipped: they have no raw HTML, MDX is code of the author.
export function rehypeHtml(options: { html: HtmlMode }) {
    const parseRaw = rehypeRaw();
    const sanitize = rehypeSanitize(SCHEMA);

    return (tree: Root, file: VFile): Root => {
        if (file.extname === '.mdx' || hasMdxNode(tree)) {
            return tree;
        }

        const parsed = parseRaw(tree, file) as Root;

        if (options.html === 'trusted') {
            return parsed;
        }

        warnAboutRemoved(parsed, file);

        return sanitize(parsed) as Root;
    };
}

function hasMdxNode(tree: Root): boolean {
    let isFound = false;

    visit(tree, (node) => {
        isFound ||= node.type.startsWith('mdx');
    });

    return isFound;
}

function warnAboutRemoved(tree: Root, file: VFile): void {
    visit(tree, 'element', (element) => {
        const line = element.position?.start.line;

        if (!ALLOWED_TAGS.has(element.tagName)) {
            addWarning(file, 'html-removed', `<${element.tagName}> is not allowed`, line);
        }

        for (const [name, value] of Object.entries(element.properties)) {
            const isUrl = name === 'href' || name === 'src';
            const isCodeUrl = isUrl && /^\s*(?:javascript|vbscript|data):/i.test(String(value));

            if (/^on/i.test(name) || name === 'style' || isCodeUrl) {
                addWarning(file, 'html-removed', `${name.toLowerCase()} in <${element.tagName}> is not allowed`, line);
            }
        }
    });
}
