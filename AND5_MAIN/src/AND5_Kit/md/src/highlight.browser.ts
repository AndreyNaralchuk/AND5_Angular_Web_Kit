// Syntax colors in a browser, used instead of highlight.ts. No WebAssembly: a strict Content-Security-Policy
// blocks it. Only common languages: each one is a separate file that loads on demand.
import { createBundledHighlighter, createSingletonShorthands } from 'shiki/core';
import { createJavaScriptRegexEngine } from 'shiki/engine/javascript';

const bash = () => import('shiki/langs/bash.mjs');
const bat = () => import('shiki/langs/bat.mjs');
const csharp = () => import('shiki/langs/csharp.mjs');
const docker = () => import('shiki/langs/docker.mjs');
const javascript = () => import('shiki/langs/javascript.mjs');
const markdown = () => import('shiki/langs/markdown.mjs');
const powershell = () => import('shiki/langs/powershell.mjs');
const python = () => import('shiki/langs/python.mjs');
const typescript = () => import('shiki/langs/typescript.mjs');
const yaml = () => import('shiki/langs/yaml.mjs');

const LANGUAGES = {
    apache: () => import('shiki/langs/apache.mjs'),
    bash,
    sh: bash,
    shell: bash,
    bat,
    cmd: bat,
    c: () => import('shiki/langs/c.mjs'),
    cpp: () => import('shiki/langs/cpp.mjs'),
    csharp,
    cs: csharp,
    css: () => import('shiki/langs/css.mjs'),
    diff: () => import('shiki/langs/diff.mjs'),
    docker,
    dockerfile: docker,
    go: () => import('shiki/langs/go.mjs'),
    html: () => import('shiki/langs/html.mjs'),
    ini: () => import('shiki/langs/ini.mjs'),
    java: () => import('shiki/langs/java.mjs'),
    javascript,
    js: javascript,
    json: () => import('shiki/langs/json.mjs'),
    jsonc: () => import('shiki/langs/jsonc.mjs'),
    markdown,
    md: markdown,
    php: () => import('shiki/langs/php.mjs'),
    powershell,
    ps1: powershell,
    python,
    py: python,
    rust: () => import('shiki/langs/rust.mjs'),
    sql: () => import('shiki/langs/sql.mjs'),
    toml: () => import('shiki/langs/toml.mjs'),
    tsx: () => import('shiki/langs/tsx.mjs'),
    typescript,
    ts: typescript,
    xml: () => import('shiki/langs/xml.mjs'),
    yaml,
    yml: yaml,
};

const createHighlighter = createBundledHighlighter({
    langs: LANGUAGES,
    themes: {},
    engine: () => createJavaScriptRegexEngine({ forgiving: true }),
});

export const { codeToHast } = createSingletonShorthands(createHighlighter);

export function hasLanguage(lang: string): boolean {
    return Object.hasOwn(LANGUAGES, lang);
}
