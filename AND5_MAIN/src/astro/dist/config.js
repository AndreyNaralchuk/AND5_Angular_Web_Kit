import angular from '@analogjs/astro-angular';
import mdx from '@astrojs/mdx';
import sitemap from '@astrojs/sitemap';
import { pagefindIndex } from "./pagefind.js";
import { createArticleProcessor } from "./processor.js";
// The Angular plugin empties each .ts file that is not Angular code (found 2026-12-17: "NAVIGATION is not exported").
// So it gets only the files that import Angular.
const ANGULAR_OPTIONS = { transformFilter: (code) => code.includes('@angular/core') };
//--------------------------------------------------------------------
//  defineAnd5Site / 2026-12-17 / ANa
//--------------------------------------------------------------------
// Complete Astro configuration of a site: static pages as folders, Markdown of @and5/md, MDX, Angular islands,
// sitemap.xml and the Pagefind index.
export function defineAnd5Site(options) {
    const { site, lang = 'en', html = 'safe', astro = {} } = options;
    return {
        output: 'static',
        ...astro,
        site,
        trailingSlash: 'always',
        build: { format: 'directory', ...astro.build },
        markdown: {
            // rehypeCode of @and5/md makes the colors: classes, no style attributes.
            syntaxHighlight: false,
            processor: createArticleProcessor({ html, lang }),
        },
        integrations: [mdx(), angular(ANGULAR_OPTIONS), sitemap(), pagefindIndex(), ...(astro.integrations ?? [])],
        vite: {
            ...astro.vite,
            // The packages hold .astro files and Angular components: Vite must compile them.
            ssr: { noExternal: ['@and5/**'], ...astro.vite?.ssr },
        },
    };
}
