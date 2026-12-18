// Checks that all relative Markdown links point to existing files.
// Files: README.md and docs\*.md of AND5_MAIN, README.md of the git root. Exit code 1 if a link is broken.
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import path from 'node:path';

const main = path.resolve(import.meta.dirname, '..');
const root = path.dirname(main);
const files = [
    path.join(root, 'README.md'),
    path.join(root, 'CLAUDE.md'),
    path.join(main, 'README.md'),
    ...readdirSync(path.join(main, 'docs'))
        .filter((name) => name.endsWith('.md'))
        .map((name) => path.join(main, 'docs', name)),
];

let broken = 0;
let total = 0;
for (const file of files) {
    const text = readFileSync(file, 'utf8')
        .replace(/```[\s\S]*?```/g, '')
        .replace(/`[^`\n]*`/g, '');
    for (const match of text.matchAll(/\[[^\]]*\]\(([^)\s]+)\)/g)) {
        const target = match[1].split('#')[0];
        if (target === '' || /^[a-z]+:/i.test(target)) continue;
        total++;
        if (!existsSync(path.resolve(path.dirname(file), decodeURIComponent(target)))) {
            broken++;
            console.error(`BROKEN: ${path.relative(root, file)} -> ${match[1]}`);
        }
    }
}
console.log(`${total} relative links checked in ${files.length} files, ${broken} broken.`);
process.exit(broken === 0 ? 0 : 1);
