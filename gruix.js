'use strict';
/* Gruix de neu, segons els models del temps (fil del terreny).
   El satèl·lit diu on n'hi ha; això, quanta. Als Alps, ICON-CH1 de MeteoSwiss (1 km, cada 3 hores); a la resta d'Europa, HARMONIE del KNMI (5,5 km).
   Els fitxers són els oberts d'Open-Meteo: només se'n demanen els trossos de la zona, sense clau ni servidor.
   Contrastat el 29/12/2026 amb estacions que mesuren la neu: 146 al Tirol, error mitjà de 29 cm; 18 a Catalunya, 10 cm (12 per sobre de 1.500 m). */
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
    // l'alçada de cada casella no canvia mai: queda al mòbil. De la resta, el principi i el final del fitxer (on hi ha l'índex) es demanen de cop, no l'un rere l'altre
    const fix = u.includes('/static/'), desat = async (c, f) => { const C = await caches.open('ric-gx').catch(() => null), k = 'https://gx.local/' + encodeURIComponent(c), h = C && await C.match(k).catch(() => null); if (h) { tot = +h.headers.get('x-n') || tot; return new Uint8Array(await h.arrayBuffer()); } const b = await f(); if (C) C.put(k, new Response(b.slice(0), {headers: {'x-n': String(tot)}})).catch(() => {}); return b; };
    let pr = null; const cap = () => pr || (pr = fix ? desat(u + '#c', () => tros('bytes=0-4095')) : tros('bytes=0-4095'), pr.catch(() => { pr = null; }), pr);
    let cua = null; const final = () => cua || (cua = (fix ? desat(u + '#f', () => tros('bytes=-' + BL)) : tros('bytes=-' + BL)).then(b => ({b, o: tot - b.length})), cua.catch(() => { cua = null; }), cua);
    let tot = 0; const tros = async (h) => { const r = await fetch(u, {headers: {Range: h}, ...(AbortSignal.timeout ? {signal: AbortSignal.timeout(40000)} : {})}); if (r.status !== 206) throw new Error('gruix ' + r.status); tot = +(r.headers.get('content-range') || '').split('/')[1] || tot; return new Uint8Array(await r.arrayBuffer()); };
    const bloc = k => { const c = u + '#' + k, h = blocs.get(c); if (h) { blocs.delete(c); blocs.set(c, h); return h; } const p = fix ? desat(c, () => tros(`bytes=${k * BL}-${(k + 1) * BL - 1}`)) : tros(`bytes=${k * BL}-${(k + 1) * BL - 1}`); blocs.set(c, p); p.catch(() => blocs.delete(c)); while (blocs.size > 160) blocs.delete(blocs.keys().next().value); return p; };
    return {count: async () => { if (!tot) { cap(); await final().catch(() => 0); if (!tot) { const r = await fetch(u, {method: 'HEAD'}); tot = +r.headers.get('content-length'); } } return tot; },
      getBytes: async (o, n) => { if (o + n <= 4096) return (await cap()).slice(o, o + n); if (cua) { const q = await cua.catch(() => null); if (q && o >= q.o) return q.b.slice(o - q.o, o - q.o + n); } const a = Math.floor(o / BL), b = Math.floor((o + n - 1) / BL), B = await Promise.all(Array.from({length: b - a + 1}, (_, k) => bloc(a + k))), r = new Uint8Array(n); B.forEach((x, k) => { const s = (a + k) * BL, i = Math.max(o, s), j = Math.min(o + n, s + x.length); if (j > i) r.set(x.subarray(i - s, j - s), i - o); }); return r; },
      collectPrefetchTasks: async () => []};
  }
  let om = null; const lector = () => om || (om = (async () => { self.OMURL = new URL('./', self.location.href).href; importScripts('om.js'); return OM; })().catch(e => { om = null; throw e; }));
  const LL = new Map(); const obre = (u, v) => { const k = u + v; let p = LL.get(k); if (!p) { p = (async () => { const O = await lector(), r = await O.OmFileReader.create(fitxer(u)); return v ? r.getChildByName(v) : r; })(); LL.set(k, p); p.catch(() => LL.delete(k)); } return p; };
  const DR = new Map(); async function darrer(m) { const h = DR.get(m.n); if (h && Date.now() - h.t < 18e5) return h.p; const k = 'gxl:' + m.n, v = h ? null : await kvGet(k).catch(() => null); if (v && Date.now() - v.t < 54e5 && !DR.get(m.n)) { const p = Promise.resolve(v.j); DR.set(m.n, {t: v.t + 36e5, p}); return p; } if (DR.get(m.n) && Date.now() - DR.get(m.n).t < 18e5) return DR.get(m.n).p; const p = fetch(`${U}data_spatial/${m.n}/latest.json`, {cache: 'no-store'}).then(r => { if (!r.ok) throw new Error('gruix ' + r.status); return r.json(); }); DR.set(m.n, {t: Date.now(), p}); p.then(j => kvSet(k, {t: Date.now(), j})).catch(() => DR.delete(m.n)); return p; }
  // l'hora del model més propera a la que es vol; si no hi arriba (més de 3 hores), res
  async function url(m, t) {
    const L = await darrer(m); let b = null, bd = 1e18; for (const v of L.valid_times) { const d = Math.abs(Date.parse(v) - t); if (d < bd) { bd = d; b = v; } } if (bd > 108e5) return null; const r = L.reference_time;
    return {u: `${U}data_spatial/${m.n}/${r.slice(0, 4)}/${r.slice(5, 7)}/${r.slice(8, 10)}/${r.slice(11, 13)}${r.slice(14, 16)}Z/${b.slice(0, 13)}${b.slice(14, 16)}.om`, r, t: Date.parse(b)};
  }
  /* ---------- la graella desada al mòbil ----------
     Tot el model d'una serralada, per a les properes 36 hores: així la capa surt a l'instant i també sense connexió. */
  const ZN = {ch: null, eu: [[39.9, -2.6], [43.7, 3.9]]}, LO = {}, BUIT = 65535;
  const local = k => LO[k] || (LO[k] = kvGet('gx:' + k).catch(() => null).then(x => x && x.L && x.L.length ? x : null));
  async function baixa(K) {
    const O = await lector(), R = {}; estacions(); for (const k of K) {
      const m = MOD[k]; let a = 0, b = 0, c = m.ny, d = m.nx; if (ZN[k]) { const [[la0, lo0], [la1, lo1]] = ZN[k], Q = []; for (let i = 0; i <= 8; i++) for (const [la, lo] of [[la0 + (la1 - la0) * i / 8, lo0], [la0 + (la1 - la0) * i / 8, lo1], [la0, lo0 + (lo1 - lo0) * i / 8], [la1, lo0 + (lo1 - lo0) * i / 8]]) Q.push(ij(m, la, lo)); a = Math.max(0, Math.floor(Math.min(...Q.map(q => q[0]))) - 5); c = Math.min(m.ny, Math.ceil(Math.max(...Q.map(q => q[0]))) + 6); b = Math.max(0, Math.floor(Math.min(...Q.map(q => q[1]))) - 5); d = Math.min(m.nx, Math.ceil(Math.max(...Q.map(q => q[1]))) + 6); }
      const op = {type: O.OmDataType.FloatArray, ranges: [{start: a, end: c}, {start: b, end: d}]}, vell = await local(k), ara = Date.now(), L = [], dm = new Date(); dm.setDate(dm.getDate() + 1); dm.setHours(8, 0, 0, 0); let ref = '', h = vell && vell.a === a && vell.b === b && vell.h && vell.h.length === (c - a) * (d - b) ? vell.h : null;
      for (const t of [...new Set([ara, ara + 6 * 36e5, ara + 12 * 36e5, ara + 18 * 36e5, ara + 24 * 36e5, ara + 30 * 36e5, +dm])].sort((x, y) => x - y)) { const f = await url(m, t); if (!f || L.some(q => q.u === f.u)) continue; ref = f.r; const g = await (await obre(f.u, 'snow_depth')).read(op), q = new Uint16Array(g.length); for (let i = 0; i < q.length; i++) q[i] = g[i] >= 0 ? Math.min(60000, Math.round(g[i] * 1000)) : BUIT; L.push({t: f.t, u: f.u, g: q}); }
      if (!L.length) continue; if (!h) { const f = await (await obre(`${U}data/${m.n}/static/HSURF.om`, '')).read(op); h = new Int16Array(f.length); for (let i = 0; i < h.length; i++) h[i] = f[i] > -500 ? Math.round(f[i]) : -9999; }
      const x = {t: ara, r: ref, a, b, n: c - a, w: d - b, h, L}; await kvSet('gx:' + k, x); LO[k] = Promise.resolve(x); R[k] = x.t; blocs.clear(); LL.clear(); }
    return R;
  }
  // el tros que es demana, de la graella desada. Amb connexió, només si és d'avui; sense, fins a tres dies
  async function delLocal(m, i0, i1, j0, j1, t) {
    const k = m === MOD.ch ? 'ch' : 'eu', x = await local(k), on = navigator.onLine; if (!x || i0 < x.a || j0 < x.b || i1 > x.a + x.n || j1 > x.b + x.w || Date.now() - x.t > (on ? 8 : 72) * 36e5) return null; let l = null, bd = 1e18; for (const q of x.L) { const d = Math.abs(q.t - t); if (d < bd) { bd = d; l = q; } } if (bd > (on ? 3.1 : 48) * 36e5) return null;
    const n = i1 - i0, w = j1 - j0, g = new Float32Array(n * w), h = new Float32Array(n * w); for (let i = 0; i < n; i++) for (let j = 0; j < w; j++) { const o = (i0 + i - x.a) * x.w + j0 + j - x.b, p = i * w + j; g[p] = l.g[o] === BUIT ? NaN : l.g[o] / 1000; h[p] = x.h[o]; } return {g, h, i0, j0, w, n, r: x.r};
  }
  // un rectangle de caselles: gruix i alçada de cadascuna
  async function finestra(m, i0, i1, j0, j1, t, senseH) {
    i0 = Math.max(0, i0); j0 = Math.max(0, j0); i1 = Math.min(m.ny, i1); j1 = Math.min(m.nx, j1); const loc = await delLocal(m, i0, i1, j0, j1, t); if (loc) return loc; const f = await url(m, t); if (!f) return null; const O = await lector(), R = [{start: i0, end: i1}, {start: j0, end: j1}], op = {type: O.OmDataType.FloatArray, ranges: R};
    const [g, h] = await Promise.all([obre(f.u, 'snow_depth').then(r => r.read(op)), senseH ? null : obre(`${U}data/${m.n}/static/HSURF.om`, '').then(r => r.read(op))]); return {g, h, i0, j0, w: j1 - j0, n: i1 - i0, r: f.r};
  }
  /* gruix en un punt: de les caselles del voltant, manen les properes i, sobretot, les d'alçada semblant.
     Una casella d'1 km pot tenir 500 m més o menys que el camí, i la neu canvia molt amb l'alçada */
  function punt(m, F, i, j, ele) {
    const v = Math.ceil(m.R / m.km), a = Math.round(i), b = Math.round(j); let w = 0, s = 0; for (let y = Math.max(F.i0, a - v); y <= Math.min(F.i0 + F.n - 1, a + v); y++) for (let x = Math.max(F.j0, b - v); x <= Math.min(F.j0 + F.w - 1, b + v); x++) {
      const d = Math.hypot(y - i, x - j) * m.km; if (d > m.R) continue; const k = (y - F.i0) * F.w + x - F.j0, g = F.g[k], h = F.h[k]; if (!(g >= 0) || !(h > -500)) continue; const e = h - ele, q = Math.exp(-((d / m.sd) ** 2) - (e / m.se) ** 2) + 1e-9 * Math.exp(-Math.abs(e) / 50); w += q; s += q * Math.min(g, 6); }
    return w ? s / w : NaN;
  }
  /* Estacions que mesuren la neu (unes 800: SLF, Météo-France amb les estacions d'esquí, Meteocat, Tirol, GeoSphere, Trentino, Llombardia, ARSO, DWD).
     Es recullen a GitHub dos cops al dia, amb la diferència amb el model ja calculada: aquí és un sol fitxer de 20 kB i cap lectura més.
     Traient cada estació i estimant-la amb les altres, l'error baixa de 28 a 20 cm als Alps i de 17 a 15 al Pirineu. La correcció d'ahir hi fa gairebé el mateix que la d'ara (31 contra 30 cm en una prova a Suïssa) */
  const UE = 'https://daniroes.github.io/rutes-i-cims-satellit/estacions.json', EM = {t: 0, p: null};
  const demanaE = () => fetch(UE + '?' + Math.floor(Date.now() / 36e5), AbortSignal.timeout ? {signal: AbortSignal.timeout(12000)} : {}).then(r => { if (!r.ok) throw new Error('estacions ' + r.status); return r.json(); }).then(j => { if (!j || !Array.isArray(j.s)) throw new Error('estacions'); const x = {t: Date.now(), j}; kvSet('gxest2', x).catch(() => {}); return x; });
  // el que hi ha al mòbil serveix de seguida; si té més de tres hores, de fons es mira si n'hi ha de noves
  function estacions() {
    if (EM.p && Date.now() - EM.t < 18e5) return EM.p; EM.t = Date.now();
    return EM.p = (async () => { let x = await kvGet('gxest2').catch(() => null); if (navigator.onLine && (!x || Date.now() - x.t > 108e5)) { const p = demanaE(); if (!x || Date.now() / 1000 - x.j.t > 36 * 3600) x = await p.catch(() => x); else p.then(() => { EM.t = 0; }).catch(() => {}); }
      if (!x) { EM.t = Date.now() - 174e4; return []; } const ara = Date.now() / 36e5; return x.j.s.concat(await kvGet('gxsaih').catch(() => null) || []).filter(s => ara - s[7] < 120).map(s => ({n: s[0], la: s[1], lo: s[2], e: s[3], h: s[4] / 100, ch: s[5], eu: s[6], t: s[7] * 36e5})); })();
  }
  /* Telenivòmetres de la Confederació de l'Ebre: els llegeix el mòbil, amb la clau de cadascú (el servidor no contesta a GitHub). S: [nom, lat, lon, alçada, cm, hora en ms] */
  async function saih(S) { const m = MOD.eu, v = Math.ceil(m.R / m.km) + 1, L = []; for (const s of S) { let f = null; try { const [i, j] = ij(m, s[1], s[2]), F = await finestra(m, Math.floor(i) - v, Math.ceil(i) + v + 1, Math.floor(j) - v, Math.ceil(j) + v + 1, Date.now()), g = F ? punt(m, F, i, j, s[3]) : NaN; if (!isNaN(g)) f = Math.round(s[4] - g * 100); } catch (e) {} L.push([s[0], s[1], s[2], s[3], s[4], null, f != null && Math.abs(f) <= 150 ? f : null, s[5] / 36e5]); } await kvSet('gxsaih', L); EM.t = 0; return L.filter(x => x[6] != null).length; }
  const dKm = (a, b, c, d) => Math.hypot((a - c) * 111.2, (b - d) * 111.2 * Math.cos(a * rad));
  // quant s'equivoca el model a les estacions de la zona i fins a R km, i què toca corregir a un altre lloc: menys com més lluny i com més diferent l'alçada
  async function falla(m, a, b, c, d, R) { const g = R / 111, k = m === MOD.ch ? 'ch' : 'eu'; return (await estacions()).filter(s => s[k] != null && s.la > a - g && s.la < c + g && s.lo > b - g * 1.5 && s.lo < d + g * 1.5).map(s => ({...s, f: s[k] / 100})); }
  const corr = (m, S, la, lo, e) => { let w = 0, q = 0; const ch = m === MOD.ch, r = ch ? 15 : 10, h = ch ? 250 : 300; for (const s of S) { const d = dKm(la, lo, s.la, s.lo); if (d > r * 2.5) continue; const k = Math.exp(-((d / r) ** 2) - ((s.e - e) / h) ** 2); w += k; q += k * s.f; } return w ? q / (w + (ch ? .15 : .5)) : 0; };
  /* al llarg d'una ruta, en cm: ara i demà al matí */
  async function ruta(P) {
    const k = tria(P); if (!k) return null; const m = MOD[k], I = P.map(p => ij(m, p[0], p[1])), v = Math.ceil(m.R / m.km) + 1; let a = 1e9, b = -1e9, c = 1e9, d = -1e9; for (const [i, j] of I) { a = Math.min(a, i); b = Math.max(b, i); c = Math.min(c, j); d = Math.max(d, j); }
    const dm = new Date(); dm.setDate(dm.getDate() + 1); dm.setHours(8, 0, 0, 0); const W = t => finestra(m, Math.floor(a) - v, Math.ceil(b) + v + 1, Math.floor(c) - v, Math.ceil(d) + v + 1, t), la = P.map(p => p[0]), lo = P.map(p => p[1]), min = q => q.reduce((x, y) => Math.min(x, y)), max = q => q.reduce((x, y) => Math.max(x, y)), [A, D, E] = await Promise.all([W(Date.now()), W(+dm).catch(() => null), falla(m, min(la), min(lo), max(la), max(lo), m === MOD.ch ? 38 : 30).catch(() => [])]); if (!A) return null; const C = P.map(p => E.length ? corr(m, E, p[0], p[1], p[2]) : 0);
    const G = F => F && I.map(([i, j], n) => { const g = punt(m, F, i, j, P[n][2]); return isNaN(g) ? -1 : Math.round(Math.max(0, g + C[n]) * 100); });
    // les tres estacions més útils: a prop i d'una alçada que la ruta toca
    const e0 = min(P.map(p => p[2])), e1 = max(P.map(p => p[2])), pas = Math.max(1, Math.floor(P.length / 40)), T = E.map(s => { let k = 1e9; for (let i = 0; i < P.length; i += pas) k = Math.min(k, dKm(P[i][0], P[i][1], s.la, s.lo)); return {n: s.n, e: Math.round(s.e), h: Math.round(s.h * 100), t: s.t, km: Math.round(k), p: k + Math.max(0, e0 - s.e, s.e - e1) / 20}; }).filter(s => s.km <= 30 && s.p < 45).sort((x, y) => x.p - y.p).slice(0, 3).map(({p, ...s}) => s);
    return {k, r: A.r, g: G(A), d: G(D), est: T, aj: E.length > 0};
  }
  /* capa del mapa. [des de cm, color] */
  const COL = [[1, [236, 214, 150, 150]], [10, [176, 224, 240, 165]], [25, [104, 178, 232, 175]], [50, [48, 118, 214, 180]], [100, [74, 58, 176, 185]], [200, [120, 30, 130, 190]]];
  async function capa(z, x, y, alt) {
    const N = 32, n = 2 ** z, la = q => Math.atan(Math.sinh(Math.PI * (1 - 2 * q / n))) / rad, P = []; for (let j = 0; j <= N; j++) for (let i = 0; i <= N; i++) P.push([la(y + j / N), (x + i / N) / n * 360 - 180]);
    const im = new ImageData(256, 256), p = im.data, cv = new OffscreenCanvas(256, 256), fi = () => { cv.getContext('2d').putImageData(im, 0, 0); return {b: imDe(cv, im)}; }, k = tria(P); if (!k) return fi();
    const m = MOD[k], I = P.map(q => ij(m, q[0], q[1])), v = Math.ceil(m.R / m.km) + 1; let a = 1e9, b = -1e9, c = 1e9, d = -1e9; for (const [i, j] of I) { a = Math.min(a, i); b = Math.max(b, i); c = Math.min(c, j); d = Math.max(d, j); }
    const [F, E] = await Promise.all([finestra(m, Math.floor(a) - v, Math.ceil(b) + v + 1, Math.floor(c) - v, Math.ceil(d) + v + 1, Date.now(), !alt), alt ? alt(z, x, y) : null]); if (!F) return fi(); const Z = E ? await falla(m, P[P.length - 1][0], P[0][1], P[0][0], P[P.length - 1][1], m === MOD.ch ? 38 : 30).catch(() => []) : [];
    /* amb relleu: a cada node de la reixa es calcula el gruix a sis alçades, i cada píxel agafa la seva */
    const G = (N + 1) * (N + 1), sp = q => { const u = Math.min(N - 1e-6, (q + .5) / 256 * N), i = Math.floor(u); return [i, u - i]; };
    if (E) { let lo = 1e9, hi = -1e9; for (const e of E) if (e === e) { lo = Math.min(lo, e); hi = Math.max(hi, e); } if (hi < lo) return fi(); const K = Math.max(2, Math.min(24, Math.ceil((hi - lo) / 100) + 1)), st = Math.max(1, (hi - lo) / (K - 1)), T = new Float32Array(9 * 9 * K);
      for (let j = 0; j < 9; j++) for (let i = 0; i < 9; i++) { const o = j * 4 * (N + 1) + i * 4, [u, w] = I[o]; for (let h = 0; h < K; h++) T[(j * 9 + i) * K + h] = Math.max(0, punt(m, F, u, w, lo + h * st) + (Z.length ? corr(m, Z, P[o][0], P[o][1], lo + h * st) : 0)); }
      for (let y1 = 0; y1 < 256; y1++) for (let x1 = 0; x1 < 256; x1++) { const e = E[y1 * 256 + x1]; if (e !== e) continue; const u = (x1 + .5) / 32, w = (y1 + .5) / 32, i = Math.min(7, Math.floor(u)), j = Math.min(7, Math.floor(w)), fu = u - i, fw = w - j, q = (e - lo) / st, h = Math.min(K - 2, Math.floor(q)), fh = q - h; let s = 0; for (let b1 = 0; b1 < 2; b1++) for (let a1 = 0; a1 < 2; a1++) { const o = ((j + b1) * 9 + i + a1) * K + h; s += (a1 ? fu : 1 - fu) * (b1 ? fw : 1 - fw) * (T[o] * (1 - fh) + T[o + 1] * fh); } pinta(y1 * 256 + x1, s * 100); }
    } else { const V = new Float32Array(G); for (let q = 0; q < G; q++) { const i = Math.floor(I[q][0]), j = Math.floor(I[q][1]), u = I[q][0] - i, w = I[q][1] - j, g = (r, s) => { const x = F.g[(r - F.i0) * F.w + s - F.j0]; return x >= 0 ? x : 0; }; V[q] = (g(i, j) * (1 - u) + g(i + 1, j) * u) * (1 - w) + (g(i, j + 1) * (1 - u) + g(i + 1, j + 1) * u) * w; }
      for (let y1 = 0; y1 < 256; y1++) { const [j, w] = sp(y1); for (let x1 = 0; x1 < 256; x1++) { const [i, u] = sp(x1), o = j * (N + 1) + i; pinta(y1 * 256 + x1, 100 * ((V[o] * (1 - u) + V[o + 1] * u) * (1 - w) + (V[o + N + 1] * (1 - u) + V[o + N + 2] * u) * w)); } } }
    function pinta(o, cm) { let c = null; for (const [l, q] of COL) if (cm >= l) c = q; if (c) { o *= 4; p[o] = c[0]; p[o + 1] = c[1]; p[o + 2] = c[2]; p[o + 3] = c[3]; } }
    return fi();
  }
  // quan s'obre el menú de capes: el que costa de començar
  async function prep(la, lo) { const k = tria([[la, lo]]); if (!k) return 0; const m = MOD[k], f = await url(m, Date.now()); if (!f || await delLocal(m, ...(([i, j]) => [Math.floor(i), Math.floor(i) + 1, Math.floor(j), Math.floor(j) + 1])(ij(m, la, lo)), Date.now())) return 0; await Promise.all([estacions(), obre(f.u, 'snow_depth'), obre(`${U}data/${m.n}/static/HSURF.om`, '')]); return 1; }
  return {ruta, capa, baixa, prep, saih};
})();
