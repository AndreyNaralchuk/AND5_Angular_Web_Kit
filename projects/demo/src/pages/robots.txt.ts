import type { APIContext } from 'astro';

export function GET(context: APIContext): Response {
    const sitemap = new URL('sitemap-index.xml', context.site ?? context.url);

    return new Response(`User-agent: *\nAllow: /\n\nSitemap: ${sitemap.href}\n`);
}
