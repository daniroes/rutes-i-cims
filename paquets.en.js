/* Rutes i cims — paquets de mapa (una serralada sencera en un sol fitxer, per fer-la servir sense connexió).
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
// el que hi havia l'última vegada, sense obrir cap fitxer: així el mapa surt de seguida. Els fitxers s'obren quan se'n demana un tros, i tot es repassa després
PK.clau = () => PK.L.map(p => p.fitxer + p.bytes + p.data).join('|');
PK.rapid = () => {
  let R = null; try { R = JSON.parse(self.localStorage.getItem('ric-pk')); } catch (e) {} if (!R || !R.length) return false;
  PK.L = R.map(c => {
    let F = null; const f = () => F || (F = PK.dir().then(d => d.getFileHandle(c.fitxer)).then(h => h.getFile()).catch(e => { F = null; throw e; }));
    const p = {id: c.id, nom: c.nom, data: c.data, bb: c.bb, pol: c.pol, bytes: c.bytes, fitxer: c.fitxer, T: {}}; let o = c.base;
    for (const q of c.parts) { p.T[q.k] = new pmtiles.PMTiles(new PkTros(f, o, q.len, c.fitxer + q.k)); o += q.len; } return p;
  }); return true;
};
PK.obre = async (neteja) => {
  const L = [], mig = {}, R = []; let be = true;
  try {
    const d = await PK.dir();
    for await (const [nom, h] of d.entries()) {
      if (h.kind !== 'file') continue;
      let c = null; const f = await h.getFile(); try { c = await PK.cap(f); } catch (e) {}
      if (!c && nom.endsWith('.part')) { mig[nom] = f.size; continue; }   // una baixada a mitges: es pot continuar
      if (!c) { if (neteja) await d.removeEntry(nom).catch(() => {}); continue; }   // una còpia que es va quedar a mitges
      const p = {id: c.id, nom: c.nom, data: c.data, bb: c.bb, pol: c.pol, bytes: c.bytes, fitxer: nom, T: {}}; let o = c.base;
      for (const q of c.parts) { p.T[q.k] = new pmtiles.PMTiles(new PkTros(f, o, q.len, nom + q.k + f.lastModified)); o += q.len; }
      L.push(p); R.push({...p, T: undefined, base: c.base, parts: c.parts.map(q => ({k: q.k, len: q.len}))});
    }
  } catch (e) { be = false; }
  const mida = (a, b) => a.bytes - b.bytes, abans = PK.clau(), vell = PK.L; PK.L = L.sort(mida); PK.mig = mig; if (PK.clau() === abans) PK.L = vell;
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
    if (!p.T[k]) continue; const r = await p.T[k].getZxy(z, x, y).catch(() => null); if (r) return r.data;
  }
  return null;
};
// còpia d'un fitxer a dins de l'app (només des d'un fil de fons). La marca del començament es posa al final: si es talla, no compta
PK.importa = async (f, avis) => {
  const c = await PK.cap(f); if (!c) throw new Error('this file isn\'t a map pack, or wasn\'t fully downloaded');
  const est = await navigator.storage.estimate().catch(() => null); if (est && est.quota - est.usage < c.bytes * 1.05) throw new Error('there isn\'t enough space on the phone');
  const d = await PK.dir(), nom = c.id.replace(/[^\w-]/g, '') + '-' + Date.now().toString(36) + '.ricmapa', h = await (await d.getFileHandle(nom, {create: true})).createSyncAccessHandle();
  try {
    const S = 8 << 20;
    for (let o = 0; o < c.bytes; o += S) { const b = new Uint8Array(await f.slice(o, Math.min(o + S, c.bytes)).arrayBuffer()); if (!o) b.fill(0, 0, 6); if (h.write(b, {at: o}) !== b.length) throw new Error('there isn\'t enough space on the phone'); avis && avis(Math.min(o + S, c.bytes), c.bytes); }
    h.flush(); h.write(new TextEncoder().encode(PK.MAGIC), {at: 0}); h.flush(); h.close();
  } catch (e) { try { h.close(); } catch (x) {} await d.removeEntry(nom).catch(() => {}); throw e; }
  for await (const [n, g] of d.entries()) if (n !== nom) { const x = await PK.cap(await g.getFile()).catch(() => null); if (x && x.id === c.id) await d.removeEntry(n).catch(() => {}); }   // la versió antiga del mateix paquet
  return {id: c.id, nom: c.nom, bytes: c.bytes};
};
// baixada des d'Internet, a trossos i en ordre: la mida del fitxer diu per on anava. La marca del començament es posa al final
let DL = null;
PK.nomPart = (id, bytes) => id.replace(/[^\w-]/g, '') + '-' + bytes + '.part';
PK.comenca = async (id, bytes) => {
  if (DL) { DL.h.close(); DL = null; }
  const d = await PK.dir(), nom = PK.nomPart(id, bytes); for await (const [n, g] of d.entries()) if (n !== nom && n.startsWith(id + '-') && n.endsWith('.part') && !await PK.cap(await g.getFile()).catch(() => null)) await d.removeEntry(n).catch(() => {});   // restes a mitges d'una altra versió; el que ja és sencer es queda fins que hi hagi el nou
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
  if (!c || c.id !== id || c.bytes !== bytes) { await d.removeEntry(nom).catch(() => {}); throw new Error('the file arrived damaged; try again'); }
  for await (const [n, g] of d.entries()) if (n !== nom) { const x = await PK.cap(await g.getFile()).catch(() => null); if (x && x.id === id) await d.removeEntry(n).catch(() => {}); }
  return {id, nom: c.nom, bytes};
};
PK.esborra = async id => { const p = PK.L.find(q => q.id === id); if (p) await (await PK.dir()).removeEntry(p.fitxer); };
if (self.addProtocol && !self.document && !PK.carrega) {   // als fils de MapLibre
  PK.carrega = PK.obre(); let vist = Date.now();
  self.addProtocol('pk', async p => {
    const [, k, z, x, y] = /pk:\/\/(\w+)\/(\d+)\/(\d+)\/(\d+)/.exec(p.url); let d = await PK.tros(k, +z, +x, +y);
    if (!d && Date.now() - vist > 3000) { vist = Date.now(); PK.carrega = PK.obre(); d = await PK.tros(k, +z, +x, +y); }   // potser hi ha un paquet nou o n'han tret un
    if (!d) { if (k === 'h') throw new Error('no relief'); return {data: new ArrayBuffer(0)}; } return {data: d};
  });
}
