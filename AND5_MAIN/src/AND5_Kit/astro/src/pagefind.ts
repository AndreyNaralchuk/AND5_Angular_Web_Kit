import { fileURLToPath } from 'node:url';

import type { AstroIntegration } from 'astro';
import { close, createIndex } from 'pagefind';

//--------------------------------------------------------------------
//  pagefindIndex / 2026-12-17 / ANa
//--------------------------------------------------------------------
// Makes the search index in dist/pagefind after the build. Only elements with data-pagefind-body are in the index:
// the layout ArticleLayout sets it. Throws an Error when Pagefind reports a problem: the build stops.
export function pagefindIndex(): AstroIntegration {
    return {
        name: '@and5/pagefind',
        hooks: {
            'astro:build:done': async ({ dir, logger }) => {
                const folder = fileURLToPath(dir);

                try {
                    const { index, errors } = await createIndex({});

                    if (index === undefined) {
                        throw new Error('Pagefind: ' + errors.join('; '));
                    }

                    const added = await index.addDirectory({ path: folder });
                    const written = await index.writeFiles({ outputPath: folder + 'pagefind' });
                    const problems = [...errors, ...added.errors, ...written.errors];

                    if (problems.length > 0) {
                        throw new Error('Pagefind: ' + problems.join('; '));
                    }
                    logger.info(`Search index: ${added.page_count} pages read`);
                } finally {
                    await close();
                }
            },
        },
    };
}
