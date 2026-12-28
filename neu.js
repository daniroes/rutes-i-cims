
/* ---------- neu vista des del satèl·lit ----------
   Imatges Sentinel-2 (Copernicus) de cada 2 a 5 dies, obertes i sense clau, llegides a trossos directament des d'aquí (fitxers COG a AWS).
   Neu = la llum verda hi rebota i la infraroja no (índex NDSI > 0,4). No se'n sap el gruix. Sota els arbres no s'hi veu:
   els boscos surten d'ESA WorldCover i s'hi estima segons els clars del voltant, a la mateixa alçada i orientació. */
const NEU = (() => {
  const STAC = 'https://earth-search.aws.element84.com/v1/search', BOSC = 'https://daniroes.github.io/rutes-i-cims/bosc/', DIES = 24, DESAT = 'ric-neu', N = 512;
  // graons: metres per píxel i quina còpia reduïda es llegeix de cada banda
  const GR = {40: {g: 2, s: 1, c: 1}, 80: {g: 3, s: 2, c: 2}, 160: {g: 4, s: 3, c: 3}};
  const cel = new Map(), cap = new Map(), qua = new Map(), bos = new Map();
  const vell = (m, n) => { while (m.size > n) m.delete(m.keys().next().value); };
  const cau = (m, k, n, f) => { let p = m.get(k); if (p) { m.delete(k); m.set(k, p); return p; } p = f(); m.set(k, p); vell(m, n); Promise.resolve(p).catch(() => { if (m.get(k) === p) m.delete(k); }); return p; };
  /* de graus a metres UTM (WGS84) */
  const A = 6378137, F = 1 / 298.257223563, E2 = F * (2 - F), EP = E2 / (1 - E2), K0 = .9996;
  function utm(la, lo, zona) {
    const f = la * rad, s = Math.sin(f), c = Math.cos(f), t = Math.tan(f), n = A / Math.sqrt(1 - E2 * s * s), T = t * t, C = EP * c * c, a = c * (lo - (zona * 6 - 183)) * rad;
    const M = A * ((1 - E2 / 4 - 3 * E2 * E2 / 64 - 5 * E2 ** 3 / 256) * f - (3 * E2 / 8 + 3 * E2 * E2 / 32 + 45 * E2 ** 3 / 1024) * Math.sin(2 * f) + (15 * E2 * E2 / 256 + 45 * E2 ** 3 / 1024) * Math.sin(4 * f) - 35 * E2 ** 3 / 3072 * Math.sin(6 * f));
    return [K0 * n * (a + (1 - T + C) * a ** 3 / 6 + (5 - 18 * T + T * T + 72 * C - 58 * EP) * a ** 5 / 120) + 5e5, K0 * (M + n * t * (a * a / 2 + (5 - T + 9 * C + 4 * C * C) * a ** 4 / 24 + (61 - 58 * T + T * T + 600 * C - 330 * EP) * a ** 6 / 720)) + (la < 0 ? 1e7 : 0)];
  }
  async function fes(url, op, ms = 20000) { const c = new AbortController(), t = setTimeout(() => c.abort(), ms); try { const r = await fetch(url, {...op, signal: c.signal}); if (!r.ok && r.status !== 206) throw new Error('neu ' + r.status); return op && op.txt ? await r.json() : await r.arrayBuffer(); } finally { clearTimeout(t); } }
  /* les imatges d'un quadre de mig grau, de la més nova a la més vella. Sense connexió, l'última llista que es va veure */
  const escenes = (la, lo) => { const i = Math.floor(lo * 2), j = Math.floor(la * 2), h = Math.floor(Date.now() / 108e5); return cau(cel, i + '/' + j + '/' + h, 40, async () => {
    const k = 'neuesc/' + i + '/' + j; let L; try {
      const d = new Date(Date.now() - DIES * 864e5).toISOString().slice(0, 10), j_ = await fes(STAC, {txt: 1, method: 'POST', headers: {'content-type': 'application/json'}, body: JSON.stringify({collections: ['sentinel-2-l2a'], bbox: [i / 2, j / 2, i / 2 + .5, j / 2 + .5], datetime: d + 'T00:00:00Z/..', limit: 90, sortby: [{field: 'properties.datetime', direction: 'desc'}], query: {'eo:cloud_cover': {lt: 92}}, fields: {include: ['id', 'properties.datetime', 'properties.eo:cloud_cover', 'properties.proj:epsg', 'properties.proj:code', 'assets.green.href', 'assets.green.proj:transform', 'assets.swir16.href', 'assets.scl.href'], exclude: ['links', 'geometry', 'bbox']}})});
      L = (j_.features || []).map(f => { const p = f.properties, a = f.assets, ep = +(p['proj:epsg'] || String(p['proj:code'] || '').split(':')[1]), t = a.green && a.green['proj:transform']; return t && a.swir16 && a.scl && ep > 32600 && ep < 32661 ? {id: f.id, t: p.datetime, z: ep - 32600, x: t[2], y: t[5], g: a.green.href, s: a.swir16.href, c: a.scl.href} : null; }).filter(Boolean);
      // la mateixa passada pot sortir repetida (reprocessada): es queda la primera
      const V = new Set(); L = L.filter(e => { const q = e.id.replace(/_\d+_L2A$/, ''); return V.has(q) ? false : V.add(q); }); kvSet(k, {t: Date.now(), L}).catch(() => {});
    } catch (e) { const v = await kvGet(k).catch(() => null); if (!v) throw e; L = v.L; }
    return L;
  }); };
  /* capçalera d'un COG: on comença cada tros de cada còpia reduïda */
  const capç = url => cau(cap, url, 60, async () => {
    const b = await fes(url, {headers: {Range: 'bytes=0-16383'}}), v = new DataView(b), R = []; if (v.getUint16(0) !== 0x4949) throw new Error('format');
    let o = v.getUint32(4, true); while (o && o + 2 < b.byteLength) {
      const n = v.getUint16(o, true), t = {}; for (let i = 0; i < n; i++) { const p = o + 2 + i * 12, tag = v.getUint16(p, true), ty = v.getUint16(p + 2, true), c = v.getUint32(p + 4, true), m = ty === 3 ? 2 : ty === 4 ? 4 : 0; if (!m) continue; const q = c * m > 4 ? v.getUint32(p + 8, true) : p + 8; if (q + c * m > b.byteLength) throw new Error('capçalera'); const O = []; for (let k = 0; k < c; k++) O.push(m === 2 ? v.getUint16(q + k * 2, true) : v.getUint32(q + k * 4, true)); t[tag] = O; }
      R.push({w: t[256][0], h: t[257][0], t: t[322][0], p: (t[317] || [1])[0], o: t[324], n: t[325]}); o = v.getUint32(o + 2 + n * 12, true);
    } return R;
  });
  async function tros(url, i, x, y, B) {
    const I = (await capç(url))[i], nx = Math.ceil(I.w / I.t), k = y * nx + x; if (x < 0 || y < 0 || x >= nx || y >= Math.ceil(I.h / I.t) || !I.n[k]) return null;
    const b = await fes(url, {headers: {Range: `bytes=${I.o[k]}-${I.o[k] + I.n[k] - 1}`}}, 40000), u = await new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream('deflate'))).arrayBuffer(), a = new B(u), t = I.t;
    if (I.p === 2) for (let j = 0; j < t; j++) for (let q = j * t + 1, f = (j + 1) * t; q < f; q++) a[q] += a[q - 1]; return a;
  }
  /* un quadre de 512 × 512 píxels d'una imatge, ja classificat: 0 fora, 1 sense neu, 2 neu, 3 núvol. Queda desat: una imatge no canvia mai */
  const quadre = (e, g, bx, by) => cau(qua, e.id + '/' + g + '/' + bx + '/' + by, 40, async () => {
    const clau = 'https://neu.local/2/' + e.id + '/' + g + '/' + bx + '/' + by, C = await caches.open(DESAT).catch(() => null), h = C && await C.match(clau).catch(() => null); if (h) return new Uint8Array(await h.arrayBuffer());
    const G = GR[g], R = new Uint8Array(N * N), S = new Uint8Array(N * N); await Promise.all([0, 1, 2, 3].map(async k => { const a = await tros(e.c, G.c, bx * 2 + (k & 1), by * 2 + (k >> 1), Uint8Array); if (a) for (let j = 0; j < 256; j++) S.set(a.subarray(j * 256, j * 256 + 256), ((k >> 1) * 256 + j) * N + (k & 1) * 256); }));
    let n = 0, cl = 0; for (let i = 0; i < S.length; i++) if (S[i]) { n++; if (S[i] === 8 || S[i] === 9 || S[i] === 1) cl++; }
    if (n && cl < n * .985) { const [a, b] = await Promise.all([tros(e.g, G.g, bx, by, Uint16Array), tros(e.s, G.s, bx, by, Uint16Array)]); if (!a || !b) throw new Error('banda');
      for (let i = 0; i < R.length; i++) { const c = S[i]; if (!c) continue; const v = a[i], s = b[i]; R[i] = c === 8 || c === 9 || c === 1 || !v ? 3 : (v - s) > .4 * (v + s) && v > 350 && s < 1600 ? 2 : 1; } }
    else for (let i = 0; i < R.length; i++) R[i] = S[i] ? 3 : 0;
    if (C) { C.put(clau, new Response(R.slice(0))).then(() => { if (++puts % 25 === 0) poda(C); }).catch(() => {}); } return R;
  });
  let puts = 0; async function poda(C) { const K = await C.keys(); for (const k of K.slice(0, Math.max(0, K.length - 160))) await C.delete(k); }
  /* boscos i aigua: 0 obert, 1 bosc, 2 aigua o poble, 3 no se sap */
  const BN = 1000, bosc = (i, j) => cau(bos, i + '/' + j, 6, async () => {
    if (!((i >= 10 && i < 34 && j >= 87 && j < 97) || (i >= -5 && i < 7 && j >= 83 && j < 87))) return null;
    const u = BOSC + i + '_' + j + '.webp', C = await caches.open('ric-bosc').catch(() => null); let r = C && await C.match(u).catch(() => null); if (!r) { r = await fetch(u); if (!r.ok) throw new Error('boscos'); if (C) C.put(u, r.clone()).catch(() => {}); }
    const m = await createImageBitmap(await r.blob(), {colorSpaceConversion: 'none', premultiplyAlpha: 'none'}), cv = new OffscreenCanvas(BN, BN), x = cv.getContext('2d', {willReadFrequently: true}); x.drawImage(m, 0, 0); m.close && m.close(); const d = x.getImageData(0, 0, BN, BN).data, o = new Uint8Array(BN * BN); for (let k = 0; k < o.length; k++) o[k] = d[k * 4] > 127 ? 1 : d[k * 4 + 1] > 127 ? 2 : 0; return o;
  });
  const boscA = async (la0, lo0, la1, lo1) => { const M = new Map(); for (let i = Math.floor(lo0 * 2); i <= Math.floor(lo1 * 2); i++) for (let j = Math.floor(la0 * 2); j <= Math.floor(la1 * 2); j++) M.set(i * 1000 + j, await bosc(i, j).catch(() => null)); return (la, lo) => { const i = Math.floor(lo * 2), j = Math.floor(la * 2), m = M.get(i * 1000 + j); return m ? m[Math.min(BN - 1, Math.floor((j / 2 + .5 - la) * 2 * BN)) * BN + Math.min(BN - 1, Math.floor((lo - i / 2) * 2 * BN))] : 3; }; };
  /* què s'hi veu en una llista de punts: es miren les imatges de la més nova a la més vella fins que gairebé no queda cap núvol */
  async function mira(LA, LO, g, max = 6, prou = .02) {
    const n = LA.length, V = new Uint8Array(n), D = new Uint8Array(n), cels = new Map(); for (let i = 0; i < n; i++) { const k = Math.floor(LO[i] * 2) * 1000 + Math.floor(LA[i] * 2); if (!cels.has(k)) cels.set(k, [LA[i], LO[i]]); }
    const E = new Map(); for (const L of await Promise.all([...cels.values()].map(([a, b]) => escenes(a, b)))) for (const e of L) E.set(e.id, e); const L = [...E.values()].sort((a, b) => a.t < b.t ? 1 : -1), dies = [], xy = new Map(); if (!L.length) throw new Error('cap imatge');
    const pas = [...new Set(L.map(e => e.t.slice(0, 10)))]; let falten = n, fets = 0;
    for (const d of pas) {
      if (falten <= n * prou || fets >= max) break; const abans = falten, di = dies.push(d);
      for (const e of L.filter(e => e.t.slice(0, 10) === d)) {
        if (!xy.has(e.z)) { const X = new Float64Array(n), Y = new Float64Array(n); for (let i = 0; i < n; i++) { const q = utm(LA[i], LO[i], e.z); X[i] = q[0]; Y[i] = q[1]; } xy.set(e.z, [X, Y]); } const [X, Y] = xy.get(e.z), need = new Map();
        for (let i = 0; i < n; i++) { if (V[i] === 1 || V[i] === 2) continue; const x = (X[i] - e.x) / g, y = (e.y - Y[i]) / g; if (x < 0 || y < 0 || x >= 109800 / g || y >= 109800 / g) continue; const k = (x >> 9) * 64 + (y >> 9); let q = need.get(k); if (!q) need.set(k, q = []); q.push(i, (y & 511) * N + (x & 511)); }
        await Promise.all([...need].map(async ([k, q]) => { const R = await quadre(e, g, k >> 6, k & 63); for (let i = 0; i < q.length; i += 2) { const v = R[q[i + 1]]; if (v && V[q[i]] !== 1 && V[q[i]] !== 2) { if (v < 3) falten--; V[q[i]] = v; if (v < 3) D[q[i]] = di; } } }));
      }
      if (abans === falten && !V.some(v => v === 3)) dies[di - 1] = ''; else fets++;
    }
    return {V, D, dies, t: L[0].t};
  }
  const pix = (z, x, y) => { const n = 2 ** z, lo = [], la = []; for (let i = 0; i < 256; i++) { lo.push((x + (i + .5) / 256) / n * 360 - 180); la.push(tileLat(y + (i + .5) / 256, z)); } return {lo, la}; };
  async function capa(z, x, y) {
    const g = z >= 13 ? 40 : z >= 12 ? 80 : 160, {lo, la} = pix(z, x, y), LA = new Float64Array(65536), LO = new Float64Array(65536); for (let j = 0; j < 256; j++) for (let i = 0; i < 256; i++) { LA[j * 256 + i] = la[j]; LO[j * 256 + i] = lo[i]; }
    const [m, b] = await Promise.all([mira(LA, LO, g, z >= 12 ? 4 : 3, z >= 12 ? .02 : .07), boscA(la[255], lo[0], la[0], lo[255])]), im = new ImageData(256, 256), p = im.data, H = {};
    for (let k = 0; k < 65536; k++) { const v = m.V[k], q = b(LA[k], LO[k]), o = k * 4; if (v === 1 || v === 2) H[m.dies[m.D[k] - 1]] = (H[m.dies[m.D[k] - 1]] || 0) + 1; if (q === 2 && v !== 3) continue;
      if (v === 2) { p[o] = 20; p[o + 1] = 120; p[o + 2] = 255; p[o + 3] = 165; } else if (v === 1 && q === 0) { p[o] = 196; p[o + 1] = 98; p[o + 2] = 20; p[o + 3] = 92; } else if (v !== 1) { const s = ((k & 255) + (k >> 8)) % 8 < 3; p[o] = p[o + 1] = p[o + 2] = 90; p[o + 3] = s ? 150 : 60; } }
    const cv = new OffscreenCanvas(256, 256); cv.getContext('2d').putImageData(im, 0, 0); return {b: cv.transferToImageBitmap(), H};
  }
  /* la neu al llarg d'una ruta. Per cada punt: 1 sense neu, 2 neu, 3 bosc on segurament no n'hi ha, 4 bosc on segurament n'hi ha, 0 no se sap */
  async function ruta(lat, lon) {
    const n = lat.length, g = 40; let a = 90, b = 180, c = -90, d = -180; for (let i = 0; i < n; i++) { a = Math.min(a, lat[i]); c = Math.max(c, lat[i]); b = Math.min(b, lon[i]); d = Math.max(d, lon[i]); }
    // cada punt mira també els vuit del voltant: ni el GPS ni el satèl·lit són exactes al metre
    const kx = 40 / (111320 * Math.cos((a + c) / 2 * rad)), ky = 40 / 111320, LA = new Float64Array(n * 9), LO = new Float64Array(n * 9); for (let i = 0; i < n; i++) for (let k = 0; k < 9; k++) { LA[i * 9 + k] = lat[i] + (Math.floor(k / 3) - 1) * ky; LO[i * 9 + k] = lon[i] + (k % 3 - 1) * kx; }
    // i els clars del voltant, per estimar què hi ha sota els arbres
    const mla = 3000 / 111320, mlo = mla / Math.cos((a + c) / 2 * rad), a0 = a - mla, b0 = b - mlo, a1 = c + mla, b1 = d + mlo, km2 = (a1 - a0) * 111.32 * (b1 - b0) * 111.32 * Math.cos((a + c) / 2 * rad), pas = Math.max(60, Math.sqrt(km2 * 1e6 / 24000)), ny = Math.floor((a1 - a0) * 111320 / pas), nx = Math.floor((b1 - b0) * 111320 * Math.cos((a + c) / 2 * rad) / pas);
    const B = await boscA(a0, b0, a1, b1), Q = new Uint8Array(n); let arbres = 0; for (let i = 0; i < n; i++) { let q = 0; for (let k = 0; k < 9; k++) if (B(LA[i * 9 + k], LO[i * 9 + k]) % 2) q++; if (q >= 5) { Q[i] = 1; arbres++; } }
    const M = await mira(LA, LO, g), S = new Uint8Array(n), H = {}; let R = null;
    for (let i = 0; i < n; i++) { let s = 0, t = 0; const pes = [0, 0]; for (let k = 0; k < 9; k++) { const v = M.V[i * 9 + k], w = k === 4 ? 2 : 1, tb = B(LA[i * 9 + k], LO[i * 9 + k]), ar = tb % 2 === 1;   /* bosc, o fora del mapa de boscos: que no s'hi vegi neu no vol dir res */ if (tb === 2) continue; if (v === 2) { s += w; t += w; } else if (v === 1) { if (ar) continue; t += w; } if (v === 1 || v === 2) { const q = M.dies[M.D[i * 9 + k] - 1]; H[q] = (H[q] || 0) + 1; } } if (t && (!Q[i] || s >= 5)) S[i] = s * 2 >= t ? 2 : 1; else if (Q[i]) S[i] = 9; }   // l'aigua no compta: un llac glaçat es veu blanc i no diu res del camí
    if (S.includes(9)) {
      const la = [], lo = [], tb = []; for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const y = a0 + (j + .5) / ny * (a1 - a0), x = b0 + (i + .5) / nx * (b1 - b0); const q = B(y, x); if (q < 2) { la.push(y); lo.push(x); tb.push(q); } }
      const T = new Map(), dem12 = async (y, x) => { const N2 = 256 * 2 ** 12, X = mx(x) * N2 - .5, Y = my(y) * N2 - .5, tx = Math.floor((X + .5) / T5), ty = Math.floor((Y + .5) / T5), k = tx * 1e6 + ty; if (!T.has(k)) T.set(k, await demTile(12, tx, ty).catch(() => null)); const t = T.get(k); if (!t) return null; const q = Math.min(T5 - 1, Math.max(0, Math.round(Y - ty * T5))) * T5 + Math.min(T5 - 1, Math.max(0, Math.round(X - tx * T5))); return [t.el[q], t.sl[q], t.as[q]]; };
      const O = la.length ? await mira(la, lo, g) : null, C = []; if (O) for (let i = 0; i < la.length; i++) { const v = O.V[i]; if (v !== 1 && v !== 2) continue; const e = await dem12(la[i], lo[i]); if (e) C.push([la[i], lo[i], e[0], e[1], e[2], v === 2 ? 1 : 0, tb[i]]); }
      const memo = new Map(); for (let i = 0; i < n; i++) if (S[i] === 9) { const e = await dem12(lat[i], lon[i]); S[i] = 0; if (!e) continue; const k = Math.round(e[0] / 40) + '/' + (e[1] < 10 ? 'p' : Math.round(e[2] / 30) % 12) + '/' + Math.round(lat[i] * 40) + '/' + Math.round(lon[i] * 40); let r = memo.get(k);
        if (r === undefined) { let s = 0, w = 0, m = 0, fs = 0, fw = 0; for (const q of C) { const de = Math.abs(q[2] - e[0]); if (de > 90) continue; if ((e[1] >= 10) !== (q[3] >= 10)) continue; if (e[1] >= 10 && Math.abs((q[4] - e[2] + 540) % 360 - 180) > 60) continue; const p = (1 - de / 130) / (1 + Math.hypot((q[0] - lat[i]) * 111.3, (q[1] - lon[i]) * 77)); if (q[6]) { fw += p; fs += p * q[5]; } else { w += p; s += p * q[5]; m++; } }
        // entre els arbres, si n'hi ha de debò, sempre se n'entreveu una mica: si no es veu gens, no es dona per bona
        r = m >= 12 ? s / w : null; if (r >= .7 && !(fw > 0 && fs / fw >= .12)) r = .5; memo.set(k, r); if (self.NEUDBG) NEUDBG.push([i, Math.round(e[0]), Math.round(e[1]), Math.round(e[2]), r && +r.toFixed(2)]); }
        S[i] = r == null ? 0 : r >= .7 ? 4 : r <= .35 ? 3 : 0; }
    }
    return {S, H, arbres, t: M.t};
  }
  return {capa, ruta, mira, utm, quadre, escenes};
})();
