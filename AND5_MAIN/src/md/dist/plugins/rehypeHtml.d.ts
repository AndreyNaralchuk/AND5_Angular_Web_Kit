import type { Root } from 'hast';
import type { VFile } from 'vfile';
import type { HtmlMode } from '../types.ts';
export declare function rehypeHtml(options: {
    html: HtmlMode;
}): (tree: Root, file: VFile) => Root;
