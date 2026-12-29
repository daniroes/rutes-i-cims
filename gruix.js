'use strict';
/* Gruix de neu, segons els models del temps (fil del terreny).
   El satèl·lit diu on n'hi ha; això, quanta. Als Alps, ICON-CH1 de MeteoSwiss (1 km, cada 3 hores); a la resta d'Europa, HARMONIE del KNMI (5,5 km).
   Els fitxers són els oberts d'Open-Meteo: només se'n demanen els trossos de la zona, sense clau ni servidor.
   Contrastat el 29/12/2026 amb estacions que mesuren la neu: 146 al Tirol, error mitjà de 29 cm; 19 a Catalunya, 9 cm (14 a la muntanya). */
const GX = (() => {
  const U = 'https://openmeteo.s3.amazonaws.com/', rad = Math.PI / 180;
  const MOD = {
    ch: {n: 'meteoswiss_icon_ch1', o: 43, l: 10, y0: -4.06, x0: -6.46, d: .01, ny: 705, nx: 1089, km: 1.112, R: 5, sd: 2.5, se: 120},
    eu: {n: 'knmi_harmonie_arome_europe', o: 35, l: -8, y0: -13.6, x0: -13.5, d: .05, ny: 564, nx: 676, km: 5.56, R: 14, sd: 6, se: 200}};
  // lloc -> fila i columna del model (les dues reixes estan girades)
  function ij(m, la, lo) {
    la *= rad; lo = (lo - m.l) * rad; const t = (90 - m.o) * rad, x = Math.cos(la) * Math.cos(lo), y = Math.cos(la) * Math.sin(lo), z = Math.sin(la);
    return [(Math.asin(-Math.sin(t) * x + Math.cos(t) * z) / rad - m.y0) / m.d, (Math.atan2(y, Math.cos(t) * x + Math.sin(t) * z) / rad - m.x0) / m.d];
  }
  const dins = (m, la, lo) => { const [i, j] = ij(m, la, lo), v = Math.ceil(m.R / m.km); return i > v && j > v && i < m.ny - 1 - v && j < m.nx - 1 - v; };
  const tria = P => ['ch', 'eu'].find(k => P.every(([a, b]) => dins(MOD[k], a, b)));
  /* fitxer remot, a trossos de 64 KB que no es demanen dues vegades */
  const BL = 65536, blocs = new Map();
  function fitxer(u) {
    let tot = 0; const tros = async (h) => { const r = await fetch(u, {headers: {Range: h}}); if (r.status !== 206) throw new Error('gruix ' + r.status); tot = +(r.headers.get('content-range') || '').split('/')[1] || tot; return new Uint8Array(await r.arrayBuffer()); };
    const bloc = k => { const c = u + '#' + k, h = blocs.get(c); if (h) { blocs.delete(c); blocs.set(c, h); return h; } const p = tros(`bytes=${k * BL}-${(k + 1) * BL - 1}`); blocs.set(c, p); p.catch(() => blocs.delete(c)); while (blocs.size > 160) blocs.delete(blocs.keys().next().value); return p; };
    return {count: async () => { if (!tot) { await bloc(0); if (!tot) { const r = await fetch(u, {method: 'HEAD'}); tot = +r.headers.get('content-length'); } } return tot; },
      getBytes: async (o, n) => { const a = Math.floor(o / BL), b = Math.floor((o + n - 1) / BL), B = await Promise.all(Array.from({length: b - a + 1}, (_, k) => bloc(a + k))), r = new Uint8Array(n); B.forEach((x, k) => { const s = (a + k) * BL, i = Math.max(o, s), j = Math.min(o + n, s + x.length); if (j > i) r.set(x.subarray(i - s, j - s), i - o); }); return r; },
      collectPrefetchTasks: async () => []};
  }
  let om = null; const lector = () => om || (om = (async () => { self.OMURL = new URL('./', self.location.href).href; importScripts('om.js'); return OM; })().catch(e => { om = null; throw e; }));
  const LL = new Map(); const obre = (u, v) => { const k = u + v; let p = LL.get(k); if (!p) { p = (async () => { const O = await lector(), r = await O.OmFileReader.create(fitxer(u)); return v ? r.getChildByName(v) : r; })(); LL.set(k, p); p.catch(() => LL.delete(k)); } return p; };
  const DR = new Map(); async function darrer(m) { const h = DR.get(m.n); if (h && Date.now() - h.t < 18e5) return h.p; const p = fetch(`${U}data_spatial/${m.n}/latest.json`, {cache: 'no-store'}).then(r => { if (!r.ok) throw new Error('gruix ' + r.status); return r.json(); }); DR.set(m.n, {t: Date.now(), p}); p.catch(() => DR.delete(m.n)); return p; }
  // l'hora del model més propera a la que es vol; si no hi arriba (més de 3 hores), res
  async function url(m, t) {
    const L = await darrer(m); let b = null, bd = 1e18; for (const v of L.valid_times) { const d = Math.abs(Date.parse(v) - t); if (d < bd) { bd = d; b = v; } } if (bd > 108e5) return null; const r = L.reference_time;
    return {u: `${U}data_spatial/${m.n}/${r.slice(0, 4)}/${r.slice(5, 7)}/${r.slice(8, 10)}/${r.slice(11, 13)}${r.slice(14, 16)}Z/${b.slice(0, 13)}${b.slice(14, 16)}.om`, r};
  }
  // un rectangle de caselles: gruix i alçada de cadascuna
  async function finestra(m, i0, i1, j0, j1, t) {
    i0 = Math.max(0, i0); j0 = Math.max(0, j0); i1 = Math.min(m.ny, i1); j1 = Math.min(m.nx, j1); const f = await url(m, t); if (!f) return null; const O = await lector(), R = [{start: i0, end: i1}, {start: j0, end: j1}], op = {type: O.OmDataType.FloatArray, ranges: R};
    const [g, h] = await Promise.all([obre(f.u, 'snow_depth').then(r => r.read(op)), obre(`${U}data/${m.n}/static/HSURF.om`, '').then(r => r.read(op))]); return {g, h, i0, j0, w: j1 - j0, n: i1 - i0, r: f.r};
  }
  /* gruix en un punt: de les caselles del voltant, manen les properes i, sobretot, les d'alçada semblant.
     Una casella d'1 km pot tenir 500 m més o menys que el camí, i la neu canvia molt amb l'alçada */
  function punt(m, F, i, j, ele) {
    const v = Math.ceil(m.R / m.km), a = Math.round(i), b = Math.round(j); let w = 0, s = 0; for (let y = Math.max(F.i0, a - v); y <= Math.min(F.i0 + F.n - 1, a + v); y++) for (let x = Math.max(F.j0, b - v); x <= Math.min(F.j0 + F.w - 1, b + v); x++) {
      const d = Math.hypot(y - i, x - j) * m.km; if (d > m.R) continue; const k = (y - F.i0) * F.w + x - F.j0, g = F.g[k], h = F.h[k]; if (!(g >= 0) || !(h > -500)) continue; const e = h - ele, q = Math.exp(-((d / m.sd) ** 2) - (e / m.se) ** 2) + 1e-9 * Math.exp(-Math.abs(e) / 50); w += q; s += q * Math.min(g, 6); }
    return w ? s / w : NaN;
  }
  /* al llarg d'una ruta, en cm: ara i demà al matí */
  async function ruta(P) {
    const k = tria(P); if (!k) return null; const m = MOD[k], I = P.map(p => ij(m, p[0], p[1])), v = Math.ceil(m.R / m.km) + 1; let a = 1e9, b = -1e9, c = 1e9, d = -1e9; for (const [i, j] of I) { a = Math.min(a, i); b = Math.max(b, i); c = Math.min(c, j); d = Math.max(d, j); }
    const dm = new Date(); dm.setDate(dm.getDate() + 1); dm.setHours(8, 0, 0, 0); const W = t => finestra(m, Math.floor(a) - v, Math.ceil(b) + v + 1, Math.floor(c) - v, Math.ceil(d) + v + 1, t), [A, D] = await Promise.all([W(Date.now()), W(+dm).catch(() => null)]); if (!A) return null;
    const G = F => F && I.map(([i, j], n) => { const g = punt(m, F, i, j, P[n][2]); return isNaN(g) ? -1 : Math.round(g * 100); }); return {k, r: A.r, g: G(A), d: G(D)};
  }
  /* capa del mapa. [des de cm, color] */
  const COL = [[1, [236, 214, 150, 150]], [10, [176, 224, 240, 165]], [25, [104, 178, 232, 175]], [50, [48, 118, 214, 180]], [100, [74, 58, 176, 185]], [200, [120, 30, 130, 190]]];
  async function capa(z, x, y, alt) {
    const N = 32, n = 2 ** z, la = q => Math.atan(Math.sinh(Math.PI * (1 - 2 * q / n))) / rad, P = []; for (let j = 0; j <= N; j++) for (let i = 0; i <= N; i++) P.push([la(y + j / N), (x + i / N) / n * 360 - 180]);
    const im = new ImageData(256, 256), p = im.data, cv = new OffscreenCanvas(256, 256), fi = () => { cv.getContext('2d').putImageData(im, 0, 0); return {b: cv.transferToImageBitmap()}; }, k = tria(P); if (!k) return fi();
    const m = MOD[k], I = P.map(q => ij(m, q[0], q[1])), v = Math.ceil(m.R / m.km) + 1; let a = 1e9, b = -1e9, c = 1e9, d = -1e9; for (const [i, j] of I) { a = Math.min(a, i); b = Math.max(b, i); c = Math.min(c, j); d = Math.max(d, j); }
    const [F, E] = await Promise.all([finestra(m, Math.floor(a) - v, Math.ceil(b) + v + 1, Math.floor(c) - v, Math.ceil(d) + v + 1, Date.now()), alt ? alt(z, x, y) : null]); if (!F) return fi();
    /* amb relleu: a cada node de la reixa es calcula el gruix a sis alçades, i cada píxel agafa la seva */
    const G = (N + 1) * (N + 1), sp = q => { const u = Math.min(N - 1e-6, (q + .5) / 256 * N), i = Math.floor(u); return [i, u - i]; };
    if (E) { let lo = 1e9, hi = -1e9; for (const e of E) if (e === e) { lo = Math.min(lo, e); hi = Math.max(hi, e); } if (hi < lo) return fi(); const K = Math.max(2, Math.min(24, Math.ceil((hi - lo) / 100) + 1)), st = Math.max(1, (hi - lo) / (K - 1)), T = new Float32Array(9 * 9 * K);
      for (let j = 0; j < 9; j++) for (let i = 0; i < 9; i++) { const [u, w] = I[j * 4 * (N + 1) + i * 4]; for (let h = 0; h < K; h++) T[(j * 9 + i) * K + h] = punt(m, F, u, w, lo + h * st); }
      for (let y1 = 0; y1 < 256; y1++) for (let x1 = 0; x1 < 256; x1++) { const e = E[y1 * 256 + x1]; if (e !== e) continue; const u = (x1 + .5) / 32, w = (y1 + .5) / 32, i = Math.min(7, Math.floor(u)), j = Math.min(7, Math.floor(w)), fu = u - i, fw = w - j, q = (e - lo) / st, h = Math.min(K - 2, Math.floor(q)), fh = q - h; let s = 0; for (let b1 = 0; b1 < 2; b1++) for (let a1 = 0; a1 < 2; a1++) { const o = ((j + b1) * 9 + i + a1) * K + h; s += (a1 ? fu : 1 - fu) * (b1 ? fw : 1 - fw) * (T[o] * (1 - fh) + T[o + 1] * fh); } pinta(y1 * 256 + x1, s * 100); }
    } else { const V = new Float32Array(G); for (let q = 0; q < G; q++) { const i = Math.floor(I[q][0]), j = Math.floor(I[q][1]), u = I[q][0] - i, w = I[q][1] - j, g = (r, s) => { const x = F.g[(r - F.i0) * F.w + s - F.j0]; return x >= 0 ? x : 0; }; V[q] = (g(i, j) * (1 - u) + g(i + 1, j) * u) * (1 - w) + (g(i, j + 1) * (1 - u) + g(i + 1, j + 1) * u) * w; }
      for (let y1 = 0; y1 < 256; y1++) { const [j, w] = sp(y1); for (let x1 = 0; x1 < 256; x1++) { const [i, u] = sp(x1), o = j * (N + 1) + i; pinta(y1 * 256 + x1, 100 * ((V[o] * (1 - u) + V[o + 1] * u) * (1 - w) + (V[o + N + 1] * (1 - u) + V[o + N + 2] * u) * w)); } } }
    function pinta(o, cm) { let c = null; for (const [l, q] of COL) if (cm >= l) c = q; if (c) { o *= 4; p[o] = c[0]; p[o + 1] = c[1]; p[o + 2] = c[2]; p[o + 3] = c[3]; } }
    return fi();
  }
  return {ruta, capa};
})();
