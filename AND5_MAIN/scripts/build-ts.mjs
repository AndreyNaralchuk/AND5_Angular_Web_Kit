// Builds one TypeScript package: cleans dist, runs tsc, copies the styles.
// tokens.css has one source: src/AND5_Kit/ui/styles. The package @and5/md gets a copy for pages without Angular.
import { spawnSync } from 'node:child_process';
import { cpSync, existsSync, rmSync } from 'node:fs';
import path from 'node:path';

const root = path.resolve(import.meta.dirname, '..');
const project = path.resolve(process.cwd(), process.argv[2] ?? '.');
const dist = path.join(project, 'dist');

if (!project.startsWith(path.join(root, 'src') + path.sep) || !existsSync(path.join(project, 'tsconfig.json'))) {
    console.error('Usage: node scripts/build-ts.mjs <project folder in src/>');
    process.exit(2);
}

rmSync(dist, { recursive: true, force: true });

const tsc = path.join(root, 'node_modules', 'typescript', 'bin', 'tsc');
const result = spawnSync(process.execPath, [tsc, '-p', project], { stdio: 'inherit' });

if (result.status !== 0) {
    process.exit(result.status ?? 1);
}

if (existsSync(path.join(project, 'styles'))) {
    cpSync(path.join(project, 'styles'), path.join(dist, 'styles'), { recursive: true });
    cpSync(path.join(root, 'src', 'AND5_Kit', 'ui', 'styles', 'tokens.css'), path.join(dist, 'styles', 'tokens.css'));
}

console.log('Built ' + path.relative(root, dist));
