import type { Root } from 'mdast';
import type { VFile } from 'vfile';
export declare function remarkAlerts(options: {
    lang: string;
}): (tree: Root, file: VFile) => void;
