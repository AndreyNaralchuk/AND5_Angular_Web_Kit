import { type HtmlMode } from '@and5/md';
export declare function createArticleProcessor(options: {
    html: HtmlMode;
    lang: string;
}): import("@astrojs/markdown-remark").MarkdownProcessor<import("@astrojs/markdown-remark").UnifiedResolvedOptions>;
