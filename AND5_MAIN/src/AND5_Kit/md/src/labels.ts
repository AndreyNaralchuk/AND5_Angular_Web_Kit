export type AlertKind = 'note' | 'tip' | 'important' | 'warning' | 'caution';

export type Labels = Record<AlertKind, string> & {
    contents: string;
    footnotes: string;
};

const ENGLISH: Labels = {
    note: 'Note',
    tip: 'Tip',
    important: 'Important',
    warning: 'Warning',
    caution: 'Caution',
    contents: 'Contents',
    footnotes: 'Footnotes',
};

// Texts that the converter adds to a page.
const LABELS: Record<string, Labels> = {
    en: ENGLISH,
    ru: {
        note: 'Примечание',
        tip: 'Совет',
        important: 'Важно',
        warning: 'Внимание',
        caution: 'Осторожно',
        contents: 'Содержание',
        footnotes: 'Сноски',
    },
    fi: {
        note: 'Huomautus',
        tip: 'Vinkki',
        important: 'Tärkeää',
        warning: 'Varoitus',
        caution: 'Vaara',
        contents: 'Sisällys',
        footnotes: 'Alaviitteet',
    },
};

// "ru-RU" -> Russian texts. Unknown language -> English texts.
export function getLabels(lang: string): Labels {
    return LABELS[lang.toLowerCase().split('-')[0] ?? ''] ?? ENGLISH;
}
