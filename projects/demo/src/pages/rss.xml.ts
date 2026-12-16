import { selectArticles } from '@and5/astro/articles';
import rss from '@astrojs/rss';
import type { APIContext } from 'astro';
import { getCollection } from 'astro:content';

import { SITE_NAME } from '../site';

export async function GET(context: APIContext): Promise<Response> {
    const articles = selectArticles(await getCollection('blog'), false);

    return rss({
        title: SITE_NAME,
        description: 'New articles',
        site: context.site ?? context.url,
        items: articles.map((article) => ({
            title: article.data.title,
            description: article.data.description,
            pubDate: article.data.date,
            categories: article.data.tags,
            link: `/blog/${article.id}/`,
        })),
    });
}
