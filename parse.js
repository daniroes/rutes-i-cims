/* Lectura de fitxers d'activitat (GPX, TCX, FIT, .gz i el zip d'exportació de Strava),
   simplificació del traç i codificació compacta. Tot passa dins del mòbil. */
(function () {
'use strict';

/* ---------- utilitats ---------- */
const R = 6371000, rad = Math.PI / 180;
function hav(a, b) {
  const dLa = (b[0] - a[0]) * rad, dLo = (b[1] - a[1]) * rad;
  const h = Math.sin(dLa / 2) ** 2 + Math.cos(a[0] * rad) * Math.cos(b[0] * rad) * Math.sin(dLo / 2) ** 2;
  return 2 * R * Math.asin(Math.min(1, Math.sqrt(h)));
}

function stats(pts) {
  let dist = 0, gain = 0, maxEle = null, ref = null, hasEle = false;
  for (let i = 0; i < pts.length; i++) {
    if (i) dist += hav(pts[i - 1], pts[i]);
    const e = pts[i][2];
    if (e == null) continue;
    hasEle = true;
    if (maxEle == null || e > maxEle) maxEle = e;
    if (ref == null) ref = e;
    else if (e - ref > 3) { gain += e - ref; ref = e; }
    else if (ref - e > 3) ref = e;
  }
  return {dist, gain, maxEle, hasEle};
}

/* Douglas-Peucker en metres */
function simplify(pts, tol) {
  const n = pts.length;
  if (n < 3) return pts;
  const kx = 111320 * Math.cos(pts[0][0] * rad), ky = 110540;
  const xs = new Float64Array(n), ys = new Float64Array(n);
  for (let i = 0; i < n; i++) { xs[i] = pts[i][1] * kx; ys[i] = pts[i][0] * ky; }
  const keep = new Uint8Array(n); keep[0] = keep[n - 1] = 1;
  const st = [0, n - 1], t2 = tol * tol;
  while (st.length) {
    const b = st.pop(), a = st.pop();
    const ax = xs[a], ay = ys[a], dx = xs[b] - ax, dy = ys[b] - ay, L = dx * dx + dy * dy || 1e-9;
    let md = 0, mi = -1;
    for (let i = a + 1; i < b; i++) {
      let t = ((xs[i] - ax) * dx + (ys[i] - ay) * dy) / L; t = t < 0 ? 0 : t > 1 ? 1 : t;
      const ex = ax + t * dx - xs[i], ey = ay + t * dy - ys[i], d = ex * ex + ey * ey;
      if (d > md) { md = d; mi = i; }
    }
    if (md > t2) { keep[mi] = 1; st.push(a, mi, mi, b); }
  }
  const out = [];
  for (let i = 0; i < n; i++) if (keep[i]) out.push(pts[i]);
  return out;
}

/* polyline de Google amb una tercera dimensió (altitud) */
function encode(pts) {
  let out = '', p0 = 0, p1 = 0, p2 = 0;
  const put = d => { d = d < 0 ? ~(d << 1) : d << 1; while (d >= 0x20) { out += String.fromCharCode((0x20 | (d & 0x1f)) + 63); d >>= 5; } out += String.fromCharCode(d + 63); };
  for (const p of pts) {
    const a = Math.round(p[0] * 1e5), b = Math.round(p[1] * 1e5), c = Math.round(p[2] || 0);
    put(a - p0); put(b - p1); put(c - p2); p0 = a; p1 = b; p2 = c;
  }
  return out;
}
function decode3(s) {
  const pts = []; let i = 0; const v = [0, 0, 0];
  while (i < s.length) {
    for (let k = 0; k < 3; k++) {
      let r = 0, sh = 0, b;
      do { b = s.charCodeAt(i++) - 63; r |= (b & 31) << sh; sh += 5; } while (b >= 32);
      v[k] += r & 1 ? ~(r >> 1) : r >> 1;
    }
    pts.push([v[0] / 1e5, v[1] / 1e5, v[2]]);
  }
  return pts;
}
function decode2(s) {
  const pts = []; let i = 0, lat = 0, lon = 0;
  while (i < s.length) {
    for (let k = 0; k < 2; k++) {
      let r = 0, sh = 0, b;
      do { b = s.charCodeAt(i++) - 63; r |= (b & 31) << sh; sh += 5; } while (b >= 32 && i < s.length);
      const v = (r & 1) ? ~(r >> 1) : (r >> 1);
      if (k === 0) lat += v; else lon += v;
    }
    pts.push([lat / 1e5, lon / 1e5, null]);
  }
  return pts;
}

const RIDE = /cycl|bik|ride|ciclis|bici|v[ée]lo|gravel|mtb|btt|biking/i;
const FOOT = /hik|walk|run|trek|senderis|camin|correr|cursa|excursi|alpin|mountaineer|ski|esqu|marxa|carrera|randonn|snowshoe|raquet|climb|escal|ferrata/i;
// esquí de muntanya va a part; l'esquí de pistes es guarda però no compta per als cims
const SKIMO = /backcountry|ski ?tour|skimo|splitboard|telemark|randonn[ée]e? ?(?:à|a)? ?ski|esqu[ií] de (?:muntanya|monta[ñn]a|trav[eé]s[ií]a|trave?ssa)|ski de rando|ski alpinis|esqu[ií] alpinism/i;
const SWIM = /swim|nata(?:ci[óo]|ción)|nedar|nage|piscina|aguas abiertas|open ?water/i;
const PISTES = /alpine[ _]?ski|ski alpin|esqu[ií] alpin|esqu[ií] de pist|snowboard|downhill ski|resort/i;
/* Molts rellotges no tenen «esquí de muntanya» i es grava com a esquí de fons. En 20 sortides reals gravades així la pujada anava
   de 32 a 179 m per km; en una pista de fons és molt menys. A partir de 28 m per km es compta com a esquí de muntanya. */
const FONS = /nordic ?ski|cross.?country.?ski|xc ?ski|esqu[ií] de fons|esqu[ií] n[oò]rdi/i;
function modeOf(kind, dist, secs, gain) {
  kind = String(kind || '').trim();
  if (SWIM.test(kind)) return 'nedar';
  if (FONS.test(kind) && gain > 150 && dist > 0 && gain / dist >= .028) return 'esqui';
  if (SKIMO.test(kind)) return 'esqui';
  if (PISTES.test(kind)) return 'pistes';
  if (kind === '1' || kind === '17') return 'bici';
  if (['4', '9', '10', '11'].includes(kind)) return 'peu';
  if (RIDE.test(kind)) return 'bici';
  if (FOOT.test(kind)) return 'peu';
  if (secs > 0 && dist > 0) return dist / secs * 3.6 > 11 ? 'bici' : 'peu';
  return 'bici';
}

/* Els segons de cada punt des del primer: diferències, en base 64 */
function encT(T) { let s = '', u = T[0]; for (const t of T) { let v = Math.max(0, Math.round((t ?? u) - u)); u += v; while (v >= 32) { s += String.fromCharCode((32 | (v & 31)) + 63); v >>= 5; } s += String.fromCharCode(v + 63); } return s; }
function decT(s) { const O = []; let t = 0; for (let i = 0; i < s.length;) { let r = 0, h = 0, b; do { b = s.charCodeAt(i++) - 63; r |= (b & 31) << h; h += 5; } while (b >= 32); O.push(t += r); } return O; }
/* Converteix punts [lat, lon, ele, segons] en el document que es desa */
function toDoc(id, name, time, mode, pts, src, extra) {
  const s = stats(pts);
  let tol = 4, simp = simplify(pts, tol);
  while (simp.length > 15000) { tol *= 1.6; simp = simplify(pts, tol); }
  return Object.assign({
    id, name: name || 'Ruta', time: time || '', date: (time || '').slice(0, 10), mode, src, lowres: false,
    dist: Math.round(s.dist), gain: Math.round(s.gain), maxEle: s.maxEle == null ? null : Math.round(s.maxEle),
    ele: s.hasEle, n: simp.length, poly: encode(simp), ...(mode === 'bici' && simp[0][3] != null ? {tt: encT(simp.map(p => p[3]))} : {}),
  }, extra || {});
}

/* ---------- formats ---------- */
/* Lectors de GPX i TCX amb expressions regulars: funcionen dins d'un fil de fons i són ràpids */
const NS = '(?:[A-Za-z0-9_]+:)?';
const reTag = name => new RegExp('<' + NS + name + '\\b[^>]*>([\\s\\S]*?)</' + NS + name + '>', 'i');
const first = (re, s) => { const m = re.exec(s); return m ? m[1].trim() : null; };
const unxml = s => s == null ? s : s.replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&apos;/g, "'").replace(/&amp;/g, '&');
const attr = (a, n) => { const m = new RegExp('\\b' + n + '\\s*=\\s*["\']([^"\']+)', 'i').exec(a); return m ? parseFloat(m[1]) : NaN; };
const RE_ELE = reTag('ele'), RE_TIME = reTag('time'), RE_NAME = reTag('name'), RE_TYPE = reTag('type');

// temps en moviment: es van sumant els trams on no estàs aturat
const mouT = () => { let mov = 0, tp = 0, pp = null; return {punt(t, la, lo) { if (pp && t > tp) { const dt = t - tp; if (hav(pp, [la, lo]) / dt > .15) mov += dt <= 180 ? dt : 45; } tp = t; pp = [la, lo]; }, get mov() { return mov; }}; };
function parseGPX(text, fname) {
  const pts = []; let t0 = null, t1 = null, m, mov = 0, tp = 0, pp = null;
  let re = new RegExp('<' + NS + 'trkpt\\b([^>]*?)(?:/>|>([\\s\\S]*?)</' + NS + 'trkpt>)', 'gi');
  if (!/<(?:[A-Za-z0-9_]+:)?trkpt\b/i.test(text)) re = new RegExp('<' + NS + 'rtept\\b([^>]*?)(?:/>|>([\\s\\S]*?)</' + NS + 'rtept>)', 'gi');
  while ((m = re.exec(text))) {
    const lat = attr(m[1], 'lat'), lon = attr(m[1], 'lon');
    if (!isFinite(lat) || !isFinite(lon)) continue;
    const body = m[2] || '', e = first(RE_ELE, body), tm = first(RE_TIME, body);
    if (tm) { t0 = t0 || tm; t1 = tm; const t = Date.parse(tm) / 1000; if (pp && t > tp) { const dt = t - tp, v = hav(pp, [lat, lon]) / dt; if (v > .15) mov += dt <= 180 ? dt : 45; } tp = t; pp = [lat, lon]; }
    const ev = e == null ? NaN : parseFloat(e);
    pts.push([lat, lon, isFinite(ev) ? ev : null, tm ? Date.parse(tm) / 1000 : null]);
  }
  const trk = first(new RegExp('<' + NS + '(?:trk|rte)\\b[^>]*>([\\s\\S]*?)<' + NS + '(?:trkseg|rtept)\\b', 'i'), text) || '';
  const name = unxml(first(RE_NAME, trk) || first(RE_NAME, text.slice(0, 4000))) || fname.replace(/\.[^.]+$/, '');
  const kind = unxml(first(RE_TYPE, trk));
  return {name, kind, time: t0 || first(RE_TIME, text.slice(0, 4000)), secs: t0 && t1 ? (Date.parse(t1) - Date.parse(t0)) / 1000 : 0, mov, pts, app: /creator="Fita Superior"/.test(text.slice(0, 400))};
}

function parseTCX(text, fname) {
  const pts = [], mt = mouT(); let t0 = null, t1 = null, m;
  const re = new RegExp('<' + NS + 'Trackpoint\\b[^>]*>([\\s\\S]*?)</' + NS + 'Trackpoint>', 'gi');
  const rLa = reTag('LatitudeDegrees'), rLo = reTag('LongitudeDegrees'), rAl = reTag('AltitudeMeters'), rT = reTag('Time');
  while ((m = re.exec(text))) {
    const b = m[1], la = first(rLa, b), lo = first(rLo, b);
    if (la == null || lo == null) continue;
    const al = first(rAl, b), tm = first(rT, b);
    if (tm) { t0 = t0 || tm; t1 = tm; mt.punt(Date.parse(tm) / 1000, +la, +lo); }
    pts.push([+la, +lo, al == null ? null : +al, tm ? Date.parse(tm) / 1000 : null]);
  }
  const sport = (/<(?:[A-Za-z0-9_]+:)?Activity\b[^>]*Sport\s*=\s*["']([^"']+)/i.exec(text) || [])[1];
  const notes = unxml(first(reTag('Notes'), text));
  return {name: notes || fname.replace(/\.[^.]+$/, ''), kind: sport, time: t0, secs: t0 && t1 ? (Date.parse(t1) - Date.parse(t0)) / 1000 : 0, mov: mt.mov, pts};
}

/* FIT (Garmin, Wahoo, Coros…): només es llegeixen posicions, altitud, hora i esport */
function parseFIT(u8, fname) {
  const dv = new DataView(u8.buffer, u8.byteOffset, u8.byteLength);
  const hs = u8[0];
  if (u8.length < 14 || String.fromCharCode(u8[8], u8[9], u8[10], u8[11]) !== '.FIT') throw new Error('FIT no vàlid');
  const end = Math.min(hs + dv.getUint32(4, true), u8.length);
  const defs = {}, pts = [], mt = mouT();
  let p = hs, lastTs = 0, subSport = null, sport = null, start = null, firstTs = null;
  const val = (q, size, bt, le) => {
    switch (bt & 0x1f) {
      case 0: case 2: case 10: case 13: { const v = u8[q]; return v === 0xff ? null : v; }
      case 1: { const v = dv.getInt8(q); return v === 0x7f ? null : v; }
      case 3: if (size < 2) return null; { const v = dv.getInt16(q, le); return v === 0x7fff ? null : v; }
      case 4: case 11: if (size < 2) return null; { const v = dv.getUint16(q, le); return v === 0xffff || ((bt & 0x1f) === 11 && v === 0) ? null : v; }
      case 5: if (size < 4) return null; { const v = dv.getInt32(q, le); return v === 0x7fffffff ? null : v; }
      case 6: case 12: if (size < 4) return null; { const v = dv.getUint32(q, le); return v === 0xffffffff || ((bt & 0x1f) === 12 && v === 0) ? null : v; }
      default: return null;
    }
  };
  let ftype = null, nmsg = 0;
  // de cada missatge només es llegeixen els camps que fan falta (abans es llegien tots i es creava un objecte per missatge)
  const get = (d, q, num) => { const f = d.at[num]; return f ? val(q + f[0], f[1], f[2], d.le) : undefined; };
  const readData = (d, q, cts) => {
    if (q + d.size > end) return end;
    const ts253 = get(d, q, 253);
    if (d.g === 20) {
      let ts = ts253; if (ts != null) lastTs = ts; else ts = cts;
      const la = get(d, q, 0), lo = get(d, q, 1);
      if (la != null && lo != null) {
        const e78 = get(d, q, 78), e2 = e78 != null ? null : get(d, q, 2), alt = e78 != null ? e78 / 5 - 500 : e2 != null ? e2 / 5 - 500 : null;
        pts.push([la * 180 / 2147483648, lo * 180 / 2147483648, alt, ts ?? null]);
        if (ts != null) { if (firstTs == null) firstTs = ts; mt.punt(ts, la * 180 / 2147483648, lo * 180 / 2147483648); }
      }
    } else {
      if (ts253 != null) lastTs = ts253;
      if (d.g === 18) { const a = get(d, q, 5), b = get(d, q, 6), c = get(d, q, 2); if (a != null) sport = a; if (b != null) subSport = b; if (c != null) start = c; }
      else if (d.g === 12) { const a = get(d, q, 0); if (a != null && sport == null) sport = a; }
      else if (d.g === 0 && !nmsg) { const a = get(d, q, 0); if (a != null) ftype = a; }
    }
    nmsg++;
    return q + d.size + d.dev;
  };
  while (p < end) {
    // el primer missatge diu què és el fitxer: 4 activitat, 6 recorregut; la resta (son, passos, pes…) no té ruta
    if (ftype != null && ftype !== 4 && ftype !== 6) return {name: fname.replace(/\.[^.]+$/, ''), kind: '', time: null, secs: 0, pts: []};
    const h = u8[p++];
    if (h & 0x80) {
      const d = defs[(h >> 5) & 3]; if (!d) break;
      const off = h & 31; let ts = (lastTs & ~31) + off; if (off < (lastTs & 31)) ts += 32; lastTs = ts;
      p = readData(d, p, ts);
    } else if (h & 0x40) {
      const lt = h & 15, hasDev = h & 0x20;
      p++; const le = u8[p++] === 0;
      const g = dv.getUint16(p, le); p += 2;
      const nf = u8[p++];
      const at = {}; let size = 0;
      for (let i = 0; i < nf; i++) { at[u8[p]] = [size, u8[p + 1], u8[p + 2]]; size += u8[p + 1]; p += 3; }
      let dev = 0;
      if (hasDev) { const nd = u8[p++]; for (let i = 0; i < nd; i++) { dev += u8[p + 1]; p += 3; } }
      defs[lt] = {g, le, at, size, dev};
    } else {
      const d = defs[h & 15]; if (!d) break;
      p = readData(d, p, null);
    }
  }
  const t0 = start ?? firstTs, toIso = t => t == null ? null : new Date((t + 631065600) * 1000).toISOString();
  const kind = sport === 2 || sport === 21 ? 'cycling' : sport === 13 ? (subSport === 37 ? 'backcountry ski' : 'alpine ski') : sport === 12 ? 'nordic ski' : sport === 1 ? 'running' : [11, 17].includes(sport) ? 'hiking' : '';
  return {name: fname.replace(/\.[^.]+$/, ''), kind, time: toIso(t0), secs: t0 != null ? lastTs - t0 : 0, mov: mt.mov, pts};
}

const dec = new TextDecoder();
function parseBytes(u8, fname) {
  let name = fname;
  if (/\.gz$/i.test(name)) { u8 = fflate.gunzipSync(u8); name = name.replace(/\.gz$/i, ''); }
  if (/\.fit$/i.test(name)) return parseFIT(u8, name);
  if (/\.tcx$/i.test(name)) return parseTCX(dec.decode(u8), name);
  if (/\.gpx$/i.test(name)) return parseGPX(dec.decode(u8), name);
  throw new Error('format no suportat');
}

/* Converteix el resultat d'un fitxer en document. meta pot portar el nom i el tipus del CSV de Strava */
function fileToDoc(u8, fname, meta) {
  const r = parseBytes(u8, fname);
  if (r.pts.length < 2) return null;            // activitat sense GPS (rodet, gimnàs…)
  const s = stats(r.pts);
  const mode = modeOf(meta?.type || r.kind || r.name, s.dist, r.secs, s.gain);
  const sid = meta?.id || (fname.match(/(?:^|\/)(\d{6,})\.(?:fit|gpx|tcx)/i) || [])[1];
  const id = sid ? 's' + sid : 'g' + hash(`${r.name}|${r.time}|${r.pts.length}|${r.pts[0].slice(0, 3)}`);
  return toDoc(id, meta?.name || r.name, r.time, mode, r.pts, sid ? 'strava' : 'fitxer', {...(sid ? {strava: +sid} : {}), kind: meta?.type || r.kind || '', ...(r.app ? {app: 1} : {}), ...(r.mov > 60 ? {mt: Math.round(r.mov), et: Math.round(r.secs)} : {})});
}

function hash(s) { let h1 = 0x811c9dc5, h2 = 0x1234567; for (let i = 0; i < s.length; i++) { const c = s.charCodeAt(i); h1 = Math.imul(h1 ^ c, 16777619); h2 = Math.imul(h2 ^ c, 2246822519); } return ((h1 >>> 0).toString(36) + (h2 >>> 0).toString(36)); }

/* CSV d'activitats de l'exportació de Strava */
function parseCSV(text) {
  const rows = []; let row = [], cur = '', q = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (q) { if (c === '"') { if (text[i + 1] === '"') { cur += '"'; i++; } else q = false; } else cur += c; }
    else if (c === '"') q = true;
    else if (c === ',') { row.push(cur); cur = ''; }
    else if (c === '\n' || c === '\r') { if (c === '\r' && text[i + 1] === '\n') i++; row.push(cur); rows.push(row); row = []; cur = ''; }
    else cur += c;
  }
  if (cur || row.length) { row.push(cur); rows.push(row); }
  return rows;
}
function stravaIndex(text) {
  const rows = parseCSV(text), head = rows.shift() || [];
  const col = re => head.findIndex(h => re.test(h));
  const iId = Math.max(0, col(/activity id|id de la actividad|id de l'activitat/i)), iName = col(/activity name|nombre de la actividad|nom de l'activitat/i);
  const iType = col(/activity type|tipo de actividad|tipus d'activitat/i), iFile = col(/^filename$|nombre de archivo|nom del fitxer/i);
  const map = new Map();
  for (const r of rows) {
    const f = r[iFile >= 0 ? iFile : 12];
    if (!f) continue;
    map.set(f.replace(/^.*?activities\//, 'activities/'), {id: r[iId], name: r[iName >= 0 ? iName : 2], type: r[iType >= 0 ? iType : 3]});
  }
  return map;
}

/* Llegeix el zip de l'exportació de Strava a trossos, sense carregar-lo sencer a la memòria */
/* Deixa respirar el fil de tant en tant, no a cada fitxer: setTimeout(0) espera 4 ms com a mínim, i un zip de Garmin
   té més de 10.000 fitxers (mesurat en un Fairphone 6: 47 dels 92 s d'importar eren aquestes esperes) */
let ultima = 0; const canal = typeof MessageChannel === 'undefined' ? null : new MessageChannel(), esperen = [];
if (canal) canal.port1.onmessage = () => { const f = esperen.shift(); ultima = performance.now(); f && f(); };
const pausa = () => !canal ? new Promise(r => setTimeout(r, 0)) : performance.now() - ultima < 60 ? null : new Promise(r => { esperen.push(r); canal.port2.postMessage(0); });
async function readStravaZip(file, onDoc, onProgress) {
  // Strava: activities/… · Garmin (exportació de dades): DI_CONNECT/…/UploadedFiles_*.zip amb els FIT a dins
  const wanted = /\.(gpx|tcx|fit)(\.gz)?$/i, skipDir = /(^|\/)routes\//i, inner = /\.zip$/i;
  const pending = [], files = [], later = [], nested = [];
  let csv = null, read = 0;
  const unzip = new fflate.Unzip(f => {
    const isCsv = /(^|\/)activities\.csv$/i.test(f.name), isZip = inner.test(f.name) && !/photo|foto|media|image/i.test(f.name);
    if (!isCsv && !isZip && (!wanted.test(f.name) || skipDir.test(f.name))) return;       // fotos i altres: no es descomprimeixen
    const chunks = [];
    f.ondata = (err, chunk, final) => {
      if (err) { files.push({name: f.name, err}); return; }
      chunks.push(chunk);
      if (final) {
        const u8 = concat(chunks);
        if (isCsv) csv = stravaIndex(dec.decode(u8)); else if (isZip) nested.push(new Blob([u8])); else files.push({name: f.name, u8});
      }
    };
    f.start();
  });
  unzip.register(fflate.UnzipInflate);
  const reader = file.stream().getReader();
  for (;;) {
    const {done, value} = await reader.read();
    if (done) { unzip.push(new Uint8Array(0), true); break; }
    // a trossos petits: la llibreria es crida a si mateixa per cada fitxer del bloc, i amb milers de fitxers petits es quedava sense pila
    for (let i = 0; i < value.length; i += 32768) unzip.push(value.subarray(i, i + 32768));
    read += value.length;
    onProgress && onProgress(`Llegint el zip… ${Math.round(100 * read / file.size)}%`);
    // processa els fitxers ja descomprimits per no acumular memòria
    while (files.length) pending.push(files.shift());
    if (pending.length > 20) await drain();
    // zips de dins (Garmin): es llegeixen de seguida, un a un, per no acumular memòria
    while (nested.length) { await drain(); const b = nested.shift(); await readStravaZip(b, onDoc, m => onProgress && onProgress(`Llegint el zip… ${m.replace(/^\D+/, '')}`)); }
    await pausa();
  }
  while (nested.length) { await drain(); await readStravaZip(nested.shift(), onDoc, onProgress); }
  while (files.length) pending.push(files.shift());
  await drain(true);
  // si el CSV venia després dels fitxers, posa ara els noms i tipus de Strava
  if (csv) for (const {doc, key} of later) {
    const m = csv.get(key); if (!m) continue;
    doc.name = m.name || doc.name; doc.kind = m.type || doc.kind;
    doc.mode = modeOf(m.type, doc.dist, 0, doc.gain); doc._rename = true;
    onDoc(doc, key);
  }
  async function drain() {
    while (pending.length) {
      const f = pending.shift();
      if (f.err) { onDoc(null, f.name, f.err); continue; }
      const key = f.name.replace(/^.*?activities\//, 'activities/');
      f.meta = csv ? csv.get(key) : null;
      try {
        const doc = fileToDoc(f.u8, f.name.split('/').pop(), f.meta || idOnly(f.name));
        if (doc && !f.meta && /@|^\d+$|_\d{6,}$/.test(doc.name || '')) doc.name = 'Sortida del rellotge';
        if (doc && !f.meta) later.push({doc, key});
        onDoc(doc, f.name);
      }
      catch (e) { onDoc(null, f.name, e); }
      await pausa();
    }
  }
  return {csv: !!csv};
}
function idOnly(name) { const m = name.match(/(\d{6,})\.(fit|gpx|tcx)/i); return m ? {id: m[1]} : null; }
function concat(chunks) {
  if (chunks.length === 1) return chunks[0];
  let n = 0; for (const c of chunks) n += c.length;
  const out = new Uint8Array(n); let o = 0;
  for (const c of chunks) { out.set(c, o); o += c.length; }
  return out;
}

self.RIC = {hav, stats, simplify, encT, decT, encode, decode2, decode3, modeOf, toDoc, fileToDoc, readStravaZip, parseFIT, parseGPX, parseTCX, hash};
})();
