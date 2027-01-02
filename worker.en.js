/* Fil de fons: llegeix i desa rutes, les prepara per al mapa, detecta cims i calcula suggeriments.
   Així la pantalla no es bloqueja mai. */
importScripts('vendor/fflate.min.js', 'parse.en.js', 'trossos.js');
'use strict';

/* ---------- emmagatzematge (la mateixa base de dades que la pantalla) ---------- */
let dbp;
const openDB = () => dbp || (dbp = new Promise((res, rej) => {
  const r = indexedDB.open('rutes-i-cims', 1);
  r.onupgradeneeded = () => { const d = r.result; d.createObjectStore('tracks', {keyPath: 'id'}); d.createObjectStore('kv'); };
  r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error);
}));
const tx = async (store, mode, fn) => { const d = await openDB(); return new Promise((res, rej) => { const t = d.transaction(store, mode); const q = fn(t.objectStore(store)); t.oncomplete = () => res(q && 'result' in q ? q.result : undefined); t.onerror = () => rej(t.error); t.onabort = () => rej(t.error); }); };
const dbGet = id => tx('tracks', 'readonly', s => s.get(id));
const dbAll = () => tx('tracks', 'readonly', s => s.getAll());
const dbPut = docs => tx('tracks', 'readwrite', s => { for (const d of docs) s.put(d); });
const dbDel = id => tx('tracks', 'readwrite', s => s.delete(id));
const kvGet = k => tx('kv', 'readonly', s => s.get(k));
const kvSet = (k, v) => tx('kv', 'readwrite', s => s.put(v, k));

/* ---------- estat ---------- */
const P = {ids: [], name: [], k: [], ele: null, lat: null, lon: null, sub: [], idx: new Map(), noauto: new Set(), forma: {}};   // tots els cims i colls
let inList = new Map(), groupMode = new Map(), custom = [], marks = {};
const T = new Map();          // id -> ruta descodificada
let TA = [];                  // índex -> ruta (per a la graella)
let grid = null;              // graella de segments
let auto = new Map();         // id del punt -> {b: bits (1 bici, 2 peu), date, tid}
let near = null, ready = null, initDone;
const initP = new Promise(r => initDone = r);   // els missatges que arriben abans de l'init esperen que les dades estiguin carregades
const META = ['id', 'name', 'date', 'time', 'mode', 'modeSet', 'src', 'lowres', 'dist', 'gain', 'maxEle', 'strava', 'kind', 'mt', 'et', 'app', 'unides', 'corr'];
const BIT = {bici: 1, peu: 2, esqui: 4};
const meta = d => { const o = {}; for (const k of META) if (d[k] !== undefined) o[k] = d[k]; return o; };

/* ---------- utilitats ---------- */
const mx = lon => (lon + 180) / 360;
const my = lat => { const s = Math.sin(lat * Math.PI / 180); return .5 - Math.log((1 + s) / (1 - s)) / (4 * Math.PI); };
function dec3(s) {
  const n = s.length; let cap = Math.max(16, n >> 2), lat = new Float64Array(cap), lon = new Float64Array(cap), ele = new Float32Array(cap);
  let i = 0, c = 0, a = 0, b = 0, e = 0;
  while (i < n) {
    if (c === cap) { cap *= 2; const L1 = new Float64Array(cap), L2 = new Float64Array(cap), L3 = new Float32Array(cap); L1.set(lat); L2.set(lon); L3.set(ele); lat = L1; lon = L2; ele = L3; }
    for (let k = 0; k < 3; k++) {
      let r = 0, sh = 0, ch;
      do { ch = s.charCodeAt(i++) - 63; r |= (ch & 31) << sh; sh += 5; } while (ch >= 32 && i < n);
      const v = (r & 1) ? ~(r >> 1) : (r >> 1);
      if (k === 0) a += v; else if (k === 1) b += v; else e += v;
    }
    lat[c] = a / 1e5; lon[c] = b / 1e5; ele[c] = e; c++;
  }
  return {lat: lat.slice(0, c), lon: lon.slice(0, c), ele: ele.slice(0, c)};
}
function prepare(d) {
  const {lat, lon, ele} = dec3(d.poly), n = lat.length, xs = new Float64Array(n), ys = new Float64Array(n);
  let x0 = 1, y0 = 1, x1 = 0, y1 = 0;
  for (let i = 0; i < n; i++) { const x = mx(lon[i]), y = my(lat[i]); xs[i] = x; ys[i] = y; if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
  T.set(d.id, {id: d.id, poly: d.poly, lat, lon, ele, xs, ys, bb: [x0, y0, x1, y1], hasEle: !!d.ele, mode: d.mode, date: d.date || '', year: (d.date || '').slice(0, 4), lowres: !!d.lowres, time: d.time, dist: d.dist, unides: d.unides, tt: d.tt, strava: d.strava});
  return {id: d.id, bb: [x0, y0, x1, y1]};
}
const post = (ev, data, tr) => self.postMessage({ev, ...data}, tr || []);

/* ---------- punts ---------- */
// les dades es comencen a baixar tan bon punt arrenca el fil, sense esperar la pantalla
const PRE = Promise.all([fetch('data/cims-v2.json').then(r => r.json()), fetch('data/llistes.json').then(r => r.json()), fetch('data/refugis.json').then(r => r.json()).catch(() => null), fetch('data/refugis-mes.json').then(r => r.json()).catch(() => null), fetch('data/formes.json').then(r => r.json()).catch(() => ({})), fetch('data/alies.json').then(r => r.json()).catch(() => ({})), fetch('data/ports.json').then(r => r.json()).catch(() => [])]);
PRE.catch(() => {});
async function loadPoints() {
  if (P.ids.length) return;
  const [C, L, RI, RM, FO, AL, PT] = await PRE; P.forma = FO || {}; P.al = AL || {};   // al: els altres noms de cada punt (castellà, francès, occità…)
  const SUBS = {r: 'road', p: 'path', t: 'track'}, names = C.nm.split('\n'), n0 = C.id.length;
  const lp = new Map(); for (const r of L.punts) lp.set(String(r[0]), r);
  if (RI) for (const r of RI.r) if (!r.id && !r.s) lp.set('ri' + r.ri, ['ri' + r.ri, r.n, 'r', r.e, r.la, r.lo, r.t]);   // les cabanes també compten com a fetes
  if (RM) { const TI = {g: 'guardat', l: 'lliure', t: 'gite'}; for (const r of RM.o) lp.set(r[0], [r[0], r[1] || 'Shelter', 'r', r[3], r[4], r[5], TI[r[2]]]); for (const r of RM.r) if (!r.s) lp.set('ri' + r.ri, ['ri' + r.ri, r.n, 'r', r.e, r.la, r.lo, r.t]); }
  const cap = n0 + lp.size + PT.length, ele = new Float32Array(cap), lat = new Float64Array(cap), lon = new Float64Array(cap);
  let a = 0, b = 0, i = 0;
  for (let q = 0; q < n0; q++) {
    a += C.lat[q]; b += C.lon[q];
    const id = String(C.id[q]); if (lp.has(id)) continue;
    P.ids.push(id); P.name.push(names[q]); P.k.push(C.k[q]); ele[i] = C.ele[q]; lat[i] = a / 1e5; lon[i] = b / 1e5; P.sub.push(SUBS[C.sub[q]] || ''); P.idx.set(id, i); i++;
  }
  for (const [id, r] of lp) { P.ids.push(id); P.name.push(r[1]); P.k.push(r[2]); ele[i] = r[3] || 0; lat[i] = r[4]; lon[i] = r[5]; P.sub.push(r[6] || ''); P.idx.set(id, i); i++; }
  // ports de bici: els que no hi eren s'hi afegeixen, i els que hi eren consten com a asfaltats
  for (const q of PT) { const id = q[0], k = P.idx.get(id); if (q[7]) P.al[id] = [P.al[id], ...q[7], k != null && P.name[k] !== q[1] ? q[1] : ''].filter(Boolean).join('|'); if (k != null) { if (P.k[k] === 'c') P.sub[k] = 'road'; continue; } P.ids.push(id); P.name.push(q[1]); P.k.push('c'); ele[i] = q[2]; lat[i] = q[3]; lon[i] = q[4]; P.sub.push(q[5] & 1 ? 'road' : 'final'); P.idx.set(id, i); i++; }
  const n = i; P.ele = ele.subarray(0, n); P.lat = lat.subarray(0, n); P.lon = lon.subarray(0, n);
  P.noauto = new Set(L.noauto || []);   // colls que no sabem segur on són: només es marquen a mà
  for (const g of [...L.reptes, ...L.travesses]) { groupMode.set(g.id, g.mode); for (const it of g.items) { const id = String(it.id); if (!inList.has(id)) inList.set(id, []); inList.get(id).push(g.id); } }
  // graella per buscar punts per zona
  P.cells = new Map();
  for (let i = 0; i < n; i++) { const k = cellKey(P.lat[i], P.lon[i], .05); let a = P.cells.get(k); if (!a) P.cells.set(k, a = []); a.push(i); }
  const X = await kvGet('xpts').catch(() => null);
  if (X && X.pts && X.pts.length) addRows(X.pts.filter(r => !P.idx.has(r[0]) && !(String(r[0]).startsWith('on') && P.idx.has(r[0].slice(2))) && !(r[2] === 'r' && cobert(r[4], r[5]))));
}
/* ---------- cims, colls i refugis d'OpenStreetMap fora del Pirineu (Alps, etc.) ---------- */
function addRows(rows) {
  if (!rows.length) return;
  const n0 = P.ids.length, n = n0 + rows.length, ele = new Float32Array(n), lat = new Float64Array(n), lon = new Float64Array(n);
  ele.set(P.ele); lat.set(P.lat); lon.set(P.lon);
  rows.forEach((r, q) => {
    const i = n0 + q; P.ids.push(r[0]); P.name.push(r[1]); P.k.push(r[2]); P.sub.push(r[6] || ''); ele[i] = r[3] || 0; lat[i] = r[4]; lon[i] = r[5]; P.idx.set(r[0], i);
    const k = cellKey(lat[i], lon[i], .05); let a = P.cells.get(k); if (!a) P.cells.set(k, a = []); a.push(i);
  });
  P.ele = ele; P.lat = lat; P.lon = lon; P.rv = null;
}
const OVP = ['https://overpass-api.de/api/interpreter', 'https://overpass.private.coffee/api/interpreter', 'https://maps.mail.ru/osm/tools/overpass/api/interpreter', 'https://overpass.kumi.systems/api/interpreter'];
async function overpassJ(q) {
  let last = null;
  for (const u of OVP) {
    try { const r = await fetch(u, {method: 'POST', body: 'data=' + encodeURIComponent(q), headers: {'Content-Type': 'application/x-www-form-urlencoded'}}); if (r.ok) return await r.json(); last = new Error('Overpass ' + r.status); }
    catch (e) { last = e; }
  }
  throw last || new Error('Overpass');
}
// on ja portem tots els refugis (data/refugis-mes.json): els que arriben d'OpenStreetMap en directe hi serien repetits
const cobert = (la, lo) => la > 43.22 && la < 48.35 && lo > 5.03 && lo < 16.54 || la > 40.5 && la < 43.45 && lo > (la < 42 ? -.6 : -2.2) && lo < 3.4;
const XC = 0.5;
let NZ = null, NF = null;
/* Cerca que perdona: les paraules poden anar en qualsevol ordre, compta els noms en altres llengües i ignora les diferències
   d'ortografia més habituals (Renclusa/Rencluse, Aigüestortes/Aiguestortes, Puymorens/Puimorens, Bachimaña/Batximanya) */
const FOLD = [[/ny|gn/g, 'n'], [/ll|lh/g, 'l'], [/tx|ch|ts|ix/g, 'x'], [/qu|k|c(?=[^ei]|$)/g, 'q'], [/ss|z|c/g, 's'], [/[gj](?=[ei])|j/g, 'x'], [/v|w/g, 'b'], [/y/g, 'i'], [/h/g, ''], [/ou/g, 'u'], [/(.)\1/g, '$1']];
const BUIDES = new Set('de del dels della la el els les los las des du d l l\' i y et a al aux au dera deth en na es sa'.split(' '));
const foldw = s => { for (const [a, b] of FOLD) s = s.replace(a, b); return s.length > 3 ? s.replace(/(?:[aeo]s?|s)$/, '') : s; };
const mots = s => s.split(/[^a-z0-9]+/).filter(x => x && !BUIDES.has(x));
// els noms a punt per buscar-hi. Es fa a bocins: al mòbil són més d'un segon i el fil ha de poder fer altres coses
let prep = null;
const cercaPrep = () => prep || (prep = (async () => {
  if (NZ && NZ.length === P.name.length) return; const A = [], B = [], N = P.name.length;
  for (let i = 0; i < N; i++) { const L = [P.name[i], ...(P.al[P.ids[i]] ? P.al[P.ids[i]].split('|') : [])].map(nzw); A.push(L); B.push(L.map(s => mots(s).map(foldw))); if (i % 1500 === 1499) await new Promise(r => setTimeout(r)); }
  NZ = A; NF = B;
})().finally(() => { prep = null; }));
const nzw = s => (s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
/* Pobles i ciutats: 106.000 noms de GeoNames, un per línia i del més poblat al menys. Es llegeixen la primera vegada que es busca */
let PB = null;
const poblesPrep = () => PB || (PB = (async () => {
  const t = await (await fetch('data/pobles.txt')).text(), f = nzw(t).replace(/ß/g, 'ss').replace(/ø/g, 'o').replace(/đ/g, 'd').replace(/ł/g, 'l'), S = [0]; for (let i = f.indexOf('\n'); i >= 0; i = f.indexOf('\n', i + 1)) S.push(i + 1);
  return {f, S: Int32Array.from(S), L: t.split('\n')};
})().catch(e => { PB = null; throw e; }));
// el poble més proper de cada punt; un de gros una mica més lluny passa davant d'un veïnat
let PBC = null;
async function propde(pts) {
  const {L} = await poblesPrep(); if (!PBC) { const n = L.length, A = PBC = {la: new Float32Array(n), lo: new Float32Array(n)}; for (let i = 0; i < n; i++) { const l = L[i], a = l.indexOf('|'), b = l.indexOf('|', a + 1), c = l.indexOf('|', b + 1); A.la[i] = b > 0 ? parseFloat(l.slice(b + 1, c)) : 99; A.lo[i] = b > 0 ? parseFloat(l.slice(c + 1)) : 0; } }
  const {la, lo} = PBC; return pts.map(([a, o]) => { const k = Math.cos(a * Math.PI / 180) * 111.32; let b = -1, m = 1e9; for (let i = 0; i < la.length; i++) { const y = (la[i] - a) * 110.57; if (y > 16 || y < -16) continue; const x = (lo[i] - o) * k; if (x > 16 || x < -16) continue; const d = Math.sqrt(x * x + y * y), s = d + Math.log10(i + 10) * 1.5; if (d < 16 && s < m) { m = s; b = i; } } return b < 0 ? '' : L[b].split('|')[0]; });
}
async function pobles(q) {
  const {f, S, L} = await poblesPrep(), B = new Map();
  for (let i = f.indexOf(q); i >= 0; i = f.indexOf(q, i + 1)) {
    const a = i ? f[i - 1] : '\n'; if (!'\n|; -\'('.includes(a)) continue; let lo = 0, hi = S.length - 1; while (lo < hi) { const m = (lo + hi + 1) >> 1; if (S[m] <= i) lo = m; else hi = m - 1; }
    const p1 = f.indexOf('|', S[lo]), p2 = f.indexOf('|', p1 + 1); if (i > p2) continue; const nom = i < p1, z = f[i + q.length], s = a === '\n' ? (z === '|' ? 6 : 4) : !nom && (a === '|' || a === ';') ? (z === ';' || z === '|' ? 5 : 2) : 1;
    if (s > ((B.get(lo) || [0])[0])) B.set(lo, [s, nom ? '' : L[lo].split('|')[1].split(';')[f.slice(p1 + 1, i).split(';').length - 1]]);
  }
  return [...B].sort((x, y) => y[1][0] - x[1][0] || x[0] - y[0]).slice(0, 6).map(([k, [s, al]]) => { const c = L[k].split('|'); return [c[0], al, +c[2], +c[3], c[4], +c[5] || 0, s]; });
}
let xq = Promise.resolve();
function xcell(key) {
  const run = async () => {
    const X = (await kvGet('xpts')) || {cells: {}, pts: []};
    if (X.cells[key]) return [];
    const [i, j] = key.split('_').map(Number), s = j * XC, w = i * XC, bb = `(${s},${w},${s + XC},${w + XC})`;
    const q = `[out:json][timeout:90];(node["natural"~"^(peak|volcano)$"]["name"]${bb};node["mountain_pass"="yes"]["name"]${bb};node["natural"="saddle"]["name"]${bb};nwr["tourism"~"^(alpine_hut|wilderness_hut)$"]${bb};nwr["amenity"="shelter"]["shelter_type"="basic_hut"]${bb};);out center tags qt;`;
    const J = await overpassJ(q), rows = [];
    for (const el of J.elements || []) {
      const t = el.tags || {}, la = el.lat ?? el.center?.lat, lo = el.lon ?? el.center?.lon; if (la == null) continue;
      const id = 'o' + el.type[0] + el.id; if (P.idx.has(id) || el.type === 'node' && P.idx.has(String(el.id))) continue;
      const ele = parseFloat(String(t.ele || '').replace(',', '.')) || 0, name = VT.nom(t);
      let k, sub = '';
      if (t.tourism === 'alpine_hut') { k = 'r'; sub = 'guardat'; }
      else if (t.tourism === 'wilderness_hut' || t.amenity === 'shelter') { k = 'r'; sub = 'lliure'; }
      else if (t.natural === 'peak' || t.natural === 'volcano') { if (ele && ele < 500) continue; k = 'p'; }
      else k = 'c';
      if (!name && k !== 'r' || k === 'r' && cobert(la, lo)) continue;
      const x = k === 'r' ? {w: t.winter_room || '', h: t.opening_hours || '', b: t.beds || t.capacity || '', ph: t.phone || t['contact:phone'] || '', web: t.website || t['contact:website'] || '', op: t.operator || ''} : 0;
      rows.push([id, name || (sub === 'lliure' ? 'Shelter' : 'Hut'), k, ele || null, la, lo, sub, x]);
    }
    return desaCel(X, key, rows);
  };
  const p = xq.then(run, run); xq = p.catch(() => {}); return p;
}
// els que porta un paquet de mapa: el mateix número d'OpenStreetMap, o sigui que no surten mai repetits
function xpaq(key, files) {
  const run = async () => { const X = (await kvGet('xpts')) || {cells: {}, pts: []}; if (X.cells[key]) return []; return desaCel(X, key, files.filter(r => !P.idx.has(r[0]))); };
  const p = xq.then(run, run); xq = p.catch(() => {}); return p;
}
async function desaCel(X, key, rows) {
    X.cells[key] = Date.now(); X.pts.push(...rows); await kvSet('xpts', X);
    addRows(rows);
    if (!grid) buildGrid();
    rivals(); scan(grid, rows.map(r => ptObj(P.idx.get(r[0]))), auto);
    await sendAuto();
    return rows;
}
const cellKey = (lat, lon, C) => Math.floor((lon + 180) / C) * 100003 + Math.floor((lat + 90) / C);
const row = i => [P.ids[i], P.name[i], P.k[i], P.ele[i] || null, P.lat[i], P.lon[i], P.sub[i]];
/* Cims «satèl·lit»: si a menys de 350 m hi ha un cim més alt (p. ex. l'Agulla Daviu al costat de l'Aneto),
   per donar-lo per fet cal passar-hi molt més a prop, i més a prop d'ell que del cim alt */
const DALG = 5;   // versió de l'algoritme de detecció: si canvia, es torna a detectar tot
function rivals() {
  const n = P.ids.length, G = new Map(), C = .005, key = (a, b) => a + ',' + b;
  P.rv = new Int32Array(n).fill(-1); P.rd = new Float32Array(n);
  for (let i = 0; i < n; i++) if (P.k[i] === 'p') { const k = key(Math.floor(P.lat[i] / C), Math.floor(P.lon[i] / C)); let a = G.get(k); if (!a) G.set(k, a = []); a.push(i); }
  for (let i = 0; i < n; i++) {
    if (P.k[i] !== 'p') continue;
    const ci = Math.floor(P.lat[i] / C), cj = Math.floor(P.lon[i] / C), kx = 111320 * Math.cos(P.lat[i] * Math.PI / 180);
    let best = -1, bd = 350;
    for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) for (const j of G.get(key(ci + a, cj + b)) || []) {
      if (j === i || P.ele[j] < P.ele[i] || (P.ele[j] === P.ele[i] && j > i)) continue;
      const d = Math.hypot((P.lat[j] - P.lat[i]) * 110540, (P.lon[j] - P.lon[i]) * kx); if (d < bd) { bd = d; best = j; }
    }
    P.rv[i] = best; P.rd[i] = bd;
  }
}
/* Forma del cim (cims de les llistes): fins on arriba, en 16 direccions, el terreny a menys de 12 m per sota del punt més alt.
   Tret dels models oficials de l'IGN (5 m). Així, passar pel costat d'un turó petit no compta com a pujar-hi, i en un cim pla compta
   encara que el punt marcat quedi lluny (fins a 80 m si el terreny és a menys de 6 m del més alt).
   Els 16 valors següents (o = 16) són la zona dubtosa, fins a 20 m per sota: allà l'app ho pregunta. */
const dinsForma = (f, x, y, o) => { const k = (Math.round(Math.atan2(y, x) / Math.PI * 8) + 16) % 16 + o, r = (f.charCodeAt(k) - 48) * 2; return x * x + y * y <= r * r; };
function ptObj(i) { const o = {id: P.ids[i], f: P.forma[P.ids[i]], k: P.k[i], ele: P.ele[i], lat: P.lat[i], lon: P.lon[i], road: P.k[i] === 'c' && (P.sub[i] === 'road' || P.sub[i] === 'final')}, r = P.rv[i]; if (r >= 0) { o.rlat = P.lat[r]; o.rlon = P.lon[r]; o.rd = P.rd[i]; } return o; }
function allPoints() {   // punts de la base + propis
  const out = [];
  if (!P.rv || P.rv.length !== P.ids.length) rivals();
  for (let i = 0; i < P.ids.length; i++) if (!P.noauto.has(P.ids[i])) out.push(ptObj(i));
  for (const c of custom) out.push({id: c.id, k: c.k, ele: c.ele || 0, lat: c.lat, lon: c.lon});
  return out;
}

/* ---------- detecció ---------- */
const CELL = 0.005, gk = (i, j) => i * 100003 + j;
function addToGrid(g, t, ti) {
  const {lat, lon} = t, n = lat.length;
  for (let k = 0; k < n - 1; k++) {
    const i0 = Math.floor((Math.min(lon[k], lon[k + 1]) + 180) / CELL), i1 = Math.floor((Math.max(lon[k], lon[k + 1]) + 180) / CELL);
    const j0 = Math.floor((Math.min(lat[k], lat[k + 1]) + 90) / CELL), j1 = Math.floor((Math.max(lat[k], lat[k + 1]) + 90) / CELL);
    if ((i1 - i0 + 1) * (j1 - j0 + 1) > 400) continue;
    for (let i = i0; i <= i1; i++) for (let j = j0; j <= j1; j++) { const kk = gk(i, j); let a = g.get(kk); if (!a) g.set(kk, a = []); a.push(ti * 32768 + k); }
  }
}
function buildGrid() {
  grid = new Map(); TA = [];
  for (const t of T.values()) if (!t.lowres && t.mode !== 'pistes' && t.mode !== 'nedar') { TA.push(t); addToGrid(grid, t, TA.length - 1); }
}
/* Distàncies triades amb 378 sortides reals i el terreny oficial de l'IGN (des. 2026). L'altitud del rellotge no es fa servir
   per descartar: en 70 de les 378 fallava de més de 40 m (fins a 334). Només es mira als trams llargs sense punts, per no
   comptar els colls i cims que es passen per sota en un túnel. */
const RAD = {p: 40, c: 50, r: 100}, LLARG = 200;
function scan(g, points, into) {
  if (!g.size) return;
  for (const p of points) {
    const ci = Math.floor((p.lon + 180) / CELL), cj = Math.floor((p.lat + 90) / CELL);
    const ax_ = p.id.startsWith('ax'), kx = 111320 * Math.cos(p.lat * Math.PI / 180), ky = 110540;
    let R = ax_ ? 300 : RAD[p.k] || 50;
    const listed = !ax_ && (p.k === 'p' || p.k === 'c') && inList.has(p.id);
    const rx = p.rd ? (p.rlon - p.lon) * kx : 0, ry = p.rd ? (p.rlat - p.lat) * ky : 0;
    if (p.rd) R = Math.max(25, Math.min(R, p.rd * .35));
    const Rm = Math.max(R, p.f && !p.rd ? 80 : 0, listed ? (p.k === 'p' ? 100 : 80) : 0);
    let seen = null;
    for (let i = ci - 1; i <= ci + 1; i++) for (let j = cj - 1; j <= cj + 1; j++) {
      const a = g.get(gk(i, j)); if (!a) continue;
      for (const code of a) {
        if (seen && seen.has(code)) continue; (seen || (seen = new Set())).add(code);
        const t = TA[Math.floor(code / 32768)], k = code % 32768;
        if (!t) continue;
        const ax = (t.lon[k] - p.lon) * kx, ay = (t.lat[k] - p.lat) * ky, bx = (t.lon[k + 1] - p.lon) * kx, by = (t.lat[k + 1] - p.lat) * ky;
        const dx = bx - ax, dy = by - ay, L = dx * dx + dy * dy || 1e-9, u = Math.max(0, Math.min(1, -(ax * dx + ay * dy) / L));
        const ex = ax + u * dx, ey = ay + u * dy;
        const d2 = ex * ex + ey * ey; if (d2 > Rm * Rm) continue;
        if (p.rd && (ex - rx) ** 2 + (ey - ry) ** 2 < ex * ex + ey * ey) continue;   // el punt del traç és més a prop del cim alt
        if (L > LLARG * LLARG && t.hasEle && p.ele && p.k !== 'r' && !ax_) { const e = t.ele[k] + u * (t.ele[k + 1] - t.ele[k]); if (e < p.ele - 150) continue; }
        if (p.f ? !dinsForma(p.f, ex, ey, 0) || (p.rd && d2 > R * R) : d2 > R * R) {
          // massa lluny per donar-lo per fet, però podria ser: si és d'una llista, es pregunta
          // (els ports de carretera, només si hi anaves amb bici)
          if (listed && !(p.road && t.mode !== 'bici') && (p.k === 'c' || (p.f ? dinsForma(p.f, ex, ey, 16) : d2 <= 1600))) { const q = dubte.get(p.id); if (!q || d2 < q.d2) dubte.set(p.id, {d2, m: t.mode, date: t.date, tid: t.id}); }
          continue;
        }
        let h = into.get(p.id);
        if (!h) into.set(p.id, h = {b: 0, date: t.date, tid: t.id});
        h.b |= BIT[t.mode] || 2;
        if (t.date && (!h.date || t.date < h.date)) { h.date = t.date; h.tid = t.id; }
      }
    }
  }
}
let dubte = new Map();
function detectFull() { buildGrid(); auto = new Map(); dubte = new Map(); scan(grid, allPoints(), auto); }
function detectNew(newTracks) {
  if (!grid) return detectFull();
  const g = new Map(), base = TA.length;
  newTracks = newTracks.filter(t => t.mode !== 'pistes' && t.mode !== 'nedar');
  newTracks.forEach((t, i) => { TA.push(t); addToGrid(g, t, base + i); addToGrid(grid, t, base + i); });
  scan(g, allPoints(), auto);
}
async function sendAuto() {
  const entries = [], pts = [];
  for (const [id, h] of auto) {
    entries.push([id, h.b, h.date, h.tid]);
    const i = P.idx.get(id); if (i != null) pts.push(row(i));
  }
  const ver = (await kvGet('ver')) || 0;
  const may = [...dubte].filter(([id]) => !auto.has(id)).map(([id, q]) => [id, q.m, q.date, q.tid, Math.round(Math.sqrt(q.d2))]);
  post('auto', {entries, pts, may, ver, alg: DALG, np: P.ids.length + custom.length});
  near = null;
}
const bump = async () => kvSet('ver', ((await kvGet('ver')) || 0) + 1);

/* ---------- rutes ---------- */
async function loadAll(cache) {
  const docs = await dbAll();
  // activitats antigues d'esquí que s'havien desat com «a peu»
  const fix = [];
  for (const d of docs) if (d.kind && !d.modeSet) { const m = RIC.modeOf(d.kind, d.dist, 0, d.gain); if (m !== d.mode && (m === 'esqui' || m === 'pistes' || m === 'nedar')) { d.mode = m; fix.push(d); } }
  if (fix.length) { await dbPut(fix); await bump(); }
  const out = [];
  for (const d of docs) out.push(prepare(d));
  post('tracks', {meta: docs.map(meta), add: out, reset: true});
  const ver = (await kvGet('ver')) || 0;
  if (cache && cache.ver === ver && cache.alg === DALG && cache.entries && cache.np === P.ids.length + custom.length) {
    auto = new Map(cache.entries.map(([id, b, date, tid]) => [id, {b, date, tid}]));
    dubte = new Map((cache.may || []).map(([id, m, date, tid, d]) => [id, {d2: d * d, m, date, tid}]));
    grid = null;   // es construirà quan calgui
  } else { detectFull(); await sendAuto(); }
}
async function putDocs(docs, opts = {}) {
  if (!docs.length) return;
  for (const d of docs) if (!d.unides && T.get(d.id)?.unides) { const o = await dbGet(d.id); if (o && o.unides) { d.unides = o.unides; d.altra = o.altra; if (o.app) d.app = 1; } }   // el traç detallat substitueix el resum, però no el que hi ha unit
  await dbPut(docs); await bump();
  const add = [], fresh = [];
  for (const d of docs) {
    const old = T.get(d.id);
    add.push(prepare(d));
    if (!T.get(d.id).lowres) fresh.push(T.get(d.id));
    if (old && !old.lowres && T.get(d.id).poly !== old.poly) opts.full = true;
  }
  post('tracks', {meta: docs.map(meta), add});
  if (opts.full) detectFull(); else detectNew(fresh);
  await sendAuto();
}

/* ---------- els temps a cada port ----------
   S: vessants [{km, P: punts al 0, 3, 6, 10, 30, 50, 70, 90 i 100 % de la distància, amb la part del desnivell feta}].
   Per a cada sortida de bici que arriba a dalt venint de baix, els segons de la pujada. Si s'hi entra una mica més amunt de l'inici (fins al 10 %), g diu quina part en falta. */
function visites(t, la, lo, R) {
  const kx = 111320 * Math.cos(la * Math.PI / 180), n = t.lat.length, O = []; let b = null;
  for (let i = 0; i < n - 1; i++) { const ax = (t.lon[i] - lo) * kx, ay = (t.lat[i] - la) * 110540, bx = (t.lon[i + 1] - lo) * kx, by = (t.lat[i + 1] - la) * 110540, dx = bx - ax, dy = by - ay, u = Math.max(0, Math.min(1, -(ax * dx + ay * dy) / (dx * dx + dy * dy || 1e-9))), d = Math.hypot(ax + u * dx, ay + u * dy); if (d < R) { if (!b || d < b.d) b = {p: i + u, d}; } else if (b && Math.hypot(bx, by) > R * 1.5) { O.push(b.p); b = null; } }
  if (b) O.push(b.p); return O;
}
function poTemps(S) {
  const O = S.map(() => []);
  for (const t of T.values()) {
    if (t.mode !== 'bici' || t.lowres) continue; const [x0, y0, x1, y1] = t.bb, dins = (la, lo) => { const x = mx(lo), y = my(la); return x > x0 - 3e-6 && x < x1 + 3e-6 && y > y0 - 3e-6 && y < y1 + 3e-6; };
    S.forEach((s, i) => {
      const P_ = s.P, D = P_[P_.length - 1]; if (!dins(D[0], D[1]) || !dins(P_[4][0], P_[4][1])) return; const dalt = visites(t, D[0], D[1], 90); if (!dalt.length) return; const V = P_.slice(0, -1).map(p => visites(t, p[0], p[1], 60)); let min = -1;
      for (const z of dalt) for (let k = 0; k < 4; k++) {
        let q = z; for (let j = V.length - 1; j >= 4 && q != null; j--) q = V[j].filter(v => v < q).pop(); if (q == null) break; const a = V[k].filter(v => v < q && v > min).pop(); if (a == null) continue;
        let m = 0; for (let j = Math.floor(a); j < z; j++) { const f = Math.min(z, j + 1) - Math.max(a, j); m += f * Math.hypot((t.lat[j + 1] - t.lat[j]) * 110.54, (t.lon[j + 1] - t.lon[j]) * 111.32 * Math.cos(t.lat[j] * Math.PI / 180)); } const km = s.km * (1 - [0, .03, .06, .1][k]); if (m > km * 1.25 || m < km * .8) continue;
        if (t.tt && !t.hr) t.hr = RIC.decT(t.tt); const h = t.hr, H = p => { const j = Math.min(h.length - 2, Math.floor(p)); return h[j] + (p - j) * (h[j + 1] - h[j]); };
        O[i].push({id: t.id, date: t.date, s: h && h.length === t.lat.length ? Math.round(H(z) - H(a)) || null : null, g: P_[k][2], strava: t.strava || null}); min = z; break;
      }
    });
  }
  return O;
}
// les hores d'una sortida que ja hi era: cada punt desat agafa la del punt de Strava més proper, sempre endavant
async function posaTT({tid, ll, tm}) {
  const d = await dbGet(tid), t = T.get(tid); if (!d || !t) return false; const n = t.lat.length, H = []; let j = 0;
  for (let i = 0; i < n; i++) { let b = j, m = 1e9, k = j; const kx = Math.cos(t.lat[i] * Math.PI / 180); for (; k < ll.length; k++) { const q = ((ll[k][0] - t.lat[i]) ** 2 + ((ll[k][1] - t.lon[i]) * kx) ** 2) * 1.2364e10; if (q < m) { m = q; b = k; if (q < 2) break; } else if (m < 60 && q > 4e4) break; } if (i === n - 1) b = ll.length - 1; H.push(tm[b]); j = b; }
  d.tt = RIC.encT(H); await dbPut([d]); t.tt = d.tt; delete t.hr; return true;
}
/* ---------- importar ---------- */
async function importFiles(files, id, metes = {}, unir = false) {
  const byTime = new Map();
  for (const t of T.values()) { const m = Math.round(Date.parse(t.time) / 60000); if (!isNaN(m)) byTime.set(m, t); }
  let ok = 0, dup = 0, skip = 0, bad = 0, buf = [];
  const before = new Set(auto.keys()), imported = [];
  const take = d => {
    if (!d) { skip++; return; }
    if (d._rename) { delete d._rename; const i = buf.findIndex(x => x.id === d.id); if (i >= 0) buf[i] = d; else buf.push(d); return; }
    const old = T.get(d.id);
    if (old && !old.lowres) { dup++; return; }
    const m = Math.round(Date.parse(d.time) / 60000);
    if (!old && !unir && !isNaN(m)) for (let k = -3; k <= 3; k++) { const o = byTime.get(m + k); if (o && o.id !== d.id && Math.abs((o.dist || 0) - d.dist) < Math.max(500, d.dist * .1)) { if (o.lowres && d.strava != null) break; dup++; return; } }
    if (!isNaN(m)) byTime.set(m, d);
    buf.push(d); imported.push(d.id); if (!old) ok++;
  };
  const flush = async () => { if (buf.length) { const b = buf; buf = []; await putDocs(b); } };
  for (const [i, f] of files.entries()) {
    try {
      if (/\.json$/i.test(f.name)) {
        const j = JSON.parse(await f.text()); if (j.app !== 'rutes-i-cims') throw new Error('not a backup from this app');
        for (const d of j.tracks || []) if (d && d.id && d.poly) { if (T.has(d.id)) dup++; else { buf.push(d); ok++; } if (buf.length >= 200) await flush(); }
        self.postMessage({id, ev: 'backup', marks: j.marks || {}, custom: j.custom || [], goals: j.goals || {}, plans: j.plans || [], deleted: j.deleted || [], ulists: j.ulists || [], listAdds: j.listAdds || {}, actsDone: j.actsDone || {}, ordre: j.ordre || null, cxCor: j.cxCor, gelNotes: j.gelNotes, gelEnl: j.gelEnl, obs: j.obs, obsF: j.obsF, pvr: j.pvr, trekgeo: j.trekgeo || {}});
      } else if (/^g\d+\.zip$/.test(f.name)) {   // una sortida de Garmin: el FIT ve dins d'un zip
        const n = f.name.slice(0, -4), Z = fflate.unzipSync(new Uint8Array(await f.arrayBuffer())), k = Object.keys(Z).find(q => /\.fit$/i.test(q)); take(k ? RIC.fileToDoc(Z[k], n + '.fit', metes[n]) : null);
      } else if (/\.zip$/i.test(f.name)) {
        let since = 0;
        await RIC.readStravaZip(f, (d, name, err) => { if (err) bad++; else take(d); }, msg => {
          const now = Date.now(); if (now - since > 250) { since = now; post('progress', {msg: `${msg} · ${ok} activities`}); }
        });
      } else {
        post('progress', {msg: `Reading ${i + 1} of ${files.length}…`});
        take(RIC.fileToDoc(new Uint8Array(await f.arrayBuffer()), f.name, metes[f.name.replace(/\.\w+$/, '')] || null));
      }
    } catch (e) { bad++; }
    if (buf.length >= 60) await flush();
  }
  await flush();
  let nous = 0; for (const k of auto.keys()) if (!before.has(k)) nous++;
  return {ok, dup, skip, bad, nous, imported};
}

/* ---------- suggeriments ---------- */
function nearIndex() {
  const C = 0.05, g = new Map();
  for (const t of T.values()) for (let i = 0; i < t.lat.length; i += 3) { const k = cellKey(t.lat[i], t.lon[i], C); let a = g.get(k); if (!a) g.set(k, a = []); if (a.length < 12) a.push(t.lat[i], t.lon[i]); }
  return {C, g};
}
function nearKm(lat, lon, maxR) {
  if (!near) near = nearIndex();
  if (!near.g.size) return null;
  const {C, g} = near, ci = Math.floor((lon + 180) / C), cj = Math.floor((lat + 90) / C), kx = Math.cos(lat * Math.PI / 180);
  let best = Infinity;
  for (let r = 0; r <= maxR; r++) {
    for (let i = ci - r; i <= ci + r; i++) for (let j = cj - r; j <= cj + r; j++) {
      if (Math.max(Math.abs(i - ci), Math.abs(j - cj)) !== r) continue;
      const a = g.get(i * 100003 + j); if (!a) continue;
      for (let q = 0; q < a.length; q += 2) { const d = Math.hypot((a[q + 1] - lon) * kx * 111.3, (a[q] - lat) * 110.5); if (d < best) best = d; }
    }
    if (best < r * C * 80) break;
  }
  return best === Infinity ? null : best;
}
function isDone(id, mode) { const m = marks[id]; if (m && mode in m) return m[mode]; const a = auto.get(id); return !!a && !!(a.b & BIT[mode]); }
function suggest({mode, scope, bounds, pos}) {
  const out = [], hasT = T.size > 0, prop = scope === 'prop', kx = prop ? Math.cos(pos[0] * Math.PI / 180) * 111.3 : 0;
  const [s, w, n, e] = bounds || [-90, -180, 90, 180];
  const consider = (i, id, k, ele, lat, lon, sub, own) => {
    if (k === 'r') return;
    const lists = inList.get(id) || [];
    const gm = mode === 'esqui' ? 'peu' : mode, inMode = lists.some(l => groupMode.get(l) === gm);
    // «a prop meu» és a prop d'on ets: fins a 60 km (120 amb esquís o bici), i a tocar de casa també hi compten els turons baixos
    let lluny = 0; if (prop) { lluny = Math.hypot((lat - pos[0]) * 110.5, (lon - pos[1]) * kx); if (lluny > (mode === 'peu' ? 60 : 120)) return; }
    const elig = inMode && (mode !== 'esqui' || k === 'p') || own || prop && mode === 'peu' && k === 'p' && lluny < 20 && ele >= 300 || (mode === 'bici' ? k === 'c' && (sub === 'road' || sub === 'final') && ele >= 500 : mode === 'esqui' ? k === 'p' && ele >= 1500 : k === 'p' && ele >= 700);
    if (!elig || isDone(id, mode)) return;
    if (scope === 'reptes' && !inMode) return;
    if (scope === 'zona' && (lat < s || lat > n || lon < w || lon > e)) return;
    let nk = null;
    if (hasT && scope === 'reptes') nk = nearKm(lat, lon, 10);
    const h = (ele || (mode === 'bici' ? 900 : 1200)) / (mode === 'bici' ? 2400 : 3000);
    const sc = prop ? 4 * Math.exp(-lluny / (mode === 'peu' ? 16 : 40)) + (inMode ? 1.6 : 0) + h : scope === 'reptes' ? (nk == null ? 0 : 3 * Math.exp(-nk / 40)) + h : (inMode ? 3 : 0) + h * 2;
    out.push({i, id, sc, near: prop ? lluny : nk});
  };
  for (let i = 0; i < P.ids.length; i++) consider(i, P.ids[i], P.k[i], P.ele[i], P.lat[i], P.lon[i], P.sub[i], false);
  for (const c of custom) consider(-1, c.id, c.k, c.ele || 0, c.lat, c.lon, '', true);
  out.sort((a, b) => b.sc - a.sc);
  return out.slice(0, 40).map(x => ({p: x.i >= 0 ? row(x.i) : null, id: x.id, near: x.near}));
}
function view({bounds, z}) {
  const [s, w, n, e] = bounds, out = [], C = .05, minEle = z >= 13 ? 0 : 1200;
  for (let i = Math.floor((w + 180) / C); i <= Math.floor((e + 180) / C); i++) for (let j = Math.floor((s + 90) / C); j <= Math.floor((n + 90) / C); j++) {
    const a = P.cells.get(i * 100003 + j); if (!a) continue;
    for (const q of a) if (P.k[q] !== 'p' || P.ele[q] >= minEle) out.push(q);
  }
  out.sort((a, b) => P.ele[b] - P.ele[a]);
  return out.slice(0, 700).map(row);
}

/* ---------- perfil d'una ruta ---------- */
function profile(tid) { return profileOf(T.get(tid)); }
function profileOf(t) {
  if (!t) return null;
  const n = t.lat.length, d = new Float32Array(n);
  for (let i = 1; i < n; i++) {
    if (t.brk && t.brk[i]) { d[i] = d[i - 1]; continue; }
    const kx = 111.32 * Math.cos(t.lat[i] * Math.PI / 180);
    d[i] = d[i - 1] + Math.hypot((t.lon[i] - t.lon[i - 1]) * kx, (t.lat[i] - t.lat[i - 1]) * 110.54);
  }
  // cims, colls i refugis per on passa, amb el quilòmetre
  const [x0, y0, x1, y1] = t.bb, pad = .01;
  const la0 = Math.min(uny(y0), uny(y1)) - pad, la1 = Math.max(uny(y0), uny(y1)) + pad, lo0 = x0 * 360 - 180 - pad, lo1 = x1 * 360 - 180 + pad;
  const cand = [];
  for (let i = Math.floor((lo0 + 180) / .05); i <= Math.floor((lo1 + 180) / .05); i++) for (let j = Math.floor((la0 + 90) / .05); j <= Math.floor((la1 + 90) / .05); j++) { const a = P.cells.get(i * 100003 + j); if (a) for (const q of a) cand.push(q); }
  const peaks = [];
  const check = (id, k, ele, lat, lon, info) => {
    const R = String(id).startsWith('ax') ? 300 : RAD[k] || 50, kx = 111320 * Math.cos(lat * Math.PI / 180), ky = 110540;   // la mateixa distància que per donar-lo per fet
    let best = Infinity, bi = -1, bu = 0;
    for (let s = 0; s < n - 1; s++) {
      const ax = (t.lon[s] - lon) * kx, ay = (t.lat[s] - lat) * ky, bx = (t.lon[s + 1] - lon) * kx, by = (t.lat[s + 1] - lat) * ky;
      if (Math.min(Math.abs(ax), Math.abs(bx)) > 3000 && ax * bx > 0) continue;
      const dx = bx - ax, dy = by - ay, L = dx * dx + dy * dy || 1e-9, u = Math.max(0, Math.min(1, -(ax * dx + ay * dy) / L));
      const ex = ax + u * dx, ey = ay + u * dy, dd = ex * ex + ey * ey;
      if (dd < best) { best = dd; bi = s; bu = u; }
    }
    if (best > R * R) return;
    peaks.push({id, km: d[bi] + bu * (d[bi + 1] - d[bi]), row: info});
  };
  for (const q of cand) { const la = P.lat[q], lo = P.lon[q]; if (la < la0 || la > la1 || lo < lo0 || lo > lo1 || P.noauto.has(P.ids[q])) continue; check(P.ids[q], P.k[q], P.ele[q], la, lo, row(q)); }
  for (const c of custom) check(c.id, c.k, c.ele || 0, c.lat, c.lon, null);
  peaks.sort((a, b) => a.km - b.km);
  return {lat: t.lat, lon: t.lon, ele: t.ele, hasEle: t.hasEle, d, peaks};
}

/* ---------- travesses: traçat real, part feta i GPX ---------- */
const TREK = new Map();
async function trekOf(id) {
  if (TREK.has(id)) return TREK.get(id);
  let g;
  if (id.startsWith('plan:')) {
    const pl = ((await kvGet('plans')) || []).find(x => 'plan:' + x.id === id);
    if (!pl) throw new Error('can\'t find this route');
    g = {polys: pl.polys, ele: pl.hasEle, src: pl.src || ''};
  } else g = (await kvGet('trekgeo:' + id).catch(() => null)) || await fetch('data/travesses/' + id + '.json').then(r => r.json());
  const parts = g.polys.map(dec3); let n = 0; for (const p of parts) n += p.lat.length;
  const lat = new Float64Array(n), lon = new Float64Array(n), ele = new Float32Array(n), brk = new Uint8Array(n);
  let o = 0; for (const p of parts) { lat.set(p.lat, o); lon.set(p.lon, o); ele.set(p.ele, o); brk[o] = 1; o += p.lat.length; }
  let x0 = 1, y0 = 1, x1 = 0, y1 = 0;
  for (let i = 0; i < n; i++) { const x = mx(lon[i]), y = my(lat[i]); if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
  const t = {id, lat, lon, ele, brk, hasEle: !!g.ele, bb: [x0, y0, x1, y1], src: g.src || ''};
  TREK.set(id, t); return t;
}
// quins punts del traçat són a menys de 80 m d'alguna ruta a peu
function coverOf(t, mode) {
  const n = t.lat.length, cov = new Uint8Array(n), ok = mode === 'bici' ? {bici: 1} : {peu: 1, esqui: 1};
  if (!grid) buildGrid();
  if (!grid.size) return cov;
  const R2 = 80 * 80;
  for (let q = 0; q < n; q++) {
    const lat = t.lat[q], lon = t.lon[q], ci = Math.floor((lon + 180) / CELL), cj = Math.floor((lat + 90) / CELL), kx = 111320 * Math.cos(lat * Math.PI / 180), ky = 110540;
    out: for (let i = ci - 1; i <= ci + 1; i++) for (let j = cj - 1; j <= cj + 1; j++) {
      const a = grid.get(gk(i, j)); if (!a) continue;
      for (const code of a) {
        const r = TA[Math.floor(code / 32768)], k = code % 32768; if (!r || !ok[r.mode]) continue;
        const ax = (r.lon[k] - lon) * kx, ay = (r.lat[k] - lat) * ky, bx = (r.lon[k + 1] - lon) * kx, by = (r.lat[k + 1] - lat) * ky;
        const dx = bx - ax, dy = by - ay, L = dx * dx + dy * dy || 1e-9, u = Math.max(0, Math.min(1, -(ax * dx + ay * dy) / L));
        const ex = ax + u * dx, ey = ay + u * dy;
        if (ex * ex + ey * ey <= R2) { cov[q] = 1; break out; }
      }
    }
  }
  return cov;
}
function pctOf(t, cov) {
  let tot = 0, ok = 0;
  for (let i = 1; i < t.lat.length; i++) {
    if (t.brk[i]) continue;
    const kx = 111.32 * Math.cos(t.lat[i] * Math.PI / 180), d = Math.hypot((t.lon[i] - t.lon[i - 1]) * kx, (t.lat[i] - t.lat[i - 1]) * 110.54);
    tot += d; if (cov[i] && cov[i - 1]) ok += d;
  }
  return tot ? ok / tot : 0;
}
async function trek(id, mode) {
  const t = await trekOf(id), p = profileOf(t), cov = coverOf(t, mode);
  return {...p, brk: t.brk, cov, pct: pctOf(t, cov), src: t.src};
}
// quines sortides teves fan gairebé tota la ruta: la data de quan la vas fer
async function quan(gid, mode) {
  const t = await trekOf(gid), n = t.lat.length, ok = mode === 'bici' ? {bici: 1} : {peu: 1, esqui: 1}, N = new Map(), pas = Math.max(1, Math.floor(n / 300)); if (!grid) buildGrid(); let tot = 0;
  for (let q = 0; q < n; q += pas) {
    const lat = t.lat[q], lon = t.lon[q], ci = Math.floor((lon + 180) / CELL), cj = Math.floor((lat + 90) / CELL), kx = 111320 * Math.cos(lat * Math.PI / 180), ky = 110540, S = new Set(); tot++;
    for (let i = ci - 1; i <= ci + 1; i++) for (let j = cj - 1; j <= cj + 1; j++) for (const code of grid.get(gk(i, j)) || []) {
      const z = Math.floor(code / 32768), r = TA[z], k = code % 32768; if (!r || !ok[r.mode] || S.has(z)) continue;
      const ax = (r.lon[k] - lon) * kx, ay = (r.lat[k] - lat) * ky, dx = (r.lon[k + 1] - lon) * kx - ax, dy = (r.lat[k + 1] - lat) * ky - ay, u = Math.max(0, Math.min(1, -(ax * dx + ay * dy) / (dx * dx + dy * dy || 1e-9))), ex = ax + u * dx, ey = ay + u * dy; if (ex * ex + ey * ey <= 6400) S.add(z);
    }
    for (const z of S) N.set(z, (N.get(z) || 0) + 1);
  }
  return [...N].map(([z, c]) => [TA[z].date, c / tot, TA[z].id]).filter(x => x[0] && x[1] >= .75).sort((a, b) => Math.round(b[1] * 10) - Math.round(a[1] * 10) || b[0].localeCompare(a[0])).slice(0, 5);
}
async function covers(items) {
  const out = {};
  for (const {gid, mode} of items) { try { const t = await trekOf(gid); out[gid] = pctOf(t, coverOf(t, mode)); } catch (e) {} }
  return out;
}
const xe = s => String(s).replace(/[<>&"']/g, c => ({'<': '&lt;', '>': '&gt;', '&': '&amp;', '"': '&quot;', "'": '&apos;'}[c]));
async function gpx(id, name, wpts) { const t = await trekOf(id); return gpxDe(t, name, t.src, wpts); }
function gpxDe(t, name, src, wpts) {
  const o = ['<?xml version="1.0" encoding="UTF-8"?>',
    '<gpx version="1.1" creator="Fita Superior" xmlns="http://www.topografix.com/GPX/1/1">',
    `<metadata><name>${xe(name)}</name><desc>${xe(src || '')}</desc></metadata>`];
  for (const [n, la, lo, e] of wpts || []) o.push(`<wpt lat="${la.toFixed(5)}" lon="${lo.toFixed(5)}">${e ? `<ele>${Math.round(e)}</ele>` : ''}<name>${xe(n)}</name></wpt>`);
  o.push(`<trk><name>${xe(name)}</name><trkseg>`);
  for (let i = 0; i < t.lat.length; i++) {
    if (t.brk && t.brk[i] && i) o.push('</trkseg><trkseg>');
    o.push(`<trkpt lat="${t.lat[i].toFixed(5)}" lon="${t.lon[i].toFixed(5)}">${t.hasEle ? `<ele>${Math.round(t.ele[i])}</ele>` : ''}</trkpt>`);
  }
  o.push('</trkseg></trk></gpx>');
  return o.join('\n');
}
/* ---------- rutes per fer: llegir GPX sense desar-los com a activitats ---------- */
const unent = s => String(s).replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&apos;/g, "'").replace(/&amp;/g, '&').trim();
async function parsePlans(files) {
  const out = [];
  for (const f of files) {
    try {
      const u8 = new Uint8Array(await f.arrayBuffer());
      const d = RIC.fileToDoc(u8, f.name, null); if (!d || !d.poly) { out.push({bad: f.name}); continue; }
      const wpts = [];
      if (/\.gpx$/i.test(f.name)) {
        const s = new TextDecoder().decode(u8), re = /<(?:\w+:)?wpt\b([^>]*)>([\s\S]*?)<\/(?:\w+:)?wpt>/gi; let m;
        while ((m = re.exec(s)) && wpts.length < 300) {
          const la = parseFloat((/lat\s*=\s*["']([-\d.]+)/.exec(m[1]) || [])[1]), lo = parseFloat((/lon\s*=\s*["']([-\d.]+)/.exec(m[1]) || [])[1]);
          const nm = (/<(?:\w+:)?name>([\s\S]*?)<\//.exec(m[2]) || [])[1];
          if (isFinite(la) && isFinite(lo)) wpts.push([unent(nm || 'Point'), la, lo]);
        }
      }
      const txt = d.name + ' ' + (d.kind || '');
      const mode = /cycl|bik|ride|bici|v[ée]lo|gravel|mtb|btt|ciclis/i.test(txt) ? 'bici' : RIC.modeOf(txt) === 'esqui' ? 'esqui' : 'peu';
      const sub = mode === 'peu' && (/run|trail|corr/i.test(d.kind || '') || /\btrail\b|\bcursa\b/i.test(d.name || '')) ? 'corre' : mode === 'peu' && RIC.modeOf(txt) === 'pistes' ? 'pistes' : '';
      out.push({name: d.name, poly: d.poly, dist: d.dist, gain: d.gain, hasEle: !!d.ele, mode: sub === 'pistes' ? 'esqui' : mode, sub, wpts});
    } catch (err) { out.push({bad: f.name}); }
  }
  return out;
}
/* trossos de mapa (z/x/y) d'una franja al voltant d'una ruta, per baixar-los */
async function tilesOf(gid) {
  const t = await trekOf(gid), set = new Set(), n = t.lat.length;
  const BUF = {9: 8000, 10: 6000, 11: 4500, 12: 3000, 13: 2000, 14: 1200, 15: 700};
  for (const z of Object.keys(BUF).map(Number)) {
    const N = 2 ** z, buf = BUF[z];
    const add = (la, lo) => {
      const dLa = buf / 110540, dLo = buf / (111320 * Math.cos(la * Math.PI / 180));
      const x0 = Math.floor(mx(lo - dLo) * N), x1 = Math.floor(mx(lo + dLo) * N), y0 = Math.floor(my(la + dLa) * N), y1 = Math.floor(my(la - dLa) * N);
      for (let x = x0; x <= x1; x++) for (let y = y0; y <= y1; y++) set.add(z + '/' + x + '/' + y);
    };
    let acc = Infinity;
    for (let i = 0; i < n; i++) {
      if (i && !t.brk[i]) acc += Math.hypot((t.lon[i] - t.lon[i - 1]) * 111320 * Math.cos(t.lat[i] * Math.PI / 180), (t.lat[i] - t.lat[i - 1]) * 110540);
      else acc = Infinity;
      if (acc >= buf / 2 || i === n - 1) { add(t.lat[i], t.lon[i]); acc = 0; }
    }
  }
  return [...set];
}
const uny = y => Math.atan(Math.sinh(Math.PI * (1 - 2 * y))) * 180 / Math.PI;

/* ---------- mapa de calor (dibuixat aquí, fora de la pantalla) ---------- */
const mkLut = stops => {
  const out = new Uint8ClampedArray(1024);
  for (let i = 1; i < 256; i++) {
    const t = Math.sqrt(i / 255); let s = 0; while (s < stops.length - 2 && t > stops[s + 1][0]) s++;
    const [t0, r0, g0, b0, a0] = stops[s], [t1, r1, g1, b1, a1] = stops[s + 1], f = (t - t0) / (t1 - t0 || 1);
    out[i * 4] = r0 + f * (r1 - r0); out[i * 4 + 1] = g0 + f * (g1 - g0); out[i * 4 + 2] = b0 + f * (b1 - b0); out[i * 4 + 3] = 255 * (a0 + f * (a1 - a0));
  }
  return out;
};
// mapa fosc o foto: de vermell a blanc; mapa clar (topogràfic): de magenta a blau fosc, que destaca sobre els colors del mapa
const LUT = mkLut([[0, 140, 15, 45, 0], [.02, 170, 22, 50, .6], [.15, 228, 48, 35, .92], [.38, 255, 125, 30, 1], [.68, 255, 210, 70, 1], [1, 255, 252, 235, 1]]);
const LUTL = mkLut([[0, 200, 0, 160, 0], [.02, 215, 0, 170, .65], [.15, 190, 0, 200, .9], [.4, 120, 30, 235, 1], [.7, 50, 60, 220, 1], [1, 10, 20, 140, 1]]);
let hc = null;
function drawHeat(o, canvas) {
  const c = canvas || hc; if (!c) return;
  const W = Math.round(o.w * o.r), H = Math.round(o.h * o.r);
  if (c.width !== W) c.width = W; if (c.height !== H) c.height = H;
  const ctx = c.getContext('2d', {willReadFrequently: true});
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, W, H);
  const list = []; for (const t of T.values()) if ((o.year === 'tot' || (o.from != null ? (t.date || '') >= o.from && (t.date || '') <= o.to : t.year === o.year)) && (o.mode === 'tot' || t.mode === o.mode)) list.push(t);
  if (!list.length) return;
  ctx.setTransform(o.r, 0, 0, o.r, 0, 0); ctx.globalCompositeOperation = 'lighter';
  ctx.strokeStyle = `rgba(255,255,255,${Math.min(1, (.55 / Math.sqrt(list.length) + .07) * o.intensity)})`;
  ctx.lineWidth = (o.z < 9 ? 1.4 : o.z < 12 ? 2 : 2.8) * (o.light ? 1.25 : 1); ctx.lineJoin = ctx.lineCap = 'round';
  const S = o.S, px = o.px, py = o.py, vx0 = px / S, vy0 = py / S, vx1 = (px + o.w) / S, vy1 = (py + o.h) / S;
  for (const t of list) {
    const b = t.bb; if (b[2] < vx0 || b[0] > vx1 || b[3] < vy0 || b[1] > vy1) continue;
    const xs = t.xs, ys = t.ys, n = xs.length; ctx.beginPath();
    let lx = xs[0] * S - px, ly = ys[0] * S - py; ctx.moveTo(lx, ly);
    for (let i = 1; i < n; i++) { const x = xs[i] * S - px, y = ys[i] * S - py; if (Math.abs(x - lx) + Math.abs(y - ly) > .9 || i === n - 1) { ctx.lineTo(x, y); lx = x; ly = y; } }
    ctx.stroke();
  }
  ctx.globalCompositeOperation = 'source-over';
  const img = ctx.getImageData(0, 0, W, H), d = img.data;
  const LT = o.light ? LUTL : LUT;
  for (let i = 3; i < d.length; i += 4) { const v = d[i]; if (!v) continue; const q = v * 4; d[i - 3] = LT[q]; d[i - 2] = LT[q + 1]; d[i - 1] = LT[q + 2]; d[i] = LT[q + 3]; }
  ctx.putImageData(img, 0, 0);
}

/* ---------- missatges ---------- */
self.onmessage = async e => {
  const {id, type} = e.data;
  try {
    if (type === 'init') {
      marks = e.data.marks || {}; custom = e.data.custom || [];
      ready = loadPoints().then(() => loadAll(e.data.cache));
      try { await ready; } finally { initDone(); } return self.postMessage({id, ok: true});
    }
    if (type === 'heatCanvas') { hc = e.data.canvas; return self.postMessage({id, r: true}); }
    await initP; await ready;
    let r;
    switch (type) {
      case 'marks': marks = e.data.marks || {}; r = true; break;
      case 'xcell': r = await xcell(e.data.key); break;
      case 'xdesa': { const f = e.data.fila; await ready; if (!P.idx.has(f[0])) { const X = (await kvGet('xpts')) || {cells: {}, pts: []}; X.pts.push(f); await kvSet('xpts', X); addRows([f]); if (!grid) buildGrid(); } r = true; break; }
      // tot el que hi ha al voltant d'un punt. De lluny, només els cims prou alts: els altres no es distingirien
      case 'entorn': {
        const {lat, lon, km, cims} = e.data, dla = km / 111.2, dlo = km / (111.3 * Math.cos(lat * Math.PI / 180)); r = [];
        for (let i = Math.floor((lon - dlo + 180) / .05); i <= Math.floor((lon + dlo + 180) / .05); i++) for (let j = Math.floor((lat - dla + 90) / .05); j <= Math.floor((lat + dla + 90) / .05); j++) { const a = P.cells.get(i * 100003 + j); if (a) for (const q of a) { if (cims && (P.k[q] !== 'p' || !P.ele[q])) continue; const d = Math.hypot((P.lat[q] - lat) * 111.2, (P.lon[q] - lon) * 111.3 * Math.cos(lat * Math.PI / 180)); if (d > km || (cims && d > 12 && P.ele[q] < 900) || (cims && d > 30 && P.ele[q] < 1500)) continue; r.push(row(q)); } }
        if (cims && r.length > 6000) { r.sort((a, b) => b[3] - a[3]); r.length = 6000; } break;
      }
      // silueta (dins d'un quadre de 44) i nombre de cims de cada activitat
      case 'minis': {
        r = {}; for (const id of e.data.ids) { const t = T.get(id); if (!t) continue; const [x0, y0, x1, y1] = t.bb, w = Math.max(x1 - x0, y1 - y0, 1e-9), k = 30 / w, ox = 22 - (x0 + x1) / 2 * k, oy = 22 - (y0 + y1) / 2 * k; let p = '', a = -99, b = -99; const n = t.xs.length;
          for (let i = 0; i < n; i++) { const x = t.xs[i] * k + ox, y = t.ys[i] * k + oy; if (i && i < n - 1 && Math.hypot(x - a, y - b) < 1.6) continue; p += (p ? 'L' : 'M') + x.toFixed(1) + ' ' + y.toFixed(1); a = x; b = y; }
          const S = new Set(); if (t.mode !== 'nedar' && t.mode !== 'pistes') for (const q of profileOf(t).peaks) { const i = P.idx.get(q.id); if (i !== undefined ? P.k[i] === 'p' && (P.ele[i] >= 1000 || inList.has(P.ids[i])) : q.row && q.row[2] === 'p') S.add(q.id); }
          r[id] = [p, S.size]; } break;
      }
      case 'rows': r = e.data.ids.map(id => P.idx.has(id) ? row(P.idx.get(id)) : null); break;
      case 'search': {
        // cerca per nom a tota la base de punts (sense accents ni majúscules); primer els que comencen pel text
        await ready;
        await cercaPrep();
        const q = e.data.q.trim(), T = mots(q), F = T.map(foldw), out = [];
        for (let i = 0; i < NZ.length; i++) {
          let best = 0, qual = 0;
          for (let k = 0; k < NZ[i].length; k++) {
            const s = NZ[i][k], at = s.indexOf(q); let b = 0;
            if (at >= 0) b = at === 0 ? 9 : ' \'-('.includes(s[at - 1]) ? 8 : 6;
            else if (T.length && T.every(t => s.includes(t))) b = 7;
            else if (F.length && F.every((t, n) => t.length > 1 && NF[i][k].some(x => n === F.length - 1 || t.length > 3 ? x.startsWith(t) : x === t))) b = 4;
            if (b && k) b -= .5;   // el nom principal, abans que els altres
            if (b > best) { best = b; qual = k; }
          }
          if (best) out.push([best * 1e5 + (P.ele[i] || 0) + (P.k[i] === 'r' ? (P.sub[i] === 'guardat' || !P.sub[i] ? 4e3 : 0) : inList.has(P.ids[i]) ? 3e3 : 0), i, qual]);
        }
        out.sort((a, b) => b[0] - a[0]);
        r = {rows: out.slice(0, 40).map(([, i]) => row(i)), al: Object.fromEntries(out.slice(0, 40).filter(x => x[2]).map(([, i, k]) => [P.ids[i], P.al[P.ids[i]].split('|')[k - 1]]))}; break;
      }
      case 'cercaprep': await cercaPrep(); poblesPrep().catch(() => {}); r = true; break;
      case 'xpaq': r = await xpaq(e.data.key, e.data.rows); break;
      case 'pobles': r = await pobles(e.data.q); break;
      case 'propde': r = await propde(e.data.pts); break;
      case 'xcells': r = Object.keys(((await kvGet('xpts')) || {}).cells || {}); break;
      case 'custom': {
        custom = e.data.custom || [];
        if (!grid) buildGrid();
        for (const k of [...auto.keys()]) if (k.startsWith('u')) auto.delete(k);
        scan(grid, custom.map(c => ({id: c.id, k: c.k, ele: c.ele || 0, lat: c.lat, lon: c.lon})), auto);
        await sendAuto(); r = true; break;
      }
      case 'put': await putDocs(e.data.docs); r = true; break;
      // temps en moviment i total de les activitats que ja hi eren (surten de la llista de Strava)
      case 'uneix': {
        const A = await dbGet(e.data.nou), B = await dbGet(e.data.vell); if (!A || !B) { r = null; break; } const du = d => d.et || d.mt || 0, S = A.strava ? A : B.strava ? B : null, X = S === A ? B : A;
        // el traç que es queda: el més llarg si n'hi ha un de clarament més complet; si són iguals, el que ja té tot el detall; si no, el del rellotge (Strava o Garmin)
        const la = du(A), lb = du(B), ig = la && lb && Math.abs(la - lb) < .04 * lb && Math.abs(A.dist - B.dist) < .03 * B.dist, llarg = la > lb * 1.15 ? A : lb > la * 1.15 ? B : null, W = llarg || (ig && !B.app && !(B.lowres && !A.lowres) ? B : A.app ? B : A), P = W === A ? B : A;
        const {altra, ...net} = P, D = {...W, unides: [...new Set([...(W.unides || []), ...(P.unides || []), P.id])], altra: net}; if (S) { D.name = S.name; D.kind = S.kind || D.kind; D.strava = S.strava; if (!D.modeSet) D.mode = S.mode; }
        await dbDel(P.id); T.delete(P.id); post('tracks', {del: [P.id]}); await putDocs([D], {full: true}); r = {id: D.id, fora: P.id}; break;
      }
      case 'separa': { const D = await dbGet(e.data.tid); if (!D || !D.altra) { r = null; break; } const {altra, unides, ...W} = D; if (altra.strava && W.strava === altra.strava && W.id !== 's' + W.strava) delete W.strava; const t = T.get(W.id); if (t) delete t.unides; await putDocs([W, altra], {full: true}); r = [W.id, altra.id]; break; }
      case 'temps': {
        const M = new Map(e.data.L.map(x => [x[0], x])), H = e.data.L.map(x => [x[1], x]).sort((a, b) => a[0] - b[0]), D = await dbAll(), out = [];
        for (const d of D) { let x = M.get(d.strava); if (!x && d.time) { const t = Date.parse(d.time); let q = H.find(y => Math.abs(y[0] - t) < 18e4); if (q && Math.abs(q[1][4] - (d.dist || 0)) < Math.max(600, .08 * q[1][4])) x = q[1]; } if (x && x[2] && d.mt !== x[2]) { d.mt = x[2]; d.et = x[3]; out.push(d); } }
        if (out.length) { await dbPut(out); post('tracks', {meta: out.map(meta), add: []}); } r = out.length; break;
      }
      case 'delete': {
        await dbDel(e.data.tid); T.delete(e.data.tid); await bump();
        post('tracks', {del: [e.data.tid]}); detectFull(); await sendAuto(); r = true; break;
      }
      case 'wipe': await tx('tracks', 'readwrite', s => s.clear()); T.clear(); grid = null; auto = new Map(); await bump(); post('tracks', {meta: [], add: [], reset: true}); await sendAuto(); r = true; break;
      case 'import': r = await importFiles(e.data.files, id, e.data.metes, e.data.unir); break;
      case 'suggest': r = suggest(e.data); break;
      case 'view': r = view(e.data); break;
      case 'track': r = profile(e.data.tid); break;
      case 'poTemps': r = poTemps(e.data.S); break;
      case 'posaTT': r = await posaTT(e.data); break;
      case 'trek': r = await trek(e.data.gid, e.data.mode); break;
      case 'covers': r = await covers(e.data.items); break;
      case 'quan': r = await quan(e.data.gid, e.data.mode); break;
      case 'tiles': r = await tilesOf(e.data.gid); break;
      case 'planGone': TREK.delete(e.data.gid); r = true; break;
      case 'zipa': r = fflate.zipSync(Object.fromEntries(e.data.F.map(([n, t]) => [n, fflate.strToU8(t)]))); break;
      case 'llegeixCarp': { let j = null; const Z = fflate.unzipSync(new Uint8Array(await e.data.f.arrayBuffer()), {filter: x => x.name === 'carpeta.json' && x.originalSize < 6e7}); if (Z['carpeta.json']) { j = JSON.parse(fflate.strFromU8(Z['carpeta.json'])); if (j.app !== 'rutes-i-cims' || !j.carpeta) j = null; } r = j; break; }
      case 'parsePlan': r = await parsePlans(e.data.files); break;
      case 'setmode': {
        const d = await tx('tracks', 'readonly', s => s.get(e.data.tid)); if (!d) { r = false; break; }
        d.mode = e.data.mode === 'corre' ? 'peu' : e.data.mode; if (d.mode === 'peu') d.corr = e.data.mode === 'corre' ? 1 : 0; else delete d.corr; d.modeSet = true; await dbPut([d]); await bump();
        prepare(d); post('tracks', {meta: [meta(d)], add: []}); detectFull(); await sendAuto(); r = true; break;
      }
      case 'gpxact': { const d = await tx('tracks', 'readonly', s => s.get(e.data.tid)), t = T.get(e.data.tid); if (!t) throw new Error('can\'t find the activity'); r = gpxDe(t, d ? d.name : 'Activity', '', []); break; }
      case 'gpx': r = await gpx(e.data.gid, e.data.name, e.data.wpts); break;
      case 'export': r = await dbAll(); break;
      case 'arrays': r = [...T.values()].map(t => ({id: t.id, xs: t.xs, ys: t.ys, bb: t.bb, mode: t.mode, year: t.year})); break;
      case 'heat': drawHeat(e.data); r = true; break;
      case 'heatBitmap': { const oc = new OffscreenCanvas(1, 1); drawHeat(e.data, oc); r = oc.width > 1 ? oc.transferToImageBitmap() : null; break; }
    }
    self.postMessage({id, r});
  } catch (err) { self.postMessage({id, error: String(err && err.message || err)}); }
};
