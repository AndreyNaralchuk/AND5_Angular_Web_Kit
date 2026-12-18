export type AlertKind = 'note' | 'tip' | 'important' | 'warning' | 'caution';
export type Labels = Record<AlertKind, string> & {
    contents: string;
    footnotes: string;
};
export declare function getLabels(lang: string): Labels;
