import fs from 'node:fs';
import path from 'node:path';
import { build } from 'esbuild';

const distDir = path.resolve('dist');
fs.rmSync(distDir, { recursive: true, force: true });
fs.mkdirSync(path.join(distDir, 'styles'), { recursive: true });
fs.mkdirSync(path.join(distDir, 'data', 'processed'), { recursive: true });

// 1. Bundle ES modules
await build({
  entryPoints: ['js/main.js'],
  bundle: true,
  minify: true,
  sourcemap: true,
  format: 'esm',
  outfile: path.join(distDir, 'app.bundle.js')
});

// 2. Copy CSS
fs.copyFileSync('styles/main.css', path.join(distDir, 'styles', 'main.css'));

// 3. Copy processed JSON datasets
for (const file of ['tonewoods.json', 'economics.json']) {
  const src = path.join('data', 'processed', file);
  if (fs.existsSync(src)) {
    fs.copyFileSync(src, path.join(distDir, 'data', 'processed', file));
  }
}

// 4. Copy guitar showcase assets
if (fs.existsSync('assets')) {
  fs.mkdirSync(path.join(distDir, 'assets'), { recursive: true });
  for (const file of fs.readdirSync('assets')) {
    fs.copyFileSync(path.join('assets', file), path.join(distDir, 'assets', file));
  }
}

// 5. Rewrite index.html to point to the minified bundle
let html = fs.readFileSync('index.html', 'utf-8');
html = html.replace(
  '<script type="module" src="js/main.js"></script>',
  '<script type="module" src="./app.bundle.js"></script>'
);
fs.writeFileSync(path.join(distDir, 'index.html'), html, 'utf-8');

console.log('Built production bundle in dist/');
