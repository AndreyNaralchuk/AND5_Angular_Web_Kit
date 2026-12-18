import type { FrontMatter } from './types.ts';
type ParsedFrontMatter = {
    frontMatter: FrontMatter;
    body: string;
    problems: string[];
};
export declare function parseFrontMatter(source: string): ParsedFrontMatter;
export {};
