import { rehypeCode } from "./plugins/rehypeCode.js";
import { rehypeHeadings } from "./plugins/rehypeHeadings.js";
import { rehypeHtml } from "./plugins/rehypeHtml.js";
import { rehypeLinks } from "./plugins/rehypeLinks.js";
import { rehypeStatistics } from "./plugins/rehypeStatistics.js";
import { rehypeTables } from "./plugins/rehypeTables.js";
import { remarkAlerts } from "./plugins/remarkAlerts.js";
import { remarkCodeTitle } from "./plugins/remarkCodeTitle.js";
//--------------------------------------------------------------------
//  createMdPlugins / 2026-12-17 / ANa
//--------------------------------------------------------------------
// The one list of plugins for renderMarkdown and for Astro (`unified({...})` of @astrojs/markdown-remark).
// The order matters: first clean the HTML of the author, then add own marks, then check links.
export function createMdPlugins(options = {}) {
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
