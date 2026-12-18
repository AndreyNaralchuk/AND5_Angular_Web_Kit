import type { MdOptions } from './types.ts';
export declare function createMdPlugins(options?: MdOptions): {
    remarkPlugins: (() => (tree: import("mdast").Root, file: import("vfile").VFile) => void)[];
    rehypePlugins: (() => (tree: import("hast").Root, file: import("vfile").VFile) => void)[];
};
