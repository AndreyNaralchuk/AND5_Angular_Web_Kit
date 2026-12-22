import type { Root } from 'hast';
import { SKIP, visit } from 'unist-util-visit';

// A wide table scrolls inside its own box and does not break the page on a phone.
export function rehypeTables() {
    return (tree: Root): void => {
        visit(tree, 'element', (element, index, parent) => {
            if (element.tagName !== 'table' || index === undefined || parent === undefined) {
                return undefined;
            }

            parent.children[index] = {
                type: 'element',
                tagName: 'div',
                properties: { className: ['and5-table'], tabIndex: 0 },
                children: [element],
            };

            return SKIP;
        });
    };
}
