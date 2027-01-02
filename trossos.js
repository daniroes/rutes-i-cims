/* Fita Superior — trossos de mapa que ja has vist, desats al mòbil.
   El mapa es dibuixa primer amb el que hi ha desat i només demana a internet el que falta: així obre amb l'últim lloc que miraves, i amb poca cobertura també es veu.
   Es carrega al fil principal, al del relleu i als de MapLibre. Els més vells s'esborren sols (vtNeteja). */
'use strict';
(() => {
  const NOM = 'ric-vec', DIA = 864e5; let C = null;
  const obre = () => C || (C = self.caches ? caches.open(NOM).catch(() => null) : Promise.resolve(null));
  const clau = (id, z, x, y) => `https://desat.local/${id}/${z}/${x}/${y}`;
  const desa = (c, k, b, tipus) => c && c.put(k, new Response(b, {headers: {'x-t': String(Date.now()), 'content-type': tipus || 'application/octet-stream'}})).catch(() => {});
  // com baixa, però espera que quedi desat abans de deixar passar el següent
  async function baixaE(c, k, url, signal) { const r = await fetch(url, signal ? {signal} : undefined); if (r.status !== 204 && !r.ok) throw Object.assign(new Error('HTTP ' + r.status), {status: r.status}); const b = r.status === 204 ? new ArrayBuffer(0) : await r.arrayBuffer(); await desa(c, k, b.slice(0), r.headers.get('content-type')); return b; }
  async function baixa(c, k, url, signal) {
    const r = await fetch(url, signal ? {signal} : undefined); if (r.status === 204) { desa(c, k, new ArrayBuffer(0)); return new ArrayBuffer(0); }
    if (!r.ok) throw Object.assign(new Error('HTTP ' + r.status), {status: r.status}); const b = await r.arrayBuffer(); desa(c, k, b.slice(0), r.headers.get('content-type')); return b;
  }
  /* Amb menys d'1,5 Mb/s, el relleu del dibuix del mapa (ombres i corbes) surt del tros de sobre, que en val per quatre. Si el fi ja és al mòbil, es fa servir.
     El pendent i les allaus no passen mai per aquí: sempre amb el relleu fi */
  const lent = () => { if (self.VTL != null) return self.VTL; const c = self.navigator && navigator.connection; return !!c && (c.saveData || c.downlink > 0 && c.downlink < 1.5); };
  const pares = new Map(); async function alPare(z, x, y, tpl) { const k = z + '/' + x + '/' + y; let p = pares.get(k); if (!p) { p = (async () => { const m = await createImageBitmap(new Blob([await agafa('dem', z, x, y, tpl)]), {colorSpaceConversion: 'none', premultiplyAlpha: 'none'}), cv = new OffscreenCanvas(512, 512), q = cv.getContext('2d', {willReadFrequently: true}); q.drawImage(m, 0, 0); m.close && m.close(); const d = q.getImageData(0, 0, 512, 512).data, e = new Float32Array(262144); for (let i = 0; i < 262144; i++) e[i] = d[i * 4] * 256 + d[i * 4 + 1] + d[i * 4 + 2] / 256; return VT.net(e, 512); })(); pares.set(k, p); p.catch(() => pares.delete(k)); if (pares.size > 8) pares.delete(pares.keys().next().value); } return p; }
  async function lleuger(z, x, y, tpl, signal) {
    const c = await obre(), h = c && await c.match(clau('dem', z, x, y)).catch(() => null); if (h) return h.arrayBuffer(); if (VT.primer) await VT.primer(); if (signal && signal.aborted) throw new DOMException('', 'AbortError'); if (z < 10) return agafa('dem', z, x, y, tpl, signal);
    const e = await alPare(z - 1, x >> 1, y >> 1, tpl), im = new ImageData(512, 512), d = im.data, ox = (x & 1) * 256, oy = (y & 1) * 256;
    for (let j = 0; j < 512; j++) { const v = Math.max(0, Math.min(510.999, oy + (j + .5) / 2 - .5)), a = v | 0, f = v - a; for (let i = 0; i < 512; i++) { const u = Math.max(0, Math.min(510.999, ox + (i + .5) / 2 - .5)), b = u | 0, g = u - b, k = a * 512 + b, w = (e[k] * (1 - g) + e[k + 1] * g) * (1 - f) + (e[k + 512] * (1 - g) + e[k + 513] * g) * f, o = (j * 512 + i) * 4, n = Math.floor(w); d[o] = n >> 8; d[o + 1] = n & 255; d[o + 2] = (w - n) * 256; d[o + 3] = 255; } }
    return createImageBitmap(im, {colorSpaceConversion: 'none', premultiplyAlpha: 'none'});
  }
  async function agafa(id, z, x, y, tpl, signal) {
    const c = await obre(), k = clau(id, z, x, y), url = tpl.replace('{z}', z).replace('{x}', x).replace('{y}', y); let r = null; try { r = c && await c.match(k); } catch (e) {}
    if (r) { const b = await r.arrayBuffer(); if (Date.now() - +r.headers.get('x-t') > 12 * DIA && navigator.onLine) setTimeout(() => c.delete(k).then(() => baixa(c, k, url)).catch(() => desa(c, k, b.slice(0))), 6000); return b; }
    const L_ = self.navigator && navigator.locks; if (!L_ || !c) return baixa(c, k, url, signal);
    return L_.request('vt' + k, signal ? {signal} : {}, async () => { const h = await c.match(k).catch(() => null); return h ? h.arrayBuffer() : baixaE(c, k, url, signal); });
  }
  const te = async (id, z, x, y) => { const c = await obre(); return !!c && !!(await c.match(clau(id, z, x, y))); };
  /* un nom que es pugui llegir: en català si hi és; si l'alfabet és un altre, el nom traduït o transcrit, i si només hi és en ciríl·lic, lletra per lletra */
  const LLATI = /^[\u0000-\u024f\u1e00-\u1eff\u2000-\u206f\u2c60-\u2c7f\s]*$/, CIR = {а: 'a', б: 'b', в: 'v', г: 'g', д: 'd', е: 'e', ё: 'io', ж: 'j', з: 'z', и: 'i', й: 'i', к: 'k', л: 'l', м: 'm', н: 'n', о: 'o', п: 'p', р: 'r', с: 's', т: 't', у: 'u', ф: 'f', х: 'kh', ц: 'ts', ч: 'tx', ш: 'x', щ: 'sx', ъ: '', ы: 'i', ь: '', э: 'e', ю: 'iu', я: 'ia', і: 'i', ї: 'i', є: 'ie', ґ: 'g', ө: 'o', ү: 'u', ұ: 'u', ң: 'ng', қ: 'k', ғ: 'g', ә: 'a', һ: 'h', ў: 'u', ј: 'i', љ: 'li', њ: 'ni', ћ: 'tx', ђ: 'dj', џ: 'dj'};
  function nom(t) {
    const n = t['name:ca'] || t.name || ''; if (LLATI.test(n)) return n;
    const k = ['name:es', 'name:latin', 'name:en', 'int_name', 'name:fr', 'name:de', 'name:it', 'name:ja-Latn', 'name:ja_rm', 'name:zh_pinyin', 'name:ne-Latn', 'name:ru-Latn', 'name_int'].find(k => t[k] && LLATI.test(t[k])); if (k) return t[k];
    const P = n.split(/\s*[\/(;)]\s*|\s+-\s+/).filter(Boolean), p = P.find(x => LLATI.test(x)); if (p) return p;
    for (const x of P.concat(t.name_int || [])) { const y = x.replace(/./gu, c => { const m = CIR[c.toLowerCase()]; return m === undefined ? c : c === c.toLowerCase() ? m : m.charAt(0).toUpperCase() + m.slice(1); }); if (LLATI.test(y)) return y; }
    return n;
  }
  let soroll = null;
  const brut = () => { if (soroll != null) return soroll; soroll = false; try { const c = new OffscreenCanvas(32, 32), x = c.getContext('2d', {willReadFrequently: true}), v = i => [i & 255, 255 - (i & 255), i * 7 & 255]; for (let i = 0; i < 1024; i++) { x.fillStyle = `rgb(${v(i)})`; x.fillRect(i & 31, i >> 5, 1, 1); } const d = x.getImageData(0, 0, 32, 32).data; for (let i = 0; i < 1024 && !soroll; i++) { const q = v(i); if (d[i * 4] !== q[0] || d[i * 4 + 1] !== q[1] || d[i * 4 + 2] !== q[2]) soroll = true; } } catch (e) {} return soroll; };
  // cada punt es compara amb els del costat i de sobre ja nets: els salts de 256 m (o de 512) no són terreny
  const net = (e, n) => { if (!brut()) return e; const m = [...e.subarray(0, 9), ...e.subarray(n, n + 9), ...e.subarray(2 * n, 2 * n + 9)].sort((a, b) => a - b)[13]; for (let k = 0; k < e.length; k++) { const i = k % n, a = i ? e[k - 1] : k ? e[k - n] : m, b = k >= n ? e[k - n] : a, r = Math.abs(a - b) < 128 ? (a + b) / 2 : b, d = Math.round((e[k] - r) / 256); if (d) e[k] -= d * 256; } return e; };
  self.VT = {agafa, te, lent, nom, NOM, brut, net, url: (id, tpl) => `vt://${id}/{z}/{x}/{y}?${encodeURIComponent(tpl)}`,
    prot: async (p, ac) => { const m = /^vt:\/\/(\w+)\/(\d+)\/(\d+)\/(\d+)\?(.+)$/.exec(p.url); if (m[1] === 'dem' && lent()) return {data: await lleuger(+m[2], +m[3], +m[4], decodeURIComponent(m[5]), ac && ac.signal)}; return {data: await agafa(m[1], m[2], m[3], m[4], decodeURIComponent(m[5]), ac && ac.signal)}; },
    async neteja(max) { try { const c = await obre(), K = await c.keys(); if (K.length > max) for (const k of K.slice(0, K.length - Math.round(max * .85))) await c.delete(k); return K.length; } catch (e) { return 0; } }};
  if (self.addProtocol && !self.document) self.addProtocol('vt', self.VT.prot);
})();
