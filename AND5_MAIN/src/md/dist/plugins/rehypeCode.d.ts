import type { Root } from 'hast';
import type { VFile } from 'vfile';
export declare function rehypeCode(): (tree: Root, file: VFile) => Promise<void>;
