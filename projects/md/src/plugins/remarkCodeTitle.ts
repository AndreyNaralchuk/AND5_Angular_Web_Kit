import type { Root } from 'mdast';
import { visit } from 'unist-util-visit';

const TITLE_PATTERN = /(?:^|\s)title=(?:"([^"]*)"|'([^']*)'|(\S+))/;

// ```ts title="api.ts" -> <code data-title="api.ts">. rehype-raw drops the text after the language,
// so the title must be an attribute before the HTML is made.
export function remarkCodeTitle() {
    return (tree: Root): void => {
        visit(tree, 'code', (code) => {
            const match = TITLE_PATTERN.exec(code.meta ?? '');
            const title = match?.[1] ?? match?.[2] ?? match?.[3] ?? '';

            if (title !== '') {
                code.data = { ...code.data, hProperties: { ...code.data?.hProperties, dataTitle: title } };
            }
        });
    };
}
