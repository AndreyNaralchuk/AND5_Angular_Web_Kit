// Builds one TypeScript module into a ready package in out/<module>: cleans the folder, runs tsc,
// copies package.json, LICENSE, README.md (if the module has one) and the folders of the package (styles, layouts, components), then links node_modules/@and5/<module> to it.
// tokens.css has one source: src/AND5_Kit/ui/styles. The package @and5/md gets a copy for pages without Angular.
import { spawnSync } from 'node:child_process';
import { cpSync, existsSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import path from 'node:path';

import { linkOut } from './link-out.mjs';

const root = path.resolve(import.meta.dirname, '..');
const project = path.resolve(process.cwd(), process.argv[2] ?? '.');
const name = path.basename(project);
const out = path.join(root, 'out', name);

if (!project.startsWith(path.join(root, 'src') + path.sep) || !existsSync(path.join(project, 'tsconfig.json'))) {
    console.error('Usage: node tools/build-ts.mjs <module folder in src/>');
    process.exit(2);
}

rmSync(out, { recursive: true, force: true });

const tsc = path.join(root, 'node_modules', 'typescript', 'bin', 'tsc');
const result = spawnSync(process.execPath, [tsc, '-p', project, '--outDir', out], { stdio: 'inherit' });

if (result.status !== 0) {
    process.exit(result.status ?? 1);
}

// The package.json of the built package: without the build scripts.
const manifest = JSON.parse(readFileSync(path.join(project, 'package.json'), 'utf8'));
delete manifest.scripts;
writeFileSync(path.join(out, 'package.json'), JSON.stringify(manifest, null, 4) + '\n', 'utf8');

for (const folder of ['styles', 'layouts', 'components']) {
    if (existsSync(path.join(project, folder))) {
        cpSync(path.join(project, folder), path.join(out, folder), { recursive: true });
    }
}

cpSync(path.join(root, '..', 'LICENSE'), path.join(out, 'LICENSE'));

if (existsSync(path.join(project, 'README.md'))) {
    cpSync(path.join(project, 'README.md'), path.join(out, 'README.md'));
}

if (name === 'md') {
    cpSync(path.join(root, 'src', 'AND5_Kit', 'ui', 'styles', 'tokens.css'), path.join(out, 'styles', 'tokens.css'));
}

console.log('Built ' + path.relative(root, out));
linkOut(name);
