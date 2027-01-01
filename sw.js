/* Guarda l'app i els mapes ja vistos perquè vagi ràpid i funcioni amb poca cobertura. */
const V = 'ric-v130';
const APP = ['./', 'index.html', 'style.css', 'app.js', 'parse.en.js', 'paquets.en.js', 'worker.en.js', 'terrain.en.js', 'app.en.js', 'idioma.en.js', 'data/llistes.en.json', 'parse.en.js', 'paquets.en.js', 'worker.en.js', 'terrain.en.js', 'app.en.js', 'idioma.en.js', 'data/llistes.en.json', 'parse.en.js', 'paquets.en.js', 'worker.en.js', 'terrain.en.js', 'app.en.js', 'idioma.en.js', 'data/llistes.en.json', 'parse.en.js', 'paquets.en.js', 'worker.en.js', 'terrain.en.js', 'app.en.js', 'idioma.en.js', 'data/llistes.en.json', 'parse.en.js', 'paquets.en.js', 'worker.en.js', 'terrain.en.js', 'app.en.js', 'idioma.en.js', 'data/llistes.en.json', 'parse.en.js', 'paquets.en.js', 'worker.en.js', 'terrain.en.js', 'app.en.js', 'idioma.en.js', 'data/llistes.en.json', 'parse.js', 'worker.js', 'terrain.js', 'paquets.js', 'camins.js', 'neu.js', 'gruix.js', 'gelmis.js', 'trossos.js', 'data/paquets.json', 'data/alies.json', 'data/webs.json', 'data/pobles.txt', 'data/refugis-mes.json', 'vendor/pmtiles.js', 'vendor/glyphs/Noto Sans Regular/0-255.pbf', 'vendor/glyphs/Noto Sans Regular/256-511.pbf', 'vendor/glyphs/Noto Sans Regular/512-767.pbf', 'vendor/glyphs/Noto Sans Regular/7680-7935.pbf', 'vendor/glyphs/Noto Sans Regular/8192-8447.pbf', 'vendor/glyphs/Noto Sans Bold/0-255.pbf', 'vendor/glyphs/Noto Sans Bold/256-511.pbf', 'vendor/glyphs/Noto Sans Bold/512-767.pbf', 'vendor/glyphs/Noto Sans Bold/7680-7935.pbf', 'vendor/glyphs/Noto Sans Bold/8192-8447.pbf', 'vendor/capacitor.js', 'vendor/cap-browser.js', 'vendor/cap-app.js', 'vendor/cap-keepawake.js', 'vendor/cap-launcher.js', 'vendor/cap-network.js', 'vendor/maplibre-gl.js', 'vendor/maplibre-gl.css', 'vendor/maplibre-contour.js', 'data/allaus-regions.json', 'data/refugis.json', 'data/formes.json', 'data/frontera.js', 'manifest.webmanifest', 'vendor/leaflet.js', 'vendor/leaflet.css', 'vendor/fflate.min.js', 'data/cims-v2.json', 'data/llistes.json', 'data/ports.json', 'data/travesses/tr-3000ibones.json', 'data/travesses/tr-aneto.json', 'data/travesses/tr-bonshomes.json', 'data/travesses/tr-canigo.json', 'data/travesses/tr-carros.json', 'data/travesses/tr-cavalls.json', 'data/travesses/tr-coronallacs.json', 'data/travesses/tr-encantats.json', 'data/travesses/tr-estanys.json', 'data/travesses/tr-grp-andorra.json', 'data/travesses/tr-neouvielle.json', 'data/travesses/tr-ossau.json', 'data/travesses/tr-portadelcel.json', 'data/travesses/tr-tresrefugis-posets.json', 'data/travesses/tr-tresrefugis.json', 'data/travesses/tr-vignemale.json', 'data/travesses/tr-gr11.json', 'data/travesses/tr-perdidos.json', 'data/travesses/tr-passaran.json', 'data/travesses/tr-ermita.json', 'data/travesses/tr-pallarsfer.json', 'data/travesses/tr-donasa.json', 'data/travesses/tr-whr.json', 'data/travesses/tr-tds.json', 'data/travesses/tr-transalpine.json', 'data/travesses/tr-l1.json', 'data/travesses/tr-estelsdelsud.json', 'data/travesses/tr-brogit.json', 'data/travesses/tr-camille.json', 'data/travesses/tr-torb.json', 'data/travesses/tr-carlit.json', 'data/travesses/tr-cister.json', 'data/travesses/tr-gr20.json', 'data/travesses/tr-gr221.json', 'data/travesses/tr-gr54.json', 'data/travesses/tr-sroma.json', 'data/travesses/tr-traumpfad.json', 'data/travesses/tr-utmb.json', 'data/travesses/tr-valmalenco.json', 'icons/icon-192.png', 'vendor/fonts/fonts.css', 'vendor/fonts/Barlow-400-latin.woff2', 'vendor/fonts/Barlow-500-latin.woff2', 'vendor/fonts/Barlow-600-latin.woff2', 'vendor/fonts/BarlowCondensed-500-latin.woff2', 'vendor/fonts/BarlowCondensed-600-latin.woff2', 'vendor/fonts/BarlowCondensed-700-latin.woff2', 'data/mini/bz.webp', 'data/mini/bzorto.webp', 'data/mini/camins.webp', 'data/mini/cyclosm.webp', 'data/mini/esritopo.webp', 'data/mini/fosc.webp', 'data/mini/freemap.webp', 'data/mini/icgc.webp', 'data/mini/icgcorto.webp', 'data/mini/icgcstd.webp', 'data/mini/ign.webp', 'data/mini/ignbase.webp', 'data/mini/ohm.webp', 'data/mini/orto.webp', 'data/mini/sat.webp', 'data/mini/osm.webp', 'data/mini/planfr.webp', 'data/mini/pnoa.webp', 'data/mini/suau.webp', 'data/mini/swiss.webp', 'data/mini/topo.webp', 'data/mini/topplus.webp', 'data/mini/ttc.webp', 'data/mini/wrk.webp'];
const TILES = 'ric-tiles', MAX_TILES = 5000;
let puts = 0;
self.addEventListener('install', e => e.waitUntil(caches.open(V).then(c => c.addAll(APP)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== V && k !== TILES && k !== 'ric-offline' && k !== 'ric-vec' && k !== 'ric-neu' && k !== 'ric-bosc' && k !== 'ric-sat').map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET') return;
  if (u.origin === location.origin && /\/(mapes|bosc|rutes-i-cims-satellit)\//.test(u.pathname)) return;   // els mapes sencers ja es desen a part
  if (u.origin === location.origin) {
    // app: primer la xarxa (per tenir la versió nova), si no hi ha cobertura, la còpia
    e.respondWith(fetch(e.request).then(r => { const c = r.clone(); caches.open(V).then(x => x.put(e.request, c)); return r; }).catch(() => caches.match(e.request, {ignoreSearch: true})));
    return;
  }
  if (u.hostname === 'tiles.openfreemap.org' && u.pathname === '/planet') return;   // l'adreça dels trossos canvia: no es desa
  if (/tile|basemaps|arcgisonline|icgc|ign\.es|geopf|cyclosm|waymarked|opensnowmap|wanderreitkarte|geo\.admin|buergernetz|fonts\.(googleapis|gstatic)/.test(u.hostname + u.pathname)) {
    // trossos de mapa: si ja el tenim, es dona al moment i no es torna a baixar (no gasta dades ni fa cua amb els nous)
    e.respondWith(caches.open(TILES).then(async c => {
      const hit = await c.match(e.request);
      if (hit) return hit;
      return fetch(e.request).then(r => { if (r.ok || r.type === 'opaque') { c.put(e.request, r.clone()); if (++puts % 150 === 0) trim(c); } return r; });
    }));
  }
});
let trimming = false;
async function trim(c) {
  if (trimming) return; trimming = true;
  const ks = await c.keys(); if (ks.length > MAX_TILES) for (const k of ks.slice(0, ks.length - MAX_TILES)) await c.delete(k);
  trimming = false;
}
