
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
    const k = 'neuesc3/' + i + '/' + j; let L; try {
      const d = new Date(Date.now() - DIES * 864e5).toISOString().slice(0, 10), j_ = await fes(STAC, {txt: 1, method: 'POST', headers: {'content-type': 'application/json'}, body: JSON.stringify({collections: ['sentinel-2-l2a'], bbox: [i / 2, j / 2, i / 2 + .5, j / 2 + .5], datetime: d + 'T00:00:00Z/..', limit: 90, sortby: [{field: 'properties.datetime', direction: 'desc'}], query: {'eo:cloud_cover': {lt: 92}}, fields: {include: ['id', 'properties.datetime', 'properties.eo:cloud_cover', 'properties.proj:epsg', 'properties.proj:code', 'assets.green.href', 'assets.red.href', 'assets.blue.href', 'assets.rededge1.href', 'assets.thumbnail.href', 'assets.green.proj:transform', 'assets.swir16.href', 'assets.scl.href'], exclude: ['links', 'geometry', 'bbox']}})});
      L = (j_.features || []).map(f => { const p = f.properties, a = f.assets, ep = +(p['proj:epsg'] || String(p['proj:code'] || '').split(':')[1]), t = a.green && a.green['proj:transform']; return t && a.swir16 && a.scl && ep > 32600 && ep < 32661 ? {id: f.id, n: p['eo:cloud_cover'], t: p.datetime, z: ep - 32600, x: t[2], y: t[5], g: a.green.href, r: a.red && a.red.href, b: a.blue && a.blue.href, v: a.rededge1 && a.rededge1.href, m: a.thumbnail && a.thumbnail.href, s: a.swir16.href, c: a.scl.href} : null; }).filter(Boolean);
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
    const clau = 'https://neu.local/3/' + e.id + '/' + g + '/' + bx + '/' + by, C = await caches.open(DESAT).catch(() => null), h = C && await C.match(clau).catch(() => null); if (h) return new Uint8Array(await h.arrayBuffer());
    const G = GR[g], R = new Uint8Array(N * N), S = new Uint8Array(N * N); await Promise.all([0, 1, 2, 3].map(async k => { const a = await tros(e.c, G.c, bx * 2 + (k & 1), by * 2 + (k >> 1), Uint8Array); if (a) for (let j = 0; j < 256; j++) S.set(a.subarray(j * 256, j * 256 + 256), ((k >> 1) * 256 + j) * N + (k & 1) * 256); }));
    if (S.some(c => c && c !== 8 && c !== 9)) await tapa(e, g, bx, by, S, 9, 2);
    let n = 0, cl = 0; for (let i = 0; i < S.length; i++) if (S[i]) { n++; if (S[i] === 8 || S[i] === 9 || S[i] === 1) cl++; }
    if (n && cl < n * .985) { const [a, b] = await Promise.all([tros(e.g, G.g, bx, by, Uint16Array), tros(e.s, G.s, bx, by, Uint16Array)]); if (!a || !b) throw new Error('banda');
      for (let i = 0; i < R.length; i++) { const c = S[i]; if (!c) continue; const v = a[i], s = b[i]; R[i] = c === 8 || c === 9 || c === 1 || !v ? 3 : (v - s) > .4 * (v + s) && v > 350 && s < 1600 ? 2 : 1; } }
    else for (let i = 0; i < R.length; i++) R[i] = S[i] ? 3 : 0;
    if (C) { C.put(clau, new Response(R.slice(0))).then(() => { if (++puts % 25 === 0) poda(C); }).catch(() => {}); } return R;
  });
  let puts = 0; async function poda(C) { const K = await C.keys(); for (const k of K.slice(0, Math.max(0, K.length - 160))) await C.delete(k); }
  /* boscos i aigua: 0 obert, 1 bosc, 2 aigua o poble, 3 no se sap */
  const BN = 1000, bosc = (i, j) => cau(bos, i + '/' + j, 6, async () => {
    if (!((i >= 10 && i < (j === 97 ? 22 : 34) && j >= 87 && j < 98) || (i >= -5 && i < 7 && j >= 83 && j < 87))) return null;
    const u = BOSC + i + '_' + j + '.webp', C = await caches.open('ric-bosc').catch(() => null); let r = C && await C.match(u).catch(() => null); if (!r) { r = await fetch(u); if (!r.ok) throw new Error('boscos'); if (C) C.put(u, r.clone()).catch(() => {}); }
    const m = await createImageBitmap(await r.blob(), {colorSpaceConversion: 'none', premultiplyAlpha: 'none'}), cv = new OffscreenCanvas(BN, BN), x = cv.getContext('2d', {willReadFrequently: true}); x.drawImage(m, 0, 0); m.close && m.close(); const d = x.getImageData(0, 0, BN, BN).data, o = new Uint8Array(BN * BN); for (let k = 0; k < o.length; k++) o[k] = d[k * 4] > 127 ? 1 : d[k * 4 + 1] > 127 ? 2 : 0; return o;
  });
  const boscA = async (la0, lo0, la1, lo1) => { const M = new Map(); for (let i = Math.floor(lo0 * 2); i <= Math.floor(lo1 * 2); i++) for (let j = Math.floor(la0 * 2); j <= Math.floor(la1 * 2); j++) M.set(i * 1000 + j, await bosc(i, j).catch(() => null)); return (la, lo) => { const i = Math.floor(lo * 2), j = Math.floor(la * 2), m = M.get(i * 1000 + j); return m ? m[Math.min(BN - 1, Math.floor((j / 2 + .5 - la) * 2 * BN)) * BN + Math.min(BN - 1, Math.floor((lo - i / 2) * 2 * BN))] : 3; }; };
  /* ---------- la neu ja preparada a GitHub ----------
     El mateix càlcul, fet un cop al dia amb les imatges originals: trossos de zoom 11 amb, a cada píxel (uns 26 m), si hi ha neu i de quin dia és.
     On no arriba, o si fa massa dies que no s'actualitza, es mira directament a les imatges com sempre. */
  const PU = 'https://daniroes.github.io/rutes-i-cims-satellit/', PE = {t: 0, E: null, p: null}, prp = new Map(), curt = ms => self.AbortSignal && AbortSignal.timeout ? {signal: AbortSignal.timeout(ms)} : {};
  function pEstat() {
    if (!PE.p || Date.now() - PE.t > 18e5) { PE.t = Date.now(); PE.p = (async () => {
      if (navigator.onLine) try { const r = await fetch(PU + 'estat.json?' + Math.floor(Date.now() / 18e5), curt(5000)), j = r.ok ? await r.json() : null; PE.E = j && j.neu && j.k && Date.now() / 1000 - j.v < 6 * 86400 ? j : null; kvSet('neuprep', PE.E).catch(() => {}); return; } catch (e) { PE.t = Date.now() - 15e5; }
      if (!PE.E) PE.E = await kvGet('neuprep').catch(() => null) || null; })(); }
    return PE.p.then(() => PE.E);
  }
  const pTros = (E, x, y) => cau(prp, x + '/' + y + '/' + E.v, 16, async () => {
    if (!(`${x >> 1}/${y >> 1}` in E.k)) return null; const c = 'https://neu.local/p1/' + x + '/' + y, C = await caches.open(DESAT).catch(() => null), h = C && await C.match(c).catch(() => null); let b = null;
    b = await lot(E, x, y); if (!b && h && (h.headers.get('x-v') === String(E.v) || !navigator.onLine)) b = await h.arrayBuffer(); if (!b) { const r = await fetch(PU + 'n/' + x + '/' + y + '.webp?' + E.v, curt(9000)); if (r.status === 404) return null; if (!r.ok) throw new Error('neu ' + r.status); b = await r.arrayBuffer(); if (C) C.put(c, new Response(b.slice(0), {headers: {'x-v': String(E.v)}})).catch(() => {}); }
    let dies = null; const v = new DataView(b); for (let p = 12; p + 8 <= b.byteLength;) { const l = v.getUint32(p + 4, true); if (v.getUint32(p) === 0x584d5020) dies = JSON.parse(new TextDecoder().decode(new Uint8Array(b, p + 8, l))).d; p += 8 + l + (l & 1); } if (!Array.isArray(dies)) return null;
    const m = await createImageBitmap(new Blob([b], {type: 'image/webp'}), {colorSpaceConversion: 'none', premultiplyAlpha: 'none'}), cv = new OffscreenCanvas(512, 512), q = cv.getContext('2d', {willReadFrequently: true}); q.drawImage(m, 0, 0); m.close && m.close(); return {d: q.getImageData(0, 0, 512, 512).data, dies};
  });
  /* tota la neu d'una zona en un sol fitxer: queda desat i serveix de seguida, també sense connexió */
  const PZ = {}; const lotZ = z => PZ[z] || (PZ[z] = kvGet('neupk:' + z).catch(() => null).then(async x => { if (!x || !x.b) return null; const n = new DataView(await x.b.slice(0, 4).arrayBuffer()).getUint32(0, true); return {v: x.v, b: x.b, o: 4 + n, I: JSON.parse(await x.b.slice(4, 4 + n).text())}; }).catch(() => null));
  const ZL = ['pirineu-catalunya', 'alps'];
  async function lot(E, x, y) { for (const z of ZL) { const l = await lotZ(z); if (l && (l.v === E.v || !navigator.onLine) && l.I[x + '/' + y]) { const [o, n] = l.I[x + '/' + y]; return l.b.slice(l.o + o, l.o + o + n).arrayBuffer(); } } return null; }
  async function baixa(Z) {
    PE.t = 0; PE.p = null; const E = await pEstat(); if (!E) return null; let b = 0; for (const z of Z) { if (!E.np || !E.np[z]) continue; const v = await lotZ(z); if (!v || v.v !== E.v) { const r = await fetch(PU + 'n/' + z + '.bin?' + E.v); if (!r.ok) throw new Error('neu ' + r.status); const q = await r.blob(); if (q.size !== E.np[z]) throw new Error('neu a mitges'); await kvSet('neupk:' + z, {v: E.v, b: q}); delete PZ[z]; } b += E.np[z]; }
    // els boscos, un sol cop: sense ells no se sap on no s'hi veu
    const C = await caches.open('ric-bosc').catch(() => null); if (C) { const Q = []; for (const z of Z) for (let i = z === 'alps' ? 10 : -5; i < (z === 'alps' ? 34 : 7); i++) for (let j = z === 'alps' ? 87 : 83; j < (z === 'alps' ? i < 22 ? 98 : 97 : 87); j++) Q.push(BOSC + i + '_' + j + '.webp'); let k = 0; await Promise.all([0, 1, 2, 3].map(async () => { while (k < Q.length) { const u = Q[k++]; if (!await C.match(u)) { const r = await fetch(u).catch(() => null); if (r && r.ok) await C.put(u, r); } } })); }
    return {t: E.t, b};
  }
  // omple V (1 sense neu, 2 neu) i D (de quin dia) i torna quants punts ja se saben
  async function prep(LA, LO, V, D, dies) {
    const E = await pEstat(); if (!E) return 0; const n = LA.length, M = 2048 * 512, T = new Map(); let fets = 0;
    for (let i = 0; i < n; i++) { const X = Math.floor(mx(LO[i]) * M), Y = Math.floor(my(LA[i]) * M), k = (X >> 9) * 4096 + (Y >> 9); let q = T.get(k); if (!q) T.set(k, q = []); q.push(i, ((Y & 511) * 512 + (X & 511)) * 4); }
    await Promise.all([...T].map(async ([k, q]) => { const t = await pTros(E, k >> 12, k & 4095).catch(() => null); if (!t) return; const J = t.dies.map(d => { let j = dies.indexOf(d); if (j < 0) j = dies.push(d) - 1; return j + 1; }); for (let i = 0; i < q.length; i += 2) { const v = t.d[q[i + 1]]; if (v === 1 || v === 2) { V[q[i]] = v; D[q[i]] = J[t.d[q[i + 1] + 1] - 1] || 0; fets++; } else { V[q[i]] = 3; fets++; } } }));
    return fets;   // on hi ha núvols, allà ja s'han mirat totes les imatges: tornar-ho a fer des del mòbil no hi afegeix res
  }
  /* què s'hi veu en una llista de punts: es miren les imatges de la més nova a la més vella fins que gairebé no queda cap núvol */
  async function mira(LA, LO, g, max = 9, prou = .02) {
    const n = LA.length, V = new Uint8Array(n), D = new Uint8Array(n), cels = new Map(), dies = []; let falten = n - await prep(LA, LO, V, D, dies).catch(() => 0); if (falten <= n * Math.max(prou, .12) || !navigator.onLine && falten < n) return {V, D, dies, t: PE.E.t};
    for (let i = 0; i < n; i++) { const k = Math.floor(LO[i] * 2) * 1000 + Math.floor(LA[i] * 2); if (!cels.has(k)) cels.set(k, [LA[i], LO[i]]); }
    const E = new Map(); for (const L of await Promise.all([...cels.values()].map(([a, b]) => escenes(a, b)))) for (const e of L) E.set(e.id, e); const L = [...E.values()].sort((a, b) => a.t < b.t ? 1 : -1), xy = new Map(); if (!L.length) throw new Error('cap imatge');
    const pas = [...new Set(L.map(e => e.t.slice(0, 10)))]; let fets = 0;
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
  async function capa(z, x, y, lent) {
    const g = z >= (lent ? 14 : 13) ? 40 : z >= (lent ? 13 : 12) ? 80 : 160, {lo, la} = pix(z, x, y), LA = new Float64Array(65536), LO = new Float64Array(65536); for (let j = 0; j < 256; j++) for (let i = 0; i < 256; i++) { LA[j * 256 + i] = la[j]; LO[j * 256 + i] = lo[i]; }
    const [m, b] = await Promise.all([mira(LA, LO, g, lent ? 5 : z >= 12 ? 8 : 6, !lent && z >= 12 ? .02 : .07), boscA(la[255], lo[0], la[0], lo[255])]), im = new ImageData(256, 256), p = im.data, H = {};
    for (let k = 0; k < 65536; k++) { const v = m.V[k], q = b(LA[k], LO[k]), o = k * 4; if (v === 1 || v === 2) H[m.dies[m.D[k] - 1]] = (H[m.dies[m.D[k] - 1]] || 0) + 1; if (q === 2 && v !== 3) continue;
      if (v === 2) { p[o] = 20; p[o + 1] = 120; p[o + 2] = 255; p[o + 3] = 165; } else if (v === 1 && q === 0) { p[o] = 196; p[o + 1] = 98; p[o + 2] = 20; p[o + 3] = 92; } else if (v !== 1) { const s = ((k & 255) + (k >> 8)) % 8 < 3; p[o] = p[o + 1] = p[o + 2] = 90; p[o + 3] = s ? 150 : 60; } }
    const cv = new OffscreenCanvas(256, 256); cv.getContext('2d').putImageData(im, 0, 0); return {b: imDe(cv, im), H};
  }
  /* ---------- foto recent: el color de veritat de l'última imatge sense núvols ----------
     Surt de les tres bandes de color de 10 m, no de la foto ja feta: aquella crema la neu i no s'hi veu res. Per a cada píxel es queda l'última imatge on no hi ha núvol. */
  // graons: metres per píxel, quina còpia de cada banda i del mapa de núvols, i mida dels trossos
  const GF = {10: {i: 0, t: 1024, c: 0, r: 3}, 20: {i: 1, t: 512, c: 0, r: 3}, 40: {i: 2, t: 512, c: 1, r: 2}, 80: {i: 3, t: 512, c: 2, r: 1}, 160: {i: 4, t: 512, c: 3, r: 1}}, mas = new Map(), fot = new Map(), crm = new Map(), SAT = 'ric-sat', COL = {10: {i: 2, s: 1, f: 4}, 20: {i: 2, s: 1, f: 2}, 40: {i: 3, s: 1, w: 1373}};
  // les ombres i els boscos, una mica més clars que a la foto oficial; la llum forta es comprimeix perquè la neu conservi el relleu
  const TO = new Uint8ClampedArray(16001); for (let i = 0; i < 16001; i++) { const v = i / 1e4; TO[i] = 255 * (v < .12 ? v * 3.4 : .408 + .592 * (1 - Math.exp(-(v - .12) * 2.6)) / (1 - Math.exp(-2.55))) ** .78; }
  /* Sobre muntanyes nevades, el mapa de núvols oficial es refia massa: en dies tapats dona molts núvols per neu, amb un relleu que hi dibuixa la correcció del terreny.
     Es repassa per quadres de 10 km amb versions molt petites: el núvol torna més infraroig que la neu i no té color, i un dia clar hi ha ombres blaves o terra marró.
     Provat amb 209 escenes de set massissos, etiquetades mirant-les: caça 51 dels 52 dies tapats i en perd 5 dels 157 de clars. Si la imatge sencera té menys d'un 22 % de núvols, no cal: aquest error no hi surt mai. */
  const jut = new Map(), jutge = (e, qx, qy) => cau(jut, e.id + '/' + qx + '/' + qy, 80, async () => {
    const clau = 'https://sat.local/j5/' + e.id + '/' + qx + '/' + qy, C = await caches.open(SAT).catch(() => null), h = C && await C.match(clau).catch(() => null); if (h) return new Uint8Array(await h.arrayBuffer());
    const R = new Uint8Array(64); if (!e.v || !e.m || e.n < 22) return R; const [a, b, c, t] = await Promise.all([tros(e.s, 3, qx, qy, Uint16Array), tros(e.v, 4, qx, qy, Uint16Array), tros(e.c, 4, qx, qy, Uint8Array), cau(jut, e.id + '/foto', 80, async () => { const m = await createImageBitmap(new Blob([await fes(e.m, {})])), cv = new OffscreenCanvas(343, 343), x = cv.getContext('2d', {willReadFrequently: true}); x.drawImage(m, 0, 0, 343, 343); return x.getImageData(0, 0, 343, 343).data; })]); if (!a || !b || !c) return R;
    const V = []; for (let k = 0; k < 64; k++) {
      const Q = []; let n = 0, s = 0, s2 = 0; for (let j = 0; j < 32; j++) for (let i = 0; i < 32; i++) {
        const u = (k & 7) * 32 + i, v = (k >> 3) * 32 + j, X = qx * 256 + u, Y = qy * 256 + v; if (X > 342 || Y > 342) continue; const q = c[v * 256 + u], o = v * 1024 + u * 2, B = b[v * 256 + u]; if (!B || !q || q === 8 || q === 9) continue; if (B > 3500) Q.push((a[o] + a[o + 1] + a[o + 512] + a[o + 513]) / 4 / B);
        const p = (Y * 343 + X) * 4, l = Math.log((t[p + 2] + 8) / (t[p] + 8)); n++; s += l; s2 += l * l; }
      V.push(Q.length > 25 ? [Q.sort((x, y) => x - y)[Q.length >> 1], Math.sqrt(Math.max(0, s2 / n - (s / n) ** 2)), Q.length] : null); }
    // cada quadre pesa la meitat, i l'altra meitat, ell i els del voltant
    for (let k = 0; k < 64; k++) { if (!V[k]) continue; let w = 0, q = 0, s = 0; for (let y = Math.max(0, (k >> 3) - 1); y <= Math.min(7, (k >> 3) + 1); y++) for (let x = Math.max(0, (k & 7) - 1); x <= Math.min(7, (k & 7) + 1); x++) { const v = V[y * 8 + x]; if (v) { w += v[2]; q += v[2] * v[0]; s += v[2] * v[1]; } } const m = (V[k][0] + q / w) / 2; if (m > .16 && (V[k][1] + s / w) / 2 < .07) R[k] = m > .2 ? 2 : 1; }   // 2: tapat del tot; 1: un tel fi, que per a la foto ja és massa però deixa veure si hi ha neu
    if (C) C.put(clau, new Response(R.slice(0))).catch(() => {}); return R;
  });
  // marca com a núvol els quadres de 10 km tapats d'un tros de km × km (10, 20, 41 o 82 km de costat)
  async function tapa(e, g, bx, by, R, nuvol, prou = 1) {
    const p = 10240 / g, m = N / p, J = await jutge(e, bx * m >> 3, by * m >> 3); for (let k = 0; k < m * m; k++) { const i = k % m, j = k / m | 0; if (J[((by * m + j) & 7) * 8 + ((bx * m + i) & 7)] < prou) continue; for (let y = j * p; y < (j + 1) * p; y++) for (let x = i * p; x < (i + 1) * p; x++) if (R[y * N + x]) R[y * N + x] = nuvol; }
  }
  // núvols d'un tros de 512 × 512: 0 fora, 1 clar, 2 núvol. S'eixampla la vora i es treuen els punts solts, que sobre la neu solen ser errors
  const nuvols = (e, g, bx, by) => { const q = g === 10 ? 20 : g; return cau(mas, e.id + '/' + q + '/' + bx + '/' + by, 60, async () => {
    const clau = 'https://sat.local/m2/' + e.id + '/' + q + '/' + bx + '/' + by, C = await caches.open(SAT).catch(() => null), h = C && await C.match(clau).catch(() => null); let R;
    if (h) R = new Uint8Array(await new Response(h.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer());
    else {
      const S = new Uint8Array(N * N), G = GF[q]; if (q === 20) { const a = await tros(e.c, 0, bx, by, Uint8Array); if (a) S.set(a); } else await Promise.all([0, 1, 2, 3].map(async k => { const a = await tros(e.c, G.c, bx * 2 + (k & 1), by * 2 + (k >> 1), Uint8Array); if (a) for (let j = 0; j < 256; j++) S.set(a.subarray(j * 256, j * 256 + 256), ((k >> 1) * 256 + j) * N + (k & 1) * 256); }));
      const W = N + 1, I = new Int32Array(W * W); for (let j = 0; j < N; j++) for (let i = 0, s = 0; i < N; i++) { const c = S[j * N + i]; s += c === 8 || c === 9 ? 1 : 0; I[(j + 1) * W + i + 1] = I[j * W + i + 1] + s; }
      R = new Uint8Array(N * N); for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { if (!S[j * N + i]) continue; const a = Math.max(0, i - G.r), b = Math.min(N, i + G.r + 1), c = Math.max(0, j - G.r), d = Math.min(N, j + G.r + 1); R[j * N + i] = (I[d * W + b] - I[c * W + b] - I[d * W + a] + I[c * W + a]) > .25 * (b - a) * (d - c) ? 2 : 1; }
      let n1 = 0, c1 = 0; for (let i = 0; i < R.length; i++) if (R[i]) { n1++; if (R[i] === 1) c1++; }
      if (c1 >= n1 * .5 && c1) await tapa(e, q, bx, by, R, 2);
      if (C) C.put(clau, new Response(new Blob([R]).stream().pipeThrough(new CompressionStream('gzip')))).catch(() => {});
    }
    let n = 0, cl = 0; for (let i = 0; i < R.length; i++) if (R[i]) { n++; if (R[i] === 1) cl++; } return {R, n, cl};
  }); };
  const color = (e, g, bx, by) => cau(fot, e.id + '/' + g + '/' + bx + '/' + by, 14, async () => {
    const T = GF[g].t, clau = 'https://sat.local/f4/' + e.id + '/' + g + '/' + bx + '/' + by, C = await caches.open(SAT).catch(() => null), h = C && await C.match(clau).catch(() => null);
    if (h) { const m = await createImageBitmap(await h.blob(), {colorSpaceConversion: 'none', premultiplyAlpha: 'none'}), cv = new OffscreenCanvas(T, T), x = cv.getContext('2d', {willReadFrequently: true}); x.drawImage(m, 0, 0); m.close && m.close(); return x.getImageData(0, 0, T, T).data; }
    const q = COL[g]; let B; if (!q) { B = await Promise.all([e.r, e.g, e.b].map(u => tros(u, GF[g].i, bx, by, Uint16Array))); if (B.some(b => !b)) return null; }
    else {
      // de 40 m en amunt les còpies petites ja no quadren exactes amb les grans: allà el verd es torna a llegir petit i es compta la mida real del píxel
      const xic = u => cau(crm, u + '/' + q.i + '/' + (bx >> q.s) + '/' + (by >> q.s), 24, () => tros(u, q.i, bx >> q.s, by >> q.s, Uint16Array)), [A, R, L, Z] = await Promise.all([tros(e.g, GF[g].i, bx, by, Uint16Array), xic(e.r), xic(e.b), q.w ? xic(e.g) : 0]); if (!A || !R || !L || q.w && !Z) return null;
      const n = q.f, m = q.w ? 512 : T / n, ox = q.w ? 0 : (bx & (1 << q.s) - 1) * m, oy = q.w ? 0 : (by & (1 << q.s) - 1) * m, P = [new Float32Array(m * m), new Float32Array(m * m)], li = x => Math.min(3, Math.max(.2, x));
      for (let j = 0; j < m; j++) for (let i = 0; i < m; i++) { const k = (oy + j) * 512 + ox + i; let G = 0; if (q.w) G = Z[k]; else { let s = 0, c = 0; for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const v = A[(j * n + y) * T + i * n + x]; if (v) { s += v; c++; } } G = c ? s / c : 0; } P[0][j * m + i] = G && R[k] ? li(R[k] / G) : 1; P[1][j * m + i] = G && L[k] ? li(L[k] / G) : 1; }
      const pq = (b, i) => Math.min(m - 1.001, Math.max(0, q.w ? (b * T + i + .5) * g * q.w / 109800 - .5 - (b >> q.s) * 512 : (i + .5) / n - .5)), PX = Array.from({length: T}, (_, i) => pq(bx, i)), PY = Array.from({length: T}, (_, i) => pq(by, i));
      B = [new Uint16Array(T * T), A, new Uint16Array(T * T)];
      for (let j = 0; j < T; j++) { const b = PY[j], bi = b | 0, w = b - bi; for (let i = 0; i < T; i++) { const o = j * T + i, v = A[o]; if (!v) continue; const a = PX[i], ai = a | 0, f = a - ai, k = bi * m + ai; for (let c = 0; c < 2; c++) { const Q = P[c]; B[c * 2][o] = Math.min(65535, v * ((Q[k] * (1 - f) + Q[k + 1] * f) * (1 - w) + (Q[k + m] * (1 - f) + Q[k + m + 1] * f) * w)); } } }
    }
    const im = new ImageData(T, T), p = im.data; for (let k = 0, o = 0; k < T * T; k++, o += 4) { p[o] = TO[Math.min(16000, B[0][k])]; p[o + 1] = TO[Math.min(16000, B[1][k])]; p[o + 2] = TO[Math.min(16000, B[2][k])]; p[o + 3] = 255; }
    if (C) (async () => { const cv = new OffscreenCanvas(T, T); cv.getContext('2d').putImageData(im, 0, 0); const b = await cv.convertToBlob({type: 'image/webp', quality: .88}); await C.put(clau, new Response(b)); if (++pf % 12 === 0) podaS(C); })().catch(() => {});
    return p;
  });
  // com a molt uns 60 MB al mòbil: marxen les més velles
  let pf = 0; async function podaS(C) { const K = await C.keys(), j = K.filter(k => k.url.includes('/j5/')), f = K.filter(k => k.url.includes('/f4/')), m = K.filter(k => k.url.includes('/m2/')); for (const k of [...f.slice(0, Math.max(0, f.length - 150)), ...m.slice(0, Math.max(0, m.length - 500)), ...j.slice(0, Math.max(0, j.length - 1500))]) await C.delete(k); }
  async function foto(z, x, y, fi, S = 512) {
    const g = fi ? z >= 14 ? 10 : z >= 12 ? 20 : z === 11 ? 80 : 160 : z >= 13 ? 20 : z === 12 ? 40 : z === 11 ? 80 : 160, G = GF[g], E = 2 ** z, M = 16, la = [], lo = [], n = S * S, T = G.t, km = T * g;
    for (let i = 0; i <= M; i++) { lo.push((x + i / M) / E * 360 - 180); la.push(tileLat(y + i / M, z)); }
    const cs = []; for (let i = Math.floor(lo[0] * 2); i <= Math.floor(lo[M] * 2); i++) for (let j = Math.floor(la[M] * 2); j <= Math.floor(la[0] * 2); j++) cs.push([j / 2 + .25, i / 2 + .25]);
    const L = new Map(); for (const l of await Promise.all(cs.map(([a, b]) => escenes(a, b)))) for (const e of l) if (e.r && e.b) L.set(e.id, e); if (!L.size) throw new Error('cap imatge');
    const ES = [...L.values()].sort((a, b) => a.t < b.t ? 1 : -1), im = new ImageData(S, S), p = im.data, H = {}, nets = new Map(), xy = new Map();
    // la posició de cada píxel, interpolada entre els nusos d'una graella: prou exacta i molt més ràpid
    const pos = zo => { let q = xy.get(zo); if (q) return q; const U = [], V = []; for (let j = 0; j <= M; j++) for (let i = 0; i <= M; i++) { const u = utm(la[j], lo[i], zo); U.push(u[0]); V.push(u[1]); } const X = new Float64Array(n), Y = new Float64Array(n), W = M + 1;
      for (let j = 0; j < S; j++) { const b = (j + .5) / S * M, bj = Math.min(M - 1, b | 0), f = b - bj; for (let i = 0; i < S; i++) { const a = (i + .5) / S * M, ai = Math.min(M - 1, a | 0), h = a - ai, k = bj * W + ai, w0 = (1 - h) * (1 - f), w1 = h * (1 - f), w2 = (1 - h) * f, w3 = h * f; X[j * S + i] = U[k] * w0 + U[k + 1] * w1 + U[k + W] * w2 + U[k + W + 1] * w3; Y[j * S + i] = V[k] * w0 + V[k + 1] * w1 + V[k + W] * w2 + V[k + W + 1] * w3; } } q = [X, Y]; xy.set(zo, q); return q; };
    let falten = n;
    // primer només on és clar; si al final queden forats, el que hi hagi, encara que sigui núvol
    const quins = e => { const [X, Y] = pos(e.z), Q = new Map(); for (let j = 8; j < S; j += 32) for (let i = 8; i < S; i += 32) { const u = X[j * S + i] - e.x, v = e.y - Y[j * S + i]; if (u >= 0 && v >= 0 && u < 109800 && v < 109800) Q.set((u / km | 0) * 256 + (v / km | 0), 1); } return [...Q.keys()]; };
    // el mapa de núvols de les tres primeres es demana de cop: així no s'espera una rere l'altra
    for (const e of ES.slice(0, 3)) for (const k of quins(e)) nuvols(e, g, k >> 8, k & 255).catch(() => {});
    const fets = new Set(); for (const net of [true, false]) {
      let mirats = 0; for (const e of ES) {
        if (falten <= n * (net ? .03 : 0) || !net && mirats > 5) break; if (!net && fets.size && falten < n * .1 && !fets.has(e.id)) continue; const [X, Y] = pos(e.z), Q = new Map();
        for (let i = 0; i < n; i++) { if (p[i * 4 + 3]) continue; const u = X[i] - e.x, v = e.y - Y[i]; if (u < 0 || v < 0 || u >= 109800 || v >= 109800) continue; const k = (u / km | 0) * 256 + (v / km | 0); let q = Q.get(k); if (!q) Q.set(k, q = []); q.push(i); }
        if (!Q.size) continue; mirats++;
        await Promise.all([...Q].map(async ([k, q]) => {
          const bx = k >> 8, by = k & 255; let m; try { m = await nuvols(e, g, bx, by); } catch (x) { if (navigator.onLine) throw x; return; } if (!m.n || net && m.cl < m.n * .5) return;
          const s = T / N, ox = e.x + bx * km, oy = e.y - by * km, V = []; for (const i of q) { const a = (X[i] - ox) / g, b = (oy - Y[i]) / g, c = m.R[Math.min(N - 1, b / s | 0) * N + Math.min(N - 1, a / s | 0)]; if (c && (c === 1 || !net)) V.push(i, a, b); } if (!V.length) return;
          let C; try { C = await color(e, g, bx, by); } catch (x) { if (navigator.onLine) throw x; return; } if (!C) return; const d = e.t.slice(0, 10); let nou = 0;
          for (let h = 0; h < V.length; h += 3) { const i = V[h], o = i * 4; if (p[o + 3]) continue; const a = Math.max(0, Math.min(T - 1.001, V[h + 1] - .5)), b = Math.max(0, Math.min(T - 1.001, V[h + 2] - .5)), ai = a | 0, bi = b | 0, f = a - ai, w = b - bi, k0 = (bi * T + ai) * 4, k1 = k0 + T * 4; for (let c = 0; c < 3; c++) p[o + c] = (C[k0 + c] * (1 - f) + C[k0 + 4 + c] * f) * (1 - w) + (C[k1 + c] * (1 - f) + C[k1 + 4 + c] * f) * w; p[o + 3] = 255; nou++; }
          falten -= nou; if (nou) { fets.add(e.id); const t = net ? d : 'n' + d; H[t] = (H[t] || 0) + nou / n; }
        }));
      }
    }
    if (falten === n) throw new Error('cap imatge'); const cv = new OffscreenCanvas(S, S); cv.getContext('2d').putImageData(im, 0, 0); return {cv, H};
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
  return {baixa, capa, foto, jutge, ruta, mira, utm, quadre, escenes};
})();
