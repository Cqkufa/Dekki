{
// ---------- Ajustes del juego. Ojo: manda el servidor (servidor/juego.sql); si cambias un numero aca, cambialo tambien alla ----------
const TIRADAS = 10, CADA = 8; // tiradas gratis y cada cuantas horas vuelven
const RAREZAS = ['Común', 'Rara', 'Épica', 'Legendaria', 'Mítica'];
const PROB = [.60, .25, .105, .04, .005];
const GARANTIA = 50;        // tiradas sin legendaria hasta que sale una asegurada
const PROB_HOLO = .02, X_HOLO = 5;
const PROB_DESEO = .25;     // chance de que salga un deseado cuando toca su rareza
const MAX_DESEOS = 5;
// Subir de rango: repetidas que gasta cada subida. Una mitica puede subir una vez mas, a Mitica ★.
const SUBIR = [2, 3, 4, 5, 6];
// Una carta subida vale lo que pusiste en ella mas 5%. Si lo subis mucho, conviene comprar sobres y revender.
const MULTI = SUBIR.reduce((a, n) => [...a, a.at(-1) + n], [1]).map((n, i) => i ? n * 1.05 : 1);
const PREMIO_QUIZ = 40, QUIZ_POR_DIA = 5;
const PREMIO_MAYOR = 15, TOPE_MAYOR = 10, TURNOS_MEMO = 16, PREMIO_MEMO = 60, PREMIO_RETOS = 100;
const TOPE_EXTRA = 10, PLATA_TOPE = 60, PREMIO_TRIVIA = 20, INTENTOS = 6, PUNTOS_RECICLO = [1, 3, 5], META_RECICLO = 5; // lo que se gana jugando
const RUEDA = [[0, 40], [1], [0, 80], [2], [0, 150], [1], [0, 300], [3]]; // [tiradas, plata], mismo orden que en el servidor
const RETOS = { tirar: n => `Tirá ${n} cartas`, quiz: n => `Acertá ${n} en ¿Quién es?`, vender: n => `Vendé ${n} cartas`, mayor: n => `Acertá ${n} en ¿Cuál vale más?`, nuevas: n => `Conseguí ${n} cartas nuevas`, memo: () => 'Ganá el memotest', epica: () => 'Sacá una épica o mejor' };
const PRECIO = { una: 120, diez: 1100 };
const MARGEN = 1.25, REBAJA = .15; // los sobres cuestan un 25% mas de lo que rinden en promedio; oferta del dia: -15%
// Sobres. s: albumes que incluye, c: categoria entera, tapa: personaje de la portada, a y b: colores
const SOBRES = [
  { k: 'epico', n: 'Épico', d: 'Épica o mejor', g: 'top', minimo: 2, tapa: 'Killua Zoldyck', a: '#5a1fa8', b: '#c78bff' },
  { k: 'legendario', n: 'Legendario', d: 'Legendaria o mejor', g: 'top', minimo: 3, tapa: 'Zoro Roronoa', a: '#8f4300', b: '#ffd257', foil: 1 },
  { k: 'holo', n: 'Holográfico', d: 'Holo segura', g: 'top', holo: 1, cant: 3, tapa: 'Satoru Gojou', a: '#1450b8', b: '#ff8fd0', foil: 1 },
  { k: 'c-arg', n: 'Argentina', c: 'arg', g: 'cat', tapa: 'Obelisco', a: '#1b6fb0', b: '#e4f5ff' },
  { k: 'c-anime', n: 'Anime', c: 'anime', g: 'cat', tapa: 'Levi', a: '#a3122b', b: '#ff9c6b' },
  { k: 'c-juego', n: 'Videojuegos', c: 'juego', g: 'cat', tapa: 'Kratos', a: '#0f4f9e', b: '#59d0ff' },
  { k: 'c-peli', n: 'Películas', c: 'peli', g: 'cat', tapa: 'Darth Vader', a: '#2b2b38', b: '#d2d6e4' },
  { k: 'c-serie', n: 'Series', c: 'serie', g: 'cat', tapa: 'Walter White', a: '#0d6b52', b: '#d6e96b' },
  { k: 'c-musica', n: 'Música', c: 'musica', g: 'cat', tapa: 'Freddie Mercury', a: '#a8136f', b: '#ffb25c' },
  ...[
    ['One Piece', 'anime', ['ONE PIECE'], '#b3201b', '#ffd35c'], ['Naruto', 'anime', ['Naruto'], '#c24a00', '#ffc04d'], ['Jujutsu Kaisen', 'anime', ['JUJUTSU KAISEN'], '#2b2f8f', '#7fd8ff'],
    ['Demon Slayer', 'anime', ['Demon Slayer: Kimetsu no Yaiba'], '#0b6a5e', '#8df0c8'], ['Dragon Ball', 'anime', ['Dragon Ball'], '#cf5200', '#ffd83d'], ['Attack on Titan', 'anime', ['Attack on Titan'], '#5a3a22', '#e6c08a'],
    ['Bleach', 'anime', ['Bleach'], '#15151d', '#ff8a3d'], ['My Hero Academia', 'anime', ['My Hero Academia'], '#0f5fb0', '#ff6b57'], ['JoJo', 'anime', ["JoJo's Bizarre Adventure"], '#7a1fa0', '#ffd447'], ['Chainsaw Man', 'anime', ['Chainsaw Man'], '#a31515', '#ff9a4d'], ['Hunter x Hunter', 'anime', ['Hunter x Hunter'], '#1d6e3a', '#d9f06b'],
    ['Pokémon', 'juego', ['Pokémon'], '#d3272b', '#ffde3b'], ['Nintendo', 'juego', ['Super Mario', 'The Legend of Zelda', 'Kirby y Star Fox', 'Animal Crossing'], '#c5141f', '#ff9d8a'], ['Peleas', 'juego', ['Street Fighter', 'Mortal Kombat', 'Tekken', 'Dead or Alive', 'Guilty Gear', 'Darkstalkers', 'Soulcalibur'], '#9c2a00', '#ffc23d'], ['Final Fantasy', 'juego', ['Final Fantasy'], '#123c8c', '#a9e3ff'], ['Overwatch', 'juego', ['Overwatch'], '#c25a00', '#cfe4ff'], ['Survival horror', 'juego', ['Resident Evil', 'The Last of Us', 'Dead Space'], '#2f3b2a', '#c5d48a'],
    ['Star Wars', 'peli', ['Star Wars'], '#0c1c3a', '#ffe14d'], ['Marvel', 'peli', ['Marvel'], '#b0121b', '#ff9d7a'], ['DC', 'peli', ['DC'], '#0c3b86', '#8dbdff'], ['Terror', 'peli', ['Terror'], '#3d0710', '#ff5a3d'], ['Disney y Pixar', 'peli', ['Disney', 'Pixar y Toy Story'], '#1b56c4', '#ffb3e1'], ['Harry Potter', 'peli', ['Harry Potter'], '#5c1020', '#f0c35a'],
    ['Cartoons', 'serie', ['Cartoons', 'Los Simpson', 'South Park', 'Family Guy', 'Rick and Morty', 'Futurama', 'Avatar: The Last Airbender', 'Bob Esponja', 'Adventure Time', 'Looney Tunes', 'Dibujos clásicos'], '#0e82b8', '#ffe24d', 'Bart Simpson'], ['Breaking Bad', 'serie', ['Breaking Bad'], '#22562a', '#e6e85c', 'Jesse Pinkman'], ['Game of Thrones', 'serie', ['Game of Thrones'], '#29343f', '#a9d3e6'], ['Stranger Things', 'serie', ['Stranger Things'], '#7a0c18', '#ff6a5c', 'Eleven'], ['Comedias', 'serie', ['Friends', 'The Office', 'The Big Bang Theory', 'Brooklyn Nine-Nine', 'How I Met Your Mother', 'Seinfeld', 'Modern Family', 'Community', 'Parks and Recreation', 'Two and a Half Men'], '#a84a00', '#ffe08a', 'Michael Scott'],
    ['Música argentina', 'musica', ['Música argentina'], '#1f77b8', '#dff3ff', 'Charly García'], ['Rock', 'musica', ['Leyendas del rock', 'Rock moderno y alternativo'], '#1d1520', '#ff5a4d', 'Kurt Cobain'], ['Pop', 'musica', ['Pop'], '#c0277f', '#ffc6ea', 'Michael Jackson'], ['Rap', 'musica', ['Rap y hip hop'], '#4a2e00', '#ffd257', 'Eminem'], ['K-pop', 'musica', ['K-pop y J-pop'], '#6b3fd1', '#ffb6e6', 'Jungkook'], ['Latinos y urbano', 'musica', ['Latinos y urbano'], '#b5331b', '#ffd447', 'Bad Bunny'], ['Bandas', 'musica', ['Bandas'], '#12544a', '#ffcf7a', 'Queen'],
    ['Fútbol argentino', 'arg', ['Fútbol argentino'], '#1a62ab', '#bfe8ff', 'Lionel Messi'], ['Tele argentina', 'arg', ['El Eternauta', 'Los Simuladores', 'Casados con hijos', 'Okupas', 'El Marginal', 'Relatos Salvajes', 'Esperando la carroza', 'Nueve reinas', 'El secreto de sus ojos', 'El hijo de la novia', 'Metegol', 'Peter Capusotto y sus videos', 'Muñeca Brava', 'Floricienta', 'Chiquititas', 'Patito Feo', 'Violetta', 'Soy Luna', 'Casi ángeles', 'Historietas argentinas'], '#c2402a', '#ffd257', 'Juan Salvo'],
    ['Bichos argentinos', 'arg', ['Animales argentinos'], '#2b6b3c', '#d9efa0', 'Carpincho'], ['Bodegón', 'arg', ['Comida argentina'], '#8a3b12', '#ffd08a', 'Asado'],
    ['League of Legends', 'juego', ['League of Legends'], '#0a2a45', '#e2b95b', 'Ahri'], ['Valorant', 'juego', ['Valorant'], '#c22f3c', '#ffe3dd', 'Jett'], ['FNAF', 'juego', ["Five Nights at Freddy's"], '#1c1330', '#ff9a4d', 'Freddy Fazbear'],
  ].map(([n, g, s, a, b, tapa]) => ({ k: 't-' + n, n, g, s, a, b, tapa })),
];
const CATS = { arg: 'Argentina', anime: 'Anime', juego: 'Videojuegos', peli: 'Películas', serie: 'Series y cartoons', musica: 'Música' };
const PESO = { anime: .4, arg: .15, juego: .1125, peli: .1125, serie: .1125, musica: .1125 }; // que tan seguido sale cada categoria

const QUIEN = window.QUIEN || {}, MUNDO = window.MUNDO || {}; // una frase por carta para el dorso; si no tiene propia, la de su serie
const frase = p => QUIEN[p.id] || MUNDO[p.c + '|' + p.s] || '';
const P = window.PERSONAJES, porId = new Map(P.map(p => [p.id, p]));
const $ = s => document.querySelector(s), main = $('#main'), ficha = $('#ficha');
const esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const plata = n => '$' + Math.round(n).toLocaleString('es-AR');
const sinTilde = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
const uno = a => a[Math.floor(Math.random() * a.length)];

// Albumes: las series y los anime necesitan 20 personajes, el resto 3; los demas van a "Sueltos"
const ALBUM_MIN = { arg: 3, anime: 20, serie: 20, juego: 3, peli: 3, musica: 3 };
const cuenta = {};
for (const p of P) cuenta[p.c + p.s] = (cuenta[p.c + p.s] || 0) + 1;
const albumes = new Map();
for (const p of P) {
  p.a = cuenta[p.c + p.s] >= ALBUM_MIN[p.c] ? p.s : 'Sueltos de ' + (p.c === 'arg' ? CATS.arg : CATS[p.c].toLowerCase());
  const k = p.c + '|' + p.a;
  if (!albumes.has(k)) albumes.set(k, { k, c: p.c, n: p.a, ps: [] });
  albumes.get(k).ps.push(p);
}
for (const a of albumes.values()) {
  a.ps.sort((x, y) => y.v - x.v);
  a.premio = Math.round(a.ps.reduce((s, p) => s + p.v, 0) * .5 / 50) * 50 + 100;
}

// Sobres: pozo de cartas, portada y precio segun lo que rinden en promedio
const X_PROMEDIO = 1.13; // holos y legendaria asegurada
function rinde(pozo, minimo = 0) {
  let v = 0, t = 0;
  PROB.forEach((q, i) => { const g = pozo.filter(p => p.r === i); if (i >= minimo && g.length) { t += q; v += q * g.reduce((a, p) => a + p.v, 0) / g.length; } });
  return t ? v / t : 0;
}
for (const s of SOBRES) {
  s.pozo = s.c ? P.filter(p => p.c === s.c) : s.s ? P.filter(p => s.s.includes(p.s)) : P;
  s.cant ||= 5;
  s.portada = s.pozo.find(p => p.n === s.tapa) || [...s.pozo].sort((x, y) => y.v - x.v)[0];
  const media = rinde(s.pozo);
  s.vale = (s.cant - 1) * media * X_PROMEDIO + (s.holo ? media * X_HOLO : rinde(s.pozo, s.minimo) * X_PROMEDIO);
  s.precio = Math.ceil(s.vale * MARGEN / 50) * 50;
}
const VENTA = SOBRES.filter(s => s.pozo.length >= 6), sobrePorK = new Map(VENTA.map(s => [s.k, s]));
function oferta() { // cambia todos los dias, igual para todos
  const t = VENTA.filter(s => s.s); let h = 7;
  for (const c of E.dia) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  return t[h % t.length];
}
const compra = (x, t) => E.plata >= x ? t : 'Te faltan ' + plata(x - E.plata); // texto del boton de comprar
const cuesta = s => s === oferta() ? Math.ceil(s.precio * (1 - REBAJA) / 10) * 10 : s.precio;

// ---------- Partida ----------
const NUEVA = { nombre: '', plata: 0, dia: '', gratis: 0, extra: 0, racha: 0, sin: 0, total: 0, cartas: {}, deseos: [], premios: [], hoy: [], quiz: 0, hecho: {}, cobrados: [], retos: [], juegos: {} };
let E = structuredClone(NUEVA), tradeos = [], deshacer = false;

// ---------- Servidor: decide todas las jugadas y guarda la partida ----------
const VERSION = '__VERSION__'; // la pone armar.mjs en cada publicacion
const API = 'https://anhrwcsjinamgbtpfjch.supabase.co', LLAVE = 'sb_publishable_oONkh2g-sHsR2oK2JJnMSA_Dxg3Hepb', CLAVE = 'figus-sesion';
let sesion = leerSesion(), sinRed = false;
function leerSesion() { try { return JSON.parse(localStorage.getItem(CLAVE)); } catch { return null; } }
function guardarSesion(x) {
  sesion = x && { a: x.access_token, r: x.refresh_token, t: Date.now() + x.expires_in * 1000 };
  try { sesion ? localStorage.setItem(CLAVE, JSON.stringify(sesion)) : localStorage.removeItem(CLAVE); } catch {}
}
async function pedir(ruta, cuerpo, token) {
  let resp;
  try {
    resp = await fetch(API + ruta, { method: 'POST', signal: AbortSignal.timeout(20000), headers: { apikey: LLAVE, 'Content-Type': 'application/json', ...(token && { Authorization: 'Bearer ' + token }) }, body: JSON.stringify(cuerpo) });
  } catch { throw Object.assign(new Error('No hay conexión con el servidor. Probá de nuevo.'), { red: true }); }
  const o = await resp.json().catch(() => null);
  if (!resp.ok) throw Object.assign(new Error(o?.code === 'P0001' ? o.message : o?.error && ruta.startsWith('/functions') ? o.error : 'Algo falló en el servidor. Probá de nuevo.'), { status: resp.status, codigo: o?.error_code || o?.code });
  return o;
}
async function entrar(nombre, clave) {
  try { guardarSesion(await pedir('/auth/v1/token?grant_type=password', { email: nombre.toLowerCase() + '@jugadores.figus.invalid', password: clave })); }
  catch (e) { throw e.codigo === 'invalid_credentials' ? new Error('Usuario o contraseña incorrectos.') : e.status === 429 ? new Error('Muchos intentos seguidos. Esperá un rato.') : e; }
}
function salir() { guardarSesion(null); E = structuredClone(NUEVA); tradeos = []; tab = 'tirar'; ultima = lote = loteDe = quiz = album = juego = vuelta = null; deshacer = false; Object.assign(T, { con: null, doy: [], quiero: [], lista: null }); if (ficha.open) ficha.close(); pintar(); }
async function renovar() {
  const otra = leerSesion(); // otra pestania pudo haberla renovado
  if (otra && otra.a !== sesion?.a && otra.t > Date.now() + 60000) return void (sesion = otra);
  try { guardarSesion(await pedir('/auth/v1/token?grant_type=refresh_token', { refresh_token: sesion.r })); }
  catch (e) { if (e.status >= 400 && e.status < 500 && e.status !== 429) { salir(); throw new Error('Se cerró tu sesión. Entrá de nuevo.'); } throw e; }
}
// Las jugadas van de a una, asi las respuestas no se pisan
let cola = Promise.resolve();
function jugar(accion, d = {}) {
  const x = cola.then(async () => {
    if (!sesion) throw new Error('Entrá con tu cuenta.');
    if (sesion.t < Date.now() + 60000) await renovar();
    let o;
    try { o = await pedir('/rest/v1/rpc/jugar', { accion, d }, sesion.a); }
    catch (e) { if (e.status !== 401) throw e; await renovar(); o = await pedir('/rest/v1/rpc/jugar', { accion, d }, sesion.a); }
    aplicar(o, accion);
    return o;
  });
  cola = x.catch(() => {});
  return x;
}
function aplicar(o, accion) {
  Object.assign(E, o.E); tradeos = o.tradeos;
  E.vuelve = o.E.vuelve ? Date.now() + o.E.vuelve * 1000 : 0; // el servidor manda los segundos que faltan
  if (o.todo) E.cartas = o.cartas; else for (const [id, c] of Object.entries(o.cartas)) c ? E.cartas[id] = c : delete E.cartas[id];
  E.hoy = E.hoy.filter(x => porId.has(x.id)); E.deseos = E.deseos.filter(id => porId.has(id));
  if (!['pulso', 'jugadores', 'mirar'].includes(accion)) deshacer = false;
  if (o.bono) avisar(`Regalo de hoy: ${plata(o.bono)}${o.renovo ? ` y ${TIRADAS} tiradas` : ''}.`);
  else if (o.renovo) avisar(`¡Volvieron tus ${TIRADAS} tiradas!`);
  for (const a of o.avisos || []) avisar(a.estado === 'aceptado' ? `¡${a.con} aceptó tu tradeo! Ya tenés ${a.cartas.map(([id]) => porId.get(id)?.n).join(', ')}.` : `${a.con} no quiso el tradeo. Tus cartas volvieron.`);
  if (o.bono || o.avisos || o.renovo) o.novedad = true;
}

const MAX_TRADEO = 6;
// Copias que podes entregar. Si la carta esta subida de rango, una copia queda siempre con vos.
const libres = (id, h, C = E.cartas) => { const c = C[id]; return !c ? 0 : Math.min(h ? c.h : c.n, c.n + c.h - (c.s ? 1 : 0)); };
function alcanza(lado, C = E.cartas) {
  const porCarta = {};
  for (const [id, h] of lado) (porCarta[id] ||= [0, 0])[h]++;
  return Object.entries(porCarta).every(([id, [n, h]]) => n <= libres(id, 0, C) && h <= libres(id, 1, C) && n + h <= C[id].n + C[id].h - (C[id].s ? 1 : 0));
}
const tengo = id => { const c = E.cartas[id]; return c ? c.n + c.h : 0; };
const maxNivel = p => 5 - p.r;
const rango = p => Math.min(4, p.r + (E.cartas[p.id]?.s || 0));
const estrella = p => p.r + (E.cartas[p.id]?.s || 0) > 4 ? ' ★' : '';
const extra = (p, c) => p.v * (MULTI[c.s] - 1); // lo que suma el rango
const faltan = (p, c) => Math.max(0, SUBIR[c.s] - Math.min(c.n, c.n + c.h - 1)); // siempre te queda una copia
const puedeSubir = (p, c) => c.s < maxNivel(p) && !faltan(p, c);
function precio(id, holo) { // lo que te pagan por una copia; la ultima se lleva el rango
  const p = porId.get(id), c = E.cartas[id];
  return Math.round(p.v * (holo ? X_HOLO : 1) + (tengo(id) === 1 ? extra(p, c) : 0));
}
function valorTotal() {
  let t = 0;
  for (const [id, c] of Object.entries(E.cartas)) { const p = porId.get(id); if (p) t += p.v * (c.n + c.h * X_HOLO) + extra(p, c); }
  return t;
}

// ---------- Interfaz ----------
// Despues de actualizarse sola, la pagina vuelve a la seccion en la que estabas
function seccionGuardada() {
  try { const t = sessionStorage.getItem('figus-seccion'); sessionStorage.removeItem('figus-seccion'); return ['coleccion', 'albumes', 'tienda', 'adivina'].includes(t) ? t : 'tirar'; } catch { return 'tirar'; }
}
let tab = seccionGuardada(), ultima = null, lote = null, loteDe = null, filtro = '', mostrar = 60, album = null, anim = false, quiz = null, juego = null, vuelta = null; // vuelta: lo que se acaba de destapar en un minijuego
const F = { q: '', cat: '', r: '', ord: 'nuevo', qa: '', cata: '', qd: '', qq: '', qj: '', qc: '' };
const T = { con: null, doy: [], quiero: [], lista: null }; // tradeo a medio armar
const GRUPOS = { '': 'Todos', top: 'Especiales', cat: 'Categoría entera', ...CATS };

let reloj;
function avisar(txt, conDeshacer) {
  const a = $('#aviso'); a.textContent = txt;
  if (conDeshacer) { const b = document.createElement('button'); b.textContent = 'Deshacer'; b.dataset.do = 'deshacer'; a.append(b); }
  clearTimeout(reloj); reloj = setTimeout(() => a.textContent = '', conDeshacer ? 7000 : 4000);
}
// Contracaras: cuatro dibujos (dorsos.mjs) que salen al azar
const DORSOS = [1, 2, 3, 4];
let dorsoMazo = uno(DORSOS), bolsa = [];
function sacarDorso() { if (!bolsa.length) bolsa = [...DORSOS]; return bolsa.splice(Math.floor(Math.random() * bolsa.length), 1)[0]; } // salen parejos
const reverso = (n = sacarDorso()) => `<img src="dorso-${n}.svg" alt=""><em>Dekki</em>`;
for (const n of DORSOS) new Image().src = `dorso-${n}.svg`; // asi ya estan cuando se da vuelta la carta
function otroDorso() { // el mazo cambia de dibujo mientras espera
  const d = main.querySelector('.dorso:not(:disabled)'); if (!d || document.hidden || ocupado) return;
  dorsoMazo = uno(DORSOS.filter(n => n !== dorsoMazo));
  if (quieto.matches) return void (d.innerHTML = reverso(dorsoMazo));
  const giro = (a, b, easing) => d.animate([a, b].map(x => ({ transform: `perspective(900px) rotateY(${x}deg)` })), { duration: 260, easing }).finished;
  giro(0, 90, 'ease-in').then(() => { d.innerHTML = reverso(dorsoMazo); return giro(-90, 0, 'ease-out'); }).catch(() => {});
}
setInterval(otroDorso, 6000);
const foto = p => `<img src="${esc(p.img)}" alt="" loading="lazy" referrerpolicy="no-referrer">`;
// Destellos fijos: posicion, tamanio y demora
const BRILLOS = `<span class="brillos">${[[12, 14, 20, 0], [76, 22, 26, .7], [30, 48, 14, 1.3], [82, 62, 18, 1.8], [16, 78, 24, 1]].map(([x, y, t, d]) => `<u style="left:${x}%;top:${y}%;--t:${t}px;animation-delay:${d}s"></u>`).join('')}</span>`;
// Las cuatro mas valiosas del sobre, sin repetir nombre ni la de la portada
function destacadas(s) {
  const van = new Set([s.portada.n]);
  return [...s.pozo].sort((a, b) => b.v - a.v).filter(p => !van.has(p.n) && van.add(p.n)).slice(0, 4);
}
// Largo del renglon mas largo si el titulo se parte en dos: con eso se achica la letra
function anchoTitulo(n) {
  const w = n.split(' '), largo = a => a.join(' ').length;
  return Math.min(...w.map((_, i) => Math.max(largo(w.slice(0, i)), largo(w.slice(i)))));
}
function sobre(s, extra = '') {
  return `<span class="sobre ${s.foil ? 'foil' : ''}" style="--a:${s.a};--b:${s.b};--w:${anchoTitulo(s.n)}"><span class="cuerpo">${foto(s.portada)}<span class="tinte"></span><span class="logo">Dekki</span>${extra}
  <span class="texto"><b>${esc(s.n)}</b>${s.d ? `<small>${esc(s.d)}</small>` : ''}</span><span class="sello"></span><span class="luz"></span></span></span>`;
}
function carta(p, { h, chapa, izq, boton = true, falta, base, clase = '', i = 0 } = {}) {
  const c = E.cartas[p.id], e = boton ? 'button' : 'div', subida = !base && !falta && c, r = subida ? rango(p) : p.r;
  return `<${e} class="carta r${r} ${h ? 'holo' : ''} ${falta ? 'falta' : ''} ${clase}" style="--i:${i}" ${boton ? `data-do="ver" data-id="${p.id}"` : ''}>
  ${chapa ? `<span class="chapa">${chapa}</span>` : ''}${izq ? `<span class="chapa lado">${izq}</span>` : ''}
  <span class="foto"><i>${esc(p.n[0])}</i>${foto(p)}${!falta && (h || r >= 3) ? BRILLOS : ''}</span>
  <span class="pie"><b>${esc(p.n)}</b><small>${esc(p.s)}</small><small class="fila"><span>${RAREZAS[r]}${subida ? estrella(p) : ''}</span><span>${plata(p.v * (h ? X_HOLO : 1) + (subida ? extra(p, c) : 0))}</span></small></span>${clase === 'sale' ? `<span class="reverso" aria-hidden="true">${reverso()}</span>` : ''}</${e}>`;
}
function mini(id, h, accion, i = '', n = 0, quien = 'tenés') {
  const p = porId.get(id), e = accion ? 'button' : 'div'; if (!p) return '';
  return `<${e} class="mini r${p.r}" ${accion ? `data-do="${accion}" data-id="${id}" data-h="${h ? 1 : ''}" data-i="${i}" ${accion.startsWith('sacar') ? `aria-label="Quitar ${esc(p.n)}"` : ''}` : ''}>${foto(p)}<span><b>${esc(p.n)}</b><small>${esc(p.s)}</small><small>${RAREZAS[p.r]}${h ? ' holo' : ''}${n > 1 ? `, ${quien} ${n}` : ''}</small></span></${e}>`;
}
const opc = (o, v) => Object.entries(o).map(([k, t]) => `<option value="${k}" ${k === String(v) ? 'selected' : ''}>${t}</option>`).join('');

// Buscador con los filtros guardados detras de un boton; el numero dice cuantos hay puestos
let conFiltros = false;
// Una tira de opciones a la vista: tocar la elegida la saca
const tira = (nombre, k, ops) => `<div class="tira" role="group" aria-label="${nombre}"><h4>${nombre}</h4><div>${ops.map(([v, t, c]) => `<button class="opcion" data-do="elegirFiltro" data-k="${k}" data-n="${v}" aria-pressed="${String(F[k]) === String(v)}" ${c ? `style="--c:var(--r${c})"` : ''}>${t}</button>`).join('')}</div></div>`;
const buscador = (id, texto, tiras, puestos) => `<div class="barra buscador"><input id="${id}" type="search" placeholder="${texto}" aria-label="${texto}" value="${esc(F[id])}">
  <button class="claro filtro" data-do="filtros" aria-expanded="${conFiltros}" aria-label="Filtros${puestos ? `, ${puestos} puestos` : ''}"><svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" aria-hidden="true"><path d="M4 7h16M7 12h10M10 17h4"/></svg>${puestos ? `<span>${puestos}</span>` : ''}</button></div>
  ${conFiltros ? `<div class="filtros"><div>${tiras}${puestos ? '<button class="enlace" data-do="limpiar">Limpiar filtros</button>' : ''}</div></div>` : ''}`;

function cuantoFalta() {
  const m = Math.max(1, Math.ceil((E.vuelve - Date.now()) / 60000)), h = Math.floor(m / 60);
  return [h && h + ' h', m % 60 && m % 60 + ' min'].filter(Boolean).join(' ');
}
// De lo que salio, solo las copias que seguis teniendo: la que vendes o reciclas se va de la lista
function enMano(l) {
  const van = {};
  return l.filter(x => { const k = x.h ? 'h' : 'n', y = x.id + k; van[y] = (van[y] || 0) + 1; return van[y] <= (E.cartas[x.id]?.[k] || 0); });
}
const vistas = {
tirar() {
  const n = E.gratis + E.extra, p = ultima && porId.get(ultima.id), hoy = enMano(E.hoy).slice(0, 20);
  const izq = `<div class="izq"><p class="cuenta">${n}</p><h2>${n === 1 ? 'tirada te queda' : 'tiradas te quedan'}</h2>
    ${E.vuelve ? `<p class="nota">Se renuevan en <b id="vuelve">${cuantoFalta()}</b></p>` : ''}
    <div class="acciones">${!n ? '<button class="rojo" data-tab="adivina">Ganar tiradas</button><button class="claro" data-tab="tienda">Comprar</button>' + (puedeAvisar() ? '<button class="claro" data-do="avisos">Avisame cuando vuelvan</button>' : '') : `<button class="rojo" data-do="tirar">Tirar una</button>
    <button class="claro" data-do="tirarTodas" ${n > 1 ? '' : 'disabled'}>${Math.min(n, 10) > 1 ? Math.min(n, 10) : 'Varias'} juntas</button>`}</div>
    <div class="medidor">Legendaria asegurada en ${GARANTIA - E.sin}<div><i style="width:${E.sin / GARANTIA * 100}%"></i></div></div></div>`;
  if (lote) return `<div class="barra"><h2>${loteDe ? `Sobre ${esc(loteDe.n)}` : `Salieron ${lote.length}`}</h2></div>
    <div class="grilla">${enMano(lote).map((x, i) => carta(porId.get(x.id), { i, base: true, h: x.h, chapa: x.nueva ? 'Nueva' : '', izq: x.h ? 'Holo' : '', clase: anim ? 'sale' : '' })).join('')}</div>
    <div class="barra"><button class="rojo" data-do="cerrarLote">Listo</button>${loteDe ? `<button class="claro" data-do="abrirSobre" data-k="${esc(loteDe.k)}" ${E.plata >= cuesta(loteDe) ? '' : 'disabled'}>Abrir otro por ${plata(cuesta(loteDe))}</button>` : ''}</div>`;
  const quedan = p && E.cartas[p.id]?.[ultima.h ? 'h' : 'n'] > 0;
  const der = p ? `<div class="der">
    
    <div class="acciones"><button class="claro" data-do="vender" data-id="${p.id}" data-h="${ultima.h ? 1 : ''}" ${quedan ? '' : 'disabled'}>${quedan ? 'Vender por ' + plata(precio(p.id, ultima.h)) : 'Vendida'}</button></div></div>`
    : `<div class="der vacia"><h2>Tocá el mazo y mirá quién te toca</h2></div>`;
  return `<section class="mesa">${izq}<div class="centro">${p ? `<div class="rayos r${p.r}">${carta(p, { base: true, h: ultima.h, chapa: ultima.nueva ? 'Nueva' : tengo(p.id) > 1 ? '×' + tengo(p.id) : '', izq: ultima.h ? 'Holo' : '', clase: anim ? 'sale' : '' })}</div>`
    : `<button class="dorso" data-do="tirar" aria-label="Tirar una carta" ${n ? '' : 'disabled'}>${reverso(dorsoMazo)}</button>`}</div>${der}</section>
    ${hoy.length ? `<section class="hoy"><h3>Lo que te salió hoy</h3><div class="grilla">${hoy.map(x => carta(porId.get(x.id), { base: true, h: x.h, izq: x.h ? 'Holo' : '' })).join('')}</div></section>` : ''}`;
},
coleccion() {
  const ids = Object.keys(E.cartas).filter(id => porId.has(id));
  if (!ids.length) return `<h2>Tu colección</h2><div class="barra"></div><div class="vacio"><h3>Todavía no tenés cartas</h3><button class="rojo" data-tab="tirar">Ir a tirar</button></div>`;
  const q = sinTilde(F.q);
  const l = ids.map(id => porId.get(id)).filter(p => (!F.cat || p.c === F.cat) && (F.r === '' || rango(p) === +F.r) && (!q || sinTilde(p.n + ' ' + p.s).includes(q)));
  const C = E.cartas;
  l.sort({ nuevo: (a, b) => C[b.id].t - C[a.id].t, valor: (a, b) => b.v * MULTI[C[b.id].s] - a.v * MULTI[C[a.id].s], nombre: (a, b) => a.n.localeCompare(b.n), rep: (a, b) => tengo(b.id) - tengo(a.id) }[F.ord]);
  const subibles = ids.filter(id => puedeSubir(porId.get(id), C[id]));
  const rep = ids.reduce((s, id) => { const x = Math.max(0, C[id].n - 1); return { n: s.n + x, v: s.v + x * porId.get(id).v }; }, { n: 0, v: 0 });
  return `<h2 class="valor"><small>Tu colección vale</small>${plata(valorTotal())}</h2>
  ${buscador('q', 'Buscar personaje o serie', tira('Categoría', 'cat', [['', 'Todas'], ...Object.entries(CATS)]) + tira('Rareza', 'r', [['', 'Todas'], ...Object.entries(RAREZAS).map(([v, t]) => [v, t, v])])
    + tira('Orden', 'ord', [['nuevo', 'Más nuevas'], ['valor', 'Más valiosas'], ['rep', 'Más repetidas'], ['nombre', 'Por nombre']]), (F.cat !== '') + (F.r !== '') + (F.ord !== 'nuevo'))}
      ${subibles.length || rep.n ? `<div class="barra acciones-coleccion">${subibles.length ? `<button class="rojo" data-do="subirTodas">Subir de rango ${subibles.length === 1 ? '1 carta' : subibles.length + ' cartas'}</button>` : ''}
      ${rep.n ? `<button data-do="venderRep">Vender ${rep.n === 1 ? '1 repetida' : rep.n + ' repetidas'} (${plata(rep.v)})</button>` : ''}</div>` : ''}
  ${l.length ? `<div class="grilla">${l.slice(0, mostrar).map(p => carta(p, { h: C[p.id].h > 0, izq: puedeSubir(p, C[p.id]) ? '¡Subila!' : C[p.id].h ? 'Holo' : '', chapa: tengo(p.id) > 1 ? '×' + tengo(p.id) : '' })).join('')}</div>` : '<div class="vacio"><h3>Ninguna carta coincide</h3></div>'}
  ${l.length > mostrar ? '<button class="mas" data-do="mas">Ver más</button>' : ''}`;
},
albumes() {
  if (album) {
    const a = albumes.get(album), t = a.ps.filter(p => tengo(p.id)).length, cob = E.premios.includes(a.k);
    return `<button class="claro" data-do="volver">Volver a los álbumes</button><div class="barra"><h2>${esc(a.n)}</h2></div>
    <p class="nota">${t} de ${a.ps.length}. Tocá una que te falte para sumarla a tus deseados.</p>
    <div class="progreso"><i style="width:${t / a.ps.length * 100}%"></i></div>
    <div class="barra"><button class="rojo" data-do="premio" data-k="${esc(a.k)}" ${t === a.ps.length && !cob ? '' : 'disabled'}>${cob ? 'Premio cobrado' : `Premio por completarlo: ${plata(a.premio)}`}</button></div>
    <div class="grilla">${a.ps.slice(0, mostrar).map(p => carta(p, { falta: !tengo(p.id), h: E.cartas[p.id]?.h > 0, chapa: E.deseos.includes(p.id) ? 'Deseada' : '' })).join('')}</div>
    ${a.ps.length > mostrar ? '<button class="mas" data-do="mas">Ver más</button>' : ''}`;
  }
  const q = sinTilde(F.qa);
  const l = [...albumes.values()].filter(a => (!F.cata || a.c === F.cata) && (!q || sinTilde(a.n).includes(q) || a.ps.some(p => sinTilde(p.n).includes(q))))
    .map(a => ({ a, t: a.ps.filter(p => tengo(p.id)).length })).sort((x, y) => y.t / y.a.ps.length - x.t / x.a.ps.length || y.a.ps[0].v - x.a.ps[0].v);
  return `<h2>Álbumes</h2>
  ${buscador('qa', 'Buscar serie o personaje', tira('Categoría', 'cata', [['', 'Todas'], ...Object.entries(CATS)]), +(F.cata !== ''))}
  ${l.length ? `<div class="lista">${l.slice(0, mostrar).map(({ a, t }) => `<button class="album" data-do="album" data-k="${esc(a.k)}">${foto(a.ps[0])}<span><h3>${esc(a.n)}</h3>${t} de ${a.ps.length}${E.premios.includes(a.k) ? ', completo' : ''}<span class="progreso" style="display:block"><i style="width:${t / a.ps.length * 100}%"></i></span></span></button>`).join('')}</div>` : '<div class="vacio"><h3>Ningún álbum coincide</h3></div>'}
  ${l.length > mostrar ? '<button class="mas" data-do="mas">Ver más</button>' : ''}`;
},
tienda() {
  const b = (k, t) => `<button class="rojo" data-do="comprar" data-k="${k}" ${E.plata >= PRECIO[k] ? '' : 'disabled'}>${compra(PRECIO[k], t)}</button>`;
  const o = oferta(), abrir = (s, t = 'Abrir') => `<button class="rojo" data-do="abrirSobre" data-k="${esc(s.k)}" ${E.plata >= cuesta(s) ? '' : 'disabled'}>${compra(cuesta(s), t)}</button>`;
  const l = VENTA.filter(s => !filtro || s.g === filtro || s.c === filtro);
  return `<h2>Tienda</h2>
  <section class="oferta" style="--a:${o.a};--b:${o.b}">${sobre(o)}<div class="info"><p>Oferta de hoy</p><p><s>${plata(o.precio)}</s> ${plata(cuesta(o))}</p>${abrir(o)}</div><div class="abanico">${destacadas(o).map(p => `<div>${carta(p, { base: true })}</div>`).join('')}</div></section>
  <div class="sueltas"><div><h3>1 tirada <span class="precio">${plata(PRECIO.una)}</span></h3>${b('una', 'Comprar')}</div><div><h3>10 tiradas <span class="precio">${plata(PRECIO.diez)}</span></h3>${b('diez', 'Comprar')}</div></div>
  <h2>Sobres</h2><div class="fichas">${Object.entries(GRUPOS).map(([k, t]) => `<button data-do="filtrar" data-k="${k}" aria-pressed="${k === filtro}">${t}</button>`).join('')}</div>
  <div class="sobres">${l.map(s => `<article>${sobre(s, `<span class="chapa">${s.cant} cartas</span>`)}<b class="precio">${plata(cuesta(s))}</b>${abrir(s)}</article>`).join('')}</div>
  <section class="panel"><h3>Probabilidades</h3><div class="odds">${RAREZAS.map((r, i) => `<div class="r${i}">${r}<i style="width:${PROB[i] / PROB[0] * 100}%"></i>${(PROB[i] * 100).toLocaleString('es-AR')}%</div>`).join('')}</div>
  <p>Además, ${PROB_HOLO * 100}% de las cartas salen holo y valen ×${X_HOLO}. Con repetidas subís una carta de rango: ${SUBIR.slice(0, 4).join(', ')} según el paso. Por categoría: ${Object.entries(PESO).map(([c, x]) => `${CATS[c]} ${(x * 100).toLocaleString('es-AR')}%`).join(', ')}.</p></section>
  <section class="panel"><h3>Tu cuenta: ${esc(E.nombre)}</h3><p>Tu partida se guarda sola: entrá desde cualquier compu o celular con tu usuario.</p>
  <form id="canje" class="pegar"><input name="codigo" type="text" autocomplete="off" spellcheck="false" placeholder="¿Tenés un código de regalo?" aria-label="Código de regalo" required><button>Canjear</button></form>
  ${avisosSirven() ? `<button class="llave" role="switch" data-do="avisos" aria-checked="${avisosPuestos}"><span><b>Avisos</b>Cuando vuelven las tiradas y cuando te ofrecen un tradeo.</span><i></i></button>` : ''}
  <div class="acciones">${puedeInstalar() ? '<button class="claro" data-do="instalar">Instalar Dekki</button>' : ''}<button class="claro" data-do="pedirCodigo">Código de recuperación</button><button class="claro" data-do="salir">Cerrar sesión</button></div></section>
  <p class="nota" style="margin-top:24px">Datos e imágenes: AniList, TVmaze (CC BY-SA), Wikipedia y Riot Games. Los personajes son de sus dueños; esto es un juego de fans.</p>`;
},
tradeo() {
  const lado = (l, k) => l.map(([id, h], i) => mini(id, h, k, i)).join('');
  const total = l => plata(l.reduce((s, [id, h]) => s + (porId.get(id)?.v || 0) * (h ? X_HOLO : 1), 0));
  const buscar = (q, l) => { q = sinTilde(q.trim()); return q ? l.filter(p => sinTilde(p.n + ' ' + p.s).includes(q)) : l; };
  // Cartas de alguien que todavia se pueden sumar al trato
  const elegibles = (C, ya, q, gusta) => {
    const usadas = {}; for (const [id, h] of ya) usadas[id + h] = (usadas[id + h] || 0) + 1;
    return buscar(q, Object.keys(C).filter(id => porId.has(id)).map(id => porId.get(id))).sort((a, b) => gusta.includes(b.id) - gusta.includes(a.id) || b.v - a.v)
      .flatMap(p => [0, 1].map(h => [p.id, h, libres(p.id, h, C) - (usadas[p.id + h] || 0)])).filter(([id, h, n]) => n > 0 && alcanza([...ya, [id, h]], C));
  };
  const llegan = tradeos.filter(o => !o.mio), mias = tradeos.filter(o => o.mio), c = T.con;
  const trato = (o, a, b) => `<div class="trato"><div><h4>${a}</h4><div class="minis">${lado(o.doy)}</div><p class="nota">Vale ${total(o.doy)}</p></div><div><h4>${b}</h4><div class="minis">${lado(o.quiero)}</div><p class="nota">Vale ${total(o.quiero)}</p></div></div>`;
  return `<h2>Tradeo</h2><p class="nota">Elegí un jugador, mirá sus cartas y mandale una oferta. Tus cartas quedan apartadas hasta que conteste.</p>
  ${llegan.length ? `<section class="panel"><h3>Te ofrecen</h3>${llegan.map(o => `<p><b>${esc(o.con)}</b> te propone:</p>${trato(o, 'Recibís', 'Entregás')}
    ${alcanza(o.quiero) ? '' : '<p>Te falta alguna de las cartas que piden, o es tu única copia de una que subiste de rango.</p>'}
    <div class="acciones"><button class="rojo" data-do="aceptar" data-id="${o.id}" ${alcanza(o.quiero) ? '' : 'disabled'}>Aceptar el tradeo</button><button class="claro" data-do="rechazar" data-id="${o.id}">No me sirve</button></div>`).join('<hr>')}</section>` : ''}
  ${mias.length ? `<section class="panel"><h3>Esperando respuesta</h3>${mias.map(o => `<p>Le ofreciste a <b>${esc(o.con)}</b>:</p>${trato(o, 'Das', 'Pedís')}
    <button class="claro" data-do="cancelar" data-id="${o.id}">Cancelar y recuperar mis cartas</button>`).join('<hr>')}</section>` : ''}
  ${c ? `<section class="panel"><div class="barra"><h3>Oferta para ${esc(c.nombre)}</h3><button class="claro" data-do="otroJugador">Elegir otro jugador</button></div>
  ${c.deseos.some(id => porId.has(id)) ? `<p class="nota">Busca: ${c.deseos.filter(id => porId.has(id)).map(id => esc(porId.get(id).n) + (tengo(id) ? ' (la tenés)' : '')).join(', ')}.</p>` : ''}
  <div class="trato">
  <div><h4>Doy ${T.doy.length} de ${MAX_TRADEO}</h4><div class="minis">${lado(T.doy, 'sacarDoy') || '<p class="nota">Elegí de tus cartas.</p>'}</div>
    <input id="qd" type="search" placeholder="Buscar en mis cartas" aria-label="Buscar en mis cartas" value="${esc(F.qd)}"><div class="minis elegir">${elegibles(E.cartas, T.doy, F.qd, c.deseos).slice(0, 24).map(([id, h, n]) => mini(id, h, 'sumarDoy', '', n)).join('') || '<p class="nota">No hay cartas para dar.</p>'}</div></div>
  <div><h4>Pido ${T.quiero.length} de ${MAX_TRADEO}</h4><div class="minis">${lado(T.quiero, 'sacarQuiero') || '<p class="nota">Elegí de las suyas.</p>'}</div>
    <input id="qq" type="search" placeholder="Buscar en las suyas" aria-label="Buscar en las cartas del otro jugador" value="${esc(F.qq)}"><div class="minis elegir">${elegibles(c.cartas, T.quiero, F.qq, E.deseos).slice(0, 24).map(([id, h, n]) => mini(id, h, 'sumarQuiero', '', n, 'tiene')).join('') || '<p class="nota">No hay cartas para pedir.</p>'}</div></div></div>
  <button class="rojo" data-do="ofrecer" ${T.doy.length && T.quiero.length ? '' : 'disabled'}>Mandar oferta${T.doy.length && T.quiero.length ? `: ${total(T.doy)} por ${total(T.quiero)}` : ''}</button></section>`
  : `<section class="panel"><h3>¿Con quién?</h3><input id="qj" type="search" autocomplete="off" placeholder="Buscar jugador" aria-label="Buscar jugador" value="${esc(F.qj)}">
  <div class="jugadores">${!T.lista ? '<p class="nota">Buscando jugadores…</p>' : T.lista.map(x => `<button data-do="elegirJugador" data-n="${esc(x.nombre)}"><i aria-hidden="true">${esc(x.nombre[0].toUpperCase())}</i><b>${esc(x.nombre)}</b><small>${x.cartas ? `${x.cartas} ${x.cartas === 1 ? 'personaje' : 'personajes'}` : 'Todavía no tiene cartas'}${x.online ? ', <em>en línea</em>' : ''}</small></button>`).join('') || '<p class="nota">No hay jugadores con ese nombre. Pasale el link a un amigo.</p>'}</div></section>`}`;
},
adivina() {
  if (!juego) return hubJuegos();
  if (juego === 'mayor') return verMayor();
  if (juego === 'memo') return verMemo();
  if (juego === 'trivia') return verTrivia();
  if (juego === 'diaria') return verDiaria();
  if (juego === 'ruleta') return verRuleta();
  const quedan = Math.max(0, QUIZ_POR_DIA - E.quiz);
  if (!quiz && quedan > 0) return VOLVER + '<h2>¿Quién es?</h2><p class="nota">Buscando personaje…</p>';
  if (!quiz) return `${VOLVER}<h2>¿Quién es?</h2><div class="barra"></div><div class="vacio"><h3>Ya jugaste las ${QUIZ_POR_DIA} de hoy</h3><p>Mañana hay más.</p></div>`;
  const { p, ops, r } = quiz;
  return `${VOLVER}<h2>¿Quién es?</h2><p class="nota">${plata(PREMIO_QUIZ)} por acierto. ${quedan ? `Te quedan ${quedan} hoy.` : 'Era la última de hoy.'}</p>
  <div class="quiz"><div class="incognita ${r ? 'ver' : ''}">${foto(p)}</div><div class="opciones">
  ${ops.map(o => `<button data-do="responder" data-id="${o.id}" ${r ? 'disabled' : ''} class="${r && o === p ? 'bien' : r === o.id ? 'mal' : ''}">${esc(o.n)}</button>`).join('')}
  ${r ? `<p>${r === p.id ? '¡Bien!' : 'No era.'} ${esc(p.n)}, de ${esc(p.s)}.</p><button class="claro" data-do="otra">${quedan ? 'Otra' : 'Terminar'}</button>` : ''}</div></div>`;
}};

// ---------- Juegos ----------
const VOLVER = '<button class="claro" data-do="volverJuegos">Volver a los juegos</button>';
const cobrable = ([k, n]) => !E.cobrados.includes(k) && (E.hecho[k] || 0) >= n;
const LAMINAS = {
  ruleta: '<circle cx="60" cy="48" r="39" fill="#1a0a2e"/><path d="M60 48L60.0 14.0A34 34 0 0 1 84.0 24.0Z" fill="#35246d"/><path d="M60 48L84.0 24.0A34 34 0 0 1 94.0 48.0Z" fill="#fff6e6"/><path d="M60 48L94.0 48.0A34 34 0 0 1 84.0 72.0Z" fill="#35246d"/><path d="M60 48L84.0 72.0A34 34 0 0 1 60.0 82.0Z" fill="#fff6e6"/><path d="M60 48L60.0 82.0A34 34 0 0 1 36.0 72.0Z" fill="#35246d"/><path d="M60 48L36.0 72.0A34 34 0 0 1 26.0 48.0Z" fill="#fff6e6"/><path d="M60 48L26.0 48.0A34 34 0 0 1 36.0 24.0Z" fill="#35246d"/><path d="M60 48L36.0 24.0A34 34 0 0 1 60.0 14.0Z" fill="#fff6e6"/><circle cx="60" cy="48" r="8" fill="#ffd66b" stroke="#1a0a2e" stroke-width="4"/><path d="M50 3h20L60 20z" fill="#ffd66b" stroke="#1a0a2e" stroke-width="4" stroke-linejoin="round"/>',
  diaria: '<rect x="28" y="16" width="64" height="66" rx="9" fill="#fff6e6" stroke="#1a0a2e" stroke-width="4"/><path d="M28 36V25a9 9 0 0 1 9-9h46a9 9 0 0 1 9 9v11z" fill="#ff5a40" stroke="#1a0a2e" stroke-width="4"/><path d="M44 9v13M76 9v13" stroke="#1a0a2e" stroke-width="6" stroke-linecap="round"/><path d="M60.0 42.0L64.3 54.7L77.0 59.0L64.3 63.3L60.0 76.0L55.7 63.3L43.0 59.0L55.7 54.7Z" fill="#6a4be0"/>',
  trivia: '<rect x="22" y="10" width="76" height="20" rx="10" fill="#fff6e6" stroke="#1a0a2e" stroke-width="4"/><rect x="22" y="38" width="76" height="20" rx="10" fill="#ffd66b" stroke="#1a0a2e" stroke-width="4"/><rect x="22" y="66" width="76" height="20" rx="10" fill="#fff6e6" stroke="#1a0a2e" stroke-width="4"/><path d="M34 20h34M34 76h26M34 48h22" stroke="#1a0a2e" stroke-width="5" stroke-linecap="round"/><path d="M76 48l5 5 9-10" fill="none" stroke="#1a0a2e" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>',
  quien: '<g transform="rotate(-6 60 48)"><rect x="32" y="8" width="56" height="80" rx="9" fill="#fff6e6" stroke="#1a0a2e" stroke-width="4"/><rect x="39" y="15" width="42" height="50" rx="4" fill="#35246d"/><path d="M43 65c0-14 8-17 17-17s17 3 17 17z" fill="#8f7be8"/><circle cx="60" cy="36" r="12" fill="#8f7be8"/><path d="M46 76h28" stroke="#1a0a2e" stroke-width="5" stroke-linecap="round"/></g><circle cx="88" cy="24" r="14" fill="#ffd66b" stroke="#1a0a2e" stroke-width="4"/><path d="M84 21a4 4 0 1 1 5.500 3.700c-1.200.5-1.500 1.200-1.500 2.500M88 31v.1" fill="none" stroke="#1a0a2e" stroke-width="3.500" stroke-linecap="round"/>',
  mayor: '<g transform="rotate(-8 38 52)"><rect x="18" y="26" width="40" height="56" rx="8" fill="#fff6e6" stroke="#1a0a2e" stroke-width="4"/><path d="M38 41v25M30 58l8 8 8-8" fill="none" stroke="#6a4be0" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/></g><g transform="rotate(7 80 42)"><rect x="57" y="9" width="46" height="66" rx="8" fill="#ffd66b" stroke="#1a0a2e" stroke-width="4"/><path d="M80 57V27M70 37l10-10 10 10" fill="none" stroke="#1a0a2e" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/></g>',
  memo: '<rect x="25" y="7" width="32" height="38" rx="7" fill="#fff6e6" stroke="#1a0a2e" stroke-width="4"/><path d="M41.0 15.0L43.8 23.2L52.0 26.0L43.8 28.8L41.0 37.0L38.2 28.8L30.0 26.0L38.2 23.2Z" fill="#ff5a40"/><rect x="63" y="7" width="32" height="38" rx="7" fill="#35246d" stroke="#1a0a2e" stroke-width="4"/><path d="M79.0 15.0L81.8 23.2L90.0 26.0L81.8 28.8L79.0 37.0L76.2 28.8L68.0 26.0L76.2 23.2Z" fill="#6f59c4"/><rect x="25" y="51" width="32" height="38" rx="7" fill="#35246d" stroke="#1a0a2e" stroke-width="4"/><path d="M41.0 59.0L43.8 67.2L52.0 70.0L43.8 72.8L41.0 81.0L38.2 72.8L30.0 70.0L38.2 67.2Z" fill="#6f59c4"/><rect x="63" y="51" width="32" height="38" rx="7" fill="#fff6e6" stroke="#1a0a2e" stroke-width="4"/><path d="M79.0 59.0L81.8 67.2L90.0 70.0L81.8 72.8L79.0 81.0L76.2 72.8L68.0 70.0L76.2 67.2Z" fill="#ff5a40"/>'
};
function hubJuegos() {
  const { mayor, memo, trivia, diaria, ruleta, ganadas = 0 } = E.juegos, quedan = QUIZ_POR_DIA - E.quiz;
  const ficha = (k, n, d, estado, listo) => `<button class="jueguito j-${k} ${listo ? 'listo' : ''}" data-do="jugarA" data-k="${k}"><span class="lamina" aria-hidden="true"><svg viewBox="0 0 120 96">${LAMINAS[k]}</svg></span><span class="texto"><h3>${n}</h3><span>${d}</span><small>${listo ? 'Listo por hoy' : estado}</small></span></button>`;
  return `<h2>Juegos</h2><p class="nota">${ganadas < TOPE_EXTRA ? `Ganaste ${ganadas} de ${TOPE_EXTRA} tiradas extra. Se renueva a medianoche.` : `¡Ganaste las ${TOPE_EXTRA} tiradas extra de hoy! Hasta medianoche, los premios son en plata.`}</p>
  <section class="panel"><h3>Retos de hoy</h3><div class="retos">${E.retos.map(([k, n]) => { const v = Math.min(n, E.hecho[k] || 0), ya = E.cobrados.includes(k);
    return `<div><span><b>${RETOS[k]?.(n) || k}</b><small>${v} de ${n}</small><span class="progreso"><i style="width:${v / n * 100}%"></i></span></span><button class="rojo" data-do="cobrarReto" data-k="${k}" ${cobrable([k, n]) ? '' : 'disabled'}>${ya ? 'Cobrado' : '+1 tirada'}</button></div>`; }).join('')}</div>
  <p class="nota">Cobrá los tres y te llevás ${plata(PREMIO_RETOS)} más.</p></section>
  <div class="jueguitos">
  ${ficha('ruleta', 'Ruleta', 'Un giro gratis por día. Hasta 3 tiradas.', 'Girar', ruleta)}
  ${ficha('diaria', 'Carta del día', `Adiviná el personaje en ${INTENTOS} intentos.`, diaria ? `Intento ${diaria.v.length + 1} de ${INTENTOS}` : 'Jugar', diaria?.fin)}
  ${ficha('trivia', 'Trivia', 'Cinco preguntas. Con 3 bien ganás una tirada; con 5, dos.', trivia ? `Pregunta ${trivia.i + 1} de 5` : 'Jugar', trivia?.fin)}
  ${ficha('quien', '¿Quién es?', `Foto borrosa, cuatro nombres. ${plata(PREMIO_QUIZ)} por acierto.`, `Te quedan ${quedan}`, !quedan)}
  ${ficha('mayor', '¿Cuál vale más?', `${plata(PREMIO_MAYOR)} por acierto y una tirada a los 5 y a los ${TOPE_MAYOR}. Si errás, se termina.`, mayor ? `Llevás ${mayor.n}` : 'Jugar', mayor?.fin)}
  ${ficha('memo', 'Memotest', `Encontrá los 6 pares en ${TURNOS_MEMO} turnos y ganás una tirada y ${plata(PREMIO_MEMO)}.`, memo ? `Turno ${memo.v + 1} de ${TURNOS_MEMO}` : 'Jugar', memo?.fin)}</div>`;
}
// "Ganaste 2 tiradas y $60". Pasado el tope del dia, las que sobran se pagan en plata
function premio(n, dado = n, extra = 0) {
  const p = extra + (n - dado) * PLATA_TOPE;
  return `¡Ganaste ${[dado && (dado === 1 ? 'una tirada' : dado + ' tiradas'), p && plata(p)].filter(Boolean).join(' y ')}!`;
}
function verRuleta() {
  const r = E.juegos.ruleta, col = ['#4b3894', '#ff4b3a', '#35246d', '#ffcd57'], g = 45 * Math.PI / 180;
  const en = (a, d) => `${(d * Math.sin(a)).toFixed(1)} ${(-d * Math.cos(a)).toFixed(1)}`;
  return `${VOLVER}<h2>Ruleta</h2><div class="ruleta"><svg class="rueda" viewBox="-110 -118 220 230" role="img" aria-label="Ruleta de premios"><circle r="106" fill="#ffcd57"/><g style="transform:rotate(${r ? -r.r * 45 : 0}deg)">
  ${RUEDA.map(([t, p], i) => { const c = t === 3 ? 3 : t ? 1 : i % 4 ? 2 : 0; return `<path d="M0 0L${en((i - .5) * g, 99)}A99 99 0 0 1 ${en((i + .5) * g, 99)}Z" fill="${col[c]}"/><g transform="rotate(${i * 45})" fill="${c === 3 || c === 1 ? '#1a0a2e' : '#fff4e8'}"><text y="-${t ? 66 : 68}" font-size="${t ? 25 : 19}">${t || plata(p)}</text>${t ? `<text y="-52" font-size="10">${t === 1 ? 'tirada' : 'tiradas'}</text>` : ''}</g>`; }).join('')}</g>
  <circle r="17" fill="#ffcd57"/><circle r="9" fill="#120b2b"/><path d="M-11-116h22L0-90z" fill="#fff4e8" stroke="#120b2b" stroke-width="3" stroke-linejoin="round"/></svg>
  <button class="rojo" data-do="girarRueda" ${r ? 'disabled' : ''}>${r ? 'Mañana girás de nuevo' : 'Girar'}</button></div>`;
}
function verTrivia() {
  const t = E.juegos.trivia; if (!t) return VOLVER + '<h2>Trivia</h2><p class="nota">Armando preguntas…</p>';
  const puntos = `<div class="puntos" role="img" aria-label="${t.n} bien de ${t.hechas.length}">${[0, 1, 2, 3, 4].map(i => `<i class="${i < t.hechas.length ? t.hechas[i] ? 'bien' : 'mal' : i === t.i && !vuelta ? 'esta' : ''}"></i>`).join('')}</div>`;
  if (t.fin && !vuelta) return `${VOLVER}<h2>Trivia</h2>${puntos}<div class="vacio"><h3>${t.n === 5 ? '¡Perfecto!' : `Acertaste ${t.n} de 5`}</h3><p>Mañana hay preguntas nuevas.</p></div>`;
  const q = vuelta?.q || t.q, marca = o => !vuelta ? '' : o === vuelta.ok ? 'bien' : o === vuelta.r ? 'mal' : 'gris', p = porId.get(q.id);
  const seguir = vuelta ? `<div class="barra"><h3>${vuelta.bien ? `¡Bien! +${plata(PREMIO_TRIVIA)}` : 'No era.'}</h3><button class="rojo" data-do="seguirTrivia">${t.fin ? 'Terminar' : 'Siguiente'}</button></div>` : '';
  if (q.t === 'de') return `${VOLVER}<h2>¿De dónde es ${esc(p.n)}?</h2>${puntos}<div class="quiz"><div class="incognita ver">${foto(p)}</div><div class="opciones">${q.ops.map(o => `<button data-do="responderTrivia" data-r="${esc(o)}" class="${marca(o)}" ${vuelta ? 'disabled' : ''}>${esc(o)}</button>`).join('')}${seguir}</div></div>`;
  return `${VOLVER}<h2>${q.t === 'no' ? `¿Quién <em>no</em> es de ${esc(q.s)}?` : `¿Quién es de ${esc(q.s)}?`}</h2>${puntos}<div class="duelos cuatro">${q.ops.map(id => { const o = porId.get(id); return `<button class="duelo ${marca(id)}" data-do="responderTrivia" data-r="${id}" ${vuelta ? 'disabled' : ''}>${foto(o)}<b>${esc(o.n)}</b></button>`; }).join('')}</div>${seguir}`;
}
function verDiaria() {
  const x = E.juegos.diaria; if (!x) return VOLVER + '<h2>Carta del día</h2><p class="nota">Buscando la carta…</p>';
  const { pistas: k, v } = x, p = porId.get(k.id), n = v.length, q = sinTilde(F.qc.trim()), usadas = new Set(v.map(y => sinTilde(porId.get(y.id).n)));
  // da igual el orden de las palabras, y goku encuentra a Gokuu
  const llano = t => sinTilde(t).replace(/ou|oo/g, 'o').replace(/uu/g, 'u'), qs = llano(q).split(/\s+/), sirve = y => { const t = llano(y.n); return qs.every(w => t.includes(w)); };
  const cerca = y => llano(y.n).split(/\s+/).some(w => w.startsWith(qs[0]));
  const hallados = q.length < 2 ? [] : [...P.filter(y => !usadas.has(sinTilde(y.n)) && sirve(y)).sort((a, b) => cerca(b) - cerca(a) || b.v - a.v)
    .reduce((m, y) => { const l = sinTilde(y.n); return m.set(l, [...m.get(l) || [], y]); }, new Map()).values()].slice(0, 6); // un renglon por nombre: vale cualquiera de sus versiones
  const dato = (t, y) => `<div class="${y ? '' : 'tapado'}"><small>${t}</small><b>${y || '?'}</b></div>`;
  return `${VOLVER}<h2>Carta del día</h2><div class="diaria"><div><div class="incognita ${x.fin ? 'ver' : p ? n >= 5 ? 'media' : 'borrosa' : 'sin'}">${p ? foto(p) : '<b>?</b>'}</div></div><div>
  <p class="mascara" aria-label="Nombre">${x.fin ? esc(p.n) : k.m.split(' ').map(w => `<span>${[...w].map(l => `<i>${l === '_' ? '' : esc(l)}</i>`).join('')}</span>`).join('')}</p>
  <div class="datitos">${dato('Categoría', CATS[k.c])}${dato('Rareza', RAREZAS[k.r])}${dato('Serie', k.s && esc(k.s))}</div>
  ${x.fin ? `<div class="barra"><h3>${x.gano ? n === 1 ? '¡A la primera!' : `¡La sacaste en ${n}!` : 'Se te escapó'}</h3><button class="rojo" data-do="compartirDiaria">Compartir</button></div><p class="nota">Mañana hay otra.</p>`
    : `<input id="qc" type="search" autocomplete="off" placeholder="¿Quién es?" aria-label="Escribí un personaje" value="${esc(F.qc)}"><div class="hallados">${hallados.map(ys => [ys.find(y => y.s === k.s) || ys[0], [...new Set(ys.map(y => y.s))].join(', ')]).map(([y, series]) => `<button data-do="probar" data-id="${y.id}">${foto(y)}<span><b>${esc(y.n)}</b><small>${esc(series)}</small></span></button>`).join('') || `<p class="nota">${q.length < 2 ? `Te quedan ${INTENTOS - n} intentos. Con cada error se abre una pista.` : 'No hay nadie con ese nombre.'}</p>`}</div>`}
  ${n ? `<ul class="intentos">${[...v].reverse().map(y => { const o = porId.get(y.id); return `<li class="${y.ok ? 'bien' : ''}"><b>${esc(o.n)}</b><span>${y.ok ? '<i class="si">¡Era!</i>' : `<i class="${y.c ? 'si' : ''}">Categoría</i><i class="${y.s ? 'si' : ''}">Serie</i><i class="${y.r ? 'si' : ''}">Rareza</i><i class="vale">${y.v > 0 ? 'Vale más' : y.v < 0 ? 'Vale menos' : 'Vale igual'}</i>`}</span></li>`; }).join('')}</ul>` : ''}</div></div>`;
}
function verMayor() {
  const m = E.juegos.mayor; if (!m) return VOLVER + '<h2>¿Cuál vale más?</h2><p class="nota">Buscando cartas…</p>';
  if (m.fin && !vuelta) return `${VOLVER}<h2>¿Cuál vale más?</h2><div class="barra"></div><div class="vacio"><h3>${m.n === TOPE_MAYOR ? '¡Las acertaste todas!' : `Llegaste a ${m.n}`}</h3><p>Mañana hay otro intento.</p></div>`;
  const [a, b] = [vuelta?.a || m.a, vuelta?.b || m.b].map(id => porId.get(id)), gana = a.v > b.v ? a : b;
  const c = (p, ver) => `<button class="duelo r${p.r} ${vuelta ? p === gana ? 'bien' : 'mal' : ''}" data-do="elegirMayor" data-id="${p.id}" ${vuelta ? 'disabled' : ''}>${foto(p)}<b>${esc(p.n)}</b><small>${esc(p.s)}</small><span>${ver ? plata(p.v) : '¿?'}</span></button>`;
  return `${VOLVER}<h2>¿Cuál vale más?</h2><p class="nota">Aciertos: ${m.n}. ${m.n < 5 ? 'A los 5 ganás una tirada.' : m.n < TOPE_MAYOR ? `A los ${TOPE_MAYOR} ganás otra tirada.` : ''}</p>
  <div class="duelos">${c(a, vuelta || m.n)}${c(b, vuelta)}</div>
  ${vuelta ? `<div class="barra"><h3>${vuelta.bien ? '¡Bien!' : 'No era.'}</h3><button class="rojo" data-do="seguirMayor">${m.fin ? 'Terminar' : 'Siguiente'}</button></div>` : ''}`;
}
function verMemo() {
  const m = E.juegos.memo; if (!m) return VOLVER + '<h2>Memotest</h2><p class="nota">Mezclando cartas…</p>';
  return `${VOLVER}<h2>Memotest</h2><p class="nota">${m.fin ? m.gano ? `¡Ganaste! Una tirada y ${plata(PREMIO_MEMO)}. Mañana hay otro.` : 'Se terminaron los turnos. Mañana hay otro.' : `Turno ${m.v + 1} de ${TURNOS_MEMO}. Encontrá los 6 pares.`}</p>
  <div class="memo">${m.c.map((id, i) => { const p = porId.get(id || vuelta?.[i]); return p ? `<div class="abierta r${p.r}">${foto(p)}<b>${esc(p.n)}</b></div>` : `<button data-do="voltear" data-i="${i}" aria-label="Carta ${i + 1}" ${m.fin || vuelta ? 'disabled' : ''}>?</button>`; }).join('')}</div>`;
}
const campoUsuario = '<label>Usuario<input name="nombre" autocomplete="username" autocapitalize="none" spellcheck="false" required minlength="3" maxlength="16" pattern="[A-Za-z0-9_]+" title="Letras, números o guion bajo"></label>';
const campoClave = (texto, nueva) => `<label>${texto}<input name="clave" type="password" autocomplete="${nueva ? 'new-password' : 'current-password'}" required minlength="8" maxlength="72"></label>${nueva ? '<p class="nota">Mínimo 8 caracteres.</p>' : ''}`;
const portada = () => `<section class="entrada"><div>${olvido ? `<h2>Recuperá tu cuenta</h2>
  <p>Usá el código que guardaste al crearla. Sin ese código no se puede recuperar.</p>
  <form id="cuenta">${campoUsuario}
  <label>Código<input name="codigo" type="text" autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="XXXX-XXXX-XXXX" required minlength="12" maxlength="20"></label>
  ${campoClave('Contraseña nueva', true)}
  <button class="rojo">Cambiar contraseña</button></form>
  <button class="claro" data-do="olvide">Volver</button>` : `<h2>${alta ? 'Creá tu cuenta' : 'Entrá a tu colección'}</h2>
  <p>${TIRADAS} tiradas cada ${CADA} horas y tradeos con otros jugadores.</p>
  <form id="cuenta">${campoUsuario}${campoClave('Contraseña', alta)}
  <button class="rojo">${alta ? 'Crear cuenta' : 'Entrar'}</button></form>
  ${alta ? '' : '<button class="enlace" data-do="olvide">Me olvidé la contraseña</button>'}
  <button class="claro" data-do="cambiarModo">${alta ? 'Ya tengo cuenta' : 'Soy nuevo, crear cuenta'}</button>`}</div></section>`;
let olvido = false;
// Codigo para recuperar la cuenta: se muestra una sola vez, el servidor guarda solo su hash
const cartel = $('#codigo');
async function recuperar(accion) {
  if (sesion.t < Date.now() + 60000) await renovar();
  return pedir('/functions/v1/recuperar', { accion }, sesion.a);
}
function mostrarCodigo(codigo) {
  cartel.innerHTML = `<h2>Guardá este código</h2><p>Si te olvidás la contraseña, es la única forma de recuperar tu cuenta.</p>
  <output>${esc(codigo)}</output>
  <button class="rojo" data-do="copiarCodigo">Copiar código</button><button class="claro" data-do="cerrarCodigo">Ya lo guardé</button>`;
  if (!cartel.open) cartel.showModal();
}
async function ofrecerCodigo() { // a las cuentas de antes, una sola vez por dispositivo
  try {
    if (!E.nombre || localStorage.getItem('figus-codigo') === E.nombre) return;
    const { tiene } = await recuperar('tiene');
    if (!tiene && (cartel.open || ficha.open || lote || ocupado)) return; // en otro momento
    localStorage.setItem('figus-codigo', E.nombre); if (tiene) return;
    cartel.innerHTML = `<h2>Protegé tu cuenta</h2><p>Ahora podés tener un código para recuperarla si te olvidás la contraseña.</p>
    <button class="rojo" data-do="pedirCodigo">Ver mi código</button><button class="claro" data-do="cerrarCodigo">Ahora no</button>`;
    cartel.showModal();
  } catch (e) { console.error(e); }
}
let alta = !sesion;
// Pintada suave: en vez de rehacer la seccion cambia solo lo distinto, y en las grillas la que se va deja lugar y las demas se corren
let suave = false;
const claveVista = () => [tab, album, juego, !!lote].join('|');
const mismo = (a, b) => a.nodeName === b.nodeName && (a.nodeType !== 1 || a.id === b.id && a.classList[0] === b.classList[0] && a.dataset.do === b.dataset.do && a.dataset.n === b.dataset.n && a.dataset.k === b.dataset.k);
function igualar(a, b) { // deja los hijos de a como los de b
  let x = a.firstChild; const nuevos = [];
  for (const y of [...b.childNodes]) {
    let z = x; while (z && !mismo(z, y)) z = y.nodeType === 1 ? z.nextSibling : null; // un texto suelto nunca saltea elementos
    if (!z) { a.insertBefore(y, x); if (y.nodeType === 1) nuevos.push(y); continue; }
    while (x !== z) { const s = x.nextSibling; x.remove(); x = s; }
    x = z.nextSibling; retocar(z, y);
  }
  while (x) { const s = x.nextSibling; x.remove(); x = s; }
  if (!quieto.matches) aparecer(nuevos);
}
function retocar(a, b) {
  if (a.nodeType !== 1) { if (a.data !== b.data) a.data = b.data; return; }
  if (a.matches('input,select')) { if (a !== document.activeElement && a.value !== b.value) a.value = b.value; return; }
  for (const { name } of [...a.attributes]) if (!b.hasAttribute(name) && name !== 'style') a.removeAttribute(name);
  for (const { name, value } of b.attributes) if (a.getAttribute(name) !== value && !(name === 'style' && a.matches('.carta'))) a.setAttribute(name, value);
  a.matches('.grilla') ? acomodar(a, b) : igualar(a, b);
}
function acomodar(a, b) {
  const antes = new Map([...a.children].map(x => [x, x.getBoundingClientRect()])), hay = {};
  for (const x of antes.keys()) (hay[x.dataset.id] ||= [])[x === tocada ? 'push' : 'unshift'](x); // entre copias iguales se va la que tocaste
  for (const k in hay) hay[k].sort((x, y) => (x === tocada) - (y === tocada) || x.compareDocumentPosition(y) & 2 ? 1 : -1);
  const quedan = [...b.children].map(y => { const x = hay[y.dataset.id]?.shift(); if (x) retocar(x, y); return x || y; });
  Object.values(hay).flat().forEach(x => x.remove());
  quedan.forEach((x, i) => { if (a.children[i] !== x) a.insertBefore(x, a.children[i] || null); });
  if (quieto.matches) return;
  const pasos = quedan.map(x => { const d = antes.get(x), h = x.getBoundingClientRect(); return [x, d && [d.left - h.left, d.top - h.top]]; });
  for (const [x, d] of pasos) {
    if (!d || Math.hypot(...d) > innerHeight) x.animate([{ opacity: 0, transform: 'scale(.7)' }, {}], { duration: 380, easing: 'cubic-bezier(.2,.9,.3,1)' });
    else if (Math.abs(d[0]) + Math.abs(d[1]) > 2) x.animate([{ transform: `translate(${d[0]}px,${d[1]}px)` }, { transform: 'none' }], { duration: 460, easing: 'cubic-bezier(.25,.85,.3,1)' });
  }
}
function pintar() {
  document.body.classList.toggle('afuera', !E.nombre);
  if (!E.nombre) { $('#saldo').textContent = ''; main.innerHTML = !sesion ? portada() : sinRed ? '<div class="vacio"><h3>No pude cargar tu partida</h3><button class="rojo" data-do="reintentar">Reintentar</button></div>' : '<p class="nota">Cargando tu partida…</p>'; return; }
  const llegan = tradeos.filter(o => !o.mio).length;
  const listos = E.retos.filter(cobrable).length;
  $('nav [data-tab=adivina]').textContent = listos ? `Juegos (${listos})` : 'Juegos';
  $('nav [data-tab=tradeo]').textContent = llegan ? `Tradeo (${llegan})` : 'Tradeo';
  mostrarSaldo(E.plata);
  $('#menu').classList.toggle('punto', listos + llegan > 0); // hay algo para cobrar o una oferta
  document.querySelectorAll('nav button').forEach(b => b.dataset.tab === tab ? b.setAttribute('aria-current', 'page') : b.removeAttribute('aria-current'));
  const f = document.activeElement, id = main.contains(f) && f.id, pos = id && f.type === 'search' ? f.selectionStart : null;
  const accion = main.contains(f) && !id ? f.dataset.do : null;
  if ((suave || tab === 'tradeo') && vistaVista === claveVista()) { const t = document.createElement('main'); t.innerHTML = vistas[tab](); igualar(main, t); }
  else main.innerHTML = vistas[tab]();
  suave = false;
  if (id) { const n = document.getElementById(id); n?.focus(); if (pos !== null) n?.setSelectionRange(pos, pos); }
  else if (accion && accion !== 'ver') main.querySelector(`[data-do="${accion}"]:not(:disabled)`)?.focus({ preventScroll: true });
  const tira = main.querySelector('.fichas'), puesta = tira?.querySelector('[aria-pressed=true]');
  if (puesta) tira.scrollLeft = puesta.offsetLeft - tira.offsetLeft - 28;
  if (ficha.open && !cerrando) vaciarLugar(ficha.querySelector('[data-id]')?.dataset.id);
  animarVista();
  if (anim) festejar();
  anim = false;
}
// ---------- Efectos ----------
const quieto = matchMedia('(prefers-reduced-motion:reduce)'), sinMouse = matchMedia('(hover:none)');
const COLORES = { 2: ['#8a35d1', '#5fd4ff', '#fff'], 3: ['#ef7a00', '#ffe58a', '#fff'], 4: ['#ff3d6e', '#ffe066', '#4dff9d', '#3dc8ff', '#a04dff', '#fff'] };
function explotar(el, r) {
  const b = el.getBoundingClientRect(); if (b.bottom < 0 || b.top > innerHeight) return;
  const capa = el.closest('dialog') || document.body, grande = !!el.closest('.centro,dialog'), n = Math.round([0, 0, 16, 34, 64][r] * (grande ? 1 : .5));
  for (let i = 0; i < n; i++) {
    const s = document.createElement('i'), a = Math.random() * 7, d = b.width * (.6 + Math.random() * .9);
    s.className = 'chispa'; s.style.cssText = `left:${b.left + b.width / 2}px;top:${b.top + b.height / 2}px;--t:${10 + Math.random() * 22}px;background:${uno(COLORES[r])}`;
    capa.append(s);
    s.animate([{ transform: 'translate(-50%,-50%) scale(1.2)', opacity: 1 }, { transform: `translate(${Math.cos(a) * d}px,${Math.sin(a) * d}px) scale(.8) rotate(160deg)`, opacity: 1, offset: .6 }, { transform: `translate(${Math.cos(a) * d * 1.1}px,${Math.sin(a) * d + 90}px) scale(0) rotate(300deg)`, opacity: 0 }],
      { duration: 900 + Math.random() * 700, easing: 'cubic-bezier(.1,.8,.4,1)' }).finished.finally(() => s.remove());
  }
  if (r === 4) {
    const f = document.createElement('div'); f.className = 'flash'; f.style.background = '#fff'; capa.append(f);
    f.animate([{ opacity: .75 }, { opacity: 0 }], { duration: 600 }).finished.finally(() => f.remove());
    main.querySelector('.centro,.grilla')?.animate([0, -9, 8, -6, 4, 0].map(x => ({ transform: `translateX(${x}px)` })), { duration: 380 });
  }
}
function festejar() {
  if (quieto.matches) return;
  main.querySelectorAll('.carta.sale').forEach((el, i) => {
    const p = porId.get(el.dataset.id), r = el.classList.contains('holo') ? Math.max(p.r, 3) : p.r;
    if (r >= 2) setTimeout(() => el.isConnected && explotar(el, r), i * 130 + [0, 0, 550, 850, 1450][p.r]);
  });
}
// Rompe el sobre: tiembla, se corta arriba y se va. Un toque lo saltea.
let abriendo = false;
async function romper(s) {
  if (quieto.matches) return;
  abriendo = true;
  const o = document.createElement('div'); o.id = 'abrir'; o.style.setProperty('--b', s.b);
  o.innerHTML = `<div class="par"><div class="base">${sobre(s)}</div><div class="tapa">${sobre(s)}</div><div class="rayo"></div></div>`;
  document.body.append(o);
  const par = o.firstChild, [base, tapa, rayo] = par.children, seguir = { fill: 'forwards' };
  const todas = [
    o.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 180 }),
    par.animate([{ transform: 'translateY(60vh) rotate(-14deg) scale(.6)' }, { transform: 'none' }], { duration: 480, easing: 'cubic-bezier(.2,1.3,.4,1)', fill: 'backwards' }),
    par.animate([0, -3, 3, -4, 4, -5, 5, -3, 0].map(x => ({ transform: `rotate(${x}deg) scale(${1 + Math.abs(x) / 90})` })), { duration: 560, delay: 560 }),
    rayo.animate([{ transform: 'scaleX(0)', transformOrigin: 'left' }, { transform: 'scaleX(1)', transformOrigin: 'left' }], { duration: 260, delay: 1120, ...seguir }),
    tapa.animate([{ transform: 'none', opacity: 1 }, { transform: 'translate(46%,-70%) rotate(48deg)', opacity: 0 }], { duration: 480, delay: 1340, easing: 'ease-out', ...seguir }),
    base.animate([{ transform: 'none', opacity: 1 }, { transform: 'translateY(80vh) rotate(6deg)', opacity: 1 }], { duration: 480, delay: 1480, easing: 'cubic-bezier(.6,0,.9,.4)', ...seguir }),
    rayo.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 300, delay: 1560, ...seguir }),
  ];
  o.onclick = () => todas.forEach(a => a.finish());
  await Promise.all(todas.map(a => a.finished.catch(() => 0)));
  o.remove(); abriendo = false;
}
// La luz y la inclinacion siguen al puntero. Todo se mueve en balanceo(): nada cambia de golpe.
// --al va de 0 (quieta) a 1 (inclinada); mx y my son la posicion de la luz.
const MOVIBLES = '.carta:not(.falta,.lomo),.sobre,.dorso:not(:disabled)', enMovimiento = new Map();
let viva = null, lugar = null, puntero = null;
function medir(c) { // el lugar que ocupa quieta: inclinada, las esquinas se corren y el mouse queda afuera
  const { transform, transition } = c.style;
  c.style.transition = 'none'; c.style.transform = 'none';
  const b = c.getBoundingClientRect();
  c.style.transform = transform; c.style.transition = transition;
  return b;
}
const dentro = (b, x, y, m = 0) => x >= b.left - m && x <= b.right + m && y >= b.top - m && y <= b.bottom + m;
const soltar = () => { viva = lugar = puntero = null; };
document.addEventListener('pointermove', e => {
  if (quieto.matches || moviendo) return soltar();
  const x = e.clientX, y = e.clientY, c = e.target.closest?.(MOVIBLES) || e.target.closest?.('.cara')?.querySelector('.carta:not(.falta)') || null;
  if (viva && !viva.isConnected) soltar();
  if (viva) lugar ||= medir(viva);
  // sigue siendo la misma mientras el puntero este en su lugar, o apenas afuera si no hay otra abajo
  if (!viva || !dentro(lugar, x, y, c && c !== viva ? 0 : 10)) { soltar(); if (c) { viva = c; lugar = medir(c); } }
  if (viva) puntero = [x, y];
});
addEventListener('scroll', () => { lugar = null; }, { capture: true, passive: true });
addEventListener('resize', () => { lugar = null; });
document.documentElement.addEventListener('pointerleave', soltar);
document.addEventListener('pointerup', e => { if (e.pointerType !== 'mouse') soltar(); });
document.addEventListener('pointercancel', soltar);
// Sin puntero encima, la carta grande se balancea sola (en el celular tambien se ve el brillo)
let cuadro = 0;
function balanceo(t) {
  const dt = Math.min(34, t - cuadro); cuadro = t;
  const cara = ficha.open && ficha.querySelector(ficha.querySelector('.ver-atras') ? '.lomo' : '.frente .carta:not(.falta)');
  if (viva && ficha.open && viva !== cara) { viva = cara; lugar = null; if (!cara) puntero = null; } // se dio vuelta: sigue la otra cara
  const grande = quieto.matches || moviendo ? null : ficha.open ? cara : main.querySelector('.centro .carta,.dorso:not(:disabled)');
  for (const c of [viva, grande]) if (c && !enMovimiento.has(c)) {
    const e = getComputedStyle(c), mx = parseFloat(e.getPropertyValue('--mx')) || .3, my = parseFloat(e.getPropertyValue('--my')) || .2;
    const antes = c === cara && [...enMovimiento].find(([v]) => !v.isConnected && v.matches('.lomo') === c.matches('.lomo'))?.[1]; // la ficha se redibujo: sigue desde donde estaba
    enMovimiento.set(c, antes ? { ...antes } : { mx, my, al: 0, base: [mx, my] });
  }
  for (const [c, m] of enMovimiento) {
    if (!c.isConnected) { enMovimiento.delete(c); continue; }
    if (moviendo && ficha.contains(c)) { m.al = 0; continue; } // se esta agrandando o achicando
    let meta, al = 1, lento = 260;
    if (c === viva && puntero) {
      const b = lugar ||= medir(c), k = v => Math.min(1, Math.max(0, v));
      meta = [k((puntero[0] - b.left) / b.width), k((puntero[1] - b.top) / b.height)]; lento = 100;
    } else if (c === grande) meta = [.5 + Math.sin(t / 1300) * .42, .5 + Math.cos(t / 1700) * .32];
    else { meta = m.base; al = 0; lento = 110; }
    const f = 1 - Math.exp(-dt / lento);
    m.mx += (meta[0] - m.mx) * f; m.my += (meta[1] - m.my) * f; m.al += (al - m.al) * f;
    if (!al && m.al < .004) {
      c.classList.remove('viva'); for (const k of ['--mx', '--my', '--al']) c.style.removeProperty(k);
      enMovimiento.delete(c); continue;
    }
    c.classList.add('viva');
    c.style.setProperty('--mx', m.mx.toFixed(4)); c.style.setProperty('--my', m.my.toFixed(4)); c.style.setProperty('--al', m.al.toFixed(4));
  }
  requestAnimationFrame(balanceo);
}
requestAnimationFrame(balanceo);

function subida(p, c) {
  if (c.s >= maxNivel(p)) return '<p>Llegó al rango máximo.</p>';
  const f = faltan(p, c), n = SUBIR[c.s], a = Math.min(4, p.r + c.s + 1), nombre = RAREZAS[a] + (p.r + c.s + 1 > 4 ? ' ★' : '');
  return `<div class="subida r${a}"><span>${n - f} de ${n} repetidas para ${nombre}</span><div class="progreso"><i style="width:${(n - f) / n * 100}%"></i></div>
  <button class="rojo" data-do="subir" data-id="${p.id}" ${f ? 'disabled' : ''}>Subir a ${nombre}</button></div>`;
}
// La carta tocada crece desde su lugar y se da vuelta: atras estan los datos y las acciones
let tocada = null, cerrando = false, moviendo = false, carteles = {};
const deDonde = id => tocada?.isConnected && tocada.dataset.id === id ? tocada : main.querySelector(`.carta[data-id="${CSS.escape(id)}"]`);
// Mientras la carta esta en grande, su lugar queda vacio: si no, se ve repetida
function vaciarLugar(id) {
  main.querySelectorAll('.carta.ausente').forEach(x => x.classList.remove('ausente'));
  if (id) deDonde(id)?.classList.add('ausente');
}
function desdeSuLugar(el) { // transformacion que lleva la carta grande a donde esta la chica
  const a = el?.getBoundingClientRect(), z = ficha.querySelector('.giro').getBoundingClientRect();
  if (!a?.width || a.bottom < 0 || a.top > innerHeight) return { transform: 'translateY(40px) scale(.8)', opacity: 0 };
  return { transform: `translate(${a.left + a.width / 2 - z.left - z.width / 2}px,${a.top + a.height / 2 - z.top - z.height / 2}px) scale(${el.offsetWidth / z.width})` };
}
// Gira hasta quedar de canto, cambia de cara y termina el giro. No usa dos caras en 3D: Safari muestra la de adelante espejada
let turnoGiro = 0;
async function darVuelta(atras = !ficha.querySelector('.hoja').classList.contains('girada'), rapido) {
  const hoja = ficha.querySelector('.hoja'), estaba = hoja.classList.contains('girada'), turno = ++turnoGiro;
  hoja.classList.toggle('girada', atras);
  ficha.querySelector('.frente').inert = atras;
  ficha.querySelector('.atras').inert = !atras;
  hoja.getAnimations().forEach(a => a.cancel());
  if (atras === estaba || quieto.matches) return void hoja.classList.toggle('ver-atras', atras);
  const s = atras ? 1 : -1, en = (a, b, duration, easing) => hoja.animate([a, b].map(x => ({ transform: `perspective(1200px) rotateY(${x}deg)` })), { duration, easing, fill: 'forwards' });
  try { await en(0, 90 * s, rapido ? 130 : 190, 'cubic-bezier(.5,0,.9,.6)').finished; } catch { return; }
  if (turno !== turnoGiro) return;
  hoja.classList.toggle('ver-atras', atras);
  const fin = en(-90 * s, 0, rapido ? 220 : 340, 'cubic-bezier(.15,.7,.3,1)');
  fin.finished.then(() => hoja.getAnimations().forEach(a => a.cancel()), () => {});
}
// Los tres botones de atras: solo el dibujo, y al pasar el mouse (o con el primer toque) se estiran y dicen que hacen
const DIBUJOS = { plata: '<path d="M12 3v18M16.500 7.500c-.6-1.500-2.300-2.300-4.500-2.300-2.600 0-4.500 1.200-4.500 3.200 0 4.600 9.400 2.300 9.400 7 0 2.100-2 3.400-4.900 3.400-2.500 0-4.300-1-4.900-2.700"/>', holo: '<path d="M12 3l2.200 6.800L21 12l-6.800 2.200L12 21l-2.200-6.800L3 12l6.800-2.200z"/>',
  estrella: '<path d="M12 3.500l2.600 5.400 5.900.8-4.300 4.100 1 5.900-5.200-2.800-5.200 2.800 1-5.900L3.500 9.700l5.900-.8z"/>', reciclar: '<path d="M4.500 13a7.600 7.600 0 0 0 13.600 3.600M19.500 11A7.600 7.600 0 0 0 5.900 7.400M18.500 20.500v-4h-4M5.500 3.500v4h4"/>' };
let estirado = '';
const tresBoton = (hace, id, dibujo, texto, mas = '') => `<button class="${dibujo} ${estirado === id + dibujo ? 'estirado' : ''}" data-do="${hace}" data-id="${id}" data-dibujo="${dibujo}" aria-label="${texto}" ${mas}><svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${DIBUJOS[dibujo]}</svg><span>${texto}</span></button>`;
// Cada carta tiene su contracara: el diseño sale del id, asi le toca al azar pero siempre el mismo
const TRAMAS = 8;
function trama(id) { let h = 7; for (const c of id) h = Math.imul(h ^ c.charCodeAt(0), 0x5bd1e995) >>> 0; return ((h ^ h >>> 13) >>> 0) % TRAMAS; }
function abrirFicha(id, atras) {
  const p = porId.get(id), c = E.cartas[id], d = E.deseos.includes(id), nueva = !ficha.open, lleno = !d && E.deseos.length >= MAX_DESEOS;
  if (nueva) estirado = '';
  atras ??= nueva || ficha.querySelector('.hoja').classList.contains('girada');
  const lugar = nueva && deDonde(id), cartel = x => lugar?.querySelector(x)?.textContent || '';
  if (nueva) carteles = { chapa: cartel('.chapa:not(.lado)'), izq: cartel('.chapa.lado') }; // "Nueva", "×3": viajan con la carta
  const frente = carta(p, { boton: false, h: c?.h > 0, falta: !c, ...carteles }).replace('loading="lazy"', 'decoding="sync"');
  ficha.innerHTML = `<div class="giro"><div class="hoja ${!nueva && atras ? 'girada ver-atras' : ''}"><div class="cara frente">${frente}</div>
    <div class="cara atras"><div class="carta lomo r${rango(p)} ${c?.h ? 'holo' : ''}"><div class="datos trama${trama(id)}">
    ${frase(p) ? `<p class="quien">${esc(frase(p))}</p>` : ''}
    <p class="copias">${c ? `Tenés <b>${c.n}</b>${c.h ? ` y <b>${c.h}</b> holo` : ''}` : 'Todavía no la tenés'}</p>
    ${c ? subida(p, c) : ''}
    <div class="tres">${c?.n ? tresBoton('vender', id, 'plata', `Vender ${plata(precio(id))}`) : ''}${c?.h ? tresBoton('vender', id, 'holo', `Holo ${plata(precio(id, true))}`, 'data-h="1"') : ''}
    ${tresBoton('desear', id, 'estrella', d ? 'Quitar deseo' : lleno ? `Ya tenés ${MAX_DESEOS}` : 'Desear', `${lleno ? 'aria-disabled="true"' : ''} aria-pressed="${d}"`)}
    ${c?.n && p.r < 3 ? tresBoton('reciclar', id, 'reciclar', 'Reciclar') + `<p class="globo">Suma ${PUNTOS_RECICLO[p.r]} ${p.r ? 'puntos' : 'punto'}. Cada ${META_RECICLO} puntos, una tirada gratis.<b>${'<i class="si"></i>'.repeat(E.reciclo) + '<i></i>'.repeat(META_RECICLO - E.reciclo)}</b></p>` : ''}</div>
    </div></div></div></div></div>
    <div class="bajo"><button class="claro" data-do="girar" aria-label="Dar vuelta la carta"><svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 12a8 8 0 1 1-2.6-5.9M20 3v5h-5"/></svg></button>
    <button class="claro" data-do="cerrar" aria-label="Cerrar"><svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg></button></div>`;
  if (!nueva) return darVuelta(atras);
  cerrando = false; 
  vaciarLugar(id);
  ficha.tabIndex = -1; ficha.showModal(); ficha.focus(); // sin el foco en la ficha, el celular marca el boton de vender
  if (!quieto.matches) {
    moviendo = true;
    const sale = ficha.querySelector('.giro').animate([desdeSuLugar(lugar), {}], { duration: 540, easing: 'cubic-bezier(.25,.8,.3,1)' });
    sale.finished.catch(() => {}).then(() => { moviendo = false; });
  }
  darVuelta(atras);
}
async function cerrarFicha() {
  if (!ficha.open || cerrando) return;
  if (!quieto.matches) {
    cerrando = moviendo = true;
    const id = ficha.querySelector('[data-id]')?.dataset.id, giro = ficha.querySelector('.giro'), lugar = id && deDonde(id);
    ficha.querySelectorAll('.cara>.carta').forEach(c => c.classList.remove('viva'));
    darVuelta(false, true);
    ficha.classList.add('yendose');
    await giro.animate([{}, desdeSuLugar(lugar)], { duration: 400, easing: 'cubic-bezier(.45,.05,.2,1)', fill: 'forwards' }).finished.catch(() => {});
    vaciarLugar(); // aparece la de abajo y la grande se funde encima, asi no hay salto
    await giro.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 110, fill: 'forwards' }).finished.catch(() => {});
    ficha.classList.remove('yendose');
    cerrando = moviendo = false;
  }
  ficha.close();
}
ficha.addEventListener('close', () => vaciarLugar());
ficha.addEventListener('cancel', e => { e.preventDefault(); cerrarFicha(); }); // tecla Escape

// Vender o reciclar desde la carta abierta: se va en el momento, sin esperar al servidor
async function despedir(accion, d) {
  const pedido = jugar(accion, d), giro = ficha.open && ficha.querySelector('.giro');
  let sale;
  if (giro && !quieto.matches) {
    cerrando = moviendo = true; ficha.classList.add('yendose');
    sale = giro.animate(accion === 'reciclar'
      ? [{}, { transform: 'scale(1.05) rotate(-5deg)', offset: .22 }, { transform: 'scale(.08) rotate(300deg)', opacity: 0 }]
      : [{}, { transform: 'translateY(14px) scale(1.02)', offset: .22 }, { transform: 'translateY(-90px) scale(.5)', opacity: 0 }], { duration: 460, easing: 'cubic-bezier(.5,0,.6,1)', fill: 'forwards' });
  }
  try { const o = await pedido; await sale?.finished; ficha.close(); if (ultima?.id === d.id && giro && !E.cartas[d.id]?.[ultima.h ? 'h' : 'n']) ultima = null; return o; }
  catch (e) { sale?.cancel(); throw e; }
  finally { ficha.classList.remove('yendose'); if (sale) cerrando = moviendo = false; suave = true; }
}
// ---------- App: instalar y avisos ----------
const esIOS = /iPhone|iPad|iPod/.test(navigator.userAgent) || navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1;
const instalada = () => matchMedia('(display-mode:standalone)').matches || navigator.standalone === true;
let ofertaApp = null, claveAvisos = '', avisosPuestos = false;
const puedeInstalar = () => !instalada() && (!!ofertaApp || esIOS);
const conAvisos = 'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window;
const avisosSirven = () => !!claveAvisos && (conAvisos ? Notification.permission !== 'denied' : esIOS && !instalada());
const puedeAvisar = () => avisosSirven() && !avisosPuestos;
const verInstalar = () => { $('#instalar').hidden = !puedeInstalar(); };
addEventListener('beforeinstallprompt', e => { e.preventDefault(); ofertaApp = e; verInstalar(); });
addEventListener('appinstalled', () => { ofertaApp = null; verInstalar(); avisar('Dekki ya está en tu pantalla de inicio.'); });
function comoInstalar(por) {
  cartel.innerHTML = `<h2>Dekki en tu iPhone</h2><p>${por}</p><ol class="pasos"><li>Tocá <b>Compartir</b> <svg width="20" height="24" viewBox="0 0 20 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M10 15V2M6 6l4-4 4 4M6 10H3v12h14V10h-3"/></svg> en el navegador.</li><li>Elegí <b>Agregar a inicio</b>.</li><li>Abrí Dekki desde el ícono nuevo.</li></ol><button class="rojo" data-do="cerrarCodigo">Entendido</button>`;
  if (!cartel.open) cartel.showModal();
}
async function funcionAvisos(d) { if (sesion.t < Date.now() + 60000) await renovar(); return pedir('/functions/v1/avisos', d, sesion.a); }
const suscripcion = async () => (await navigator.serviceWorker.ready).pushManager.getSubscription();
async function verAvisos() { // al entrar: ¿se puede? ¿ya estan puestos en este dispositivo?
  try {
    if (!conAvisos && !esIOS) return;
    claveAvisos = (await pedir('/functions/v1/avisos', { accion: 'clave' })).clave || '';
    const s = conAvisos && Notification.permission === 'granted' && await suscripcion();
    if (s && localStorage.getItem('figus-avisos') === E.nombre) { await funcionAvisos({ accion: 'anotar', sub: s.toJSON() }); avisosPuestos = true; }
    if (!ocupado && !lote && !ficha.open) { suave = true; pintar(); }
  } catch (e) { console.error(e); }
}
async function sacarAvisos() {
  const s = await suscripcion(); if (s) { await funcionAvisos({ accion: 'borrar', endpoint: s.endpoint }).catch(console.error); await s.unsubscribe(); }
  try { localStorage.removeItem('figus-avisos'); } catch {} avisosPuestos = false;
}
if ('serviceWorker' in navigator && !VERSION.startsWith('__')) {
  navigator.serviceWorker.register('sw.js').catch(console.error);
  navigator.serviceWorker.addEventListener('message', e => { if (e.data?.ir && E.nombre && !ocupado && !lote && !juego) { if (ficha.open) ficha.close(); $(`nav [data-tab="${e.data.ir}"]`)?.click(); } });
}
const hacer = {
  async instalar() {
    if (ofertaApp) { const o = ofertaApp; ofertaApp = null; verInstalar(); o.prompt(); await o.userChoice.catch(() => {}); } // el navegador deja usarla una sola vez
    else if (esIOS) comoInstalar('Se abre a pantalla completa, como cualquier app.');
  },
  async avisos() {
    suave = true;
    if (!conAvisos) return void comoInstalar('En iPhone, los avisos funcionan con Dekki en la pantalla de inicio.');
    if (avisosPuestos) { await sacarAvisos(); return void avisar('Listo, no te aviso más en este dispositivo.'); }
    if (await Notification.requestPermission() !== 'granted') return void avisar('Para avisarte necesito que permitas las notificaciones.');
    const b = atob(claveAvisos.replace(/-/g, '+').replace(/_/g, '/')), r = await navigator.serviceWorker.ready;
    const s = await r.pushManager.getSubscription() || await r.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: Uint8Array.from(b, x => x.charCodeAt(0)) }).catch(() => { throw new Error('Este navegador no permite avisos.'); });
    await funcionAvisos({ accion: 'anotar', sub: s.toJSON() });
    try { localStorage.setItem('figus-avisos', E.nombre); } catch {} avisosPuestos = true;
    avisar('Listo, te aviso cuando vuelvan las tiradas.');
  },
  async tirar() { const { res } = await jugar('tirar', { n: 1 }); ultima = res[0]; lote = loteDe = null; anim = true; scrollTo({ top: 0, behavior: 'smooth' }); },
  async tirarTodas() { const { res } = await jugar('tirar', { n: 10 }); lote = res; loteDe = null; ultima = null; anim = true; scrollTo(0, 0); },
  cerrarLote() { if (loteDe) tab = 'tienda'; lote = loteDe = null; scrollTo(0, 0); },
  filtrar({ k }) { filtro = k; },
  async filtros() {
    const abrir = !conFiltros, cambio = (el, si) => { const h = el.offsetHeight, v = [{ height: 0, opacity: 0 }, { height: h + 'px', opacity: 1 }]; return el.animate(si ? v : v.reverse(), { duration: si ? 380 : 260, easing: 'cubic-bezier(.25,.85,.3,1)' }).finished; };
    if (!abrir && !quieto.matches) await cambio(main.querySelector('.filtros'), false);
    conFiltros = abrir; suave = true; pintar();
    if (abrir && !quieto.matches) cambio(main.querySelector('.filtros'), true).catch(() => {});
    return false;
  },
  elegirFiltro({ k, n }) { const base = k === 'ord' ? 'nuevo' : ''; F[k] = String(F[k]) === n ? base : n; mostrar = 60; suave = true; },
  limpiar() { Object.assign(F, tab === 'albumes' ? { cata: '' } : { cat: '', r: '', ord: 'nuevo' }); mostrar = 60; suave = true; },
  ver(d) { abrirFicha(d.id); return false; },
  cerrar() { cerrarFicha(); return false; },
  girar() { darVuelta(); return false; },
  async vender({ id, h }) {
    const { res } = await despedir('vender', { id, h: h ? 1 : 0 });
    deshacer = true; avisar(`Vendiste ${porId.get(id).n} por ${plata(res)}.`, true);
  },
  async venderRep() { const { res } = await jugar('venderRep'); suave = deshacer = true; avisar(`Vendiste ${res.n} repetidas por ${plata(res.v)}.`, true); },
  async deshacer() { if (!deshacer) return; await jugar('deshacer'); suave = true; avisar('Venta deshecha.'); },
  async subir({ id }) {
    await jugar('subir', { id }); const p = porId.get(id); carteles = {}; abrirFicha(id, false);
    const el = ficha.querySelector('.carta');
    if (!quieto.matches) { el.insertAdjacentHTML('beforeend', `<span class="reverso" aria-hidden="true">${reverso()}</span>`); el.classList.add('sale'); setTimeout(() => el.isConnected && explotar(el, Math.max(2, rango(p))), [0, 350, 350, 550, 1150][rango(p)]); }
  },
  async subirTodas() { const { res: n } = await jugar('subirTodas'); F.ord = 'nuevo'; avisar(n === 1 ? 'Subiste una carta de rango.' : `Hiciste ${n} subidas de rango.`); },
  async reciclar({ id }) {
    const antes = E.juegos.ganadas; await despedir('reciclar', { id });
    const f = META_RECICLO - E.reciclo, n = porId.get(id).n;
    avisar(E.juegos.ganadas > antes ? `Reciclaste ${n} y ganaste una tirada.` : `Reciclaste ${n}. Con ${f} ${f === 1 ? 'punto' : 'puntos'} más ganás una tirada.`);
  },
  async girarRueda() {
    const { res } = await jugar('ruleta', { girar: 1 }), r = main.querySelector('.rueda g');
    if (r && !quieto.matches) await r.animate([{ transform: 'rotate(0deg)' }, { transform: `rotate(${360 * 6 - res.r * 45}deg)` }], { duration: 4600, easing: 'cubic-bezier(.12,.72,.08,1)', fill: 'forwards' }).finished;
    const [t, p] = RUEDA[res.r]; avisar(t ? premio(t, res.dado) : `¡Ganaste ${plata(p)}!`);
  },
  async responderTrivia({ r }) {
    const q = E.juegos.trivia.q, { res } = await jugar('trivia', { r }), t = E.juegos.trivia;
    vuelta = { q, r, ok: res.ok, bien: res.bien };
    if (t.fin && t.dado !== undefined) avisar(premio(t.n === 5 ? 2 : 1, t.dado));
  },
  seguirTrivia() { vuelta = null; },
  async probar({ id }) {
    F.qc = ''; await jugar('diaria', { id }); const x = E.juegos.diaria;
    if (x.gano) avisar(premio(1, x.dado, 20 * (INTENTOS + 1 - x.v.length)));
  },
  async compartirDiaria() {
    const x = E.juegos.diaria, texto = `Dekki, carta del ${+x.dia.slice(8)}/${+x.dia.slice(5, 7)}: ${x.gano ? x.v.length : 'X'}/${INTENTOS}\n${x.v.map(v => v.ok ? '🟩' : v.s ? '🟨' : v.c ? '🟪' : '⬛').join('')}\n${location.origin}`;
    if (navigator.share && sinMouse.matches) return void await navigator.share({ text: texto }).catch(() => {});
    await navigator.clipboard.writeText(texto); avisar('Resultado copiado, listo para pegar.');
  },
  async desear({ id }) { await jugar('desear', { id }); suave = true; if (ficha.open) abrirFicha(id); },
  album({ k }) { album = k; mostrar = 60; scrollTo(0, 0); },
  volver() { album = null; mostrar = 60; },
  mas() { mostrar += 60; },
  async premio({ k }) { await jugar('premio', { k }); const a = albumes.get(k); avisar(`Completaste ${a.n}: ${plata(a.premio)}.`); },
  async comprar({ k }) { await jugar('comprar', { k }); avisar(k === 'una' ? 'Sumaste una tirada.' : 'Sumaste 10 tiradas.'); },
  async abrirSobre({ k }) {
    const s = sobrePorK.get(k); if (!s || abriendo) return;
    const { res } = await jugar('sobre', { k });
    lote = res; loteDe = s; ultima = null;
    await romper(s); tab = 'tirar'; anim = true; scrollTo(0, 0);
  },
  async responder({ id }) { if (!quiz || quiz.r) return; const { res } = await jugar('responder', { id }); quiz.p = porId.get(res); quiz.r = id; },
  async otra() { quiz = null; await cargarTab(); },
  async jugarA({ k }) { juego = k; vuelta = null; scrollTo(0, 0); pintar(); await cargarTab(); suave = true; },
  volverJuegos() { juego = vuelta = null; if (quiz?.r) quiz = null; scrollTo(0, 0); },
  async cobrarReto({ k }) { const antes = E.juegos.ganadas, { res } = await jugar('reto', { k }); avisar(premio(1, E.juegos.ganadas - antes, res ? PREMIO_RETOS : 0)); },
  async elegirMayor({ id }) {
    const antes = E.juegos.ganadas; vuelta = (await jugar('mayor', { id })).res; const { n } = E.juegos.mayor;
    if (vuelta.bien && (n === 5 || n === TOPE_MAYOR)) avisar(premio(1, E.juegos.ganadas - antes));
  },
  seguirMayor() { vuelta = null; },
  async voltear({ i }) {
    const antes = E.juegos.ganadas, { res } = await jugar('memo', { i: +i });
    if (res.par === false) { // se ven un momento y se tapan
      vuelta = { [res.i]: res.id, [res.j]: res.jd }; pintar();
      await new Promise(f => setTimeout(f, 1000)); vuelta = null;
    } else if (E.juegos.memo.gano) avisar(premio(1, E.juegos.ganadas - antes, PREMIO_MEMO));
  },
  async elegirJugador({ n }) { const { res } = await jugar('mirar', { nombre: n }); T.con = res; T.doy = []; T.quiero = []; F.qd = F.qq = ''; },
  otroJugador() { T.con = null; T.doy = []; T.quiero = []; return cargarTab(); },
  async salir() { if (avisosPuestos) await sacarAvisos().catch(console.error); salir(); return false; },
  cambiarModo() { alta = !alta; },
  olvide() { olvido = !olvido; alta = false; scrollTo(0, 0); },
  async pedirCodigo() { mostrarCodigo((await recuperar('codigo')).codigo); return false; },
  async copiarCodigo() {
    const o = cartel.querySelector('output'), b = cartel.querySelector('[data-do=copiarCodigo]');
    try { await navigator.clipboard.writeText(o.textContent); b.textContent = '¡Copiado!'; }
    catch { getSelection().selectAllChildren(o); b.textContent = 'Mantené apretado el código para copiarlo'; }
    return false;
  },
  cerrarCodigo() { cartel.close(); return false; },
  reintentar() { empezar(); return false; },
  sumarDoy({ id, h }) { const x = [id, h ? 1 : 0]; if (T.doy.length < MAX_TRADEO && alcanza([...T.doy, x])) T.doy.push(x); else avisar(`Hasta ${MAX_TRADEO} cartas por lado.`); },
  sumarQuiero({ id, h }) { const x = [id, h ? 1 : 0]; if (T.quiero.length < MAX_TRADEO && alcanza([...T.quiero, x], T.con.cartas)) T.quiero.push(x); else avisar(`Hasta ${MAX_TRADEO} cartas por lado.`); },
  sacarDoy({ i }) { T.doy.splice(i, 1); },
  sacarQuiero({ i }) { T.quiero.splice(i, 1); },
  async ofrecer() {
    const { nombre } = T.con;
    try { await jugar('ofrecer', { para: nombre, doy: T.doy, quiero: T.quiero }); }
    catch (e) { if (!e.red) await hacer.elegirJugador({ n: nombre }).catch(() => {}); throw e; }
    T.con = null; T.doy = []; T.quiero = []; T.lista = null; scrollTo(0, 0); avisar(`Oferta enviada a ${nombre}.`); await cargarTab();
  },
  async cancelar({ id }) { await jugar('cancelar', { id }); avisar('Oferta cancelada: tus cartas volvieron.'); },
  async aceptar({ id }) {
    const { res } = await jugar('aceptar', { id });
    T.con = null; T.doy = []; T.quiero = []; lote = res; loteDe = null; ultima = null; tab = 'tirar'; anim = true; scrollTo(0, 0); avisar('¡Tradeo cerrado! Estas son tus cartas.');
  },
  async rechazar({ id }) { await jugar('rechazar', { id }); avisar('Oferta rechazada.'); },
};

// Lo que una seccion necesita pedir antes de mostrarse
async function cargarTab() {
  if (tab === 'tradeo' && !T.con) T.lista = (await jugar('jugadores', { q: F.qj.trim() })).res;
  if (tab === 'adivina' && ['mayor', 'memo', 'trivia', 'diaria'].includes(juego) && !E.juegos[juego]) await jugar(juego);
  if (tab === 'adivina' && juego === 'quien' && !quiz && E.quiz < QUIZ_POR_DIA) {
    const { res } = await jugar('pregunta');
    quiz = { p: porId.get(res.id), ops: res.ops.map(id => porId.get(id)).sort((a, b) => a.n.localeCompare(b.n)), r: null };
  }
}
const fallo = e => { console.error(e); avisar(e.message); };
// Microanimaciones: solo cuando algo cambia, para que no se repitan en cada pintada
let vistaVista = '', filtroVisto = '', tiradasVistas = null, saldoVisto = null, filtrosVistos = false, turnoSaldo = 0;
function aparecer(els, alto = 16, paso = 40) {
  [...els].slice(0, 12).forEach((el, i) => el.animate([{ opacity: 0, transform: `translateY(${alto}px)` }, {}], { duration: 420, delay: Math.min(i, 8) * paso, easing: 'cubic-bezier(.2,.9,.3,1)', fill: 'backwards' }));
}
function animarVista() {
  const clave = claveVista(), n = E.gratis + E.extra, L = '.grilla,.sobres,.lista,.jueguitos';
  if (!quieto.matches) {
    const lista = main.querySelectorAll('.grilla>:not(.sale),.sobres>*,.lista>*,.jueguitos>*');
    if (clave !== vistaVista) {
      aparecer([...main.children].filter(x => !x.matches(L)));
      aparecer(lista, 26, 45);
      main.querySelectorAll('.progreso i,.medidor i').forEach(x => x.animate([{ transform: 'scaleX(0)', transformOrigin: 'left' }, { transform: 'scaleX(1)', transformOrigin: 'left' }], { duration: 800, delay: 180, easing: 'cubic-bezier(.2,.9,.3,1)', fill: 'backwards' }));
    } else if (filtro !== filtroVisto) aparecer(lista, 26, 45);
    if (conFiltros && !filtrosVistos) aparecer(main.querySelectorAll('.filtros .tira'), -12, 60);
    if (tiradasVistas !== null && n !== tiradasVistas) main.querySelector('.cuenta')?.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.28)' }, { transform: 'scale(1)' }], { duration: 380, easing: 'ease-out' });
  }
  vistaVista = clave; filtroVisto = filtro; tiradasVistas = n; filtrosVistos = conFiltros;
}
function mostrarSaldo(x) { // la plata sube o baja contando
  const el = $('#saldo'), de = el.textContent ? saldoVisto : null, turno = ++turnoSaldo;
  saldoVisto = x;
  if (de === null || de === x || quieto.matches) { el.removeAttribute('aria-busy'); el.textContent = plata(x); return; }
  el.setAttribute('aria-busy', 'true');
  el.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.14)' }, { transform: 'scale(1)' }], { duration: 420, easing: 'ease-out' });
  const t0 = performance.now();
  requestAnimationFrame(function paso(t) {
    if (turno !== turnoSaldo) return;
    const k = Math.min(1, Math.max(0, (t - t0) / 600));
    el.textContent = plata(de + (x - de) * (1 - (1 - k) ** 3));
    if (k < 1) requestAnimationFrame(paso); else el.removeAttribute('aria-busy');
  });
}
function abrirMenu(si) { $('header').classList.toggle('abierto', si); $('#menu').setAttribute('aria-expanded', si); $('#menu path').setAttribute('d', si ? 'M6 6l14 14M20 6L6 20' : 'M3 7h20M3 13h20M3 19h20'); }
document.addEventListener('keydown', e => { if (e.key === 'Escape') abrirMenu(false); });
let ocupado = false;
async function hacerlo(f) {
  if (ocupado) return;
  ocupado = true; document.body.classList.add('ocupado');
  try { if (await f() !== false) pintar(); } catch (e) { fallo(e); pintar(); }
  finally { ocupado = false; document.body.classList.remove('ocupado'); }
}
async function empezar() {
  sinRed = false; pintar(); if (!sesion) return;
  try { await jugar('estado'); } catch (e) { sinRed = !!sesion; fallo(e); }
  pintar(); ofrecerCodigo(); if (E.nombre) verAvisos();
}
// Cada tanto pregunta si llegaron ofertas o respuestas; en Tradeo, mas seguido
let ultimoPulso = 0;
async function pulso(accion = 'pulso') {
  const reloj = $('#vuelve'); if (reloj && E.vuelve && reloj.textContent !== cuantoFalta()) reloj.textContent = cuantoFalta();
  const toca = E.vuelve && Date.now() > E.vuelve + 1000; // ya se renovaron las tiradas
  if (document.hidden || !E.nombre || ocupado || Date.now() - ultimoPulso < (toca || tab === 'tradeo' ? 4000 : 20000)) return;
  ultimoPulso = Date.now();
  const antes = JSON.stringify(tradeos.map(o => o.id));
  try {
    const o = await jugar(accion), llego = tradeos.find(x => !x.mio && !antes.includes(x.id));
    if (llego && !o.novedad) avisar(`${llego.con} te mandó una oferta de tradeo.`);
    if (!ocupado && !lote && (o.todo || o.novedad || antes !== JSON.stringify(tradeos.map(x => x.id)))) pintar();
  } catch (e) { console.error(e); if (!sesion) fallo(e); }
}
setInterval(pulso, 1000);

document.addEventListener('click', e => {
  if (ficha.open && ficha.contains(e.target)) {
    if (!e.target.closest('.hoja,.bajo')) return void cerrarFicha();
    if (!e.target.closest('button')) return darVuelta();
  }
  const abierto = $('header').classList.contains('abierto');
  if (e.target.closest('#menu')) return abrirMenu(!abierto);
  if (abierto) { abrirMenu(false); if (!e.target.closest('header [data-tab],#instalar')) return; }
  const b = e.target.closest('[data-do],[data-tab]'); if (!b || b.disabled) return;
  if (b.closest('.tres')) { // sin mouse, el primer toque muestra que hace y el segundo lo hace
    const clave = b.dataset.id + b.dataset.dibujo;
    if (sinMouse.matches && estirado !== clave) { estirado = clave; b.parentElement.querySelectorAll('button').forEach(x => x.classList.toggle('estirado', x === b)); return; }
    if (b.getAttribute('aria-disabled')) return;
  }
  if (b.dataset.tab) {
    if (ocupado) return;
    if (b.closest('h1')) ultima = null; // el logo lleva al inicio, con el mazo listo
    tab = b.dataset.tab; album = juego = vuelta = null; conFiltros = false; if (quiz?.r) quiz = null; lote = loteDe = null; mostrar = 60; pintar(); scrollTo(0, 0);
    return void cargarTab().then(() => tab === b.dataset.tab && ['tradeo', 'adivina'].includes(tab) && (suave = true, pintar()), fallo);
  }
  if (b.dataset.do === 'ver') tocada = b;
  hacerlo(() => hacer[b.dataset.do](b.dataset));
});
let espera;
main.addEventListener('input', e => {
  const k = e.target.id; if (!(k in F) || e.target.type !== 'search') return;
  F[k] = e.target.value; mostrar = 60;
  if (k === 'qj') { clearTimeout(espera); espera = setTimeout(() => cargarTab().then(pintar, fallo), 300); } else { suave = true; pintar(); }
});
main.addEventListener('change', e => { const t = e.target; if (t.tagName === 'SELECT') { F[t.id] = t.value; mostrar = 60; pintar(); } });
main.addEventListener('submit', e => {
  e.preventDefault(); const d = Object.fromEntries(new FormData(e.target));
  if (ocupado) return;
  if (e.target.id === 'canje') return void hacerlo(async () => { await jugar('canjear', { codigo: d.codigo }); avisar('¡Código canjeado!'); });
  ocupado = true; document.body.classList.add('ocupado');
  (async () => {
    let codigo;
    if (olvido) ({ codigo } = await pedir('/functions/v1/recuperar', { accion: 'cambiar', ...d }));
    else if (alta) await pedir('/functions/v1/registro', d);
    const nueva = alta; alta = olvido = false;
    try { await entrar(d.nombre, d.clave); }
    catch (e) { pintar(); if (codigo) mostrarCodigo(codigo); throw e; }
    if (nueva) codigo = (await recuperar('codigo').catch(console.error))?.codigo;
    if (codigo) mostrarCodigo(codigo);
    await empezar();
  })()
    .catch(fallo).finally(() => { ocupado = false; document.body.classList.remove('ocupado'); });
});
// Si una imagen no carga queda la inicial del personaje
document.addEventListener('error', e => { if (e.target.tagName === 'IMG') e.target.style.visibility = 'hidden'; }, true);
// Al volver a la pagina se trae todo de nuevo: pudiste jugar en otro lado
document.addEventListener('visibilitychange', () => { if (!document.hidden) { ultimoPulso = 0; pulso('estado'); } });
addEventListener('storage', e => { if (e.key === CLAVE && !leerSesion() !== !sesion) location.reload(); });


// ---------- Actualizacion automatica: armar.mjs pone la version en cada publicacion ----------
let hayNueva = '';
// Nunca en medio de algo: una jugada, un sobre, un juego, un trato a medio armar o alguien escribiendo
const libre = () => !ocupado && !abriendo && !lote && !juego && !ficha.open && !cartel.open && !T.con && !$('header').classList.contains('abierto')
  && !['INPUT', 'SELECT'].includes(document.activeElement?.tagName) && ![...main.querySelectorAll('input')].some(x => x.value);
async function buscarVersion() {
  if (VERSION.startsWith('__') || document.hidden) return;
  try { if (!hayNueva) { const { v } = await (await fetch('version.json', { cache: 'no-store' })).json(); if (v && v !== VERSION) hayNueva = v; } } catch { return; }
  if (!hayNueva || !libre()) return;
  try {
    if (sessionStorage.getItem('figus-version') === hayNueva) return; // ya se intento con esta: no recargar en circulos
    sessionStorage.setItem('figus-version', hayNueva); sessionStorage.setItem('figus-seccion', tab);
  } catch { return; }
  location.reload();
}
setInterval(buscarVersion, 30000);
document.addEventListener('visibilitychange', buscarVersion);
addEventListener('pageshow', e => { if (e.persisted) buscarVersion(); });

const ir = new URLSearchParams(location.search).get('ir'); // se abrio desde un aviso o un acceso directo
if (ir) { history.replaceState(null, '', location.pathname); if (sesion && $(`nav [data-tab="${CSS.escape(ir)}"]`)) tab = ir; }
verInstalar();
empezar().then(() => ir && E.nombre && ['tradeo', 'adivina'].includes(tab) && cargarTab().then(() => { suave = true; pintar(); }, fallo));
}

// ---------- Fondo ----------
// Trama de rombos que se desliza muy lento; en cada cruce un rombo o una estrella aparece y se va a su propio ritmo
(() => {
  const el = document.createElement('canvas'), g = el.getContext('2d'), calma = matchMedia('(prefers-reduced-motion:reduce)'); if (!g) return;
  el.id = 'trama'; el.setAttribute('aria-hidden', 'true'); document.body.prepend(el);
  const azar = (a, b, c) => { let h = Math.imul(a, 374761393) ^ Math.imul(b, 668265263) ^ Math.imul(c, 1274126177); h = Math.imul(h ^ h >>> 13, 1103515245); return ((h ^ h >>> 16) >>> 0) / 4294967296; };
  const rombo = r => new Path2D(`M0 ${-r}L${r} 0 0 ${r} ${-r} 0Z`);
  const estrella4 = r => new Path2D('M' + Array.from({ length: 8 }, (_, i) => { const d = i % 2 ? r * .3 : r, a = i * Math.PI / 4; return `${(d * Math.sin(a)).toFixed(2)} ${(-d * Math.cos(a)).toFixed(2)}`; }).join('L') + 'Z');
  let W = 0, H = 0, S = 120, linea, lleno, estrella, ultimo = 0;
  function medidas() {
    const d = Math.min(devicePixelRatio || 1, 1.5); W = el.clientWidth; H = el.clientHeight; S = W < 700 ? 92 : 120;
    el.width = Math.round(W * d); el.height = Math.round(H * d); g.setTransform(d, 0, 0, d, 0, 0);
    linea = rombo(S * .485); lleno = rombo(S * .27); estrella = estrella4(S * .155); dibujar(performance.now());
  }
  function dibujar(t) {
    t /= 1000; g.clearRect(0, 0, W, H); g.lineWidth = 1.4;
    const corre = t * 3.2, x0 = Math.floor(-corre / S) - 1, x1 = Math.ceil((W - corre) / S) + 1, y1 = Math.ceil((H - corre) / S) + 1;
    for (let j = x0; j <= y1; j++) {
      const y = j * S + corre + S / 2, baja = 1 - .72 * Math.min(1, Math.max(0, y / H)); // se apaga hacia abajo
      for (let i = x0; i <= x1; i++) {
        const x = i * S + corre + S / 2, base = g.getTransform(); g.translate(x, y);
        g.strokeStyle = '#d9d0ff'; g.globalAlpha = .045 * baja; g.stroke(linea);
        for (const k of [0, 1]) { // 0: rombo, 1: estrella
          const dura = 7 + 7 * azar(i, j, 11 + k), u = t / dura + azar(i, j, 21 + k), vuelta = Math.floor(u), p = u - vuelta;
          if (azar(i * 31 + vuelta, j, 31 + k) > (k ? .42 : .32)) continue; // esta vuelta descansa
          const luz = Math.sin(Math.PI * p) ** 2;
          g.fillStyle = k && azar(i, j * 17 + vuelta, 41) < .28 ? '#ffd98a' : '#d9d0ff';
          g.globalAlpha = luz * baja * (k ? .26 : .075);
          if (k) { const e = .7 + .3 * luz; g.scale(e, e); }
          g.fill(k ? estrella : lleno);
        }
        g.setTransform(base);
      }
    }
    g.globalAlpha = 1;
  }
  (function paso(t) {
    if (linea && !calma.matches && t - ultimo > 30) { ultimo = t; dibujar(t); }
    requestAnimationFrame(paso);
  })(0);
  new ResizeObserver(medidas).observe(el);
})();
