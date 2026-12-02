import { copyFileSync, cpSync, lstatSync, mkdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { basename, extname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { runInNewContext } from 'node:vm';

const root = fileURLToPath(new URL('../', import.meta.url));
const output = resolve(process.argv[2] ?? join(root, '_site'));

function replaceRequired(source, pattern, replacement) {
  const result = source.replace(pattern, () => replacement);
  if (result === source) throw new Error('Missing Pages build marker: ' + pattern);
  return result;
}

function copyBrowserFiles(directory, extensions) {
  cpSync(join(root, directory), join(output, directory), {
    recursive: true,
    filter(path) {
      const entry = lstatSync(path);
      return !basename(path).startsWith('.') &&
        (entry.isDirectory() || (entry.isFile() && extensions.includes(extname(path))));
    },
  });
}

mkdirSync(output);
for (const file of ['styles.css', 'manifest.webmanifest']) {
  copyFileSync(join(root, file), join(output, file));
}
copyBrowserFiles('assets', ['.jpg', '.js', '.mp4', '.png', '.wav', '.webm', '.webp']);
copyBrowserFiles('src', ['.js']);

let html = readFileSync(join(root, 'index.html'), 'utf8');
html = replaceRequired(html, '<html lang="ko">', '<html lang="ko" data-mode="guest">');
html = replaceRequired(html, 'id="account-button"', 'id="account-button" hidden');
writeFileSync(join(output, 'index.html'), html);

let worker = readFileSync(join(root, 'sw.js'), 'utf8');
worker = replaceRequired(worker, "const CACHE_PREFIX = 'emberhold-';", "const CACHE_PREFIX = 'kingofgames-pages-';");
if (process.env.GITHUB_SHA) {
  worker = replaceRequired(worker, /^const CACHE = .*;/m,
    'const CACHE = CACHE_PREFIX + ' + JSON.stringify(process.env.GITHUB_SHA) + ';');
}

const manifest = JSON.parse(readFileSync(join(output, 'manifest.webmanifest'), 'utf8'));
const precache = runInNewContext(worker + '\nshell', { self: { addEventListener() {} } });
const pageFiles = [...html.matchAll(/(?:src|href)="(\.\/[^"]+)"/g)].map(match => match[1]);
const references = new Set([...precache, ...pageFiles, ...manifest.icons.map(icon => icon.src)]);
for (const path of references) {
  const file = path === './' ? 'index.html' : path;
  if (!statSync(join(output, file), { throwIfNoEntry: false })?.isFile()) {
    throw new Error('Missing Pages file: ' + path);
  }
}
writeFileSync(join(output, 'sw.js'), worker);
console.log('Validated ' + references.size + ' browser resource paths for GitHub Pages.');
