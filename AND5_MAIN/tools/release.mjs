// Packs the three built packages (out/md, out/astro, out/ui) to out/releases/<name>-<version>.tgz. Run "npm run check" before.
// A version is packed only once: projects that use it must get the same files.
import { spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync } from 'node:fs';
import path from 'node:path';

const root = path.resolve(import.meta.dirname, '..');
const releases = path.join(root, 'out', 'releases');
const folders = ['out/md', 'out/astro', 'out/ui'].map((folder) => path.join(root, folder));

mkdirSync(releases, { recursive: true });

for (const folder of folders) {
    if (!existsSync(path.join(folder, 'package.json'))) {
        console.error(`${path.relative(root, folder)} is not built. Run: npm run build`);
        process.exit(1);
    }

    const { name, version } = JSON.parse(readFileSync(path.join(folder, 'package.json'), 'utf8'));
    const file = `${name.replace('@', '').replace('/', '-')}-${version}.tgz`;

    if (existsSync(path.join(releases, file))) {
        console.error(`out/releases/${file} exists. Set a new version in the package.json of ${name}`);
        process.exit(1);
    }

    const result = spawnSync('npm pack --pack-destination "' + releases + '"', {
        cwd: folder,
        shell: true,
        encoding: 'utf8',
    });

    if (result.status !== 0) {
        console.error(result.stderr);
        process.exit(1);
    }
    console.log('out/releases/' + file);
}
