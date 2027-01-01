/* Fita Superior — paquets de mapa (una serralada sencera en un sol fitxer, per fer-la servir sense connexió).
   Cada paquet és: «RICM1\n» + llargada del text (4 bytes) + un text JSON {id, nom, data, bb, pol, parts} + els mapes en format PMTiles,
   un darrere l'altre: «o» = mapa i camins vectorials (OpenStreetMap, amb la dificultat), «h» = relleu (Mapterhorn).
   Es desen a l'espai privat de l'app i se'n llegeixen només els bocins que calen: no es carreguen mai sencers a la memòria.
   El fan servir la pàgina i el fil del terreny. */
'use strict';
const PK = {L: [], mig: {}, carrega: null, MAGIC: 'RICM1\n'};
PK.dir = async () => (await navigator.storage.getDirectory()).getDirectoryHandle('paquets', {create: true});
class PkTros {   // un tros d'un fitxer gran, tal com el vol la llibreria PMTiles
  constructor(f, off, len, k) { this.f = f; this.off = off; this.len = len; this.k = k; }
  getKey() { return this.k; }
  async getBytes(o, n) { const f = typeof this.f === 'function' ? await this.f() : this.f; return {data: await f.slice(this.off + o, Math.min(this.off + o + n, this.off + this.len)).arrayBuffer()}; }
}
PK.cap = async f => {
  const a = await f.slice(0, 10).arrayBuffer(); if (a.byteLength < 10 || new TextDecoder().decode(a.slice(0, 6)) !== PK.MAGIC) return null;
  const n = new DataView(a).getUint32(6, true); if (n > 1e6) return null;
  const j = JSON.parse(await f.slice(10, 10 + n).text()), tot = 10 + n + j.parts.reduce((s, p) => s + p.len, 0);
  return f.size >= tot ? {...j, base: 10 + n, bytes: tot} : null;
};
/* Un paquet pot tenir el mapa en un fitxer a part (sol: 'o'), més nou que el de dins: cada mes només se'n canvia aquest.
   I un altre amb el relleu nou (sol: 'h'): només hi ha els trossos que han canviat des del relleu de dins (hb: quin és), i passen al davant. */
PK.quin = c => c.sol ? c.id + '.' + c.sol : c.id; PK.pre = id => id.replace(/[^\w-]/g, '') + '-';
// el que hi havia l'última vegada, sense obrir cap fitxer: així el mapa surt de seguida. Els fitxers s'obren quan se'n demana un tros, i tot es repassa després
PK.clau = () => PK.L.map(p => p.fitxer + p.bytes + p.data + (p.o ? p.o.fitxer : '') + (p.h ? p.h.fitxer : '')).join('|');
// els trossos d'un paquet: cada part, del seu fitxer
PK.munta = (c, f, fo, fh) => {
  const p = {id: c.id, nom: c.nom, data: c.o ? c.o.data : c.data, v: c.o ? c.o.v : c.v || 0, bb: c.bb, pol: c.pol, bytes: c.bytes + (c.o ? c.o.bytes : 0) + (c.h ? c.h.bytes : 0), hb: c.hb || 1, h: c.h, orig: c.orig || c.bytes, fitxer: c.fitxer, o: c.o, T: {}}; let o = c.base;
  for (const q of c.parts) { p.T[q.k] = new pmtiles.PMTiles(new PkTros(f, o, q.len, c.fitxer + q.k)); o += q.len; } if (c.o) p.T.o = new pmtiles.PMTiles(new PkTros(fo, c.o.base, c.o.len, c.o.fitxer + 'o')); if (c.h) p.T.H = new pmtiles.PMTiles(new PkTros(fh, c.h.base, c.h.len, c.h.fitxer + 'h')); return p;
};
PK.mandra = nom => { let F = null; return () => F || (F = PK.dir().then(d => d.getFileHandle(nom)).then(h => h.getFile()).catch(e => { F = null; throw e; })); };
PK.rapid = () => {
  let R = null; try { R = JSON.parse(self.localStorage.getItem('ric-pk')); } catch (e) {} if (!R || !R.length) return false;
  PK.L = R.map(c => PK.munta(c, PK.mandra(c.fitxer), c.o && PK.mandra(c.o.fitxer), c.h && PK.mandra(c.h.fitxer))); return true;
};
PK.obre = async (neteja) => {
  const mig = {}, B = new Map(), O = new Map(), H = new Map(), R = [], fora = []; let L = [], be = true;
  try {
    const d = await PK.dir();
    for await (const [nom, h] of d.entries()) {
      if (h.kind !== 'file') continue;
      let c = null; const f = await h.getFile(); try { c = await PK.cap(f); } catch (e) {}
      if (!c && nom.endsWith('.part')) { mig[nom] = f.size; continue; }   // una baixada a mitges: es pot continuar
      if (!c) { fora.push(nom); continue; }   // una còpia que es va quedar a mitges
      const q = {id: c.id, nom: c.nom, data: c.data, v: c.v || 0, bb: c.bb, pol: c.pol, hb: c.hb || 1, bytes: c.bytes, orig: c.orig, fitxer: nom, base: c.base, parts: c.parts.map(q => ({k: q.k, len: q.len})), f}, M = c.sol === 'h' ? H : c.sol ? O : B, a = M.get(c.id);
      // si n'hi ha dos d'iguals (es va tallar just al final), es queda el més nou o el que ja és aprimat
      if (!a || (c.sol ? q.v > a.v : !!q.orig && !a.orig)) { if (a) fora.push(a.fitxer); M.set(c.id, q); } else fora.push(nom);
    }
    for (const [id, o] of O) { const c = B.get(id); if (!c || o.v <= c.v) fora.push(o.fitxer); else c.o = {fitxer: o.fitxer, base: o.base, len: o.parts[0].len, bytes: o.bytes, v: o.v, data: o.data, f: o.f}; }
    for (const [id, h] of H) { const c = B.get(id); if (!c || h.hb !== c.hb) fora.push(h.fitxer); else c.h = {fitxer: h.fitxer, base: h.base, len: h.parts[0].len, bytes: h.bytes, v: h.v, f: h.f}; }
    for (const [id, c] of B) { L.push(PK.munta(c, c.f, c.o && c.o.f, c.h && c.h.f)); R.push({...c, f: undefined, o: c.o && {...c.o, f: undefined}, h: c.h && {...c.h, f: undefined}}); }
    if (neteja) for (const n of fora) await d.removeEntry(n).catch(() => {});
  } catch (e) { be = false; }
  const mida = (a, b) => a.bytes - b.bytes, abans = PK.clau(), vell = PK.L; PKM.clear(); PK.L = L.sort(mida); PK.mig = mig; if (PK.clau() === abans) PK.L = vell;
  if (be) try { self.localStorage && self.localStorage.setItem('ric-pk', JSON.stringify(R.sort(mida))); } catch (e) {}
  return PK.L;
};
PK.dins = (p, la, lo) => {
  const [w, s, e, n] = p.bb; if (lo < w || lo > e || la < s || la > n) return false; if (!p.pol) return true;
  let d = false; const P = p.pol; for (let i = 0, j = P.length - 1; i < P.length; j = i++) if ((P[i][1] > la) !== (P[j][1] > la) && lo < (P[j][0] - P[i][0]) * (la - P[i][1]) / (P[j][1] - P[i][1]) + P[i][0]) d = !d;
  return d;
};
PK.te = (la, lo) => PK.L.find(p => PK.dins(p, la, lo)) || null;
// un tros del mapa. A la vora d'un paquet pot ser a mig omplir: es mira abans el paquet que el té sencer
const PKM = new Map();
PK.tros = async (k, z, x, y) => {
  const c = k + z + '/' + x + '/' + y; let q = PKM.get(c); if (!q) { q = PK.tros_(k, z, x, y); PKM.set(c, q); setTimeout(() => PKM.delete(c), 1500); }
  const d = await q; return d && d.slice(0);
};
PK.tros_ = async (k, z, x, y) => {
  await PK.carrega; if (!PK.L.length) return null;
  const N = 2 ** z, lo = X => X / N * 360 - 180, la = Y => Math.atan(Math.sinh(Math.PI * (1 - 2 * Y / N))) * 180 / Math.PI;
  const C = [[la(y), lo(x)], [la(y), lo(x + 1)], [la(y + 1), lo(x)], [la(y + 1), lo(x + 1)]], n = p => C.filter(c => PK.dins(p, ...c)).length;
  for (const p of PK.L.map(p => [n(p), p]).sort((a, b) => b[0] - a[0]).map(q => q[1])) {
    if (k === 'h' && p.T.H) { const r = await p.T.H.getZxy(z, x, y).catch(() => { PK.mal = true; return null; }); if (r) return r.data; }
    if (!p.T[k]) continue; const r = await p.T[k].getZxy(z, x, y).catch(() => { PK.mal = true; return null; }); if (r) return r.data;
  }
  return null;
};
// còpia d'un fitxer a dins de l'app (només des d'un fil de fons). La marca del començament es posa al final: si es talla, no compta
PK.importa = async (f, avis) => {
  const c = await PK.cap(f); if (!c) throw new Error('this file isn\'t a map pack, or wasn\'t fully downloaded');
  const est = await navigator.storage.estimate().catch(() => null); if (est && est.quota - est.usage < c.bytes * 1.05) throw new Error('there isn\'t enough space on the phone');
  const d = await PK.dir(), nom = PK.pre(PK.quin(c)) + Date.now().toString(36) + '.ricmapa', h = await (await d.getFileHandle(nom, {create: true})).createSyncAccessHandle();
  try {
    const S = 8 << 20;
    for (let o = 0; o < c.bytes; o += S) { const b = new Uint8Array(await f.slice(o, Math.min(o + S, c.bytes)).arrayBuffer()); if (!o) b.fill(0, 0, 6); if (h.write(b, {at: o}) !== b.length) throw new Error('there isn\'t enough space on the phone'); avis && avis(Math.min(o + S, c.bytes), c.bytes); }
    h.flush(); h.write(new TextEncoder().encode(PK.MAGIC), {at: 0}); h.flush(); h.close();
  } catch (e) { try { h.close(); } catch (x) {} await d.removeEntry(nom).catch(() => {}); throw e; }
  for await (const [n, g] of d.entries()) if (n !== nom) { const x = await PK.cap(await g.getFile()).catch(() => null); if (x && PK.quin(x) === PK.quin(c)) await d.removeEntry(n).catch(() => {}); }   // la versió antiga del mateix paquet
  return {id: c.id, nom: c.nom, bytes: c.bytes};
};
// baixada des d'Internet, a trossos i en ordre: la mida del fitxer diu per on anava. La marca del començament es posa al final
let DL = null;
PK.nomPart = (id, bytes) => PK.pre(id) + bytes + '.part';
PK.comenca = async (id, bytes) => {
  if (DL) { DL.h.close(); DL = null; }
  const d = await PK.dir(), nom = PK.nomPart(id, bytes); for await (const [n, g] of d.entries()) if (n !== nom && n.startsWith(PK.pre(id)) && n.endsWith('.part') && !await PK.cap(await g.getFile()).catch(() => null)) await d.removeEntry(n).catch(() => {});   // restes a mitges d'una altra versió; el que ja és sencer es queda fins que hi hagi el nou
  const h = await (await d.getFileHandle(nom, {create: true})).createSyncAccessHandle(); let fet = h.getSize(); if (fet > bytes) { h.truncate(0); fet = 0; }
  const est = await navigator.storage.estimate().catch(() => null); if (est && est.quota - est.usage < (bytes - fet) * 1.05) { if (est.quota < 1.1e9 && bytes > 1e9) { h.close(); throw new Error('a map this big needs iOS 17 or newer'); } h.close(); if (!fet) await d.removeEntry(nom).catch(() => {}); throw new Error('there isn\'t enough space on the phone'); }
  DL = {h, id, nom, bytes, fet}; return fet;
};
PK.escriu = (off, buf) => {
  if (!DL || off !== DL.fet) throw new Error('the download got out of order'); const b = new Uint8Array(buf);
  if (!off) { if (new TextDecoder().decode(b.slice(0, 6)) !== PK.MAGIC) throw new Error('the internet file isn\'t a map pack'); b.fill(0, 0, 6); }
  if (DL.h.write(b, {at: off}) !== b.length) throw new Error('there isn\'t enough space on the phone'); DL.fet += b.length; return DL.fet;
};
PK.atura = () => { if (DL) { DL.h.flush(); DL.h.close(); DL = null; } return true; };
PK.acaba = async () => {
  const {h, id, nom, bytes, fet} = DL; if (fet !== bytes) throw new Error('a part of the file is missing'); h.flush(); h.write(new TextEncoder().encode(PK.MAGIC), {at: 0}); h.flush(); h.close(); DL = null;
  const d = await PK.dir(), c = await PK.cap(await (await d.getFileHandle(nom)).getFile()).catch(() => null);
  if (!c || PK.quin(c) !== id || c.bytes !== bytes) { await d.removeEntry(nom).catch(() => {}); throw new Error('the file arrived damaged; try again'); }
  for await (const [n, g] of d.entries()) if (n !== nom) { const x = await PK.cap(await g.getFile()).catch(() => null); if (x && PK.quin(x) === id) await d.removeEntry(n).catch(() => {}); }
  return {id, nom: c.nom, bytes};
};
PK.esborra = async id => { const p = PK.L.find(q => q.id === id), d = await PK.dir(); if (p) { for (const q of [p.o, p.h]) if (q) await d.removeEntry(q.fitxer).catch(() => {}); await d.removeEntry(p.fitxer); } };
/* amb el mapa nou a part, el de dins del paquet ja no fa cap servei: es torna a escriure només amb el relleu. Si no hi ha prou espai, es queda com està */
PK.aprima = async id => {
  await PK.obre(); const d = await PK.dir(), p = PK.L.find(q => q.id === id); if (!p || !p.o) return false; const f = await (await d.getFileHandle(p.fitxer)).getFile(), c = await PK.cap(f); if (!c || !c.parts.some(q => q.k === 'o')) return false;
  let o = c.base; const P = []; for (const q of c.parts) { if (q.k !== 'o') P.push([o, q]); o += q.len; } if (!P.length) return false; const {base, bytes, ...j} = c, t = new TextEncoder().encode(JSON.stringify({...j, orig: c.orig || c.bytes, parts: P.map(q => q[1])})), tot = 10 + t.length + P.reduce((a, q) => a + q[1].len, 0);
  const est = await navigator.storage.estimate().catch(() => null); if (est && est.quota - est.usage < tot * 1.05) return false; const nom = PK.pre(id) + 'r' + Date.now().toString(36) + '.ricmapa', h = await (await d.getFileHandle(nom, {create: true})).createSyncAccessHandle();
  try {
    const cap = new Uint8Array(10 + t.length); new DataView(cap.buffer).setUint32(6, t.length, true); cap.set(t, 10); let w = 0; const esc = b => { if (h.write(b, {at: w}) !== b.length) throw new Error('there isn\'t enough space on the phone'); w += b.length; }; esc(cap);
    for (const [a, q] of P) for (let i = 0; i < q.len; i += 8 << 20) esc(new Uint8Array(await f.slice(a + i, a + Math.min(i + (8 << 20), q.len)).arrayBuffer())); h.flush(); h.write(new TextEncoder().encode(PK.MAGIC), {at: 0}); h.flush(); h.close();
  } catch (e) { try { h.close(); } catch (x) {} await d.removeEntry(nom).catch(() => {}); return false; }
  const n = await PK.cap(await (await d.getFileHandle(nom)).getFile()).catch(() => null); if (!n || n.bytes !== tot) { await d.removeEntry(nom).catch(() => {}); return false; } await d.removeEntry(p.fitxer).catch(() => {}); return true;
};
if (self.addProtocol && !self.document && !PK.carrega) {   // als fils de MapLibre
  PK.carrega = PK.obre(); let vist = Date.now(), ob = null, gen = 0;
  self.addProtocol('pk', async p => {
    const [, k, z, x, y] = /pk:\/\/(\w+)\/(\d+)\/(\d+)\/(\d+)/.exec(p.url), g = gen; let d = await PK.tros(k, +z, +x, +y);
    if (!d && (PK.mal || ob || gen !== g || Date.now() - vist > 3000)) { if (!ob && gen === g) { vist = Date.now(); PK.mal = false; ob = PK.carrega = PK.obre(); ob.finally(() => { gen++; ob = null; }); } if (ob) await ob; d = await PK.tros_(k, +z, +x, +y); }   // potser hi ha un paquet nou o n'han tret un
    if (!d) { if (k === 'h') throw new Error('no relief'); return {data: new ArrayBuffer(0)}; } return {data: d};
  });
}
