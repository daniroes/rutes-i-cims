/* Fita Superior — camins sense connexió.
   Troba el camí entre dos punts amb els camins del mapa baixat (trossos vectorials de zoom 13 del paquet) i el relleu del mòbil.
   El mapa no porta els encreuaments d'OpenStreetMap: es tornen a trobar aquí, tallant cada camí on en toca o en creua un altre. */
'use strict';
const CM = {T: new Map(), Z: 13, max: 60};
// lector mínim de trossos vectorials (format MVT): només línies i les propietats que calen
function mvt(buf, vull, punts, pol) {
  const b = new Uint8Array(buf), td = new TextDecoder(); let p = 0;
  const vi = () => { let r = 0, s = 1, x; do { x = b[p++]; r += (x & 127) * s; s *= 128; } while (x > 127); return r; };
  const salta = w => { if (w === 0) vi(); else if (w === 2) { const n = vi(); p += n; } else if (w === 5) p += 4; else p += 8; };
  const out = [];
  while (p < b.length) {
    const t = vi(); if (t >> 3 !== 3) { salta(t & 7); continue; }
    const fi = vi() + p; let nom = '', ext = 4096; const K = [], V = [], F = [];
    while (p < fi) {
      const g = vi(), f = g >> 3;
      if (f === 1) { const n = vi(); nom = td.decode(b.subarray(p, p + n)); p += n; }
      else if (f === 2) { const n = vi(); F.push([p, p + n]); p += n; }
      else if (f === 3) { const n = vi(); K.push(td.decode(b.subarray(p, p + n))); p += n; }
      else if (f === 4) { const n = vi(), e = p + n; let v = null; while (p < e) { const q = vi(); if (q >> 3 === 1) { const m = vi(); v = td.decode(b.subarray(p, p + m)); p += m; } else if ((q & 7) === 0) { v = vi(); if (q >> 3 === 6) v = v % 2 ? -(v + 1) / 2 : v / 2; } else salta(q & 7); } V.push(v); }
      else if (f === 5) ext = vi(); else salta(g & 7);
    }
    if (!vull.includes(nom)) continue;
    const q0 = p;
    for (const [a, z] of F) {
      p = a; let tipus = 0, tg = null, ge = null, id = 0;
      while (p < z) { const g = vi(), f = g >> 3; if (f === 1) id = vi(); else if (f === 2) { const n = vi(); tg = [p, p + n]; p += n; } else if (f === 3) tipus = vi(); else if (f === 4) { const n = vi(); ge = [p, p + n]; p += n; } else salta(g & 7); }
      if (!(tipus === 2 || (punts && tipus === 1) || (pol && tipus === 3)) || !ge) continue; const idp = tipus === 3 ? a + 1 : 0;
      const P = {}; if (tg) { p = tg[0]; while (p < tg[1]) { const k = vi(), v = vi(); P[K[k]] = V[v]; } }
      p = ge[0]; let x = 0, y = 0, L = null;
      while (p < ge[1]) { const c = vi(), n = c >> 3; if ((c & 7) === 7) continue; for (let i = 0; i < n; i++) { const dx = vi(), dy = vi(); x += dx % 2 ? -(dx + 1) / 2 : dx / 2; y += dy % 2 ? -(dy + 1) / 2 : dy / 2; if ((c & 7) === 1) { L = []; out.push({nom, P, L, pol: idp, id}); } L.push(x / ext, y / ext); } }
    }
    p = q0;
  }
  return out;
}
// per a cada mena de via: [classe per al dibuix (1-6 = T, 0 camí, 9 pista o carretera), com costa a peu, en BTT, en bici, (salt), corrent per asfalt, corrent per muntanya, si és asfalt]
const NO = Infinity;
function viaDe(f) {
  const P = f.P;
  if (f.nom === 'transportation') {
    const c = {track: [9, 1.05, 1, 2.5, 0, NO, 1.15, 0], minor: [9, 1.12, 1.1, 1, 0, 1, 2.3, 1], service: [9, 1.12, 1.15, 1.3, 0, 1.25, 2.3, 1], tertiary: [9, 1.45, 1.4, 1, 0, 1.7, 3.2, 1], secondary: [9, 2.6, 2.2, 1.15, 0, 3.2, 5, 1], primary: [9, 5, 4, 1.6, 0, 8, 9, 1]}[P.class]; return c || null;
  }
  if (P.highway === 'via_ferrata') return null;
  const s = SAC[P.sac_scale] || 0, inv = {bad: 1.25, horrible: 1.5, no: 1.8}[P.trail_visibility] || 1;
  if (P.highway === 'track') return [s || 9, 1.05, 1, 2.5, 0, NO, 1.15, 0];
  if (P.highway === 'cycleway') return [9, 1.1, 1, 1, 0, .95, 1.9, 1];
  if (P.highway === 'steps') return [s, 1.1, 6, NO, 0, 3, 1.2, 0];
  return [s, [1, 1, 1, 1.1, 1.6, 3, 5][s] * inv, [1.3, 1.2, 1.5, 2.6, 6, NO, NO][s], P.highway === 'footway' ? 3 : NO, 0, P.highway === 'footway' && !s ? 1.1 : NO, P.highway === 'footway' && !s ? 1.5 : [1, .95, 1, 1.4, 4, NO, NO][s] * inv, P.highway === 'footway' && !s ? 1 : 0];
}
/* On no hi ha la zona baixada, els mateixos camins surten dels trossos d'internet que ja fa servir el mapa: carreteres, aigua i bosc d'OpenFreeMap
   i camins d'OpenStreetMap US. Queden desats al mòbil com els altres, i un lloc ja mirat també va sense cobertura. */
const WB = {t: 'https://tiles.openstreetmap.us/vector/trails/{z}/{x}/{y}.mvt', o: null};
const wbO = () => WB.o || (WB.o = fetch('https://tiles.openfreemap.org/planet', self.AbortSignal && AbortSignal.timeout ? {signal: AbortSignal.timeout(9000)} : {}).then(r => r.json()).then(j => j.tiles[0]), WB.o.catch(() => { setTimeout(() => { WB.o = null; }, 4000); }), WB.o);
async function trosF(x, y, vull, pol, sols) {
  const b = await PK.tros('o', CM.Z, x, y); if (b) return mvt(b, vull, false, pol);
  const buit = e => { if (e && e.status === 404) return new ArrayBuffer(0); throw e; }, o = async (z = CM.Z, i = x, j = y) => { const u = await wbO().catch(() => null); if (!u && !await VT.te('ofm', z, i, j)) throw new Error('xarxa'); return VT.agafa('ofm', z, i, j, u || 'https://desat.invalid/'); };
  const [a, t] = await Promise.all([o().catch(buit), sols ? null : VT.agafa('ustr', CM.Z, x, y, WB.t).catch(buit)]), fi = !sols && !pol && a.byteLength > 0 && a.byteLength < 6e4, L = mvt(a, vull.filter(n => n !== 'trail' && !(fi && n === 'transportation')), false, pol); if (t && vull.includes('trail')) for (const f of mvt(t, ['trail'])) L.push(f);
  // a muntanya aquest tros encara no porta totes les pistes: surten dels quatre de sota, que allà pesen ben poc
  if (fi) { const R = await Promise.all([0, 1, 2, 3].map(i => o(CM.Z + 1, x * 2 + (i & 1), y * 2 + (i >> 1)).catch(buit).catch(() => null))); if (R.some(r => !r)) for (const f of mvt(a, ['transportation'])) L.push(f); else R.forEach((r, i) => { for (const f of mvt(r, ['transportation'])) { const l = f.L; for (let k = 0; k < l.length; k += 2) { l[k] = (l[k] + (i & 1)) / 2; l[k + 1] = (l[k + 1] + (i >> 1)) / 2; } L.push(f); } }); }
  return L;
}
async function trosCamins(x, y, sols) {
  const k = x + '_' + y + (sols ? 's' : ''); if (CM.T.has(k)) { const v = CM.T.get(k); CM.T.delete(k); CM.T.set(k, v); return v; }
  let b = null; try { b = await trosF(x, y, ['trail', 'transportation', 'waterway', 'boundary'], false, sols); } catch (e) { return null; } const r = [];
  { r.riu = []; r.fro = []; for (const f of b) { if (f.nom === 'boundary') { if ((f.P.admin_level || 2) <= 2) r.fro.push(f.L); continue; } if (f.nom === 'waterway') { if (f.P.class === 'river') r.riu.push(f.L); continue; } const v = viaDe(f); if (v) r.push([v, f.L]); } }
  CM.T.set(k, r); if (CM.T.size > 160) CM.T.delete(CM.T.keys().next().value); return r;
}
// a la bici de carretera, només carreteres i carrils bici (cap pista ni camí)
const apta = (v, k) => v[k] !== NO && (k !== 3 || v[3] < 2.5);
// munta la xarxa de tots els trossos: coordenades en metres respecte de l'origen
async function xarxa(bb, k = 0, max = CM.max, web = false) {
  const N = 2 ** CM.Z, x0 = Math.floor(mx(bb[1]) * N), x1 = Math.floor(mx(bb[3]) * N), y0 = Math.floor(my(bb[2]) * N), y1 = Math.floor(my(bb[0]) * N);
  if ((x1 - x0 + 1) * (y1 - y0 + 1) > max) return null;
  const M = 40075016.686 * Math.cos((bb[0] + bb[2]) / 2 * rad) / N; let falta = 0;
  // d'internet, sis trossos a la vegada; si en falten massa, val més dir-ho que fer una volta amb forats
  const TT = new Map(); if (web) { const Q = []; for (let ty = y0; ty <= y1; ty++) for (let tx = x0; tx <= x1; tx++) Q.push([tx, ty]); const n = Q.length; await Promise.all(Array.from({length: 6}, async () => { for (let q; (q = Q.pop());) TT.set(q[0] + '_' + q[1], await trosCamins(q[0], q[1], k === 3)); })); if ([...TT.values()].filter(t => !t).length > n * .15) return null; }
  const X = [], Y = [], S = [], RIU = [], FRO = [];   // S: [a, b, via]
  for (let ty = y0; ty <= y1; ty++) for (let tx = x0; tx <= x1; tx++) {
    const T = web ? TT.get(tx + '_' + ty) : await trosCamins(tx, ty); if (!T) { falta++; continue; }
    const ox = (tx - x0) * M, oy = (ty - y0) * M; for (const L of T.riu || []) for (let i = 2; i < L.length; i += 2) RIU.push([ox + L[i - 2] * M, oy + L[i - 1] * M, ox + L[i] * M, oy + L[i + 1] * M]);
    for (const L of T.fro || []) for (let i = 2; i < L.length; i += 2) FRO.push([ox + L[i - 2] * M, oy + L[i - 1] * M, ox + L[i] * M, oy + L[i + 1] * M]);
    for (const [v, L] of T) if (!k || apta(v, k)) for (let i = 0; i < L.length; i += 2) { X.push(ox + L[i] * M); Y.push(oy + L[i + 1] * M); if (i) S.push([X.length - 2, X.length - 1, v]); }
  }
  if (!S.length) return falta ? null : 0;
  // graella de trams, per trobar els que es toquen
  const C = 60, G = new Map(), clau = (i, j) => i * 65536 + j;
  const posa = s => { const [a, b] = S[s], i0 = Math.floor((Math.min(X[a], X[b]) - 8) / C), i1 = Math.floor((Math.max(X[a], X[b]) + 8) / C), j0 = Math.floor((Math.min(Y[a], Y[b]) - 8) / C), j1 = Math.floor((Math.max(Y[a], Y[b]) + 8) / C); for (let i = i0; i <= i1; i++) for (let j = j0; j <= j1; j++) { const k = clau(i + 99, j + 99); let q = G.get(k); if (!q) G.set(k, q = []); q.push(s); } };
  for (let s = 0; s < S.length; s++) posa(s);
  // punts que són el mateix lloc (extrems, vores de tros, encreuaments): s'ajunten
  const pare = X.map((_, i) => i), arrel = i => { while (pare[i] !== i) i = pare[i] = pare[pare[i]]; return i; }, junta = (a, b) => { a = arrel(a); b = arrel(b); if (a !== b) pare[b] = a; };
  const nSeg = new Uint8Array(X.length); for (const [a, b] of S) { nSeg[a]++; nSeg[b]++; }
  const talls = new Map(), talla = (s, t, n) => { let q = talls.get(s); if (!q) talls.set(s, q = []); q.push([t, n]); };
  const TOL = 4;
  for (const q of G.values()) for (let u = 0; u < q.length; u++) for (let w = u + 1; w < q.length; w++) {
    const s = q[u], r = q[w], [a, b] = S[s], [c, d] = S[r]; if (a === c || a === d || b === c || b === d) continue;
    if (Math.max(X[a], X[b]) + TOL < Math.min(X[c], X[d]) || Math.max(X[c], X[d]) + TOL < Math.min(X[a], X[b]) || Math.max(Y[a], Y[b]) + TOL < Math.min(Y[c], Y[d]) || Math.max(Y[c], Y[d]) + TOL < Math.min(Y[a], Y[b])) continue;
    const ax = X[a], ay = Y[a], bx = X[b] - ax, by = Y[b] - ay, cx = X[c], cy = Y[c], dx = X[d] - cx, dy = Y[d] - cy, z = bx * dy - by * dx;
    if (Math.abs(z) > 1e-6) { const t = ((cx - ax) * dy - (cy - ay) * dx) / z, m = ((cx - ax) * by - (cy - ay) * bx) / z; if (t > .001 && t < .999 && m > .001 && m < .999) { const n = X.length; X.push(ax + t * bx); Y.push(ay + t * by); pare.push(n); talla(s, t, n); talla(r, m, n); continue; } }
    // un extrem que arriba a tocar de l'altre tram
    const TOL_ = p => nSeg[p] === 1 ? TOL : 1.3;   // els punts del mig d'un camí també poden ser un encreuament: hi passen tots dos camins i cap no hi acaba
    const prop = (p, e, ex, ey, o) => { const l = ex * ex + ey * ey || 1e-9, t = Math.max(0, Math.min(1, ((X[p] - X[o]) * ex + (Y[p] - Y[o]) * ey) / l)), h = Math.hypot(X[o] + t * ex - X[p], Y[o] + t * ey - Y[p]); return h <= TOL_(p) ? [t, l] : null; };
    for (const p of [a, b]) { const h = prop(p, r, dx, dy, c); if (h) h[0] * Math.sqrt(h[1]) < 1 ? junta(p, c) : (1 - h[0]) * Math.sqrt(h[1]) < 1 ? junta(p, d) : talla(r, h[0], p); }
    for (const p of [c, d]) { const h = prop(p, s, bx, by, a); if (h) h[0] * Math.sqrt(h[1]) < 1 ? junta(p, a) : (1 - h[0]) * Math.sqrt(h[1]) < 1 ? junta(p, b) : talla(s, h[0], p); }
  }
  const E = new Map(), aresta = (a, b, v) => { a = arrel(a); b = arrel(b); if (a === b) return; const l = Math.hypot(X[a] - X[b], Y[a] - Y[b]); for (const [i, j] of [[a, b], [b, a]]) { let q = E.get(i); if (!q) E.set(i, q = []); q.push([j, l, v]); } };
  const trams = [];
  for (let s = 0; s < S.length; s++) { const [a, b, v] = S[s], q = talls.get(s); let p = a; if (q) for (const [, n] of q.sort((m, n) => m[0] - n[0])) { trams.push([p, n, v]); p = n; } trams.push([p, b, v]); }
  for (const t of trams) aresta(...t);
  /* El mapa baixat no porta passos de vianants, voreres, entrades de cases ni passadissos d'aparcament: alguns camins s'hi acaben a pocs metres del següent
     i semblava que no es tocaven. Un camí que no surt enlloc s'uneix amb el que tingui a menys de 14 m i, si l'altre tampoc no surt enlloc, a menys de 38 m
     (amb un cost, i mai per sobre d'un riu). */
  const mort = new Set(); for (const [n, q] of E) if (q.length === 1) mort.add(n);
  const talla2 = (ax, ay, bx, by, [cx, cy, dx, dy]) => { const s = (x, y, p, q, u, w) => (p - x) * (w - y) - (q - y) * (u - x); return s(ax, ay, bx, by, cx, cy) * s(ax, ay, bx, by, dx, dy) < 0 && s(cx, cy, dx, dy, ax, ay) * s(cx, cy, dx, dy, bx, by) < 0; };
  const pont = [];
  for (const n of mort) {
    const px = X[n], py = Y[n], veu = E.get(n)[0][0], v0 = E.get(n)[0][2], i0 = Math.floor((px - 38) / C), i1 = Math.floor((px + 38) / C), j0 = Math.floor((py - 38) / C), j1 = Math.floor((py + 38) / C); let b = null; const vist = new Set();
    for (let i = i0; i <= i1; i++) for (let j = j0; j <= j1; j++) for (const s of G.get(clau(i + 99, j + 99)) || []) {
      if (vist.has(s)) continue; vist.add(s); const [a, c, v] = S[s], ra = arrel(a), rc = arrel(c); if (ra === n || rc === n || ra === veu || rc === veu) continue;
      const ex = X[c] - X[a], ey = Y[c] - Y[a], l = ex * ex + ey * ey || 1e-9, t = Math.max(0, Math.min(1, ((px - X[a]) * ex + (py - Y[a]) * ey) / l)), d = Math.hypot(X[a] + t * ex - px, Y[a] + t * ey - py);
      const fi = t < .02 && mort.has(ra) || t > .98 && mort.has(rc); if (d > (fi ? 38 : 14)) continue; const w = d * (fi && d > 14 ? 1.4 : 1); if (!b || w < b[0]) b = [w, d, a, c, t, v];
    }
    if (b && !RIU.some(q => talla2(px, py, X[b[2]] + b[4] * (X[b[3]] - X[b[2]]), Y[b[2]] + b[4] * (Y[b[3]] - Y[b[2]]), q))) pont.push([n, b, v0]);
  }
  for (const [n, [, d, a, c, t, v], v0] of pont) {
    const k = d > 14 ? 3 : 1.6, w = [0, k, Math.max(k, v[2], v0[2]), v[3] === NO || v0[3] === NO ? NO : k, 0, v[5] === NO || v0[5] === NO ? NO : k, k, 1]; let m = t < .02 ? arrel(a) : t > .98 ? arrel(c) : -1;
    if (m < 0) { m = X.length; X.push(X[a] + t * (X[c] - X[a])); Y.push(Y[a] + t * (Y[c] - Y[a])); pare.push(m); aresta(m, a, v); aresta(m, c, v); trams.push([m, a, v], [m, c, v]); }

    aresta(n, m, w); trams.push([n, m, w]);
  }
  const lat = i => tileLat(y0 + Y[i] / M, CM.Z), lon = i => (x0 + X[i] / M) / N * 360 - 180;
  return {X, Y, E, trams, arrel, lat, lon, falta, FRO, de: (la, lo) => [(mx(lo) * N - x0) * M, (my(la) * N - y0) * M], nous(x, y) { const n = X.length; X.push(x); Y.push(y); pare.push(n); return n; }, aresta};
}
async function camiLocal(a, b, prof, web) {
  const k = {peu: 1, btt: 2, bici: 3}[prof]; if (!k) return null;
  await PK.carrega; if (!web && (!PK.te(a[0], a[1]) || !PK.te(b[0], b[1]))) return null;
  const km = Math.hypot((a[0] - b[0]) * 111.2, (a[1] - b[1]) * 111.3 * Math.cos(a[0] * rad)); if (km > 25) return null;
  for (const marge of [Math.max(1.5, km * .35), Math.max(4, km * .9)]) {
    const dla = marge / 111.2, dlo = marge / (111.3 * Math.cos(a[0] * rad));
    const R = await xarxa([Math.min(a[0], b[0]) - dla, Math.min(a[1], b[1]) - dlo, Math.max(a[0], b[0]) + dla, Math.max(a[1], b[1]) + dlo], 0, web ? 60 : CM.max, !!web); if (R === 0) continue; if (!R) return null;
    const {X, Y, E, trams} = R;
    // cada punt s'enganxa al camí més proper (fins a 700 m), però tots dos a la mateixa xarxa: si no, un trosset solt a prop ho espatllaria
    const cp = new Map(), ar = i => { let r = i; while ((cp.get(r) ?? r) !== r) r = cp.get(r); while ((cp.get(i) ?? i) !== r) { const q = cp.get(i) ?? i; cp.set(i, r); i = q; } return r; };
    for (const [i, j, v] of trams) if (v[k] !== NO) { const a1 = ar(R.arrel(i)), b1 = ar(R.arrel(j)); if (a1 !== b1) cp.set(b1, a1); }
    const agafa = p => { const [px, py] = R.de(p[0], p[1]), best = new Map(); for (const [i, j, v] of trams) { if (v[k] === NO) continue; const ex = X[j] - X[i], ey = Y[j] - Y[i], l = ex * ex + ey * ey || 1e-9, t = Math.max(0, Math.min(1, ((px - X[i]) * ex + (py - Y[i]) * ey) / l)), d = Math.hypot(X[i] + t * ex - px, Y[i] + t * ey - py); if (d > 700) continue; const c = ar(R.arrel(i)), q = best.get(c); if (!q || d < q[0]) best.set(c, [d, [i, j, v, t]]); } return best; };
    const CA = agafa(a), CB = agafa(b); let mi = Infinity, tr = null; for (const [c, q] of CA) { const w = CB.get(c); if (w && q[0] + w[0] < mi) { mi = q[0] + w[0]; tr = [q[1], w[1]]; } }
    if (!tr) continue;
    // el camí que toques pot no enllaçar amb la resta. Si el buit és de menys de 150 m s'hi passa recte (i es diu); si no, no s'agafa un altre camí lluny sense avisar
    let salt = 0; { const prop = C => { let q = null; for (const [c, w] of C) if (!q || w[0] < q[1][0]) q = [c, w]; return q; }, nA = prop(CA), nB = prop(CB);
      if (nA[0] !== nB[0] && mi - nA[1][0] - nB[1][0] > 40) {
        const de_ = c => trams.filter(t => t[2][k] !== NO && ar(R.arrel(t[0])) === c), TA = de_(nA[0]), TB = de_(nB[0]), [P, G] = TA.length < TB.length ? [TA, TB] : [TB, TA]; let x0 = 1e12, x1 = -1e12, y0 = 1e12, y1 = -1e12; for (const [i, j] of P) for (const n of [i, j]) { x0 = Math.min(x0, X[n]); x1 = Math.max(x1, X[n]); y0 = Math.min(y0, Y[n]); y1 = Math.max(y1, Y[n]); }
        const V = G.filter(([i, j]) => Math.max(X[i], X[j]) > x0 - 150 && Math.min(X[i], X[j]) < x1 + 150 && Math.max(Y[i], Y[j]) > y0 - 150 && Math.min(Y[i], Y[j]) < y1 + 150); let g = null;
        const d2 = (n, [i, j, v], [i2, j2, v2]) => { const ex = X[j] - X[i], ey = Y[j] - Y[i], t = Math.max(0, Math.min(1, ((X[n] - X[i]) * ex + (Y[n] - Y[i]) * ey) / (ex * ex + ey * ey || 1e-9))), d = Math.hypot(X[i] + t * ex - X[n], Y[i] + t * ey - Y[n]); if (d <= 150 && (!g || d < g[0])) g = [d, n, i, j, t, v]; };
        if (P.length * V.length < 4e6) for (const p of P) for (const q of V) { if (Math.min(X[p[0]], X[p[1]]) - 150 > Math.max(X[q[0]], X[q[1]]) || Math.max(X[p[0]], X[p[1]]) + 150 < Math.min(X[q[0]], X[q[1]]) || Math.min(Y[p[0]], Y[p[1]]) - 150 > Math.max(Y[q[0]], Y[q[1]]) || Math.max(Y[p[0]], Y[p[1]]) + 150 < Math.min(Y[q[0]], Y[q[1]])) continue; d2(p[0], q, p); d2(p[1], q, p); d2(q[0], p, q); d2(q[1], p, q); }
        if (g) { const [d, n, i, j, t, v] = g, m = R.nous(X[i] + t * (X[j] - X[i]), Y[i] + t * (Y[j] - Y[i])); R.aresta(m, i, v); R.aresta(m, j, v); R.aresta(n, m, [0, 3, 5, NO, 1]); tr = [nA[1][1], nB[1][1]]; mi = nA[1][0] + nB[1][0]; salt = d; }
      } }
    const punt = m => { const n = R.nous(X[m[0]] + m[3] * (X[m[1]] - X[m[0]]), Y[m[0]] + m[3] * (Y[m[1]] - Y[m[0]])); return [n, m]; }, A = punt(tr[0]), B = punt(tr[1]);
    for (const [n, m] of [A, B]) { R.aresta(n, m[0], m[2]); R.aresta(n, m[1], m[2]); }
    if (A[1][0] === B[1][0] && A[1][1] === B[1][1]) R.aresta(A[0], B[0], A[1][2]);
    // cerca A*: metres, segons la mena de via, i la pujada (pujar 1 m costa com fer-ne 7 de pla; a la bici, 12)
    const pu = k === 1 ? 7 : 12, alt = new Map(), el = async n => { let e = alt.get(n); if (e === undefined) { try { e = await sample(R.lat(n), R.lon(n), 'el'); } catch (x) { e = NaN; } alt.set(n, e); } return e; };
    const ini = R.arrel(A[0]), fi = R.arrel(B[0]), g = new Map([[ini, 0]]), ve = new Map(), tan = new Set(), H = [[0, ini]], h = n => Math.hypot(X[n] - X[fi], Y[n] - Y[fi]), minF = 1;
    const puja = v => { H.push(v); let i = H.length - 1; while (i) { const p = (i - 1) >> 1; if (H[p][0] <= H[i][0]) break; [H[p], H[i]] = [H[i], H[p]]; i = p; } };
    const treu = () => { const r = H[0], u = H.pop(); if (H.length) { H[0] = u; let i = 0; for (;;) { let m = i; const e = 2 * i + 1, d = e + 1; if (e < H.length && H[e][0] < H[m][0]) m = e; if (d < H.length && H[d][0] < H[m][0]) m = d; if (m === i) break; [H[m], H[i]] = [H[i], H[m]]; i = m; } } return r; };
    let trobat = false;
    while (H.length) {
      const [, n] = treu(); if (n === fi) { trobat = true; break; } if (tan.has(n)) continue; tan.add(n);
      const e0 = await el(n), gn = g.get(n);
      for (const [m, l, v] of E.get(n) || []) { if (tan.has(m) || v[k] === NO) continue; const e1 = await el(m), c = gn + l * v[k] * minF + (e1 > e0 ? (e1 - e0) * pu : 0); if (c < (g.get(m) ?? Infinity)) { g.set(m, c); ve.set(m, [n, v, l]); puja([c + h(m), m]); } }
    }
    if (!trobat) continue;
    const out = [], diff = []; let n = fi, passa = 0; for (;;) { const e = await el(n); out.push([R.lat(n), R.lon(n), isFinite(e) ? Math.round(e) : null]); const p = ve.get(n); if (!p) break; diff.push([p[2], p[1][0]]); if (p[1][4]) passa = Math.round(salt); n = p[0]; }
    return {c: out.reverse(), diff: diff.reverse(), falta: R.falta, salt: passa, fro: [a, b].map(p => { const [x, y] = R.de(p[0], p[1]); return R.FRO.some(s => { const ex = s[2] - s[0], ey = s[3] - s[1], t = Math.max(0, Math.min(1, ((x - s[0]) * ex + (y - s[1]) * ey) / (ex * ex + ey * ey || 1e-9))); return Math.hypot(s[0] + t * ex - x, s[1] + t * ey - y) < 45; }); })};
  }
  return {c: [], no: 1};
}

/* Rutes circulars: des d'un punt, voltes d'uns quants quilòmetres pels camins del mapa baixat.
   Es busquen els camins més bons des de la sortida, es tria un lloc a mig fer en cada direcció i es torna per on no s'ha passat. */
async function voltes(a, km, prof, CC, quantes = 3) {
  if (prof === 'esqui') return voltesEsqui(a, km, CC || []);
  const k = {peu: 1, btt: 2, bici: 3, asfalt: 5, trail: 6}[prof] || 1, L = km * 1000; await PK.carrega; const web = !PK.te(a[0], a[1]);
  const bici = k === 3, r = Math.min(bici ? 34 : 12, Math.max(2, km * (bici ? .36 : .42))), dla = r / 111.2, dlo = r / (111.3 * Math.cos(a[0] * rad));
  const R = await xarxa([a[0] - dla, a[1] - dlo, a[0] + dla, a[1] + dlo], bici ? 3 : k === 5 ? 5 : 0, bici ? web ? 170 : 420 : 90, web); if (!R) return {no: R === null && web ? bici && km > 55 ? 'gran' : 'mapa' : 'camins'};
  const {X, Y} = R;
  // la xarxa on hi ha el punt de sortida: el camí més proper que porti prou lluny
  const pare = new Map(), ar = i => { let q = i; while ((pare.get(q) ?? q) !== q) q = pare.get(q); while ((pare.get(i) ?? i) !== q) { const n = pare.get(i) ?? i; pare.set(i, q); i = n; } return q; }, llarg = new Map();
  const TR = []; for (const [i, j, v] of R.trams) { if (!apta(v, k)) continue; const p = R.arrel(i), q = R.arrel(j); if (p === q) continue; const l = Math.hypot(X[p] - X[q], Y[p] - Y[q]); TR.push([p, q, l, v, i, j]); const a1 = ar(p), b1 = ar(q); if (a1 !== b1) pare.set(b1, a1); }
  for (const [p, , l] of TR) { const c = ar(p); llarg.set(c, (llarg.get(c) || 0) + l); }
  const [px, py] = R.de(a[0], a[1]); let mi = 700, S = null;
  for (const t of TR) { if (llarg.get(ar(t[0])) < L * .9) continue; const [, , , v, i, j] = t, ex = X[j] - X[i], ey = Y[j] - Y[i], l = ex * ex + ey * ey || 1e-9, u = Math.max(0, Math.min(1, ((px - X[i]) * ex + (py - Y[i]) * ey) / l)), d = Math.hypot(X[i] + u * ex - px, Y[i] + u * ey - py); if (d < mi) { mi = d; S = [i, j, u, v, R.arrel(i), R.arrel(j)]; } }
  if (!S) return {no: 'lluny'};
  const s0 = R.nous(X[S[0]] + S[2] * (X[S[1]] - X[S[0]]), Y[S[0]] + S[2] * (Y[S[1]] - Y[S[0]]));
  for (const q of [S[4], S[5]]) TR.push([s0, q, Math.max(.1, Math.hypot(X[s0] - X[q], Y[s0] - Y[q])), S[3]]);
  // graf compacte: llistes seguides de nombres, que és el que fa que tot plegat vagi de pressa
  const num = new Map(), nod = []; const id = p => { let n = num.get(p); if (n === undefined) { num.set(p, n = nod.length); nod.push(p); } return n; };
  const c0 = ar(S[4]), U = TR.filter(t => t[0] === s0 || ar(t[0]) === c0), A = U.map(t => id(t[0])), B = U.map(t => id(t[1])), n = nod.length, m = U.length;
  const E = new Float32Array(n), fE = await taca(bici ? 11 : 12, a[0] - dla * 1.05, a[1] - dlo * 1.05, a[0] + dla * 1.05, a[1] + dlo * 1.05); for (let i = 0; i < n; i++) E[i] = fE(mx(R.lon(nod[i])) * fE.N, my(R.lat(nod[i])) * fE.N);   // amb 15-30 m n'hi ha prou: el relleu més fi obligava a obrir centenars de trossos
  const ini = new Int32Array(n + 1), cap = new Int32Array(2 * m), ar2 = new Int32Array(2 * m), cost = new Float32Array(2 * m), pu = {1: 7, 5: 9, 6: 4}[k] || 12;
  for (let e = 0; e < m; e++) { ini[A[e] + 1]++; ini[B[e] + 1]++; } for (let i = 0; i < n; i++) ini[i + 1] += ini[i]; const pos = ini.slice();
  for (let e = 0; e < m; e++) for (const [f, t] of [[A[e], B[e]], [B[e], A[e]]]) { const q = pos[f]++; cap[q] = t; ar2[q] = e; const dz = E[t] - E[f]; cost[q] = U[e][2] * U[e][3][k] + (dz > 0 ? dz * pu : 0); }
  const s = num.get(s0), hx = i => X[nod[i]], hy = i => Y[nod[i]];
  const busca = (de, fins, pen, max) => {   // Dijkstra, o A* si hi ha destí
    const g = new Float64Array(n).fill(Infinity), ll = new Float32Array(n), ve = new Int32Array(n).fill(-1), fet = new Uint8Array(n), H = [], K = []; g[de] = 0;
    const h = fins < 0 ? () => 0 : i => Math.hypot(hx(i) - hx(fins), hy(i) - hy(fins));
    const puja = (c, v) => { let i = H.length; H.push(c); K.push(v); while (i) { const p = (i - 1) >> 1; if (H[p] <= c) break; H[i] = H[p]; K[i] = K[p]; i = p; } H[i] = c; K[i] = v; };
    puja(h(de), de);
    while (H.length) {
      const v = K[0], c1 = H.pop(), v1 = K.pop(); if (H.length) { let i = 0; for (;;) { let q = 2 * i + 1; if (q >= H.length) break; if (q + 1 < H.length && H[q + 1] < H[q]) q++; if (H[q] >= c1) break; H[i] = H[q]; K[i] = K[q]; i = q; } H[i] = c1; K[i] = v1; }
      if (fet[v]) continue; fet[v] = 1; if (v === fins) break;
      for (let q = ini[v]; q < ini[v + 1]; q++) { const t = cap[q]; if (fet[t]) continue; const c = g[v] + cost[q] * (pen && pen[ar2[q]] ? 5 : 1), l = ll[v] + U[ar2[q]][2]; if (l > max || c >= g[t]) continue; g[t] = c; ll[t] = l; ve[t] = q; puja(c + h(t), t); }
    }
    return {g, ll, ve, fet};
  };
  const cami = (Q, fi) => { const T = []; let v = fi; while (Q.ve[v] >= 0) { const q = Q.ve[v]; T.push(q); const e = ar2[q]; v = A[e] === v ? B[e] : A[e]; } return T.reverse(); };
  const Q = busca(s, -1, null, L * .62), cub = new Map();
  for (let i = 0; i < n; i++) {
    if (!Q.fet[i] || ini[i + 1] - ini[i] < 3) continue; const l = Q.ll[i]; if (l < L * .3 || l > L * .56) continue;
    const rec = Math.hypot(hx(i) - hx(s), hy(i) - hy(s)); if (rec < L * .12) continue;
    const dir = Math.floor((Math.atan2(hy(i) - hy(s), hx(i) - hx(s)) / Math.PI + 1) * 8) % 16, f = dir * 4 + Math.min(3, Math.floor((l / L - .3) / .065)), w = Q.g[i] / l - .25 * Math.min(1, rec / l); const b = cub.get(f); if (!b || w < b[1]) cub.set(f, [i, w]);
  }
  const V = [], pen = new Uint8Array(m);
  for (const [c] of [...cub.values()].sort((p, q) => p[1] - q[1]).slice(0, 48)) {
    const T1 = cami(Q, c); pen.fill(0); for (const q of T1) pen[ar2[q]] = 1;
    const W = busca(c, s, pen, L * 1.25 - Q.ll[c]); if (!W.fet[s]) continue; const T2 = cami(W, s), tot = Q.ll[c] + W.ll[s]; if (Math.abs(tot / L - 1) > .2) continue;
    let rep = 0, car = 0, dif = 0, up = 0, gran = 0, asf = 0, cor = 0; for (const q of T2) if (pen[ar2[q]]) rep += U[ar2[q]][2];
    let e0 = E[s]; for (const T of [T1, T2]) for (const q of T) { const v = U[ar2[q]], z = E[cap[q]]; if (v[3][3] === 1.15 || v[3][3] === 1.6) gran += v[2]; if (v[3][0] === 9) car += v[2] * (v[3][1] > 1.3 ? 1.6 : 1); if (v[3][7]) asf += v[2]; else if (v[3][0] !== 9) cor += v[2]; if (v[3][0] >= 4 && v[3][0] < 9) dif += v[2]; if (z - e0 > 5) { up += z - e0; e0 = z; } else if (z < e0) e0 = z; }
    rep /= tot; if (rep > .22) continue;
    V.push({c, T1, T2, tot, rep, dif: dif / tot, car: car / tot, gran: gran / tot, asf: asf / tot, cor: cor / tot, up, w: 3 * rep + 1.2 * Math.abs(tot / L - 1) + (k === 6 ? 1.5 * asf / tot + .25 * (1 - (asf + cor) / tot) : k === 5 ? 1.2 * gran / tot : 0) + (bici || k > 4 ? 0 : k === 1 ? .9 : .25) * car / tot + (bici ? .8 * gran / tot : 0) + (k === 1 ? 1.2 : 4) * dif / tot, set: new Set([...T1, ...T2].map(q => ar2[q]))});
  }
  V.sort((p, q) => p.w - q.w); const tria = [];
  for (const v of V) { if (tria.some(t => { let c = 0; for (const e of v.set) if (t.set.has(e)) c += U[e][2]; return c / Math.min(v.tot, t.tot) > (quantes > 3 ? .65 : .55); })) continue; tria.push(v); if (tria.length === quantes) break; }
  const pt = i => [R.lat(nod[i]), R.lon(nod[i]), isFinite(E[i]) ? Math.round(E[i]) : null], linia = (de, T) => ({c: [pt(de), ...T.map(q => pt(cap[q]))], diff: T.map(q => [U[ar2[q]][2], U[ar2[q]][3][0]])});
  return {V: tria.map(v => ({km: v.tot / 1000, up: Math.round(v.up), rep: v.rep, car: v.car, dif: v.dif, gran: v.gran, asf: v.asf, cor: v.cor, lluny: pt(v.c), a: linia(s, v.T1), b: linia(v.c, v.T2)})), n, provats: V.length, falta: R.falta};
}
/* Voltes amb esquís: no van per camins, van pel terreny. Es busca en una graella de ~28 m el pas més suau: s'eviten els pendents forts
   (a partir de 30° costa molt, i de 45° no s'hi passa), l'aigua, i el bosc si no hi ha camí. El punt de gir és un cim o un coll. */
async function voltesEsqui(a, km, CC) {
  const L = km * 1000; await PK.carrega; const web = !PK.te(a[0], a[1]);
  const PX = 2, N = 256 * 2 ** 13, m1 = 40075016.686 * Math.cos(a[0] * rad) / N, s = m1 * PX, R = Math.min(8500, Math.max(2200, L * .42)), n = 2 * Math.ceil(R / s) + 1, ox = Math.floor(mx(a[1]) * N / PX) - (n >> 1), oy = Math.floor(my(a[0]) * N / PX) - (n >> 1);
  const E = new Float32Array(n * n).fill(NaN), P = new Float32Array(n * n), W = new Float32Array(n * n), q = T5 / PX;
  for (let ty = Math.floor(oy / q); ty <= Math.floor((oy + n - 1) / q); ty++) for (let tx = Math.floor(ox / q); tx <= Math.floor((ox + n - 1) / q); tx++) {
    let t; try { t = await demTile(13, tx, ty); } catch (e) { continue; } const x0 = tx * q, y0 = ty * q;
    for (let j = Math.max(oy, y0); j < Math.min(oy + n, y0 + q); j++) for (let i = Math.max(ox, x0); i < Math.min(ox + n, x0 + q); i++) { const u = (j - y0) * PX * T5 + (i - x0) * PX, k = (j - oy) * n + i - ox; E[k] = (t.el[u] + t.el[u + 1] + t.el[u + T5] + t.el[u + T5 + 1]) / 4; P[k] = Math.max(t.sl[u], t.sl[u + 1], t.sl[u + T5], t.sl[u + T5 + 1]); }
  }
  // el mapa baixat: aigua, bosc i camins
  const AI = 1, BO = 2, CA = 4, M = new Uint8Array(n * n), Z = 2 ** CM.Z, gx = n / 1, tl = N / Z / PX;
  const omple = (A, bit) => { let y0 = 1e9, y1 = -1e9; for (const l of A) for (let i = 1; i < l.length; i += 2) { y0 = Math.min(y0, l[i]); y1 = Math.max(y1, l[i]); } for (let j = Math.max(0, Math.ceil(y0)); j <= Math.min(n - 1, Math.floor(y1)); j++) { const X = []; for (const l of A) for (let i = 0, k = l.length - 2; i < l.length; k = i, i += 2) { const b = l[i + 1], c = l[k + 1]; if (b > j !== c > j) X.push(l[i] + (j - b) / (c - b) * (l[k] - l[i])); } X.sort((p, r) => p - r); for (let i = 0; i + 1 < X.length; i += 2) for (let x = Math.max(0, Math.ceil(X[i])); x <= Math.min(n - 1, X[i + 1]); x++) M[j * n + x] |= bit; } };
  for (let ty = Math.floor(oy / tl); ty <= Math.floor((oy + n) / tl); ty++) for (let tx = Math.floor(ox / tl); tx <= Math.floor((ox + n) / tl); tx++) {
    let b; try { b = await trosF(tx, ty, ['water', 'landcover', 'trail', 'transportation'], true); } catch (e) { if (web) return {no: 'mapa'}; continue; } const co = l => { const o = new Float64Array(l.length); for (let i = 0; i < l.length; i += 2) { o[i] = (tx + l[i]) * tl - ox; o[i + 1] = (ty + l[i + 1]) * tl - oy; } return o; }, pol = new Map();
    for (const f of b) {
      if (f.nom === 'water' || f.nom === 'landcover') { if (!f.pol || (f.nom === 'landcover' && f.P.class !== 'wood' && f.P.class !== 'forest')) continue; let g = pol.get(f.pol); if (!g) pol.set(f.pol, g = {A: [], bit: f.nom === 'water' ? AI : BO}); g.A.push(co(f.L)); }
      else if (!f.pol) { const l = co(f.L); for (let i = 2; i < l.length; i += 2) { const d = Math.max(1, Math.ceil(Math.hypot(l[i] - l[i - 2], l[i + 1] - l[i - 1]) * 1.5)); for (let k = 0; k <= d; k++) { const x = Math.round(l[i - 2] + k / d * (l[i] - l[i - 2])), y = Math.round(l[i - 1] + k / d * (l[i + 1] - l[i - 1])); if (x >= 0 && y >= 0 && x < n && y < n) M[y * n + x] |= CA; } } }
    }
    for (const g of pol.values()) omple(g.A, g.bit);
  }
  for (let k = 0; k < n * n; k++) { const p = P[k]; W[k] = isNaN(E[k]) || p > 45 || (M[k] & AI) ? 0 : (p < 20 ? 1 : p < 25 ? 1.1 : p < 28 ? 1.5 : p < 30 ? 2.2 : p < 33 ? 5 : p < 36 ? 10 : p < 40 ? 22 : 45) * (M[k] & CA ? .85 : M[k] & BO ? 1.8 : 1); }
  let c0 = (n >> 1) * n + (n >> 1); if (!W[c0]) { let b = 1e9; for (let j = -12; j <= 12; j++) for (let i = -12; i <= 12; i++) { const k = c0 + j * n + i, d = i * i + j * j; if (W[k] && d < b) { b = d; c0 = k; } } if (b > 1e8) return {no: 'lluny'}; } const S = b => b; const ini = c0;
  const DX = [1, 1, 0, -1, -1, -1, 0, 1], DY = [0, 1, 1, 1, 0, -1, -1, -1], DL = DX.map((x, i) => Math.hypot(x, DY[i]) * s);
  const busca = (de, fi, pen, max) => {
    const g = new Float32Array(n * n).fill(Infinity), ll = new Float32Array(n * n), ve = new Int8Array(n * n).fill(-1), fet = new Uint8Array(n * n), H = [], K = []; g[de] = 0; const fx = fi % n, fy = (fi / n) | 0, h = fi < 0 ? () => 0 : k => Math.hypot(k % n - fx, ((k / n) | 0) - fy) * s * .85;
    const puja = (c, v) => { let i = H.length; H.push(c); K.push(v); while (i) { const p = (i - 1) >> 1; if (H[p] <= c) break; H[i] = H[p]; K[i] = K[p]; i = p; } H[i] = c; K[i] = v; }; puja(h(de), de);
    while (H.length) {
      const v = K[0], c1 = H.pop(), v1 = K.pop(); if (H.length) { let i = 0; for (;;) { let k = 2 * i + 1; if (k >= H.length) break; if (k + 1 < H.length && H[k + 1] < H[k]) k++; if (H[k] >= c1) break; H[i] = H[k]; K[i] = K[k]; i = k; } H[i] = c1; K[i] = v1; }
      if (fet[v]) continue; fet[v] = 1; if (v === fi) break; const x = v % n, y = (v / n) | 0;
      for (let d = 0; d < 8; d++) { const x1 = x + DX[d], y1 = y + DY[d]; if (x1 < 0 || y1 < 0 || x1 >= n || y1 >= n) continue; const t = y1 * n + x1; if (fet[t] || !W[t]) continue; const l = ll[v] + DL[d]; if (l > max) continue; const dz = E[t] - E[v], gr = dz / DL[d];
        // pujar amb pells: fins a uns 15-17° de traça; més dret, es fan ziga-zagues
        const c = g[v] + DL[d] * (W[v] + W[t]) / 2 * (pen && pen[t] ? 2.6 : 1) + (dz > 0 ? dz * 6 + (gr > .3 ? (gr - .3) * DL[d] * 14 : 0) : 0); if (c < g[t]) { g[t] = c; ll[t] = l; ve[t] = d; puja(c + h(t), t); } }
    }
    return {g, ll, ve, fet};
  };
  const cami = (Q, fi) => { const T = [fi]; let v = fi; while (Q.ve[v] >= 0) { const d = Q.ve[v]; v -= DY[d] * n + DX[d]; T.push(v); } return T.reverse(); };
  const Q = busca(ini, -1, null, L * .72), D = [];
  for (const [la, lo, nom, tipus, id] of CC) { const x = Math.floor(mx(lo) * N / PX) - ox, y = Math.floor(my(la) * N / PX) - oy; if (x < 4 || y < 4 || x >= n - 4 || y >= n - 4) continue; let top = -1e9; for (let j = -2; j <= 2; j++) for (let i = -2; i <= 2; i++) { const e = E[(y + j) * n + x + i]; if (e > top) top = e; }
    // el lloc on s'arriba: el més barat a tocar del cim (l'últim tros pot ser a peu)
    let b = null; for (let j = -4; j <= 4; j++) for (let i = -4; i <= 4; i++) { const k = (y + j) * n + x + i; if (!Q.fet[k] || top - E[k] > 45) continue; const c = Q.g[k] + (top - E[k]) * 12 + Math.hypot(i, j) * s; if (!b || c < b[1]) b = [k, c]; }
    if (!b) continue; const l = Q.ll[b[0]]; if (l < L * .22 || l > L * .62 || E[b[0]] - E[ini] < Math.min(250, L * .025)) continue; D.push({k: b[0], nom, id, w: Q.g[b[0]] / l - (tipus === 'p' ? .5 : 0) - (E[b[0]] - E[ini]) / l * 4 + 1.5 * Math.abs(l / L - .45)}); }
  D.sort((p, r) => p.w - r.w); const V = [], pen = new Uint8Array(n * n), taca = (T, r) => { for (const k of T) for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) { const t = k + j * n + i; if (t >= 0 && t < n * n) pen[t] = 1; } };
  const suau = T => { let A = T.map(k => [k % n + .5, ((k / n) | 0) + .5]); for (let v = 0; v < 3; v++) A = A.map((p, i) => i && i < A.length - 1 ? [(A[i - 1][0] + 2 * p[0] + A[i + 1][0]) / 4, (A[i - 1][1] + 2 * p[1] + A[i + 1][1]) / 4] : p); return A.filter((p, i) => i % 2 === 0 || i === A.length - 1); };
  for (const c of D.slice(0, 26)) {
    const T1 = cami(Q, c.k); pen.fill(0); taca(T1, 2); const R2 = busca(c.k, ini, pen, L * 1.35 - Q.ll[c.k]); if (!R2.fet[ini]) continue; const T2 = cami(R2, ini); let rep = 0; for (const k of T2) if (pen[k]) rep++; rep /= T2.length;
    const A = suau(T1), B = suau(T2); let tot = 0, up = 0, p30 = 0, pm = 0; for (const l of [A, B]) { let e0 = null; for (let i = 0; i < l.length; i++) { const k = (l[i][1] | 0) * n + (l[i][0] | 0), e = E[k], d = i ? Math.hypot(l[i][0] - l[i - 1][0], l[i][1] - l[i - 1][1]) * s : 0; tot += d; if (P[k] >= 30) p30 += d; if (P[k] > pm) pm = P[k]; if (e0 === null) e0 = e; else if (e - e0 > 5) { up += e - e0; e0 = e; } else if (e < e0) e0 = e; } }
    if (Math.abs(tot / L - 1) > .3) continue; const set = new Set(); for (const k of [...T1, ...T2]) set.add((((k / n) | 0) >> 2) * n + ((k % n) >> 2));
    V.push({c, A, B, tot, rep, up, p30, pm, set, w: 1.1 * rep + 1.2 * Math.abs(tot / L - 1) + 5 * p30 / tot - .35 * Math.min(1, up / 1200)});
  }
  V.sort((p, r) => p.w - r.w); const tria = []; for (const v of V) { if (tria.some(t => { if (t.c.id === v.c.id) return true; let c = 0; for (const k of v.set) if (t.set.has(k)) c++; return c / Math.min(v.set.size, t.set.size) > .6; })) continue; tria.push(v); if (tria.length === 3) break; }
  const pt = p => { const k = (p[1] | 0) * n + (p[0] | 0); return [tileLat((oy + p[1]) * PX / 256, 13), (ox + p[0]) * PX / N * 360 - 180, isFinite(E[k]) ? Math.round(E[k]) : null]; };
  return {V: tria.map(v => ({km: v.tot / 1000, up: Math.round(v.up), rep: v.rep, p30: Math.round(v.p30), pm: Math.round(v.pm), gir: v.c.id, a: {c: v.A.map(pt), diff: []}, b: {c: v.B.map(pt), diff: []}})), n: n * n, provats: V.length};
}
/* Quina dificultat té cada tros d'una ruta, vingui d'on vingui: cada 25 m es busca el camí del mapa baixat que hi passa a menys de 22 m */
async function dificultat(lat, lon, brk) {
  await PK.carrega; if (!PK.te(lat[0], lon[0])) { const H = new Set(); for (let i = 0; i < lat.length; i++) H.add(Math.floor(mx(lon[i]) * 8192) + '_' + Math.floor(my(lat[i]) * 8192)); if (H.size > 40) return null; await Promise.all([...H].map(h => h.split('_')).map(([x, y]) => trosCamins(+x, +y))); }
  const N = 2 ** CM.Z, M0 = 40075016.686 / N, km = {}, G = new Map(), C = 50, tr = []; let fora = 0, hi = false, falta = 0;
  const grid = async (x, y) => { const k = x + '_' + y; if (G.has(k)) return G.get(k); const M = M0 * Math.cos(tileLat(y + .5, CM.Z) * rad), T = await trosCamins(x, y).catch(() => null); let g = null;
    if (T) { g = {M, q: new Map()}; for (const [v, L] of T) for (let i = 2; i < L.length; i += 2) { const s = [L[i - 2] * M, L[i - 1] * M, L[i] * M, L[i + 1] * M, v[0]], a0 = Math.floor((Math.min(s[0], s[2]) - 22) / C), a1 = Math.floor((Math.max(s[0], s[2]) + 22) / C), b0 = Math.floor((Math.min(s[1], s[3]) - 22) / C), b1 = Math.floor((Math.max(s[1], s[3]) + 22) / C); for (let a = a0; a <= a1; a++) for (let b = b0; b <= b1; b++) { const c = a * 4096 + b; let l = g.q.get(c); if (!l) g.q.set(c, l = []); l.push(s); } } }
    G.set(k, g); if (G.size > 40) G.delete(G.keys().next().value); return g; };
  let carry = 0, dd = 0; const PAS = 25, posa = k => { const u = tr[tr.length - 1]; dd += PAS / 1000; if (u && u[2] === k) u[1] = dd; else tr.push([dd - PAS / 1000, dd, k]); };
  for (let i = 1; i < lat.length; i++) {
    if (brk && brk[i]) continue; const kx = 111320 * Math.cos(lat[i] * rad), l = Math.hypot((lon[i] - lon[i - 1]) * kx, (lat[i] - lat[i - 1]) * 110540); let u = PAS - carry;
    while (u <= l) {
      const f = u / l, la = lat[i - 1] + f * (lat[i] - lat[i - 1]), lo = lon[i - 1] + f * (lon[i] - lon[i - 1]), X = mx(lo) * N, Y = my(la) * N, tx = Math.floor(X), ty = Math.floor(Y), g = await grid(tx, ty); u += PAS;
      if (!g) { falta++; posa(-1); continue; } hi = true; const x = (X - tx) * g.M, y = (Y - ty) * g.M; let d = 22, k = null;
      for (const s of g.q.get(Math.floor(x / C) * 4096 + Math.floor(y / C)) || []) { const ex = s[2] - s[0], ey = s[3] - s[1], t = Math.max(0, Math.min(1, ((x - s[0]) * ex + (y - s[1]) * ey) / (ex * ex + ey * ey || 1e-9))), e = Math.hypot(s[0] + t * ex - x, s[1] + t * ey - y); if (e < d) { d = e; k = s[4]; } }
      posa(k == null ? -1 : k); if (k == null) fora += PAS / 1000; else km[k] = (km[k] || 0) + PAS / 1000;
    }
    carry = l - (u - PAS);
  }
  return hi && falta * PAS < 1000 ? {km, fora, t: tr} : null;
}
