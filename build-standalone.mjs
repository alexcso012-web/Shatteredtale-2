// Gera jogar/Shatteredtale.html (arquivo único) sem o Vite.
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const load = (n) => { try { return require(n); } catch { return createRequire('/opt/npm-tools/x.js')(n); } };
const icons = `import React from 'react';
const i=(t)=>(p)=>React.createElement('span',{className:p.className},t);
export const Volume2=i('🔊'),VolumeX=i('🔇'),Pause=i('⏸');`;
const out = await load('esbuild').build({
  entryPoints: ['src/main.tsx'], bundle: true, minify: true, write: false, format: 'iife', jsx: 'automatic',
  nodePaths: ['/opt/npm-tools/node_modules'], loader: { '.css': 'empty' }, define: { 'process.env.NODE_ENV': '"production"' },
  plugins: [{ name: 'icons', setup(b) {
    b.onResolve({ filter: /^lucide-react$/ }, () => ({ path: 'icons', namespace: 'i' }));
    b.onLoad({ filter: /.*/, namespace: 'i' }, () => ({ contents: icons, loader: 'js', resolveDir: process.cwd() }));
  } }],
});
const tw = load('tailwindcss');
const dir = fs.existsSync('node_modules/tailwindcss') ? 'node_modules/tailwindcss' : '/opt/npm-tools/node_modules/tailwindcss';
const compiler = await tw.compile(fs.readFileSync('src/index.css', 'utf8'), {
  loadStylesheet: async () => ({ base: dir, content: fs.readFileSync(path.join(dir, 'index.css'), 'utf8') }),
});
const files = fs.readdirSync('src', { recursive: true }).filter((f) => /\.tsx?$/.test(f));
const words = new Set(files.flatMap((f) => fs.readFileSync('src/' + f, 'utf8').split(/[\s"'`{}]+/)));
const css = compiler.build([...words]);
let html = fs.readFileSync('index.html', 'utf8').replace(/<script[^>]*src="\/src\/main\.tsx"[^>]*><\/script>/, '');
const js = out.outputFiles[0].text.replace(/<\/script/g, '<\\/script');
html = html.replace('</head>', () => `<style>${css}</style></head>`).replace('</body>', () => `<script>${js}</script></body>`);
fs.mkdirSync('jogar', { recursive: true });
fs.writeFileSync('jogar/Shatteredtale.html', html);
console.log('ok', html.length, css.length);
