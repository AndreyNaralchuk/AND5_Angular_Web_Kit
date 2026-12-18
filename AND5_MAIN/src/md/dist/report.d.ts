import type { VFile } from 'vfile';
import type { MdReport, MdWarningRule } from './types.ts';
declare module 'vfile' {
    interface DataMap {
        and5: MdReport;
    }
}
export declare function getReport(file: VFile): MdReport;
export declare function addWarning(file: VFile, rule: MdWarningRule, message: string, line: number | undefined): void;
export declare function getFrontMatterData(file: VFile): Record<string, unknown>;
export declare function getPageLang(file: VFile, fallback: string): string;
export declare function isRecord(value: unknown): value is Record<string, unknown>;
