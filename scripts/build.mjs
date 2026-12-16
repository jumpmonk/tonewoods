import { build } from 'esbuild';
import fs from 'node:fs';
import path from 'node:path';

const distDir = path.resolve('dist');
fs.rmSync(distDir, { recursive: true, force: true });
fs.mkdirSync(path.join(distDir, 'styles'), { recursive: true });
fs.mkdirSync(path.join(distDir, 'data', 'processed'), { recursive: true });

const result = await build({
  entryPoints: ['js/main.js'],
  bundle: true,
  minify: true,
  format: 'esm',
  write: false,
  banner: {
    js: '/* Global Tonewood & Acoustic Ecology Atlas | Copyright (c) 2026 Ben Green */'
  }
});

for (const file of fs.readdirSync('styles')) {
  if (file.endsWith('.css')) {
    fs.copyFileSync(path.join('styles', file), path.join(distDir, 'styles', file));
  }
}

fs.copyFileSync(
  path.join('data', 'processed', 'tonewoods.json'),
  path.join(distDir, 'data', 'processed', 'tonewoods.json')
);

if (fs.existsSync("assets")) {
  fs.mkdirSync(path.join(distDir, "assets"), { recursive: true });
  for (const f of fs.readdirSync("assets")) {
    fs.copyFileSync(path.join("assets", f), path.join(distDir, "assets", f));
  }
}

let html = fs.readFileSync('index.html', 'utf8');
html = html.replace(
  /<script type="module" src="(?:\.\/)?js\/main\.js"><\/script>/,
  () => `<script type="module">\n${result.outputFiles[0].text}\n</script>`
);
fs.writeFileSync(path.join(distDir, 'index.html'), html, 'utf8');
console.log(`Built dist/index.html (${(html.length / 1024).toFixed(1)} KB)`);
