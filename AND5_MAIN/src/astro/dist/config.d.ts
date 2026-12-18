import type { HtmlMode } from '@and5/md';
import type { AstroUserConfig } from 'astro';
export type And5SiteOptions = {
    site: string;
    lang?: string;
    html?: HtmlMode;
    astro?: AstroUserConfig;
};
export declare function defineAnd5Site(options: And5SiteOptions): AstroUserConfig;
