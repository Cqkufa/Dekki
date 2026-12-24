// Arma la carpeta dist/ que se publica: copia sitio/ y le pone la version a cada publicacion.
import { createHash } from 'node:crypto';
import { cpSync, existsSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
const v = (process.env.VERCEL_GIT_COMMIT_SHA || process.env.COMMIT_REF || String(Date.now())).slice(0, 12);
rmSync('dist', { recursive: true, force: true });
cpSync('sitio', 'dist', { recursive: true });
const cambiar = (archivo, a, b) => {
  const t = readFileSync(archivo, 'utf8');
  if (t.split(a).length !== 2) throw new Error(`${archivo}: esperaba "${a}" una sola vez`);
  writeFileSync(archivo, t.split(a).join(b));
};
cambiar('dist/juego.js', "'__VERSION__'", `'${v}'`);
// Fotos propias: un archivo en sitio/fotos con el nombre de la carta ("Lionel Messi.jpg") reemplaza su imagen
if (existsSync('dist/fotos')) {
  const llave = t => t.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
  const fotos = new Map(readdirSync('dist/fotos').filter(f => /\.(jpe?g|png|webp)$/i.test(f)).map(f => [llave(f.replace(/\.[^.]+$/, '')), f])), usadas = new Set();
  const t = readFileSync('dist/personajes.js', 'utf8').split('\n').map(l => {
    if (!l.startsWith('{') || !l.includes('"img":"arte/')) return l;
    const f = fotos.get(llave(JSON.parse(l.replace(/,$/, '')).n)); if (!f) return l;
    usadas.add(f); return l.replace(/"img":"[^"]*"/, () => `"img":"fotos/${encodeURIComponent(f)}"`);
  });
  writeFileSync('dist/personajes.js', t.join('\n'));
  console.log('Fotos propias:', usadas.size, 'sin carta:', [...fotos.values()].filter(f => !usadas.has(f)).join(', ') || 'ninguna');
}
// Cada archivo lleva en la direccion la huella de lo que tiene adentro: el celular baja de nuevo solo lo que cambio
const base = ['./'];
for (const f of ['estilo.css', 'personajes.js', 'quien.js', 'juego.js']) {
  const u = `${f}?v=${createHash('sha256').update(readFileSync('dist/' + f)).digest('hex').slice(0, 12)}`;
  cambiar('dist/index.html', `"${f}"`, `"${u}"`); base.push(u);
}
cambiar('dist/sw.js', "['__BASE__']", JSON.stringify(base));
writeFileSync('dist/version.json', JSON.stringify({ v }));
console.log('Version', v);
