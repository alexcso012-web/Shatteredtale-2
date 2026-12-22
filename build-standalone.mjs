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
// Embute todos os sprites PNG aprovados como data URIs para que o HTML funcione 100% offline (file://)
const spriteRoot = path.resolve('public/assets/shatteredtale-sprites');
const embeddedSprites = {};
if (fs.existsSync(spriteRoot)) {
  const walk = (dir) => {
    for (const ent of fs.readdirSync(dir, { withFileTypes: true })) {
      const full = path.join(dir, ent.name);
      if (ent.isDirectory()) walk(full);
      else if (ent.name.endsWith('.png')) {
        const rel = '/' + path.relative(path.resolve('public'), full).replace(/\\/g, '/');
        embeddedSprites[rel] = `data:image/png;base64,${fs.readFileSync(full).toString('base64')}`;
      }
    }
  };
  walk(spriteRoot);
}
const embeddedScript = `window.__SHATTEREDTALE_EMBEDDED_SPRITES__=${JSON.stringify(embeddedSprites)};`;
let html = fs.readFileSync('index.html', 'utf8').replace(/<script[^>]*src="\/src\/main\.tsx"[^>]*><\/script>/, '');
const js = out.outputFiles[0].text.replace(/<\/script/g, '<\\/script');
html = html
  .replace('</head>', () => `<style>${css}</style></head>`)
  .replace('</body>', () => `<script>${embeddedScript}</script><script>${js}</script></body>`);
fs.mkdirSync('jogar', { recursive: true });
fs.writeFileSync('jogar/Shatteredtale.html', html);
console.log('ok', html.length, css.length, 'sprites:', Object.keys(embeddedSprites).length);
