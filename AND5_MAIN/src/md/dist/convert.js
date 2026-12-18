import { copyFile, mkdir, readdir, readFile, stat, writeFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import path from 'node:path';
import { renderPage } from "./page.js";
import { renderMarkdown } from "./render.js";
const CSS_NAME = 'and5-article.css';
const MERMAID_NAME = 'mermaid.min.js';
const SKIPPED_FOLDERS = ['node_modules', 'dist', 'vendor'];
//--------------------------------------------------------------------
//  convertPath / 2026-12-17 / ANa
//--------------------------------------------------------------------
// Converts one .md file or all .md files of a folder to HTML. One bad page does not stop the others.
// Copies the local images and the linked files that are inside the input folder. Checks links between the pages.
// Throws an Error when the input does not exist or has no .md file.
export async function convertPath(input, outputDir, options = {}) {
    const inputPath = path.resolve(input);
    const outputRoot = path.resolve(outputDir);
    const info = await stat(inputPath).catch(() => null);
    if (info === null) {
        throw new Error('Input not found: ' + inputPath);
    }
    const inputRoot = info.isDirectory() ? inputPath : path.dirname(inputPath);
    const files = info.isDirectory() ? await findMarkdownFiles(inputPath, outputRoot) : [inputPath];
    if (files.length === 0 || !files.every((file) => /\.md$/i.test(file))) {
        throw new Error('No .md file: ' + inputPath);
    }
    const pages = [];
    for (const file of files) {
        pages.push(await renderFile(file, inputRoot, outputRoot, options));
    }
    const assets = await checkFiles(pages, inputRoot, outputRoot);
    if (options.isDryRun !== true) {
        await writePages(pages, outputRoot, options);
        for (const asset of assets) {
            const target = path.join(outputRoot, path.relative(inputRoot, asset));
            await mkdir(path.dirname(target), { recursive: true });
            await copyFile(asset, target);
        }
    }
    return {
        items: pages.map(({ status, input, output, warnings, error }) => ({ status, input, output, warnings, error })),
        copiedFiles: assets,
    };
}
// All .md files, sorted. Hidden folders, node_modules, dist, vendor and the output folder are skipped.
async function findMarkdownFiles(folder, outputRoot) {
    const entries = await readdir(folder, { withFileTypes: true });
    const files = [];
    for (const entry of entries.toSorted((a, b) => (a.name < b.name ? -1 : 1))) {
        const fullPath = path.join(folder, entry.name);
        if (entry.isDirectory()) {
            const isSkipped = entry.name.startsWith('.') || SKIPPED_FOLDERS.includes(entry.name);
            if (!isSkipped && fullPath !== outputRoot) {
                files.push(...(await findMarkdownFiles(fullPath, outputRoot)));
            }
        }
        else if (/\.md$/i.test(entry.name)) {
            files.push(fullPath);
        }
    }
    return files;
}
async function renderFile(file, inputRoot, outputRoot, options) {
    const output = path.join(outputRoot, path.relative(inputRoot, file)).replace(/\.md$/i, '.html');
    const page = { status: 'ok', input: file, output, warnings: [], error: '' };
    try {
        // links: "file" is the only mode that fits to the files that this function writes.
        page.result = await renderMarkdown(await readFile(file, 'utf8'), { ...options, links: 'file' }, file);
        page.warnings = page.result.warnings;
        if (page.result.frontMatter.draft && options.withDrafts !== true) {
            page.status = 'draft';
        }
    }
    catch (ex) {
        page.status = 'failed';
        page.error = ex instanceof Error ? ex.message : String(ex);
    }
    return page;
}
// Checks images and links of all pages. Returns the files to copy, each one once.
async function checkFiles(pages, inputRoot, outputRoot) {
    const pagesByInput = new Map(pages.map((page) => [page.input.toLowerCase(), page]));
    const assets = new Set();
    for (const page of pages) {
        if (page.status !== 'ok' || page.result === undefined) {
            continue;
        }
        const targets = [...page.result.images, ...page.result.links];
        for (const target of targets) {
            const fullPath = path.resolve(path.dirname(page.input), target.path);
            const linkedPage = pagesByInput.get(fullPath.toLowerCase());
            if (linkedPage !== undefined) {
                checkPageLink(page, linkedPage, target.anchor, target.path, target.line);
                continue;
            }
            const info = await stat(fullPath).catch(() => null);
            if (info === null) {
                page.warnings.push({
                    rule: 'missing-file',
                    message: `${target.path} does not exist`,
                    line: target.line,
                });
            }
            else if (!info.isFile() || !isInside(fullPath, inputRoot) || /\.mdx?$/i.test(fullPath)) {
                page.warnings.push({
                    rule: 'file-not-copied',
                    message: `${target.path} is not converted and not copied, the link will not work`,
                    line: target.line,
                });
            }
            else if (!isInside(fullPath, outputRoot)) {
                assets.add(fullPath);
            }
        }
    }
    return [...assets];
}
function checkPageLink(page, linked, anchor, linkPath, line) {
    if (linked.status !== 'ok') {
        const reason = linked.status === 'draft' ? 'a draft' : 'not converted';
        page.warnings.push({ rule: 'missing-file', message: `${linkPath} is ${reason}`, line });
    }
    else if (anchor !== '' && linked.result?.ids.includes(anchor) !== true) {
        page.warnings.push({ rule: 'missing-anchor', message: `#${anchor} does not exist in ${linkPath}`, line });
    }
}
async function writePages(pages, outputRoot, options) {
    let hasPage = false;
    let hasMermaid = false;
    for (const page of pages) {
        if (page.status !== 'ok' || page.result === undefined) {
            continue;
        }
        const toRoot = path.relative(path.dirname(page.output), outputRoot).split(path.sep).join('/');
        const prefix = toRoot === '' ? '' : toRoot + '/';
        const html = options.isFragment === true
            ? page.result.html + '\n'
            : renderPage(page.result, {
                lang: options.lang ?? 'en',
                cssHref: prefix + CSS_NAME,
                mermaidHref: prefix + MERMAID_NAME,
                hasToc: options.hasToc === true,
            });
        await mkdir(path.dirname(page.output), { recursive: true });
        await writeFile(page.output, html, 'utf8');
        hasPage = true;
        hasMermaid ||= page.result.hasMermaid;
    }
    if (options.isFragment === true || !hasPage) {
        return;
    }
    const require = createRequire(import.meta.url);
    const css = [
        await readFile(require.resolve('@and5/md/styles/tokens.css'), 'utf8'),
        await readFile(require.resolve('@and5/md/styles/article.css'), 'utf8'),
    ];
    await writeFile(path.join(outputRoot, CSS_NAME), css.join('\n'), 'utf8');
    if (hasMermaid) {
        await copyFile(require.resolve('mermaid/dist/mermaid.min.js'), path.join(outputRoot, MERMAID_NAME));
    }
}
function isInside(file, folder) {
    const relative = path.relative(folder, file);
    return relative !== '' && !relative.startsWith('..') && !path.isAbsolute(relative);
}
