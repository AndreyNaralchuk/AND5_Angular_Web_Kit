import type { Root } from 'hast';
import type { VFile } from 'vfile';
export declare function rehypeHeadings(options: {
    lang: string;
}): (tree: Root, file: VFile) => void;
