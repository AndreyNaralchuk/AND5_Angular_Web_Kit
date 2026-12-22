export type AlertKind = 'note' | 'tip' | 'important' | 'warning' | 'caution';

export type Labels = Record<AlertKind, string> & {
    contents: string;
    footnotes: string;
    // Head of the page.
    blog: string;
    path: string;
    tags: string;
    minutes: string;
    updated: string;
    // Copy button of a code block.
    copy: string;
    copied: string;
    // Footer of the site.
    articles: string;
    projects: string;
    search: string;
};

const ENGLISH: Labels = {
    note: 'Note',
    tip: 'Tip',
    important: 'Important',
    warning: 'Warning',
    caution: 'Caution',
    contents: 'Contents',
    footnotes: 'Footnotes',
    blog: 'Blog',
    path: 'Path to the article',
    tags: 'Tags',
    minutes: 'min read',
    updated: 'updated',
    copy: 'Copy',
    copied: 'Copied',
    articles: 'Articles',
    projects: 'Projects',
    search: 'Search',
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
        blog: 'Блог',
        path: 'Путь к статье',
        tags: 'Теги',
        minutes: 'мин чтения',
        updated: 'обновлено',
        copy: 'Копировать',
        copied: 'Скопировано',
        articles: 'Статьи',
        projects: 'Мои проекты',
        search: 'Поиск',
    },
    fi: {
        note: 'Huomautus',
        tip: 'Vinkki',
        important: 'Tärkeää',
        warning: 'Varoitus',
        caution: 'Vaara',
        contents: 'Sisällys',
        footnotes: 'Alaviitteet',
        blog: 'Blogi',
        path: 'Polku artikkeliin',
        tags: 'Tunnisteet',
        minutes: 'min lukuaika',
        updated: 'päivitetty',
        copy: 'Kopioi',
        copied: 'Kopioitu',
        articles: 'Artikkelit',
        projects: 'Projektit',
        search: 'Haku',
    },
};

// "ru-RU" -> Russian texts. Unknown language -> English texts.
export function getLabels(lang: string): Labels {
    return LABELS[lang.toLowerCase().split('-')[0] ?? ''] ?? ENGLISH;
}
