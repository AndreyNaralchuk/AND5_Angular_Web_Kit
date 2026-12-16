import { createMdPlugins, getReport, type HtmlMode } from '@and5/md';
import { unified } from '@astrojs/markdown-remark';

//--------------------------------------------------------------------
//  createArticleProcessor / 2026-12-17 / ANa
//--------------------------------------------------------------------
// The Markdown processor for Astro with the plugins of @and5/md. .mdx files use it too.
// GFM is on and smart quotes are off, as in renderMarkdown: the same text must give the same HTML.
export function createArticleProcessor(options: { html: HtmlMode; lang: string }) {
    const { remarkPlugins, rehypePlugins } = createMdPlugins({ ...options, links: 'folder' });

    return unified({
        remarkPlugins,
        rehypePlugins: [...rehypePlugins, showWarnings],
        gfm: true,
        smartypants: false,
    });
}

// Prints the warnings of an article in the log of the build.
function showWarnings() {
    return (_tree: unknown, file: Parameters<typeof getReport>[0]): void => {
        for (const warning of getReport(file).warnings) {
            console.warn(`[and5] ${file.path} ${warning.rule}: ${warning.message}`);
        }
    };
}
