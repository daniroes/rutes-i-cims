/* Rutes i cims — trossos de mapa que ja has vist, desats al mòbil.
   El mapa es dibuixa primer amb el que hi ha desat i només demana a internet el que falta: així obre amb l'últim lloc que miraves, i amb poca cobertura també es veu.
   Es carrega al fil principal, al del relleu i als de MapLibre. Els més vells s'esborren sols (vtNeteja). */
'use strict';
(() => {
  const NOM = 'ric-vec', DIA = 864e5; let C = null;
  const obre = () => C || (C = self.caches ? caches.open(NOM).catch(() => null) : Promise.resolve(null));
  const clau = (id, z, x, y) => `https://desat.local/${id}/${z}/${x}/${y}`;
  const desa = (c, k, b, tipus) => c && c.put(k, new Response(b, {headers: {'x-t': String(Date.now()), 'content-type': tipus || 'application/octet-stream'}})).catch(() => {});
  async function baixa(c, k, url, signal) {
    const r = await fetch(url, signal ? {signal} : undefined); if (r.status === 204) { desa(c, k, new ArrayBuffer(0)); return new ArrayBuffer(0); }
    if (!r.ok) throw Object.assign(new Error('HTTP ' + r.status), {status: r.status}); const b = await r.arrayBuffer(); desa(c, k, b.slice(0), r.headers.get('content-type')); return b;
  }
  async function agafa(id, z, x, y, tpl, signal) {
    const c = await obre(), k = clau(id, z, x, y), url = tpl.replace('{z}', z).replace('{x}', x).replace('{y}', y); let r = null; try { r = c && await c.match(k); } catch (e) {}
    if (r) { const b = await r.arrayBuffer(); if (Date.now() - +r.headers.get('x-t') > 12 * DIA && navigator.onLine) setTimeout(() => c.delete(k).then(() => baixa(c, k, url)).catch(() => desa(c, k, b.slice(0))), 6000); return b; }
    return baixa(c, k, url, signal);
  }
  /* un nom que es pugui llegir: en català si hi és; si l'alfabet és un altre, el nom traduït o transcrit, i si només hi és en ciríl·lic, lletra per lletra */
  const LLATI = /^[\u0000-\u024f\u1e00-\u1eff\u2000-\u206f\u2c60-\u2c7f\s]*$/, CIR = {а: 'a', б: 'b', в: 'v', г: 'g', д: 'd', е: 'e', ё: 'io', ж: 'j', з: 'z', и: 'i', й: 'i', к: 'k', л: 'l', м: 'm', н: 'n', о: 'o', п: 'p', р: 'r', с: 's', т: 't', у: 'u', ф: 'f', х: 'kh', ц: 'ts', ч: 'tx', ш: 'x', щ: 'sx', ъ: '', ы: 'i', ь: '', э: 'e', ю: 'iu', я: 'ia', і: 'i', ї: 'i', є: 'ie', ґ: 'g', ө: 'o', ү: 'u', ұ: 'u', ң: 'ng', қ: 'k', ғ: 'g', ә: 'a', һ: 'h', ў: 'u', ј: 'i', љ: 'li', њ: 'ni', ћ: 'tx', ђ: 'dj', џ: 'dj'};
  function nom(t) {
    const n = t['name:ca'] || t.name || ''; if (LLATI.test(n)) return n;
    const k = ['name:es', 'name:latin', 'name:en', 'int_name', 'name:fr', 'name:de', 'name:it', 'name:ja-Latn', 'name:ja_rm', 'name:zh_pinyin', 'name:ne-Latn', 'name:ru-Latn', 'name_int'].find(k => t[k] && LLATI.test(t[k])); if (k) return t[k];
    const P = n.split(/\s*[\/(;)]\s*|\s+-\s+/).filter(Boolean), p = P.find(x => LLATI.test(x)); if (p) return p;
    for (const x of P.concat(t.name_int || [])) { const y = x.replace(/./gu, c => { const m = CIR[c.toLowerCase()]; return m === undefined ? c : c === c.toLowerCase() ? m : m.charAt(0).toUpperCase() + m.slice(1); }); if (LLATI.test(y)) return y; }
    return n;
  }
  self.VT = {agafa, nom, NOM, url: (id, tpl) => `vt://${id}/{z}/{x}/{y}?${encodeURIComponent(tpl)}`,
    prot: async (p, ac) => { const m = /^vt:\/\/(\w+)\/(\d+)\/(\d+)\/(\d+)\?(.+)$/.exec(p.url); return {data: await agafa(m[1], m[2], m[3], m[4], decodeURIComponent(m[5]), ac && ac.signal)}; },
    async neteja(max) { try { const c = await obre(), K = await c.keys(); if (K.length > max) for (const k of K.slice(0, K.length - Math.round(max * .85))) await c.delete(k); return K.length; } catch (e) { return 0; } }};
  if (self.addProtocol && !self.document) self.addProtocol('vt', self.VT.prot);
})();
