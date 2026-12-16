// Links node_modules/@and5/ui to dist/ui, so the demo uses the built library and not its sources.
// @and5/ui is not a workspace: its source package.json points to .ts files, only the build makes the real package.
import { existsSync, lstatSync, mkdirSync, rmSync, symlinkSync } from 'node:fs';
import path from 'node:path';

const root = path.resolve(import.meta.dirname, '..');
const target = path.join(root, 'dist', 'ui');
const link = path.join(root, 'node_modules', '@and5', 'ui');

if (!existsSync(path.join(target, 'package.json'))) {
    console.error('dist/ui is not built. Run: npm run build:ui');
    process.exit(1);
}

mkdirSync(path.dirname(link), { recursive: true });

if (lstatSync(link, { throwIfNoEntry: false }) !== undefined) {
    rmSync(link, { recursive: true, force: true });
}

symlinkSync(target, link, 'junction');
console.log('Linked node_modules/@and5/ui -> dist/ui');
