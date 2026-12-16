import { rehypeCode } from './plugins/rehypeCode.ts';
import { rehypeHeadings } from './plugins/rehypeHeadings.ts';
import { rehypeHtml } from './plugins/rehypeHtml.ts';
import { rehypeLinks } from './plugins/rehypeLinks.ts';
import { rehypeStatistics } from './plugins/rehypeStatistics.ts';
import { rehypeTables } from './plugins/rehypeTables.ts';
import { remarkAlerts } from './plugins/remarkAlerts.ts';
import { remarkCodeTitle } from './plugins/remarkCodeTitle.ts';
import type { MdOptions } from './types.ts';

//--------------------------------------------------------------------
//  createMdPlugins / 2026-12-17 / ANa
//--------------------------------------------------------------------
// The one list of plugins for renderMarkdown and for Astro (`unified({...})` of @astrojs/markdown-remark).
// The order matters: first clean the HTML of the author, then add own marks, then check links.
export function createMdPlugins(options: MdOptions = {}) {
    const { html = 'safe', links = 'file', lang = 'en' } = options;

    return {
        remarkPlugins: [() => remarkAlerts({ lang }), remarkCodeTitle],
        rehypePlugins: [
            () => rehypeHtml({ html }),
            () => rehypeHeadings({ lang }),
            rehypeCode,
            rehypeTables,
            () => rehypeLinks({ links }),
            rehypeStatistics,
        ],
    };
}
