import { parse } from 'yaml';

import { isRecord } from './report.ts';
import type { FrontMatter } from './types.ts';

// "---" in the first line, YAML, "---". A BOM before it is allowed.
const FRONT_MATTER_PATTERN = /^﻿?---[ \t]*\r?\n(?:([\s\S]*?)\r?\n)?---[ \t]*(?:\r?\n|$)/;
const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}(?:[T ].*)?$/;

// Text fields: name in FrontMatter, name in the YAML.
const TEXT_FIELDS = [
    ['title', 'title'],
    ['description', 'description'],
    ['lang', 'lang'],
    ['section', 'section'],
    ['sectionTitle', 'section_title'],
    ['author', 'author'],
    ['authorRole', 'author_role'],
    ['authorInitials', 'author_initials'],
] as const;

type ParsedFrontMatter = {
    frontMatter: FrontMatter;
    body: string;
    problems: string[];
};

//--------------------------------------------------------------------
//  parseFrontMatter / 2026-12-17 / ANa
//--------------------------------------------------------------------
// Splits a Markdown file into front matter and body. The body keeps its line numbers: the front matter
// becomes empty lines. A wrong field gives a problem text and is left out. Broken YAML throws an Error.
export function parseFrontMatter(source: string): ParsedFrontMatter {
    const match = FRONT_MATTER_PATTERN.exec(source);

    if (match === null) {
        return { frontMatter: { tags: [], draft: false, data: {} }, body: source.replace(/^﻿/, ''), problems: [] };
    }

    const data = parseYaml(match[1] ?? '');
    const body = '\n'.repeat(match[0].split('\n').length - 1) + source.slice(match[0].length);
    const problems: string[] = [];
    const frontMatter: FrontMatter = { tags: [], draft: false, data };

    for (const [field, name] of TEXT_FIELDS) {
        const value = data[name];

        if (typeof value === 'string' && value.trim() !== '') {
            frontMatter[field] = value.trim();
        } else if (value !== undefined) {
            problems.push(`"${name}" must be a text`);
        }
    }

    for (const field of ['date', 'updated'] as const) {
        const value = data[field];

        if (typeof value === 'string' && isDate(value)) {
            frontMatter[field] = value;
        } else if (value !== undefined) {
            problems.push(`"${field}" must be a date YYYY-MM-DD`);
        }
    }

    const tags = data['tags'];

    if (Array.isArray(tags) && tags.every((tag) => typeof tag === 'string')) {
        frontMatter.tags = tags;
    } else if (tags !== undefined) {
        problems.push('"tags" must be a list of texts');
    }

    if (typeof data['draft'] === 'boolean') {
        frontMatter.draft = data['draft'];
    } else if (data['draft'] !== undefined) {
        // A draft must never go public because of a typing error.
        frontMatter.draft = true;
        problems.push('"draft" must be true or false, the page is handled as a draft');
    }

    return { frontMatter, body, problems };
}

function parseYaml(text: string): Record<string, unknown> {
    let data: unknown;

    try {
        data = parse(text);
    } catch (ex: unknown) {
        const message = ex instanceof Error ? (ex.message.split('\n')[0] ?? '') : String(ex);
        throw new Error('Front matter is not valid YAML: ' + message, { cause: ex });
    }

    if (data === null || data === undefined) {
        return {};
    }

    if (!isRecord(data)) {
        throw new Error('Front matter must have lines "field: value"');
    }

    return data;
}

// "2026-02-31" is not a date: the Date object would move it to March.
function isDate(value: string): boolean {
    if (!DATE_PATTERN.test(value) || Number.isNaN(Date.parse(value))) {
        return false;
    }

    const day = new Date(value.slice(0, 10) + 'T00:00:00Z');

    return !Number.isNaN(day.getTime()) && day.toISOString().slice(0, 10) === value.slice(0, 10);
}
