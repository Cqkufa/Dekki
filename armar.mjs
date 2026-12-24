// Arma la carpeta dist/ que se publica: copia sitio/ y le pone la version a cada publicacion.
import { cpSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
const v = (process.env.VERCEL_GIT_COMMIT_SHA || process.env.COMMIT_REF || String(Date.now())).slice(0, 12);
rmSync('dist', { recursive: true, force: true });
cpSync('sitio', 'dist', { recursive: true });
const cambiar = (archivo, a, b) => {
  const t = readFileSync(archivo, 'utf8');
  if (t.split(a).length !== 2) throw new Error(`${archivo}: esperaba "${a}" una sola vez`);
  writeFileSync(archivo, t.split(a).join(b));
};
cambiar('dist/juego.js', "'__VERSION__'", `'${v}'`);
for (const f of ['estilo.css', 'juego.js']) cambiar('dist/index.html', `"${f}"`, `"${f}?v=${v}"`);
writeFileSync('dist/version.json', JSON.stringify({ v }));
console.log('Version', v);
