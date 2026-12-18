import rehypeStringify from 'rehype-stringify';
import remarkGfm from 'remark-gfm';
import remarkParse from 'remark-parse';
import remarkRehype from 'remark-rehype';
import { unified } from 'unified';
import { VFile } from 'vfile';

import { parseFrontMatter } from './frontMatter.ts';
import { createMdPlugins } from './plugins.ts';
import { addWarning, getReport } from './report.ts';
import type { MdOptions, MdResult } from './types.ts';

//--------------------------------------------------------------------
//  renderMarkdown / 2026-12-17 / ANa
//--------------------------------------------------------------------
// Converts one Markdown text to the HTML of an article, without <html> and <head>.
// filePath is only for link rules and messages, the file is not read. Throws an Error when the front matter is broken.
export async function renderMarkdown(source: string, options: MdOptions = {}, filePath = 'page.md'): Promise<MdResult> {
    const { frontMatter, body, problems } = parseFrontMatter(source);
    const { remarkPlugins, rehypePlugins } = createMdPlugins(options);
    const file = new VFile({ value: body, path: filePath });

    // The same place as in Astro: the plugins read and write the front matter there.
    Object.assign(file.data, { astro: { frontmatter: { ...frontMatter.data } } });

    for (const problem of problems) {
        addWarning(file, 'front-matter', problem, 1);
    }

    const output = await unified()
        .use(remarkParse)
        .use(remarkGfm)
        .use({ plugins: remarkPlugins })
        .use(remarkRehype, { allowDangerousHtml: true })
        .use({ plugins: rehypePlugins })
        .use(rehypeStringify, { allowDangerousHtml: true })
        .process(file);
    const report = getReport(file);
    const heading = report.headings.find((item) => item.depth === 1) ?? report.headings[0];

    return {
        ...report,
        warnings: report.warnings.toSorted((a, b) => a.line - b.line),
        html: String(output),
        title: frontMatter.title ?? heading?.text ?? file.stem ?? '',
        frontMatter,
    };
}
