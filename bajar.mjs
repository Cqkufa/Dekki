// Baja lo que se sabe de cada personaje de faltan.json. Se corta solo a los 80 minutos y guarda lo que tenga.
import fs from 'fs';
const F = JSON.parse(fs.readFileSync('faltan.json', 'utf8')), fin = Date.now() + 80 * 60000, dormir = ms => new Promise(r => setTimeout(r, ms));
const UA = { 'User-Agent': 'DekkiDatos/1.0 (https://dekki-vert.vercel.app)' }, nota = [];
fs.mkdirSync('salida', { recursive: true });
const guardar = (n, o) => fs.writeFileSync(`salida/${n}.json`, JSON.stringify(o, null, 0).replace(/("|\]|\}),"/g, '$1,\n"'));
async function pedir(url, op = {}) {
  for (let i = 0; i < 5 && Date.now() < fin; i++) {
    try {
      const r = await fetch(url, { ...op, headers: { ...UA, ...op.headers }, signal: AbortSignal.timeout(30000) });
      if (r.ok) return await r.json();
      if (r.status === 404) return null;
      if (r.status === 429 || r.status >= 500) { await dormir((+r.headers.get('retry-after') || 10 * (i + 1)) * 1000); continue; }
      nota.push(`${r.status} ${url.slice(0, 120)}`); return null;
    } catch (e) { await dormir(3000); }
  }
  nota.push(`sin respuesta ${url.slice(0, 120)}`); return null;
}
async function anilist() {
  const ids = F.filter(x => x[0][0] === 'a').map(x => +x[0].slice(1)), O = {};
  const q = 'query($i:[Int]){Page(perPage:50){characters(id_in:$i){id gender age description(asHtml:false) media(perPage:1,sort:POPULARITY_DESC){edges{characterRole voiceActors(language:JAPANESE){name{full}}}}}}}';
  for (let i = 0; i < ids.length && Date.now() < fin; i += 50) {
    const r = await pedir('https://graphql.anilist.co', { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify({ query: q, variables: { i: ids.slice(i, i + 50) } }) });
    for (const c of r?.data?.Page?.characters || []) { const e = c.media?.edges?.[0]; O['a' + c.id] = { g: c.gender, e: c.age, r: e?.characterRole, v: e?.voiceActors?.[0]?.name?.full, d: (c.description || '').replace(/\s+/g, ' ').slice(0, 700) }; }
    await dormir(2300);
  }
  guardar('anilist', O); console.log('anilist', Object.keys(O).length, 'de', ids.length);
}
async function tvmaze() {
  const l = F.filter(x => x[0][0] === 't'), quiero = new Set(l.map(x => x[0])), O = {};
  for (const s of new Set(l.map(x => x[2]))) {
    if (Date.now() > fin) break;
    const r = await pedir('https://api.tvmaze.com/singlesearch/shows?embed=cast&q=' + encodeURIComponent(s)); await dormir(550);
    for (const c of r?._embedded?.cast || []) { const id = 't' + c.character.id; if (quiero.has(id)) O[id] = { a: c.person.name, voz: c.voice || undefined }; }
  }
  guardar('tvmaze', O); console.log('tvmaze', Object.keys(O).length, 'de', l.length);
}
const W = 'https://en.wikipedia.org/w/api.php?format=json&formatversion=2&action=query&';
async function wikiId() {
  const ids = F.filter(x => x[0][0] === 'w').map(x => x[0].slice(1)), O = {};
  for (let i = 0; i < ids.length; i += 20) {
    const r = await pedir(W + 'prop=extracts&exintro=1&explaintext=1&exlimit=20&redirects=1&pageids=' + ids.slice(i, i + 20).join('|')); await dormir(300);
    for (const p of r?.query?.pages || []) O['w' + p.pageid] = { t: p.title, d: (p.extract || '').replace(/\s+/g, ' ').slice(0, 700) };
  }
  guardar('wiki', O); console.log('wiki', Object.keys(O).length, 'de', ids.length);
}
// Series: la pagina de la serie y la lista de personajes; de ahi, el parrafo de cada uno
const limpio = s => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[“”"'’().,]/g, '');
const TIT = /^(dr|det|detective|officer|agent|special|fbi|lieutenant|sergeant|captain|chief|the|mr|mrs|ms|miss|president|king|queen|lady|lord|sir|princess|prince|young|teen|ds|dci|dc|father|sister|off|sgt|lt|col|general|commander|deputy|sheriff|judge|professor|senator)$/;
async function wikiSeries() {
  const g = {}, O = {}; for (const [id, n, s, c] of F) if (c === 'serie' && !/^(Otras series|Cartoons)$/.test(s)) (g[s] ||= []).push([id, n]);
  for (const [s, l] of Object.entries(g)) {
    if (Date.now() > fin) break;
    const T = new Set(), paginas = [];
    for (const q of [`List of ${s} characters`, `${s} TV series characters`, `${s} TV series`]) {
      const r = await pedir(W + 'list=search&srlimit=4&srsearch=' + encodeURIComponent(q)); await dormir(150);
      for (const x of r?.query?.search || []) if (limpio(x.title).includes(limpio(s)) && !/episode|soundtrack|season \d|discography|accolades|awards/i.test(x.title)) T.add(x.title);
    }
    for (const t of [...T].sort((a, b) => /character/i.test(b) - /character/i.test(a)).slice(0, 6)) {
      const r = await pedir(W + 'prop=extracts&explaintext=1&redirects=1&titles=' + encodeURIComponent(t)); await dormir(150);
      const e = r?.query?.pages?.[0]?.extract; if (e) paginas.push(e.split('\n').map(x => x.trim()).filter(Boolean));
    }
    for (const [id, n] of l) {
      const pal = limpio(n).split(/\s+/).filter(x => !TIT.test(x)), full = pal.join(' '); if (!full) continue;
      let mejor = null, pts = 0;
      for (const L of paginas) for (let i = 0; i < L.length; i++) {
        const x = limpio(L[i]), tit = /^=+/.test(L[i]); let k = 0;
        const usa = full.length > 3 && x.includes(full);
        if (tit && usa) k = 10; else if (!tit && usa && x.indexOf(full) < 60 && L[i].length > 60) k = 6; else if (tit && pal.length > 1 && pal.every(w => x.includes(w))) k = 8; else if (!tit && usa && L[i].length > 60) k = 2;
        if (k > pts) { let d = tit ? '' : L[i]; if (tit) for (let j = i + 1; j < L.length && !/^=+/.test(L[j]) && d.length < 500; j++) d += ' ' + L[j]; if (d.trim().length > 30) { pts = k; mejor = d.trim(); } }
      }
      if (mejor) { const p = pts > 5 ? 0 : Math.max(0, limpio(mejor).indexOf(full) - 150); O[id] = { k: pts, d: mejor.slice(p, p + 500) }; }
    }
  }
  guardar('wikiseries', O); console.log('wikiseries', Object.keys(O).length);
}
await Promise.allSettled([anilist(), tvmaze(), wikiId().then(wikiSeries)]).then(r => r.forEach(x => x.reason && nota.push(String(x.reason?.stack))));
guardar('nota', nota); console.log(nota.slice(0, 40).join('\n'));
