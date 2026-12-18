import type { MdOptions, MdWarning } from './types.ts';
export type ConvertOptions = MdOptions & {
    isFragment?: boolean;
    hasToc?: boolean;
    withDrafts?: boolean;
    isDryRun?: boolean;
};
export type ConvertItem = {
    status: 'ok' | 'draft' | 'failed';
    input: string;
    output: string;
    warnings: MdWarning[];
    error: string;
};
export type ConvertResult = {
    items: ConvertItem[];
    copiedFiles: string[];
};
export declare function convertPath(input: string, outputDir: string, options?: ConvertOptions): Promise<ConvertResult>;
