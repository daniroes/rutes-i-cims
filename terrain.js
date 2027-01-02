/* Fita Superior — fil del terreny.
   Altituds, pendent i orientació (models d'elevació oberts), anàlisi de pendent d'una ruta
   i dificultat dels camins d'OpenStreetMap (sac_scale), desada al mòbil per fer-la servir sense connexió. */
'use strict';
self.SAFARI = /AppleWebKit/.test(navigator.userAgent) && !/Chrom|Android|CriOS\/|Edg/.test(navigator.userAgent) || /iPhone|iPad/.test(navigator.userAgent);
self.imDe = (cv, im) => { if (!SAFARI) return cv.transferToImageBitmap(); im = im || cv.getContext('2d').getImageData(0, 0, cv.width, cv.height); return {px: im.data.buffer, w: im.width, h: im.height}; };
importScripts('trossos.js', 'vendor/pmtiles.js', 'paquets.js', 'vendor/maplibre-contour.js', 'camins.js', 'neu.js', 'gruix.js');
PK.carrega = PK.obre();
// quants bytes arriben d'internet, per dir-ho mentre es carrega una capa
{ const f = self.fetch.bind(self); let n = 0, t = 0; self.fetch = async (...a) => { const r = await f(...a); const k = r.url && !r.url.startsWith(self.location.origin) ? +r.headers.get('content-length') || 0 : 0; if (k) { n += k; if (!t) t = setTimeout(() => { self.postMessage({ev: 'xarxa', n}); n = t = 0; }, 300); } return r; }; }
const rad = Math.PI / 180;
/* Dues graelles: 12 (~26 m per punt, per mirar el mapa de lluny) i 13 (~13 m, de prop i per a les rutes).
   Font: Mapterhorn (dades oficials obertes: 1 m a Àustria i Eslovènia, 5 m a França i Espanya, 10 m a Itàlia).
   Si no hi és (sense connexió, mapes baixats amb versions antigues), es fa servir el model antic de ~30 m. */
const T5 = 512;
const DEM = (x, y) => `https://s3.amazonaws.com/elevation-tiles-prod/terrarium/12/${x}/${y}.png`;
const MTH = (z, x, y) => `https://tiles.mapterhorn.com/${z}/${x}/${y}.webp`;
const OFFC = 'ric-offline';
const mx = lon => (lon + 180) / 360;
const my = lat => { const s = Math.sin(lat * rad); return 0.5 - Math.log((1 + s) / (1 - s)) / (4 * Math.PI); };
const tileLat = (y, z) => { const n = Math.PI - 2 * Math.PI * y / 2 ** z; return Math.atan(Math.sinh(n)) / rad; };

/* ---------- IndexedDB (la mateixa base que l'app) ---------- */
let dbp = null;
const openDB = () => dbp || (dbp = new Promise((res, rej) => {
  const r = indexedDB.open('rutes-i-cims', 1);
  r.onupgradeneeded = () => { const d = r.result; d.createObjectStore('tracks', {keyPath: 'id'}); d.createObjectStore('kv'); };
  r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error);
}));
const kv = async (mode, fn) => { const d = await openDB(); return new Promise((res, rej) => { const t = d.transaction('kv', mode); const q = fn(t.objectStore('kv')); t.oncomplete = () => res(q && 'result' in q ? q.result : undefined); t.onerror = () => rej(t.error); }); };
const kvGet = k => kv('readonly', s => s.get(k));
const kvSet = (k, v) => kv('readwrite', s => s.put(v, k));

/* ---------- altituds ---------- */
async function getResp(url) {
  try { const c = await caches.open(OFFC); const r = await c.match(url); if (r) return r; } catch (e) {}
  const m = /mapterhorn\.com\/(\d+)\/(\d+)\/(\d+)\./.exec(url); if (m) { const b = await PK.tros('h', +m[1], +m[2], +m[3]).catch(() => null); if (b) return new Response(b, {headers: {'content-type': 'image/webp'}}); }   // paquets de mapa
  if (m) return new Response(await VT.agafa('dem', m[1], m[2], m[3], 'https://tiles.mapterhorn.com/{z}/{x}/{y}.webp'), {headers: {'content-type': 'image/webp'}});   // els que ja has vist són al mòbil
  const r = await fetch(url); if (!r.ok) throw new Error('altituds ' + r.status); return r;
}
async function pixels(url, n) {
  const bmp = await createImageBitmap(await (await getResp(url)).blob(), {colorSpaceConversion: 'none', premultiplyAlpha: 'none'});
  if (bmp.width !== n) throw new Error('mida del relleu');
  const cv = new OffscreenCanvas(n, n), cx = cv.getContext('2d', {willReadFrequently: true});
  cx.drawImage(bmp, 0, 0); bmp.close && bmp.close();
  const d = cx.getImageData(0, 0, n, n).data, el = new Float32Array(n * n);
  for (let i = 0; i < el.length; i++) el[i] = d[i * 4] * 256 + d[i * 4 + 1] + d[i * 4 + 2] / 256 - 32768;
  return VT.net(el, n);
}
// altituds d'un tros de 512 punts: del model detallat o, si no pot ser, del de ~30 m
async function heights(P, x, y) {
  try { return {el: await pixels(MTH(P - 1, x, y), T5), fi: true}; } catch (e) {}
  const el = new Float32Array(T5 * T5);
  if (P === 12) {
    // sense connexió, amb els trossos detallats que s'han baixat amb el mapa
    try {
      const q = await Promise.all([0, 1, 2, 3].map(k => pixels(MTH(12, x * 2 + (k & 1), y * 2 + (k >> 1)), T5)));
      q.forEach((a, k) => { const ox = (k & 1) * 256, oy = (k >> 1) * 256; for (let j = 0; j < 256; j++) for (let i = 0; i < 256; i++) { const o = j * 2 * T5 + i * 2; el[(oy + j) * T5 + ox + i] = (a[o] + a[o + 1] + a[o + T5] + a[o + T5 + 1]) / 4; } });
      return {el, fi: true};
    } catch (e) {}
    const q = await Promise.all([0, 1, 2, 3].map(k => pixels(DEM(x * 2 + (k & 1), y * 2 + (k >> 1)), 256)));
    q.forEach((a, k) => { const ox = (k & 1) * 256, oy = (k >> 1) * 256; for (let j = 0; j < 256; j++) el.set(a.subarray(j * 256, j * 256 + 256), (oy + j) * T5 + ox); });
  } else {
    const a = await pixels(DEM(x, y), 256);
    for (let j = 0; j < T5; j++) for (let i = 0; i < T5; i++) el[j * T5 + i] = bil(a, (i - .5) / 2, (j - .5) / 2, false, 256);
  }
  return {el, fi: false};
}
const dem = new Map();
function demTile(P, x, y) {
  const k = P + '/' + x + '/' + y, had = dem.get(k);
  // un tros del model antic es torna a provar al cap d'un minut, per si ja hi ha connexió
  if (had && !(had.vell && navigator.onLine && Date.now() - had.vell > 6e4)) { dem.delete(k); dem.set(k, had); return had.p; }
  const ent = {vell: 0};
  ent.p = (async () => {
    const {el, fi} = await heights(P, x, y); if (!fi) ent.vell = Date.now();
    // pendent (graus) i orientació (cap on mira el vessant, 0 = nord) amb diferències centrades
    const n = T5, sl = new Float32Array(n * n), G = 1 / rad;
    for (let j = 0; j < n; j++) {
      const m = 40075016.686 * Math.cos(tileLat(y + (j + .5) / n, P - 1) * rad) / (256 * 2 ** P);
      const j0 = j ? j - 1 : 0, j1 = j < n - 1 ? j + 1 : n - 1;
      for (let i = 0; i < n; i++) {
        const i0 = i ? i - 1 : 0, i1 = i < n - 1 ? i + 1 : n - 1;
        const gx = (el[j * n + i1] - el[j * n + i0]) / ((i1 - i0) * m), gy = (el[j1 * n + i] - el[j0 * n + i]) / ((j1 - j0) * m);
        sl[j * n + i] = Math.atan(Math.sqrt(gx * gx + gy * gy)) * G;
      }
    }
    // l'orientació només es calcula si algú la demana: per al pendent no cal
    let as = null; return {el, sl, fi, get as() { if (as) return as; as = new Float32Array(n * n); for (let j = 0; j < n; j++) { const j0 = j ? j - 1 : 0, j1 = j < n - 1 ? j + 1 : n - 1; for (let i = 0; i < n; i++) { const i0 = i ? i - 1 : 0, i1 = i < n - 1 ? i + 1 : n - 1; as[j * n + i] = (Math.atan2(-(el[j * n + i1] - el[j * n + i0]) / (i1 - i0), (el[j1 * n + i] - el[j0 * n + i]) / (j1 - j0)) * G + 360) % 360; } } return as; }};
  })();
  ent.p.catch(() => { if (dem.get(k) === ent) dem.delete(k); });
  dem.set(k, ent);
  while (dem.size > ((self.navigator?.deviceMemory || 0) >= 6 ? 40 : 26)) dem.delete(dem.keys().next().value);
  return ent.p;
}
// valor interpolat d'un dels tres camps en un punt
async function sample(lat, lon, f) { const [t, px, py] = await at(lat, lon); return bil(t[f], px, py, f === 'as'); }
async function at(lat, lon) {
  const N = 256 * 2 ** 13, X = mx(lon) * N - .5, Y = my(lat) * N - .5;
  const tx = Math.floor((X + .5) / T5), ty = Math.floor((Y + .5) / T5);
  return [await demTile(13, tx, ty), X - tx * T5, Y - ty * T5];
}
function bil(a, px, py, circ, n = T5) {
  px = Math.max(0, Math.min(n - 1, px)); py = Math.max(0, Math.min(n - 1, py));
  const i = Math.min(n - 2, Math.floor(px)), j = Math.min(n - 2, Math.floor(py)), u = px - i, v = py - j;
  const a0 = a[j * n + i], a1 = a[j * n + i + 1], a2 = a[(j + 1) * n + i], a3 = a[(j + 1) * n + i + 1], w0 = (1 - u) * (1 - v), w1 = u * (1 - v), w2 = (1 - u) * v, w3 = u * v;
  if (circ) { const s = Math.sin(a0 * rad) * w0 + Math.sin(a1 * rad) * w1 + Math.sin(a2 * rad) * w2 + Math.sin(a3 * rad) * w3, c = Math.cos(a0 * rad) * w0 + Math.cos(a1 * rad) * w1 + Math.cos(a2 * rad) * w2 + Math.cos(a3 * rad) * w3; return (Math.atan2(s, c) / rad + 360) % 360; }
  return a0 * w0 + a1 * w1 + a2 * w2 + a3 * w3;
}
// trossos de relleu que calen per pintar un tros de mapa, i com passar d'un punt del mapa al del relleu
async function under(z, x, y) {
  const P = z >= 13 ? 13 : 12, s = 2 ** (P - z), r = s * 256 / T5, need = new Map();
  for (let a = Math.floor(x * r); a <= Math.floor((x + 1) * r - 1e-9); a++) for (let b = Math.floor(y * r); b <= Math.floor((y + 1) * r - 1e-9); b++) need.set(a * 1e6 + b, demTile(P, a, b));
  const T = new Map(); for (const [k, p] of need) T.set(k, await p.catch(() => null));
  return {s, cap: ![...T.values()].some(Boolean), get: (i, j) => {
    const X = (x * 256 + i + .5) * s - .5, Y = (y * 256 + j + .5) * s - .5, tx = Math.floor((X + .5) / T5), ty = Math.floor((Y + .5) / T5);
    return [T.get(tx * 1e6 + ty), X - tx * T5, Y - ty * T5];
  }};
}
// alçada de cada píxel d'un tros de mapa (sense relleu: null)
async function alcades(z, x, y) {
  const U = await under(z, x, y); if (U.cap) return null; const E = new Float32Array(65536);
  for (let j = 0; j < 256; j++) for (let i = 0; i < 256; i++) { const [t, lx, ly] = U.get(i, j); E[j * 256 + i] = t ? bil(t.el, lx, ly) : NaN; } return E;
}
async function elevations(pts) {
  const out = new Float32Array(pts.length);
  for (let i = 0; i < pts.length; i++) { try { out[i] = await sample(pts[i][0], pts[i][1], 'el'); } catch (e) { out[i] = NaN; } }
  return out;
}

/* ---------- capes de pendent i d'orientació ---------- */
// colors habituals de les capes de pendent per a esquí de muntanya
const SLOPE = [[27, [245, 225, 74, 200]], [30, [255, 160, 30, 215]], [35, [255, 59, 48, 225]], [40, [192, 58, 217, 230]], [45, [74, 74, 232, 235]], [50, [31, 31, 143, 240]]];
const ASPECT = [[76, 110, 245], [21, 170, 191], [64, 192, 87], [250, 176, 5], [253, 126, 20], [250, 82, 82], [190, 75, 219], [121, 80, 242]];
async function slopeTile(z, x, y, kind) {
  const img = new ImageData(256, 256), px = img.data, U = await under(z, x, y), s = U.s;
  if (U.cap) throw new Error('sense relleu');
  const f = kind === 'aspect' ? 'as' : 'sl', near = (a, lx, ly) => a[Math.max(0, Math.min(T5 - 1, Math.round(ly))) * T5 + Math.max(0, Math.min(T5 - 1, Math.round(lx)))];
  for (let j = 0; j < 256; j++) for (let i = 0; i < 256; i++) {
    const [t, lx, ly] = U.get(i, j); if (!t) continue;
    const sl = s >= 1 ? near(t.sl, lx, ly) : bil(t.sl, lx, ly);
    const o = (j * 256 + i) * 4;
    if (f === 'sl') {
      let c = null; for (const [lim, col] of SLOPE) if (sl >= lim) c = col;
      if (c) { px[o] = c[0]; px[o + 1] = c[1]; px[o + 2] = c[2]; px[o + 3] = c[3]; }
    } else if (sl >= 20) {
      const a = s >= 1 ? near(t.as, lx, ly) : bil(t.as, lx, ly, true), c = ASPECT[Math.round(a / 45) % 8];
      px[o] = c[0]; px[o + 1] = c[1]; px[o + 2] = c[2]; px[o + 3] = 190;
    }
  }
  const cv = new OffscreenCanvas(256, 256); cv.getContext('2d').putImageData(img, 0, 0);
  return imDe(cv, img);
}

/* ---------- risc segons el butlletí i el pendent (mètode de reducció gràfic, simplificat) ----------
   Límit de pendent segons el grau de perill: 1 → 40°, 2 → 35° a les orientacions i cotes del problema (40° a la resta),
   3 → 30° (35°), 4 → 25° (30°), 5 → 20°. En vermell, terreny per sobre del límit; en taronja, a menys de 5° del límit. */
let AVD = null;
const SECT = {N: 0, NE: 1, E: 2, SE: 3, S: 4, SW: 5, W: 6, NW: 7};
function setAv(d) {
  if (d && d.regs === 1 && AVD) { for (const r of AVD.regs) r.info = d.data[r.id] || null; return; }
  AVD = null; if (!d || !d.regs || d.regs === 1) return;
  const regs = d.regs.map(r => {
    let a = 1, b = 1, c = 0, e = 0;
    for (const ring of r.rings) for (const [la, lo] of ring) { const X = mx(lo), Y = my(la); if (X < a) a = X; if (X > c) c = X; if (Y < b) b = Y; if (Y > e) e = Y; }
    return {id: r.id, rings: r.rings, bb: [a, b, c, e], info: d.data[r.id] || null};
  });
  AVD = {regs};
}
function inRing(la, lo, ring) { let c = false; for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) { const [yi, xi] = ring[i], [yj, xj] = ring[j]; if ((yi > la) !== (yj > la) && lo < (xj - xi) * (la - yi) / (yj - yi) + xi) c = !c; } return c; }
const MARGE = 100, RISC = [[250, 220, 60, 165], [255, 140, 0, 185], [225, 30, 45, 215], [110, 10, 95, 230]];
function limitFor(info, el, as) {
  if (!info || !info.rr.length) return Infinity;
  let lv = -1;
  // el canvi de nivell no és una ratlla: des de MARGE metres per sota de la cota ja compta el nivell de dalt (i al revés)
  for (const r of info.rr) if ((r.lo == null || el >= r.lo - MARGE) && (r.hi == null || el < r.hi + MARGE)) lv = Math.max(lv, r.v);
  if (lv < 0) lv = Math.max(...info.rr.map(r => r.v));
  if (lv <= 0) return Infinity;
  const sec = Math.round(as / 45) % 8;
  const core = info.pr.some(p => (!p.a.length || p.a.includes(sec)) && (p.lo == null || el >= p.lo - MARGE) && (p.hi == null || el < p.hi + MARGE));
  return lv >= 5 ? 20 : lv === 4 ? (core ? 25 : 30) : lv === 3 ? (core ? 30 : 35) : lv === 2 ? (core ? 35 : 40) : 40;
}
async function riskTile(z, x, y) {
  const img = new ImageData(256, 256), px = img.data;
  if (AVD) {
    const N = 2 ** z, x0 = x / N, x1 = (x + 1) / N, y0 = y / N, y1 = (y + 1) / N;
    const regs = AVD.regs.map((r, i) => [r, i]).filter(([r]) => r.bb[0] < x1 && r.bb[2] > x0 && r.bb[1] < y1 && r.bb[3] > y0);
    if (regs.length) {
      // zones rasteritzades al tros: vermell i verd són l'índex de la zona i el blau el comprova
      // (a la ratlla entre dues zones els colors es barregen: allà es mira punt per punt en quina zona cau)
      const codi = i => (i * 37 + 91) & 255;
      const rc = new OffscreenCanvas(256, 256), rx = rc.getContext('2d', {willReadFrequently: true});
      for (const [r, i] of regs) {
        rx.fillStyle = `rgb(${i & 255},${i >> 8},${codi(i)})`; rx.beginPath();
        for (const ring of r.rings) ring.forEach(([la, lo], k) => { const X = (mx(lo) * N - x) * 256, Y = (my(la) * N - y) * 256; k ? rx.lineTo(X, Y) : rx.moveTo(X, Y); });
        rx.fill();
      }
      const ix = rx.getImageData(0, 0, 256, 256).data;
      const U = await under(z, x, y);
      for (let j = 0; j < 256; j++) for (let i = 0; i < 256; i++) {
        const o = (j * 256 + i) * 4; if (!ix[o + 3]) continue;
        const n = ix[o] + ix[o + 1] * 256; let reg = ix[o + 3] === 255 && codi(n) === ix[o + 2] ? AVD.regs[n] : null;
        if (!reg) { const la = tileLat(y + (j + .5) / 256, z), lo = (x + (i + .5) / 256) / N * 360 - 180; reg = regs.find(([r]) => r.rings.some(g => inRing(la, lo, g)))?.[0]; if (!reg) continue; }
        const [t, lx, ly] = U.get(i, j);
        // sense dades de relleu: punts grisos, perquè no sembli terreny segur
        if (!t) { if ((i & 15) < 3 && (j & 15) < 3) { px[o] = 70; px[o + 1] = 80; px[o + 2] = 92; px[o + 3] = 235; } continue; }
        const sl = bil(t.sl, lx, ly); if (sl < 20) continue;
        // zona sense butlletí vàlid: ratllat gris als pendents d'allau, perquè no sembli terreny segur
        if (!reg.info || !reg.info.rr.length) { if (sl >= 30 && ((i + j) & 7) < 4) { px[o] = 70; px[o + 1] = 80; px[o + 2] = 92; px[o + 3] = 235; } continue; }
        const lim = limitFor(reg.info, bil(t.el, lx, ly), bil(t.as, lx, ly, true));
        // quatre graons segons com de lluny és del límit d'avui
        const c = sl >= lim + 5 ? RISC[3] : sl >= lim ? RISC[2] : sl >= lim - 5 && sl >= 25 ? RISC[1] : sl >= lim - 10 && sl >= 25 ? RISC[0] : null;
        if (c) { px[o] = c[0]; px[o + 1] = c[1]; px[o + 2] = c[2]; px[o + 3] = c[3]; }
      }
    }
  }
  const cv = new OffscreenCanvas(256, 256); cv.getContext('2d').putImageData(img, 0, 0);
  return imDe(cv, img);
}
// 0 res, 1 a prop del límit, 2 per sobre, 3 pendent d'allau en una zona sense butlletí vàlid
function riskAt(la, lo, el, sl, as) {
  if (!AVD || !(sl >= 20)) return 0;
  const X = mx(lo), Y = my(la);
  const reg = AVD.regs.find(r => X >= r.bb[0] && X <= r.bb[2] && Y >= r.bb[1] && Y <= r.bb[3] && r.rings.some(g => inRing(la, lo, g)));
  if (!reg) return 0;
  if (!reg.info || !reg.info.rr.length) return sl >= 30 ? 3 : 0;
  const lim = limitFor(reg.info, el, as);
  return sl >= lim ? 2 : sl >= lim - 5 && sl >= 25 ? 1 : 0;
}

/* ---------- a quines hores hi toca el sol ----------
   Per a cada punt, cada 10 minuts: on és el sol, si alguna muntanya el tapa (fins a 14 km) i si el vessant hi mira. */
function solOn(la, lo, ms) {
  const n = ms / 864e5 - 10957.5, M = (357.529 + .98560028 * n) * rad, L = 280.459 + .98564736 * n, l = (L + 1.915 * Math.sin(M) + .02 * Math.sin(2 * M)) * rad, e = 23.439 * rad;
  const ra = Math.atan2(Math.cos(e) * Math.sin(l), Math.cos(l)), de = Math.asin(Math.sin(e) * Math.sin(l)), h = ((18.697374558 + 24.06570982441908 * n) * 15 + lo) * rad - ra, a = la * rad;
  const alt = Math.asin(Math.sin(a) * Math.sin(de) + Math.cos(a) * Math.cos(de) * Math.cos(h)); return [alt, Math.atan2(-Math.sin(h) * Math.cos(de), Math.sin(de) * Math.cos(a) - Math.cos(de) * Math.sin(a) * Math.cos(h))];
}
async function solHi(pts, t0) {
  const D = []; for (let d = 60; d < 14000; d *= 1.25) D.push(d); const out = [];
  for (const [la, lo, el0, as, sl] of pts) {
    const S = [], Q = [], kx = 111320 * Math.cos(la * rad); for (let m = 180; m < 1320; m += 10) { const [h, z] = solOn(la, lo, t0 + m * 6e4); if (h < .01) continue; S.push([m, h, z]); for (const d of D) Q.push([la + d * Math.cos(z) / 110540, lo + d * Math.sin(z) / kx]); }
    const E = Q.length ? await elevations([[la, lo], ...Q]) : [], e0 = E[0] > -100 ? E[0] : el0, H = []; S.forEach(([m, h, z], i) => {
      if (as != null && sl > 5) { const p = sl * rad; if (Math.sin(h) * Math.cos(p) + Math.cos(h) * Math.sin(p) * Math.cos(z - as * rad) < .05) return; }
      for (let k = 0; k < D.length; k++) { const e = E[1 + i * D.length + k]; if (e > -100 && e - e0 - 2 - D[k] * D[k] / 14.7e6 > D[k] * Math.tan(h)) return; } H.push(m); });
    // en períodes seguits; els forats de fins a 20 minuts no compten
    const T = []; for (const m of H) { const u = T[T.length - 1]; if (u && m - u[1] <= 30) u[1] = m; else T.push([m, m]); } out.push(T.map(([a, b]) => [a, b + 10]).filter(([a, b]) => b - a >= 30));
  }
  return out;
}

/* ---------- pendent al llarg d'una ruta ---------- */
const DIRS = ['N', 'NE', 'E', 'SE', 'S', 'SO', 'O', 'NO'];
async function terrain(lat, lon, brk) {
  const step = 20, out = {km: [], sl: [], cls: [0, 0, 0, 0], max: 0, cruxes: [], risk: [0, 0, 0], av: !!AVD, fi: true, falta: 0};
  let d = 0, carry = 0, run = null;
  const push = async (la, lo) => {
    let s = 0, a = 0, el = 0; try { const [t, px, py] = await at(la, lo); s = bil(t.sl, px, py); a = bil(t.as, px, py, true); el = bil(t.el, px, py); if (!t.fi) out.fi = false; } catch (e) { s = NaN; }
    out.km.push(d / 1000); out.sl.push(s);
    if (!isFinite(s)) { out.falta += step / 1000; return; }
    const rk = riskAt(la, lo, el, s, a); if (rk) out.risk[rk - 1] += step / 1000;
    out.cls[s >= 40 ? 3 : s >= 35 ? 2 : s >= 30 ? 1 : 0] += step / 1000;
    if (s > out.max) out.max = s;
    if (s >= 35) { if (!run) run = {k0: d / 1000, k1: d / 1000, max: s, a: [], lat: la, lon: lo, el}; run.k1 = d / 1000; if (s >= run.max) { run.max = s; run.lat = la; run.lon = lo; run.el = el; } run.a.push(a); }
    else if (run) { if (run.k1 - run.k0 >= .03) out.cruxes.push(run); run = null; }
  };
  for (let i = 1; i < lat.length; i++) {
    if (brk && brk[i]) continue;
    const kx = 111320 * Math.cos(lat[i] * rad), L = Math.hypot((lon[i] - lon[i - 1]) * kx, (lat[i] - lat[i - 1]) * 110540);
    let u = step - carry;
    while (u <= L) { const f = u / L; d += step; await push(lat[i - 1] + f * (lat[i] - lat[i - 1]), lon[i - 1] + f * (lon[i] - lon[i - 1])); u += step; }
    carry = L - (u - step);
  }
  if (run && run.k1 - run.k0 >= .03) out.cruxes.push(run);
  out.cruxes = out.cruxes.map(r => {
    const s = r.a.reduce((x, a) => x + Math.sin(a * rad), 0), c = r.a.reduce((x, a) => x + Math.cos(a * rad), 0);
    return {k0: r.k0, k1: r.k1, max: r.max, dir: DIRS[Math.round(((Math.atan2(s, c) / rad + 360) % 360) / 45) % 8], lat: r.lat, lon: r.lon, el: Math.round(r.el), as: Math.round((Math.atan2(s, c) / rad + 360) % 360)};
  }).sort((a, b) => b.max - a.max).slice(0, 8).sort((a, b) => a.k0 - b.k0);
  out.km = Float32Array.from(out.km); out.sl = Float32Array.from(out.sl);
  return out;
}

/* ---------- dificultat dels camins (OpenStreetMap, sac_scale) ---------- */
const SAC = {hiking: 1, mountain_hiking: 2, demanding_mountain_hiking: 3, alpine_hiking: 4, demanding_alpine_hiking: 5, difficult_alpine_hiking: 6};
const OVERPASS = ['https://overpass-api.de/api/interpreter', 'https://overpass.private.coffee/api/interpreter', 'https://maps.mail.ru/osm/tools/overpass/api/interpreter', 'https://overpass.kumi.systems/api/interpreter'];
const CELL = 0.05, TTL = 45 * 864e5;
const trailMem = new Map();
function enc2(pts) {
  let out = '', p0 = 0, p1 = 0;
  const put = d => { d = d < 0 ? ~(d << 1) : d << 1; while (d >= 0x20) { out += String.fromCharCode((0x20 | (d & 0x1f)) + 63); d >>= 5; } out += String.fromCharCode(d + 63); };
  for (const p of pts) { const a = Math.round(p.lat * 1e5), b = Math.round(p.lon * 1e5); put(a - p0); put(b - p1); p0 = a; p1 = b; }
  return out;
}
let ovQ = Promise.resolve(), ovI = 0;
function overpass(q) {
  // d'una en una, per no carregar els servidors (són gratuïts i compartits)
  const run = async () => {
    let last = null;
    for (let k = 0; k < OVERPASS.length; k++) {
      const u = OVERPASS[(ovI + k) % OVERPASS.length];
      try {
        const r = await fetch(u, {method: 'POST', body: 'data=' + encodeURIComponent(q), headers: {'Content-Type': 'application/x-www-form-urlencoded'}});
        if (r.ok) { ovI = (ovI + k) % OVERPASS.length; return await r.json(); }
        last = new Error('Overpass ' + r.status);
      } catch (e) { last = e; }
    }
    throw last || new Error('Overpass');
  };
  const p = ovQ.then(run, run); ovQ = p.catch(() => {}); return p;
}
async function trailCell(key, force) {
  if (trailMem.has(key) && !force) return trailMem.get(key);
  let c = await kvGet('trails2:' + key).catch(() => null);
  if (c && !force && (Date.now() - c.t < TTL || !navigator.onLine)) { trailMem.set(key, c.d); return c.d; }
  if (!navigator.onLine) return c ? c.d : null;
  const [cx, cy] = key.split('_').map(Number), s = (cy * CELL).toFixed(3), w = (cx * CELL).toFixed(3), n = ((cy + 1) * CELL).toFixed(3), e = ((cx + 1) * CELL).toFixed(3);
  // camins + quins formen part d'un itinerari senyalitzat (GR, PR, SL, rutes de BTT…)
  const q = `[out:json][timeout:50];(way["highway"~"^(path|track|bridleway|steps)$"](${s},${w},${n},${e});way["highway"="footway"]["sac_scale"](${s},${w},${n},${e}););out tags geom;rel(bw)["route"~"^(hiking|foot|mtb|bicycle)$"]->.r;way(r.r)(${s},${w},${n},${e});out ids;`;
  try {
    const j = await overpass(q), d = [], routed = new Set();
    for (const el of j.elements || []) if (el.type === 'way' && !el.geometry) routed.add(el.id);
    for (const el of j.elements || []) {
      if (!el.geometry || el.geometry.length < 2) continue;
      const t = el.tags || {}, sac = SAC[t.sac_scale] || 0;
      if (t.access === 'private' || t.foot === 'no') continue;
      // freqüentació aproximada: 3 itinerari senyalitzat, 2 traça ben visible, 1 traça intermitent, -1 gairebé no es veu, 0 sense dades
      const vis = t.trail_visibility, pop = routed.has(el.id) || /^(red|blue|yellow|white)/.test(t['osmc:symbol'] || '') ? 3 : vis === 'excellent' || vis === 'good' ? 2 : vis === 'intermediate' ? 1 : vis === 'bad' || vis === 'horrible' || vis === 'no' ? -1 : 0;
      // 1-6 = escala SAC, 0 = camí sense escala, 9 = pista
      d.push([sac || (t.highway === 'track' ? 9 : 0), enc2(el.geometry), pop]);
    }
    await kvSet('trails2:' + key, {t: Date.now(), d}).catch(() => {});
    trailMem.set(key, d); return d;
  } catch (e) { return c ? c.d : null; }
}
/* El relleu del 3D: el mateix del mapa (els trossos vistos ja són al mòbil). On no n'hi ha de tan detallat, el del tros de sobre, ampliat */
const D3N = new Set(), D3P = new Map();
async function dem3(z, x, y) {
  const k = z + '/' + x + '/' + y, pare = (z - 1) + '/' + (x >> 1) + '/' + (y >> 1);
  if (!D3N.has(k) && !(z > 12 && D3N.has(pare))) try { return await (await getResp(MTH(z, x, y))).arrayBuffer(); } catch (e) { if (z < 1) throw e; if (e.status === 404 || /404/.test(e.message)) D3N.add(k); }
  else D3N.add(k);
  for (let n = 1; n <= Math.min(z, 6); n++) {
    const q = [z - n, x >> n, y >> n], c = q.join('/'); if (D3N.has(c)) continue; let p = D3P.get(c); if (!p) { p = pixels(MTH(...q), 512); D3P.set(c, p); p.catch(() => D3P.delete(c)); if (D3P.size > 8) D3P.delete(D3P.keys().next().value); }
    let E; try { E = await p; } catch (e) { continue; }
    const f = 1 / 2 ** n, ox = (x - (q[1] << n)) * 512 * f, oy = (y - (q[2] << n)) * 512 * f, im = new ImageData(512, 512), d = im.data;
    for (let j = 0; j < 512; j++) { const v = Math.max(0, Math.min(510.999, oy + (j + .5) * f - .5)), a = v | 0, g = v - a; for (let i = 0; i < 512; i++) { const u = Math.max(0, Math.min(510.999, ox + (i + .5) * f - .5)), b = u | 0, h = u - b, m = a * 512 + b, e = (E[m] * (1 - h) + E[m + 1] * h) * (1 - g) + (E[m + 512] * (1 - h) + E[m + 513] * h) * g + 32768, o = (j * 512 + i) * 4; d[o] = e >> 8; d[o + 1] = e & 255; d[o + 2] = (e % 1) * 256; d[o + 3] = 255; } }
    return createImageBitmap(im, {premultiplyAlpha: 'none', colorSpaceConversion: 'none'});
  }
  throw new Error('sense relleu');
}
async function trails(keys, force) {
  for (const k of keys) {
    const d = await trailCell(k, force);
    self.postMessage({ev: 'trails', key: k, d});
  }
  return true;
}

// aquest tros de relleu ja és al mòbil? (d'un mapa baixat o perquè ja s'ha vist)
const demLocal = async (z, x, y) => { try { const n = 2 ** z; if (PK.te(Math.atan(Math.sinh(Math.PI * (1 - 2 * (y + .5) / n))) / rad, (x + .5) / n * 360 - 180)) return true; return await VT.te('dem', z, x, y); } catch (e) { return false; } };
/* corbes de nivell, calculades aquí a partir del relleu (del paquet, del mapa baixat o de la xarxa) */
let corbesM = null;
const CORB = {10: [100, 500], 12: [50, 250], 13: [20, 100]};
const corbesC = new Map();   // els trossos que s'estan dibuixant: entre ells, les línies quadren
async function corbes(z, x, y, lent) {
  corbesM = corbesM || new mlcontour.LocalDemManager({demUrlPattern: 'https://tiles.mapterhorn.com/{z}/{x}/{y}.webp', cacheSize: 40, encoding: 'terrarium', maxzoom: 12, timeoutMs: 15000, getTile: async url => ({data: await (await getResp(url)).blob()})}); if (!corbesM.nou) { corbesM.nou = true; const fd = corbesM.fetchDem.bind(corbesM), de = (z, x, y, o) => { const m = Math.max(0, Math.min(z - (o || 0), 12)), k = z - m; return m + '/' + (x >> k) + '/' + (y >> k); }; corbesM.fetchDem = async (z, x, y, o, c, t) => { const k = de(z, x, y, o.overzoom), q = k.split('/'); return k === o.centre || corbesC.has(k) || await demLocal(+q[0], +q[1], +q[2]) ? fd(z, x, y, o, c, t) : undefined; }; corbesM.de = de; }
  const k = Object.keys(CORB).map(Number).filter(q => q <= z).pop(); if (!k) return new ArrayBuffer(0);
  const ov = lent && z > 10 ? z - Math.min(z, 12) + 1 : 0, centre = corbesM.de(z, x, y, ov); corbesC.delete(centre); corbesC.set(centre, 1); if (corbesC.size > 60) corbesC.delete(corbesC.keys().next().value); await new Promise(f => setTimeout(f, 25));   // així els que es demanen alhora ja hi són tots
  const r = await corbesM.fetchContourTile(z, x, y, {centre, levels: CORB[k], multiplier: 1, elevationKey: 'ele', levelKey: 'level', contourLayer: 'contours', overzoom: ov, extent: 4096, buffer: 1}, new AbortController());
  return r.arrayBuffer;
}

/* ---------- el sol a cada cascada ----------
   El punt d'una via sovint és al pàrquing o a mitja vall. Es busca on és la paret: pendent fort, mirant cap on diu la ressenya, a l'alçada de la via, a prop del punt i on s'ajunta l'aigua.
   Com que no se sap al metre, es fa amb 24 llocs possibles, cadascun amb el seu horitzó fins a 40 km.
   Provat amb 120 vies ben situades i mogudes a posta uns 290 m: l'error de les hores de sol baixa de 0,9 a 0,3 hores. */
async function gelSol(la, lo, ori, cim, des, lloc, ma, ep) {
  const KY = 110574, kx = 111320 * Math.cos(la * rad), R = 800, P = 10, n = 2 * R / P + 1, caixa = km => [la - km * 1e3 / KY, lo - km * 1e3 / kx, la + km * 1e3 / KY, lo + km * 1e3 / kx];
  const [F0, F1, F2] = await Promise.all([[lloc ? 1 : 2.9, 12], ...(lloc ? [] : [[11, 10], [42, 8]])].map(([k, z]) => taca(z, ...caixa(k)))); if (!F0.te || F0.falta > .5) throw new Error('sense relleu');
  const al = (F, a, o) => F(mx(o) * F.N, my(a) * F.N), E0 = new Float32Array(n * n), E = new Float32Array(n * n); for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) E0[j * n + i] = al(F0, la + (R - j * P) / KY, lo + (i * P - R) / kx);
  // una mica suavitzat: els esglaons del relleu no són parets
  const K = [1, 2, 1], q = (i, j) => E0[Math.max(0, Math.min(n - 1, j)) * n + Math.max(0, Math.min(n - 1, i))]; for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { let s = 0; for (let a = 0; a < 3; a++) for (let b = 0; b < 3; b++) s += K[a] * K[b] * q(i + a - 1, j + b - 1); E[j * n + i] = s / 16; }
  // quanta terra desguassa a cada casella
  const O = Array.from({length: n * n}, (_, k) => k).filter(k => E[k] === E[k]).sort((a, b) => E[b] - E[a]), A = new Float32Array(n * n).fill(1); for (const k of O) { const i = k % n, j = k / n | 0; let b = 0, t = -1; for (let y = -1; y < 2; y++) for (let x = -1; x < 2; x++) { if (!x && !y || i + x < 0 || j + y < 0 || i + x >= n || j + y >= n) continue; const d = (E[k] - E[k + y * n + x]) / (x && y ? 1.414 : 1); if (d > b) { b = d; t = k + y * n + x; } } if (t >= 0) A[t] += A[k]; }
  const C = [0, 1, 2, 3, 4, 5, 6, 7].filter(b => ori >> b & 1).map(b => b * 45), T = [], V2 = ma ? 2 * Math.max(25, Math.min(220, ma * .7)) ** 2 : 125e3, hi = ma ? ep && ep + 50 : cim && cim + 40, lw = ma ? ep && ep - 70 : cim && cim - 40 - (des || 120);
  for (let j = 1; j < n - 1; j++) for (let i = 1; i < n - 1; i++) {
    const k = j * n + i, gx = (E[k + 1] - E[k - 1]) / (2 * P), gy = (E[k - n] - E[k + n]) / (2 * P), sl = Math.atan(Math.hypot(gx, gy)) / rad, as = (Math.atan2(-gx, -gy) / rad + 360) % 360, dx = i * P - R, dy = R - j * P; if (sl !== sl) continue;
    let l = -(dx * dx + dy * dy) / V2 + Math.log(1 / (1 + Math.exp(-(sl - 45) / 4)) + 1e-4) + .25 * Math.log(A[k]); if (C.length) l += Math.max(-6, ...C.map(o => -((Math.max(0, Math.abs((as - o + 540) % 360 - 180) - 15) / 35) ** 2) / 2)); if (hi) l -= (Math.max(0, E[k] - hi, lw - E[k]) / 60) ** 2 / 2; T.push([l, k, sl, as]);
  }
  T.sort((a, b) => b[0] - a[0]); T.length = Math.min(400, T.length); if (!T.length) throw new Error('sense relleu'); const W = T.map(t => Math.exp(t[0] - T[0][0])), sw = W.reduce((a, b) => a + b, 0), m = [0, 0, 0, 0, 0, 0]; T.forEach(([, k, sl, as], h) => { const w = W[h] / sw; m[0] += w * ((k % n) * P - R); m[1] += w * (R - (k / n | 0) * P); m[2] += w * E[k]; m[3] += w * sl; m[4] += w * Math.sin(as * rad); m[5] += w * Math.cos(as * rad); });
  let dis = 0; T.forEach(([, k], h) => { dis += W[h] / sw * (((k % n) * P - R - m[0]) ** 2 + (R - (k / n | 0) * P - m[1]) ** 2); });
  const on = {la: la + m[1] / KY, lo: lo + m[0] / kx, e: Math.round(m[2]), s: Math.round(m[3]), a: Math.round((Math.atan2(m[4], m[5]) / rad + 360) % 360), inc: Math.round(Math.sqrt(dis))}; if (lloc) return on;
  const L = []; let ac = 0, h = 0; for (let g = 0; g < 24; g++) { while (h < T.length - 1 && ac + W[h] / sw < (g + .5) / 24) ac += W[h++] / sw; const u = L.find(x => x.h === h); if (u) u.n++; else L.push({h, n: 1}); }
  const D = []; for (let d = 40; d < 2000; d += 25) D.push([d, 0]); for (let d = 2000; d < 41000; d *= 1.06) D.push([d, d < 9500 ? 1 : 2]); const FF = [F0, F1, F2];
  const M = L.map(x => { const [, k, , as] = T[x.h], a0 = la + (R - (k / n | 0) * P) / KY, o0 = lo + ((k % n) * P - R) / kx, e0 = E[k] + 3, H = []; for (let z = 0; z < 360; z += 3) { const s = Math.sin(z * rad), c = Math.cos(z * rad); let b = -9; for (const [d, f] of D) { const e = al(FF[f], a0 + d * c / KY, o0 + d * s / kx); if (e === e) b = Math.max(b, Math.atan2(e - e0 - d * d / 14.7e6, d) / rad); } H.push(Math.round(b * 10) / 10); } return {n: x.n, a: Math.round(as), H}; });
  return {la: la + m[1] / KY, lo: lo + m[0] / kx, e: Math.round(m[2]), s: Math.round(m[3]), a: Math.round((Math.atan2(m[4], m[5]) / rad + 360) % 360), inc: Math.round(Math.sqrt(dis)), M};
}
/* Les hores de sol d'un dia en aquests llocs: cada 10 minuts, hi toca si hi toca a la meitat o més. La paret, a 75° */
const GP_ = 75 * rad;
function gelHores(G, t0) {
  const S = []; let N = 0; for (const x of G.M) N += x.n;
  for (let m = 300; m < 1320; m += 10) { const [h, z] = solOn(G.la, G.lo, t0 + m * 6e4); if (h < .0087) continue; const zd = ((z / rad % 360) + 360) % 360 / 3, i = Math.floor(zd), w = zd - i; let c = 0; for (const x of G.M) { const o = x.H[i % 120] * (1 - w) + x.H[(i + 1) % 120] * w; if (h / rad > o && Math.sin(h) * Math.cos(GP_) + Math.cos(h) * Math.sin(GP_) * Math.cos(z - x.a * rad) > .05) c += x.n; } S.push([m, c / N]); }
  const T = []; for (const [m, c] of S) { if (c < .5) continue; const u = T[T.length - 1]; if (u && m - u[1] <= 20) u[1] = m; else T.push([m, m]); }
  return {T: T.map(([a, b]) => [a, b + 10]).filter(([a, b]) => b - a >= 20), h: S.reduce((s, x) => s + x[1], 0) / 6};
}
/* ---------- relleu a escala petita: per a l'horitzó i per a la imatge de compartir ---------- */
const gros = new Map();
function grosT(z, x, y) { const k = z + '/' + x + '/' + y; let p = gros.get(k); if (!p) { p = pixels(MTH(z, x, y), T5).catch(() => { gros.delete(k); return null; }); gros.set(k, p); if (gros.size > 90) gros.delete(gros.keys().next().value); } return p; }
// carrega els trossos que toquen un requadre i torna una funció immediata: altitud en un punt
async function taca(z, s, w, n, e) {
  const N = 2 ** z, x0 = Math.floor(mx(w) * N), x1 = Math.floor(mx(e) * N), y0 = Math.floor(my(n) * N), y1 = Math.floor(my(s) * N), nx = x1 - x0 + 1, T = await Promise.all(Array.from({length: nx * (y1 - y0 + 1)}, (_, i) => grosT(z, x0 + i % nx, y0 + Math.floor(i / nx))));
  const f = (X, Y) => { const tx = Math.floor(X), ty = Math.floor(Y); if (tx < x0 || tx > x1 || ty < y0 || ty > y1) return NaN; const a = T[(ty - y0) * nx + tx - x0]; if (!a) return NaN; const px = (X - tx) * T5 - .5, py = (Y - ty) * T5 - .5; if (px >= 0 && py >= 0 && px < T5 - 1 && py < T5 - 1) return bil(a, px, py);
    // a la vora entre dos trossos s'agafen punts de tots dos: si no, es veu una ratlla
    const i = Math.floor(px), j = Math.floor(py), u = px - i, v = py - j, q = (p, r) => { const dx = p < 0 ? -1 : p >= T5 ? 1 : 0, dy = r < 0 ? -1 : r >= T5 ? 1 : 0, nx_ = tx + dx - x0, ny_ = ty + dy - y0, b = nx_ < 0 || nx_ >= nx || ny_ < 0 || ny_ > y1 - y0 ? null : T[ny_ * nx + nx_]; return b ? b[(r - dy * T5) * T5 + p - dx * T5] : a[Math.max(0, Math.min(T5 - 1, r)) * T5 + Math.max(0, Math.min(T5 - 1, p))]; };
    return (q(i, j) * (1 - u) + q(i + 1, j) * u) * (1 - v) + (q(i, j + 1) * (1 - u) + q(i + 1, j + 1) * u) * v; };
  f.N = N; f.te = T.some(Boolean); f.falta = T.filter(t => !t).length / T.length; return f;
}
/* Es veu de debò? El relleu gruixut fa les carenes més baixes i els cims de darrere hi «passaven»: de cada dos noms, un era tapat.
   Aquí es repassa cada cim amb el relleu fi, però només als llocs del camí que el podrien tapar. Torna quants radiants en sobresurten (negatiu: tapat).
   El que tapa compta si és una altra muntanya. Una carena del mateix cim, gairebé igual d'alta, no l'amaga: és el que se'n veu */
// a prop, ni el GPS ni el relleu afinen al metre: fins a 5 m de marge, que s'acaba al quilòmetre. Si no, un sotrac al davant teu tapava muntanyes
const folga = d => 5 * Math.max(0, 1 - d);
const FI = [[1.5, 14], [4, 13], [8, 12], [25, 11], [999, 10]];
async function finsOn(lat, lon, ull, alt, C, el, D) {
  const KY = 110.54, mal = new Set(), R = [], ang = (e, d) => (e - ull - d * d * 1e6 * .87 / 12742000) / (d * 1000), err = d => d < 4 ? 14 : d < 16 ? 70 : 140;
  const q1 = (t, X, Y) => bil(t, Math.max(0, Math.min(T5 - 1.001, X * T5 - .5)), Math.max(0, Math.min(T5 - 1.001, Y * T5 - .5)));
  // els ulls, a l'alçada de debò: arran d'una carena, cinc metres de més ja fan veure què hi ha a l'altra banda
  for (const Z of [14, 13]) { const X = mx(lon) * 2 ** Z, Y = my(lat) * 2 ** Z, t = await grosT(Z, Math.floor(X), Math.floor(Y)); if (t) { ull = Math.max(q1(t, X - Math.floor(X), Y - Math.floor(Y)), alt || 0) + 2; break; } }
  const un = async ([i, az, g0, d, e0_]) => {
    const g = ang(e0_, d);
    const z = az * rad, sx = Math.sin(z), cy = Math.cos(z), marge = Math.max(.08, Math.min(.7, d * .02)), seu = d - Math.max(marge, Math.min(1.6, d * .1)), tol = 40 / (d * 1000); let m = -9, mp = -9;
    // els primers 50 m no compten: el GPS no afina tant
    for (let k = 0; k < D.length && D[k] < d - marge; k++) {
      if (D[k + 1] <= .05) continue; const a = Math.max(.05,D[k]), b = Math.min(D[k + 1] ?? d, d - marge), e = el((a + b) / 2, sx, cy), e0 = el(a, sx, cy), al = Math.max(e === e ? e : -1e9, e0 === e0 ? e0 : -1e9); if (al < -1e8 || ang(al + err(a), a) < Math.max(g - .002, a > seu ? mp : m)) continue;
      const Z = FI.find(f => a < f[0])[1], N = 2 ** Z, pas = 40075 * Math.cos(lat * rad) / N / T5 / 1.2; let algun = false;
      for (let s = a; s < b; s += pas) { const la = lat + s * cy / KY, lo = lon + s * sx / (111.32 * Math.cos((lat + s * cy / KY / 2) * rad)), X = mx(lo) * N, Y = my(la) * N, ct = Z + '/' + Math.floor(X) + '/' + Math.floor(Y), t = mal.has(ct) ? null : await grosT(Z, Math.floor(X), Math.floor(Y)); if (!t) { mal.add(ct); break; } algun = true; const v = ang(q1(t, X - Math.floor(X), Y - Math.floor(Y)) - folga(s), s); if (s > seu) { if (v > mp) mp = v; } else if (v > m) m = v; if (m > g + .001 || mp > g + tol) return [i, az, g0, d, -1]; }
      if (!algun) { const v = ang(al - folga(a), a); if (a > seu) mp = Math.max(mp, v); else m = Math.max(m, v); }   // sense el relleu fi (sense connexió), el que hi hagi
    }
    // tapat a mitges per la seva pròpia carena: només si és el més alt d'allà. Els altres noms del mateix massís sobren
    if (g - mp <= .0015 && C.some(q => q[0] !== i && q[4] > e0_ && Math.hypot((q[3] * Math.cos((q[1] - az) * rad)) - d, q[3] * Math.sin((q[1] - az) * rad)) < 1.6)) return [i, az, g0, d, -1];
    return [i, az, g0, d, g - m];
  };
  const L = [...C].sort((a, b) => a[1] - b[1]); let n = 0; await Promise.all(Array.from({length: 6}, async () => { while (n < L.length) { const k = n++; R[k] = await un(L[k]); } })); return R;
}
/* Què es veu des d'un punt: l'horitzó cada quart de grau, en quatre plans de distància, i els cims que no queden tapats */
async function horitzo(lat, lon, alt, P, km = 80) {
  const KY = 110.54, KX = 111.32 * Math.cos(lat * rad), caixa = km => [lat - km / KY, lon - km / KX, lat + km / KY, lon + km / KX];
  const Z = [[4, 12], [16, 10], [80, 9], ...(km > 80 ? [[km, 7]] : [])], F = []; for (const [km, z] of Z) { const [s, w, n, e] = caixa(km + .5); F.push(await taca(z, s, w, n, e)); }
  if (!F[0].te && !F[1].te) throw new Error('sense relleu');
  const el = (d, sx, cy) => { const q = d < 4 ? 0 : d < 16 ? 1 : d < 80 ? 2 : 3, la = lat + d * cy / KY, lo = lon + d * sx / (111.32 * Math.cos((lat + d * cy / KY / 2) * rad)); let e = F[q](mx(lo) * F[q].N, my(la) * F[q].N); if (e !== e && q) e = F[q - 1](mx(lo) * F[q - 1].N, my(la) * F[q - 1].N); return e; };
  let terra = el(0, 0, 0); if (terra !== terra) terra = alt || 0; for (const [x, y] of [[.012, 0], [-.012, 0], [0, .012], [0, -.012]]) { const e = F[0](mx(lon + x / KX) * F[0].N, my(lat + y / KY) * F[0].N); if (e > terra) terra = e; } const ull = Math.max(terra, alt || 0) + 2;
  const ang = (e, d) => (e - ull - d * d * 1e6 * .87 / 12742000) / (d * 1000), D = []; for (let d = .04; d < km; d += Math.max(.02, d * .009)) D.push(d);
  const NA = 1440, B = [2.5, 8, 22, km], H = B.map(() => new Float32Array(NA).fill(-9));
  for (let a = 0; a < NA; a++) { const z = a * .25 * rad, sx = Math.sin(z), cy = Math.cos(z); for (const d of D) { const e = el(d, sx, cy); if (e !== e) continue; const g = ang(e, d), q = d < B[0] ? 0 : d < B[1] ? 1 : d < B[2] ? 2 : 3; if (g > H[q][a]) H[q][a] = g; } }
  const vis = [];
  for (const [i, la, lo, e] of P) {
    const dy = (la - lat) * KY, dx = (lo - lon) * 111.32 * Math.cos((la + lat) / 2 * rad), d = Math.hypot(dx, dy); if (d < .15 || d > km || (d > 80 && e < 1500)) continue;
    const g = ang(e, d), sx = dx / d, cy = dy / d, marge = Math.max(.06, d * .02); let tapa = false; for (const q of D) { if (q > d - marge) break; if (ang(el(q, sx, cy) - folga(q), q) > g + .0012) { tapa = true; break; } }
    if (!tapa) vis.push([i, (Math.atan2(dx, dy) / rad + 360) % 360, g, d, e]);
  }
  // com a mínim, que en sobresurti una dècima de grau: menys no es distingeix
  const bons = (await finsOn(lat, lon, ull, alt, vis, el, D)).filter(x => x[4] > .0015);
  return {ull: Math.round(ull), H, vis: bons, falta: F[2].falta};
}
// ombres i altituds d'un requadre, de la mida que es demani
async function relleu([s, w, n, e], W, Hh) {
  const x0 = mx(w), x1 = mx(e), y0 = my(n), y1 = my(s); let z = 12; while (z > 6 && 2 ** z * T5 * (x1 - x0) / W > 1.6) z--; const f = await taca(z, s, w, n, e); if (!f.te) throw new Error('sense relleu');
  const E = new Float32Array(W * Hh); for (let j = 0; j < Hh; j++) { const Y = (y0 + (j + .5) / Hh * (y1 - y0)) * f.N; for (let i = 0; i < W; i++) E[j * W + i] = f((x0 + (i + .5) / W * (x1 - x0)) * f.N, Y); }
  const m = 40075016.686 * Math.cos((s + n) / 2 * rad) * (x1 - x0) / W, O = new Uint8Array(W * Hh); let lo = Infinity, hi = -Infinity;
  const sum = (az, h, gx, gy, l) => (Math.sin(h) - Math.cos(h) * (gx * Math.sin(az) - gy * Math.cos(az))) / l;
  for (let j = 0; j < Hh; j++) for (let i = 0; i < W; i++) { const o = j * W + i, v = E[o]; if (v !== v) { O[o] = 128; continue; } if (v < lo) lo = v; if (v > hi) hi = v; const a = E[o + (i < W - 1 ? 1 : 0)], b = E[o - (i ? 1 : 0)], c = E[o + (j < Hh - 1 ? W : 0)], d = E[o - (j ? W : 0)], gx = ((a === a ? a : v) - (b === b ? b : v)) / (2 * m) * 1.35, gy = ((c === c ? c : v) - (d === d ? d : v)) / (2 * m) * 1.35, l = Math.hypot(1, gx, gy); O[o] = Math.max(0, Math.min(255, 255 * (.72 * sum(5.5, .75, gx, gy, l) + .28 * sum(.6, .9, gx, gy, l)))); }
  return {O, E, lo, hi};
}

/* Les carenes que es veuen des d'un punt, totes i no només la de dalt: a cada quart de grau, on el terreny tapa el que hi ha darrere.
   S = [azimut (quarts de grau), pendent de la visual, distància en km, quantes vegades més lluny és el que hi ha darrere (99 = cel)] */
async function siluetes(lat, lon, alt, km = 80) {
  const KY = 110.54, KX = 111.32 * Math.cos(lat * rad), caixa = km => [lat - km / KY, lon - km / KX, lat + km / KY, lon + km / KX];
  const Z = [[4, 12], [16, 10], [80, 9], ...(km > 80 ? [[km, 7]] : [])], F = []; for (const [k, z] of Z) { const [s, w, n, e] = caixa(k + .5); F.push(await taca(z, s, w, n, e)); }
  if (!F[0].te && !F[1].te) throw new Error('sense relleu');
  const el = (d, sx, cy) => { const q = d < 4 ? 0 : d < 16 ? 1 : d < 80 ? 2 : 3, la = lat + d * cy / KY, lo = lon + d * sx / (111.32 * Math.cos((lat + d * cy / KY / 2) * rad)); let e = F[q](mx(lo) * F[q].N, my(la) * F[q].N); if (e !== e && q) e = F[q - 1](mx(lo) * F[q - 1].N, my(la) * F[q - 1].N); return e; };
  let terra = el(0, 0, 0); if (terra !== terra) terra = alt || 0; for (const [x, y] of [[.012, 0], [-.012, 0], [0, .012], [0, -.012]]) { const e = F[0](mx(lon + x / KX) * F[0].N, my(lat + y / KY) * F[0].N); if (e > terra) terra = e; } const ull = Math.max(terra, alt || 0) + 2;
  const D = []; for (let d = .04; d < km; d += Math.max(.015, d * .006)) D.push(d); const S = [];
  for (let a = 0; a < 1440; a++) { const z = a * .25 * rad, sx = Math.sin(z), cy = Math.cos(z); let m = -9, dm = 0, tapat = false;
    for (const d of D) { const e = el(d, sx, cy); if (e !== e) continue; const g = (e - ull - d * d * 1e6 * .87 / 12742000) / (d * 1000); if (g > m) { if (tapat && d / dm > 1.12) S.push(a, m, dm, d / dm); m = g; dm = d; tapat = false; } else tapat = true; }
    if (m > -9) S.push(a, m, dm, 99); }
  return {ull, terra, S: new Float32Array(S)};
}
/* ---------- quadrar la càmera amb el terreny ----------
   Per a cada direcció possible es posen totes les carenes a sobre de la imatge i es mira quant s'assemblen a les ratlles que hi ha, en la mateixa inclinació.
   Amb unes quantes imatges fetes mirant cap a llocs diferents, només hi ha una direcció que lliga amb totes. Si n'hi ha dues de semblants, no es diu res. */
const QD = {
  // imatge -> contrast en cada sentit, comparat amb el que hi ha al voltant (la boira fluixa i la neu forta compten igual)
  vores(I, w, h) {
    const n = w * h, X = new Float32Array(n), Y = new Float32Array(n), E = new Float32Array(n), T = new Float32Array(n), B = new Float32Array(n);
    for (let c = 0; c < 3; c++) {
      for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const i = y * w + x, a = x ? i - 1 : i, b = x < w - 1 ? i + 1 : i; T[i] = I[a * 4 + c] + 2 * I[i * 4 + c] + I[b * 4 + c]; }
      for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const i = y * w + x, a = y ? i - w : i, b = y < h - 1 ? i + w : i; B[i] = (T[a] + 2 * T[i] + T[b]) / 16; }
      for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) { const i = y * w + x, gx = (2 * (B[i + 1] - B[i - 1]) + B[i + 1 - w] - B[i - 1 - w] + B[i + 1 + w] - B[i - 1 + w]) / 4, gy = (2 * (B[i + w] - B[i - w]) + B[i + w - 1] - B[i - w - 1] + B[i + w + 1] - B[i - w + 1]) / 4, e = gx * gx + gy * gy; if (e > E[i]) { E[i] = e; X[i] = gx; Y[i] = gy; } }
    }
    const S = new Float64Array((w + 1) * (h + 1)), R = Math.round(Math.max(w, h) / 20);
    for (let y = 0; y < h; y++) { let s = 0; for (let x = 0; x < w; x++) { s += E[y * w + x]; S[(y + 1) * (w + 1) + x + 1] = S[y * (w + 1) + x + 1] + s; } }
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const a = Math.max(0, x - R), b = Math.min(w, x + R + 1), c = Math.max(0, y - R), d = Math.min(h, y + R + 1), m = (S[d * (w + 1) + b] - S[c * (w + 1) + b] - S[d * (w + 1) + a] + S[c * (w + 1) + a]) / ((b - a) * (d - c)), i = y * w + x, k = 1 / Math.sqrt(E[i] + 1.2 * m + QD.SOROLL); X[i] *= k; Y[i] *= k; }
    return {w, h, X, Y};
  },
  SOROLL: 5, CEL: 1.6, KDEV: 1, NET: .7,
  /* Amb boira o núvols no es veu fins al final: la carena que retalla el cel és una de més propera, i les de darrere no hi són.
     fins = km que es veuen; sostre = alçada d'on comencen els núvols (ull = alçada de qui mira) */
  talla(S, fins, sostre, ull) { const O = []; let n = 0; const tanca = () => { if (n && O.length && fins < 900) O[O.length - 1] = 99; n = 0; }; let a = -1; for (let i = 0; i < S.length; i += 4) { if (S[i] !== a) { tanca(); a = S[i]; } const d = S[i + 2]; if (d > fins || ull + d * 1000 * S[i + 1] + d * d * .0683 > sostre) continue; O.push(S[i], S[i + 1], d, S[i + 3] > 98 ? 99 : S[i + 3]); n++; } tanca(); return new Float32Array(O); },
  // el que es podria veure avui: tot; fins a 12, 5 o 2 km; o amb els cims més alts tapats
  vistes(S, ull) { const C = []; for (let i = 0; i < S.length; i += 4) if (S[i + 3] > 98) C.push(ull + S[i + 2] * 1000 * S[i + 1] + S[i + 2] ** 2 * .0683); C.sort((a, b) => a - b); const q = p => C[Math.floor(C.length * p)]; const V = [[999, 1e9], [12, 1e9], [5, 1e9], [2, 1e9], [999, q(.65)], [999, q(.35)]].map(([d, z]) => ({fins: d, sostre: z, L: QD.linies(QD.talla(S, d, z, ull))})); return V.filter((v, i) => v.L.length > 700 && V.slice(0, i).every(w => Math.abs(w.L.length - v.L.length) > v.L.length * .02 || i < 1)); },
  // carenes seguides: cada punt amb la inclinació que té (cap al veí de la mateixa carena, a la dreta)
  linies(S) {
    const C = Array.from({length: 1440}, () => []), P = []; for (let i = 0; i < S.length; i += 4) C[S[i]].push([S[i + 1], S[i + 2], S[i + 3]]);
    for (let a = 0; a < 1440; a++) for (const [g, d, q] of C[a]) { let m = null, e = 9; for (const [g2, d2] of C[(a + 1) % 1440]) { const k = Math.abs(Math.log(d2 / d)) * .25 + Math.abs(g2 - g) * 4; if (k < e) { e = k; m = g2; } } if (m == null || e > .16) continue;
      const W = (q > 98 ? QD.CEL : Math.min(1, .35 + .5 * Math.log(q))) * (d < .25 ? .25 : d < .8 ? .6 : 1); P.push(a, g, m, q > 98 ? -W : W); }
    const O = new Float32Array(P.length / 4 * 7), R = Math.PI / 720; for (let i = 0, o = 0; i < P.length; i += 4, o += 7) { const a = (P[i]) * R, b = (P[i] + 1) * R; O.set([Math.sin(a), Math.cos(a), P[i + 1], Math.sin(b), Math.cos(b), P[i + 2], P[i + 3]], o); }
    return O;
  },
  // eixos de la càmera corregits: a = gir (graus), d = quant s'apugen les carenes (graus), t = tombat (radiants)
  eixos({r, u, f}, a, d, t) {
    const A = a * Math.PI / 180, c = Math.cos(A), s = Math.sin(A), G = v => [v[0] * c + v[1] * s, v[1] * c - v[0] * s, v[2]]; r = G(r); u = G(u); f = G(f);
    if (d) { const l = Math.hypot(f[0], f[1]) || 1, x = f[1] / l, y = -f[0] / l, k = -d * Math.PI / 180, C = Math.cos(k), S = Math.sin(k), T = v => { const p = (v[0] * x + v[1] * y) * (1 - C); return [v[0] * C + y * v[2] * S + x * p, v[1] * C - x * v[2] * S + y * p, v[2] * C + (x * v[1] - y * v[0]) * S]; }; r = T(r); u = T(u); f = T(f); }
    if (t) { const C = Math.cos(t), S = Math.sin(t), r2 = r.map((q, i) => q * C + u[i] * S); u = u.map((q, i) => q * C - r[i] * S); r = r2; } return {r, u, f};
  },
  // nota de cada gir (o, en graus) i cada pujada (dy, en graus): quant s'assemblen carenes i ratlles, comparat amb l'atzar
  // Fr = [{v: vores, r, u, f, F}], L = linies, G = girs a provar, dM = marge de pujada en graus. Torna la millor pujada de cada gir
  nota(Fr, L, G, dM, dP, esc = 1, rot = 0, dc = 0) {
    const nd = Math.round(dM / dP), N = 2 * nd + 1, num = new Float32Array(N), den = new Float32Array(N), Z = new Float32Array(G.length), DY = new Float32Array(G.length);
    G.forEach((o, gi) => {
      num.fill(0); den.fill(0);
      for (const fr of Fr) { const {w, h, X, Y} = fr.v, F = fr.F * esc, {r, u, f} = QD.eixos(fr, o, dc, rot), px = F * Math.PI / 180, mu = fr.mu, A = fr.A, K = Math.cos(Math.atan(Math.hypot(w, h) / 2 / F) + .02), fh = Math.hypot(f[0], f[1]);
        // la pujada va cap amunt de debò, no de la imatge
        const ux = -r[2] / Math.hypot(r[2], u[2]), uy = -u[2] / Math.hypot(r[2], u[2]), ax = w / 2, ay = h / 2;
        for (let i = 0; i < L.length; i += 7) {
          const x = L[i], y = L[i + 1], z = L[i + 2]; if (x * f[0] + y * f[1] < (K - .25) * fh) continue; const q = x * f[0] + y * f[1] + z * f[2]; if (q < K * Math.sqrt(1 + z * z)) continue;
          const x2 = L[i + 3], y2 = L[i + 4], z2 = L[i + 5], q2 = x2 * f[0] + y2 * f[1] + z2 * f[2], x0 = ax + F * (x * r[0] + y * r[1] + z * r[2]) / q, y0 = ay - F * (x * u[0] + y * u[1] + z * u[2]) / q, x1 = ax + F * (x2 * r[0] + y2 * r[1] + z2 * r[2]) / q2, y1 = ay - F * (x2 * u[0] + y2 * u[1] + z2 * u[2]) / q2;
          const cel = L[i + 6] < 0, tx = x1 - x0, ty = y1 - y0, l = Math.hypot(tx, ty) || 1, nx = -ty / l, ny = tx / l, W = Math.abs(L[i + 6]) * Math.min(2, Math.sqrt(l / (px * .25))), mx = (x0 + x1) / 2, my = (y0 + y1) / 2;
          for (let k = 0; k < N; k++) { const d = (k - nd) * dP * px, X_ = Math.round(mx - ux * d), Y_ = Math.round(my + uy * d); if (X_ < 1 || Y_ < 1 || X_ >= w - 1 || Y_ >= h - 1) continue; const j = Y_ * w + X_; num[k] += W * (Math.abs(X[j] * nx + Y[j] * ny) - mu - (cel ? QD.NET * (A[j] - mu * 1.571) : 0)); den[k] += W * W; }
        }
      }
      let m = -9, b = 0; for (let k = 0; k < N; k++) { const z = den[k] ? num[k] / Math.sqrt(den[k] + 12) : -9; if (z > m) { m = z; b = k; } } Z[gi] = m; DY[gi] = dc + (b - nd) * dP;
    });
    return {Z, DY};
  },
  // a sobre de l'horitzó hi ha cel: quanta ratlla hi ha just amunt de cada píxel (en el sentit de dalt de debò)
  amunt(v, r, u) { const {w, h, X, Y} = v, l = Math.hypot(r[2], u[2]) || 1, dx = r[2] / l, dy = -u[2] / l, A = new Float32Array(w * h), k = Math.max(w, h) / 570, P = [7, 11, 15, 20, 26].map(d => [Math.round(dx * d * k), Math.round(dy * d * k)]); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { let s = 0, n = 0; for (const [a, b] of P) { const X_ = x + a, Y_ = y + b; if (X_ < 0 || Y_ < 0 || X_ >= w || Y_ >= h) continue; const j = Y_ * w + X_; s += Math.hypot(X[j], Y[j]); n++; } A[y * w + x] = n ? s / n : 0; } return A; },
  mitjana(v) { let s = 0; const n = v.w * v.h; for (let i = 0; i < n; i++) s += Math.hypot(v.X[i], v.Y[i]); return s / n * .6366; },
  // l'horitzó, columna a columna: on és de debò la ratlla forta amb cel net a sobre? Si quadra, cau a sobre de la línia gairebé a tot arreu (0 = clavat, 11 = res a veure)
  desviat(Fr, L, {a, d, e, t}) {
    const D = []; let vist = 0; for (const fr of Fr) { const {w, h, X, Y} = fr.v, A = fr.A, F = fr.F * e, {r, u, f} = QD.eixos(fr, a, d, t), l = Math.hypot(r[2], u[2]) || 1, sx = r[2] / l, sy = -u[2] / l, K = Math.cos(Math.atan(Math.hypot(w, h) / 2 / F) + .02), k = Math.max(w, h) / 570;
      for (let i = 0; i < L.length; i += 7) { if (L[i + 6] > 0) continue; const x = L[i], y = L[i + 1], z = L[i + 2], q = x * f[0] + y * f[1] + z * f[2]; if (q < K * Math.sqrt(1 + z * z)) continue; const X0 = w / 2 + F * (x * r[0] + y * r[1] + z * r[2]) / q, Y0 = h / 2 - F * (x * u[0] + y * u[1] + z * u[2]) / q; if (X0 < 2 || Y0 < 2 || X0 > w - 3 || Y0 > h - 3) continue;
        const x2 = L[i + 3], y2 = L[i + 4], z2 = L[i + 5], q2 = x2 * f[0] + y2 * f[1] + z2 * f[2]; let tx = w / 2 + F * (x2 * r[0] + y2 * r[1] + z2 * r[2]) / q2 - X0, ty = h / 2 - F * (x2 * u[0] + y2 * u[1] + z2 * u[2]) / q2 - Y0; const m = Math.hypot(tx, ty) || 1; tx /= m; ty /= m;
        let g = -9, b = 11; for (let o = -22; o <= 22; o++) { const px = Math.round(X0 + sx * o * k / 1.5), py = Math.round(Y0 + sy * o * k / 1.5); if (px < 1 || py < 1 || px >= w - 1 || py >= h - 1) continue; const j = py * w + px, n = Math.abs(-X[j] * ty + Y[j] * tx) - .9 * A[j] - Math.abs(o) * .006; if (n > g) { g = n; b = o / 2; } } D.push(g > .12 ? Math.abs(b) : 11); vist++; } }
    if (vist < 25) return 5; D.sort((a, b) => a - b); const n = Math.ceil(D.length * .85); let s = 0; for (let i = 0; i < n; i++) s += D[i]; return s / n;
  },
  // redueix a la meitat
  meitat(I, w, h) { const a = w >> 1, b = h >> 1, O = new Uint8ClampedArray(a * b * 4); for (let y = 0; y < b; y++) for (let x = 0; x < a; x++) for (let c = 0; c < 3; c++) O[(y * a + x) * 4 + c] = (I[(2 * y * w + 2 * x) * 4 + c] + I[(2 * y * w + 2 * x + 1) * 4 + c] + I[((2 * y + 1) * w + 2 * x) * 4 + c] + I[((2 * y + 1) * w + 2 * x + 1) * 4 + c]) / 4; return {I: O, w: a, h: b}; },
  // prepara una imatge: vores a mida petita i a mida gran
  prepara({I, w, h, r, u, f, F}) { const g = QD.vores(I, w, h), m = QD.meitat(I, w, h), p = QD.vores(m.I, m.w, m.h); return {gran: {v: g, A: QD.amunt(g, r, u), r, u, f, F, mu: QD.mitjana(g)}, petit: {v: p, A: QD.amunt(p, r, u), r, u, f, F: F / 2, mu: QD.mitjana(p)}}; },
  /* Fr: imatges preparades. o.amp: quant pot anar errada la brúixola. o.esc: escales a provar (1 si l'angle de la càmera ja s'ha mesurat) */
  quadra(Fr, Ls, o = {}) {
    if (!Array.isArray(Ls)) Ls = [{L: Ls}];
    const P = Fr.map(f => f.petit), G_ = Fr.map(f => f.gran), amp = o.amp || 45, tot = amp >= 180, n = tot ? 720 : Math.round(amp * 2) * 2 + 1, a0 = o.a0 || 0, G = Array.from({length: n}, (_, i) => a0 + (tot ? i / 2 - 180 : (i - (n - 1) / 2) / 2)), prior = a => -.5 * ((a - a0) / (o.sigma || 30)) ** 2, me = o.me || .2;
    let C = []; for (const v of Ls) for (const e of o.esc || [1]) { const {Z, DY} = QD.nota(P, v.L, G, o.dM || 3.5, .25, e, o.t0 || 0, o.d0 || 0); for (let i = 0; i < n; i++) C.push([Z[i] + prior(G[i]), G[i], DY[i], e, v]); }
    C.sort((a, b) => b[0] - a[0]); const K = []; for (const c of C) { if (K.length >= 8) break; if (K.every(k => Math.abs((k[1] - c[1] + 540) % 360 - 180) > 2.5)) K.push(c); }
    const R = K.map(([, a, d, e, v]) => { const L = v.L; const T0 = o.t0 || 0, dl = o.dM || 9, d0 = o.d0 || 0; let B = {z: -9, a, d, e, t: T0};
      const va = (a, d, e, t, M) => { const {Z, DY} = QD.nota(G_, L, [a], M, .08, e, t, d); if (Z[0] + prior(a) > B.z) B = {z: Z[0] + prior(a), a, d: DY[0], e, t}; };
      for (const x of [-.4, -.2, 0, .2, .4]) for (const t of o.dM ? [T0 - .008, T0, T0 + .008] : [-.02, 0, .02]) va(a + x, d, e, t, .5);
      for (const [pa, pt, pe] of [[.2, .01, .02], [.1, .006, .012], [.05, .003, .006]]) for (let k = 0; k < 2; k++) { const b = B; for (const x of [-pa, 0, pa]) for (const t of [-pt, 0, pt]) for (const q of [-pe, 0, pe]) if (x || t || q) if (Math.abs(b.t + t - T0) < (o.dM ? .02 : .06) && Math.abs(b.e + q - e) <= me) va(b.a + x, b.d, b.e + q, b.t + t, .24); if (B === b) break; }
      B.dev = QD.desviat(G_, L, B); B.z0 = B.z; B.fins = v.fins; B.sostre = v.sostre; B.z += QD.KDEV * (4 - Math.min(8, B.dev)) * .25; return B; }).sort((a, b) => b.z - a.z);
    const b = R[0], s = R.find(q => Math.abs((q.a - b.a + 540) % 360 - 180) > 2.5) || {z: 0};
    // com n'està de segur (0 = tant com no). Ajustat amb fotos reals de muntanya (GeoPose3K) amb boira i núvols pintats, i amb les mateixes fotos posades en un altre lloc
    const W = o.dM ? [-5.554, .513, 2.191, .1] : [-5.137, .323, 2.784, .023]; return {...b, z2: s.z, a2: s.a, segur: W[0] + W[1] * b.z0 + W[2] * Math.min(3, b.z - s.z) + W[3] * Math.min(4, b.dev)};
  },
};
const QF = new Map(); let QL = null, QV = null, QS = null;
// una imatge nova i les que ja hi havia: es torna la direcció bona i la segona millor
function quadraFil({q, ids, Fs, o}) { if (q) QF.set(q.id, QD.prepara(q)); for (const k of QF.keys()) if (!ids.includes(k)) QF.delete(k); const Fr = ids.map((i, k) => { const f = QF.get(i); if (f) { f.gran.F = Fs[k]; f.petit.F = Fs[k] / 2; } return f; }).filter(Boolean); return QL && Fr.length ? {...QD.quadra(Fr, o.vistes ? QV = QV || QD.vistes(QS.S, QS.ull) : QL, o), n: Fr.length} : null; }
/* Els cims que té el mapa vectorial (OpenStreetMap), de tot el món: l'app només en porta els del Pirineu, Catalunya i els 4.000.
   De prop, tots; com més lluny, només els importants. Surten del paquet baixat i, si no n'hi ha, de la xarxa. */
async function cimsPaquet(key) {
  await PK.carrega; const [i, j] = key.split('_').map(Number), w = i * .5, s = j * .5, V = new Map(), k = 2 ** 13, X = lo => Math.floor((lo + 180) / 360 * k), Y = la => Math.floor((1 - Math.asinh(Math.tan(la * Math.PI / 180)) / Math.PI) / 2 * k);
  if (![[s, w], [s + .5, w], [s, w + .5], [s + .5, w + .5], [s + .25, w + .25]].every(([a, o]) => PK.te(Math.min(a, s + .4999), Math.min(o, w + .4999)))) return null;
  for (let x = X(w); x <= X(w + .5); x++) for (let y = Y(s + .5); y <= Y(s); y++) {
    const b = await PK.tros('o', 13, x, y).catch(() => null); if (!b || !b.byteLength) continue;
    for (const {P, L, id} of mvt(b, ['peak'], true)) {
      const lo = (x + L[0]) / k * 360 - 180, la = Math.atan(Math.sinh(Math.PI * (1 - 2 * (y + L[1]) / k))) * 180 / Math.PI, n = VT.nom(P), e = parseFloat(P.ele) || 0, c = P.class; if (!id || !n || lo < w || lo >= w + .5 || la < s || la >= s + .5) continue;
      if (c === 'peak' || c === 'volcano') { if (e && e < 500) continue; } else if (c !== 'saddle') continue;
      const q = 'o' + ' nwr'[id % 10] + Math.floor(id / 10); if (id % 10 >= 1 && id % 10 <= 3) V.set(q, [q, n, c === 'saddle' ? 'c' : 'p', e || null, +la.toFixed(6), +lo.toFixed(6), '', 0]);
    }
  }
  return [...V.values()];
}
async function cimsMapa(lat, lon, tpl, kmM = 80) {
  await PK.carrega; const O = new Map(); let falta = 0;
  const bloc = async (z, km) => {
    const N = 2 ** z, a = km / 111.2, o = km / (111.3 * Math.cos(lat * rad)), x0 = Math.floor(mx(lon - o) * N), x1 = Math.floor(mx(lon + o) * N), y0 = Math.floor(my(lat + a) * N), y1 = Math.floor(my(lat - a) * N), T = []; for (let x = x0; x <= x1; x++) for (let y = y0; y <= y1; y++) T.push([x, y]);
    await Promise.all(T.map(async ([x, y]) => {
      let b = await PK.tros('o', z, x, y).catch(() => null); if (!b && tpl) try { const ac = new AbortController(), t = setTimeout(() => ac.abort(), 9000), r = await fetch(tpl.replace('{z}', z).replace('{x}', x).replace('{y}', y), {signal: ac.signal}); if (r.ok) b = await r.arrayBuffer(); clearTimeout(t); } catch (e) {}
      if (!b) { falta++; return; }
      for (const {P, L} of mvt(b, ['mountain_peak', 'peak'], true)) { const n = P['name:ca'] || P['name:latin'] || P.name; P.ele = parseFloat(P.ele); if (!n || !P.ele || (P.class !== 'peak' && P.class !== 'volcano')) continue; const lo = (x + L[0]) / N * 360 - 180, la = Math.atan(Math.sinh(Math.PI * (1 - 2 * (y + L[1]) / N))) / rad, k = n + Math.round(P.ele / 10), v = O.get(k); if (!v || z > v[3]) O.set(k, [la, lo, P.ele, z, n.split(' / ')[0]]); }
    }));
  };
  await Promise.all([bloc(12, 6), bloc(11, 18), bloc(9, 45), bloc(8, 80), ...(kmM > 80 ? [bloc(7, kmM)] : [])]);
  return {L: [...O.values()].map(v => [v[4], v[0], v[1], v[2]]), falta};
}

/* cims i colls dels trossos que es veuen, amb el número d'OpenStreetMap, per als llocs on l'app no en porta cap de triat */
async function cimsMon(K, tpl) {
  const O = new Map(); let falta = 0;
  await Promise.all(K.map(async ([z, x, y]) => {
    let b = null; try { b = await VT.agafa('ofm', z, x, y, tpl); } catch (e) { falta++; return; } const N = 2 ** z;
    for (const {P, L, id} of mvt(b, ['mountain_peak'], true)) { const t = ' nwr'[id % 10], n = VT.nom(P); if (!t || t === ' ' || !n || !/^(peak|volcano|saddle)$/.test(P.class)) continue; const k = 'o' + t + Math.floor(id / 10); O.set(k, [k, n, P.class === 'saddle' ? 'c' : 'p', P.ele || null, Math.round(Math.atan(Math.sinh(Math.PI * (1 - 2 * (y + L[1]) / N))) / rad * 1e5) / 1e5, Math.round(((x + L[0]) / N * 360 - 180) * 1e5) / 1e5, '']); }
  }));
  return {L: [...O.values()], falta};
}

/* El mapa a sobre del que es veu: per a cada direcció es camina pel terreny i, a cada tros de vessant que no queda tapat, se li posa el color del mapa d'aquell lloc.
   Es fa per sectors de 30°, només els que mires. Satèl·lit (Esri) o un topogràfic fet aquí mateix: altitud, pendent, ombres i corbes de nivell. */
const PANO = {W: 601, G0: -.5, G1: .42, R: 1100, k: '', F: null, tex: new Map()};
const texT = (z, x, y) => { const k = z + '/' + x + '/' + y; let p = PANO.tex.get(k); if (!p) { p = pixelsC(`https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/${z}/${y}/${x}`).catch(() => { PANO.tex.delete(k); return null; }); PANO.tex.set(k, p); if (PANO.tex.size > 160) PANO.tex.delete(PANO.tex.keys().next().value); } return p; };
async function pixelsC(url) { const r = await fetch(url); if (!r.ok) throw new Error(r.status); const b = await createImageBitmap(await r.blob()), c = new OffscreenCanvas(256, 256), x = c.getContext('2d', {willReadFrequently: true}); x.drawImage(b, 0, 0, 256, 256); b.close(); return x.getImageData(0, 0, 256, 256).data; }
async function panorama({lat, lon, ull, sector, tipus, g1, rapid, km = 80}) {
  const KY = 110.54, k = lat + ',' + lon;
  if (PANO.k !== k + km) { PANO.k = k + km; const KX = 111.32 * Math.cos(lat * rad); PANO.F = (async () => { const F = []; for (const [r, z] of [[4, 13], [16, 11], [80, 9], ...(km > 80 ? [[km, 7]] : [])]) F.push(await taca(z, lat - (r + .5) / KY, lon - (r + .5) / KX, lat + (r + .5) / KY, lon + (r + .5) / KX)); return F; })(); }
  const F = await PANO.F, mig = rapid ? 2 : 1, W = (PANO.W - 1) / mig + 1, G0 = PANO.G0, R = PANO.R / mig, G1 = g1 || PANO.G1, n = W * R, Xs = new Float64Array(n), Ys = new Float64Array(n), Ds = new Float32Array(n), Es = new Float32Array(n), D = []; for (let d = .015; d < km; d += Math.max(.008, d * .0045)) D.push(d);
  const alt = (d, X, Y) => { const q = d < 4 ? 0 : d < 16 ? 1 : d < 80 ? 2 : 3; let e = F[q](X * F[q].N, Y * F[q].N); if (e !== e) e = F[q ? q - 1 : 1](X * F[q ? q - 1 : 1].N, Y * F[q ? q - 1 : 1].N); return e; };
  const fil = g => (G1 - g) / (G1 - G0) * (R - 1);   // fila de dalt a baix
  for (let c = 0; c < W; c++) {
    const az = (sector * 30 + c * .05 * mig) * rad, sx = Math.sin(az), cy = Math.cos(az); let top = R, pX = 0, pY = 0, pg = G0, pe = 0, pd = 0, seguit = false;
    for (const d of D) {
      const la = lat + d * cy / KY, X = mx(lon + d * sx / (111.32 * Math.cos((lat + d * cy / KY / 2) * rad))), Y = my(la), e = alt(d, X, Y); if (e !== e) { seguit = false; continue; }
      const g = (e - ull - d * d * 1e6 * .87 / 12742000) / (d * 1000), r = Math.max(0, Math.ceil(fil(g)));
      if (r < top) { const f0 = fil(pg), f1 = fil(g); for (let j = top - 1; j >= r; j--) { const t = seguit && f0 !== f1 ? Math.max(0, Math.min(1, (f0 - j) / (f0 - f1))) : 1, i = j * W + c; Xs[i] = pX + t * (X - pX); Ys[i] = pY + t * (Y - pY); Ds[i] = pd + t * (d - pd); Es[i] = pe + t * (e - pe); if (!seguit) { Xs[i] = X; Ys[i] = Y; Ds[i] = d; Es[i] = e; } } top = r; }
      seguit = true; pX = X; pY = Y; pg = g; pe = e; pd = d; if (r > top) seguit = false;
    }
  }
  const O = new Uint8ClampedArray(n * 4), cel = [176, 197, 209];
  if (tipus === 'sat') {
    const zDe = d => zDf(d) - (rapid ? 2 : 0), zDf = d => d < .8 ? 17 : d < 1.8 ? 16 : d < 4 ? 15 : d < 9 ? 14 : d < 20 ? 13 : d < 42 ? 12 : d < 90 ? 11 : 10, Q = new Map(); for (let i = 0; i < n; i += 3) if (Ds[i]) { const z = zDe(Ds[i]), N = 2 ** z; Q.set(z + '/' + Math.floor(Xs[i] * N) + '/' + Math.floor(Ys[i] * N), [z, Math.floor(Xs[i] * N), Math.floor(Ys[i] * N)]); }
    const T = new Map(); await Promise.all([...Q].map(async ([q, a]) => { T.set(q, await texT(...a)); })); let te = 0; for (const v of T.values()) if (v) te++; if (T.size && te < T.size * .4) throw new Error('sense imatges');
    let lz = -1, lx = 0, ly = 0, lt = null;
    for (let i = 0; i < n; i++) { const d = Ds[i]; if (!d) continue; const z = zDe(d), N = 2 ** z, X = Xs[i] * N, Y = Ys[i] * N, tx = Math.floor(X), ty = Math.floor(Y); if (z !== lz || tx !== lx || ty !== ly) { lz = z; lx = tx; ly = ty; lt = T.get(z + '/' + tx + '/' + ty); }
      const o = i * 4; if (!lt) { O[o] = 110; O[o + 1] = 122; O[o + 2] = 118; O[o + 3] = 255; continue; }
      const px = Math.min(254.99, Math.max(0, (X - tx) * 256 - .5)), py = Math.min(254.99, Math.max(0, (Y - ty) * 256 - .5)), a = px | 0, b = py | 0, u = px - a, v = py - b, p = (b * 256 + a) * 4, h = .62 * (1 - Math.exp(-d / 55));
      for (let q = 0; q < 3; q++) { const w = (lt[p + q] * (1 - u) + lt[p + 4 + q] * u) * (1 - v) + (lt[p + 1024 + q] * (1 - u) + lt[p + 1028 + q] * u) * v; O[o + q] = (w * 1.12 + 6) * (1 - h) + cel[q] * h; } O[o + 3] = 255; }
  } else if (tipus === 'osm') {
    const T = PANO.osm && PANO.osm.k === k ? PANO.osm.L : []; if (!T.length) throw new Error('sense mapa'); const zV = [15.4, 13.6, 11.6, 9.6, 7.8], kmT = t => t.N / 2 * t.m * 40075 * Math.cos(lat * rad) * .97, ord = zV.map(z => [...T].sort((a, b) => Math.abs(a.z - z) - Math.abs(b.z - z))), mes = [...T].sort((a, b) => a.z - b.z)[0], tria = (d, i) => ord[i].find(t => kmT(t) > d) || mes, zi = d => d < .6 ? 0 : d < 2.6 ? 1 : d < 10 ? 2 : d < 40 ? 3 : 4;
    for (let i = 0; i < n; i++) { const d = Ds[i]; if (!d) continue; const t = tria(d, zi(d)), a = Math.max(0, Math.min(t.N - 1.01, (Xs[i] - t.x0) / t.m)), b = Math.max(0, Math.min(t.N - 1.01, (Ys[i] - t.y0) / t.m)), x = a | 0, y = b | 0, u = a - x, v = b - y, p = (y * t.N + x) * 4, h = .45 * (1 - Math.exp(-d / 70)), o = i * 4, A = t.A, w = t.N * 4, C = [0, 1, 2].map(q => (A[p + q] * (1 - u) + A[p + 4 + q] * u) * (1 - v) + (A[p + w + q] * (1 - u) + A[p + w + 4 + q] * u) * v), g = (C[0] + C[1] + C[2]) / 3; for (let q = 0; q < 3; q++) O[o + q] = ((g + (C[q] - g) * 1.7 - 150) * 1.35 + 146) * (1 - h) + cel[q] * h; O[o + 3] = 255; }
  } else {
    const RP = [[0, 172, 196, 140], [900, 190, 206, 150], [1700, 214, 211, 166], [2300, 206, 190, 158], [2900, 196, 184, 168], [3500, 228, 230, 233]];
    for (let j = 0; j < R; j++) for (let c = 0; c < W; c++) {
      const i = j * W + c, d = Ds[i]; if (!d) continue; const e = Es[i], q = d < 4 ? 0 : d < 16 ? 1 : d < 80 ? 2 : 3, f = F[q], N = f.N, s = (q ? 1.2 : 1) / T5, X = Xs[i] * N, Y = Ys[i] * N, m = 40075016.686 * Math.cos(lat * rad) / N * s * 2, gx = (f(X + s, Y) - f(X - s, Y)) / m || 0, gy = (f(X, Y + s) - f(X, Y - s)) / m || 0, l = Math.hypot(1, gx, gy), sl = Math.hypot(gx, gy);
      let k = 1; while (k < RP.length - 1 && RP[k][0] < e) k++; const A = RP[k - 1], B = RP[k], t = Math.max(0, Math.min(1, (e - A[0]) / (B[0] - A[0]))), ro = Math.max(0, Math.min(1, (sl - .75) / .55)), om = Math.max(.4, Math.min(1.14, .42 + .78 * (.7 + .62 * gx + .62 * gy) / l)), h = .58 * (1 - Math.exp(-d / 55));
      // corba de nivell: on l'altitud canvia de franja respecte del píxel de sota o del costat (només si són del mateix vessant)
      const I = d < 2.5 ? 20 : d < 9 ? 50 : d < 25 ? 100 : 200, b0 = Math.floor(e / I), i2 = i + W, i3 = i + 1; let ln = 0; for (const z of [j < R - 1 ? i2 : -1, c < W - 1 ? i3 : -1]) if (z >= 0 && Ds[z] && Math.abs(Ds[z] - d) < Math.max(.05, d * .03)) { const b1 = Math.floor(Es[z] / I); if (b1 !== b0) ln = Math.max(ln, Math.max(b0, b1) % 5 === 0 ? .75 : .38); }
      const o = i * 4; for (let p = 0; p < 3; p++) { let v = (A[p + 1] + t * (B[p + 1] - A[p + 1])) * (1 - ro) + [150, 143, 138][p] * ro; v *= om; v = v * (1 - ln) + [112, 74, 38][p] * ln; O[o + p] = v * (1 - h) + cel[p] * h; } O[o + 3] = 255;
    }
  }
  // les carenes: on, just a sobre, hi ha cel o un vessant molt més lluny, una línia fosca que les separa
  for (let j = 1; j < R - 2; j++) for (let c = 0; c < W; c++) { const i = j * W + c, d = Ds[i], a = Ds[i - W]; if (!d || (a && a < d * 1.18 + .08)) continue; for (let k = 0; k < 2 / mig; k++) { const o = (i + k * W) * 4, m = (k ? .78 : .5) + .3 * Math.min(1, d / 60); O[o] *= m; O[o + 1] *= m; O[o + 2] *= m; } }
  return {W, R, G0, G1, b: O.buffer, nOsm: PANO.osm ? PANO.osm.L.length : 0};
}

self.onmessage = async e => {
  const {id, type} = e.data;
  try {
    let r, tr = [];
    switch (type) {
      case 'slope': r = e.data.kind === 'risk' ? await riskTile(e.data.z, e.data.x, e.data.y) : await slopeTile(e.data.z, e.data.x, e.data.y, e.data.kind); tr = [r]; break;
      case 'avdata': setAv(e.data.d); r = true; break;
      case 'neu': r = await NEU.ruta(e.data.lat, e.data.lon); break;
      case 'gruix': { const P = e.data.pts; if (!P.some(q => q[2] > 0)) { const E = await elevations(P); P.forEach((q, i) => { q[2] = E[i] || 0; }); } r = await GX.ruta(P); break; }
      case 'gxprep': r = await GX.prep(e.data.la, e.data.lo).catch(() => 0); break;
      case 'gruixcapa': r = await GX.capa(e.data.z, e.data.x, e.data.y, e.data.z >= 11 ? alcades : null); tr = [r.b]; break;
      case 'gellloc': r = await gelSol(e.data.la, e.data.lo, e.data.ori, e.data.cim, e.data.des, true); break;
      case 'gelsol': { const D = e.data, G = D.G || await gelSol(D.la, D.lo, D.ori, D.cim, D.des, false, D.ma, D.ep), x = gelHores(G, D.t0); let torna = 0; if (x.h < .25) for (let d = 1; d < 160; d += 2) if (gelHores(G, D.t0 + d * 864e5).h >= .25) { torna = D.t0 + d * 864e5; break; } r = {G: D.G ? null : G, la: G.la, lo: G.lo, e: G.e, a: G.a, inc: G.inc, h: x.h, T: x.T, torna, D: D.dies.map(t => gelHores(G, t).h)}; break; }
      case 'solhi': r = await solHi(e.data.pts, e.data.t0); break;
      case 'foto': r = await NEU.foto(e.data.z, e.data.x, e.data.y, e.data.fi); if (e.data.blob) { r = await (await r.cv.convertToBlob({type: 'image/webp', quality: .9})).arrayBuffer(); tr = [r]; } else { r = {b: imDe(r.cv), H: r.H}; tr = [r.b]; } break;
      case 'neubaixa': r = await NEU.baixa(e.data.z); break;
      case 'gxbaixa': r = await GX.baixa(e.data.k); break;
      case 'neucapa': r = await NEU.capa(e.data.z, e.data.x, e.data.y, e.data.lent); tr = [r.b]; break;
      case 'dific': r = await dificultat(e.data.lat, e.data.lon, e.data.brk); break;
      case 'cami': r = await camiLocal(e.data.a, e.data.b, e.data.prof, e.data.web); break;
      case 'voltes': r = await voltes(e.data.a, e.data.km, e.data.prof, e.data.cc, e.data.n); break;
      case 'tros': r = await PK.tros(e.data.k, e.data.z, e.data.x, e.data.y); if (r) tr = [r]; break;
      case 'cimspaq': r = await cimsPaquet(e.data.key); break;
      case 'cims': r = await cimsMapa(e.data.lat, e.data.lon, e.data.tpl, e.data.km); break;
      case 'cimsmon': r = await cimsMon(e.data.K, e.data.tpl); break;
      case 'silu': r = await siluetes(e.data.lat, e.data.lon, e.data.alt, e.data.km); QF.clear(); QL = QD.linies(r.S); QS = r; QV = null; r = {n: r.S.length / 4}; break;
      case 'quadra': r = quadraFil(e.data); break;
      case 'horitzo': r = await horitzo(e.data.lat, e.data.lon, e.data.alt, e.data.P, e.data.km); break;
      case 'osmtex': if (!e.data.i) PANO.osm = {k: e.data.k, L: []}; if (e.data.L && PANO.osm.k === e.data.k) PANO.osm.L.push({...e.data.L, A: new Uint8ClampedArray(e.data.L.b)}); r = true; break;
      case 'panorama': r = await panorama(e.data); tr = [r.b]; break;
      case 'relleu': r = await relleu(e.data.bb, e.data.w, e.data.h); break;
      case 'ele': r = await elevations(e.data.pts); break;
      case 'saih': r = await GX.saih(e.data.S); break;
      case 'dem3': r = await dem3(e.data.z, e.data.x, e.data.y); if (r) tr = [r]; break;
      case 'lloc3': { const [t, px, py] = await at(e.data.la, e.data.lo); r = {e: bil(t.el, px, py), s: bil(t.sl, px, py), a: (bil(t.as, px, py, true) + 360) % 360, fi: !!t.fi}; if (!(r.e > -500)) throw new Error('sense relleu'); break; }
      case 'terrain': r = await terrain(e.data.lat, e.data.lon, e.data.brk); break;
      case 'corbes': r = await corbes(e.data.z, e.data.x, e.data.y, e.data.lent); r = r.slice(0); tr = [r]; break;
      case 'pkobre': PK.carrega = PK.obre(); await PK.carrega; dem.clear(); gros.clear(); CM.T.clear(); corbesM = null; r = true; break;
      case 'pkcomenca': r = await PK.comenca(e.data.pid, e.data.bytes); break;
      case 'pkescriu': r = PK.escriu(e.data.off, e.data.b); break;
      case 'pkatura': r = PK.atura(); break;
      case 'pkaprima': r = await PK.aprima(e.data.pid); break;
      case 'pkacaba': r = await PK.acaba(); break;
      case 'pkimporta': { let u = 0; r = await PK.importa(e.data.f, (a, b) => { if (Date.now() - u > 300) { u = Date.now(); self.postMessage({ev: 'paquet', a, b}); } }); break; }
      case 'trails': r = await trails(e.data.keys, e.data.force); break;
      default: throw new Error('ordre desconeguda: ' + type);
    }
    self.postMessage({id, r}, tr.map(x => x && x.px ? x.px : x));
  } catch (err) { self.postMessage({id, error: String(err && err.message || err)}); }
};
