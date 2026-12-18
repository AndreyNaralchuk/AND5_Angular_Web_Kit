import type { MdOptions, MdResult } from './types.ts';
export declare function renderMarkdown(source: string, options?: MdOptions, filePath?: string): Promise<MdResult>;
