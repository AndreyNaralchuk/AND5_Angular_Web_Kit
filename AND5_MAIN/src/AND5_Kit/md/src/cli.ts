#!/usr/bin/env node
import { readFile } from 'node:fs/promises';
import { parseArgs } from 'node:util';

import { convertPath, type ConvertItem, type ConvertOptions } from './convert.ts';

const USAGE = `and5-md: converts Markdown to HTML

and5-md <INPUT_FILE | INPUT_FOLDER> <OUTPUT_FOLDER> [options]
and5-md <INPUT_FILE | INPUT_FOLDER> --check [options]

  --check            only check, write nothing
  --toc              add a table of contents
  --fragment         only the HTML of the article, without <html>, CSS and scripts
  --lang <code>      language of pages without "lang" in the front matter: en (default), ru, fi
  --html <mode>      HTML inside Markdown: safe (default) or trusted
  --site <url>       home page of the site: links of breadcrumbs, tags and author, footer with links
  --site-name <text> name in the footer: "© <year> <text>"
  --drafts          convert pages with "draft: true" too
  --strict           exit code 1 also for warnings
  --help, --version

Exit code: 0 all pages converted, 1 a page failed (or a warning with --strict), 2 wrong arguments or input not found.`;

type Arguments = {
    input: string;
    output: string;
    isStrict: boolean;
    options: ConvertOptions;
};

// Returns the arguments or the text of the mistake.
function readArguments(args: string[]): Arguments | string {
    let parsed;

    try {
        parsed = parseArgs({
            args,
            allowPositionals: true,
            options: {
                check: { type: 'boolean', default: false },
                toc: { type: 'boolean', default: false },
                fragment: { type: 'boolean', default: false },
                lang: { type: 'string', default: 'en' },
                html: { type: 'string', default: 'safe' },
                site: { type: 'string', default: '' },
                'site-name': { type: 'string', default: '' },
                drafts: { type: 'boolean', default: false },
                strict: { type: 'boolean', default: false },
            },
        });
    } catch (ex: unknown) {
        return ex instanceof Error ? ex.message : String(ex);
    }

    const { values, positionals } = parsed;
    const [input, output = ''] = positionals;

    if (input === undefined || positionals.length > 2 || (output === '' && !values.check)) {
        return 'Give the input and the output folder';
    }

    if (values.html !== 'safe' && values.html !== 'trusted') {
        return '--html must be safe or trusted';
    }

    return {
        input,
        // With --check nothing is written, the folder is used only for the messages.
        output: output === '' ? 'and5-md-check' : output,
        isStrict: values.strict,
        options: {
            html: values.html,
            lang: values.lang,
            isFragment: values.fragment,
            hasToc: values.toc,
            siteHref: values.site,
            siteName: values['site-name'],
            withDrafts: values.drafts,
            isDryRun: values.check,
        },
    };
}

function printItem(item: ConvertItem, isDryRun: boolean): void {
    if (item.status === 'failed') {
        console.error(`FAIL  ${item.input}\n      ${item.error}`);
    } else if (item.status === 'draft') {
        console.log(`DRAFT ${item.input}`);
    } else {
        console.log(isDryRun ? `OK    ${item.input}` : `OK    ${item.input} -> ${item.output}`);
    }

    for (const warning of item.status === 'ok' ? item.warnings : []) {
        const place = warning.line > 0 ? `${item.input}:${warning.line}` : item.input;
        console.warn(`WARN  ${place} ${warning.rule}: ${warning.message}`);
    }
}

async function run(args: string[]): Promise<number> {
    if (args.includes('--help')) {
        console.log(USAGE);
        return 0;
    }

    if (args.includes('--version')) {
        const manifest: unknown = JSON.parse(await readFile(new URL('./package.json', import.meta.url), 'utf8'));
        console.log(String(Reflect.get(Object(manifest), 'version')));
        return 0;
    }

    const parsed = readArguments(args);

    if (typeof parsed === 'string') {
        console.error(`${parsed}\n\n${USAGE}`);
        return 2;
    }

    let result;

    try {
        result = await convertPath(parsed.input, parsed.output, parsed.options);
    } catch (ex: unknown) {
        console.error(ex instanceof Error ? ex.message : String(ex));
        return 2;
    }

    const isDryRun = parsed.options.isDryRun === true;

    for (const item of result.items) {
        printItem(item, isDryRun);
    }

    const count = (status: ConvertItem['status']): number =>
        result.items.filter((item) => item.status === status).length;
    const warnings = result.items.filter((item) => item.status === 'ok').flatMap((item) => item.warnings).length;
    const files = isDryRun ? '' : `, ${result.copiedFiles.length} files copied`;
    console.log(
        `${count('ok')} pages ok, ${count('failed')} failed, ${count('draft')} drafts skipped, ${warnings} warnings${files}`,
    );

    return count('failed') > 0 || (parsed.isStrict && warnings > 0) ? 1 : 0;
}

process.exitCode = await run(process.argv.slice(2));
