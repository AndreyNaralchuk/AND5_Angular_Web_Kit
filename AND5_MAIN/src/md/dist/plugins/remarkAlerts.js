import { visit } from 'unist-util-visit';
import { getLabels } from "../labels.js";
import { getPageLang } from "../report.js";
const MARKER_PATTERN = /^\[!(NOTE|TIP|IMPORTANT|WARNING|CAUTION)\][ \t]*(\r?\n|$)/i;
//--------------------------------------------------------------------
//  remarkAlerts / 2026-12-17 / ANa
//--------------------------------------------------------------------
// GitHub alerts: a quote with "[!NOTE]" in its first line becomes <div class="a5-alert a5-alert--note">.
// The marker must be alone in the line, as on GitHub. Otherwise the quote stays a quote.
export function remarkAlerts(options) {
    return (tree, file) => {
        const labels = getLabels(getPageLang(file, options.lang));
        visit(tree, 'blockquote', (quote) => {
            const first = quote.children[0];
            const text = first?.type === 'paragraph' ? first.children[0] : undefined;
            if (first?.type !== 'paragraph' || text?.type !== 'text') {
                return;
            }
            const match = MARKER_PATTERN.exec(text.value);
            const next = first.children[1];
            const isLineEnd = match?.[2] !== '' || next === undefined || next.type === 'break';
            if (match === null || !isLineEnd) {
                return;
            }
            const kind = (match[1] ?? 'note').toLowerCase();
            text.value = text.value.slice(match[0].length);
            if (text.value === '') {
                first.children.splice(0, next?.type === 'break' ? 2 : 1);
            }
            if (first.children.length === 0) {
                quote.children.shift();
            }
            quote.children.unshift({
                type: 'paragraph',
                data: { hProperties: { className: ['a5-alert__title'] } },
                children: [{ type: 'text', value: labels[kind] }],
            });
            quote.data = {
                hName: 'div',
                hProperties: { className: ['a5-alert', 'a5-alert--' + kind], role: 'note' },
            };
        });
    };
}
