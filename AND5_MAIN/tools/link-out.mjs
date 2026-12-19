// Links node_modules/@and5/<name> to out/<name>, so the other modules and the demo use the built package and not its sources.
// The source package.json of a module describes the built package. Only the build makes the real package in out/.
// Usage: node tools/link-out.mjs <name> [<name> ...]   (for example: ui md astro)
import { existsSync, lstatSync, mkdirSync, rmSync, symlinkSync } from 'node:fs';
import path from 'node:path';

const root = path.resolve(import.meta.dirname, '..');

export function linkOut(name) {
    const target = path.join(root, 'out', name);
    const link = path.join(root, 'node_modules', '@and5', name);

    if (!existsSync(path.join(target, 'package.json'))) {
        throw new Error(`out/${name} is not built. Run: npm run build:${name}`);
    }

    mkdirSync(path.dirname(link), { recursive: true });

    if (lstatSync(link, { throwIfNoEntry: false }) !== undefined) {
        rmSync(link, { recursive: true, force: true });
    }

    symlinkSync(target, link, 'junction');
    console.log(`Linked node_modules/@and5/${name} -> out/${name}`);
}

if (import.meta.main) {
    const names = process.argv.slice(2);

    if (names.length === 0) {
        console.error('Usage: node tools/link-out.mjs <name> [<name> ...]');
        process.exit(2);
    }

    try {
        names.forEach(linkOut);
    } catch (error) {
        console.error(error instanceof Error ? error.message : error);
        process.exit(1);
    }
}
