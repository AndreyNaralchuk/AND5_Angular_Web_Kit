import type { Root } from 'hast';
import type { VFile } from 'vfile';
import type { LinkMode } from '../types.ts';
export declare function rehypeLinks(options: {
    links: LinkMode;
}): (tree: Root, file: VFile) => void;
