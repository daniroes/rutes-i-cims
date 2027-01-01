/* Rutes i cims — pantalla. La feina pesada la fa worker.js; aquí només es pinta. */
{
'use strict';
/* Android no diu a la pàgina si hi ha connexió (navigator.onLine sempre era cert) si l'app no té el permís d'estat de la xarxa.
   Ara el té, i a més es pregunta directament al telèfon: tot el que depèn de «sense connexió» surt d'aquí. */
if (window.Capacitor?.isNativePlatform?.() && self.capacitorNetwork) {
  const N = self.capacitorNetwork.Network; let v = null;
  const posaXarxa = r => { if (!r || typeof r.connected !== 'boolean') return; const abans = navigator.onLine; if (v == null) Object.defineProperty(navigator, 'onLine', {configurable: true, get: () => v}); v = r.connected; if (v !== abans) dispatchEvent(new Event(v ? 'online' : 'offline')); };
  N.getStatus().then(posaXarxa).catch(() => {}); try { N.addListener('networkStatusChange', posaXarxa); } catch (e) {}
}
const $ = s => document.querySelector(s);
const $$ = s => [...document.querySelectorAll(s)];
const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[c]));
const NF = [0, 1].map(d => new Intl.NumberFormat('ca-ES', {maximumFractionDigits: d, minimumFractionDigits: d}));
const fmtN = (n, d = 0) => NF[d].format(n || 0);
const DF = new Intl.DateTimeFormat('ca-ES', {day: 'numeric', month: 'short', year: 'numeric'});
const DW = new Intl.DateTimeFormat('ca-ES', {weekday: 'short', day: 'numeric'}), DM = new Intl.DateTimeFormat('ca-ES', {month: 'long'}), DMY = new Intl.DateTimeFormat('ca-ES', {month: 'long', year: 'numeric'});
const fmtDate = s => { if (!s) return ''; const [y, m, d] = s.split('-').map(Number); return DF.format(new Date(y, m - 1, d || 1)); };
const today = () => { const d = new Date(), p = n => String(n).padStart(2, '0'); return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`; };
const ls = {get(k, d) { try { const v = localStorage.getItem('ric.' + k); return (v == null ? null : JSON.parse(v)) ?? d; } catch { return d; } }, set(k, v) { try { localStorage.setItem('ric.' + k, JSON.stringify(v)); } catch {} }};
const raf = fn => { let q = false; return () => { if (!q) { q = true; requestAnimationFrame(() => { q = false; fn(); }); } }; };

const ICON = {
  alp: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><g transform="translate(8.200 1)"><path fill="currentColor" stroke-width=".7" d="M-7.300 7C-5.900 3.200-3.100 1.300 0 1.300H3.400L5 4.400 2.600 3.700H0C-2.800 3.700-5.200 4.800-7.300 7z"/><path d="M.2 3.500C2 8.200 1.700 13-.9 17.800"/><path stroke-width="1.100" d="M-.9 17.800-2.400 20.700"/></g><g transform="translate(18 6.200) scale(.8)" stroke-width="1.900"><path fill="currentColor" stroke-width=".7" d="M-.9 5.900-1.900.9C-3.300 1.100-4.300 1.700-5 2.600L-4.900 3.400-5.700 3.900-5.500 4.700-6.200 5.300-5.900 6.100-6.400 6.800L-5.900 8.300C-4 8.300-2.200 7.500-.9 5.900z"/><g transform="scale(-1 1)"><path fill="currentColor" stroke-width=".7" d="M-.9 5.900-1.900.9C-3.300 1.100-4.300 1.700-5 2.600L-4.900 3.400-5.700 3.900-5.500 4.700-6.200 5.300-5.900 6.100-6.400 6.800L-5.900 8.300C-4 8.300-2.200 7.500-.9 5.900z"/></g><path d="M0 5.200V15.500M-3.300 11.600H3.300"/><circle cx="0" cy="18" r="2.400"/></g></svg>',
  llista: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M9 6h11M9 12h11M9 18h11"/><circle cx="4.5" cy="6" r="1"/><circle cx="4.5" cy="12" r="1"/><circle cx="4.5" cy="18" r="1"/></svg>',
  bici: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><circle cx="5.200" cy="16.300" r="3.700"/><circle cx="18.800" cy="16.300" r="3.700"/><path d="M5.200 16.300 9.300 10H16L11 16.300H5.200M8.500 7.400 11 16.300"/><path d="M18.800 16.300 15.600 6.800H18.300C20.300 6.800 20.300 9.700 18.300 9.700"/><path stroke-width="2.200" d="M6.900 7H10.200"/></svg>',
  peu: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><circle cx="13" cy="3.700" r="1.900" fill="currentColor"/><path fill="currentColor" stroke-width="1" d="M8.600 7.200 7.500 12.200 9.900 12.700 10.900 7.700z"/><path stroke-width="2" d="M12.300 7.700 11.700 13.300 14.600 16.500 15 20.800M11.700 13.300 10.500 17 7.800 20.800"/><path d="M12.500 8.300 14.700 11 17.300 11.300"/><path stroke-width="1.200" d="M17.500 9.600 18.600 20.800"/></svg>',
  esqui: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><circle cx="14" cy="3.700" r="1.900" fill="currentColor"/><path fill="currentColor" stroke-width="1" d="M9.700 6.400 7.300 11 9.500 12.100 11.700 7.500z"/><path stroke-width="2" d="M12.900 7.500 11 12.700 14.300 14.500 14.500 17.500M11 12.700 9.300 16 6.900 19.100"/><path d="M12.900 8.200 15.200 10.700 17.600 9.900"/><path stroke-width="1.200" d="M17.600 8.600 19.800 16"/><path stroke-width="1.700" d="M2.800 21.300 21.200 16.700"/></svg>',
};
ICON.pistes = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><circle cx="17.700" cy="6.300" r="1.900" fill="currentColor"/><path stroke-width="2.100" d="M14.700 7.900 8.600 9.300 13 13.600 11.600 18"/><path d="M14.500 8.600 14.400 11.700 18.200 11.800"/><path stroke-width="1.100" d="M18.900 11.900 3.400 7.700"/><path stroke-width="1.700" d="M2.500 15.300 20.800 20.900"/></svg>';   // baixant; el de muntanya puja
ICON.corre = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><circle cx="15.600" cy="3.900" r="1.900" fill="currentColor"/><path stroke-width="2.100" d="M13.200 7.600 10.700 13 14.200 15.300 12.800 20.600M10.700 13 8.600 16.700 3.800 16.900"/><path d="M13.200 7.700 9 7.600 6.700 10.600M13.500 8.200 15.700 11.300 19.200 10.800"/></svg>';
ICON.nedar = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="16.5" cy="6.5" r="2"/><path d="m5 12 4.5-3.5 3 2.5L9 13.5M2 17c2 1.3 3.5 1.3 5 0s3-1.3 5 0 3.5 1.3 5 0 3-1.3 5 0M2 21c2 1.3 3.5 1.3 5 0s3-1.3 5 0 3.5 1.3 5 0 3-1.3 5 0"/></svg>';
const ic = d => `<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${d}</svg>`;
const UI = {
  cotxe: ic('<path d="M4 12.500 5.800 7.200A2.200 2.200 0 0 1 7.900 5.700h8.200a2.200 2.200 0 0 1 2.100 1.500L20 12.500v5.500h-16z"/><path d="M4 12.500h16M6 18v1.700M18 18v1.700M7.300 15.300h.6M16.100 15.300h.6"/>'),
  termo: ic('<path d="M10 14V5a2 2 0 0 1 4 0v9a4 4 0 1 1-4 0z"/><path d="M12 9v8"/>'), vent: ic('<path d="M3 9h11a3 3 0 1 0-3-3M3 13h15a3 3 0 1 1-3 3M3 17h7"/>'), gota: ic('<path d="M12 3s6 6.500 6 11a6 6 0 0 1-12 0c0-4.500 6-11 6-11z"/>'), mm: ic('<path d="M6 4h12l-1.500 16h-9z"/><path d="M7 12.500h10"/>'), neu: ic('<path d="M12 3v18M4.200 7.500l15.600 9M19.800 7.500l-15.600 9"/>'),
  amunt: '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12 2 4.500 11.500H9V22h6V11.500h4.500z"/></svg>', so: ic('<path d="M6 9.500a6 6 0 0 1 12 0c0 5 2 6.500 2 6.500H4s2-1.500 2-6.500z"/><path d="M10 19.500a2 2 0 0 0 4 0"/>'), mut: ic('<path d="M6 9.500a6 6 0 0 1 9.500-4.900M18 9.500c0 5 2 6.500 2 6.500H8M10 19.500a2 2 0 0 0 4 0M4 4l16 16"/>'), comparteix: ic('<circle cx="17.500" cy="5.500" r="2.500"/><circle cx="6" cy="12" r="2.500"/><circle cx="17.500" cy="18.500" r="2.500"/><path d="m8.300 10.800 7-4M8.300 13.200l7 4"/>'), paper: ic('<path d="M4.500 7h15M9.500 7V4.500h5V7M6.500 7l1 12.500h9l1-12.500M10 11v5M14 11v5"/>'), cadena: ic('<path d="m3 18 4.500-8 3 4.500L14 8l7 10z"/><path d="M5 5.500h14" stroke-dasharray="1.500 3"/>'), camera: ic('<path d="M4 8h3.500L9 5.500h6L16.500 8H20v11H4z"/><circle cx="12" cy="13" r="3.500"/>'), rellotge: ic('<circle cx="12" cy="12" r="8.500"/><path d="M12 7v5.200l3.500 2"/>'), volta: ic('<path d="M5 17c-3-5 1-12 7.500-11.500S21 12 17 16.500s-8 2-7-1.500 5-2.500 5-2.500"/><circle cx="5" cy="17" r="1.800" fill="currentColor"/>'), panorama: ic('<path d="m2 17 5-7 3.500 4L15 7l7 10z"/><path d="M2 20.500h20"/>'),
  perill: ic('<path d="M3 20 14 6l7 14z"/><path d="M13.500 11v4M13.500 17.500v.1"/>'), zona: ic('<path d="m4 8 5-3 6 3 5-3v11l-5 3-6-3-5 3z"/><path d="M12 9.500v3M12 15v.1"/>'), brux: ic('<circle cx="12" cy="12" r="8.500"/><path d="m15 9-2 4-4 2 2-4z" fill="currentColor"/>'), ull: ic('<path d="M2.500 12S6 6 12 6s9.500 6 9.500 6-3.500 6-9.500 6-9.500-6-9.500-6z"/><circle cx="12" cy="12" r="2.600"/>'), senyal: ic('<path d="M12 21V3.500M12 5h6l2.500 2.500L18 10h-6M12 12H6.500L4 14.500 6.500 17H12"/>'), traca: ic('<path d="M4 20C6 13 10 16 12 11S17 6 20 4" stroke-dasharray="1.500 3.200"/><path d="M7 21c2-5 6-3 8-8s3-4 5-5" opacity=".6"/>'),
  estrella: ic('<path d="m12 3.800 2.500 5.200 5.700.8-4.100 4 1 5.700L12 16.800l-5.100 2.700 1-5.700-4.100-4 5.700-.8z"/>'), desfes: ic('<path d="M9 7 4.500 11.500 9 16"/><path d="M5 11.500h9a5 5 0 0 1 0 10h-2"/>'), punts: ic('<circle cx="5" cy="12" r="1.300" fill="currentColor"/><circle cx="12" cy="12" r="1.300" fill="currentColor"/><circle cx="19" cy="12" r="1.300" fill="currentColor"/>'), avall: ic('<path d="m7 10 5 5 5-5"/>'), tel: ic('<path d="M6 3.500h3l1.500 4.500-2 1.500a11 11 0 0 0 6 6l1.500-2 4.500 1.500v3a2 2 0 0 1-2 2C10.500 20 4 13.500 4 5.500a2 2 0 0 1 2-2z"/>'), web: ic('<circle cx="12" cy="12" r="8.500"/><path d="M3.500 12h17M12 3.500c3 3 3 14 0 17M12 3.500c-3 3-3 14 0 17"/>'), llit: ic('<path d="M3 19V6M3 16h18M21 19v-5a3 3 0 0 0-3-3h-7v5"/><circle cx="7" cy="11.500" r="1.800"/>'),
  strava: ic('<path d="M10 3 5 13h3.500L10 10l1.500 3H15z" fill="currentColor"/><path d="m13 13 2 4 2-4"/>'), recta: ic('<path d="M5 19 19 5"/><circle cx="5" cy="19" r="1.500" fill="currentColor"/><circle cx="19" cy="5" r="1.500" fill="currentColor"/>'),
  llistaMes: ic('<path d="M4 7h10M4 12h10M4 17h6M17 14v6M14 17h6"/>'), temps: ic('<circle cx="8.500" cy="8.500" r="3.200"/><path d="M8.500 2.500v1M2.500 8.500h1M4.300 4.300l.7.700M12.700 4.300l-.7.700"/><path d="M8 19.500a3.300 3.300 0 0 1 .3-6.600 4.600 4.600 0 0 1 8.700 1 2.900 2.900 0 0 1 .3 5.600z"/>'), multi: ic('<path d="M3 17l5-6 4 3 8-9"/><path d="M3 20l6-3 5 1 6-6" opacity=".5"/>'),
  heat: ic('<path d="M12 3c.6 3.400 5.500 5.200 5.500 10.500a5.500 5.500 0 0 1-11 0c0-2.200 1-3.600 2.300-4.800.3 1.700 1 2.500 1.800 2.800C10.300 8.500 10.500 5.500 12 3z"/>'), perfil: ic('<path d="M3 19 8 9l4 6 3-4 6 8z"/>'), gpx: ic('<path d="M12 15V4M8 8l4-4 4 4M5 14v4a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-4"/>'), fet: ic('<path d="m5 12.500 4.500 4.500L19 7.500"/>'),
  nav: ic('<path d="M12 3 19 20l-7-4-7 4z" fill="currentColor"/>'), pend: ic('<path d="M3 20 20 6v14z"/>'), allau: ic('<path d="M3 20 14 5l7 9"/><circle cx="8" cy="19" r="1.500"/><circle cx="13" cy="17" r="2"/><circle cx="18" cy="19.500" r="1.500"/>'), fins: ic('<path d="M15.500 13.600s4.700-3.800 4.700-7.200a4.700 4.700 0 0 0-9.400 0c0 3.400 4.700 7.200 4.700 7.200z"/><circle cx="15.500" cy="6.400" r="1.500" fill="currentColor" stroke="none"/><circle cx="5.200" cy="19.500" r="1.900"/><path d="M7.200 19.500H18a2.300 2.300 0 0 0 1.500-4"/>'), grau: ic('<path d="M4 20.500v-5M9.300 20.500v-8.500M14.700 20.500V8.500M20 20.500V4"/>'),
  sol: ic('<circle cx="12" cy="12" r="4"/><path d="M12 2.500v2M12 19.500v2M2.500 12h2M19.500 12h2M5.300 5.300l1.400 1.400M17.300 17.300l1.400 1.400M18.700 5.300l-1.400 1.400M6.700 17.300l-1.400 1.400"/>'), lluna: ic('<path d="M20 14.500A8.500 8.500 0 0 1 9.500 4a8.500 8.500 0 1 0 10.500 10.500z"/>'), trams: ic('<path d="M3 20h4v-5h5v-5h5V5h4"/>'),
  busca: ic('<circle cx="11" cy="11" r="6.5"/><path d="m16 16 5 5"/>'), mes: ic('<path d="M12 5v14M5 12h14"/>'), vesA: ic('<path d="m9 6 6 6-6 6"/>'), llapis: ic('<path d="m4 20 1-4L16.500 4.500l3 3L8 19z"/><path d="m14 7 3 3"/>'),
  cami: ic('<path d="M5 20c0-4 3-4.500 6-5s5-1.500 5-4-2-3-4-3.500S9 6 9 4" stroke-dasharray="none"/><circle cx="5" cy="20" r="1.200" fill="currentColor"/><circle cx="9" cy="4" r="1.200" fill="currentColor"/>'),
  brossa: ic('<path d="M4.500 7h15M9.500 7V4.500h5V7M6.500 7l1 12.500h9l1-12.500M10 11v5M14 11v5"/>'),
  carpeta: ic('<path d="M3.500 6.500a2 2 0 0 1 2-2h4l2 2.500h7a2 2 0 0 1 2 2v8.500a2 2 0 0 1-2 2h-13a2 2 0 0 1-2-2z"/>'), ullNo: ic('<path d="M4 4l16 16M9.900 5.800A9.500 9.500 0 0 1 12 5.500c5.500 0 9 6.500 9 6.500a16 16 0 0 1-2.700 3.400M6.500 7.600A15.500 15.500 0 0 0 3 12s3.500 6.500 9 6.500a9 9 0 0 0 4.300-1.100M10 10.200a2.700 2.700 0 0 0 3.800 3.800"/>'),
  fitxer: ic('<path d="M13 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V9z"/><path d="M13 3v6h6M12 12v6M9 15h6"/>'), idea: ic('<path d="M9 18h6M10 21h4"/><path d="M8.500 15.500a6 6 0 1 1 7 0c-.6.5-.9 1.300-.9 2.500H9.400c0-1.200-.3-2-.9-2.500z"/>'),
  mapa: ic('<path d="m3 6 6-2.500 6 2.500 6-2.500v14.500L15 20.500 9 18l-6 2.500z"/><path d="M9 3.500V18M15 6v14.500"/>'), disc: ic('<ellipse cx="12" cy="6" rx="7.500" ry="3"/><path d="M4.500 6v12c0 1.700 3.400 3 7.500 3s7.500-1.300 7.500-3V6M4.500 12c0 1.700 3.400 3 7.500 3s7.500-1.300 7.500-3"/>'),
  copia: ic('<path d="M12 3 5 6v5.500c0 4.500 3 7.800 7 9.500 4-1.700 7-5 7-9.500V6z"/><path d="m9 12 2.200 2.200L15.500 10"/>'), entra: ic('<path d="M12 3.500v11M7.500 10.500 12 15l4.500-4.500"/><path d="M4 16v3a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-3"/>'), info: ic('<circle cx="12" cy="12" r="8.500"/><path d="M12 11v5M12 7.800v.1"/>'),
  sinc: ic('<path d="M20 11a8 8 0 0 0-14.500-3.500L4 9M4 4.500V9h4.500M4 13a8 8 0 0 0 14.500 3.500L20 15M20 19.500V15h-4.500"/>'), tot: ic('<path d="M4 7h16M4 12h16M4 17h16"/>'), dubte: ic('<circle cx="12" cy="12" r="8.500"/><path d="M9.700 9.500a2.400 2.400 0 1 1 3.500 2.200c-.8.4-1.200.9-1.200 1.800M12 16.400v.1"/>')};
// una fila d'un grup: icona, títol, línia petita i el que hi hagi a la dreta
const fila = (at, icona, nom, sub, dreta = '', cls = '') => `<button type="button" class="fila ${cls}" ${at}><span class="fi">${icona}</span><span class="ft"><b>${nom}</b>${sub ? `<small>${sub}</small>` : ''}</span>${dreta ? `<span class="fv">${dreta}</span>` : ''}<span class="fx2">${UI.vesA}</span></button>`;
const cercador = (id, ph, v) => `<div class="srch">${UI.busca}<input id="${id}" type="search" placeholder="${ph}" autocomplete="off" value="${esc(v || '')}"></div>`;
const MODES = ['peu', 'esqui', 'bici'];
const PERIODS = {m1: ['Darrer mes', 31], m3: ['Darrers 3 mesos', 92], m12: ['Darrers 12 mesos', 366]};
function periodRange() { return PERIODS[st.year] ? {from: new Date(Date.now() - PERIODS[st.year][1] * 864e5).toISOString().slice(0, 10), to: '9999'} : st.year === 'rang' ? {from: st.dFrom || '', to: st.dTo || '9999'} : {}; }
const MLAB = {peu: 'A peu', esqui: 'Amb esquís', bici: 'Amb bici'};
const SPORT = {peu: 'A peu', esqui: 'Esquí de muntanya', bici: 'Bici', pistes: 'Esquí alpí (no compta)', nedar: 'Natació (no compta)'};
/* Marques del mapa i de les llistes, en un quadre de 20x20: b = cos, f = color per fer, d = detalls [tipus (p ple, l línia), camí, color per fer, color fet, gruix].
   La vora es pinta l'última, per sobre dels detalls. Fet: tot groc i negre. */
const M_K = '#141a20', M_W = '#e6ebef', M_Y = '#ffcf33', M_N = '#0b0e11';
const MARCA = {
  p: {b: 'M10 2 18.6 18H1.4z', f: M_K, d: []},
  // coll de muntanya: dos cims i el sender que hi passa
  c: {b: 'M1 18 5.4 5.2 8.6 10.6Q10 12.2 11.4 10.6L14.600 5.2 19 18z', f: M_K, d: [['l', 'M7.4 17.3C6.8 15.3 13 15.7 12.4 13.9 12 12.9 10 13.1 10 11.9', M_W, M_N, 1.6]]},
  // port de carretera: la fita, amb la muntanya al barret i la bici a sota
  cr: {b: 'M2.5 19V8.8a7.5 7.5 0 0 1 15 0V19z', f: '#f4f1ea', d: [['p', 'M2.5 9.3V8.8a7.5 7.5 0 0 1 15 0V9.3z', M_K, M_N], ['l', 'M5.5 8 8.3 4.5 10 6.5 11.7 4.5 14.5 8', '#fff', M_Y, 1.4], ['l', 'M5.09 15.38a1.87 1.87 0 1 0 3.74 0a1.87 1.87 0 1 0-3.74 0zM11.17 15.38a1.87 1.87 0 1 0 3.74 0a1.87 1.87 0 1 0-3.74 0zM6.96 15.38L8.36 12.03L11.72 12.03L13.04 15.38M11.72 12.03L11.25 10.55L12.57 10.55M7.66 10.78L9.06 10.78M8.36 12.03L9.77 15.07L11.72 12.03', M_K, M_N, 1]]},
  // refugi guardat: casa amb les finestres i la porta enceses
  r: {b: 'M2 9.5 10 2.5 18 9.5V18H2z', f: M_K, d: [['p', 'M4.9 10.2H8.1V13H4.9zM11.9 10.2H15.1V13H11.9zM8.5 18V14.4H11.5V18z', M_Y, M_N]]},
  // refugi lliure: bivac
  rf: {b: 'M1.5 17V11.5A6 6 0 0 1 7.5 5.5H12.5A6 6 0 0 1 18.5 11.5V17z', f: M_K, d: [['l', 'M5.9 5.7V17M14.1 5.7V17', M_W, M_N, 1.3], ['p', 'M8.2 17V10.8H11.8V17z', M_W, M_N]]},
};
const marcaDe = p => isRoadCol(p) ? 'cr' : p.k === 'r' ? (['lliure', 'abric'].includes(hutT(p)) ? 'rf' : 'r') : p.k === 'c' ? 'c' : 'p';
// port de carretera: per fer amb bici; coll de muntanya: a peu
const isRoadCol = p => p.k === 'c' && (p.sub === 'road' || p.sub === 'final' || (p.lists || []).some(l => st.groups.get(l)?.mode === 'bici'));
const svgFor = p => { const m = MARCA[marcaDe(p)]; return `<svg viewBox="0 0 20 20"><path class="mk-b" style="--a:${m.f}" d="${m.b}"/>${m.d.map(([t, d, a, b, w]) => `<path class="mk-${t}" style="--a:${a};--b:${b}${w ? `;stroke-width:${w}` : ''}" d="${d}"/>`).join('')}<path class="mk-v" d="${m.b}"/></svg>`; };
const KIND = {p: 'Cim', c: 'Coll', r: 'Refugi'};
const RIT = {lliure: 'Cabana lliure (no guardada)', guardat: 'Refugi guardat', gite: 'Gîte / alberg', abric: 'Abric'};
const RIF = {C: 'llar de foc', S: 'estufa', A: 'aigua a prop', M: 'mantes', L: 'latrina'};
// tipus de refugi: de refuges.info o d'OpenStreetMap
const hutT = p => p.ri ? p.ri.t : (p.k === 'r' && p.id[0] === 'o' ? p.sub || 'guardat' : null);
const SUB = {road: 'per carretera', track: 'per pista', path: 'per sender'};
const OSMT = {n: 'node', w: 'way', r: 'relation'};
const okUrl = u => /^https?:\/\//.test(u || '') ? u : '';
const st = {
  meta: new Map(), bb: new Map(), tracks: [], pts: new Map(), groups: new Map(), lists: {reptes: [], travesses: []}, inList: new Map(), apm: new Map(), cover: {},
  actDone: {}, ordre: {}, ord: null, ulists: [], ugeo: {}, q: '',
  marks: {}, custom: [], deleted: new Set(), auto: new Map(), sugg: [], suggSet: new Set(), view: [], cand: [],
  year: 'tot', heatMode: 'tot', base: ls.get('base2', ls.get('view', null) ? 'topo' : 'camins'), showAll: false, intensity: 1,
  sMode: 'peu', sScope: 'prop', page: {k: 'home'}, focus: null, sel: null, adding: false, confirmDel: null, routeLimit: 40,
  sync: {state: 'idle', msg: ''}, dirty: {reptes: true, sugg: true, perfer: true, rutes: true, ajustos: true}, scroll: {}, ver: 0,
  goals: {}, plans: [], plan: null, planCover: {}, follow: null,
};

/* ---------- emmagatzematge petit (marques, ajustos) ---------- */
const DB = (() => {
  let dbp;
  const open = () => dbp || (dbp = new Promise((res, rej) => {
    const r = indexedDB.open('rutes-i-cims', 1);
    r.onupgradeneeded = () => { const d = r.result; d.createObjectStore('tracks', {keyPath: 'id'}); d.createObjectStore('kv'); };
    r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error);
  }));
  const tx = async (mode, fn) => { const d = await open(); return new Promise((res, rej) => { const t = d.transaction('kv', mode); const q = fn(t.objectStore('kv')); t.oncomplete = () => res(q && 'result' in q ? q.result : undefined); t.onerror = () => rej(t.error); }); };
  return {get: k => tx('readonly', s => s.get(k)), set: (k, v) => tx('readwrite', s => s.put(v, k))};
})();
const saveKV = () => Promise.all([DB.set('marks', st.marks), DB.set('custom', st.custom), DB.set('deleted', [...st.deleted]), DB.set('goals', st.goals)]);

/* ---------- fil de fons ---------- */
const W = new Worker('worker.js');
const pend = new Map(); let rq = 0;
const ask = (type, data = {}, tr = []) => new Promise((res, rej) => { const id = ++rq; pend.set(id, {res, rej}); W.postMessage({id, type, ...data}, tr); });
W.onmessage = e => {
  const d = e.data;
  if (d.ev) return onEvent(d);
  const f = pend.get(d.id); if (!f) return; pend.delete(d.id);
  d.error ? f.rej(new Error(d.error)) : f.res(d.r);
};
function onEvent(d) {
  if (d.ev === 'tracks') {
    if (d.reset) { st.meta.clear(); st.bb.clear(); }
    for (const m of d.meta || []) st.meta.set(m.id, m);
    for (const a of d.add || []) st.bb.set(a.id, a.bb);
    for (const id of d.del || []) { st.meta.delete(id); st.bb.delete(id); }
    tracksChanged();
  } else if (d.ev === 'auto') {
    applyAuto(d.entries, d.pts, d.may); requestCovers(); DB.set('autoCache', {ver: d.ver, alg: d.alg, np: d.np, entries: d.entries, pts: d.pts, may: d.may}); dataChanged();
  } else if (d.ev === 'progress') toast(d.msg, 0);
  else if (d.ev === 'backup') {
    st.marks = Object.assign({}, d.marks, st.marks);
    const ids = new Set(st.custom.map(c => c.id)); st.custom = st.custom.concat(d.custom.filter(c => !ids.has(c.id)));
    st.goals = Object.assign({}, d.goals || {}, st.goals);
    const pids = new Set(st.plans.map(p => p.id)); st.plans = st.plans.concat((d.plans || []).filter(p => !pids.has(p.id)).map(senseTmp)); savePlans(); requestCovers(); invalidate('perfer');
    for (const x of d.deleted || []) if (!st.meta.has(x)) st.deleted.add(x);
    saveKV(); mergeCustom(); ask('marks', {marks: st.marks}); ask('custom', {custom: st.custom});
    restoreLists(d);
  }
}

/* ---------- punts, reptes i travesses ---------- */
const mkPt = (r, extra) => ({id: String(r[0]), name: r[1], k: r[2], ele: r[3] ? Math.round(r[3]) : null, lat: r[4], lon: r[5], sub: r[6] || '', lists: st.inList.get(String(r[0])) || [], ...extra});
function addPt(r) { const id = String(r[0]); if (!st.pts.has(id)) st.pts.set(id, mkPt(r)); return st.pts.get(id); }
/* ---------- les meves llistes: cims, colls, refugis, rutes per fer, activitats i reptes, barrejats ---------- */
const nzs = s => (s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
function ulGroups() {
  for (const k of [...st.groups.keys()]) if (k.startsWith('ul:')) st.groups.delete(k);
  for (const l of st.ulists) st.groups.set('ul:' + l.id, {id: 'ul:' + l.id, nom: l.nom, desc: '', mode: 'peu', items: l.items.filter(i => i.t === 'p').map(i => ({id: i.id}))});
}
const saveUL = () => { ulGroups(); return DB.set('ulists', st.ulists); };
function newList(nom, carp) { const l = {id: newId(), nom: (nom || '').trim().slice(0, 60) || (carp ? 'Carpeta nova' : 'Llista nova'), items: [], at: today()}; if (carp) l.carp = true; st.ulists.push(l); saveUL(); return l; }
function ulHas(l, t, id) { return l.items.some(x => x.t === t && x.id === id); }
function addToList(lid, t, id, quiet) {
  const l = st.ulists.find(x => x.id === lid); if (!l) return;
  if (ulHas(l, t, id)) { if (!quiet) toast('Ja hi és', 2000); return; }
  const it = {t, id}; if (t === 'p') { const p = st.pts.get(id); if (p && !p.own) it.row = [p.id, p.name, p.k, p.ele, p.lat, p.lon, p.sub || '']; }
  if (t === 'p') { clearTimeout(WX.tm); WX.tm = setTimeout(loadWx, 1500); }
  l.items.push(it); saveUL(); if (!quiet) toast(`Afegit a «${l.nom}»`, 2500); invalidate('reptes', 'perfer');
}
function delFromList(lid, t, id) { const l = st.ulists.find(x => x.id === lid); if (!l) return; l.items = l.items.filter(x => !(x.t === t && x.id === id)); saveUL(); }
function ulStats(l) {
  let np = 0, nd = 0; const c = {p: 0, pl: 0, tr: 0, g: 0};
  for (const it of l.items) { c[it.t] = (c[it.t] || 0) + 1; if (it.t === 'p') { const p = st.pts.get(it.id); if (p) { np++; if (done(p).any) nd++; } } }
  return {np, nd, c};
}
function ulCard(l) {
  const S = ulStats(l), what = [S.c.p && `${S.c.p} punts`, S.c.pl && `${S.c.pl} rutes per fer`, S.c.tr && `${S.c.tr} activitats`, S.c.g && `${S.c.g} reptes`].filter(Boolean).join(' · ') || 'Buida';
  return `<button class="card" data-ul="${esc(l.id)}"><div class="top"><b><span class="cico">${ICON.llista}</span>${esc(l.nom)}</b><span class="n">${S.np ? `${S.nd} <i>de ${S.np}</i>` : ''}</span></div>${S.np ? `<div class="tr"><i style="width:${(100 * S.nd / S.np).toFixed(1)}%"></i></div>` : ''}<span class="sub">${what}</span></button>`;
}
const xBtn = (t, id) => `<button type="button" class="del" data-uldel="${esc(t + '|' + id)}" aria-label="Treu de la llista">✕</button>`;
function ulItemLi(it) {
  if (it.t === 'p') { const p = st.pts.get(it.id); return p ? rowLi(p).replace(/<\/li>$/, xBtn('p', it.id) + '</li>') : ''; }
  if (it.t === 'pl') { const p = planById(it.id); if (!p) return ''; const c = st.planCover[p.id]; return `<li data-qplan="${esc(p.id)}"><span class="ico" style="color:var(--mute)">${ICON[menaDe(p)] || ICON.peu}</span><div><div class="nm">${esc(p.name)}</div><div class="mt">${[fmtN(p.km, 1) + ' km', p.up ? '+' + fmtN(p.up) + ' m' : '', p.fet ? 'feta' : c >= .01 ? Math.round(c * 100) + ' % fet' : 'per fer'].filter(Boolean).join(' · ')}</div></div>${xBtn('pl', it.id)}</li>`; }
  if (it.t === 'tr') { const t = st.meta.get(it.id); if (!t) return ''; return `<li data-qtrk="${esc(t.id)}"><span class="ico" style="color:var(--mute)">${ICON[t.mode] || ICON.peu}</span><div><div class="nm">${esc(t.name)}</div><div class="mt">${[fmtDate(t.date), t.dist ? fmtN(t.dist / 1000, 1) + ' km' : ''].filter(Boolean).join(' · ')}</div></div>${xBtn('tr', it.id)}</li>`; }
  if (it.t === 'g') { const g = st.groups.get(it.id); if (!g) return ''; return `<li data-qg="${esc(g.id)}"><span class="ico" style="color:var(--mute)">${ICON.llista}</span><div><div class="nm">${esc(g.nom)}</div><div class="mt">${esc(g.desc || '')}</div></div>${xBtn('g', it.id)}</li>`; }
  return '';
}
function renderUL(l) {
  if (!l) { st.page = {k: 'home'}; return renderReptes(); }
  const S = ulStats(l), sec = (t, h) => { const L = l.items.filter(x => x.t === t).map(ulItemLi).join(''); return L ? `<h3 class="reg">${h}</h3><ul class="list">${L}</ul>` : ''; };
  $('#p-reptes').innerHTML = `<button class="back" data-home>‹ Reptes</button>
    ${st.ulRen ? `<form id="ulRenF" class="ulnew"><input id="ulRenIn" value="${esc(l.nom)}" maxlength="60"><button class="btn" type="submit">Desa</button></form>` : `<div class="dhead"><div><h2>${esc(l.nom)}</h2><p><button class="linkb" type="button" data-ulren>Canvia el nom</button> · <button class="linkb" type="button" data-uldellist>${st.ulDelSure ? 'Segur? Toca per esborrar-la' : 'Esborra la llista'}</button></p></div>${S.np ? `<span class="num" data-gran>${S.nd}/${S.np}</span>` : ''}</div>`}
    ${cercador('qIn', 'Busca i afegeix: cims, rutes…', st.q)}<div id="qRes"></div>
    ${sec('p', 'Cims, colls i refugis') + sec('pl', 'Rutes per fer') + sec('tr', 'Activitats fetes') + sec('g', 'Reptes i travesses') || '<p class="hint">Encara és buida. Busca aquí dalt i toca ＋, o fes-ho des de la fitxa d\'un cim.</p>'}`;
  if (st.q) doSearch(st.q);
}
$('#p-reptes').addEventListener('keydown', e => { if (e.key !== 'Enter' || e.target.id !== 'qIn') return; e.preventDefault(); e.target.blur(); const b = $('#qRes > #qMon:first-child [data-qmon]'); if (b) b.click(); });
$('#p-reptes').addEventListener('input', e => { if (/^a[NGZL]$/.test(e.target.id)) { (st.actForm = st.actForm || {})[e.target.id] = e.target.value; return; } if (e.target.id !== 'qIn') return; st.q = e.target.value; clearTimeout(st.qT); st.qT = setTimeout(() => doSearch(st.q), 160); });
$('#p-reptes').addEventListener('submit', e => {
  e.preventDefault();
  if (e.target.id === 'ulNew') { const l = newList($('#ulName').value); st.page = {k: 'ulist', id: l.id}; st.q = ''; renderReptes(); setTimeout(() => $('#qIn')?.focus(), 50); }
  if (e.target.id === 'actF') {
    const v = id => ($('#' + id)?.value || '').trim(), n = v('aN'); if (!n) return toast('Posa-hi un nom', 2000);
    const it = {id: 'u' + newId(), n: n.slice(0, 120), g: v('aG').slice(0, 40), z: v('aZ').slice(0, 60)}; const l = v('aL'); if (/^https?:\/\//.test(l)) it.l = [l];
    if (st.actRef) it.p = st.actRef;
    if (st.actEd) { const v0 = st.groups.get(st.page.id).items.find(x => x.id === st.actEd) || {}; editInGroup(st.page.id, {...v0, p: undefined, l: undefined, ...it, id: st.actEd, ...(it.p || !v0.ll ? {} : {ll: v0.ll}), ...(v0.l && v0.l.length > 1 && it.l ? {l: [it.l[0], ...v0.l.slice(1)]} : {})}); } else addToGroup(st.page.id, it);
    toast(st.actEd ? 'Desada' : 'Afegida', 2000); st.actRef = null; st.q = ''; st.actForm = {}; st.actNou = false; st.actEd = null; renderReptes(); return;
  }
  if (e.target.id === 'ulRenF') { const l = st.ulists.find(x => x.id === st.page.id); if (l) { l.nom = $('#ulRenIn').value.trim().slice(0, 60) || l.nom; saveUL(); } st.ulRen = false; renderReptes(); }
});
/* buscador: noms de cims, colls i refugis (tota la base, al fil de fons), reptes, travesses, crestes, rutes per fer i activitats */
let qSeq = 0, paisN = null;
const REG = {ES56: 'Catalunya', ES52: 'Aragó', ES32: 'Navarra', ES59: 'País Basc', ES60: 'País Valencià', ES07: 'Illes Balears'};
const pais = c => { if (REG[c]) return REG[c]; try { return (paisN = paisN || new Intl.DisplayNames([LLENGUA], {type: 'region'})).of(c); } catch (e) { return c; } };
async function doSearch(q) {
  const box = $('#qRes'); if (!box) return;
  const n = nzs(q).trim(), seq = ++qSeq, add = st.page.k === 'ulist' ? st.page.id : null;
  const pg = st.page.k === 'grup' && st.groups.get(st.page.id), gadd = st.page.k === 'goals' || (pg && pg.edit && !pg.act), pick = pg && pg.edit && pg.act;
  if ($('#cercaDef')) $('#cercaDef').hidden = n.length >= 2;
  if (n.length < 2) { box.innerHTML = ''; return; }
  const llocs = !add && !gadd && !pick && !st.cat && st.page.k !== 'ulist'; let rows = [], altres = {}, PO = [];
  try { [{rows, al: altres}, PO] = await Promise.all([ask('search', {q: n}), llocs ? ask('pobles', {q: n}).catch(() => []) : []]); } catch (e) {}
  if (seq !== qSeq) return;
  const pts = []; for (const r of rows) { addPt(r); const p = st.pts.get(r[0]); if (p) pts.push(p); }
  for (const p of st.pts.values()) if (p.own && nzs(p.name).includes(n) && !pts.includes(p)) pts.unshift(p);
  const plus = (t, id) => add ? `<button type="button" class="addl" data-addit="${esc(t + '|' + id)}" aria-label="Afegeix a la llista">＋</button>` : '';
  const G = [...st.groups.values()].filter(g => !g.id.startsWith('ul:') && nzs(g.nom + ' ' + (g.desc || '')).includes(n)).slice(0, 8);
  const A = []; for (const g of st.groups.values()) if (g.act) for (const it of g.items) if (nzs(it.n + ' ' + (it.z || '')).includes(n)) A.push([g, it]);
  const PL = st.plans.filter(p => nzs(p.name).includes(n)).slice(0, 8);
  const TR = []; for (const t of st.meta.values()) { if (nzs(t.name).includes(n)) TR.push(t); if (TR.length >= 8) break; }
  const UL = add ? [] : st.ulists.filter(l => nzs(l.nom).includes(n));
  if (st.page.k === 'cerca' && st.cat) { const rt = st.cat === 'rt', z = a => { a.length = 0; }; z(UL); z(A); if (rt) z(pts); else { z(PL); z(TR); z(G); const q = pts.filter(p => p.k === st.cat); z(pts); pts.push(...q); } }
  const sec = (h, items) => items.length ? `<h4 class="qh">${h}</h4><ul class="list">${items.join('')}</ul>` : '';
  if (gadd || pick) { box.innerHTML = sec('Cims, colls i refugis', pts.slice(0, 25).map(p => rowLi(p, KIND[p.k]).replace(/<\/li>$/, (pick ? `<button type="button" class="addl" data-apick="${esc(p.id)}">Tria</button>` : ((st.page.k === 'goals' ? isGoal(p) : pg && pg.items.some(x => String(x.id) === p.id)) ? '<span class="addl in">✓</span>' : `<button type="button" class="addl" data-addit="${esc('p|' + p.id)}" aria-label="Afegeix">＋</button>`)) + '</li>'))) || '<p class="hint">No hi ha cap cim, coll o refugi amb aquest nom.</p>'; return; }
  const pobH = sec('Pobles', PO.map(([nom, al, la, lo, cc, e]) => `<li data-lloc="${la},${lo},13" data-nom="${esc(nom)}"><span class="ico" style="color:var(--mute)">${UI.mapa}</span><div><div class="nm">${esc(nom)}</div><div class="mt">${esc([al && `«${al}»`, pais(cc), e ? fmtN(e) + ' m' : ''].filter(Boolean).join(' · '))}</div></div></li>`)), pobDalt = PO.length && !pts.some(p => nzs(p.name) === n) && (PO[0][6] > 4 || !pts.some(p => nzs(p.name).startsWith(n)));
  box.innerHTML = (pobDalt ? pobH : '') + sec('Les meves llistes', UL.map(l => `<li data-ul="${esc(l.id)}"><span class="ico" style="color:var(--mute)">${ICON.llista}</span><div><div class="nm">${esc(l.nom)}</div></div></li>`))
    + sec('Cims, colls i refugis', pts.slice(0, 25).map(p => rowLi(p, KIND[p.k] + (altres[p.id] ? ` · «${altres[p.id]}»` : '')).replace(/<\/li>$/, plus('p', p.id) + '</li>')))
    + (pobDalt ? '' : pobH) + sec('Reptes i travesses', G.map(g => `<li data-qg="${esc(g.id)}"><span class="ico" style="color:var(--mute)">${ICON.llista}</span><div><div class="nm">${esc(g.nom)}</div><div class="mt">${esc(g.desc || '')}</div></div>${plus('g', g.id)}</li>`))
    + sec('Crestes, corredors i gel', A.slice(0, 8).map(([g, it]) => `<li data-qg="${esc(g.id)}"><span class="ico" style="color:var(--mute)">${ICON.alp}</span><div><div class="nm">${esc(it.n)}</div><div class="mt">${esc([it.g, it.z, g.nom].filter(Boolean).join(' · '))}</div></div></li>`))
    + sec('Rutes per fer', PL.map(p => `<li data-qplan="${esc(p.id)}"><span class="ico" style="color:var(--mute)">${ICON[menaDe(p)] || ICON.peu}</span><div><div class="nm">${esc(p.name)}</div><div class="mt">${fmtN(p.km, 1)} km</div></div>${plus('pl', p.id)}</li>`))
    + sec('Activitats fetes', TR.map(t => `<li data-qtrk="${esc(t.id)}"><span class="ico" style="color:var(--mute)">${ICON[t.mode] || ICON.peu}</span><div><div class="nm">${esc(t.name)}</div><div class="mt">${fmtDate(t.date)}</div></div>${plus('tr', t.id)}</li>`))
    || '<p class="hint">No hi ha res amb aquest nom.</p>';
  if (!add && !st.cat && navigator.onLine) box.insertAdjacentHTML(llocs && !PO.length && !pts.length ? 'afterbegin' : 'beforeend', `<div id="qMon"><button type="button" class="btn block" data-qmon="${esc(q.trim())}">Busca «${esc(q.trim())}» al món</button></div>`);
}
function loadActPts() {   // després de l'init del fil de fons
  const ids = []; for (const g of st.groups.values()) if (g.act) for (const it of g.items) if (it.p && !st.pts.has(it.p)) ids.push(it.p);
  if (ids.length) ask('rows', {ids}).then(rows => { for (const r of rows) if (r) addPt(r); invalidate('reptes'); }).catch(() => {});
}
/* llistes editables (cims amb esquís, crestes, corredors, gel…): el que hi afegeixes o treus tu, desat a part */
function linkPt(id, gid, on) {
  id = String(id); let a = st.inList.get(id); if (!a) st.inList.set(id, a = []);
  const i = a.indexOf(gid); if (on && i < 0) a.push(gid); if (!on && i >= 0) a.splice(i, 1);
  const p = st.pts.get(id); if (p) p.lists = a;
}
function applyAdds() {
  for (const [gid, a] of Object.entries(st.listAdds)) {
    const g = st.groups.get(gid); if (!g || !g.edit) continue;
    if (!g._base) g._base = g.items.slice();
    const del = new Set((a.del || []).map(String));
    for (const it of a.add || []) if (it.row) addPt(it.row);
    const old = g.items; { const ed = new Map((a.add || []).filter(x => x.ed).map(({row, ed, ...it}) => [String(it.id), it])), hi = new Set(g._base.map(x => String(x.id)));
      g.items = g._base.filter(it => !del.has(String(it.id))).map(it => ed.get(String(it.id)) || it).concat((a.add || []).filter(it => !del.has(String(it.id)) && !(it.ed && hi.has(String(it.id)))).map(({row, ed, ...it}) => it)); }
    if (!g.act) { for (const it of old) linkPt(it.id, gid, false); for (const it of g.items) linkPt(it.id, gid, true); }
  }
}
function addToGroup(gid, it) {
  const g = st.groups.get(gid); if (!g) return;
  const a = st.listAdds[gid] || (st.listAdds[gid] = {add: [], del: []}), id = String(it.id);
  if (g.items.some(x => String(x.id) === id)) return toast('Ja hi és', 2000);
  if (a.del.includes(id)) a.del = a.del.filter(x => x !== id); else a.add.push(it);
  applyAdds(); DB.set('listAdds', st.listAdds); rebuildCand(); marks.redraw(); requestCovers();
}
function editInGroup(gid, it) {
  const a = st.listAdds[gid] || (st.listAdds[gid] = {add: [], del: []}), id = String(it.id), v = JSON.parse(JSON.stringify({...it, ed: 1})), k = a.add.findIndex(x => String(x.id) === id);
  if (k >= 0) a.add[k] = v; else a.add.push(v); applyAdds(); DB.set('listAdds', st.listAdds); rebuildCand(); marks.redraw();
}
function delFromGroup(gid, id) {
  id = String(id); const a = st.listAdds[gid] || (st.listAdds[gid] = {add: [], del: []});
  if (a.add.some(x => String(x.id) === id)) { a.add = a.add.filter(x => String(x.id) !== id); if ((st.groups.get(gid)?._base || []).some(x => String(x.id) === id) && !a.del.includes(id)) a.del.push(id); } else if (!a.del.includes(id)) a.del.push(id);
  applyAdds(); DB.set('listAdds', st.listAdds); rebuildCand(); marks.redraw();
}
function listPts() { for (const l of st.ulists) for (const it of l.items) if (it.t === 'p' && it.row && !st.pts.has(it.id)) addPt(it.row); }
// d'una còpia: s'hi afegeix el que falta; el que ja hi ha al mòbil no es toca
async function restoreLists(d) {
  const has = new Set(st.ulists.map(l => l.id)); st.ulists = st.ulists.concat((d.ulists || []).filter(l => l && l.id && !has.has(l.id)));
  for (const [gid, b] of Object.entries(d.listAdds || {})) {
    const a = st.listAdds[gid]; if (!a) { st.listAdds[gid] = {add: b.add || [], del: b.del || []}; continue; }
    const ids = new Set(a.add.map(x => String(x.id))), del = new Set(a.del);
    a.add = a.add.concat((b.add || []).filter(x => !ids.has(String(x.id)) && !del.has(String(x.id))));
    a.del = [...new Set([...a.del, ...(b.del || []).filter(x => !ids.has(String(x)))])];
  }
  if (d.ordre && !Object.keys(st.ordre).length) { st.ordre = d.ordre; saveOrdre(); st.ulists = ordena('meves', st.ulists, l => 'ul:' + l.id); }
  st.actDone = Object.assign({}, d.actsDone || {}, st.actDone); if (Array.isArray(d.cxCor) && !ls.get('cxCor', []).length) ls.set('cxCor', d.cxCor);
  if (d.gelNotes && typeof d.gelNotes === 'object') { const N = ls.get('gelNotes', {}), V = new Set(['good', 'average', 'poor', 'no']); for (const [k, l] of Object.entries(d.gelNotes)) if (/^\d+$/.test(k) && Array.isArray(l)) { const te = N[k] = N[k] || []; for (const n of l) if (n && V.has(n.r) && /^\d{4}-\d\d-\d\d$/.test(n.d) && !te.some(x => x.d === n.d && x.r === n.r && x.t === n.t)) te.push({d: n.d, r: n.r, t: String(n.t || '').slice(0, 160)}); } ls.set('gelNotes', N); }
  if (d.pvr && typeof d.pvr === 'object') { const L = PV(); for (const [k, x] of Object.entries(d.pvr)) if (!L[k] && x && ['gr', 'h', 't', 'a', 'b', 'km', 'up', 'rt', 'rm', 'rkm', 'rup', 'f'].every(q => typeof x[q] === 'number') && RKS.includes(x.k)) L[k] = x; ls.set('pvr', L); }
  if (Array.isArray(d.obs)) await obTorna(d.obs, d.obsF);
  if (Array.isArray(d.gelEnl)) { const L = ls.get('gelEnl', []); for (const x of d.gelEnl) if (x && okUrl(x.u) && !L.some(y => y.u === x.u)) L.push({n: String(x.n || '').slice(0, 40), u: x.u}); ls.set('gelEnl', L); }
  for (const [id, g] of Object.entries(d.trekgeo || {})) if (!st.ugeo[id]) { await DB.set('trekgeo:' + id, g); st.ugeo[id] = {km: g.km, up: g.up}; }
  await Promise.all([DB.set('listAdds', st.listAdds), DB.set('actsDone', st.actDone), DB.set('trekgeoIds', st.ugeo)]);
  applyAdds(); listPts(); await saveUL(); rebuildCand(); marks.redraw(); requestCovers(); invalidate('reptes', 'perfer');
}
async function loadUserData() {
  DB.get('esb').then(e => { if (e) { st.esb = {...e, ...st.esb}; invalidate('perfer'); } }).catch(() => {});
  const [a, u, g, la, od] = await Promise.all(['actsDone', 'ulists', 'trekgeoIds', 'listAdds', 'ordre'].map(k => DB.get(k).catch(() => null)));
  st.actDone = a || {}; st.ulists = u || []; if (!ls.get('mcarp', false)) { ls.set('mcarp', true); for (const l of st.ulists) if (l.items.length && l.items.every(i => i.t === 'pl')) l.carp = true; DB.set('ulists', st.ulists); } st.ugeo = g || {}; st.listAdds = la || {}; st.ordre = od || {}; st.ulists = ordena('meves', st.ulists, l => 'ul:' + l.id);
  applyAdds();
  listPts();
  ulGroups();
  // punts de referència de crestes i corredors (són a la base del fil de fons)

}
function loadLists(L) {
  st.lists = L;
  for (const g of [...L.reptes, ...L.travesses]) { st.groups.set(g.id, g); for (const it of g.items) { const id = String(it.id); if (!st.inList.has(id)) st.inList.set(id, []); st.inList.get(id).push(g.id); } }
  st.noauto = new Set(L.noauto || []);
  for (const r of L.punts) addPt(r);
  for (const g of L.reptes) if (g.id.startsWith('apm-')) for (const it of g.items) st.apm.set(String(it.id), {reg: it.reg, c: it.apm});
  for (const g of st.groups.values()) for (const it of g.items) if (it.nom) { const p = st.pts.get(String(it.id)); if (p) p.name = it.nom; }
}
function mergeCustom() {
  for (const [id, p] of st.pts) if (p.own) st.pts.delete(id);
  for (const c of st.custom) st.pts.set(c.id, {id: c.id, name: c.name, k: c.k, ele: c.ele ? +c.ele : null, lat: c.lat, lon: c.lon, sub: '', lists: [], own: true});
  for (const m of Object.values(st.marks)) if (m.p) addPt(m.p);
  for (const r of Object.values(st.goals)) if (r) addPt(r);
}
// cims i colls de les llistes on vas passar a prop i no queda clar: es pregunten a Reptes
const perDir = () => (st.may || []).filter(([id, m]) => { const p = st.pts.get(id); return p && p.lists.length && !st.marks[id] && !st.auto.has(id) && !(isRoadCol(p) && m !== 'bici'); });   // els ports de carretera són per a la bici: a peu no es pregunten
function applyAuto(entries, pts, may) {
  st.may = may || [];
  for (const r of pts || []) addPt(r);
  st.auto = new Map(entries.map(([id, b, date, tid]) => [id, {bici: !!(b & 1), peu: !!(b & 2), esqui: !!(b & 4), date, tid}]));
}
const significant = p => p.lists.length || p.own || p.k === 'r' || (p.k === 'p' ? (p.ele || 0) >= 1000 : ((p.sub === 'road' || p.sub === 'final') && (p.ele || 0) >= 800) || (p.ele || 0) >= 1500);
const NONE = {bici: false, peu: false, esqui: false, any: false, auto: {bici: false, peu: false, esqui: false}, date: '', tid: null};
function done(p) {
  const m = st.marks[p.id], a = st.auto.get(p.id);
  if (!m && !a) return NONE;
  const au = {bici: !!a?.bici, peu: !!a?.peu, esqui: !!a?.esqui}, mm = m || {}, pick = k => k in mm ? mm[k] : au[k];
  const bici = pick('bici'), peu = pick('peu'), esqui = pick('esqui');
  return {bici, peu, esqui, any: bici || peu || esqui, auto: au, date: mm.date || a?.date || '', tid: a?.tid || null};
}
const isGoal = p => !!st.goals[p.id];

/* ---------- canvis de dades ---------- */
const tracksChanged = raf(() => {
  st.tracks = [...st.meta.values()].sort((a, b) => (b.time || '').localeCompare(a.time || ''));
  for (const t of st.tracks) t.year = (t.date || '').slice(0, 4) || '—';
  buildYears(); clearTimeout(st.ritT); st.ritT = setTimeout(() => { calcRitme(); invalidate('perfer', 'ajustos'); }, 200); invalidate('rutes', 'ajustos'); heat.redraw(); updateMini();
  if (st.wantFit && st.tracks.length) { st.wantFit = false; fitTracks(); }
  if (st.sel && !st.meta.has(st.sel)) selectTrack(null);
  requestCovers();
});
const dataChanged = raf(() => {
  st.ver++;
  rebuildCand(); invalidate('reptes', 'rutes'); updateMini(); requestSugg(); marks.redraw();
});
function rebuildCand() {
  const out = [];
  for (const p of st.pts.values()) if (p.lists.length || p.own || st.goals[p.id] || st.suggSet.has(p.id) || st.auto.has(p.id) || st.marks[p.id] || (hutT(p) && OV.huts)) out.push(p);
  st.cand = out;
}
function updateMini() {
  let c = 0, k = 0;
  for (const id of new Set([...st.auto.keys(), ...Object.keys(st.marks)])) { const p = st.pts.get(id); if (p && significant(p) && done(p).any) p.k === 'p' ? c++ : p.k === 'c' && p.sub !== 'final' && k++; }
  const km = st.tracks.reduce((a, t) => a + (t.dist || 0), 0) / 1000;
  const html = st.tracks.length ? `${fmtN(km)} km · <b>${c}</b> cims · <b>${k}</b> colls` : 'Afegeix activitats per començar';
  $('#mini').innerHTML = html; ls.set('mini', html);
}

/* ---------- mapa ---------- */
const lastView = ls.get('view', null);
const map = L.map('map', {minZoom: 3, zoomControl: false, worldCopyJump: false, zoomSnap: 0.5, wheelPxPerZoomLevel: 90}).setView(lastView ? lastView.c : [42.2, 1.6], lastView ? lastView.z : 8);
setTimeout(() => { if (self.VT) VT.neteja(1600); }, 25000);
map.on('moveend', () => ls.set('view', {c: [map.getCenter().lat, map.getCenter().lng], z: map.getZoom()}));
// carrega els trossos mentre arrossegues (no només quan aixeques el dit) i guarda'n més al voltant
const GRAN = (navigator.deviceMemory || 0) >= 6;   // mòbils amb prou memòria: tot el voltant carregat
const tileOpt = {updateWhenZooming: false, updateWhenIdle: false, updateInterval: 150, keepBuffer: GRAN ? 7 : 4};
const esri = 'Relleu © <a href="https://www.esri.com">Esri</a>';
const places = () => L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/Reference/World_Boundaries_and_Places/MapServer/tile/{z}/{y}/{x}', {...tileOpt, maxZoom: 18, attribution: 'Noms © Esri', pane: 'shadowPane'});
const BASES = {
  suau: {nom: 'Suau · per veure bé el heatmap', layers: () => [new SuauLayer({pane: 'tilePane', attribution: 'Mapa © <a href="https://openfreemap.org">OpenFreeMap</a> · © <a href="https://www.openmaptiles.org">OpenMapTiles</a> · © OpenStreetMap · relleu © <a href="https://mapterhorn.com/attribution">Mapterhorn</a>'})]},
  camins: {nom: 'OpenStreetMap · amb relleu i corbes de nivell', layers: () => [new SuauLayer({pane: 'tilePane', estil: 'camins', attribution: 'Camins © <a href="https://openstreetmap.us/our-work/tileservice/">OpenStreetMap US</a> · mapa © <a href="https://openfreemap.org">OpenFreeMap</a> · © OpenMapTiles · © OpenStreetMap · relleu © <a href="https://mapterhorn.com/attribution">Mapterhorn</a>'})]},
  topo: {nom: 'OpenTopoMap · tot el món (es pot baixar, zones petites)', layers: () => [offL(OTM, 'topo', 17, 'Mapa © <a href="https://opentopomap.org">OpenTopoMap</a> (CC-BY-SA) · © OpenStreetMap')]},
  topplus: {nom: 'TopPlusOpen · Alemanya detallat, resta d\'Europa simple (es pot baixar)', layers: () => [offL(TOPPLUS, 'topplus', 18, 'Mapa © <a href="https://www.bkg.bund.de">BKG</a> (dl-de/by-2-0)')]},
  ttc: {nom: 'TopoTresC · dificultat dels camins (es pot baixar)', layers: () => [offL(TTC, 'ttc', 17, 'Mapa © <a href="https://www.topotresc.com">TopoTresC</a> (CC BY-SA) · © OpenStreetMap · relleu ICGC i CNIG')]},
  ohm: {nom: 'OpenHikingMap (senders)', layers: () => [L.tileLayer('https://tile.openmaps.fr/openhikingmap/{z}/{x}/{y}.png', {...tileOpt, maxZoom: 18, maxNativeZoom: 17, attribution: '<a href="https://wiki.openstreetmap.org/wiki/OpenHikingMap">© OpenHikingMap</a> <a href="https://openmaps.fr/donate">❤ Donatiu</a> <a href="https://www.openstreetmap.org/copyright">© OpenStreetMap</a>'})]},
  freemap: {nom: 'Freemap Outdoor · Europa (es pot baixar, zones petites)', layers: () => [offL(FREEMAP, 'freemap', 18, 'Mapa © <a href="https://www.freemap.sk">Freemap Slovakia</a> · © OpenStreetMap')]},
  wrk: {nom: 'Wanderreitkarte · Europa (es pot baixar, zones petites)', layers: () => [offL(WRK, 'wrk', 18, '<a href="https://www.wanderreitkarte.de">Hiking/Riding Map</a> · © OpenStreetMap')]},
  // Tirol del Sud / Alto Adige (Dolomites del nord): mapa i ortofoto oficials de la Província de Bolzano, dades obertes; fora, OpenTopoMap
  bz: {nom: 'Alto Adige · Dolomites (es pot baixar)', layers: () => [L.tileLayer(OTM, {...tileOpt, maxZoom: 18, maxNativeZoom: 17, attribution: '© OpenTopoMap (CC-BY-SA) · © OpenStreetMap'}), new OffLayer(BZ, {...tileOpt, minZoom: 9, maxZoom: 19, maxNativeZoom: navigator.onLine ? 18 : Math.min(18, OFF.maxZ), bounds: BZB, offSrc: 'bz', attribution: 'Mapa © <a href="https://geoservices.buergernetz.bz.it">Provincia di Bolzano</a> (CC0)'})]},
  bzorto: {nom: 'Ortofoto Alto Adige 2023 (es pot baixar)', layers: () => [L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}', {...tileOpt, maxZoom: 18, attribution: 'Imatges © Esri'}), new OffLayer(BZ_O, {...tileOpt, minZoom: 9, maxZoom: 19, maxNativeZoom: navigator.onLine ? 19 : Math.min(19, OFF.maxZ), bounds: BZB, offSrc: 'bzorto', attribution: 'Ortofoto 2023 © <a href="https://geoservices.buergernetz.bz.it">Provincia di Bolzano</a> (CC BY 4.0)'}), places()]},
  swiss: {nom: 'swisstopo · Suïssa (es pot baixar)', layers: () => [offL(SWISS, 'swiss', 18, 'Mapa © <a href="https://www.swisstopo.admin.ch">swisstopo</a>')]},
  fosc: {nom: 'Relleu fosc (només ombres)', layers: () => [L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/Elevation/World_Hillshade_Dark/MapServer/tile/{z}/{y}/{x}', {...tileOpt, maxNativeZoom: 15, maxZoom: 18, attribution: esri}), places()]},
  icgc: {nom: 'ICGC topogràfic (es pot baixar)', layers: () => [offL(ICGC_T, 'icgc', 18, '© <a href="https://www.icgc.cat">ICGC</a>')]},
  ign: {nom: 'Topogràfic IGN (es pot baixar)', layers: () => [offL(IGN_ES, 'ign', 17, 'Mapa © <a href="https://www.ign.es">IGN España</a> (CC BY 4.0)', true), offL(IGN_FR, 'ign', 17, '© <a href="https://www.ign.fr">IGN France</a>', true)]},
  // l'última imatge sense núvols de Sentinel-2, muntada al mòbil. De molt lluny, on caldrien desenes d'imatges, la d'Esri
  sat: {nom: 'Satèl·lit recent · Copernicus', layers: () => [L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}', {...tileOpt, maxZoom: 9, attribution: 'Imatges © Esri'}), new SlopeLayer({updateWhenZooming: false, updateInterval: 200, keepBuffer: 1, pane: 'tilePane', kind: 'foto', minZoom: 6, maxZoom: 18, maxNativeZoom: 14, attribution: 'Conté dades Copernicus Sentinel'}), places()]},
  orto: {nom: 'Satèl·lit detallat (Esri, sense data)', layers: () => [L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}', {...tileOpt, maxZoom: 18, attribution: 'Imatges © Esri'}), places()]},
  pnoa: {nom: 'Ortofoto IGN (Espanya i França) (es pot baixar)', layers: () => [offL(PNOA, 'pnoa', 19, 'Ortofoto PNOA © <a href="https://www.ign.es">IGN España</a> (CC BY 4.0)', true), offL(ORTHO_FR, 'pnoa', 19, 'Ortophotos © <a href="https://www.ign.fr">IGN France</a>', true), places()]},
  icgcorto: {nom: 'Ortofoto ICGC (Catalunya) (es pot baixar)', layers: () => [offL(ICGC_O, 'icgcorto', 19, '© <a href="https://www.icgc.cat">ICGC</a>')]},
  ignbase: {nom: 'IGN Base (Espanya) (es pot baixar)', layers: () => [offL(IGN_BASE, 'ignbase', 18, 'Mapa © <a href="https://www.ign.es">IGN España</a> (CC BY 4.0)')]},
  planfr: {nom: 'Plan IGN (França) (es pot baixar)', layers: () => [offL(IGN_FR, 'planfr', 18, '© <a href="https://www.ign.fr">IGN France</a>')]},
  icgcstd: {nom: 'ICGC estàndard (es pot baixar)', layers: () => [offL(ICGC_S, 'icgcstd', 18, '© <a href="https://www.icgc.cat">ICGC</a>')]},
  esritopo: {nom: 'Topogràfic Esri', layers: () => [L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/World_Topo_Map/MapServer/tile/{z}/{y}/{x}', {...tileOpt, maxZoom: 18, attribution: 'Mapa © Esri'})]},
  cyclosm: {nom: 'CyclOSM (bici)', layers: () => [L.tileLayer('https://{s}.tile-cyclosm.openstreetmap.fr/cyclosm/{z}/{x}/{y}.png', {...tileOpt, subdomains: 'abc', maxZoom: 18, attribution: '<a href="https://www.cyclosm.org">CyclOSM</a> · © OpenStreetMap'})]},
  osm: {nom: 'OpenStreetMap clàssic (el d\'osm.org)', layers: () => [L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {...tileOpt, maxZoom: 19, attribution: '© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'})]},
};
/* mapes sense connexió: trossos de mapa desats al mòbil (Cache API), funciona igual a la web i a l'APK */
const IGN_ES = 'https://www.ign.es/wmts/mapa-raster?layer=MTN&style=default&tilematrixset=GoogleMapsCompatible&Service=WMTS&Request=GetTile&Version=1.0.0&Format=image/jpeg&TileMatrix={z}&TileCol={x}&TileRow={y}';
const IGN_FR = 'https://data.geopf.fr/wmts?SERVICE=WMTS&REQUEST=GetTile&VERSION=1.0.0&LAYER=GEOGRAPHICALGRIDSYSTEMS.PLANIGNV2&STYLE=normal&TILEMATRIXSET=PM&TILEMATRIX={z}&TILECOL={x}&TILEROW={y}&FORMAT=image/png';
const OFF = {cache: 'ric-offline', set: new Set(), idx: {}, job: null, maxZ: 15};
const DEMU = 'https://s3.amazonaws.com/elevation-tiles-prod/terrarium/{z}/{x}/{y}.png';
const MTHU = 'https://tiles.mapterhorn.com/{z}/{x}/{y}.webp';   // relleu detallat, per al pendent i el risc sense connexió
const ICGC_T = 'https://geoserveis.icgc.cat/servei/catalunya/mapa-base/wmts/topografic/MON3857NW/{z}/{x}/{y}.png';
const TTC = 'https://api.topotresc.com/tiles/{z}/{x}/{y}.png';
const OTM = 'https://tile.opentopomap.org/{z}/{x}/{y}.png';
const BZ = 'https://geoservices.buergernetz.bz.it/mapproxy/root/wmts/p_bz-BaseMap:Basemap-Standard/EPSG_3857/{z}/{x}/{y}.jpeg';
const BZ_O = 'https://geoservices.buergernetz.bz.it/mapproxy/root/wmts/p_bz-Orthoimagery:Aerial-2023-RGB/EPSG_3857/{z}/{x}/{y}.png';
const BZB = [[46.21, 10.38], [47.1, 12.48]];
const FREEMAP = 'https://outdoor.tiles.freemap.sk/{z}/{x}/{y}';
const WRK = 'https://topo.wanderreitkarte.de/topo/{z}/{x}/{y}.png';
const SWISS = 'https://wmts.geo.admin.ch/1.0.0/ch.swisstopo.pixelkarte-farbe/default/current/3857/{z}/{x}/{y}.jpeg';
const TOPPLUS = 'https://sgx.geodatenzentrum.de/wmts_topplus_open/tile/1.0.0/web/default/WEBMERCATOR/{z}/{y}/{x}.png';
const ICGC_S = 'https://geoserveis.icgc.cat/servei/catalunya/mapa-base/wmts/estandard/MON3857NW/{z}/{x}/{y}.png';
const ICGC_O = 'https://geoserveis.icgc.cat/servei/catalunya/mapa-base/wmts/orto/MON3857NW/{z}/{x}/{y}.png';
const IGN_BASE = 'https://www.ign.es/wmts/ign-base?layer=IGNBaseTodo&style=default&tilematrixset=GoogleMapsCompatible&Service=WMTS&Request=GetTile&Version=1.0.0&Format=image/png&TileMatrix={z}&TileCol={x}&TileRow={y}';
const PNOA = 'https://www.ign.es/wmts/pnoa-ma?layer=OI.OrthoimageCoverage&style=default&tilematrixset=GoogleMapsCompatible&Service=WMTS&Request=GetTile&Version=1.0.0&Format=image/jpeg&TileMatrix={z}&TileCol={x}&TileRow={y}';
const ORTHO_FR = 'https://data.geopf.fr/wmts?SERVICE=WMTS&REQUEST=GetTile&VERSION=1.0.0&LAYER=ORTHOIMAGERY.ORTHOPHOTOS&STYLE=normal&TILEMATRIXSET=PM&TILEMATRIX={z}&TILECOL={x}&TILEROW={y}&FORMAT=image/jpeg';
// mapes que es poden desar al mòbil (els servidors ho permeten); OpenTopoMap i OpenStreetMap no ho permeten
const DL = {
  ign: {nom: 'Topogràfic IGN (Espanya i França)', urls: [IGN_ES, IGN_FR], conc: 8},
  // OpenTopoMap el fan voluntaris: deixen fer-lo servir en apps si no s'hi fan baixades massives → només rutes i zones petites, i a poc a poc
  topo: {nom: 'OpenTopoMap (tot el món, rutes i zones petites)', urls: [OTM], max: 2500, conc: 2},
  topplus: {nom: 'TopPlusOpen (Alemanya; la resta d\'Europa, simple)', urls: [TOPPLUS]},
  // Freemap: gratuït però demanen no carregar-los; Wanderreitkarte: baixades fins al zoom 15, d'un en un i sense córrer
  freemap: {nom: 'Freemap Outdoor (Europa, zones petites)', urls: [FREEMAP], max: 2500, conc: 1},
  wrk: {nom: 'Wanderreitkarte (Europa, zones petites)', urls: [WRK], max: 2500, conc: 1, delay: 200},
  swiss: {nom: 'swisstopo (Suïssa)', urls: [SWISS]},
  bz: {nom: 'Alto Adige · Dolomites del nord (Itàlia)', urls: [BZ], conc: 2},
  bzorto: {nom: 'Ortofoto Alto Adige (Itàlia)', urls: [BZ_O], conc: 2},
  ttc: {nom: 'TopoTresC (Pirineu i Catalunya, amb la dificultat dels camins)', urls: [TTC]},
  icgc: {nom: 'ICGC topogràfic (Catalunya)', urls: [ICGC_T], conc: 8},
  icgcstd: {nom: 'ICGC estàndard (Catalunya)', urls: [ICGC_S], conc: 8},
  ignbase: {nom: 'IGN Base (Espanya)', urls: [IGN_BASE], conc: 8},
  planfr: {nom: 'Plan IGN (França)', urls: [IGN_FR], conc: 8},
  pnoa: {nom: 'Ortofoto IGN (Espanya i França)', urls: [PNOA, ORTHO_FR], conc: 8},
  icgcorto: {nom: 'Ortofoto ICGC (Catalunya)', urls: [ICGC_O], conc: 8},
};
/* L'IGN són dos servidors, l'espanyol i el francès. Abans cada tros es demanava a tots dos, i a la meitat dels casos un responia
   «no existeix» (mesurat: 150 de 300 peticions, i 1,4 s per veure un lloc nou contra 0,2 s de l'ICGC). Ara només al que toca;
   si la frontera el travessa, a tots dos, i el francès es retalla per la ratlla. El retall cal perquè fora del seu país cada servidor
   omple el mapa amb un relleu borrós, sense corbes ni noms, que tapava el bo (tota la vall de Núria, per exemple).
   FRONT: vora nord d'Espanya (amb Andorra al costat francès) i Llívia, d'OpenStreetMap, amb un error de menys de 10 m. */
const FR_ = (() => {
  const dec = s => { const X = [], Y = []; let i = 0, a = 0, o = 0; const n = () => { let v = 0, k = 0, c; do { c = s.charCodeAt(i++) - 63; v |= (c & 31) << k; k += 5; } while (c >= 32); return v & 1 ? ~(v >> 1) : v >> 1; }; while (i < s.length) { a += n(); o += n(); const q = Math.sin(a / 1e5 * Math.PI / 180); X.push(o / 36e6 + .5); Y.push(.5 - Math.log((1 + q) / (1 - q)) / (4 * Math.PI)); } return [X, Y]; };
  const m = (la, lo) => { const q = Math.sin(la * Math.PI / 180); return [lo / 360 + .5, .5 - Math.log((1 + q) / (1 - q)) / (4 * Math.PI)]; };
  const [X, Y] = dec(self.FRONT[0]), n = X.length, A = [m(62, -20), m(44, -20), m(44, -2.2), m(43.4, -1.79)], Z = [m(42.43, 3.5), m(38, 6), m(38, 30), m(62, 30)];
  const R = [[...A.map(p => p[0]), ...X, ...Z.map(p => p[0])], [...A.map(p => p[1]), ...Y, ...Z.map(p => p[1])]], L = dec(self.FRONT[1]);
  return {rings: [R, L], n};
})();
const creua = new Map();
// 'fr', 'es' o 'mig' (la frontera passa per dins del tros)
function ignPais(z, x, y) {
  const k = z + '/' + x + '/' + y, h = creua.get(k); if (h) return h;
  const N = 2 ** z, w = x / N, e = (x + 1) / N, t = y / N, b = (y + 1) / N, cx = (w + e) / 2, cy = (t + b) / 2; let din = false, r = '';
  if (cx < .5097) { if (b < 0.3635) return 'fr'; if (t > 0.3706) return 'es'; }   // lluny de la frontera (44° i 42,2°)
  for (const [X, Y] of FR_.rings) for (let i = 0, j = X.length - 1; i < X.length; j = i++) {
    const a = X[j], c = Y[j], u = X[i], v = Y[i];
    if (!r && !((a < w && u < w) || (a > e && u > e) || (c < t && v < t) || (c > b && v > b))) { if (Math.abs(u - a) < .003) r = 'mig'; else { const f = (p, q) => (u - a) * (q - c) - (v - c) * (p - a), s = [f(w, t), f(e, t), f(w, b), f(e, b)]; if (Math.min(...s) < 0 && Math.max(...s) > 0) r = 'mig'; } }
    if ((c > cy) !== (v > cy) && cx < (u - a) * (cy - c) / (v - c) + a) din = !din;
  }
  r = r || (din ? 'fr' : 'es'); if (creua.size > 6000) creua.clear(); creua.set(k, r); return r;
}
// deixa del tros francès només el que és a França o Andorra
async function retalla(b, c) {
  const bmp = await createImageBitmap(b), cv = document.createElement('canvas'), S = bmp.width, N = 2 ** c.z * S, x0 = c.x * S, y0 = c.y * S; cv.width = cv.height = S;
  const g = cv.getContext('2d'); g.beginPath();
  for (const [X, Y] of FR_.rings) { for (let i = 0; i < X.length; i++) { const px = X[i] * N - x0, py = Y[i] * N - y0; i ? g.lineTo(px, py) : g.moveTo(px, py); } g.closePath(); }
  g.clip('evenodd'); g.drawImage(bmp, 0, 0); return new Promise(r => cv.toBlob(v => r(v || b), 'image/png'));
}
const AND_ = (z, x, y) => { const N = 2 ** z, lo = (x + .5) / N * 360 - 180, la = Math.atan(Math.sinh(Math.PI * (1 - 2 * (y + .5) / N))) * 180 / Math.PI; return lo > 1.4 && lo < 1.8 && la > 42.42 && la < 42.67; };
const FRS = new Set([IGN_FR, ORTHO_FR]), ESS = new Set([IGN_ES, PNOA]);
const toca = (u, z, x, y) => FRS.has(u) ? ignPais(+z, +x, +y) !== 'es' : ESS.has(u) ? ignPais(+z, +x, +y) !== 'fr' || AND_(+z, +x, +y) : true;
const tileUrls = (k, src = 'ign') => { const [z, x, y] = k.split('/'), D = (DL[src] || DL.ign).urls; return [...(D.length > 1 ? D.filter(u => toca(u, z, x, y)) : D), ...(z === '12' ? [DEMU, MTHU] : [])].map(u => u.replace('{z}', z).replace('{x}', x).replace('{y}', y)); };
const offL = (url, src, nat, attribution, dos) => new OffLayer(url, {...tileOpt, dos: !!dos, maxZoom: Math.max(18, nat), maxNativeZoom: navigator.onLine ? nat : Math.min(nat, OFF.maxZ), offSrc: src, attribution});
const regSrc = r => r.src || 'ign';
const regId = (pid, src) => src === 'ign' ? pid : pid + '@' + src;
const planRegs = pid => Object.entries(OFF.idx).filter(([id]) => id === pid || id.startsWith(pid + '@'));
// on arriba cada mapa: per no baixar-ne un que allà no té res (p. ex. TopoTresC als Alps)
const PIR = [[40.4, -2.2], [43.5, 3.4]], CATB = [[40.5, .1], [42.95, 3.4]], ESFR = [[27, -18.5], [51.2, 6.95]];
const COB = {freemap: [[34, -25], [72, 45]], wrk: [[34, -25], [72, 45]], ttc: PIR, icgc: CATB, icgcstd: CATB, icgcorto: CATB, ign: ESFR, pnoa: ESFR, ignbase: [[27, -18.5], [43.85, 4.4]], planfr: [[41.3, -5.2], [51.2, 7.75]], swiss: [[45.8, 5.9], [47.85, 10.5]], bz: BZB, bzorto: BZB, topplus: [[47.2, 5.8], [55.1, 15.1]]};
const cobreix = (k, bb) => { const c = COB[k]; return !c || (bb.getSouth() >= c[0][0] && bb.getWest() >= c[0][1] && bb.getNorth() <= c[1][0] && bb.getEast() <= c[1][1]); };
const planBB = pl => pl._bb || (pl._bb = L.latLngBounds((pl.polys || []).flatMap(p => RIC.decode3(p).map(q => [q[0], q[1]]))));
const dlBB = () => { const pl = tab === 'perfer' && st.plan && planById(st.plan); return pl && pl.polys && pl.polys.length ? planBB(pl) : map.getBounds(); };
const dlSrc = (bb = dlBB()) => [st.dlPick, st.base, ls.get('dlSrc'), 'icgc', 'ign', 'swiss', 'bz', 'topo'].find(k => DL[k] && cobreix(k, bb));
document.addEventListener('change', e => {
  if (!e.target.classList?.contains('dlsrc')) return;
  st.dlPick = e.target.value; ls.set('dlSrc', st.dlPick); st.areaSure = false;
  const pl = st.plan && planById(st.plan), el = $('#offBox'); if (pl && el) el.innerHTML = offlineHtml(pl);
});
const dlSelect = () => `<select class="dlsrc" aria-label="Mapa a baixar">${Object.entries(DL).filter(([k]) => cobreix(k, dlBB())).map(([k, d]) => `<option value="${k}"${k === dlSrc() ? ' selected' : ''}>${esc(d.nom)}</option>`).join('')}</select>`;
// sense connexió: el mapa de fons ha de ser un dels que s'han desat
// el mapa baixat que té el lloc que mires; si cap no el té, res (abans agafava el primer de la llista, encara que fos d'una altra serralada)
function offBase() {
  if (st.base === 'sat') { const c = map.getCenter(); if (FP.te(c.lat, c.lng)) return 'sat'; }
  const have = [...new Set(Object.values(OFF.idx).filter(r => r.keys.length).map(regSrc))], N = 2 ** 13, c = map.getCenter(), q = Math.sin(c.lat * Math.PI / 180);
  const k = '|13/' + Math.floor((c.lng + 180) / 360 * N) + '/' + Math.floor((.5 - Math.log((1 + q) / (1 - q)) / (4 * Math.PI)) * N), te = have.filter(b => OFF.set.has(b + k));
  const pk = PK.te(c.lat, c.lng); if (pk && (st.base === 'camins' || st.base === 'suau')) return st.base;
  return te.includes(st.base) ? st.base : te[0] || (pk ? 'camins' : null);
}
/* mapes propis: qualsevol adreça de trossos XYZ (com a OsmAnd o Locus). Només per mirar, no per baixar:
   cada servidor té les seves condicions */
const CUST = ls.get('custBases', []);
const PHOTO = new Set(['sat', 'orto', 'pnoa', 'icgcorto', 'bzorto']);
const nomBase = k => (BASES[k]?.nom || k).replace(/ \(es pot baixar[^)]*\)/, '').replace(/^Suau.*/, 'Suau').replace(/^OpenStreetMap · amb.*/, 'OpenStreetMap');
function baseGroups() {
  const AM = alMobil(), nx = senseXarxa(), G = [['Al mòbil, aquí', k => AM.aqui.has(k)], ...[['', k => k === 'suau' || k === 'camins'], ['Es poden baixar (sense connexió)', k => DL[k] && !PHOTO.has(k)], ['Fotos aèries', k => PHOTO.has(k)], ['Només en línia', k => k !== 'suau' && k !== 'camins' && !DL[k] && !PHOTO.has(k) && !k.startsWith('c_')], ['Els teus mapes', k => k.startsWith('c_')]].map(([t, f]) => [t, k => !AM.aqui.has(k) && f(k)])];
  return G.map(([t, f]) => { const ks = Object.keys(BASES).filter(f); if (!ks.length) return '';
    return `${t ? `<h5 class="bgh">${t}</h5>` : ''}<div class="bases">${ks.map(k => `<button type="button" data-base="${k}" class="${k === st.base ? 'on' : ''}${AM.aqui.has(k) ? ' mob' : nx ? ' no' : ''}"><i class="es${destacats().includes(k) ? ' si' : ''}" data-estrella="${k}" role="button" aria-label="${destacats().includes(k) ? 'Treu-lo de dalt' : 'Posa\'l a dalt'}">${UI.estrella}</i><span>${esc(nomBase(k))}${AM.lluny.has(k) && !AM.aqui.has(k) ? '<small>Al mòbil, en una altra zona</small>' : ''}</span>${k.startsWith('c_') ? ` <i data-custdel="${k.slice(2)}" aria-label="Treu">✕</i>` : ''}</button>`).join('')}</div>`; }).join('');
}
function addCustBases() {
  for (const k of Object.keys(BASES)) if (k.startsWith('c_')) delete BASES[k];
  for (const c of CUST) BASES['c_' + c.id] = {nom: c.nom, own: true, layers: () => [L.tileLayer(c.url, {...tileOpt, maxZoom: 19, maxNativeZoom: c.z || 18, subdomains: 'abc', attribution: esc(c.nom)})]};
}
/* Mapes que mires: es desen a la memòria del mòbil perquè la segona vegada surtin a l'instant i amb poca cobertura.
   A la web ho fa el service worker; a l'APK (i si no n'hi ha) ho fem aquí. Límit ~4.000 trossos; els més vells se'n van. */
const RC = {name: 'ric-tiles', n: 0, nocors: new Set(), get on() { return !!self.caches && (!!window.Capacitor?.isNativePlatform?.() || !navigator.serviceWorker?.controller); }};
async function rcTrim() { try { const c = await caches.open(RC.name), k = await c.keys(); if (k.length > 9000) for (const r of k.slice(0, k.length - 7800)) await c.delete(r); } catch (e) {} }
function posa(tile, b) { return new Promise(f => { const u = URL.createObjectURL(b), fi = ok => { URL.revokeObjectURL(u); f(ok); }; tile.addEventListener('load', () => fi(true), {once: true}); tile.addEventListener('error', () => fi(false), {once: true}); tile.src = u; }); }
function showBlob(tile, b) {
  const c = tile._tall; if (!c) return posa(tile, b);
  if (c.orto && b.size < 1800) tile.style.visibility = 'hidden';   // foto francesa en blanc: no hi ha imatge, es deixa veure la de sota
  if (ignPais(c.z, c.x, c.y) !== 'mig') return posa(tile, b);
  return retalla(b, c).then(v => posa(tile, v), () => posa(tile, b));
}
const CORS_OK = new Set(), senseCors = new Map();
const espera = ms => new Promise(r => setTimeout(r, ms));
function demana(url, ms, cache = 'default') { const ac = new AbortController(), t = setTimeout(() => ac.abort(), ms); return fetch(url, {mode: 'cors', credentials: 'omit', cache, signal: ac.signal}).then(async r => ({ok: r.ok, st: r.status, b: r.ok ? await r.blob() : null})).finally(() => clearTimeout(t)); }
/* de tant en tant un servidor es queda penjat amb un sol tros. Si als 3 segons no ha contestat, es demana un altre cop en paral·lel i val el primer que arribi */
async function demanaDos(url) {
  const a = demana(url, 15000), r = await Promise.race([a.catch(() => null), espera(3000).then(() => 'lent')]); if (r !== 'lent') return r;
  const bo = p => p.then(x => { if (!x.ok) throw x; return x; }); return Promise.any([bo(a), bo(demana(url, 12000, 'no-store'))]).catch(() => null);
}
/* ---------- cap forat al mapa ----------
   Un tros que no arriba no es dona mai per perdut: mentrestant es veu el del zoom del costat, ampliat o reduït, i es torna a demanar cada cop més espaiat
   (i de seguida si torna la xarxa, si tornes a l'app o si mous el mapa). Abans, al quart error el tros es quedava buit fins que feies zoom. */
const dormen = new Set();
const dorm = ms => new Promise(f => { const o = {t: Date.now(), f: () => { clearTimeout(k); dormen.delete(o); f(); }}, k = setTimeout(o.f, ms); dormen.add(o); });
const desperta = ja => { const a = Date.now(); for (const o of [...dormen]) if (ja || a - o.t > 3000) o.f(); };
addEventListener('online', () => setTimeout(() => desperta(true), 800)); document.addEventListener('visibilitychange', () => { if (!document.hidden) desperta(); });
const BUIT = 'data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7';
// un tros es dona per posat el primer cop que té imatge; si després en ve una de millor, es canvia sense tornar-lo a amagar
function trosImg(lay, done) {
  const tile = document.createElement('img'); tile.alt = ''; tile.setAttribute('role', 'presentation');
  tile.addEventListener('load', () => { if (tile._fet) return; tile._fet = true; done(null, tile); }); return tile;
}
const imatge = url => new Promise(f => { const i = new Image(), k = setTimeout(() => { i.src = ''; f(false); }, 15000); i.onload = () => { clearTimeout(k); f(true); }; i.onerror = () => { clearTimeout(k); f(false); }; i.src = url; });
// el tros del zoom d'abans ampliat o, si no hi és, els quatre del zoom següent reduïts: el que ja tinguis desat
async function pare(tile, lay, c, encara = () => true) {
  if (!lay || !c || !self.caches) return false;
  const O = await caches.open(OFF.cache), R = await caches.open(RC.name), u = (z, x, y) => L.Util.template(lay._url, {...lay.options, r: '', s: lay._getSubdomain({x, y}), z, x, y});
  const bmp = async (z, x, y) => { const a = u(z, x, y), h = await O.match(a) || await R.match(a); if (!h) return null; try { return await createImageBitmap(await h.blob()); } catch (e) { return null; } };
  const cv = document.createElement('canvas'), cx = cv.getContext('2d'); cv.width = cv.height = 256; cx.imageSmoothingQuality = 'high'; let hi = false;
  for (let d = 1; d <= 5 && c.z - d >= 4 && !hi; d++) {
    const px = c.x >> d, py = c.y >> d, b = await bmp(c.z - d, px, py); if (!b) continue;
    const n = b.width / 2 ** d; cx.drawImage(b, (c.x - px * 2 ** d) * n, (c.y - py * 2 ** d) * n, n, n, 0, 0, 256, 256); hi = true;
  }
  if (!hi && c.z < (lay.options.maxNativeZoom ?? lay.options.maxZoom ?? 18)) for (let k = 0; k < 4; k++) { const b = await bmp(c.z + 1, c.x * 2 + (k & 1), c.y * 2 + (k >> 1)); if (b) { cx.drawImage(b, (k & 1) * 128, (k >> 1) * 128, 128, 128); hi = true; } }
  if (!hi) return false; if (!encara()) return true;
  // en PNG: les capes transparents (noms, camins marcats) han de seguir sent transparents. En JPEG sortien com un quadrat negre
  const b = await new Promise(r => cv.toBlob(r, 'image/png')); if (!encara()) return true; if (!b) return false;
  tile.dataset.pare = '1'; showBlob(tile, b); return true;
}
async function loadTile(tile, url, lay, c) {
  let host = ''; try { host = new URL(url).host; } catch (e) {}
  let C = null; try { if (RC.on) C = await caches.open(RC.name); } catch (e) {}
  if (C) { const hit = await C.match(url).catch(() => null); if (hit) { const b = await hit.blob(); if (await showBlob(tile, b)) return; C.delete(url).catch(() => {}); } }   // si el que hi ha desat està malmès, es torna a demanar
  let bo = false, amp = null; const amplia = () => amp || (amp = pare(tile, lay, c, () => !bo).catch(() => false).then(v => { if (!v) amp = null; return v; })), viu = () => tile.isConnected;
  const T = setTimeout(amplia, navigator.onLine ? 500 : 0), posat = () => { bo = true; clearTimeout(T); delete tile.dataset.pare; };
  for (let n = 0; ; n++) {
    if (n) { await dorm(([700, 2000, 5000, 10000, 20000][n - 1] || 40000) * (.85 + Math.random() * .3)); if (!viu()) break; }
    if (!navigator.onLine || document.hidden) { await amplia(); continue; }
    if (!C || RC.nocors.has(host)) { const u = n ? url + (url.includes('?') ? '&' : '?') + 'r=' + n : url; if (await imatge(u)) { posat(); tile.src = u; return; } await amplia(); continue; }
    let r = null; try { r = await demanaDos(url); } catch (e) {}
    if (r && r.ok) {
      const ab = bo; bo = true; if (await showBlob(tile, r.b)) { posat(); CORS_OK.add(host); if (/^image\//.test(r.b.type) && r.b.size > 200) { C.put(url, new Response(r.b, {headers: {'content-type': r.b.type}})).catch(() => {}); if (++RC.n % 250 === 0) rcTrim(); } return; }
      bo = ab;
    }
    if (!viu()) break; await amplia();
    if (r && r.st >= 400 && r.st < 500 && ![401, 403, 408, 418, 429].includes(r.st)) { clearTimeout(T); if (!tile._fet) tile.src = BUIT; return; }   // allà el mapa no hi arriba: no cal insistir
    // un servidor que mai no ha respost pot ser que no deixi llegir els trossos: es prova com a imatge normal
    if (!r && !CORS_OK.has(host) && navigator.onLine && await imatge(url)) { const v = (senseCors.get(host) || 0) + 1; senseCors.set(host, v); if (v >= 4 && !CORS_OK.has(host)) RC.nocors.add(host); posat(); tile.src = url; return; }
  }
  clearTimeout(T);
}
L.TileLayer.prototype.createTile = function (c, done) { const tile = trosImg(this, done); loadTile(tile, this.getTileUrl(c), this, c); return tile; };
const OffLayer = L.TileLayer.extend({
  // als mapes de dos països, no es demana res al servidor que no té aquell tros
  _isValidTile(c) { return L.TileLayer.prototype._isValidTile.call(this, c) && (!this.options.dos || toca(this._url, c.z, c.x, c.y)); },
  createTile(c, done) {
    const tile = trosImg(this, done), url = this.getTileUrl(c);
    if (this.options.dos && FRS.has(this._url)) tile._tall = {z: c.z, x: c.x, y: c.y, orto: this._url === ORTHO_FR};
    if (OFF.set.has((this.options.offSrc || 'ign') + '|' + c.z + '/' + c.x + '/' + c.y) && self.caches) {
      caches.open(OFF.cache).then(ca => ca.match(url)).then(r => r ? r.blob() : null).then(async b => { if (!b || !await showBlob(tile, b)) loadTile(tile, url, this, c); }).catch(() => loadTile(tile, url, this, c));
    } else loadTile(tile, url, this, c);
    return tile;
  },
});
PK.carrega = PK.rapid() ? Promise.resolve(PK.L) : PK.obre(true);
if (PK.L.length) setTimeout(() => { const a = PK.clau(); PK.obre(true).then(() => { if (PK.clau() !== a) pkRefa(); else if (!$('#layers').hidden) renderLayers(); }); }, 3000);
let baseLayers = [];
const DARKB = new Set(['fosc', 'sat', 'orto', 'pnoa', 'icgcorto']);
// canvi de mapa sense pantalla en blanc: el mapa nou es carrega a sobre de l'antic i l'antic es treu quan el nou ja és a punt
let baseGen = 0;
/* Mapa suau: vectorial (OpenFreeMap, sense clau ni límit), dibuixat aquí amb colors discrets perquè el heatmap destaqui.
   Com que és vectorial es veu nítid a qualsevol zoom. */
const OFM = 'https://tiles.openfreemap.org';
async function suauTiles() {
  /* l'adreça dels trossos canvia cada setmana. Si la que tenim és recent, el mapa es dibuixa de seguida amb aquesta (i amb els trossos ja desats),
     i la nova es demana després, per a la propera vegada. Abans cada cop que obries l'app s'esperava la resposta */
  const old = ls.get('ofm', null), nova = async ms => { const ac = new AbortController(), t = setTimeout(() => ac.abort(), ms); try { const j = await fetch(OFM + '/planet', {signal: ac.signal}).then(r => r.json()); if (!j.tiles || !j.tiles[0]) throw new Error('sense mapa'); ls.set('ofm', j.tiles[0]); ls.set('ofmT', Date.now()); return j.tiles[0]; } finally { clearTimeout(t); } };
  if (old && Date.now() - ls.get('ofmT', 0) < 10 * 864e5) { if (Date.now() - ls.get('ofmT', 0) > 864e5) setTimeout(() => nova(12000).catch(() => {}), 5000); return old; }
  try { return await nova(old ? 4000 : 12000); } catch (e) {}
  if (old) return old; throw new Error('sense connexió');
}
// els mapes vectorials surten del paquet baixat si el lloc que mires hi és sencer; si no, de la xarxa
const PKT = k => ['pk://' + k + '/{z}/{x}/{y}'];
function ambPaquet() {
  if (!PK.L.length) return false; const c = map.getCenter(); if (!PK.te(c.lat, c.lng)) return false; if (!navigator.onLine) return true;
  const b = map.getBounds(); return [b.getNorthWest(), b.getNorthEast(), b.getSouthWest(), b.getSouthEast()].every(p => PK.te(p.lat, p.lng));
}
function capesCimsPk(mon) {
  const SL = mon ? 'mountain_peak' : 'peak', nm = ['coalesce', ['get', 'name:ca'], ['get', 'name:latin'], ['get', 'name']], t = (id, c, col, mz) => ({id, type: 'symbol', source: 'o', 'source-layer': SL, minzoom: mz, filter: ['==', ['get', 'class'], c],
    layout: {'text-field': ['case', ['has', 'ele'], ['concat', nm, '\n', ['get', 'ele']], nm], 'text-font': ['Noto Sans Regular'], 'text-size': ['interpolate', ['linear'], ['zoom'], 11, 10, 15, 12.5], 'text-max-width': 8, 'text-anchor': 'top', 'text-offset': [0, .35], 'symbol-sort-key': ['-', 0, ['to-number', ['get', 'ele'], 0]]}, paint: {'text-color': col, 'text-halo-color': 'rgba(250,249,246,.95)', 'text-halo-width': 1.4}});
  return [{id: 'pkp', type: 'circle', source: 'o', 'source-layer': SL, minzoom: 13, paint: {'circle-radius': ['interpolate', ['linear'], ['zoom'], 11, 1.8, 15, 3.4], 'circle-color': ['match', ['get', 'class'], ['peak', 'volcano'], '#6b4a2b', 'hut', '#b3261e', '#8a7a60'], 'circle-stroke-color': '#fff', 'circle-stroke-width': 1}},
    t('pks', 'saddle', '#75664c', 14), t('pkh', 'hut', '#9c211a', 13.5), t('pkc', 'peak', '#4f3620', 13.5)];
}
function styleSuau(tiles, pk) {
  const src = 'o', L_ = (id, type, sl, paint, x = {}) => ({id, type, source: src, 'source-layer': sl, paint, ...x});
  const cls = (...c) => ['match', ['get', 'class'], c, true, false], w = (...st_) => ['interpolate', ['exponential', 1.5], ['zoom'], ...st_];
  const nom = ['coalesce', ['get', 'name:ca'], ['get', 'name:latin'], ['get', 'name']], F = ['Noto Sans Regular'], FB = ['Noto Sans Bold'];
  const halo = {'text-halo-color': 'rgba(250,249,246,.95)', 'text-halo-width': 1.4};
  const rl = {layout: {'line-cap': 'round', 'line-join': 'round'}};
  return {version: 8, glyphs: 'gl://{fontstack}/{range}.pbf',
    sources: {o: {type: 'vector', tiles: pk ? PKT('o') : [VT.url('ofm', tiles)], minzoom: pk ? 5 : 0, maxzoom: pk ? 13 : 14}, h: {type: 'raster-dem', tiles: pk ? PKT('h') : [VT.url('dem', 'https://tiles.mapterhorn.com/{z}/{x}/{y}.webp')], tileSize: 512, maxzoom: 12, encoding: 'terrarium'}},
    layers: [
      {id: 'bg', type: 'background', paint: {'background-color': '#f5f3ee'}},
      L_('lc', 'fill', 'landcover', {'fill-color': ['match', ['get', 'class'], 'wood', '#d3e3c8', 'grass', '#e3ecd6', 'ice', '#eef5fa', 'rock', '#e6e3dd', 'sand', '#f3ead2', 'wetland', '#d8e8dd', '#eef0e2'], 'fill-opacity': ['interpolate', ['linear'], ['zoom'], 5, .5, 9, .9]}),
      L_('lu', 'fill', 'landuse', {'fill-color': '#ebe8e1'}, {filter: cls('residential', 'suburb', 'neighbourhood', 'commercial', 'industrial', 'retail'), minzoom: 8}),
      L_('pk', 'fill', 'park', {'fill-color': '#cfe3c0', 'fill-opacity': .35}),
      {id: 'hs', type: 'hillshade', source: 'h', paint: {'hillshade-exaggeration': ['interpolate', ['linear'], ['zoom'], 6, .22, 12, .34, 16, .2], 'hillshade-shadow-color': '#6b7568', 'hillshade-highlight-color': '#ffffff', 'hillshade-accent-color': '#8d9488'}},
      L_('wa', 'fill', 'water', {'fill-color': '#b3d3e8'}),
      L_('ww', 'line', 'waterway', {'line-color': '#a8cbe2', 'line-width': w(8, .4, 13, 1.1, 18, 4)}, {...rl, minzoom: 9}),
      L_('bl', 'fill', 'building', {'fill-color': '#e0dcd4', 'fill-opacity': ['interpolate', ['linear'], ['zoom'], 14, 0, 15.5, .8]}, {minzoom: 14}),
      L_('pa', 'line', 'transportation', {'line-color': '#a59c8c', 'line-width': w(12, .6, 15, 1.2, 18, 2.4), 'line-dasharray': [3, 2]}, {filter: cls('path'), minzoom: 12.5}),
      L_('tr', 'line', 'transportation', {'line-color': '#b9b09f', 'line-width': w(11, .5, 15, 1.6, 18, 4)}, {...rl, filter: cls('track'), minzoom: 11.5}),
      L_('r0', 'line', 'transportation', {'line-color': '#d2ccc0', 'line-width': w(11, .8, 14, 3, 18, 13)}, {...rl, filter: cls('minor', 'service', 'tertiary'), minzoom: 10.5}),
      L_('r1', 'line', 'transportation', {'line-color': '#c6bfb1', 'line-width': w(7, .7, 11, 2.4, 14, 5, 18, 17)}, {...rl, filter: cls('secondary', 'primary', 'trunk'), minzoom: 7}),
      L_('r2', 'line', 'transportation', {'line-color': '#c3b490', 'line-width': w(5, .8, 10, 3, 14, 7, 18, 22)}, {...rl, filter: cls('motorway'), minzoom: 5}),
      L_('r0i', 'line', 'transportation', {'line-color': '#ffffff', 'line-width': w(11, .3, 14, 1.9, 18, 11)}, {...rl, filter: cls('minor', 'service', 'tertiary'), minzoom: 11.5}),
      L_('r1i', 'line', 'transportation', {'line-color': '#ffffff', 'line-width': w(8, .3, 11, 1.4, 14, 3.6, 18, 15)}, {...rl, filter: cls('secondary', 'primary', 'trunk'), minzoom: 8}),
      L_('r2i', 'line', 'transportation', {'line-color': '#fbf1d6', 'line-width': w(6, .3, 10, 1.8, 14, 5.2, 18, 19)}, {...rl, filter: cls('motorway'), minzoom: 6}),
      L_('rw', 'line', 'transportation', {'line-color': '#c9c6c0', 'line-width': 1}, {filter: cls('rail'), minzoom: 10}),
      L_('bd', 'line', 'boundary', {'line-color': '#a99fb3', 'line-width': ['match', ['get', 'admin_level'], 2, 1.4, .7], 'line-dasharray': [4, 2]}, {filter: ['all', ['<=', ['get', 'admin_level'], 4], ['!=', ['get', 'maritime'], 1]]}),
      L_('nr', 'symbol', 'transportation_name', {'text-color': '#8b857a', ...halo}, {layout: {'text-field': nom, 'text-font': F, 'text-size': 11, 'symbol-placement': 'line'}, minzoom: 14}),
      L_('nw', 'symbol', 'water_name', {'text-color': '#5f8eae', 'text-halo-color': '#dcebf5', 'text-halo-width': 1}, {layout: {'text-field': nom, 'text-font': F, 'text-size': 11, 'text-max-width': 6}, minzoom: pk ? 13 : 9}),
      L_('n3', 'symbol', 'place', {'text-color': '#7c776d', ...halo}, {filter: cls('village', 'hamlet', 'suburb'), layout: {'text-field': nom, 'text-font': F, 'text-size': ['interpolate', ['linear'], ['zoom'], 10, 10.5, 15, 14], 'text-max-width': 8, 'symbol-sort-key': ['get', 'rank']}, minzoom: 10.5}),
      L_('n2', 'symbol', 'place', {'text-color': '#5d594f', ...halo}, {filter: cls('town'), layout: {'text-field': nom, 'text-font': F, 'text-size': ['interpolate', ['linear'], ['zoom'], 7, 11, 13, 16], 'text-max-width': 8, 'symbol-sort-key': ['get', 'rank']}, minzoom: 7.5}),
      L_('n1', 'symbol', 'place', {'text-color': '#45423b', ...halo}, {filter: cls('city'), layout: {'text-field': nom, 'text-font': FB, 'text-size': ['interpolate', ['linear'], ['zoom'], 4, 10, 12, 18], 'text-max-width': 8, 'symbol-sort-key': ['get', 'rank']}, minzoom: 4, maxzoom: 14}),
      L_('n0', 'symbol', 'place', {'text-color': '#7a7488', ...halo}, {filter: cls('country'), layout: {'text-field': nom, 'text-font': FB, 'text-size': 13, 'text-max-width': 7}, maxzoom: 7}),
    ]};
}
/* Dificultat dels camins a tot Europa: trossos vectorials d'OpenStreetMap US amb l'escala SAC de cada camí (dels camins d'OpenStreetMap).
   És una capa: al mapa «OpenStreetMap» s'encén a dins mateix; als altres, es dibuixa per sobre. Del zoom 11 en amunt. */
const TRAILS_US = 'https://tiles.openstreetmap.us/vector/trails/{z}/{x}/{y}.mvt';
// els mateixos colors, més foscos, perquè les lletres es llegeixin
const SACT = {1: '#14702f', 2: '#0f4fb0', 3: '#a35200', 4: '#b3151b', 5: '#6d1fa3', 6: '#b0208a'};
function capesCamins(sobre) {
  const sac = ['match', ['get', 'sac_scale'], ['hiking', 'strolling'], 1, 'mountain_hiking', 2, 'demanding_mountain_hiking', 3, 'alpine_hiking', 4, 'demanding_alpine_hiking', 5, 'difficult_alpine_hiking', 6, 0];
  const hw = (...c) => ['match', ['get', 'highway'], c, true, false], w = (...x) => ['interpolate', ['exponential', 1.4], ['zoom'], ...x];
  const l = (id, filter, paint, x = {}) => ({id, type: 'line', source: 't', 'source-layer': 'trail', filter, layout: {'line-cap': 'round', 'line-join': 'round', ...(x.layout || {})}, paint, ...(x.minzoom ? {minzoom: x.minzoom} : {})});
  const col = ['match', sac, ...[1, 2, 3, 4, 5, 6].flatMap(k => [k, SACC[k][0]]), SACC[0][0]], te = ['>', sac, 0], ord = {layout: {'line-sort-key': sac}};
  return [
    ...(sobre ? [] : [l('t9', ['all', hw('track'), ['!', te]], {'line-color': SACC[9][0], 'line-width': w(11, .4, 14, 1.2, 17, 2.6), 'line-opacity': .8}, {minzoom: 11.5})]),
    l('t0', ['all', hw('path', 'footway', 'bridleway', 'steps'), ['!', te]], {'line-color': sobre ? '#5d6772' : '#8f8a80', 'line-width': w(10, .35, 13, 1.1, 17, 2.6), 'line-dasharray': [2.5, 1.8]}, {minzoom: 11.5}),
    ...(sobre ? [] : [l('tn', ['any', te, hw('via_ferrata')], {'line-color': '#8f8a80', 'line-width': w(10, .35, 13, 1.1, 17, 2.6), 'line-dasharray': [2.5, 1.8]}, {minzoom: 11.5})]),
    l('tc', te, {'line-color': '#ffffff', 'line-width': w(10, 1.6, 13, 4.4, 17, 9), 'line-opacity': .85}, ord),
    l('t1', te, {'line-color': col, 'line-width': w(10, 1, 13, 2.7, 17, 6)}, ord),
    l('tf', hw('via_ferrata'), {'line-color': FERR[0], 'line-width': w(10, 1.2, 13, 3, 17, 6.5), 'line-dasharray': [1.2, 1.2]}, {layout: {'line-cap': 'butt'}}),
    // el grau escrit al damunt del camí, a més del color
    {id: 'tgc', type: 'symbol', source: 't', 'source-layer': 'trail', minzoom: 13, filter: ['any', te, hw('via_ferrata')], layout: {'symbol-placement': 'line-center', 'text-field': ['case', hw('via_ferrata'), 'VF', ['concat', 'T', ['to-string', sac]]], 'text-font': ['Noto Sans Bold'], 'text-size': ['interpolate', ['linear'], ['zoom'], 11, 10.5, 13, 12, 16, 14.5], 'text-rotation-alignment': 'viewport', 'text-pitch-alignment': 'viewport', 'text-max-angle': 360, 'text-padding': ['interpolate', ['linear'], ['zoom'], 11, 14, 13, 9, 16, 6], 'symbol-sort-key': ['-', 0, sac]}, paint: {'text-color': ['match', sac, ...[1, 2, 3, 4, 5, 6].flatMap(k => [k, SACT[k]]), '#5a2d0c'], 'text-halo-color': '#fff', 'text-halo-width': 2.2}},   // als trams curts, al mig
    {id: 'tg', type: 'symbol', source: 't', 'source-layer': 'trail', minzoom: 11, filter: ['any', te, hw('via_ferrata')], layout: {'symbol-placement': 'line', 'symbol-spacing': 250, 'text-field': ['case', hw('via_ferrata'), 'VF', ['concat', 'T', ['to-string', sac]]], 'text-font': ['Noto Sans Bold'], 'text-size': ['interpolate', ['linear'], ['zoom'], 11, 10.5, 13, 12, 16, 14.5], 'text-rotation-alignment': 'viewport', 'text-pitch-alignment': 'viewport', 'text-max-angle': 360, 'text-padding': ['interpolate', ['linear'], ['zoom'], 11, 14, 13, 9, 16, 6], 'symbol-sort-key': ['-', 0, sac]}, paint: {'text-color': ['match', sac, ...[1, 2, 3, 4, 5, 6].flatMap(k => [k, SACT[k]]), '#5a2d0c'], 'text-halo-color': '#fff', 'text-halo-width': 2.2}},
  ];
}
// amb la dificultat apagada, els mateixos camins surten grisos, com la resta
const visDif = on => { const a = on ? 'visible' : 'none'; return {tc: a, t1: a, tf: a, tgc: a, tg: a, tn: on ? 'none' : 'visible'}; };
async function styleCamins(sobre, pk) {
  const t = {type: 'vector', tiles: pk ? PKT('o') : [VT.url('ustr', TRAILS_US)], minzoom: 10, maxzoom: pk ? 13 : 14};
  if (sobre) return {version: 8, glyphs: 'gl://{fontstack}/{range}.pbf', sources: {t}, layers: capesCamins(true)};
  const s = pk ? styleSuau(null, true) : styleSuau(await suauTiles()); s.sources.t = t;
  const hs = s.layers.find(x => x.id === 'hs'); hs.paint['hillshade-exaggeration'] = ['interpolate', ['linear'], ['zoom'], 6, .3, 12, .5, 16, .35];
  s.layers = s.layers.filter(x => !['pa', 'tr'].includes(x.id));
  // corbes de nivell cada 20 m (100 m de lluny), calculades al mòbil a partir del relleu (al fil del terreny)
  s.sources.c = {type: 'vector', tiles: ['cn://{z}/{x}/{y}'], minzoom: 10, maxzoom: 15};
  const corbes = [{id: 'co', type: 'line', source: 'c', 'source-layer': 'contours', minzoom: 10.5, paint: {'line-color': '#a08a66', 'line-opacity': .55, 'line-width': ['match', ['get', 'level'], 1, 1, .45]}},
    {id: 'cn', type: 'symbol', source: 'c', 'source-layer': 'contours', minzoom: 12.5, filter: ['>', ['get', 'level'], 0], layout: {'symbol-placement': 'line', 'text-field': ['to-string', ['get', 'ele']], 'text-font': ['Noto Sans Regular'], 'text-size': 9.5}, paint: {'text-color': '#8a7350', 'text-halo-color': 'rgba(248,246,240,.9)', 'text-halo-width': 1.2}}];
  const i = s.layers.findIndex(x => x.id === 'wa'), k = s.layers.findIndex(x => x.type === 'symbol');
  const vis = visDif(OV.trails), cam = capesCamins(false).map(x => x.id in vis ? {...x, layout: {...x.layout, visibility: vis[x.id]}} : x);
  s.layers = [...s.layers.slice(0, i), ...corbes.slice(0, 1), ...s.layers.slice(i, k), ...cam, ...corbes.slice(1), ...s.layers.slice(k), ...capesCimsPk(!pk)];
  return s;
}
/* capa de Leaflet amb un mapa vectorial a dins. En arrossegar es mou amb la resta del mapa i es torna a dibuixar al mateix instant */
const SuauLayer = L.Layer.extend({
  initialize(o) { L.setOptions(this, o); },
  onAdd(m) {
    this._map = m; this._loading = true;
    this._c = L.DomUtil.create('div', 'suau leaflet-zoom-animated'); m.getPane(this.options.pane).appendChild(this._c);
    m.on('move zoom', this._quan, this); m.on('moveend resize', this._posa, this); m.on('zoomanim', this._anim, this);
    this._munta().catch(e => { this._fi(); if (this._map) toast('No s\'ha pogut carregar el mapa suau: ' + e.message, 4000); });
  },
  onRemove(m) { m.off('move zoom', this._quan, this); m.off('moveend resize', this._posa, this); m.off('zoomanim', this._anim, this); clearTimeout(this._t); const g = this._gl; this._gl = null; if (g) { try { g.remove(); } catch (e) {} } this._treuVell(); if (this._c) this._c.remove(); this._c = null; this._map = null; },
  getAttribution() { return this.options.attribution; },
  _fi() { if (this._loading) { this._loading = false; this.fire('load'); } },
  async _munta() {
    Promise.resolve().then(loadML).catch(() => {}); await PK.carrega; if (!this._map) return; const E = this.options.estil, pk = this._pk = ambPaquet(), [M, style] = await Promise.all([loadML(), E ? styleCamins(E === 'sobre', pk) : pk ? styleSuau(null, true) : suauTiles().then(x => styleSuau(x))]); if (!this._map) return;
    this._mida(); if (this._gl) return;
    const d = document.createElement('div'); d.className = 'suau1'; this._c.prepend(d);
    const g = this._gl = new M.Map({container: d, style, interactive: false, attributionControl: false, fadeDuration: 0, maxTileCacheSize: 60, pixelRatio: Math.min(devicePixelRatio || 1, 2.5), center: [this._map.getCenter().lng, this._map.getCenter().lat], zoom: this._map.getZoom() - 1, renderWorldCopies: true});
    if (this.options.falla) { let n = 0; g.on('error', () => { if (++n === 4) this.options.falla(); }); g.on('data', e => { if (e.tile && e.sourceId === 't') n = 0; }); }
    this._nk = null; g.once('styledata', () => this._senseRepetir());
    g.once('idle', () => this._fi()); setTimeout(() => this._fi(), 6000);
    // si el mòbil es queda sense memòria gràfica, es torna a muntar
    g.getCanvas().addEventListener('webglcontextlost', () => { if (g !== this._gl) return; clearTimeout(this._t); this._t = setTimeout(() => { if (g !== this._gl) return; if (!this._map || document.hidden) { this._mort = true; return; } this._refes(true); }, 600); });
    this._posa();
  },
  // els cims i refugis que ja dibuixa l'app no es tornen a escriure amb les lletres del paquet
  _senseRepetir() {
    const g = this._gl; if (!g || !g.getLayer('pkc')) return;
    // fora dels llocs coneguts, els cims els dibuixa tots l'app: els del mapa s'apaguen
    if (this._zn !== st.nou) { this._zn = st.nou; for (const id of ['pkc', 'pkp', 'pks', 'pkh']) if (g.getLayer(id)) g.setLayoutProperty(id, 'visibility', st.nou ? 'none' : 'visible'); }
    if (st.nou || map.getZoom() < this._pkZ()) return;   // aquestes lletres només es veuen de prop: de lluny no cal refer-les cada cop que es mou el mapa
    const N = [...new Set((marks.hits || []).map(h => h.p.name))].sort(), k = N.join('|'); if (k === this._nk) return; this._nk = k;
    for (const [id, c] of [['pkc', 'peak'], ['pks', 'saddle'], ['pkh', 'hut']]) g.setFilter(id, ['all', c === 'peak' ? ['match', ['get', 'class'], ['peak', 'volcano'], true, false] : ['==', ['get', 'class'], c], ['!', ['in', ['get', 'name'], ['literal', N]]], ['!', ['in', ['coalesce', ['get', 'name:latin'], ''], ['literal', N]]], ['!', ['in', ['coalesce', ['get', 'name:ca'], ''], ['literal', N]]]]);
  },
  _pkZ() { if (this._pz === undefined || this._pg !== this._gl) { this._pg = this._gl; this._pz = Math.min(...['pkc', 'pks', 'pkh'].map(id => this._gl.getLayer(id)).filter(Boolean).map(l => l.minzoom || 0)) + .9; } return this._pz; },
  _dif(on) { const g = this._gl; if (!g || this.options.estil !== 'camins') return; const v = visDif(on), f = () => { for (const k in v) if (g.getLayer(k) && g.getLayoutProperty(k, 'visibility') !== v[k]) g.setLayoutProperty(k, 'visibility', v[k]); }; if (g.getLayer('tn')) f(); else g.once('styledata', f); },
  // el mapa vell es queda a la vista, movent-se amb la resta, fins que el nou està dibuixat a sota (si no, es veia un instant de fons buit)
  _refes(perdut) {
    this._mort = false; this._nk = null; const g = this._gl; this._gl = null;
    if (g) { if (perdut || this._vell) { const d = g.getContainer(); try { g.remove(); } catch (e) {} d.remove(); } else this._vell = {g, d: g.getContainer()}; }
    clearTimeout(this._tv); this._munta().then(() => { if (!this._gl) return; this._gl.once('idle', () => this._treuVell()); this._tv = setTimeout(() => this._treuVell(), 5000); }).catch(() => { this._tv = setTimeout(() => { if (this._map && !this._gl && this._vell) { this._gl = this._vell.g; this._vell = null; } }, 0); });
  },
  _treuVell() { clearTimeout(this._tv); const v = this._vell; this._vell = null; if (v) { try { v.g.remove(); } catch (e) {} v.d.remove(); } },
  // el mapa de dins és més gran que la pantalla: així en arrossegar no es veuen les vores
  _mida() { const s = this._map.getSize(), q = this._ll = VT.lent(), p = this._pad = L.point(Math.round(s.x * (q ? .08 : .25)), Math.round(s.y * (q ? .07 : .2))); this._c.style.width = s.x + 2 * p.x + 'px'; this._c.style.height = s.y + 2 * p.y + 'px'; this._s = s.x + 'x' + s.y; },
  _quan(e) {
    const m = this._map; if (!(this._gl || this._vell) || !m || m._animatingZoom) return;
    if (m.getZoom() !== this._z) { if (this._lent && this._nw && performance.now() - this._pt < 150) { clearTimeout(this._tl); this._tl = setTimeout(() => this._posa(), 170); return L.DomUtil.setTransform(this._c, m.latLngToLayerPoint(this._nw), m.getZoomScale(m.getZoom(), this._z)); } return this._posa(); }
    const o = m.containerPointToLayerPoint([0, 0]).subtract(this._o0 || L.point(0, 0));   // quant s'ha arrossegat des de l'últim dibuix
    if (Math.abs(o.x) > this._pad.x * .7 || Math.abs(o.y) > this._pad.y * .7) this._posa();
  },
  _posa() {
    const m = this._map, G = [this._vell && this._vell.g, this._gl].filter(Boolean); if (!G.length || !m || m._animatingZoom) return;
    const s = m.getSize(); if (this._s !== s.x + 'x' + s.y || this._ll !== VT.lent()) { this._mida(); for (const x of G) x.resize(); }
    const c = m.containerPointToLatLng(s.divideBy(2));
    this._o0 = m.containerPointToLayerPoint([0, 0]); this._z = m.getZoom();
    const tl = L.point(0, 0).subtract(this._pad); this._nw = m.containerPointToLatLng(tl);
    L.DomUtil.setTransform(this._c, m.containerPointToLayerPoint(tl), 1);
    clearTimeout(this._tl); const t0 = this._pt = performance.now(); for (const x of G) { x.jumpTo({center: [c.lng, c.lat], zoom: this._z - 1}); try { x.redraw(); } catch (e) {} }
    requestAnimationFrame(() => requestAnimationFrame(() => { this._ms = .6 * (this._ms || 25) + .4 * (performance.now() - t0); this._lent = this._ms > 42; }));
  },
  _anim(e) { if (!this._nw) return; const m = this._map; L.DomUtil.setTransform(this._c, m._latLngToNewLayerPoint(this._nw, e.zoom, e.center), m.getZoomScale(e.zoom, this._z)); },
});
// en entrar o sortir de la zona d'un paquet (o en perdre la connexió), el mapa vectorial es torna a muntar amb l'altra font
let pkT = 0;
function miraPaquet() { clearTimeout(pkT); pkT = setTimeout(() => { if (!PK.L.length && ![...baseLayers, ovLayers.camins].some(l => l._pk)) return; const p = ambPaquet(); for (const l of [...baseLayers, ovLayers.camins]) if (l._gl && l._map && l._refes && !!l._pk !== p && !(p && navigator.onLine && map.getZoom() < 10.5)) l._refes(); if (OV.trails) applyOV(); }, 700); }
map.on('moveend', miraPaquet); for (const ev of ['online', 'offline']) addEventListener(ev, miraPaquet);
document.addEventListener('visibilitychange', () => { if (!document.hidden) for (const l of baseLayers) if (l._mort && l._refes) l._refes(); });
let baseAbans = null;   // el mapa que tenies quan s'ha perdut la connexió, per tornar-hi
function setBase(k, auto) {
  if (!BASES[k]) k = 'topo';
  const old = baseLayers, gen = ++baseGen;
  baseLayers = BASES[k].layers(); { const m = map.options.maxZoom; map.options.maxZoom = 24; baseLayers.forEach(l => l.addTo(map)); map.options.maxZoom = m; map._updateZoomLevels(); }
  $('#map').classList.toggle('mclar', !DARKB.has(k)); st.base = k; if (!auto) { ls.set('base2', k); baseAbans = null; } try { if (heat._map) heat.redraw(); } catch (e) {}
  if (!old.length) return;
  const nous = baseLayers.filter(l => l._loading); let left = nous.length;   // només els que tenen algun tros per carregar a la vista
  const drop = () => { old.forEach(l => map.hasLayer(l) && map.removeLayer(l)); };
  nous.forEach(l => l.once('load', () => { if (--left <= 0) drop(); }));
  setTimeout(drop, left ? 10000 : 50);
  setTimeout(() => { try { mapLleg(); } catch (e) {} }, 0);
}
map.getPane('shadowPane').style.zIndex = 450; map.getPane('shadowPane').style.pointerEvents = 'none';
if (!ls.get('sat112', 0)) { const d = ls.get('dest', null); if (d && !d.includes('sat')) ls.set('dest', d.map(k => k === 'orto' ? 'sat' : k)); if (st.base === 'orto') st.base = 'sat'; ls.set('sat112', 1); }
addCustBases(); setBase(st.base);
/* Precàrrega: quan el mapa s'atura, demana en segon pla els trossos del voltant (i del zoom de sota i de sobre),
   perquè en moure't o fer zoom ja hi siguin. Poca feina cada vegada, s'atura si tornes a moure el mapa,
   i no es fa si el mòbil té l'estalvi de dades o la connexió és molt lenta. */
/* Fora del Pirineu i Catalunya (Alps, etc.) els cims, colls i refugis es baixen d'OpenStreetMap per zones de mig grau
   quan mires el mapa, i queden al mòbil: després surten sense connexió i compten com a fets amb les teves activitats */
const XP = {done: null, busy: new Set()};
const inBase = (la, lo) => la > 40.4 && la < 43.5 && lo > -2.6 && lo < 3.5;
const xkey = (la, lo) => Math.floor(lo / .5) + '_' + Math.floor(la / .5);
// on ja portem tots els refugis (data/refugis-mes.json): els que arriben d'OpenStreetMap en directe hi serien repetits
const cobert = (la, lo) => la > 43.22 && la < 48.35 && lo > 5.03 && lo < 16.54 || la > 40.5 && la < 43.45 && lo > (la < 42 ? -.6 : -2.2) && lo < 3.4;
function xRows(rows) { for (const r of rows || []) { if (String(r[0]).startsWith('on') && PO.R.has(r[0].slice(2)) && !st.marks[r[0]] && !st.goals[r[0]]) continue; if (r[2] === 'r' && !st.pts.has(String(r[0])) && !st.marks[r[0]] && cobert(r[4], r[5])) continue; const p = addPt(r); if (r[7]) p.x = r[7]; } }
async function xFetch(keys) {
  if (!XP.done) XP.done = new Set(await ask('xcells').catch(() => []));
  let got = 0;
  for (const k of keys) {
    if (XP.done.has(k) || XP.busy.has(k)) continue; const [ci, cj] = k.split('_').map(Number), paq = !!PK.te(cj * .5 + .25, ci * .5 + .25); if (!paq && !navigator.onLine) continue;
    XP.busy.add(k);
    try { const del = paq && await ask2('cimspaq', {key: k}); if (!del && !navigator.onLine) throw new Error('fora'); const rows = del ? await ask('xpaq', {key: k, rows: del}) : await ask('xcell', {key: k}); XP.done.add(k); xRows(rows); got += rows.length; } catch (e) {} finally { XP.busy.delete(k); }
  }
  if (got) { rebuildCand(); marks.redraw(); invalidate('reptes'); miraVista(); }
  return got;
}
function xKeysFor(b, max = 6) {
  const out = [];
  for (let i = Math.floor(b.getWest() / .5); i <= Math.floor(b.getEast() / .5); i++) for (let j = Math.floor(b.getSouth() / .5); j <= Math.floor(b.getNorth() / .5); j++) {
    if (inBase(j * .5 + .25, i * .5 + .25)) continue; out.push(i + '_' + j);
  }
  return out.slice(0, max);
}
map.on('moveend', () => { if (map.getZoom() >= 9 && (!slowNet() || PK.L.length)) setTimeout(() => xFetch(xKeysFor(map.getBounds(), 4)), 600); });
const PF = {q: [], busy: 0, seen: new Set(), gen: 0, t: 0};
function slowNet() { const c = navigator.connection; return !navigator.onLine || (c && (c.saveData || /(^|-)2g$/.test(c.effectiveType || ''))); }
function tileUrl(l, x, y, z) { return L.Util.template(l._url, L.extend({r: L.Browser.retina && l.options.detectRetina ? '@2x' : '', s: l._getSubdomain({x, y}), x, y, z}, l.options)); }
function prefetchPlan() {
  const out = [], b = map.getBounds(), Z = map.getZoom();
  for (const l of baseLayers) {
    if (!l._url || st.base === 'osm') continue;
    const o = l.options, nat = Math.min(o.maxNativeZoom ?? o.maxZoom ?? 18, o.maxZoom ?? 18);
    const zc = Math.max(o.minZoom || 0, Math.min(Math.round(Z), nat));
    const add = (z, pad, shrink) => {
      const n = 2 ** z; let x0 = Math.floor(mx(b.getWest()) * n), x1 = Math.floor(mx(b.getEast()) * n), y0 = Math.floor(my(b.getNorth()) * n), y1 = Math.floor(my(b.getSouth()) * n);
      if (shrink) { const cx = (x0 + x1) / 2, cy = (y0 + y1) / 2, hx = (x1 - x0) / 4, hy = (y1 - y0) / 4; x0 = Math.floor(cx - hx); x1 = Math.ceil(cx + hx); y0 = Math.floor(cy - hy); y1 = Math.ceil(cy + hy); }
      const cx = (x0 + x1) / 2, cy = (y0 + y1) / 2, list = [];
      for (let x = x0 - pad; x <= x1 + pad; x++) for (let y = Math.max(0, y0 - pad); y <= Math.min(n - 1, y1 + pad); y++) {
        const xx = ((x % n) + n) % n, key = z + '/' + xx + '/' + y;
        if (o.dos && !toca(l._url, z, xx, y)) continue;
        if (o.offSrc && OFF.set.has(o.offSrc + '|' + key)) continue;
        if (l._tiles && l._tiles[xx + ':' + y + ':' + z]) continue;
        list.push([(x - cx) ** 2 + (y - cy) ** 2, tileUrl(l, xx, y, z)]);
      }
      list.sort((p, q) => p[0] - q[0]); for (const [, u] of list) out.push(u);
    };
    // 3 km al voltant. Als servidors de voluntaris i amb dades mòbils, de prop se'n demanen menys i la resta es cobreix amb el zoom d'abans, que pesa quatre cops menys
    const mob = navigator.connection?.type === 'cellular', poc = mob || VOLUNT.test(l._url), km = z => Math.ceil(voltPx(1e9, z) / 256), p0 = Math.max(1, Math.min(poc ? 2 : GRAN ? 6 : 3, km(zc)));
    l._pad = zc === l._tileZoom ? p0 : 0;
    if (zc - 1 >= (o.minZoom || 0)) add(zc - 1, Math.max(1, Math.min(poc ? 2 : 4, km(zc - 1))));   // un zoom més lluny (per allunyar-te sense esperar, i per tapar forats)
    add(zc, p0);
    if (zc + 1 <= nat && Z >= 8) add(zc + 1, 0, mob);             // un zoom més a prop: tota la pantalla (amb dades mòbils, només el centre)
    if (zc - 2 >= (o.minZoom || 0)) add(zc - 2, 1);               // dos zooms més lluny
  }
  return out.filter(u => !PF.seen.has(u)).slice(0, navigator.connection?.type === 'cellular' ? 110 : baseLayers.some(l => l._url && VOLUNT.test(l._url)) ? 140 : 280);
}
async function pfBaixa(u) {
  const h = new URL(u).host; if (!RC.on || RC.nocors.has(h) || !CORS_OK.has(h)) return imatge(u);
  try { const C = await caches.open(RC.name); if (await C.match(u)) return true; const q = await demana(u, 15000); if (!q.ok) return q.st >= 400 && q.st < 500 && q.st !== 429; if (/^image\//.test(q.b.type) && q.b.size > 200) await C.put(u, new Response(q.b, {headers: {'content-type': q.b.type}})); if (++RC.n % 250 === 0) rcTrim(); return true; } catch (e) { return false; }
}
function pfPump(gen) {
  while (PF.busy < 4 && PF.q.length && gen === PF.gen) {
    const u = PF.q.shift(); if (PF.seen.size > 20000) PF.seen.clear(); PF.seen.add(u); PF.busy++;
    pfBaixa(u).then(ok => { if (!ok) PF.seen.delete(u); }).finally(() => { PF.busy--; pfPump(PF.gen); });
  }
}
function prefetch() { PF.gen++; PF.q = []; clearInterval(PF.v); if (!navigator.onLine && !document.hidden) return setTimeout(anella, 250); if (slowNet() || document.hidden) return; PF.q = prefetchPlan(); const g = PF.gen; pfPump(g); PF.v = setInterval(() => { if (g !== PF.gen) return clearInterval(PF.v); if (!PF.q.length && !PF.busy) { clearInterval(PF.v); anella(); } }, 300); }
map.on('movestart zoomstart', () => { PF.gen++; PF.q = []; clearTimeout(PF.t); });
map.on('moveend', () => { clearTimeout(PF.t); PF.t = setTimeout(() => { const ls_ = baseLayers.filter(l => l._loading); if (!ls_.length) return prefetch(); let fet = false; const f = () => { if (!fet) { fet = true; prefetch(); } }; ls_[0].once('load', f); PF.t = setTimeout(f, 5000); }, 350); });
const mx = lon => (lon + 180) / 360, my = lat => { const s = Math.sin(lat * Math.PI / 180); return .5 - Math.log((1 + s) / (1 - s)) / (4 * Math.PI); };
const unx = x => x * 360 - 180, uny = y => Math.atan(Math.sinh(Math.PI * (1 - 2 * y))) * 180 / Math.PI;

/* Capa base per a llenços que segueixen el mapa (calor i marcadors) */
const CanvasLayer = L.Layer.extend({
  onAdd(m) {
    this._c = L.DomUtil.create('canvas', 'cv leaflet-zoom-animated');
    m.getPanes()[this.options.pane].appendChild(this._c);
    m.on('moveend resize', this.redraw, this); m.on('zoomanim', this._anim, this); m.on('zoom', this._sync, this);
    if (this.init) this.init();
    this.redraw();
  },
  onRemove(m) { m.off('moveend resize', this.redraw, this); m.off('zoomanim', this._anim, this); m.off('zoom', this._sync, this); if (this._c) this._c.remove(); this._c = null; },
  // el llenç recorda on i a quin zoom es va dibuixar; mentre fas zoom (amb els dits o animat) s'escala i es mou
  // a partir d'aquí, així els punts i el heatmap queden enganxats al mapa fins que es tornen a dibuixar nítids
  _anim(e) { if (!this._nw) return; const m = this._map; L.DomUtil.setTransform(this._c, m._latLngToNewLayerPoint(this._nw, e.zoom, e.center), m.getZoomScale(e.zoom, this._z0)); },
  _sync() { const m = this._map; if (!m || !this._nw || m._animatingZoom) return; L.DomUtil.setTransform(this._c, m.latLngToLayerPoint(this._nw), m.getZoomScale(m.getZoom(), this._z0)); },
  placed(f) { this._z0 = f.z; this._nw = f.nw; this._sync(); },
  frame() { const m = this._map, size = m.getSize(), z = m.getZoom(); return {m, size, z, S: 256 * 2 ** z, pb: m.getPixelBounds().min, tl: m.containerPointToLayerPoint([0, 0]), nw: m.containerPointToLatLng([0, 0])}; },
});

/* calor: es dibuixa al fil de fons si el mòbil ho permet */
const Heat = CanvasLayer.extend({
  options: {pane: 'overlayPane'},
  init() {
    // es dibuixa al fil de fons però es posa a la pantalla aquí: la imatge i la seva posició canvien alhora (sense parpelleig)
    this.offc = false;
    if (this.offc) { const oc = this._c.transferControlToOffscreen(); ask('heatCanvas', {canvas: oc}, [oc]); }
  },
  async redraw() {
    if (!this._map) return;
    if (this.busy) { this.again = true; return; }
    const f = this.frame(), r = Math.min(window.devicePixelRatio || 1, 1.5);
    const o = {w: f.size.x, h: f.size.y, r, S: f.S, px: f.pb.x, py: f.pb.y, z: f.z, year: st.year, ...periodRange(), mode: st.heatMode, intensity: st.intensity, light: !DARKB.has(st.base)};
    this.busy = true;
    try {
      if (this.offc) await ask('heat', o);
      else {
        const bmp = self.OffscreenCanvas ? await ask('heatBitmap', o) : null;
        const c = this._c; c.width = Math.round(o.w * r); c.height = Math.round(o.h * r);
        const ctx = c.getContext('2d'); ctx.clearRect(0, 0, c.width, c.height); if (bmp) ctx.drawImage(bmp, 0, 0);
      }
    } catch {}
    if (this._map) {
      this._c.style.width = f.size.x + 'px'; this._c.style.height = f.size.y + 'px';
      this.placed(f);
    }
    this.busy = false;
    if (this.again) { this.again = false; this.redraw(); }
  },
});
const heat = new Heat();

/* marcadors dibuixats en un sol llenç: molt més lleuger que centenars d'elements */
const P2 = Object.fromEntries(Object.entries(MARCA).map(([k, m]) => [k, {b: new Path2D(m.b), f: m.f, d: m.d.map(([t, d, a, b, w]) => ({l: t === 'l', c: new Path2D(d), a, b, w}))}]));
const fx = {id: null};   // la fitxa oberta a baix (cim, coll o refugi)
const Marks = CanvasLayer.extend({
  options: {pane: 'markerPane'},
  redraw() {
    if (!this._map) return;
    const f = this.frame(), r = window.devicePixelRatio || 1, c = this._c, W = f.size.x, H = f.size.y;
    const cw = Math.round(W * r), ch = Math.round(H * r); if (c.width !== cw || c.height !== ch) { c.width = cw; c.height = ch; c.style.width = W + 'px'; c.style.height = H + 'px'; }
    this.placed(f);
    const ctx = c.getContext('2d'); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.clearRect(0, 0, cw, ch); ctx.setTransform(r, 0, 0, r, 0, 0);
    const z = f.z, foc = st.focus, items = [];
    const add = (p, extraMinor) => {
      if (p._x === undefined || p.own) { p._x = mx(p.lon); p._y = my(p.lat); }
      const x = p._x * f.S - f.pb.x, y = p._y * f.S - f.pb.y;
      if (x < -60 || y < -30 || x > W + 30 || y > H + 30) return;
      if (!foc && ((p.k === 'p' && !OV.peaks) || (p.k === 'c' && !(isRoadCol(p) ? OV.colsb : OV.cols)) || (p.k === 'r' && !OV.huts))) return;
      const d = done(p), sug = !foc && st.suggSet.has(p.id), goal = isGoal(p), minor = extraMinor === 2 || !extraMinor && !(d.any || sug || goal || p.lists.length || p.own);
      let show;
      if (foc === 'goals') show = goal;
      else if (foc) show = p.lists.includes(foc);
      else if (d.any) show = significant(p) || goal || z >= 11;
      else if (sug || p.own || goal) show = true;
      else if (p.lists.length) show = z >= 9 || (z >= 8 && p.lists.some(l => /bici/.test(l)));
      else if (hutT(p) && OV.huts) show = z >= (p.anonim ? 13 : hutT(p) === 'guardat' ? 9 : 11);
      else show = !!extraMinor;
      if (show) items.push({p, d, sug, goal, minor, x, y, pr: (d.any ? 4 : 0) + (goal ? 5 : 0) + (sug ? (z < 14 ? .1 : 3) : 0) + (p.lists.length ? 2 : 0) + (p.ele || 0) / 4000 + (p.pv || 0)});
    };
    for (const p of st.cand) add(p, false);
    if (!foc && st.ports && OV.colsb) for (const p of st.ports) if (z >= p.pz && !p.lists.length && !st.auto.has(p.id) && !st.marks[p.id] && !st.goals[p.id] && !st.suggSet.has(p.id)) add(p, 1);
    if (fx.id && !items.some(it => it.p.id === fx.id)) { const p = st.pts.get(fx.id); if (p) { const x = mx(p.lon) * f.S - f.pb.x, y = my(p.lat) * f.S - f.pb.y; items.push({p, d: done(p), sug: false, goal: isGoal(p), minor: false, x, y, pr: 20}); } }   // el de la fitxa surt encara que la seva capa estigui apagada
    if ((st.showAll && z >= 12 || st.nou && z >= 10) && !foc) for (const p of st.view) if (!p.lists.length && !st.auto.has(p.id) && !st.marks[p.id] && !st.goals[p.id] && !(p.k === 'r') && !(p.pz && OV.colsb) && (!st.nou || p.k === 'p' || z >= 12)) add(p, st.nou ? 1 : 2);
    items.sort((a, b) => a.pr - b.pr);
    // quan t'allunyes, només els més importants: si dos punts quedarien a sobre l'un de l'altre, es queda el de més prioritat
    const D = z < 8 ? 30 : z < 12 ? 26 : z < 14 ? 21 : 0, kept = [];
    if (D) { const G = new Map(), D2 = D * D;
      for (let i = items.length - 1; i >= 0 && kept.length < 700; i--) {
        const it = items[i], gx = Math.floor(it.x / D), gy = Math.floor(it.y / D); let clash = false;
        for (let a = -1; a <= 1 && !clash; a++) for (let b = -1; b <= 1 && !clash; b++) for (const o of G.get((gx + a) + ',' + (gy + b)) || []) if ((o.x - it.x) ** 2 + (o.y - it.y) ** 2 < D2) { clash = true; break; }
        if (clash) continue; kept.push(it); const k = gx + ',' + gy; let c = G.get(k); if (!c) G.set(k, c = []); c.push(it);
      }
      kept.reverse();
    }
    const show = D ? kept : items.slice(-700);
    for (const it of show) estampa(ctx, it, r);
    const tr = fx.id && items.find(it => it.p.id === fx.id);   // el que té la fitxa oberta, amb una rodona
    if (tr) { if (!show.includes(tr)) estampa(ctx, tr, r); ctx.beginPath(); ctx.arc(tr.x, tr.y, 17, 0, 6.2832); ctx.lineWidth = 6; ctx.strokeStyle = 'rgba(11,14,17,.85)'; ctx.stroke(); ctx.lineWidth = 3; ctx.strokeStyle = '#4cd3ff'; ctx.stroke(); }
    const boxes = [];
    ctx.font = '600 13px Barlow, system-ui, sans-serif'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round'; if ('lang' in ctx) ctx.lang = 'es';
    // de lluny, pocs noms i ben separats: primer els objectius i els cims més alts
    const lluny = z < 14, mg = lluny ? 16 : 0, alt = it => (it === tr ? 2e4 : 0) + (it.goal ? 1e4 : 0) + (it.p.ele || 0) - (it.p.k === 'p' ? 0 : 700), ord = lluny || tr ? [...show].sort((a, b) => alt(a) - alt(b)) : show, maxim = Math.max(9, Math.round(W * H / 38000));
    for (let i = ord.length - 1; i >= 0; i--) {
      const it = ord[i]; if (lluny && !foc && boxes.length >= maxim) break;
      if (!((z >= 11 && !it.minor) || z >= 13 || (foc && z >= 9))) continue;
      const label = it.p.name, ele = it.p.ele ? ' ' + it.p.ele : '';
      const w1 = ampleT(ctx, label), w2 = ele ? ampleT(ctx, ele) : 0;
      const bx = it.x + (it === tr ? 23 : 13), by = it.y - 8, bw = w1 + w2, bh = 16;
      if (boxes.some(b => bx < b[0] + b[2] + mg && bx + bw + mg > b[0] && by < b[1] + b[3] + mg && by + bh + mg > b[1])) continue;
      boxes.push([bx, by, bw, bh]);
      ctx.lineWidth = 3.5; ctx.strokeStyle = 'rgba(0,0,0,.85)'; ctx.strokeText(label + ele, bx, it.y);
      ctx.fillStyle = '#fff'; ctx.fillText(label, bx, it.y);
      if (ele) { ctx.fillStyle = '#c3ccd5'; ctx.fillText(ele, bx + w1, it.y); }
    }
    this.hits = show; for (const l of baseLayers) if (l._gl) l._senseRepetir();
  },
  hit(pt) {
    let best = null, bd = 22 * 22;
    for (const it of this.hits || []) { const dx = it.x - pt.x, dy = it.y - pt.y, d = dx * dx + dy * dy; if (d <= bd) { bd = d; best = it; } }
    return best && best.p;
  },
});
const STAR = new Path2D('M5 0l1.5 3.2 3.5.4-2.6 2.4.7 3.5L5 7.8 1.9 9.5l.7-3.5L0 3.6l3.5-.4z');
const ESTAMPES = new Map(), AMPLES = new Map();
function estampa(ctx, it, r) {
  const p = it.p, k = marcaDe(p) + (it.d.any ? 1 : 0) + (it.sug ? 1 : 0) + (it.goal ? 1 : 0) + (it.minor ? 1 : 0) + (p.k === 'r' && p.ri && p.ri.s || p.tc ? 1 : 0) + r; let c = ESTAMPES.get(k);
  if (!c) { c = document.createElement('canvas'); c.width = c.height = Math.ceil(36 * r); const g = c.getContext('2d'); g.setTransform(r, 0, 0, r, 0, 0); drawIcon(g, {...it, x: 18, y: 18}); ESTAMPES.set(k, c); }
  ctx.drawImage(c, Math.round((it.x - 18) * r) / r, Math.round((it.y - 18) * r) / r, c.width / r, c.height / r);
}
function ampleT(ctx, t) { let v = AMPLES.get(t); if (v === undefined) { v = ctx.measureText(t).width; if (document.fonts.status === 'loaded') { if (AMPLES.size > 6000) AMPLES.clear(); AMPLES.set(t, v); } } return v; }
function drawIcon(ctx, {p, d, sug, goal, minor, x, y}) {
  const s = minor ? .75 : 1;
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.translate(-10, -10);
  if (minor) ctx.globalAlpha = .7;
  const dn = d.any, m = P2[marcaDe(p)];
  if (p.k === 'r' && p.ri && p.ri.s || p.tc && !dn) ctx.globalAlpha *= .5;
  ctx.lineCap = ctx.lineJoin = 'round';
  ctx.fillStyle = dn ? M_Y : m.f; ctx.fill(m.b);
  for (const x of m.d) { const c = dn ? x.b : x.a; if (x.l) { ctx.strokeStyle = c; ctx.lineWidth = x.w; ctx.stroke(x.c); } else { ctx.fillStyle = c; ctx.fill(x.c); } }
  ctx.lineWidth = sug && !dn ? 2.2 : 1.4; ctx.strokeStyle = sug && !dn ? '#6fe3b1' : dn ? M_N : M_W; ctx.stroke(m.b);
  if (goal) { ctx.beginPath(); ctx.arc(10, 10.5, 12.5, 0, 6.2832); ctx.lineWidth = 4.2; ctx.strokeStyle = '#0b0e11'; ctx.stroke(); ctx.lineWidth = 2.4; ctx.strokeStyle = '#ffcf33'; ctx.stroke(); }
  ctx.restore();
}
const marks = new Marks();
heat.addTo(map);
const lineLayer = L.layerGroup().addTo(map);
const selLayer = L.layerGroup().addTo(map);
marks.addTo(map);
map.getPane('markerPane').style.pointerEvents = 'none';

function inPeriod(t) {
  const y = st.year; if (y === 'tot') return true;
  if (PERIODS[y]) return (t.date || '') >= new Date(Date.now() - PERIODS[y][1] * 864e5).toISOString().slice(0, 10);
  if (y === 'rang') return (!st.dFrom || (t.date || '') >= st.dFrom) && (!st.dTo || (t.date || '') <= st.dTo);
  return t.year === y;
}
function visibleTracks() { return st.tracks.filter(t => inPeriod(t) && (st.heatMode === 'tot' || t.mode === st.heatMode)); }
// ample: ordinador o tauleta, amb el panell sempre al costat. ape: mòbil en horitzontal, amb la barra a la dreta i les fitxes a l'esquerra
function ape() { return innerHeight <= 500 && innerWidth / innerHeight >= 4 / 3; }
function ample() { return innerWidth >= 900 && !ape(); }
// en horitzontal, el tros de mapa que queda lliure entre la fitxa i el panell (d'esquerra a dreta)
function lliureA() { let l = 0, R = barra.offsetWidth ? barra.getBoundingClientRect().left : innerWidth; if (sheetState !== 'peek') R = sheet.getBoundingClientRect().left; for (const q of ['#prof', '#fitxa', '#planner', '#volta', '#ideaP']) { const e = $(q), b = e && !e.hidden && e.offsetWidth ? e.getBoundingClientRect() : null; if (b && b.width) l = Math.max(l, b.right); } if (R - l < 120) l = 0; return [l, R]; }
const padPl = q => { if (ape()) return padding(); return {paddingTopLeft: [24, 90], paddingBottomRight: [ample() ? 430 : 24, $(q).offsetHeight + 34]}; };
function padding() {
  if (ape()) { const [l, R] = lliureA(); return {paddingTopLeft: [l + 18, 70], paddingBottomRight: [innerWidth - R + 18, 18]}; }
  return ample() ? {paddingTopLeft: [20, 80], paddingBottomRight: [420, 20]} : {paddingTopLeft: [20, 80], paddingBottomRight: [20, visibleSheet() + 20]};
}
/* mode clar: fons blanc per llegir-lo amb el sol a sobre. Només canvia els panells; el mapa és el que triïs */
const TEMA = {fosc: {txt: '#9aa6b2', ret: 'rgba(255,255,255,.08)', lin: '#eef2f5', cur: '#4cd3ff', vora: '#0b0f13', fons: '#151b21'}, clar: {txt: '#3d4a56', ret: 'rgba(11,15,19,.13)', lin: '#0b0f13', cur: '#0069b4', vora: '#fff', fons: '#fff'}};
let TC = TEMA.fosc;
function posaTema(clar, desa) {
  if (desa) ls.set('clar', clar);
  document.documentElement.classList.toggle('clar', clar); TC = clar ? TEMA.clar : TEMA.fosc;
  $('meta[name=theme-color]').content = clar ? '#ffffff' : '#0f1317';
  const b = $('#pClar'); if (b) { b.innerHTML = clar ? UI.lluna : UI.sol; b.setAttribute('aria-label', clar ? 'Passa a mode fosc' : 'Passa a mode clar'); }
  if (desa) { try { if (prof.t) drawProfile(); } catch (e) {} try { if (PL.on) drawPlanner(); } catch (e) {} invalidate('ajustos'); }
}
function fitTracks(anim = true) {
  let x0 = 1, y0 = 1, x1 = 0, y1 = 0, n = 0;
  for (const t of visibleTracks()) { const b = st.bb.get(t.id); if (!b) continue; n++; if (b[0] < x0) x0 = b[0]; if (b[1] < y0) y0 = b[1]; if (b[2] > x1) x1 = b[2]; if (b[3] > y1) y1 = b[3]; }
  if (!n) { map.fitBounds([[40.6, -1.0], [43.0, 3.3]], {...padding(), animate: anim}); return; }
  map.fitBounds([[uny(y1), unx(x0)], [uny(y0), unx(x1)]], {...padding(), maxZoom: 13, animate: anim});
}
map.on('moveend', () => {
  miraVista();
  if (st.sScope === 'zona') requestSugg();
});

/* fitxa d'un punt */
// Meteoblue al punt exacte (i a la seva altitud, si la sabem)
const mbUrl = (la, lo, ele, kind) => `https://www.meteoblue.com/ca/weather/${kind === 'multi' ? 'forecast/multimodel' : 'week'}/${la.toFixed(4)}N${lo.toFixed(4)}E${ele > 0 ? Math.round(ele) : ''}`;
const mbLinks = (la, lo, ele) => `<a href="${mbUrl(la, lo, ele)}" target="_blank" rel="noopener">Temps 7 dies ↗</a> · <a href="${mbUrl(la, lo, ele, 'multi')}" target="_blank" rel="noopener">Multimodel ↗</a>`;
const apmUrl = id => `https://www.altimetrias.net/aspbk/verPuerto${({E: '', F: 'F', W: 'W'})[id[0]]}.asp?id=${id.slice(1)}`;
const osmUrl = p => p.own ? '' : /^\d+$/.test(p.id) ? 'https://www.openstreetmap.org/node/' + p.id : /^o[nwr]\d+$/.test(p.id) ? `https://www.openstreetmap.org/${OSMT[p.id[1]]}/${p.id.slice(2)}` : '';
const enll = (u, t) => `<a href="${esc(u)}" target="_blank" rel="noopener">${t} ↗</a>`;
/* Dades del refugi en directe: en obrir la fitxa es pregunta a les webs que les tenen (calendari dels clubs alpins, Entrepyr, refuges.info, camptocamp
   i OpenStreetMap) i la fitxa s'actualitza sola. El que arriba es desa: sense connexió surt l'últim que se sabia. Només una consulta cada 3 hores per refugi. */
const VIU = {m: null, on: new Set(), H: 3 * 36e5};
const viuGet = async (url, txt) => {
  const H = window.Capacitor?.isNativePlatform?.() && window.Capacitor.Plugins.CapacitorHttp;
  if (H) { const q = await H.get({url, connectTimeout: 7000, readTimeout: 12000, responseType: txt ? 'text' : 'json'}); if (q.status !== 200) throw new Error(q.status); return txt || typeof q.data !== 'string' ? q.data : JSON.parse(q.data); }
  const ac = new AbortController(), t = setTimeout(() => ac.abort(), 12000); try { const q = await fetch(url, {signal: ac.signal}); if (!q.ok) throw new Error(q.status); return txt ? await q.text() : await q.json(); } finally { clearTimeout(t); }
};
const sAcc = s => (s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
const MESC = ['gener', 'febrer', 'març', 'abril', 'maig', 'juny', 'juliol', 'agost', 'setembre', 'octubre', 'novembre', 'desembre'];
const deM = i => (/^[ao]/.test(MESC[i]) ? 'd\'' : 'de ') + MESC[i], diaM = d => { const x = new Date(d + 'T12:00'), a = x.getFullYear() !== new Date().getFullYear() ? ` del ${x.getFullYear()}` : ''; return `${x.getDate()} ${deM(x.getMonth())}${a}`; };
// calendari de reserves: [[dia, estat, llits lliures]…] → períodes seguits (els forats de fins a 3 dies no compten)
function viuCal(D) {
  const g = []; for (const x of D || []) { const d = String(x.date || '').slice(0, 10), e = x.hutStatus; if (!d || !e) continue; const u = g.at(-1); if (u && u.e === e) u.b = d; else g.push({e, a: d, b: d, l: x.freeBeds ?? null, t: x.totalSleepingPlaces || 0}); }
  if (!g.length || !g.some(q => q.e === 'SERVICED')) return null;
  const S = []; for (const q of g) if (q.e === 'SERVICED') { const u = S.at(-1); if (u && (new Date(q.a) - new Date(u.b)) / 864e5 <= 4) u.b = q.b; else S.push({a: q.a, b: q.b}); }
  return {e: g[0].e, l: g[0].l, t: g[0].t, S: S.slice(0, 2), fi: g.at(-1).b, pl: g.find(q => q.e === 'UNSERVICED' && q.t)?.t || 0};
}
function viuObert(c, pl) {
  const avui = avDia(0), S = c.S.filter(q => q.b >= avui), ara = S[0] && S[0].a <= avui ? S[0] : null, nx = ara ? null : S[0], fins = q => q.b < c.fi ? ` al ${diaM(q.b)}` : '';
  if (ara) return `<b>Guardat ara</b>${ara.b < c.fi ? ', fins al ' + diaM(ara.b) : ''}${c.d === avui && c.l != null && c.e === 'SERVICED' ? ` · ${c.l ? `${c.l} ${c.l === 1 ? 'llit lliure' : 'llits lliures'} aquesta nit` : 'ple aquesta nit'}` : ''}`;
  return `<b>${c.e === 'UNSERVICED' ? 'Ara sense guarda, part lliure disponible' : pl ? 'Ara sense guarda' : 'Ara tancat'}</b>${nx ? ` · guardat ${fins(nx) ? 'del' : 'des del'} ${fins(nx) && nx.a.slice(0, 4) === nx.b.slice(0, 4) ? diaM(nx.a).replace(/ del \d{4}$/, '') : diaM(nx.a)}${fins(nx)}` : ''}`;
}
// «De junio a septiembre. Resto del año bajo demanda» → català; si hi ha alguna paraula que no coneixem, res
function viuTemp(t) {
  const M = {enero: 0, febrero: 1, marzo: 2, abril: 3, mayo: 4, junio: 5, julio: 6, agosto: 7, septiembre: 8, octubre: 9, noviembre: 10, diciembre: 11};
  let q = ' ' + String(t || '').toLowerCase().replace(/[().]/g, ' . ').replace(/\s+/g, ' ') + ' '; if (q.trim().length < 5) return '';
  const F = [], f = (re, v) => { q = q.replace(re, () => ` §${F.push(v) - 1} `); };
  q = q.replace(/abiert[oa]s? (en temporada )?(media y alta )?|abiert[oa]s? /g, ' '); f(/todo el año/g, 'tot l\'any'); f(/y b\/ petición reserva|bajo reserva|con reserva( previa)?/g, ', amb reserva'); f(/(el )?resto del año,? consultar[^.]*/g, '; la resta, consulta-ho'); f(/\.? ?(el )?resto del año,? (según|bajo) demanda/g, '; la resta, sota demanda'); f(/(\.|,| y)? ?(los )?fines de semana (el )?resto del año|\.?,? ?(el )?resto del año,? (abierto |los )*fines de semana/g, '; la resta, caps de setmana'); f(/primer fin de semana de/g, 'primer cap de setmana de'); f(/semana santa/g, 'Setmana Santa'); f(/puente de noviembre/g, 'pont de novembre');
  const D = {de: 'de', del: 'del', desde: 'de', hasta: 'a', a: 'a', al: 'al', y: 'i', el: 'el', la: 'la', principios: 'principis', principio: 'principis', mediados: 'mitjans', mitad: 'mitjans', finales: 'finals', excepto: 'excepte', setiembre: 'setembre'};
  const o = []; for (const w of q.split(/\s+/)) { if (!w || w === '.') continue; const k = w.replace(/,$/, ''); if (k[0] === '§') o.push(F[+k.slice(1)]); else if (/^\d+$/.test(k)) o.push(k); else if (k in M) o.push(MESC[M[k]]); else if (k in D) o.push(D[k]); else return ''; }
  const z = o.join(' ').replace(/ ([;,])/g, '$1').replace(/mitjans (?!del? )/g, 'mitjans de ').replace(/\bde ([ao])(?=\p{L}{3})/gu, 'd\'$1').replace(/\ba el\b/g, 'al').replace(/^(principis|mitjans|finals)/, 'de $1').replace(/\s+/g, ' ').trim(); return z.length > 5 ? z : '';
}
const VMO = 'Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec'.split(' ');
function viuOsm(h) {
  if (!h) return ''; if (/^(24\/7|Mo-Su( 00:00-24:00)?|Jan-Dec)$/.test(h.trim())) return 'tot l\'any'; const T = [], R = new RegExp(`^\\s*(${VMO.join('|')})(?: (\\d{1,2}))?\\s*-\\s*(${VMO.join('|')})(?: ?(\\d{1,2}))?(?:$|[ :])`);
  for (const q of h.split(/[;,]/)) { const m = R.exec(q); if (!m || /off|closed/.test(q)) continue; const a = VMO.indexOf(m[1]), b = VMO.indexOf(m[3]); T.push((m[2] ? `del ${+m[2]} ${deM(a)}` : deM(a)) + (m[4] ? ` al ${+m[4]} ${deM(b)}` : ` a ${MESC[b]}`)); if (T.length === 1 && a < 3 && b < 5) T.curt = 1; }
  return T.curt && T.length === 1 ? '' : T.slice(0, 2).join(' i ');
}
// places de la part lliure, escrites en francès a les notes de refuges.info
const viuHiv = t => { const m = /(?:hiver|hivernale?|hors[^.\n]{0,25}(?:gardien[a-z]*|gard[ée]e?|ouverture)|non[ -]gard[a-zé]*)[^.\n\d]{0,60}?(\d{1,2})(?:\s*[\/-]\s*\d+)?\s*(?:places?|pl\b|lits|couchages?|couchettes|personnes|matelas|pers\b)/i.exec(t || '') || /(\d{1,2})(?:\s*[\/-]\s*\d+)?\s*(?:places?|lits|couchages?|personnes)[^.\n\d]{0,45}?(?:hiver|hors[^.\n]{0,12}(?:gardien|p[ée]riode)|non[ -]gard)/i.exec(t || ''); return m ? +m[1] : 0; };
// quina foto ensenya l'interior, segons el que hi diu qui l'ha penjada
const viuInt = t => { t = sAcc(t).trim(); const n = t.length, X = /\b(terrasse|ensemble|batiments?|reserve|panneau|message|dessus|devant|derriere|exterieur|facade|vue (de|du|depuis|sur)|depuis|approche|sentier|toit)\b/.test(t); if (!n) return 0; if (/\b(interieurs?|dedans|interno|interni|inside|interior|innen|innenraum)\b/.test(t)) return n < 60 && !X ? 6 : n < 140 ? 4 : 0; return n < 50 && !X && /\b(dortoirs?|couchages?|couchettes?|mezzanine|bat[- ]?flancs?|poele|cheminee|lits?|matelas|chambre|cuisine|table|cucina|letti|coin (repas|cuisine|nuit))\b/.test(t) ? 4 : 0; };
const VIUF = {
  h: async e => { const c = viuCal(await viuGet(`https://www.hut-reservation.org/api/v1/reservation/getHutAvailability?hutId=${+e.h}&step=WIZARD`)); if (c) c.d = avDia(0); return c && {cal: c}; },
  y: async e => { const t = (await viuGet('https://entrepyr.eu/mountainhut/' + encodeURIComponent(e.y), true)).replace(/<(script|style)[\s\S]*?<\/\1>/g, '').replace(/<[^>]+>/g, ' ').replace(/&nbsp;/g, ' ').replace(/\s+/g, ' '), q = /(\d+) plazas guardadas \| (\d+) plazas no/.exec(t), o = viuTemp((/Temporada:\s*(.*?)\s*(?:Propietario|Tel[eé]fono|Capacidad)/.exec(t) || [])[1]); return {...(o ? {o} : {}), ...(q ? {pg: +q[1], ...(+q[2] ? {pl: +q[2]} : {})} : {})}; },
  ri: async (e, id) => {
    const [P, C] = await Promise.all([viuGet(`https://www.refuges.info/api/point?id=${id}&detail=complet&format=geojson&format_texte=texte`), viuGet(`https://www.refuges.info/api/commentaires?id_point=${id}&format_texte=texte&format=json`)]), q = P.features?.[0]?.properties, L = Object.values(C).filter(c => c && c.id_commentaire), F = L.filter(c => c['photo-reduite']), o = {f: F.length};
    let b = null, n = 0; for (const c of F) { const v = viuInt(c.texte_commentaire); if (v > n || v && v === n && c.id_commentaire > b) { n = v; b = c.id_commentaire; } } if (b) o.fi = b;
    if (L.length) o.uc = L.map(c => String(c.date_commentaire).slice(0, 10)).sort().at(-1);
    if (q) { const v = +q.places?.valeur || 0, w = viuHiv(q.remarque?.valeur); if (v) o.rp = v; if (w) o.rw = w; const s = q.etat?.valeur || ''; if (q.etat?.id && q.etat.id !== 'ouverture' && s) o.s = s; else o.s = ''; } return o; },
  c: async e => { const d = await viuGet('https://api.camptocamp.org/waypoints/' + +e.c), F = d.associations?.images || [], o = {}; if (F.length) o.cf = F.length; let n = 0; for (const f of F) { const v = viuInt((f.locales || []).map(l => l.title).join(' / ')); if (v > n) { n = v; o.ci = f.document_id; } } if (d.capacity_staffed) o.cg = d.capacity_staffed; if (d.capacity) o.cl = d.capacity; return o; },
  osm: async (e, id, p) => { const m = /^o?([nwr])?(\d+)$/.exec(p.id), t = m && (await viuGet(`https://api.openstreetmap.org/api/0.6/${{n: 'node', w: 'way', r: 'relation'}[m[1] || 'n']}/${m[2]}.json`)).elements?.[0]?.tags; if (!t) return {}; const o = {}, h = viuOsm(t.opening_hours); if (h) o.oh = h; const f = t.phone || t['contact:phone']; if (f) o.tel = f.split(';')[0].trim(); const w = okUrl(t.website || t['contact:website']); if (w) o.web = w; const b = parseInt(t.beds || t.capacity); if (b) o.ob = b; return o; }
};
async function viuRefugi(p) {
  if (p.k !== 'r' || p.own || VIU.on.has(p.id)) return;
  if (!VIU.m) VIU.m = await DB.get('refugiviu').catch(() => null) || {};
  const abans = VIU.m[p.id], pinta = () => { if (fx.id !== p.id) return; const b = pop.el.querySelector('.hinf'); if (b) { const h = hutInfo(p); if (b.innerHTML !== h) b.innerHTML = h; } };
  if (abans) pinta();
  if (!navigator.onLine || abans && Date.now() - abans.t < VIU.H) return;
  const e = (st.webs || {})[p.id] || {}, ri = parseInt(p.ri && p.ri.u || e.i) || 0, N = {t: Date.now()}, J = [e.h && 'h', e.y && 'y', ri && 'ri', e.c && 'c', /^(o[nwr])?\d+$/.test(p.id) && 'osm'].filter(Boolean); if (!J.length) return;
  VIU.on.add(p.id); let bo = 0;
  await Promise.all(J.map(async k => { try { const v = await VIUF[k](e, ri, p); if (v) { Object.assign(N, v); bo++; VIU.m[p.id] = {...abans, ...N, t: abans ? abans.t : 0}; pinta(); } } catch (x) {} }));
  VIU.on.delete(p.id); if (!bo) return;
  VIU.m[p.id] = bo === J.length ? N : {...abans, ...N}; const K = Object.keys(VIU.m); if (K.length > 600) for (const k of K.sort((a, b) => VIU.m[a].t - VIU.m[b].t).slice(0, 100)) delete VIU.m[k];
  DB.set('refugiviu', VIU.m).catch(() => {}); pinta();
}
// el que sabem d'un refugi: places, serveis, telèfon i on llegir-ne més
function hutInfo(p) {
  const r = p.ri, x = p.x || {}, V = VIU.m && VIU.m[p.id] || {}, e = {...((st.webs || {})[p.id] || {})}; for (const k of ['f', 'fi', 'cf', 'ci', 'pg', 'pl', 'o']) if (V[k]) e[k] = V[k];
  if (V.f === 0) delete e.f, delete e.fi;
  const gu = hutT(p) === 'guardat' || !r && e.pg, pg = V.pg || V.rp || V.cg || e.pg || V.ob || +x.b || r && r.pl || 0, pl0 = V.cal && V.cal.pl || V.pl || V.rw || (V.cl && V.cl < pg ? V.cl : 0) || e.pl || 0, pl = pl0 < pg || V.cal && V.cal.pl || e.y ? pl0 : 0;
  const plc = gu ? [pg ? `${pg} places amb guarda` : '', pl ? `${pl} a la part lliure` : ''] : [r ? (V.rp || r.pl ? `${V.rp || r.pl} places${r.m ? ` (${r.m} amb matalàs)` : ''}` : '') : V.ob || x.b ? (V.ob || x.b) + ' places' : ''];
  const t = [...plc, ...(r ? [...(r.f || '')].map(c => RIF[c]) : [gu && pl ? '' : x.w === 'yes' ? 'té part lliure a l\'hivern' : x.w === 'no' ? 'sense part lliure' : '', x.op])];
  // x: la web que hi ha a OpenStreetMap ja no és del refugi; w: web, r: pàgina de reserves d'Entrepyr, t: telèfon, p i l: la seva pàgina a Pyrénées Refuges i a Refugis Lliures
  const web = okUrl(e.w || V.web || (e.x ? '' : x.web)), tel = e.t || V.tel || x.ph, dom = web ? web.split('/')[2].replace(/^www\./, '') : '', B = [];
  if (e.b) B.push(`<a class="pri" href="${esc(okUrl(e.b))}" target="_blank" rel="noopener">${UI.llit}<span>Reserva</span></a>`);
  else if (e.h) B.push(`<a class="pri" href="https://www.hut-reservation.org/reservation/book-hut/${+e.h}/wizard" target="_blank" rel="noopener">${UI.llit}<span>Reserva</span></a>`);
  if (web) B.push(`<a href="${esc(web)}" target="_blank" rel="noopener">${UI.web}<span>${({'feec.cat': 'Web FEEC', 'uec.cat': 'Web UEC', 'fam.es': 'Web FAM', 'cee.cat': 'Web CEE', 'visitandorra.com': 'Visit Andorra'})[dom] || 'Web'}</span></a>`);
  if (tel) B.push(`<a href="tel:${esc(tel.replace(/[^+\d]/g, ''))}">${UI.tel}<span>Truca</span></a>`);
  // i: el seu número a refuges.info (als Alps els refugis surten d'OpenStreetMap i no porten l'enllaç)
  const ru = r && r.u || e.i;
  const nf = n => n ? ` · ${n} ${n === 1 ? 'foto' : 'fotos'}` : '', RU = 'https://www.refuges.info/point/' + encodeURI(ru), C2 = 'https://www.camptocamp.org/', G = t => enll('https://www.google.com/search?udm=2&q=' + encodeURIComponent(`${p.name} ${p.ele ? p.ele + ' m ' : ''}${t}`), t ? 'Busca fotos de l\'interior' : 'Fotos a Google');
  const din = ru && e.fi ? RU + '#C' + +e.fi : e.ci ? C2 + 'images/' + +e.ci : '', teF = ru && e.f || e.p || e.l || e.m || e.k || e.cf;
  const PG = [ru && enll(RU, 'refuges.info' + nf(e.f)), e.p && enll('https://www.pyrenees-refuges.com/' + e.p, 'Pyrénées Refuges'), e.l && enll('https://refugislliures.org/refugi.php?id=' + e.l, 'Refugis Lliures'), e.k && enll('https://www.capanneti.ch/it/capanne/' + encodeURI(e.k), 'capanneti.ch'), e.m && enll('https://www.escursionismo.it/rifugi-bivacchi/' + encodeURI(e.m), 'Escursionismo.it'), e.c && enll(C2 + 'waypoints/' + +e.c, 'camptocamp' + nf(e.cf))].filter(Boolean).slice(0, 3 - (e.f > 2 || !!din));
  const L = [din && enll(din, 'Foto de l\'interior').replace('<a ', '<a class="din" '), ...PG, p.name && !din && G(teF ? '(intérieur OR interno OR innen OR interior)' : '')].filter(Boolean);
  const T = t.filter(Boolean);
  return `${(V.s ?? (r && r.s)) ? `<p class="fav"><b>⚠ ${esc(V.s ?? r.s)}</b></p>` : ''}${T.length ? `<p class="fin">${esc(T.join(' · '))}</p>` : ''}${V.cal ? `<p class="obr">${viuObert(V.cal, pl)}</p>` : e.o || V.oh ? `<p class="obr"><b>Obert</b> ${esc(e.o || V.oh)}</p>` : ''}${B.length ? `<div class="rsv">${B.join('')}</div>` : ''}${L.length ? `<div class="lnk">${L.join('')}</div>` : ''}`;
}
function popupHtml(p) {
  const d = done(p), t = d.tid && st.meta.get(d.tid), ref = p.k === 'r';
  const M = p.k === 'c' && (isRoadCol(p) || p.sub === 'track') ? ['bici', 'peu', 'esqui'] : MODES;
  const tg = m => `<button type="button" data-act="tog" data-mode="${m}" class="${d[m] ? 'on' : ''}" aria-pressed="${d[m]}" aria-label="${MLAB[m]}">${ICON[m]}<span>${{peu: 'A peu', esqui: 'Esquís', bici: 'Bici'}[m]}</span></button>`;
  const det = d.any ? (t && (d.auto.bici || d.auto.peu || d.auto.esqui) ? `Detectat a <button type="button" data-act="route" data-id="${esc(t.id)}">${esc(t.name)}</button>` : '') : st.noauto?.has(p.id) ? 'No es detecta sol: no sabem del cert on és. Si l\'has pujat, marca\'l a mà.' : '';
  const sub = [ref ? RIT[hutT(p)] || 'Refugi' : p.k === 'p' && p.ele ? '' : p.sub === 'final' ? 'Pujada per carretera' : KIND[p.k] + (p.k === 'c' && SUB[p.sub] ? ' ' + SUB[p.sub] : ''), p.ele ? fmtN(p.ele) + ' m' : '', p.own ? 'punt propi' : '', ...p.lists.map(l => st.groups.get(l)?.curt || st.groups.get(l)?.nom || l)].filter(Boolean).join(' · ');
  const A = st.apm.get(p.id);
  const climbs = p.k === 'c' ? poFitxa(p) : '';
  const apm = !A && !PO.R.has(p.id) && p.k === 'c' && (p.sub === 'road' || p.lists.some(l => /bici/.test(l))) ? enll('https://www.google.com/search?q=' + encodeURIComponent('site:altimetrias.net ' + p.name), 'Altimetria (APM)') : '';
  const pas = $('#prof').hidden || !prof.t || prof.po && prof.po.id === p.id ? [] : prof.peaks.filter(x => x.p.id === p.id);
  const L = [isGoal(p) && 'Objectius', ...st.ulists.filter(l => ulHas(l, 'p', p.id)).map(l => l.nom)].filter(Boolean), osm = osmUrl(p);
  return `<div class="pp fxa" data-pid="${esc(p.id)}"><div class="fxh"><span class="ico pk${d.any ? ' done' : ''}">${svgFor(p)}</span><div><h3>${esc(p.name)}</h3><p class="sub">${esc(sub)}</p></div>${perillCim(p)}<button type="button" class="fxx" data-act="tanca" aria-label="Tanca la fitxa">✕</button></div>
    ${pas.length ? `<p class="pas">La ruta hi passa al km ${pas.map(x => fmtN(x.km, 1)).join(' i ')}</p>` : ''}
    <div class="tw"><a class="twa" href="${mbUrl(p.lat, p.lon, p.ele)}" target="_blank" rel="noopener" aria-label="El temps. Obre la previsió de 7 dies">${tempsHtml(p)}</a><div class="twl"><a href="${mbUrl(p.lat, p.lon, p.ele)}" target="_blank" rel="noopener">7 dies ›</a><a href="${mbUrl(p.lat, p.lon, p.ele, 'multi')}" target="_blank" rel="noopener">Multimodel ›</a></div></div>
    <div class="fxr"><button type="button" class="btn primary" data-act="ruta">${UI.fins}Ruta fins aquí</button><button type="button" class="fxf${d.any ? ' si' : ''}" data-act="fet" aria-expanded="${!!fx.fet}">${UI.fet}${d.any ? (ref ? 'Hi has estat' : 'Fet') + (d.date ? ' · ' + d.date.split('-').reverse().map((x, i) => i < 2 ? +x : x.slice(2)).join('/') : '') : ref ? 'Hi he estat' : 'Ja l\'he fet'}</button></div>
    ${fx.fet ? `<div class="fxe">${M.map(tg).join('')}</div>` : ''}
    ${det ? `<p class="st">${det}</p>` : ''}
    ${wxBad(p.id) ? `<p class="wxw">⚠ Mal temps previst ${esc(wxBad(p.id))}</p>` : ''}
    <div class="acc min"><button type="button" data-act="tolist" class="${L.length ? 'on' : ''}">${UI.llistaMes}<span>${L.length ? esc(L.length === 1 ? L[0] : L.length + ' llistes') : 'Llista'}</span></button><button type="button" data-act="pano">${UI.panorama}<span>Què s'hi veu</span></button><a href="${stravaHeatUrl(p.lat, p.lon, 14)}" target="_blank" rel="noopener">${UI.heat}<span>Heatmap</span></a></div>
    ${ref ? `<div class="hinf">${hutInfo(p)}</div>` : ''}${climbs}
    ${osm || apm || p.own ? `<div class="peu">${apm}${osm ? enll(osm, 'Dades a OpenStreetMap') : ''}${p.own ? '<button type="button" data-act="delpt">Esborra el punt</button>' : ''}</div>` : ''}</div>`;
}
// la fitxa va a baix, com el perfil: el mapa i el punt es continuen veient
const pop = {el: $('#fitxa'), isOpen: () => !!fx.id, getElement: () => pop.el, setContent(h) { const y = pop.el.scrollTop; pop.el.innerHTML = h; pop.el.scrollTop = y; }};
function tancaFitxa() { if (!fx.id) return false; fx.id = null; pop.el.hidden = true; pop.el.innerHTML = ''; document.body.classList.remove('ambfitxa'); marks.redraw(); return true; }
function openPeak(id, fly) {
  const p = st.pts.get(id); if (!p) return;
  map.closePopup(); $('#layers').hidden = true; $('#bpaMenu').hidden = true;
  if (!ample() && sheetState !== 'peek') setSheet('peek');
  if (fx.id !== id) fx.fet = false; fx.id = id; pop.el.hidden = false; pop.el.scrollTop = 0; pop.setContent(popupHtml(p)); document.body.classList.add('ambfitxa');
  if (fly) map.setView([p.lat, p.lon], Math.max(map.getZoom(), 12), {animate: false});
  viuRefugi(p).catch(() => {}); tempsCim(p).catch(() => {});
  if (!AV.data && esHivern()) loadAllaus().then(() => { if (fx.id === id && pop.el.querySelector('.fxh') && !pop.el.querySelector('.fxp')) pop.setContent(popupHtml(p)); }).catch(() => {});
  // si la fitxa tapa el punt, es mou el mapa el just perquè quedi al mig de la part que es veu
  if (ape()) { const q = map.latLngToContainerPoint([p.lat, p.lon]), [l, R] = lliureA(), H = innerHeight; if (fly || q.x < l + 24 || q.x > R - 24 || q.y < 80 || q.y > H - 24) map.panBy([q.x - (l + R) / 2, q.y - (H + 50) / 2], {animate: !fly}); return marks.redraw(); }
  const q = map.latLngToContainerPoint([p.lat, p.lon]), wide = ample(), dalt = 74, H = map.getSize().y, mapb = wide ? 0 : visibleSheet(), baix = H - mapb - 10 - pop.el.offsetHeight, W = wide ? innerWidth - 400 : innerWidth;
  if (fly || q.y < dalt + 24 || q.y > baix - 24 || q.x < 24 || q.x > W - 24) map.panBy([q.x - W / 2, q.y - (dalt + Math.max(dalt + 60, baix)) / 2], {animate: !fly});
  marks.redraw();
}
pop.el.onclick = e => onPopClick(e);
map.on('popupopen', () => document.body.classList.add('ambpop')); map.on('popupclose', () => document.body.classList.remove('ambpop'));
map.on('popupopen', e => { e.popup.getElement().onclick = onPopClick; });
setTimeout(() => ask('cercaprep').catch(() => {}), 9000);   // deixa la cerca a punt sense aturar res
const later = f => { const id = fx.id; setTimeout(() => id && fx.id === id && f(), 0); };
function listChooser(p) {
  return `<div class="pp" data-pid="${esc(p.id)}"><h3>Afegeix «${esc(p.name)}» a…</h3><div class="ullist"><button type="button" data-act="addl" data-l="goals" class="${isGoal(p) ? 'on' : ''}">Objectius${isGoal(p) ? ' ✓' : ''}</button>${st.ulists.filter(l => !l.carp).map(l => `<button type="button" data-act="addl" data-l="${esc(l.id)}" class="${ulHas(l, 'p', p.id) ? 'on' : ''}">${esc(l.nom)}${ulHas(l, 'p', p.id) ? ' ✓' : ''}</button>`).join('')}<button type="button" data-act="pcarp">Carpeta de «Per fer»…</button></div>
      <div class="ulnew"><input id="popUlName" placeholder="Llista nova…" maxlength="60"><button type="button" class="btn" data-act="newl">Crea</button></div><button type="button" class="linkb" data-act="back">‹ Fet</button></div>`;
}
function toggleGoal(p) {
  if (st.goals[p.id]) delete st.goals[p.id]; else { st.goals[p.id] = [p.id, p.name, p.k, p.ele, p.lat, p.lon, p.sub]; clearTimeout(WX.tm); WX.tm = setTimeout(loadWx, 1500); }
  rebuildCand(); marks.redraw(); invalidate('reptes'); saveKV();
}
function onPopClick(e) {
  const b = e.target.closest('.pp [data-act]'); if (!b) return;
  if (e.stopPropagation) e.stopPropagation();
  const p = st.pts.get(b.closest('.pp').dataset.pid);
  if (b.dataset.act === 'tanca') return tancaFitxa();
  if (b.dataset.act === 'pano' && p) { tancaFitxa(); return obreCam(L.latLng(p.lat, p.lon)); }
  if (b.dataset.act === 'po' && p) return poObre(p.id, +b.dataset.i); if (b.dataset.act === 'pov' && p) return obreVoltaPorts(p.id);
  if (b.dataset.act === 'ruta' && p) return rutaFins(p);
  if (b.dataset.act === 'fet' && p) { tic(6); fx.fet = !fx.fet; return later(() => pop.setContent(popupHtml(p))); }
  if (b.dataset.act === 'bpa' && p) { const z = suggestRegion(p.lat, p.lon); return z && obreBpa(z.x.r, L.latLng(p.lat, p.lon)); }
  if (b.dataset.act === 'route') { tancaFitxa(); return selectTrack(b.dataset.id, true); }
  if (!p) return;
  if (b.dataset.act === 'tog') { tic(18);
    const mode = b.dataset.mode, d = done(p), next = !d[mode], m = {...(st.marks[p.id] || {})};
    if (next === d.auto[mode]) delete m[mode]; else m[mode] = next;
    if (next && !d.date) m.date = today();
    if (MODES.some(k => k in m)) { m.p = [p.id, p.name, p.k, p.ele, p.lat, p.lon, p.sub]; st.marks[p.id] = m; } else delete st.marks[p.id];
    later(() => pop.setContent(popupHtml(p))); dataChanged();
    saveKV(); ask('marks', {marks: st.marks});
  }
  if (b.dataset.act === 'goal') { toggleGoal(p); later(() => pop.setContent(popupHtml(p))); }
  if (b.dataset.act === 'tolist') return later(() => pop.setContent(listChooser(p)));
  if (b.dataset.act === 'addl') {
    const lid = b.dataset.l;
    if (lid === 'goals') { toggleGoal(p); toast(isGoal(p) ? 'Afegit als teus objectius' : 'Tret dels objectius', 2000); }
    else { const l = st.ulists.find(x => x.id === lid); if (l && ulHas(l, 'p', p.id)) { delFromList(l.id, 'p', p.id); toast(`Tret de «${l.nom}»`, 2000); } else if (l) { addToList(lid, 'p', p.id, true); toast(`Afegit a «${l.nom}»`, 2000); } }
    invalidate('reptes'); return later(() => pop.setContent(listChooser(p)));
  }
  if (b.dataset.act === 'pcarp') return triaCarpeta({cap: false, fet: l => { l.us = Date.now(); addToList(l.id, 'p', p.id); carpPinta(); }});
  if (b.dataset.act === 'newl') { const inp = pop.getElement().querySelector('#popUlName'); const l = newList(inp && inp.value); addToList(l.id, 'p', p.id, true); toast(`Afegit a «${l.nom}»`, 2500); return later(() => pop.setContent(listChooser(p))); }
  if (b.dataset.act === 'back') return later(() => pop.setContent(popupHtml(p)));
  if (b.dataset.act === 'delpt') { st.custom = st.custom.filter(c => c.id !== p.id); tancaFitxa(); mergeCustom(); dataChanged(); saveKV(); ask('custom', {custom: st.custom}); }
}
map.on('click', e => {
  $('#layers').hidden = true; $('#bpaMenu').hidden = true;
  if (st.adding) return addPointAt(e.latlng);
  if (VO.on && VO.P) return vpToca(marks.hit(e.containerPoint), e.latlng);
  if (VO.on) { const q = marks.hit(e.containerPoint); return voltaPunt(q ? L.latLng(q.lat, q.lon) : e.latlng); }
  if (PL.on) { const q = marks.hit(e.containerPoint); const l = q ? L.latLng(q.lat, q.lon) : e.latlng; return addPoint(l); }
  const p = marks.hit(e.containerPoint);
  if (p) { if (p._tros) { ask('xdesa', {fila: p._tros}).catch(() => {}); p._tros = null; } return openPeak(p.id); } const pm = cimDelMapa(e.latlng); if (pm) return openPeak(pm.id);
  if (rmToca(e)) return; if (carpMapa(e)) return;
  if (tancaFitxa()) return;
  if (OV.allaus && openAllausAt(e.latlng)) return;
  if (st.sel) selectTrack(null);
});
function addPointAt(ll) {
  st.adding = false; document.body.classList.remove('adding');
  L.popup({minWidth: 240}).setLatLng(ll).setContent(`<div class="pp"><h3>Punt nou</h3><p class="sub">${ll.lat.toFixed(5)}, ${ll.lng.toFixed(5)}</p>
    <form id="ptForm"><input id="ptName" placeholder="Nom" required maxlength="80"><input id="ptEle" type="number" inputmode="numeric" placeholder="Altitud (m)" min="0" max="8900">
    <select id="ptK"><option value="p">Cim</option><option value="c">Coll</option><option value="r">Refugi</option></select><button class="btn primary" type="submit">Desa</button></form></div>`).openOn(map);
  $('#ptForm').onsubmit = ev => {
    ev.preventDefault();
    const id = 'u' + Date.now().toString(36);
    st.custom.push({id, name: $('#ptName').value.trim(), ele: $('#ptEle').value ? +$('#ptEle').value : null, k: $('#ptK').value, lat: +ll.lat.toFixed(6), lon: +ll.lng.toFixed(6)});
    mergeCustom(); dataChanged(); map.closePopup(); openPeak(id); saveKV(); ask('custom', {custom: st.custom});
  };
}
async function showTrekProfile(g) {
  if (st.follow) { toast(st.follow.lliure ? 'Primer atura la gravació' : 'Ara mateix el perfil mostra la ruta que segueixes', 3000); return; }
  if (!st.trek || st.trek.id !== g.id) { await showGroupOnMap(g); if (!st.trek) return; }
  if (st.sel) { st.sel = null; $$('#routeList li.sel').forEach(li => li.classList.remove('sel')); }
  selLayer.clearLayers(); prof.cursor = null; prof.dot = null;
  const t = st.trek.t, pc = st.cover[g.id];
  showProfile({name: g.nom, gain: g.geo.up}, t);
  prof.trek = g.id;
  if (pc) $('#pExtra').textContent = `${Math.round(pc * 100)} % fet`;
  if (!ample() && sheetState === 'ple') setSheet('mig');
}
async function selectTrack(id, fit) {
  if (st.sel !== id) st.actMenu = null; st.sel = id; selLayer.clearLayers(); requestAnimationFrame(carpPinta);
  if (!st.follow) { prof.cursor = null; prof.trek = null; }
  $$('#routeList li[data-id]').forEach(li => li.classList.toggle('sel', li.dataset.id === id));
  if (!id) { if (!st.follow) { $('#prof').hidden = true; prof.t = null; prof.rm = null; prof.po = null; } return; }
  const t = await ask('track', {tid: id}); if (!t || st.sel !== id) return;
  const ll = Array.from(t.lat, (a, i) => [a, t.lon[i]]);
  L.polyline(ll, {color: '#0b0f13', weight: 7, opacity: .6, interactive: false}).addTo(selLayer);
  const pl = L.polyline(ll, {color: '#4cd3ff', weight: 3.5, interactive: false}).addTo(selLayer);
  if (!st.follow) showProfile(st.meta.get(id), t);
  if (fit) { if (!ample()) setSheet('peek'); const q = padding(), h = !ample() && !ape() && !$('#prof').hidden ? $('#prof').offsetHeight + 10 : 0; map.fitBounds(pl.getBounds(), {...q, paddingBottomRight: [q.paddingBottomRight[0], q.paddingBottomRight[1] + h]}); }
}

/* ---------- ports de bici ----------
   data/ports.json: 4.400 ports i pujades asfaltades dels Alps, el Pirineu i Catalunya, del més important al menys, amb les seves vessants [des d'on, km, m, %, % del km més dur].
   data/ports/<lon>_<lat>.json: el traçat i l'altitud cada 100 m de cada vessant. Calculat amb OpenStreetMap i Mapterhorn. */
const PO = {R: new Map(), A: [], C: new Map(), seq: 0, ara: null};
const poPreu = fetch('data/ports.json').then(r => r.json());
async function poCarrega() {
  const L_ = await poPreu;
  L_.forEach(([id, nom, ele, la, lo, f, V, al, h], i) => {
    const v = st.pts.get('on' + id); if (v && !st.marks[v.id] && !st.goals[v.id] && !v.lists.length) st.pts.delete('on' + id);
    const p = addPt([id, nom, 'c', ele, la, lo, f & 1 ? 'road' : 'final']); if (p.k !== 'c') return; if (p.sub !== 'final') p.sub = 'road'; p.pz = i < 110 ? 7 : i < 420 ? 8 : i < 1300 ? 9 : i < 2600 ? 10 : 11; p.pv = 1 - i / L_.length;
    PO.R.set(id, {V, h, c: Math.floor(lo) + '_' + Math.floor(la)}); p.tc = !!h && !h[2] && poTancat(PO.R.get(id)); PO.A.push(p);
  });
  st.ports = PO.A; rebuildCand(); marks.redraw(); if (fx.id && PO.R.has(fx.id)) pop.setContent(popupHtml(st.pts.get(fx.id)));
}
function poCel(c) { let q = PO.C.get(c); if (!q) { PO.C.set(c, q = {G: null, p: fetch(`data/ports/${c}.json`).then(r => { if (!r.ok) throw 0; return r.json(); }).then(G => (q.G = G))}); q.p.catch(() => PO.C.delete(c)); } return q; }
const poNums = s => { const O = []; for (let i = 0; i < s.length;) { let r = 0, h = 0, b; do { b = s.charCodeAt(i++) - 63; r |= (b & 31) << h; h += 5; } while (b >= 32); O.push(r & 1 ? ~(r >> 1) : r >> 1); } return O; };
// l'altitud cada 100 m: {d, ele}, en km i metres
function poPerf(G, i) {
  const g = G[i]; if (g.length === 2) { const q = poPerf(G, g[1]), D = q.d[q.d.length - 1], k = Math.max(0, q.d.findIndex(d => d >= D - g[0] / 1000 - .03)); return {d: q.d.slice(k).map(d => d - q.d[k]), ele: q.ele.slice(k), k0: q.d[k]}; }
  let e = 0; const E = poNums(g[2]).map(x => e += x), n = E.length - 1; return {d: E.map((_, j) => j * g[0] / 1000 / n), ele: E, k0: 0};
}
function poTrac(p, i, cru) {
  const G = poCel(PO.R.get(p.id).c).G[p.id], g = G[i], P = poPerf(G, i), F = g.length === 2 ? G[g[1]] : g, N = poNums(F[1]), la = [], lo = [], D = [0]; let a = 0, b = 0;
  for (let k = 0; k < N.length; k += 2) { a += N[k]; b += N[k + 1]; la.push(a / 1e5); lo.push(b / 1e5); const n = la.length - 1; if (n) D.push(D[n - 1] + hav(la[n - 1], lo[n - 1], la[n], lo[n]) / 1000); }
  const f = F[0] / 1000 / (D[D.length - 1] || 1), Q = P.d.map((d, k) => [d, P.ele[k]]), X = D.map((d, k) => [d * f - P.k0, k]).filter(x => x[0] > .02 && x[0] < P.d[P.d.length - 1] - .02), t = {lat: [], lon: [], ele: [], d: [], hasEle: true, peaks: []}; let v = 0, j = 0, s = 0;
  const posa = (d, k) => { if (k != null) { t.lat.push(la[k]); t.lon.push(lo[k]); } else { const q = (d + P.k0) / f; while (s < D.length - 2 && D[s + 1] < q) s++; const u = Math.max(0, Math.min(1, (q - D[s]) / (D[s + 1] - D[s] || 1))); t.lat.push(la[s] + u * (la[s + 1] - la[s])); t.lon.push(lo[s] + u * (lo[s + 1] - lo[s])); } while (v < Q.length - 2 && Q[v + 1][0] < d) v++; const u = Math.max(0, Math.min(1, (d - Q[v][0]) / (Q[v + 1][0] - Q[v][0] || 1))); t.ele.push(Q[v][1] + u * (Q[v + 1][1] - Q[v][1])); t.d.push(d); };
  for (const [d] of Q) { while (j < X.length && X[j][0] < d - 1e-6) posa(X[j][0], X[j++][1]); posa(d); }
  if (cru) return t;
  // els ports per on es passa pujant
  const x0 = Math.min(...t.lat) - .001, x1 = Math.max(...t.lat) + .001, y0 = Math.min(...t.lon) - .001, y1 = Math.max(...t.lon) + .001, km = t.d[t.d.length - 1];
  for (const q of PO.A) if (q.sub === 'road' && q.lat > x0 && q.lat < x1 && q.lon > y0 && q.lon < y1 && q.id !== p.id) { let m = 1e9, k = 0; for (let z = 0; z < t.lat.length; z++) { const h = hav(q.lat, q.lon, t.lat[z], t.lon[z]); if (h < m) { m = h; k = z; } } if (m < 90 && km - t.d[k] > .3) t.peaks.push({id: q.id, km: t.d[k]}); }
  t.peaks.sort((q, z) => q.km - z.km); t.peaks.push({id: p.id, km}); return t;
}
// el perfil petit de cada vessant, amb els mateixos colors que el gran
function poMini(G, i) {
  const {d, ele} = poPerf(G, i), D = d[d.length - 1], W = 72, H = 30, lo = ele[0], hi = Math.max(...ele), x = k => (k / D * W).toFixed(1), y = e => (H - 3 - (e - lo) / (hi - lo || 1) * (H - 6)).toFixed(1);
  const S = sections(d, ele, true).map(s => { const P = []; for (let k = 0; k < d.length; k++) if (d[k] >= s.k0 - 1e-6 && d[k] <= s.k1 + 1e-6) P.push(x(d[k]) + ' ' + y(ele[k])); return `<path d="M${x(s.k0)} ${H}L${P.join('L')}L${x(s.k1)} ${H}Z" fill="${gradeCol(s.g, true)}"/>`; }).join('');
  return `<svg viewBox="0 0 ${W} ${H}" aria-hidden="true">${S}<path d="M${d.map((k, j) => x(k) + ' ' + y(ele[j])).join('L')}" fill="none" stroke="currentColor" stroke-width="1.4"/></svg>`;
}
const poPer = v => v[0] ? `per ${v[0]}` : 'Pujada', poDada = v => `${fmtN(v[1], 1)} km · ${fmtN(v[2])} m · ${fmtN(v[3], 1)} %`;
function poFitxa(p) {
  const r = PO.R.get(p.id), A = st.apm.get(p.id), url = c => `<a href="${apmUrl(c[0])}" target="_blank" rel="noopener"><span>per ${esc(c[1])}</span><i>${fmtN(c[2], 1)} km · ${fmtN(c[3])} m · ${fmtN(c[4], 1)} %</i></a>`;
  if (!r) return A ? `<div class="apm"><b>Pujades en bici · Altimetrías</b>${A.c.map(url).join('')}</div>` : '';
  const q = poCel(r.c); if (!q.G) q.p.then(() => { if (fx.id === p.id) pop.setContent(popupHtml(p)); }).catch(() => {});
  const G = q.G && q.G[p.id], igual = c => r.V.some(v => Math.abs(v[1] - c[2]) < .2 * c[2] && Math.abs(v[1] * v[3] * 10 - c[3]) < .2 * c[3]), F = A ? A.c.filter(c => !igual(c)) : [], T = A ? A.c.filter(igual) : [];
  if (!PO.T.has(p.id)) poTemps(p); const TL = PO.T.get(p.id);
  return `<div class="po"><b>Pujades amb bici</b>${poHiv(r)}${r.V.map((v, i) => `<button type="button" data-act="po" data-i="${i}"><span class="pom">${G ? poMini(G, i) : ''}</span><span class="pot"><b>${esc(poPer(v))}</b><small>${r.h && r.h[2] && r.h[2].includes(i) ? `<em class="pon" aria-label="Sol tancar a l'hivern">${UI.neu}</em>` : ''}${poDada(v)}</small></span>${poTm(p.id, i, v)}${UI.avant || '<i>›</i>'}</button>`).join('')}${PO.buscant === p.id ? '<p class="poa"><span>Buscant els teus temps a Strava…</span></p>' : ''}<button type="button" class="povb" data-act="pov">${UI.volta}<span class="pot"><b>Volta amb altres ports</b></span>${UI.avant || '<i>›</i>'}</button>${F.length ? `<div class="apm">${F.map(url).join('')}</div>` : ''}${T.length ? `<p class="poa"><span>Altimetrías</span>${T.map(c => `<a href="${apmUrl(c[0])}" target="_blank" rel="noopener">per ${esc(c[1])} ↗</a>`).join('')}</p>` : ''}</div>`;
}
async function poObre(id, i, quiet) {
  const p = st.pts.get(id), r = PO.R.get(id); if (!p || !r) return; if (st.follow) return toast(st.follow.lliure ? 'Primer atura la gravació' : 'Ara mateix el perfil mostra la ruta que segueixes', 3000);
  const s = ++PO.seq; try { await poCel(r.c).p; } catch (e) { return toast(`Sense connexió: no s'ha pogut baixar`, 3500); } if (s !== PO.seq) return;
  tic(); tancaFitxa(); selectTrack(null); const t = poTrac(p, i), v = r.V[i], ll = t.lat.map((a, k) => [a, t.lon[k]]);
  L.polyline(ll, {color: '#0b0f13', weight: 8, opacity: .6, interactive: false}).addTo(selLayer);
  for (const x of sections(t.d, t.ele, true)) { const P = ll.filter((_, k) => t.d[k] >= x.k0 - 1e-6 && t.d[k] <= x.k1 + 1e-6); if (P.length > 1) L.polyline(P, {color: gradeCol(x.g, true), weight: 4.5, interactive: false}).addTo(selLayer); }
  L.circleMarker(ll[0], {radius: 6, color: '#0b0f13', weight: 2, fillColor: '#4fbf68', fillOpacity: 1, interactive: false}).addTo(selLayer);
  PO.ara = {id, i}; showProfile({name: p.name, mode: 'bici', gain: v[2]}, t); prof.trek = 'port:' + id + ':' + i; $('#pExtra').textContent = `${r.V.length < 2 && v[0] ? poPer(v) + ' · ' : ''}${fmtN(v[3], 1)} % · km més dur ${fmtN(v[4], 1)} %`;
  if (!ample() && sheetState !== 'peek') setSheet('peek'); if (quiet) return;
  const q = padding(), h = !ample() && !ape() ? $('#prof').offsetHeight + 10 : 0; map.fitBounds(L.latLngBounds(ll), {...q, paddingBottomRight: [q.paddingBottomRight[0], q.paddingBottomRight[1] + h]});
}
const poTm = (id, i, v) => { const b = poMillor(id, i); return `<span class="ptm${b ? ' meu' : ''}"><b>${b ? '' : '~'}${poHm(b ? b.h : Math.round(poHores(v) * 12) / 12)}</b><small>${b ? 'millor' : 'previst'}</small></span>`; };
// sota el perfil: les vessants, si sol estar obert, els teus temps i el vent
function poTira() {
  const o = prof.po, el = $('#pPort'), r = o && PO.R.get(o.id); $('#prof').classList.toggle('po', !!o); el.hidden = !r; $('#pObre').textContent = o ? 'Desa' : 'Obre'; if (!r) return;
  const L_ = (PO.T.get(o.id)?.[o.i] || []).filter(x => x.h), b = poMillor(o.id, o.i), v = r.V[o.i];
  el.innerHTML = `${r.V.length > 1 ? `<div class="pox">${r.V.map((v, i) => `<button type="button" class="chip${i === o.i ? ' on' : ''}" data-i="${i}">${esc(poPer(v))}<small>${fmtN(v[1], 1)} km</small></button>`).join('')}</div>` : ''}<p class="pol">${UI.rellotge}<span>${b ? `<b>${poHm(b.h)}</b> el teu millor, ${fmtDate(b.date)}${L_.length > 1 ? ` · ${L_.length} vegades` : ''}` : `<b>${forquilla(poHores(v), 'bici', poFac() !== 1 ? .6 : 1)}</b> ${meuR('bici') || poFac() !== 1 ? 'al teu ritme' : 'previst'}`}</span></p>${poHiv(r, o.i)}<div class="pov"></div>`;
  const x = el.querySelector('.pox'), q = x && x.children[o.i]; if (q) x.scrollLeft = centreDe(x, q); if (!PO.T.has(o.id)) poTemps(st.pts.get(o.id)); if (prof.t && prof.po) { pwPinta(); if (PW.on) pwMira(); }
}
$('#pPort').onclick = e => { const b = e.target.closest('[data-i]'); if (b && prof.po && +b.dataset.i !== prof.po.i) poObre(prof.po.id, +b.dataset.i); };
async function poDesa() {
  const {id, i} = prof.po, p = st.pts.get(id), v = PO.R.get(id).V[i], t = prof.t, k = id + ':' + i, ja = st.plans.find(x => x.port === k); tic();
  if (ja) return toast('Ja la tens a «Per fer»', 3000);
  const pl = {id: newId(), name: p.name + (v[0] ? ` per ${v[0]}` : ''), mode: 'bici', polys: [RIC.encode(t.lat.map((a, j) => [a, t.lon[j], t.ele[j]]))], km: v[1], up: v[2], hasEle: true, wpts: [], at: today(), src: 'OpenStreetMap i Mapterhorn', port: k};
  st.plans.unshift(pl); const nC = aCarpeta(pl.id); await savePlans(); requestCovers(); invalidate('perfer', 'reptes'); desatA(`1 ruta afegida a «${nC || 'Per fer'}»`, nC, l => { posaCarpeta([pl.id], l); renderPlans(); });
}
/* ---- obert o tancat ----
   r.h: [mmdd en què sol tancar, mmdd fins quan (0 si OpenStreetMap no diu dates), quines vessants (0: totes)] */
const poMd = d => (d.getMonth() + 1) * 100 + d.getDate();
const poTancat = (r, d = new Date()) => { const h = r && r.h; if (!h) return false; const x = poMd(d); return h[0] ? x >= h[0] || x <= h[1] : x >= 1115 || x <= 430; };
function poQuan([a, b]) {
  const m = x => DM.format(new Date(2026, Math.floor(x / 100) - 1, 15)), da = a % 100, db = b % 100;
  if (LLENGUA === 'en') return `${da <= 7 ? '' : da <= 20 ? 'mid-' : 'late '}${m(a)} to ${db >= 24 ? '' : db >= 10 ? 'mid-' : 'early '}${m(b)}`;
  const de = t => (/^[aeiouh]/i.test(t) ? 'd\'' : 'de ') + t; return `${da <= 7 ? de(m(a)) : da <= 20 ? 'de mitjans ' + de(m(a)) : 'de finals ' + de(m(a))} a ${db >= 24 ? '' : db >= 10 ? 'mitjans ' : 'principis '}${db >= 24 ? m(b) : de(m(b))}`;
}
function poHiv(r, i) {
  const h = r.h; if (!h || i != null && h[2] && !h[2].includes(i)) return ''; const ara = poTancat(r), q = h[0] ? poQuan(h) : '', alg = h[2] && i == null;
  return `<p class="pohv${ara ? ' tcn' : ''}">${UI.neu}<span>${ara ? `<b>${alg ? 'Vessants que ara solen estar tancades' : 'Ara sol estar tancat'}</b>${q ? ' · ' + q : ''}` : `${alg ? 'Algunes vessants solen tancar' : 'Sol tancar'} ${q || `a l'hivern`}`}</span></p>`;
}
/* ---- els teus temps ----
   De cada sortida de bici que hi passa, de l'inici de la vessant a dalt. Les hores de cada punt es desen en baixar la sortida; a les d'abans, es demanen a Strava quan obres el port. */
PO.T = new Map(); PO.TB = new Set();
const poHm = h => { const m = Math.round(h * 60); return m < 60 ? m + ' min' : `${Math.floor(m / 60)} h ${String(m % 60).padStart(2, '0')}`; };
const poFac = () => { const L_ = Object.values(ls.get('poFac', {})).sort((a, b) => a - b); return L_.length >= 2 && ls.get('ritmeOn', true) ? Math.max(.5, Math.min(1.5, L_[L_.length >> 1])) : 1; };
// pujant, els quilòmetres pesen menys que en una sortida sencera: el que mana és el desnivell
const poBase = (km, up) => { const q = meuR('bici'), g = km > 0 ? up / (km * 10) : 0, f = 1 - .55 * Math.max(0, Math.min(1, g / 4)); return q ? q.a * km * f + q.b * .75 * up : .05 * km * f + up / 1000; };
const poHores = v => poBase(v[1], v[2]) * poFac();
const poMillor = (id, i) => { const L_ = PO.T.get(id)?.[i]; return L_ && L_.filter(x => x.h).sort((a, b) => a.h - b.h)[0] || null; };
async function poTemps(p) {
  const r = PO.R.get(p.id); if (!r || PO.TB.has(p.id) || !st.auto.get(p.id)?.bici) return; PO.TB.add(p.id);
  try {
    await poCel(r.c).p; const F = [0, .03, .06, .1, .3, .5, .7, .9, 1], S = r.V.map((v, i) => { const t = poTrac(p, i, true), D = t.d[t.d.length - 1], e0 = t.ele[0], dE = t.ele[t.ele.length - 1] - e0; return {km: D, P: F.map(f => { let k = 0; while (k < t.d.length - 1 && t.d[k] < f * D) k++; return [t.lat[k], t.lon[k], Math.max(0, (t.ele[k] - e0) / dE)]; })}; });
    const mira = async () => { const R_ = await ask('poTemps', {S}); PO.T.set(p.id, R_.map(L_ => L_.map(x => ({...x, h: x.s ? x.s / 3600 / (1 - x.g) : null})))); const fac = ls.get('poFac', {}); R_.forEach((_, i) => { const b = poMillor(p.id, i); if (b && !r.V[i].sub) fac[p.id + ':' + i] = +(b.h / poBase(r.V[i][1], r.V[i][2])).toFixed(3); }); const K = Object.keys(fac); for (const k of K.slice(0, Math.max(0, K.length - 60))) delete fac[k]; ls.set('poFac', fac); poRepinta(p); return R_; };
    const R_ = await mira(), falten = [...new Map(R_.flat().filter(x => !x.s && x.strava).map(x => [x.id, x])).values()].sort((a, b) => b.date.localeCompare(a.date)).slice(0, 12); if (!falten.length || !navigator.onLine) return;
    const c = await SV.cfg(); if (!c.refresh_token) return; let n = 0; PO.buscant = p.id; poRepinta(p);
    for (const x of falten) { let s; try { s = await SV.api(c, `/activities/${x.strava}/streams?keys=latlng,time&key_by_type=true`); } catch (e) { if (e instanceof RateLimit) break; continue; } if (s.latlng?.data?.length > 1 && s.time?.data) { await ask('posaTT', {tid: x.id, ll: s.latlng.data, tm: s.time.data}); n++; } }
    PO.buscant = null; if (n) await mira(); else poRepinta(p);
  } catch (e) { PO.buscant = null; } finally { PO.TB.delete(p.id); }
}
function poRepinta(p) { if (fx.id === p.id) { const y = pop.el.scrollTop; pop.setContent(popupHtml(p)); pop.el.scrollTop = y; } if (prof.po && prof.po.id === p.id) poTira(); }
/* ---- vent a cada tram i temperatura a dalt ----
   Open-Meteo, a quatre punts de la pujada i a l'altitud de cadascun. A cada tram, el vent de l'hora en què hi passaries, respecte de cap on vas. */
const PW = {on: ls.get('poVent', false), d: null, h: 9, M: new Map(), seq: 0};
const pwDia = () => { if (PW.d == null) { const h = new Date().getHours(); PW.d = h < 15 ? 0 : 1; PW.h = h < 15 ? Math.max(9, h + 1) : 9; } return PW.d; };
async function pwBaixa(k, t) {
  const c = PW.M.get(k); if (c && Date.now() - c.t < 36e5) return c; const D = t.d[t.d.length - 1], P = [0, .34, .67, 1].map(f => { let j = 0; while (j < t.d.length - 1 && t.d[j] < f * D) j++; return [t.lat[j], t.lon[j], t.ele[j], f]; });
  const r = await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${P.map(p => p[0].toFixed(4))}&longitude=${P.map(p => p[1].toFixed(4))}&elevation=${P.map(p => Math.round(p[2]))}&hourly=temperature_2m,precipitation,precipitation_probability,wind_speed_10m,wind_direction_10m,wind_gusts_10m&forecast_days=7&timezone=auto`); if (!r.ok) throw new Error(r.status);
  const o = {t: Date.now(), P, H: [].concat(await r.json()).map(x => x.hourly)}; PW.M.set(k, o); return o;
}
// el vent (km/h cap a l'est i cap al nord), la temperatura i la pluja en un punt del camí i una hora
function pwEn(o, f, dia, h) {
  const T = o.H[0].time, i0 = T.indexOf(`${dia}T00:00`); if (i0 < 0) return null; const q = Math.min(T.length - 2, i0 + Math.floor(h)), u = Math.min(1, h - Math.floor(h)), a = o.P.findIndex((p, k) => k === o.P.length - 1 || f <= o.P[k + 1][3]), b = Math.min(o.P.length - 1, a + 1), w = b > a ? (f - o.P[a][3]) / (o.P[b][3] - o.P[a][3]) : 0; let E = 0, N = 0, t = 0, mm = 0, pr = 0, g = 0, s = 0;
  for (const [k, wk] of [[a, 1 - w], [b, w]]) for (const [i, wi] of [[q, 1 - u], [q + 1, u]]) { const H = o.H[k], z = wk * wi, v = H.wind_speed_10m?.[i] ?? 0, d = (H.wind_direction_10m?.[i] ?? 0) * Math.PI / 180; E -= z * v * Math.sin(d); N -= z * v * Math.cos(d); s += z * v; t += z * (H.temperature_2m?.[i] ?? 0); mm += z * (H.precipitation?.[i] ?? 0); pr += z * (H.precipitation_probability?.[i] ?? 0); g += z * (H.wind_gusts_10m?.[i] ?? 0); }
  return {E, N, s, t, mm, pr, g};
}
function pwHtml() {
  const o = prof.po, r = PO.R.get(o.id), v = r.V[o.i], k = o.id + ':' + o.i, c = PW.M.get(k); pwDia();
  if (!PW.on) return `<button type="button" class="pwo" data-pw="on">${UI.vent}<span>Vent i temperatura</span>${UI.avall || ''}</button>`;
  const nom = PW.d === 0 ? 'Avui' : PW.d === 1 ? 'Demà' : DW.format(new Date(avDia(PW.d) + 'T12:00')), pas = (q, l, t, no) => `<span class="pws"><button type="button" data-pw="${q}-" aria-label="${l} abans"${no < 0 ? ' disabled' : ''}>‹</button><b>${t}</b><button type="button" data-pw="${q}+" aria-label="${l} després"${no > 0 ? ' disabled' : ''}>›</button></span>`;
  const cap = `<div class="pwc">${pas('d', 'Dia', nom, PW.d <= 0 ? -1 : PW.d >= 6 ? 1 : 0)}${pas('h', 'Hora', PW.h + ' h', PW.h <= 5 ? -1 : PW.h >= 20 ? 1 : 0)}<button type="button" class="pwx" data-pw="off" aria-label="Amaga el vent">✕</button></div>`;
  if (!c) return cap + `<p class="pwt">${!navigator.onLine ? 'Sense connexió: no hi ha previsió' : PW.mal === k ? 'Ara no es pot consultar el temps' : 'Mirant el vent…'}</p>`;
  const t = prof.t, D = t.d[t.d.length - 1], hT = poHores(v), n = Math.min(24, Math.max(8, Math.round(D))), S = []; let j = 0, fa = 0;
  // l'hora de cada tram: on és més dret, s'hi triga més
  const pes = []; for (let q = 0; q < n; q++) { const a = eleAt(D * q / n), b = eleAt(D * (q + 1) / n); pes.push(1 + Math.max(0, (b - a) / (D / n * 1000)) * 18); } const tp = pes.reduce((a, b) => a + b, 0);
  for (let q = 0; q < n; q++) { const k0 = D * q / n, k1 = D * (q + 1) / n; while (j < t.d.length - 1 && t.d[j] < k0) j++; let z = j; while (z < t.d.length - 1 && t.d[z] < k1) z++; const la = t.lat[j], x = (t.lon[z] - t.lon[j]) * Math.cos(la * Math.PI / 180), y = t.lat[z] - la, l = Math.hypot(x, y) || 1, w = pwEn(c, (q + .5) / n, avDia(PW.d), PW.h + hT * (fa + pes[q] / 2) / tp); fa += pes[q]; if (!w) return cap + '<p class="pwt">Encara no hi ha previsió per a aquest dia</p>'; const cu = (w.E * x + w.N * y) / l, tr = (w.E * y - w.N * x) / l; S.push({cu, tr, s: Math.hypot(cu, tr)}); }
  const dalt = pwEn(c, 1, avDia(PW.d), PW.h + hT), kc = f => S.filter(f).length * D / n, cara = kc(x => x.cu <= -6), cua = kc(x => x.cu >= 6), mc = Math.max(0, ...S.map(x => -x.cu)), hA = PW.h + hT, km = q => fmtN(Math.round(q)) + ' km';
  const F = S.map(x => { const q = Math.min(1, Math.abs(x.cu) / 30), col = x.cu <= -6 ? `rgba(255,106,61,${(.35 + .65 * q).toFixed(2)})` : x.cu >= 6 ? `rgba(79,191,104,${(.35 + .65 * q).toFixed(2)})` : 'color-mix(in srgb,var(--mute) 32%,transparent)'; return `<i style="background:${col}"><em style="transform:rotate(${Math.round(Math.atan2(x.tr, x.cu) * 180 / Math.PI)}deg)">${x.s < 4 ? '' : '↑'}</em></i>`; }).join('');
  return cap + `<div class="pwb" style="--n:${n}" role="img" aria-label="Vent a cada tram">${F}</div><p class="pwt"><span>${[cara >= .5 ? `<b class="ca">De cara ${km(cara)}</b>, fins a ${fmtN(Math.round(mc))} km/h` : '', cua >= .5 ? `<b class="cu">De cua ${km(cua)}</b>` : ''].filter(Boolean).join(' · ') || 'Gairebé sense vent'}</span><span><b>A dalt ${Math.floor(hA) % 24}:${String(Math.floor((hA % 1) * 60)).padStart(2, '0')}</b> · ${fmtN(Math.round(dalt.t)).replace('-', '−')}° · ratxes ${fmtN(Math.round(dalt.g))} km/h${dalt.pr >= 15 ? ` · ${dalt.t <= 1 ? 'neu' : 'pluja'} ${fmtN(Math.round(dalt.pr))} %` : ''}</span></p>`;
}
async function pwMira() { const o = prof.po; if (!PW.on || !o || !navigator.onLine) return; const k = o.id + ':' + o.i, s = ++PW.seq; PW.mal = null; try { await pwBaixa(k, prof.t); } catch (e) { PW.mal = k; } if (s === PW.seq && prof.po && prof.po.id + ':' + prof.po.i === k) pwPinta(); }
function pwPinta() { const e = $('#pPort .pov'); if (e && prof.po) e.innerHTML = pwHtml(); }
$('#pPort').addEventListener('click', e => { const b = e.target.closest('[data-pw]'); if (!b || !prof.po) return; const k = b.dataset.pw; tic();
  if (k === 'on' || k === 'off') { PW.on = k === 'on'; ls.set('poVent', PW.on); } else if (k[0] === 'd') PW.d = Math.max(0, Math.min(6, PW.d + (k[1] === '+' ? 1 : -1))); else PW.h = Math.max(5, Math.min(20, PW.h + (k[1] === '+' ? 1 : -1))); pwPinta(); if (k === 'on') pwMira(); });
/* ---- la pujada en directe ----
   Gravant en bici sense cap ruta: si el que portes fet segueix una vessant coneguda, el panell passa a dir què et queda. */
const LP = {S: null, la: 0, lo: 0};
async function lpMira(F, la, lo) {
  if (!F.lliure || F.est !== 'grava' || F.mode !== 'bici' || !st.ports || F._lpOn) return; F._lpOn = true;
  try {
    // les vessants que poden passar per aquí: les que són prou llargues per arribar des d'aquí fins al port
    if (!LP.S || hav(LP.la, LP.lo, la, lo) > 4000) {
      const S = [], C = PO.A.filter(p => Math.abs(p.lat - la) < .5 && Math.abs(p.lon - lo) < .7); LP.la = la; LP.lo = lo;
      for (const p of C) { const r = PO.R.get(p.id), d = hav(la, lo, p.lat, p.lon) / 1000 - 5; if (!r.V.some(v => v[1] > d)) continue; const q = poCel(r.c); if (!q.G) { try { await q.p; } catch (e) { continue; } } r.V.forEach((v, i) => { if (v[1] <= d || q.G[p.id][i].length === 2) return; const t = poTrac(p, i, true); if (la < Math.min(...t.lat) - .05 || la > Math.max(...t.lat) + .05 || lo < Math.min(...t.lon) - .06 || lo > Math.max(...t.lon) + .06) return; S.push({p, i, v, t, k: S.length}); }); }
      if (LP.S) for (const s of S) { const a = LP.S.find(x => x.p === s.p && x.i === s.i); if (a) Object.assign(s, {k0: a.k0, r0: a.r0, t0: a.t0, km: a.km, fet: a.fet}); } LP.S = S;
    }
    if (st.follow !== F) return; const ara = Date.now(), kx = 111320 * Math.cos(la * Math.PI / 180), A = [];
    for (const s of LP.S) {
      const t = s.t, n = t.lat.length; let m = 1e9, km = 0; for (let i = 0; i < n - 1; i++) { const ax = (t.lon[i] - lo) * kx, ay = (t.lat[i] - la) * 110540; if (Math.abs(ax) > 900 || Math.abs(ay) > 900) continue; const dx = (t.lon[i + 1] - t.lon[i]) * kx, dy = (t.lat[i + 1] - t.lat[i]) * 110540, u = Math.max(0, Math.min(1, -(ax * dx + ay * dy) / (dx * dx + dy * dy || 1e-9))), d = Math.hypot(ax + u * dx, ay + u * dy) + (s.km != null ? Math.abs(t.d[i] - s.km) * 8 : 0); if (d < m) { m = d; km = t.d[i] + u * (t.d[i + 1] - t.d[i]); } }
      if (m > 65) { if (s.km != null && F.recKm - (s.rk || 0) > .25) s.km = s.k0 = null; continue; }
      if (s.km == null || km < s.km - .08) { s.k0 = km; s.r0 = F.recKm; s.t0 = ara; s.fet = false; } s.km = km; s.rk = F.recKm; const D = t.d[n - 1];
      if (km - s.k0 >= .2 && F.recKm - s.r0 < (km - s.k0) * 1.7 + .1 && !s.fet) { if (D - km < .05) { s.fet = true; lpDalt(F, s, ara); } else A.push({s, q: D - km}); }
    }
    let P = null; if (A.length) { const mi = Math.min(...A.map(a => a.q)), B = A.filter(a => a.q <= mi * 1.3 + 1).sort((a, b) => b.s.p.pv - a.s.p.pv || a.s.k0 - b.s.k0); const p = B[0].s.p; P = B.filter(b => b.s.p === p).sort((a, b) => a.s.k0 - b.s.k0)[0].s; }
    const abans = F.po; F.po = P; if (P && (!abans || abans.p !== P.p)) { tic(30); const D = P.t.d[P.t.d.length - 1]; toast(`${P.p.name}: ${fmtN(D - P.km, 1)} km · ${fmtN(lpPend(P.t, P.km, D) || 0, 1)} %`, 5000); } if (!P && abans) { F._pn = 0; prof.peaks = []; } if (P || abans) updateFollowUI();
  } finally { F._lpOn = false; }
}
function lpDalt(F, s, ara) {
  const D = s.t.d[s.t.d.length - 1], f = s.k0 / D; if (f > .12) return; const h = (ara - s.t0) / 36e5 / (1 - f), b = poMillor(s.p.id, s.i); if (navigator.vibrate) navigator.vibrate([120, 80, 120]);
  toast(`${s.p.name}: ${poHm(h)}${b ? h < b.h ? ' · el teu millor temps!' : ` · el millor, ${poHm(b.h)}` : ''}`, 9000);
}
// el pendent mitjà entre dos quilòmetres d'una ruta
const lpPend = (t, a, b) => { const E = k => { const d = t.d, n = d.length; let i = 0; while (i < n - 2 && d[i + 1] < k) i++; const u = Math.max(0, Math.min(1, (k - d[i]) / ((d[i + 1] - d[i]) || 1))); return t.ele[i] + u * (t.ele[i + 1] - t.ele[i]); }; b = Math.min(b, t.d[t.d.length - 1]); return b - a < .03 ? null : (E(b) - E(a)) / ((b - a) * 10); };
const lpPc = (t, km) => { const a = lpPend(t, Math.max(0, km - .06), km + .14), b = lpPend(t, km, km + 1); return [a, b]; };
// el que queda: el que diu el teu ritme i, com més en portes fet, el que has trigat avui
function lpViu(F, s, q, up) {
  const t = s.t, b = poBase(q, up) * poFac(), km = s.km - s.k0; if (km < .8) return b; let u = 0; for (let k = 1; k < t.d.length; k++) if (t.d[k] > s.k0 && t.d[k] <= s.km) u += Math.max(0, t.ele[k] - t.ele[k - 1]); const e = poBase(km, u) * poFac(), r = (Date.now() - s.t0) / 36e5 / e, w = Math.min(1, km / 3); return b * (1 + w * (Math.max(.6, Math.min(1.8, r)) - 1));
}
function lpUi(F, seg) {
  const s = F.po, t = s.t, n = t.d.length, D = t.d[n - 1], q = Math.max(0, D - s.km); let i = 0; while (i < n - 1 && t.d[i] < s.km) i++; let up = 0; for (let k = i + 1; k < n; k++) up += Math.max(0, t.ele[k] - t.ele[k - 1]); const [a, b] = lpPc(t, s.km), h = Math.max(lpViu(F, s, q, up), 0);
  return {cap: `<b>${esc(s.p.name)}</b><small>A dalt cap a les ${fmtHm(new Date(Date.now() + h * 36e5))} · ${esc(poPer(s.v))}</small>`, cos: `<div class="fgrid">${seg(fmtN(q, 1), 'km fins a dalt')}${seg(fmtN(Math.round(up / 5) * 5), 'm de pujada')}${seg(`<span class="lpp" style="--c:${gradeCol(Math.max(0, a || 0), true)}">${fmtN(Math.round(a || 0)).replace('-', '−')} %</span>`, b == null ? 'ara' : `ara · després ${fmtN(Math.round(b)).replace('-', '−')} %`)}</div>`};
}
function lpPerfil(F) { const s = F.po, t = s.t; let i = 0; while (i < t.d.length - 1 && t.d[i] < s.km) i++; if (prof.t !== t) { prof.t = t; prof.secs = sections(t.d, t.ele, true); prof.peaks = [{p: s.p, km: t.d[t.d.length - 1]}]; prof.pk = prof.sec = null; } prof.cursor = i; $('#pBox').hidden = false; }
/* ---- volta de ports ----
   Dos o tres ports, enllaçats en una ruta circular. Es prova de sortir del peu de cada vessant, amb tots els ordres, i es queda el que repeteix menys camí. */
const VP = {M: new Map()};
function obreVoltaPorts(id) {
  if (st.follow) return toast('Atura el seguiment per buscar una volta', 3000); obreVolta(); VO.P = [id]; $('#volta').classList.add('ports'); pintaVolta(); const p = st.pts.get(id); map.setView([p.lat, p.lon], Math.min(map.getZoom(), 11), {animate: false}); centerOn([p.lat, p.lon], null, false);
}
function vpToca(q, ll) {
  VO.V = null; VO.seq++; if (q && PO.R.has(q.id)) { const i = VO.P.indexOf(q.id); if (i >= 0) VO.P.splice(i, 1); else if (VO.P.length >= 3) toast('Tres ports com a màxim', 2500); else VO.P.push(q.id); } else VO.a = [ll.lat, ll.lng]; tic(); pintaVoltes(); pintaVolta();
}
function vpPinta(txt) {
  const V = VO.V, n = VO.P.length; $('#volta .ph b').textContent = 'Volta de ports';
  $('#voRes').innerHTML = (V && !txt ? '' : `<div class="vpl">${VO.P.map((id, i) => `<button type="button" class="chip on" data-vpx="${i}" aria-label="Treu ${esc(st.pts.get(id).name)}">${esc(st.pts.get(id).name)}<i>✕</i></button>`).join('')}</div>`) + (txt ? `<p class="hint">${txt}</p>` : V ? `<div class="vols">${V.map((v, i) => `<button type="button" data-vk="${i}" class="${i === VO.k ? 'on' : ''}" style="--c:${VOC[i]}"><b>${fmtN(v.km, 0)} km</b><span>↑ ${fmtN(v.up)} m · ${tempsR(v.km, v.up, 'bici')}</span><small>${esc(v.nom)}</small></button>`).join('')}</div>` : `<p class="hint">${n < 2 ? 'Toca un altre port del mapa. Fins a tres.' : VO.a ? 'Surts del punt blanc.' : `L'app tria d'on surts. Si vols un altre lloc, toca'l al mapa.`}</p>`);
  $('#voFes').hidden = !V || !!txt; $('#voCerca').hidden = !!V && !txt; $('#voCerca').disabled = n < 2 || !!txt && !VP.fi; $('#voCerca').textContent = n < 2 ? 'Falta un port' : 'Busca la volta'; $('#voAqui').hidden = !!V && !txt;
}
const vpLlarg = c => { let s = 0; for (let i = 1; i < c.length; i++) s += hav(c[i - 1][0], c[i - 1][1], c[i][0], c[i][1]); return s / 1000; };
// el tros de carretera entre dos punts. Amb connexió, BRouter; si no, baixant per una vessant, pel mapa baixat, i pujant per l'altra
async function vpTros(a, b) {
  const k = [a, b].map(q => q.la.toFixed(4) + ',' + q.lo.toFixed(4)).sort().join('|'), gir = q => q.k0 === a.la.toFixed(4) + ',' + a.lo.toFixed(4) ? q.c : [...q.c].reverse(); let q = VP.M.get(k); if (q) return gir(q); let c = null;
  if (navigator.onLine) for (let n = 0; n < 2 && !c; n++) { const ac = new AbortController(), t = setTimeout(() => ac.abort(), 20000); try { const r = await fetch(`https://brouter.de/brouter?lonlats=${a.lo.toFixed(6)},${a.la.toFixed(6)}|${b.lo.toFixed(6)},${b.la.toFixed(6)}&profile=fastbike&alternativeidx=0&format=geojson`, {signal: ac.signal}); if (r.ok) c = (await r.json()).features[0].geometry.coordinates.map(x => [x[1], x[0], x[2] != null ? Math.round(x[2]) : null]); else if (r.status < 500 && r.status !== 429) break; } catch (e) {} finally { clearTimeout(t); } }
  if (!c) { const V = q => q.id ? PO.R.get(q.id).V.map((_, i) => poTrac(st.pts.get(q.id), i, true)) : [null], pt = (q, t) => t ? [t.lat[0], t.lon[0]] : [q.la, q.lo], O = []; for (const x of V(a)) for (const y of V(b)) O.push([x, y, hav(...pt(a, x), ...pt(b, y))]); O.sort((p, q) => p[2] - q[2]); const L3 = t => t ? t.lat.map((la, i) => [la, t.lon[i], Math.round(t.ele[i])]) : []; for (const [x, y, d] of O.slice(0, 3)) { if (d > 25000) break; const m = d < 60 ? [] : await ask2('cami', {a: pt(a, x), b: pt(b, y), prof: 'bici'}).then(l => l && l.c.length > 1 ? l.c : null).catch(() => null); if (m) { c = [...L3(x).reverse(), ...m, ...L3(y)]; break; } } }
  if (!c || c.length < 2) return null; q = {k0: a.la.toFixed(4) + ',' + a.lo.toFixed(4), c}; if (VP.M.size > 60) VP.M.clear(); VP.M.set(k, q); return q.c;
}
// quants quilòmetres es fan dues vegades: quadrets d'uns 60 m pels quals ja s'ha passat en un altre tros
function vpRep(T) { const G = new Map(); let r = 0; T.forEach((c, k) => { for (let i = 1; i < c.length; i++) { const l = hav(c[i - 1][0], c[i - 1][1], c[i][0], c[i][1]), n = Math.max(1, Math.ceil(l / 40)); for (let j = 0; j < n; j++) { const la = c[i - 1][0] + (c[i][0] - c[i - 1][0]) * j / n, lo = c[i - 1][1] + (c[i][1] - c[i - 1][1]) * j / n, x = Math.round(la / .0006), y = Math.round(lo / .0008); let ja = false; for (let u = -1; u <= 1 && !ja; u++) for (let v = -1; v <= 1; v++) { const g = G.get((x + u) + ',' + (y + v)); if (g != null && g !== k) { ja = true; break; } } if (ja) r += l / n; const q = x + ',' + y; if (!G.has(q)) G.set(q, k); } } }); return r / 1000; }
// si l'app tria la sortida, el tros que es faria d'anada i de tornada es treu: se surt d'on els dos camins se separen
function vpPoda(T) {
  const a = T[0], b = [...T[T.length - 1]].reverse(); let i = 0, j = 0; const prop = (p, k) => { let m = 1e9, q = k; for (let z = k; z < Math.min(b.length - 1, k + 60); z++) { const kx = 111320 * Math.cos(p[0] * Math.PI / 180), ax = (b[z][1] - p[1]) * kx, ay = (b[z][0] - p[0]) * 110540, dx = (b[z + 1][1] - b[z][1]) * kx, dy = (b[z + 1][0] - b[z][0]) * 110540, u = Math.max(0, Math.min(1, -(ax * dx + ay * dy) / (dx * dx + dy * dy || 1e-9))), d = Math.hypot(ax + u * dx, ay + u * dy); if (d < m) { m = d; q = z; } } return [m, q]; };
  while (i < a.length - 2) { const [m, q] = prop(a[i + 1], j); if (m > 30) break; i++; j = q; }
  if (i < 2 || j >= b.length - 2) return [T, 0]; const c = [a[i], ...b.slice(j + 1)].reverse(); return [[a.slice(i), ...T.slice(1, -1), c], vpLlarg(a.slice(0, i + 1))];
}
async function vpCerca() {
  const s = ++VO.seq, P = VO.P.map(id => { const p = st.pts.get(id); return {id, la: p.lat, lo: p.lon, nom: p.name, r: PO.R.get(id)}; }); VP.fi = false; pintaVolta('Enllaçant els ports…');
  const mor = txt => { VP.fi = true; pintaVolta(txt); };
  try {
    for (const p of P) { await poCel(p.r.c).p; const t = poTrac(st.pts.get(p.id), 0, true); p.la = t.lat[t.lat.length - 1]; p.lo = t.lon[t.lon.length - 1]; }   // el punt de la carretera, no el del rètol
    const ord = P.length === 2 ? [[0, 1]] : [[0, 1, 2], [1, 0, 2], [0, 2, 1]], tros = async (a, b) => { const c = await vpTros(a, b); if (s !== VO.seq) throw 'atura'; return c; }, R = [], E = {}; let fet = 0; const nE = P.length === 2 ? 1 : 3, tot = nE + (VO.a ? 1 : 3) * P.length, diu = () => { fet++; pintaVolta(`Enllaçant els ports… ${Math.min(tot, fet)} de ${tot}`); };
    for (let i = 0; i < P.length; i++) for (let j = i + 1; j < P.length; j++) { E[i + '-' + j] = await tros(P[i], P[j]); diu(); } const en = (i, j) => i < j ? E[i + '-' + j] : E[j + '-' + i] && [...E[j + '-' + i]].reverse();
    // d'on se surt: el peu d'una vessant que quedi a l'altra banda del camí que ja enllaça els ports (si no, es torna pel mateix lloc)
    const S = VO.a ? [{la: VO.a[0], lo: VO.a[1], nom: ''}] : []; if (!S.length) { const T = [], C = Object.values(E).filter(Boolean).flatMap(c => c.filter((_, i) => i % 8 === 0)); for (const p of P) p.r.V.forEach((v, i) => { const g = poCel(p.r.c).G[p.id][i]; if (g.length === 2) return; const t = poTrac(st.pts.get(p.id), i, true), la = t.lat[0], lo = t.lon[0], d = P.reduce((a, q) => a + hav(q.la, q.lo, la, lo), 0), m = C.reduce((a, c) => Math.min(a, hav(c[0], c[1], la, lo)), 1e9); T.push({la, lo, nom: v[0], d: d + (P.length === 2 ? Math.max(0, 6000 - m) * 12 : Math.max(0, 3000 - m) * 4)}); }); T.sort((a, b) => a.d - b.d); for (const x of T) if (S.length < 3 && S.every(y => hav(x.la, x.lo, y.la, y.lo) > 2500)) S.push(x); }
    for (const x of S) { const A = []; for (const p of P) { A.push(await tros(x, p)); diu(); } for (const o of ord) { const T = [A[o[0]]]; for (let k = 1; k < o.length; k++) T.push(en(o[k - 1], o[k])); T.push(A[o[o.length - 1]] && [...A[o[o.length - 1]]].reverse()); if (T.some(c => !c)) continue; const [Q, tret] = VO.a ? [T, 0] : vpPoda(T), km = Q.reduce((a, c) => a + vpLlarg(c), 0), rep = vpRep(Q); R.push({x: tret > 1.5 ? {...x, nom: ''} : x, x0: x, o, T: Q, km, rep, q: km + 2.5 * rep}); } }
    if (!R.length) return mor(navigator.onLine ? `No s'ha pogut enllaçar aquests ports. Prova-ho amb uns altres o d'aquí a una estona.` : 'Sense connexió, només si tens la zona baixada i els ports són a prop.');
    R.sort((a, b) => a.q - b.q); const V = [], fes = (r, gir) => { const T = gir ? [...r.T].reverse().map(c => [...c].reverse()) : r.T, o = gir ? [...r.o].reverse() : r.o, c = T.flat(), t = {lat: c.map(p => p[0]), lon: c.map(p => p[1]), ele: c.map(p => p[2] ?? 0), hasEle: c.some(p => p[2] != null)}, [up] = desnivells(t, 0); V.push({km: r.km, up: Math.round(up || 0), T, o, x: r.x, a: {c}, b: {c: []}, pas: o.map(i => st.pts.get(P[i].id)), nom: [r.x.nom ? 'Des de ' + r.x.nom : '', o.map(i => P[i].nom).join(' → '), r.rep >= 1 ? `repeteix ${fmtN(r.rep, 0)} km` : ''].filter(Boolean).join(' · ')}); };
    fes(R[0], false); fes(R[0], true); const alt = R.find(r => (r.x0 !== R[0].x0 || r.o !== R[0].o) && Math.abs(r.km - R[0].km) > 1 && r.rep < r.km * .45 && r.km < R[0].km * 1.6); if (alt) fes(alt, false);
    VO.V = V; VO.k = 0; VP.fi = true; pintaVoltes(); pintaVolta(); const bb = L.latLngBounds(V[0].a.c.map(p => [p[0], p[1]])); requestAnimationFrame(() => map.fitBounds(bb, {...padPl('#volta'), maxZoom: 13}));
  } catch (e) { if (e !== 'atura' && s === VO.seq) mor(navigator.onLine ? 'No s\'ha pogut buscar: ' + esc(e.message || '') : 'Sense connexió, només si tens la zona baixada i els ports són a prop.'); }
}
function vpFes() {
  const v = VO.V[VO.k]; tancaVolta(); PL.prof = 'bici'; openPlanner(); PL.sport = 'bici'; PL.nom = 'Volta: ' + v.pas.map(p => p.name).join(', ');
  const q = c => [c[0], c[1]]; PL.pts = [q(v.T[0][0]), ...v.T.map(c => q(c[c.length - 1]))]; PL.segs = v.T.map(c => ({c, diff: [], prof: 'bici', local: true})); drawPlanner(); map.fitBounds(L.latLngBounds(v.a.c.map(q)), {...padPl('#planner'), maxZoom: 13}); toast('Mou-ne els punts si vols, i desa-la', 3500);
}
/* ---------- perfil d'altitud ---------- */
const RM = {no: null, seq: 0, ara: null};
const prof = {t: null, m: null, peaks: [], cursor: null, dot: null, trek: null};
/* pendent mitjà per trams. L'escala és sempre la mateixa, no depèn de la ruta. A peu i amb esquís, en graus i, a partir de 27°, amb els colors de la capa
   «Pendent» del mapa; amb bici, en % (com a gpx.studio). */
const GRADE = [[3, '#4fbf68'], [6, '#b5d334'], [9, '#ffd84d'], [12, '#ffa526'], [15, '#ff6a3d'], [20, '#e0306e'], [30, '#a33bd6'], [Infinity, '#5b3ad6']];
const GRAUS = [[5, '#2f8f63'], [10, '#4db564'], [15, '#7cc95a'], [20, '#a9d650'], [27, '#d0df55'], [30, '#f5e14a'], [35, '#ffa01e'], [40, '#ff3b30'], [45, '#c03ad9'], [50, '#4a4ae8'], [Infinity, '#1f1f8f']];
const graus = g => Math.atan(Math.abs(g) / 100) * 180 / Math.PI, gradeN = (g, b) => { const v = b ? Math.abs(g) : graus(g); return (b ? GRADE : GRAUS).findIndex(([m]) => v < m); };
const gradeCol = (g, b) => (b ? GRADE : GRAUS)[gradeN(g, b)][1], pctT = (g, b, fi) => { const v = b ? Math.abs(g) : graus(g); return `${fmtN(v, fi && b && v < 10 ? 1 : 0)}${b ? ' %' : '°'}`; };
const escala = b => { const E = b ? GRADE : GRAUS; return `<div class="gleg" aria-label="Escala de pendents">${E.map(([m, c]) => `<span style="--c:${c}">${isFinite(m) ? m : b ? '%' : '°'}</span>`).join('')}</div>`; };
function sections(d, ele, bici) {   // d en km
  const n = d.length, D = d[n - 1]; if (!(D > 0) || n < 2) return [];
  const len = (bici ? [.1, .2, .25, .5, 1, 2, 5, 10] : [.1, .2, .25, .5, 1, 2, 5]).find(x => D / x <= (bici ? 24 : 60)) || (bici ? 20 : 10); let out = [];
  let a = 0;
  for (let k = len; a < n - 1; k += len) {
    let b = a; while (b < n - 1 && d[b] < Math.min(k, D) - 1e-9) b++;
    if (b > a && d[b] > d[a]) { let up = 0, dn = 0; for (let i = a + 1; i <= b; i++) { const de = ele[i] - ele[i - 1]; if (de > 0) up += de; else dn -= de; } out.push({k0: d[a], k1: d[b], g: (ele[b] - ele[a]) / ((d[b] - d[a]) * 1000) * 100, up, dn, b: !!bici}); a = b; }
    if (k >= D) break;
  }
  // a peu i amb esquís es mira cada tros curt, perquè una canal no quedi diluïda, i els seguits del mateix color s'ajunten
  if (!bici) out = out.reduce((o, s) => { const u = o[o.length - 1]; if (u && (gradeN(u.g) === gradeN(s.g) || Math.abs(graus(u.g) - graus(s.g)) < 1.5) && (Math.sign(u.g) === Math.sign(s.g) || graus(s.g) < 2 && graus(u.g) < 2)) { const a = u.k1 - u.k0, c = s.k1 - s.k0; u.g = (u.g * a + s.g * c) / (a + c); u.k1 = s.k1; u.up += s.up; u.dn += s.dn; } else o.push({...s}); return o; }, []);
  return out;
}
function drawSections(ctx, secs, X, Y, base, curve, tria) {
  // ompliment de cada tram sota la corba, amb el seu color i el % si hi cap
  for (const s of secs) {
    const x0 = X(s.k0), x1 = X(s.k1); if (x1 - x0 < .3) continue;
    ctx.save(); ctx.beginPath(); ctx.rect(x0, 0, x1 - x0 + .6, base + 1); ctx.clip();
    ctx.beginPath(); curve(); ctx.lineTo(X(s.k1) + 1, base); ctx.lineTo(X(s.k0) - 1, base); ctx.closePath();
    ctx.globalAlpha = tria ? (s === tria ? .95 : .4) : .62; ctx.fillStyle = gradeCol(s.g, s.b); ctx.fill(); ctx.restore();
    if (Math.abs(s.g) >= (s.b ? 1 : 3)) {
      let n = s.b ? Math.round(Math.abs(s.g)) + '%' : Math.round(graus(s.g)) + '°'; ctx.save(); ctx.font = '600 11.5px "Barlow Condensed", Barlow, system-ui, sans-serif';   // si puja o baixa ja ho diu la corba
      if (s.b && ctx.measureText(n).width > x1 - x0 - 2) n = n.slice(0, -1);   // si no hi cap el %, només el número
      if (ctx.measureText(n).width <= x1 - x0 - 2) { ctx.textAlign = 'center'; ctx.textBaseline = 'bottom'; ctx.lineJoin = 'round'; ctx.lineWidth = 2.6; ctx.strokeStyle = 'rgba(11,15,19,.8)'; ctx.strokeText(n, (x0 + x1) / 2, base - 2); ctx.fillStyle = '#fff'; ctx.fillText(n, (x0 + x1) / 2, base - 2); }
      ctx.restore();
    }
  }
}
// pujada i baixada. Si l'activitat ja porta la pujada, la baixada surt de la diferència entre la sortida i l'arribada, i així quadren
function desnivells(t, gain) {
  if (!t.hasEle) return [gain || null, null];
  let up = 0, dn = 0, net = 0, ref = t.ele[0], brk = 0;
  for (let i = 1; i < t.ele.length; i++) {
    const e = t.ele[i]; if (t.brk && t.brk[i]) { ref = e; brk++; continue; }
    net += e - t.ele[i - 1];
    if (e - ref > 5) { up += e - ref; ref = e; } else if (ref - e > 5) { dn += ref - e; ref = e; }
  }
  if (gain > 0) return [gain, gain - net >= 0 ? gain - net : dn];
  return [up, dn];
}
function showProfile(m, t) {
  $('#pFollow').hidden = true; $('#pClose').hidden = false; prof.rm = RM.ara; RM.ara = null; prof.po = PO.ara; PO.ara = null; $('#prof').classList.toggle('rm', !!prof.rm); if (!prof.rm) prof.pas = prof.clau = prof.seg = null;
  for (const p of t.peaks) if (p.row) addPt(p.row);
  prof.t = t; prof.m = m; prof.sec = prof.pk = null; prof.bici = m?.mode === 'bici'; prof.secs = t.hasEle ? sections(t.d, t.ele, prof.bici) : []; $('#pLeg').innerHTML = t.hasEle ? escala(prof.bici) : ''; $('#pBox').after($('#pLeg'));
  prof.peaks = t.peaks.map(x => ({p: st.pts.get(x.id), km: x.km})).filter(x => x.p && (significant(x.p) || done(x.p).any));
  let mx_ = -Infinity; if (t.hasEle) for (const e of t.ele) if (e > mx_) mx_ = e;
  $('#pName').textContent = m?.name || 'Ruta';
  $('#pExtra').textContent = m?.date ? fmtDate(m.date) : '';
  $('#pAct').hidden = true;
  const [up, dn] = desnivells(t, m?.gain), km = t.d[t.d.length - 1] || 0;
  $('#pMeta').innerHTML = [['Distància', fmtN(km, 1) + ' km'], up != null && ['Desnivell positiu', '↑ ' + fmtN(up) + ' m'], dn != null && ['Desnivell negatiu', '↓ ' + fmtN(dn) + ' m'], t.hasEle && ['Alçada màxima', '▲ ' + fmtN(mx_) + ' m']].filter(Boolean).map(([n, v]) => `<span aria-label="${n}: ${v.replace(/^\S+ (?=.* m$)/, '')}">${v}</span>`).join('');
  pintaAct(); pintaTira(); $('#pNoEle').hidden = t.hasEle; $('#pBox').hidden = !t.hasEle;
  $('#prof').hidden = false; poTira();
  requestAnimationFrame(drawProfile);
}
/* La fitxa d'una activitat feta: el mateix panell del perfil, amb els cims, colls i refugis per on vas passar i què en pots fer */
const actId = () => !st.follow && !prof.trek && st.sel && prof.m && prof.m.id === st.sel ? st.sel : null;
function pintaAct() {
  const el = $('#pAct'), m = actId() && prof.m; el.hidden = !m; $('#pIco').hidden = !m; $('#prof').classList.toggle('act', !!m); if (!m) { el.innerHTML = ''; return; }
  const mA = menaAct(m) === 'trail' ? 'corre' : menaAct(m); $('#pIco').innerHTML = ICON[mA] || ICON.peu;
  const d = m.date ? new Date(m.date + 'T12:00') : null; $('#pExtra').textContent = [{peu: 'Caminant', corre: 'Corrent', trail: 'Corrent per muntanya'}[menaAct(m)] || SPORT[m.mode]?.split(' (')[0], d && d.toLocaleDateString('ca-ES', {weekday: 'short'}).replace('.', '') + ' ' + d.toLocaleDateString('ca-ES', {day: 'numeric', month: 'short', year: 'numeric'}).replace(/ del? /g, ' ')].filter(Boolean).join(' · ');
  const vist = new Set(), P = prof.peaks.filter(x => !vist.has(x.p.id) && vist.add(x.p.id)), n = k => P.filter(x => x.p.k === k).length, pl = (q, a, b) => q ? `${q} ${q === 1 ? a : b}` : '';
  const L = st.ulists.filter(l => ulHas(l, 'tr', m.id));
  const menu = st.actMenu === 'llista' ? `<div class="chips ulchips">${st.ulists.filter(l => !l.carp).map(l => `<button type="button" class="chip${ulHas(l, 'tr', m.id) ? ' on' : ''}" data-trul="${esc(l.id)}">${esc(l.nom)}</button>`).join('') || '<span class="hint">Encara no tens cap llista: crea-la a Reptes.</span>'}</div>` : st.actMenu === 'esport' ? `<div class="chips ulchips">${['peu', 'corre', 'esqui', 'pistes', 'bici', 'nedar'].map(k => `<button type="button" class="chip${k === mA ? ' on' : ''}" data-trmode="${k}">${{peu: 'Caminant', corre: 'Corrent', esqui: 'Esquí de muntanya', bici: 'Bici', pistes: 'Esquí alpí', nedar: 'Natació'}[k]}</button>`).join('')}</div>` : '';
  el.innerHTML = `${P.length ? `<div class="pcap">${[pl(n('p'), 'cim', 'cims'), pl(n('c'), 'coll', 'colls'), pl(n('r'), 'refugi', 'refugis')].filter(Boolean).join(' · ')}</div><div class="pcs">${P.map(x => `<button type="button" data-pk="${esc(x.p.id)}"><span class="ico pk${done(x.p).any ? ' done' : ''}">${svgFor(x.p)}</span><span><b>${esc(x.p.name)}</b><small>${x.p.ele ? fmtN(x.p.ele) + ' m · ' : ''}km ${fmtN(x.km, 1)}</small></span></button>`).join('')}</div>` : '<p class="hint">No hi has passat per cap cim, coll o refugi de l\'app.</p>'}
    <button type="button" class="btn primary block compb" data-act2="comp">${UI.comparteix}Comparteix-la com a imatge</button>${PV()[m.id] ? '<button type="button" class="btn block compb" data-act2="pv">Previst i real</button>' : ''}
    ${m.unides ? `<div class="unid"><span>${UI.fet}Dues gravacions unides</span><button type="button" data-act2="separa">Separa</button></div>` : ''}<div class="acc">${m.strava ? `<a href="https://www.strava.com/activities/${encodeURIComponent(m.strava)}" target="_blank" rel="noopener">${UI.strava}<span>Obre a Strava</span></a>` : ''}<button type="button" data-act2="llista" class="${L.length ? 'on' : ''}">${UI.llistaMes}<span>${L.length ? esc(L.length === 1 ? L[0].nom : L.length + ' llistes') : 'Llista'}</span></button><button type="button" data-act2="gpx">${UI.gpx}<span>Envia GPX</span></button><button type="button" data-act2="esport">${ICON[m.mode] || ICON.peu}<span>Canvia l'esport</span></button>${m.src === 'strava' ? '' : `<button type="button" data-act2="del" class="${st.confirmDel === m.id ? 'perillb' : ''}">${UI.paper}<span>${st.confirmDel === m.id ? 'Segur?' : 'Esborra'}</span></button>`}</div>${menu}`;
}
$('#pAct').onclick = async e => {
  const id = actId(), m = id && st.meta.get(id), q = x => e.target.closest(x); if (!m) return;
  const k = q('[data-pk]'); if (k) return openPeak(k.dataset.pk);
  const u = q('[data-trul]'); if (u) { const l = st.ulists.find(x => x.id === u.dataset.trul); if (l) { if (ulHas(l, 'tr', id)) delFromList(l.id, 'tr', id); else addToList(l.id, 'tr', id, true); invalidate('reptes'); } return pintaAct(); }
  const g = q('[data-trmode]'); if (g) { st.actMenu = null; if (g.dataset.trmode === (menaAct(m) === 'trail' ? 'corre' : menaAct(m))) return pintaAct(); if (await ask('setmode', {tid: id, mode: g.dataset.trmode})) { clearTimeout(st.ritT); st.ritT = setTimeout(() => { calcRitme(); invalidate('perfer', 'ajustos'); }, 200); if (st.sel === id) { prof.m = st.meta.get(id); pintaAct(); } invalidate('rutes'); toast('Esport canviat', 2000); } return; }
  const a = q('[data-act2]')?.dataset.act2; if (!a) return;
  if (a === 'comp') return obreComp(); if (a === 'pv') return pvObre(PV()[id]);
  if (a === 'separa') { const q = await ask('separa', {tid: id}); if (q) { ls.set('noUnir', [...ls.get('noUnir', []), [...q].sort().join('|')].slice(-200)); toast('Separades: ara en tens dues', 3000); selectTrack(q[0]); } return; }
  if (a === 'del') { if (st.confirmDel !== id) { st.confirmDel = id; pintaAct(); setTimeout(() => { if (st.confirmDel === id) { st.confirmDel = null; if (actId() === id) pintaAct(); } }, 4000); return; } st.confirmDel = null; st.deleted.add(id); saveKV(); selectTrack(null); await ask('delete', {tid: id}); toast('Activitat esborrada'); return; }
  if (a === 'gpx') { try { await shareFile(new Blob([await ask('gpxact', {tid: id})], {type: 'application/gpx+xml'}), slug(m.name) + '.gpx', m.name); } catch (err) { toast('No s\'ha pogut crear el GPX: ' + err.message, 5000); } return; }
  st.actMenu = st.actMenu === a ? null : a; pintaAct();
};
function drawProfile() {
  const t = prof.t; if (!t || !t.hasEle) return;
  const c = $('#pCv'), r = window.devicePixelRatio || 1, W = c.clientWidth, H = c.clientHeight;
  c.width = Math.round(W * r); c.height = Math.round(H * r);
  const ctx = c.getContext('2d'); ctx.setTransform(r, 0, 0, r, 0, 0); ctx.clearRect(0, 0, W, H);
  const n = t.ele.length, D = t.d[n - 1] || 1;
  const [k0, k1] = prof.win && st.follow ? prof.win : [0, D], dK = k1 - k0 || 1; let lo = Infinity, hi = -Infinity; for (let i = 0; i < n; i++) { if (t.d[i] < k0 - .05 || t.d[i] > k1 + .05) continue; const e = t.ele[i]; if (e < lo) lo = e; if (e > hi) hi = e; }
  const steps = [20, 50, 100, 200, 250, 500, 1000], step = steps.find(s => (hi - lo) / s <= 3) || 1000;
  lo = Math.floor(lo / step) * step; hi = Math.max(lo + step, Math.ceil(hi / step) * step);
  const l = 40, rgt = 10, top = 22, bot = 18, cw = W - l - rgt, ch = H - top - bot;
  const X = km => l + (km - k0) / dK * cw, Y = e => top + (1 - (e - lo) / (hi - lo)) * ch;
  prof.geo = {X, Y, D, l, cw, k0, k1};
  ctx.font = '500 11px Barlow, system-ui, sans-serif'; ctx.fillStyle = TC.txt; ctx.strokeStyle = TC.ret; ctx.lineWidth = 1; ctx.textBaseline = 'middle';
  for (let e = lo; e <= hi + .1; e += step) { const y = Math.round(Y(e)) + .5; ctx.beginPath(); ctx.moveTo(l, y); ctx.lineTo(W - rgt, y); ctx.stroke(); ctx.textAlign = 'right'; ctx.fillText(fmtN(e), l - 6, y); }
  const kmStep = [1, 2, 5, 10, 20, 25, 50].find(s => dK / s <= 6) || 100;
  ctx.textAlign = 'center'; ctx.textBaseline = 'top';
  for (let k = Math.ceil((k0 + 1e-6) / kmStep) * kmStep; k < k1; k += kmStep) if (X(k) > l + 8 && X(k) < W - rgt - 8) ctx.fillText(k + ' km', X(k), H - bot + (prof.rm ? 7 : 4));
  // corba
  ctx.save(); ctx.beginPath(); ctx.rect(l, 0, cw, H); ctx.clip();
  const curve = () => { ctx.moveTo(X(0), Y(t.ele[0])); let px = -1e9; for (let i = 1; i < n; i++) { const x = X(t.d[i]); if (x - px < .5 && i < n - 1) continue; px = x; ctx.lineTo(x, Y(t.ele[i])); } };
  drawSections(ctx, prof.secs || [], X, Y, top + ch, curve, prof.sec);
  ctx.beginPath(); curve();
  ctx.strokeStyle = TC.lin; ctx.lineWidth = 1.8; ctx.lineJoin = 'round'; ctx.stroke();
  { const F = st.follow; const kF = F && F.fix ? F.po ? F.po.km : F.lliure ? 0 : F.km : 0; if (kF > k0) { ctx.globalAlpha = .62; ctx.fillStyle = getComputedStyle(document.documentElement).getPropertyValue('--panel'); ctx.fillRect(l, 0, X(kF) - l, top + ch); ctx.globalAlpha = 1; } }
  ctx.restore();
  // dificultat del camí, en una ratlla, i els punts clau
  if (prof.rm) { const z = prof.seg, m = z && z.length ? D / z[z.length - 1][1] : 0; if (m) for (const [a, b, k] of z) if (k >= 1 && k <= 6) { ctx.fillStyle = SACC[k][0]; ctx.fillRect(X(a * m), top + ch + 1, Math.max(1, X(b * m) - X(a * m)), 4); }
    for (const x of prof.clau || []) { const px = X(x.km), py = Y(eleAt(x.km)); ctx.fillStyle = x.u ? '#ffd84d' : x.c === 'r' ? '#ff5b5b' : '#ffa01e'; ctx.strokeStyle = '#0b0f13'; ctx.lineWidth = 2; ctx.beginPath(); if (x.u) ctx.arc(px, py, 5, 0, 7); else { ctx.moveTo(px, py - 6); ctx.lineTo(px + 6, py + 5); ctx.lineTo(px - 6, py + 5); ctx.closePath(); } ctx.fill(); ctx.stroke(); } }
  // cims i colls de la ruta
  for (const x of prof.peaks) {
    if (x.km < k0 || x.km > k1) { x.x = x.y = -999; continue; }
    const px = X(x.km), py = Math.max(top - 8, Y(eleAt(x.km)) - 12); x.x = px; x.y = py;
    if (x === prof.pk) { ctx.fillStyle = 'rgba(76,211,255,.35)'; ctx.beginPath(); ctx.arc(px, py, 12, 0, 7); ctx.fill(); }
    drawIcon(ctx, {p: x.p, d: done(x.p), sug: false, minor: false, x: px, y: py});
  }
  // cursor
  if (prof.cursor != null && t.d[prof.cursor] >= k0 && t.d[prof.cursor] <= k1) {
    const i = prof.cursor, x = X(t.d[i]), y = Y(t.ele[i]);
    ctx.strokeStyle = TC.cur; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(x + .5, top - 4); ctx.lineTo(x + .5, top + ch); ctx.stroke();
    if (prof.sec) {   // l'alçada just on has tocat
      const n = fmtN(t.ele[i]) + ' m'; ctx.font = '600 12px Barlow, system-ui, sans-serif'; ctx.textBaseline = 'middle'; const w = ctx.measureText(n).width, dr = x + w + 12 < W - rgt; ctx.textAlign = dr ? 'left' : 'right';
      ctx.lineJoin = 'round'; ctx.lineWidth = 4; ctx.strokeStyle = TC.fons; ctx.strokeText(n, x + (dr ? 7 : -7), 9); ctx.fillStyle = TC.cur; ctx.fillText(n, x + (dr ? 7 : -7), 9); ctx.lineWidth = 1;
    }
    ctx.fillStyle = TC.cur; ctx.beginPath(); ctx.arc(x, y, 4.5, 0, 7); ctx.fill(); ctx.strokeStyle = TC.vora; ctx.lineWidth = 2; ctx.stroke();
  }
}
function eleAt(km) { const t = prof.t; let a = 0, b = t.d.length - 1; while (b - a > 1) { const m = (a + b) >> 1; if (t.d[m] < km) a = m; else b = m; } return t.ele[b]; }
const iAt = km => { const t = prof.t; let a = 0, b = t.d.length - 1; while (b - a > 1) { const m = (a + b) >> 1; if (t.d[m] < km) a = m; else b = m; } return km - t.d[a] < t.d[b] - km ? a : b; };
const fmtTram = km => km < 1 ? fmtN(Math.round(km * 100) * 10) + ' m' : fmtN(km, 1) + ' km';
/* la línia de sota el perfil: sense tocar res, les dades de tota la ruta. En tocar un cim o coll, la tira dels punts de pas;
   en tocar un tram, la dels pendents. Lliscant la tira es va d'un a l'altre. Repetir el toc torna a les dades generals */
function tria(e, primer) {
  const t = prof.t, g = prof.geo; if (!t || !g) return;
  const rc = $('#pCv').getBoundingClientRect(), x = e.clientX - rc.left, y = e.clientY - rc.top, km = Math.max(0, Math.min(g.D, g.k0 + (x - g.l) / g.cw * (g.k1 - g.k0))), S = prof.secs || [];
  let pk = null, sec = null;
  if (primer) { let best = 18; for (const p of prof.peaks) { const d = Math.hypot(p.x - x, p.y - y); if (d < best) { best = d; pk = p; } } }
  if (!pk) sec = S.find(s => km >= s.k0 && km <= s.k1) || null;
  if (primer) prof.treu = pk ? pk === prof.pk : !!sec && sec === prof.sec; else if (sec !== prof.sec) prof.treu = false;
  if (pk || sec) marca(pk, sec, iAt(pk ? pk.km : km), true);
}
function marca(pk, sec, i, mou) {
  const t = prof.t; prof.pk = pk; prof.sec = sec; if (pk || sec) prof.pasA = null; prof.cursor = i;
  const ll = [t.lat[i], t.lon[i]];
  if (!prof.dot || !selLayer.hasLayer(prof.dot)) prof.dot = L.circleMarker(ll, {radius: 7, color: '#0b0f13', weight: 2.5, fillColor: '#4cd3ff', fillOpacity: 1, interactive: false}).addTo(selLayer);
  else prof.dot.setLatLng(ll);
  pintaTira(mou); drawProfile();
  // si el lloc triat queda fora de la part del mapa que es veu, s'hi va
  clearTimeout(prof.vesT); if (!st.follow) prof.vesT = setTimeout(() => {
    if (!prof.dot || prof.t !== t) return; const p = map.latLngToContainerPoint(ll), W = map.getSize().x, baix = $('#prof').getBoundingClientRect().top;
    if (p.x < 16 || p.x > W - 16 || p.y < 70 || p.y > baix - 10) centerOn(ll);
  }, 350);
}
function pintaTira(mou) {
  const T = $('#pTira'), tip = prof.pk ? 'pk' : prof.sec ? 'sec' : prof.rm && prof.pas && prof.pas.length > 1 ? 'pas' : '', L_ = tip === 'pas' ? prof.pas : tip === 'pk' ? prof.peaks : prof.secs; T.classList.toggle('pas', tip === 'pas');
  $('#pMeta').hidden = !!tip; T.hidden = !tip; if (st.follow) setTimeout(() => st.follow && fProxims(st.follow), 0); if (!tip) { T._de = null; return; }
  if (T._de !== prof.t || T._tip !== tip) {
    T._de = prof.t; T._tip = tip; mou = true;
    T._on = null; T.innerHTML = L_.map((x, i) => tip === 'pas' ? `<button type="button" data-i="${i}"><b>${x.c ? `<i style="background:${x.c === 'r' ? '#ff5b5b' : '#ffa01e'}"></i>` : ''}${esc(x.n)}</b><span>${[x.h != null ? dHm(x.h) : `km ${fmtN(x.km, 1)}`, x.el ? fmtN(Math.round(x.el / 10) * 10) + ' m' : ''].filter(Boolean).join(' · ')}</span></button>` : tip === 'pk' ? `<button type="button" data-i="${i}"><b>${esc(x.p.name)}</b><span>km ${fmtN(x.km, 1)}${x.p.ele ? ` · ${fmtN(x.p.ele)} m` : ''}</span><i class="fx" data-pk="${esc(x.p.id)}" aria-label="Obre la fitxa">ⓘ</i></button>`
      : `<button type="button" data-i="${i}"><b><i class="q" style="background:${gradeCol(x.g, x.b)}"></i>${x.g < 0 ? '−' : ''}${pctT(x.g, x.b, 1)} · ${fmtTram(x.k1 - x.k0)}</b><span>km ${fmtN(x.k0, 1)}–${fmtN(x.k1, 1)}</span></button>`).join('');
  }
  if (tip === 'pas' && mou && !prof.pasA) T.scrollLeft = 0; const k = tip === 'pas' ? L_.indexOf(prof.pasA) : L_.indexOf(prof.pk || prof.sec), B = T.children;
  if (T._on) T._on.classList.remove('on'); T._on = B[k]; if (B[k]) B[k].classList.add('on');
  if (mou && B[k]) T.scrollLeft = centreDe(T, B[k]);
}
const centreDe = (T, b) => b.offsetLeft + b.offsetWidth / 2 - T.clientWidth / 2;
{
  const T = $('#pTira');
  T.addEventListener('scroll', raf(() => {
    if (T.hidden || !T.children.length || T._tip === 'pas') return;
    const c = T.scrollLeft + T.clientWidth / 2; let k = 0, best = Infinity;
    for (let i = 0; i < T.children.length; i++) { const b = T.children[i], d = Math.abs(b.offsetLeft + b.offsetWidth / 2 - c); if (d < best) { best = d; k = i; } }
    if (T.children[k] === T._on) return;
    if (T._tip === 'pk') { const p = prof.peaks[k]; marca(p, null, iAt(p.km)); } else { const s = prof.secs[k]; marca(null, s, iAt((s.k0 + s.k1) / 2)); }
  }), {passive: true});
  T.addEventListener('click', e => {
    const f = e.target.closest('[data-pk]'), b = e.target.closest('[data-i]'); if (!b) return;
    if (T._tip === 'pas') { const x = prof.pas[+b.dataset.i]; tic(); if (prof.pasA === x) return treuTria(); prof.pasA = x; return marca(null, null, iAt(x.km), true); }
    if (b !== T._on) return T.scrollTo({left: centreDe(T, b), behavior: 'smooth'});
    if (f) openPeak(f.dataset.pk, true); else treuTria();
  });
}
function treuTria() { clearTimeout(prof.vesT); prof.pk = prof.sec = prof.pasA = null; prof.treu = false; if (!st.follow) prof.cursor = null; if (prof.dot) { selLayer.removeLayer(prof.dot); prof.dot = null; } pintaTira(); drawProfile(); }
{
  const cv = $('#pCv'); let x0 = null, mou = false;
  cv.addEventListener('pointerdown', e => { x0 = e.clientX; mou = false; cv.setPointerCapture(e.pointerId); tria(e, true); });
  cv.addEventListener('pointermove', e => { if (x0 == null) return; if (!mou && Math.abs(e.clientX - x0) < 8) return; mou = true; tria(e); });
  cv.addEventListener('pointerup', () => { if (x0 != null && !mou && prof.treu) treuTria(); x0 = null; });
  cv.addEventListener('pointercancel', () => { x0 = null; });
  $('#pClose').onclick = () => { rmTanca(); selectTrack(null); };
  new MutationObserver(() => { const b = $('#p-perfer [data-pprof]'); if (b) b.classList.toggle('on', ample() && !$('#prof').hidden && !st.follow && prof.trek === 'plan:' + st.plan); }).observe($('#prof'), {attributes: true, attributeFilter: ['hidden']});
  addEventListener('resize', raf(drawProfile));
}

// els crèdits del mapa són obligatoris, però no cal que tapin res: un botó petit els obre
map.attributionControl.setPrefix(false);
{ const b = document.createElement('button'); b.id = 'bCred'; b.type = 'button'; b.textContent = 'i'; b.setAttribute('aria-label', 'D\'on surt el mapa'); document.body.append(b);
  b.onclick = e => { e.stopPropagation(); document.body.classList.toggle('cred'); };
  document.addEventListener('pointerdown', e => { if (e.target !== b && !e.target.closest('.leaflet-control-attribution')) document.body.classList.remove('cred'); }); }

/* capes */
// el que es pot posar per sobre del mapa: [clau, nom, nom curt, llegenda]
const CAPES = () => [
  ['Muntanya i allaus', [
    ['neu', 'Neu vista des del satèl·lit', 'Neu', '<div class="leg"><span style="--c:#1e88ff">Neu</span><span style="--c:#d99a5b">Sense neu</span><span style="--c:#8b95a0">Núvols</span><small>Sense pintar: bosc, no s\'hi veu</small></div>'],
    ['gruix', 'Gruix de neu estimat', 'Gruix', '<div class="leg">' + LLEG.gruix[1].map(([t, c]) => `<span style="--c:${c}">${t} cm</span>`).join('') + '<small>Des de. Model corregit amb estacions: pot fallar uns 20 cm</small></div>'],
    ['slope', 'Pendent del terreny', 'Pendent', '<div class="leg"><span style="--c:#f5e14a">27°</span><span style="--c:#ffa01e">30°</span><span style="--c:#ff3b30">35°</span><span style="--c:#c03ad9">40°</span><span style="--c:#4a4ae8">45°</span><span style="--c:#1f1f8f">50°</span></div>'],
    ['risk', 'Pendents perillosos', 'Pendents perillosos', '<div class="leg"><span style="--c:#fadc3c">De 5° a 10° per sota del límit</span><span style="--c:#ff8c00">Fins a 5° per sota</span><span style="--c:#e11e2d">Per sobre del límit</span><span style="--c:#6e0a5f">Més de 5° per sobre</span><span style="--c:#46505c">Ratllat: sense butlletí. Punts: sense relleu</span></div>'],
    ['allaus', 'Zones del butlletí d\'allaus', 'Butlletí d\'allaus', '<div class="leg">' + [1, 2, 3, 4, 5].map(v => `<span style="--c:${AVC[v]}">${v}</span>`).join('') + '<small>Toca una zona</small></div>'],
    ['aspect', 'Orientació dels vessants (més de 20°)', 'Orientació', '<div class="leg">' + ['N', 'NE', 'E', 'SE', 'S', 'SO', 'O', 'NO'].map((d, i) => `<span style="--c:${['#4c6ef5', '#15aabf', '#40c057', '#fab005', '#fd7e14', '#fa5252', '#be4bdb', '#7950f2'][i]}">${d}</span>`).join('') + '</div>'],
    ['ski', 'Pistes i itineraris d\'esquí (OpenSnowMap)', 'Esquí', '']]],
  ['Camins', [
    ['pop', 'Com es veu el camí al terreny (senyalitzat, marcat o perdedor)', 'Com es veu el camí', '<div class="leg">' + [3, 2, 1, -1].map(v => `<span style="--c:${POPC[v][0]}">${esc(POPC[v][1])}</span>`).join('') + '</div>'],
    ['wmt', 'Itineraris senyalitzats GR/PR (Waymarked Trails)', 'GR/PR', '']]],
  ['Per on passa la gent', [
    ['gps', 'Traces GPS públiques (OSM)', 'Traces públiques', '<div class="leg"><small>Traces de gent real pujades a OpenStreetMap: on hi ha més línies, hi passa més gent</small></div>']]]];
// els quatre mapes de dalt: prem i aguanta, i arrossega'ls per canviar-ne l'ordre
{
  const Y = $('#layers'); let T = null, D = null; const deixa = () => { if (T) clearTimeout(T.tm); T = null; };
  Y.addEventListener('touchmove', e => { if (D) e.preventDefault(); }, {passive: false}); Y.addEventListener('contextmenu', e => { if (e.target.closest('.mp4')) e.preventDefault(); });
  Y.addEventListener('pointerdown', e => { const b = e.target.closest('.mp4 [data-base]'); if (!b || D || (e.pointerType === 'mouse' && e.button)) return; deixa(); T = {b, x: e.clientX, y: e.clientY, id: e.pointerId, tm: setTimeout(() => { D = {...T, x0: T.x}; T = null; b.classList.add('mou'); tic(); }, 330)}; });
  const mou = () => { for (const q of D.b.parentElement.querySelectorAll('[data-base]')) { if (q === D.b) continue; const r = q.getBoundingClientRect(), m = r.left + r.width / 2, dreta = D.b.compareDocumentPosition(q) & 4; if (dreta ? D.x > m : D.x < m) { const a = D.b.offsetLeft; if (dreta) q.after(D.b); else q.before(D.b); D.x0 += D.b.offsetLeft - a; tic(); break; } } D.b.style.transform = `translateX(${D.x - D.x0}px) scale(1.06)`; };
  addEventListener('pointermove', e => { if (T && e.pointerId === T.id && Math.hypot(e.clientX - T.x, e.clientY - T.y) > 9) return deixa(); if (D && e.pointerId === D.id) { D.x = e.clientX; mou(); } });
  const fi = e => { if (T && e.pointerId === T.id) deixa(); if (!D || e.pointerId !== D.id) return; const b = D.b, O = [...b.parentElement.querySelectorAll('[data-base]')].map(x => x.dataset.base); D = null; b.classList.remove('mou'); b.style.transform = '';
    const para = ev => { ev.stopPropagation(); ev.preventDefault(); }; Y.addEventListener('click', para, {capture: true, once: true}); setTimeout(() => Y.removeEventListener('click', para, {capture: true}), 60); ls.set('dest', O); };
  addEventListener('pointerup', fi); addEventListener('pointercancel', fi);
}
// els quatre mapes que sempre són a mà
const DESTACATS = ['suau', 'camins', 'topo', 'sat'];   // els de sèrie; cadascú pot triar els seus (ls «dest»)
const destacats = () => ls.get('dest', DESTACATS).filter(k => BASES[k]);
const nomCurt = k => k === 'sat' ? 'Satèl·lit' : k === 'orto' ? 'Satèl·lit (Esri)' : k === 'topo' ? 'OpenTopoMap' : nomBase(k).split(' · ')[0].split(' (')[0];
// les deu capes, amb la icona i el nom curt: primer els camins, després la neu i les allaus
// [clau, nom (hi cap en dues línies), icona, què fa]
UI.lluna = ic('<path d="M19 14.500A7.500 7.500 0 1 1 9.500 5a6 6 0 0 0 9.500 9.500z"/>'); UI.gruix = ic('<path d="M3 20h18M5 20v-4M5 16h14v4M8 16v-4h8v4M12 3v6m0 0l-2-2m2 2l2-2"/>');
const capOn = k => !!(OV[k] || (k === 'wmt' && OV.pop));
const CAP5 = [['Camins i pistes', [
  ['mine', 'El meu heatmap', UI.heat, ''],
  ['trails', 'Dificultat T1⁠–⁠T6', UI.grau, 'De passeig (T1) a alpí difícil (T6).'],
  ['wmt', 'Senders GR i PR', UI.senyal, 'Els itineraris marcats. També pot dir si cada camí es veu clar o es perd.'],
  ['strava', 'Heatmap global ↗', UI.strava, 'Per on passa més gent: el heatmap de Strava, obert en aquest mateix lloc. Cal connexió i haver entrat a Strava.'],
  ['ski', 'Pistes d\'esquí', ICON.pistes, 'Pistes i itineraris d\'esquí, d\'OpenSnowMap.']]],
 ['Neu i allaus', [
  ['neu', 'Neu ara', UI.neu, 'On hi ha neu a l\'última imatge clara del satèl·lit. Sota els arbres no s\'hi veu.'],
  ['gruix', 'Gruix de neu', UI.gruix, 'Quanta n\'hi ha, segons els models de MeteoSwiss i KNMI, corregits amb 800 estacions. Pot fallar uns 20 cm.'],
  ['slope', 'Pendent del terreny', UI.pend, 'La inclinació del terreny, a partir de 27°.'],
  ['risk', 'Pendents perillosos', UI.perill, 'El pendent comparat amb el màxim recomanable amb el perill d\'avui.', 'sense connexió'],
  ['aspect', 'Orientació vessants', UI.brux, 'Cap on mira cada vessant: nord, sud, est, oest…']]]];
const mini = k => k.startsWith('c_') ? `<i>${UI.mapa}</i>` : `<i style="background-image:url(data/mini/${k}.webp)"></i>`;
function renderLayers() {
  const el = $('#layers'), y = el.scrollTop, T = CAPES().flatMap(g => g[1]), M = st.mesO = st.mesO || {};
  const rec = destacats(), fora = !rec.includes(st.base), n = () => areaKeys(map.getBounds()).length;
  const mb = Object.values(OFF.idx).reduce((a, r) => a + (r.bytes || 0), 0) + PK.L.reduce((a, p) => a + p.bytes, 0), desc = Object.keys(OFF.idx).length + PK.L.length;
  const mes = (k, ico, nom, que, h) => `<details class="mf" data-mes="${k}"${M[k] ? ' open' : ''}><summary>${ico}<b>${nom}</b><span>${que}</span>${UI.avall}</summary><div>${M[k] ? h() : ''}</div></details>`;
  const AM = alMobil(), nx = senseXarxa(), alt = [...AM.aqui].filter(k => BASES[k] && !rec.includes(k));
  const mm = alt.length ? `<div class="mmob"><i>✓</i><span>Al mòbil</span>${alt.map(k => `<button type="button" data-base="${k}" class="${k === st.base ? 'on' : ''}">${esc(nomCurt(k))}</button>`).join('')}</div>` : AM.aqui.size ? '<div class="mmob"><i>✓</i><span>Al mòbil: va sense connexió</span></div>' : '<div class="mmob"><span>Aquí no tens cap mapa al mòbil</span><button type="button" data-baixan>Baixa\'n un</button></div>';
  const b4 = k => `<button type="button" data-base="${k}" class="${k === st.base ? 'on' : ''}${AM.aqui.has(k) ? ' mob' : nx ? ' no' : ''}" aria-pressed="${k === st.base}">${mini(k)}<span>${esc(nomCurt(k))}</span></button>`;
  const llegs = new Map(T.filter(c => OV[c[0]] && c[3]).map(c => [c[0], c[3]]));
  el.innerHTML = `<div class="lhead"><b>Capes</b><button type="button" class="lq${st.capAj ? ' on' : ''}" data-capaj aria-expanded="${!!st.capAj}">${st.capAj ? 'Fet' : 'Què fa cada capa?'}</button><button type="button" class="lx" data-tanca aria-label="Tanca les capes">✕</button></div>
    ${st.capAj ? '' : `<h4>Mapa de fons${fora ? `<small>${esc(nomBase(st.base))}</small>` : ''}</h4><div class="mp4">${rec.map(b4).join('')}${rec.length < 4 ? `<button type="button" class="buit" data-triamap><i>+</i><span>Tria'n un</span></button>` : ''}</div>${mm}`}
    ${st.capAj ? `<div class="caj">${CAP5.map(([t, L]) => `<h5>${t}</h5>${L.filter(c => c[3]).map(([, nom, ico, que]) => `<p>${ico}<span><b>${nom}</b>${que}</span></p>`).join('')}`).join('')}<h5>Icones del mapa</h5><p class="lg"><span class="ico pk">${svgFor({k: 'p'})}</span> cim <span class="ico pk">${svgFor({k: 'c'})}</span> coll de muntanya <span class="ico pk">${svgFor({k: 'c', sub: 'road'})}</span> port de carretera <span class="ico pk">${svgFor({k: 'r', id: 'x', ri: {t: 'guardat'}})}</span> refugi guardat <span class="ico pk">${svgFor({k: 'r', id: 'x', ri: {t: 'lliure'}})}</span> cabana lliure · en groc, fets. Camí gris a trossets, amb la dificultat encesa: ningú n'ha indicat la dificultat, no vol dir que sigui fàcil. VF: via ferrada</p></div>`
      : CAP5.map(([t, L]) => ambBpa() ? [t, L, ''] : [t === 'Neu i allaus' ? 'Terreny i neu' : t, L.filter(c => c[0] !== 'risk' && c[0] !== 'allaus'), t === 'Neu i allaus' ? `<p class="hint nob">${bpaNo()}</p>` : '']).map(([t, L, peu]) => `<h5 class="c5t">${t}</h5><div class="cap5">${L.map(([k, nom, ico, que]) => `<button type="button" data-cap="${k}" class="${capOn(k) ? 'on' : ''}" aria-pressed="${capOn(k)}" title="${esc(que)}">${ico}<span>${nom}</span></button>`).join('')}</div>${L.filter(c => capOn(c[0]) && (c[0] === st.capU && c[3] || llegs.has(c[0]) || c[0] === 'wmt')).map(c => c[0] === 'wmt' ? `<div class="lgn"><div class="seg ctr" role="group" aria-label="Com es pinten els camins"><button type="button" data-ctr="wmt" class="${OV.pop ? '' : 'on'}" aria-pressed="${!OV.pop}">Marcats</button><button type="button" data-ctr="pop" class="${OV.pop ? 'on' : ''}" aria-pressed="${!!OV.pop}">Clar o perdedor</button></div>${llegs.get(OV.pop ? 'pop' : 'wmt') || ''}</div>` : `<div class="lgn"><small><b>${c[1]}</b>${c[4] ? ` <em>${c[4]}</em>` : ''}${c[0] === st.capU && c[3] ? ' · ' + c[3] : ''}</small>${llegs.get(c[0]) || ''}</div>`).join('')}${peu}`).join('')}
    <h5 class="c5t">Punts al mapa</h5>
    <div class="cap5 pts">${[['peaks', 'Cims', {k: 'p'}], ['cols', 'Colls', {k: 'c'}], ['colsb', 'Colls bici', {k: 'c', sub: 'road'}], ['huts', 'Refugis', {k: 'r', id: 'x', ri: {t: 'guardat'}}]].map(([k, nom, p]) => `<button type="button" data-cap="${k}" class="${OV[k] ? 'on' : ''}" aria-pressed="${!!OV[k]}"><i class="ico pk">${svgFor(p)}</i><span>${nom}</span></button>`).join('')}</div>
    <div class="mfs">${mes('maps', UI.mapa, 'Tots els mapes', Object.keys(BASES).length, () => `<p class="estr">${UI.estrella} Marca els 4 de dalt. Allà, arrossega'ls per ordenar-los <b>${rec.length} de 4</b></p>${baseGroups()}
      <details class="custb"${st.custOpen ? ' open' : ''}><summary>Afegeix un mapa (adreça de trossos XYZ)</summary>
       <form id="custForm"><input id="custName" placeholder="Nom (p. ex. Thunderforest Outdoors)" maxlength="40"><input id="custUrl" placeholder="https://…/{z}/{x}/{y}.png" inputmode="url">
       <button class="btn" type="submit">Afegeix</button><p class="hint">Com a OsmAnd o Locus: qualsevol servidor de trossos amb {z}, {x} i {y} (i {s} si en té). Si demana clau, posa-la a l'adreça. Només per mirar en línia: per baixar, fes servir els d'«Es poden baixar».</p></form></details>`)}
    ${mes('off', UI.entra, 'Mapes sense connexió', desc ? fmtMB(mb) : '', () => `${pkFiles(true)}<h5 class="bgh">Baixar només un tros</h5>
      <div class="dlrow"><small>Mapa a baixar</small>${dlSelect()}</div>
      <button type="button" class="btn block" id="dlArea">${OFF.job ? 'Baixant un mapa…' : st.areaSure ? `Segur? ${fmtN(n())} trossos, ~${fmtMB(n() * 35000)}` : 'Baixa la zona que veus'}</button>
      <button type="button" class="btn block ghost" data-gestiona>Gestiona els mapes del mòbil</button>`)}
    <button type="button" class="mf" id="addPt">${UI.mes}<b>Afegeix un punt propi</b><span>Un cim, coll o refugi</span></button></div>`;
  el.scrollTop = y;
}
// encén o apaga una capa; les que es taparien l'una a l'altra s'exclouen
function posaCapa(o, v) {
  if (!v) st.capU = null;
  OV[o] = v; for (const grp of [['slope', 'aspect', 'risk', 'neu', 'gruix'], ['trails', 'pop'], ['wmt', 'pop']]) if (v && grp.includes(o)) for (const k of grp) if (k !== o) OV[k] = false;
  saveOV(); if (['huts', 'peaks', 'cols', 'colsb'].includes(o)) { rebuildCand(); marks.redraw(); } else applyOV(); renderLayers();
}
$('#bLayers').onclick = () => {
  if (navigator.onLine && esHivern() && !OV.gruix && map.getZoom() >= 7 && Date.now() - (demanaVolt.p || 0) > 6e5) { demanaVolt.p = Date.now(); const c = map.getCenter(); ask2('gxprep', {la: c.lat, lo: c.lng}).catch(() => {}); }
  const el = $('#layers'); if (!el.hidden) { el.hidden = true; return; } st.capAj = false; st.capU = null; renderLayers(); el.hidden = false;
  if (!el.hidden) { el.scrollTop = 0; $('#bpaMenu').hidden = true; if (!ample() && sheetState !== 'peek') setSheet('peek'); if (!ample()) el.style.maxHeight = ''; else requestAnimationFrame(() => { el.style.maxHeight = Math.max(220, innerHeight - (!ample() ? visibleSheet() : 0) - el.getBoundingClientRect().top - 12) + 'px'; }); }
};
$('#layers').addEventListener('submit', e => {
  if (e.target.id !== 'custForm') return; e.preventDefault();
  const nom = $('#custName').value.trim() || 'Mapa propi', url = $('#custUrl').value.trim();
  if (!/^https:\/\/[^\s]+$/.test(url) || !/\{z\}/.test(url) || !/\{x\}/.test(url) || !/\{y\}/.test(url)) return toast('L\'adreça ha de començar per https:// i tenir {z}, {x} i {y}', 5000);
  const id = Date.now().toString(36); CUST.push({id, nom, url}); ls.set('custBases', CUST); addCustBases(); st.custOpen = false; setBase('c_' + id); renderLayers(); toast('Mapa afegit', 2500);
});
$('#layers').addEventListener('click', e => {
  const cd = e.target.closest('[data-custdel]');
  if (cd) { const i = CUST.findIndex(c => c.id === cd.dataset.custdel); if (i >= 0) { CUST.splice(i, 1); ls.set('custBases', CUST); if (st.base === 'c_' + cd.dataset.custdel) setBase('topo'); addCustBases(); renderLayers(); } return; }
  if (e.target.closest('[data-tanca]')) { $('#layers').hidden = true; return; }
  if (e.target.closest('[data-pkadd],[data-pkstop],[data-pkbaixa],[data-pkveu]')) { pkClic(e); return; }
  const ct = e.target.closest('[data-ctr]'); if (ct) { if (!OV[ct.dataset.ctr]) posaCapa(ct.dataset.ctr, true); return; }
  const cp = e.target.closest('[data-cap]'); if (cp && cp.dataset.cap === 'strava') { obreWeb(stravaHeatUrl()); return; } if (cp) { st.capU = cp.dataset.cap; if (cp.dataset.cap === 'wmt' && OV.pop) return posaCapa('pop', false); return posaCapa(st.capU, !OV[st.capU]); }
  if (e.target.closest('[data-capaj]')) { st.capAj = !st.capAj; $('#layers').scrollTop = 0; renderLayers(); return; }
  const es = e.target.closest('[data-estrella]'); if (es) {
    const k = es.dataset.estrella, D = destacats();
    if (D.includes(k)) ls.set('dest', D.filter(x => x !== k)); else if (D.length >= 4) return toast('Ja en tens 4: treu l\'estrella d\'un altre abans', 3000); else ls.set('dest', [...D, k]);
    renderLayers(); return;
  }
  if (e.target.closest('[data-triamap]')) { (st.mesO = st.mesO || {}).maps = true; renderLayers(); $('#layers [data-mes=maps]').scrollIntoView({block: 'start', behavior: 'smooth'}); return; }
  const b = e.target.closest('[data-base]'); if (b) { const k = b.dataset.base; if (senseXarxa() && !alMobil().aqui.has(k)) return toastB('Aquest mapa no el tens al mòbil', 'Obre\'l igualment', () => posaMapa(k), 5000); posaMapa(k); return; }
  if (e.target.closest('[data-baixan]')) { (st.mesO = st.mesO || {}).off = true; renderLayers(); $('#layers [data-mes=off]').scrollIntoView({block: 'start', behavior: 'smooth'}); return; }
  if (e.target.closest('[data-gestiona]')) { $('#layers').hidden = true; obreMapes(); return; }
  if (e.target.id === 'dlArea') {
    if (OFF.job) return;
    const n = areaKeys(map.getBounds()).length;
    { const mx = DL[dlSrc()]?.max || AREA_MAX; if (n > mx) { toast(`La zona és massa gran per a aquest mapa (${fmtN(n)} trossos, màxim ${fmtN(mx)}). Apropa't una mica.`, 5000); return; } }
    if (!st.areaSure) { st.areaSure = true; renderLayers(); setTimeout(() => { st.areaSure = false; }, 6000); return; }
    st.areaSure = false; $('#layers').hidden = true; downloadArea(); return;
  }
  if (e.target.closest('#addPt')) { $('#layers').hidden = true; st.adding = true; document.body.classList.add('adding'); if (!ample()) setSheet('peek'); toast('Toca el mapa on és el cim, coll o refugi'); }
});
$('#layers').addEventListener('toggle', e => { const k = e.target.dataset?.mes; if (!k) return; (st.mesO = st.mesO || {})[k] = e.target.open; if (e.target.open && !e.target.lastElementChild.innerHTML) renderLayers(); }, true);
// tocar fora del panell de capes o del butlletí el tanca (i no fa res més al mapa)
addEventListener('pointerdown', e => { if (ample()) return; for (const id of ['layers', 'bpaMenu']) { const x = document.getElementById(id); if (x.hidden || x.contains(e.target) || !e.target.isConnected) continue; if (e.target.closest('#map')) { x.hidden = true; const no = c => { c.stopPropagation(); c.preventDefault(); }; addEventListener('click', no, {capture: true, once: true}); setTimeout(() => removeEventListener('click', no, true), 450); } else if (e.target.closest('#sheet')) x.hidden = true; } }, true);
$('#bSearch').onclick = () => { if (PL.on || VO.on) return toast('Primer tanca el que estàs dibuixant', 2500); st.page = {k: 'cerca'}; st.q = st.cat = ''; st.dirty.reptes = true; $('#layers').hidden = true; $('#bpaMenu').hidden = true; setTab('reptes'); setSheet('ple'); let n = 0; const t = setInterval(() => { const q = $('#qIn'); if (q) { clearInterval(t); body.scrollTop = 0; q.focus(); } else if (++n > 20) clearInterval(t); }, 50); };
// botons de dalt plegables: només queda el de desplegar
$('#bMore').onclick = () => { const m = !document.body.classList.contains('fabsmin'); document.body.classList.toggle('fabsmin', m); ls.set('fabsmin', m); };
document.body.classList.toggle('fabsmin', !!ls.get('fabsmin', false));

/* ---------- resposta immediata ---------- */
// una vibració molt curta quan alguna cosa ha passat (no a cada toc)
const tic = (ms = 9) => { try { if (navigator.vibrate && ls.get('tic', true)) navigator.vibrate(ms); } catch (e) {} };
// un avís amb «Desfés», en lloc de preguntar abans
function toastDesfes(msg, desfes, ms = 6000) { toast(msg, ms); const t = $('#toast'), b = document.createElement('button'); b.type = 'button'; b.textContent = 'Desfés'; b.onclick = () => { t.hidden = true; tic(); desfes(); }; t.append(b); }
/* un desplegable de debò: s'obre a sota mateix del botó, sense la llista del sistema */
let mnu = null;
function tancaMenu() { if (!mnu) return false; const m = mnu; mnu = null; m.b.setAttribute('aria-expanded', 'false'); m.b.classList.remove('obert'); m.el.remove(); return true; }
function obreMenu(b, O, val, tria, peu) {
  if (mnu && mnu.b === b) return tancaMenu(); tancaMenu(); const el = document.createElement('div'); el.className = 'mnu'; el.setAttribute('role', 'listbox');
  el.innerHTML = O.map(([k, n, ic]) => `<button type="button" role="option" data-v="${esc(k)}" aria-selected="${k === val}">${ic ? `<span class="mic">${ic}${esc(n)}</span>` : esc(n)}${k === val ? UI.fet : ''}</button>`).join('') + (peu ? `<p>${peu}</p>` : ''); document.body.append(el);
  const r = b.getBoundingClientRect(), w = Math.max(r.width, el.offsetWidth), sota = innerHeight - r.bottom - NAVH() - 14, h = el.offsetHeight, amunt = h > sota && r.top > sota + 60;
  el.style.minWidth = w + 'px'; el.style.left = Math.max(8, Math.min(r.left, innerWidth - w - 8)) + 'px'; el.style.maxHeight = Math.max(150, amunt ? r.top - 90 : sota) + 'px'; if (amunt) el.style.bottom = innerHeight - r.top + 6 + 'px'; else el.style.top = r.bottom + 6 + 'px';
  el.classList.add(amunt ? 'cap-amunt' : 'cap-avall'); b.setAttribute('aria-expanded', 'true'); b.classList.add('obert'); mnu = {b, el};
  el.onclick = e => { const o = e.target.closest('[data-v]'); if (!o) return; tic(); tancaMenu(); if (o.dataset.v !== val) tria(o.dataset.v); };
}
addEventListener('pointerdown', e => { if (mnu && !mnu.el.contains(e.target) && !mnu.b.contains(e.target)) { tancaMenu(); if (e.target.closest && e.target.closest('#map')) { const f = x => { x.stopPropagation(); x.preventDefault(); }; addEventListener('click', f, {capture: true, once: true}); setTimeout(() => removeEventListener('click', f, true), 450); } } }, true);
addEventListener('scroll', e => { if (mnu && !mnu.el.contains(e.target)) tancaMenu(); }, true);
/* ---------- panell inferior (es mou amb transform: no recalcula res) ----------
   La barra de pestanyes no es mou mai de baix. El panell surt de sobre seu: tancat, a mitja altura (es veu el mapa) o ple. */
const sheet = $('#sheet'), body = $('#body'), barra = $('.tabs');
let navh = 64; const NAVH = () => { const h = barra.offsetHeight; if (h) navh = h; return navh; };   // mentre dibuixes o segueixes una ruta la barra no hi és
const SNAP = () => { const H = sheet.offsetHeight; return {peek: H, mig: Math.max(0, H + NAVH() - innerHeight * .55), ple: 0}; };
let sheetState = 'mig', sheetY = 0;
const visibleSheet = () => ample() || ape() ? 0 : barra.offsetHeight + sheet.offsetHeight - sheetY;
// l'altura on vas deixar el panell l'última vegada que el vas moure
const obreAltura = () => ls.get('altura', 'mig') === 'ple' ? 'ple' : 'mig';
function pintaBarra(mob = !ample()) { const k = mob && sheetState === 'peek' ? 'mapa' : tab; for (const b of $$('.tabs button')) { const v = String(b.dataset.tab === k); if (b.getAttribute('aria-selected') !== v) b.setAttribute('aria-selected', v); } }
// l'altura que tapa el panell, només a qui la fa servir: posada a l'arrel obligava a recalcular els estils de tota la pàgina
var mapb; let navV = '', padT = 0;
const posaMapb = v => { if (v === mapb) return; mapb = v; for (const e of $$('.prof,#layers,#bCred,#mLleg,#fCen2,.leaflet-bottom')) e.style.setProperty('--mapb', v); };
function setSheet(s, instant) {
  if (ample()) { sheet.style.transform = ''; body.style.paddingBottom = ''; return pintaBarra(); }
  if (ape()) {   // en horitzontal només hi és o no hi és, al costat
    const canvi = sheetState !== s; sheetState = s; sheetY = 0; document.body.classList.toggle('obert', s !== 'peek'); document.body.classList.remove('sple'); sheet.style.transform = body.style.paddingBottom = ''; posaMapb('0px'); navV = ''; document.documentElement.style.removeProperty('--navh'); pintaBarra(true); if (s === 'peek' && st.plan) setTimeout(rmMira, 0);
    const F = st.follow; if (canvi && F && F.center && F.fix) requestAnimationFrame(() => centerOn([F.fix.la, F.fix.lo])); return;
  }
  const nh = NAVH(), bh = barra.offsetHeight, H = sheet.offsetHeight, y = s === 'peek' ? H : s === 'ple' ? 0 : Math.max(0, H + nh - innerHeight * .55);   // primer es mira tot i després s'escriu
  if (navV !== nh + 'px') document.documentElement.style.setProperty('--navh', navV = nh + 'px');
  sheetState = s; sheetY = y; document.body.classList.toggle('obert', s !== 'peek'); document.body.classList.toggle('sple', s === 'ple');
  sheet.classList.toggle('drag', !!instant);
  sheet.style.transform = `translate3d(0,${y}px,0)`;
  posaMapb(bh + H - y + 'px');
  clearTimeout(padT); if (s !== 'peek') { const f = () => { const v = `${sheetY + 20}px`; if (body.style.paddingBottom !== v) body.style.paddingBottom = v; }; if (instant) f(); else padT = setTimeout(f, 320); }
  if (instant) requestAnimationFrame(() => sheet.classList.remove('drag'));
  pintaBarra(true); if (s === 'peek' && st.plan) setTimeout(rmMira, 0);
}
// mentre graves o segueixes una ruta, el botó del mapa hi torna des de qualsevol pantalla
function pintaMapaB() { const F = st.follow, b = $('.tabs [data-tab=mapa]'); b.classList.toggle('viu', !!F); b.lastChild.textContent = F ? (F.lliure ? 'Gravant' : 'Ruta') : 'Mapa'; }
// «Mapa»: tanca el panell. Si ja és tancat, treu el que hi hagi obert a sobre del mapa
function aMapa() {
  const net = $('#layers').hidden && $('#bpaMenu').hidden; $('#layers').hidden = true; $('#bpaMenu').hidden = true;
  if (sheetState !== 'peek') return setSheet('peek');
  if (!net || tancaFitxa()) return; if (ID.sel) return tancaIdea(); if (!st.follow && !$('#prof').hidden) $('#pClose').click();
}
{
  let y0 = 0, s0 = 0, moved = false, on = false, uy = 0, ut = 0, v = 0;
  const move = e => {
    if (!on) return; const dy = e.clientY - y0;
    if (!moved && Math.abs(dy) > 8) { moved = true; sheet.classList.add('drag'); }
    if (moved) { e.preventDefault(); const q = e.timeStamp - ut; if (q > 0) { v = .6 * (e.clientY - uy) / q + .4 * v; uy = e.clientY; ut = e.timeStamp; } sheetY = Math.max(0, Math.min(sheet.offsetHeight, s0 + dy)); sheet.style.transform = `translate3d(0,${sheetY}px,0)`; }
  };
  const end = e => {
    removeEventListener('pointermove', move); removeEventListener('pointerup', end); removeEventListener('pointercancel', end);
    if (!on) return; on = false; if (!moved) return;
    sheet.classList.remove('drag');
    // on queda: la posició més propera, comptant l'empenta que li has donat
    const sn = SNAP(), on_ = sheetY + (e.timeStamp - ut < 80 ? v * 160 : 0), s = Object.entries(sn).sort((a, b) => Math.abs(a[1] - on_) - Math.abs(b[1] - on_))[0][0];
    if (s !== 'peek') ls.set('altura', s); if (s !== sheetState) tic(); setSheet(s);
    st.dragged = true; setTimeout(() => { st.dragged = false; }, 80);   // que el gest no activi una pestanya
  };
  const start = e => {
    if (ample() || ape() || (e.pointerType === 'mouse' && e.button !== 0)) return;
    on = true; y0 = uy = e.clientY; ut = e.timeStamp; v = 0; s0 = sheetY; moved = false;
    addEventListener('pointermove', move, {passive: false}); addEventListener('pointerup', end); addEventListener('pointercancel', end);
  };
  for (const el of [$('#grab'), barra]) el.addEventListener('pointerdown', start);
  $('#grab').addEventListener('click', () => { if (st.dragged) return; const s = sheetState === 'ple' ? 'mig' : 'ple'; ls.set('altura', s); setSheet(s); });
  addEventListener('resize', raf(() => { setSheet(sheetState, true); const F = st.follow; if (F) { fPagina(); if (F.center && F.fix) centerOn([F.fix.la, F.fix.lo]); } }));
}
let tab = 'reptes';
function setTab(t) {
  if (t === tab && !st.dirty[t]) { if (sheetState === 'peek') setSheet(obreAltura()); return; }
  st.scroll[tab] = body.scrollTop;
  if (t === 'ajustos' && tab !== t) setTimeout(() => miraVersio('obre'), 300);
  if (tab === 'ajustos' && t !== tab && st.aj) { st.aj = null; st.dirty.ajustos = true; st.scroll.ajustos = 0; }
  tab = t;
  if (t === 'sugg') { st.pfView = 'idees'; t = tab = 'perfer'; }
  const pv = t === 'perfer' && st.pfView === 'idees' ? 'sugg' : t;
  for (const id of ['reptes', 'sugg', 'perfer', 'rutes', 'ajustos']) $('#p-' + id).hidden = id !== pv;
  if (pv === 'sugg') renderSugg(); else { ID.ly.remove(); if (ID.sel) tancaIdea(); }
  
  if (pv === 'sugg') { if (st.dirty.sugg) renderTab('sugg'); if (st.suggStale) requestSugg(); }
  if (st.dirty[t]) renderTab(t);
  if (sheetState === 'peek') setSheet(obreAltura()); else pintaBarra();
  body.scrollTop = st.scroll[t] || 0; carpPinta();
  if (pv === 'sugg') { const l = carpAra(); $('#suggBack').textContent = '‹ ' + (l ? l.nom : 'Per fer'); }
}
$('#suggBack').onclick = () => { st.pfView = 'plans'; tab = ''; setTab('perfer'); };
function renderTab(t) {
  st.dirty[t] = false;
  if (t === 'reptes') renderReptes(); else if (t === 'sugg') renderSugg(); else if (t === 'perfer') renderPlans(); else if (t === 'rutes') renderRoutes(); else renderAjustos();
}
const curPanel = () => tab === 'perfer' && st.pfView === 'idees' ? 'sugg' : tab;
const renderSoon = raf(() => { const t = curPanel(); if (st.dirty[t]) renderTab(t); });
function invalidate(...ts) { for (const t of ts) st.dirty[t] = true; renderSoon(); }
$$('.tabs button').forEach(b => b.addEventListener('click', () => { if (st.dragged) return; tic(6); if (b.dataset.tab === 'mapa') return aMapa(); const bk = b.dataset.tab === tab && sheetState !== 'peek' && enrere(); if (!bk) setTab(b.dataset.tab); }));
// el botó «‹» de la pàgina oberta, si n'hi ha
function enrere() { if (tancaMenuAct()) return true; const p = $('#p-' + curPanel()), k = p && !p.hidden && p.querySelector('.back'); if (!k) return false; k.click(); return true; }
/* botó o gest d'enrere d'Android: tanca el que hi ha obert, de sobre a sota; si no hi ha res, l'app queda en segon pla */
function tornaEnrere() {
  if (!$('#planner').hidden && (!$('#dProf').hidden || !$('#dMenu').hidden)) return plObre(null), true;
  if (!$('#v3d').hidden) return close3D(), true;
  if (!$('#cam').hidden) return tancaCam(), true;
  if (ID.sel) return tancaIdea(), true;
  if (!$('#comp').hidden) return compTanca(), true;
  if (VO.on) return VO.V ? (VO.V = null, pintaVoltes(), pintaVolta()) : tancaVolta(), true;
  if (!$('#triaC').hidden) return tcTanca(), true;
  for (const id of ['openAs', 'recAs']) if (!$('#' + id).hidden) { const n = $('#' + id).querySelector('[data-oa=no],[data-ra=cancel]'); if (n) n.click(); return true; }
  if (!$('#layers').hidden) return $('#layers').hidden = true;
  if (!$('#bpaMenu').hidden) return $('#bpaMenu').hidden = true;
  if (tancaMenu()) return true;
  if (!$('#planner').hidden) return $('#dClose').click(), true;
  if (pop.isOpen()) return tancaFitxa();
  if ($('.leaflet-popup')) return map.closePopup(), true;
  if (sheetState !== 'peek' && enrere()) return true;
  if (!$('#prof').hidden && !st.follow) return $('#pClose').click(), true;
  if (sheetState !== 'peek' && !ample()) return setSheet('peek'), true;
  return false;
}
$$('.seg').forEach(seg => seg.addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b || b.classList.contains('on')) return;
  seg.querySelectorAll('button').forEach(x => x.classList.toggle('on', x === b));
  st[seg.dataset.seg] = b.dataset.v;
  if (seg.dataset.seg === 'heatMode') { heat.redraw(); invalidate('rutes'); } else requestSugg(true);
}));
$$('.filtres button').forEach(b => { if (ICON[b.dataset.v]) b.insertAdjacentHTML('afterbegin', ICON[b.dataset.v]); });
$('#year').onchange = e => { st.year = e.target.value; $('#dRange').hidden = st.year !== 'rang'; heat.redraw(); invalidate('rutes'); };
for (const id of ['dFrom', 'dTo']) $('#' + id).onchange = e => { st[id] = e.target.value; heat.redraw(); invalidate('rutes'); };
$('#actQ').oninput = raf(() => { st.actQ = $('#actQ').value.trim(); st.routeLimit = 40; renderRoutes(); });

/* ---------- reptes ---------- */
function groupStats(g) {
  if (g.act) return {items: [], n: g.items.filter(it => st.actDone[it.id]).length, N: g.items.length};
  const items = []; let n = 0;
  for (const it of g.items) { const p = st.pts.get(String(it.id)); if (!p) continue; items.push(p); const d = done(p); if (g.mode === 'bici' ? d.bici : g.mode === 'esqui' ? d.esqui : d.any) n++; }
  return {items, n, N: items.length};
}
/* Reptes ordenats en carpetes: esport › tipus › llista. Les llistes noves que no hi surtin van soles a «Altres» del seu esport. */
const TREE = [
  {id: 'peu', nom: 'A peu', ico: 'peu', desc: 'Cims i travesses. Els cims fets amb esquís també compten.', fills: [
    {id: 'peu-cims', nom: 'Cims', desc: '100 Cims de la FEEC, sostres comarcals, tresmils, 4.000 dels Alps…', fills: ['feec-ess', 'feec100', 'sostres', 't3000', 'classics-peu', 'alps4000']},
    {id: 'peu-trav', nom: 'Travesses', desc: 'GR, travesses de refugis del Pirineu, i de fora', fills: [
      {id: 'trav-gr', nom: 'Senders de gran recorregut', desc: 'GR 11…', fills: ['tr-gr11']},
      {id: 'trav-ref', nom: 'Travesses de refugis del Pirineu', desc: 'Carros de Foc, Cavalls del Vent, Porta del Cel, Pass\'Aran…', link: ['https://rutaspirineos.org', 'Més travesses a rutaspirineos.org'], fills: ['*trav']},
      {id: 'trav-fora', nom: 'Fora del Pirineu', desc: 'Ports de Beseit, Cister, Serra de Tramuntana', fills: ['tr-estelsdelsud', 'tr-cister', 'tr-gr221']},
      {id: 'trav-int', nom: 'Internacionals', desc: 'GR 20, GR 54, Haute Route, UTMB, Sentiero Roma, Traumpfad…', fills: ['tr-gr20', 'tr-gr54', 'tr-whr', 'tr-utmb', 'tr-tds', 'tr-transalpine', 'tr-sroma', 'tr-valmalenco', 'tr-l1', 'tr-traumpfad']}]},
  ]},
  {id: 'esqui', nom: 'Esquí de muntanya', ico: 'esqui', desc: 'Cims amb esquís', fills: ['skimo-cims']},
  {id: 'alp', nom: 'Alpinisme i escalada', ico: 'alp', desc: 'Crestes, corredors i escalada en gel', fills: ['al-crestes', 'al-crestesf', 'al-corredors', 'al-gel']},
  {id: 'bici', nom: 'Amb bici', ico: 'bici', desc: 'Colls i ports de carretera', fills: ['classics-bici', 'colls-2000', 'ports-alps',
    {id: 'bici-apm', nom: 'Ports d\'Altimetrías', desc: 'Catalunya i Andorra · Aragó, Navarra i França', fills: ['apm-cat', 'apm-pir']}]},
];
const NODES = new Map(), PARENT = new Map();
function buildTree() {
  NODES.clear(); PARENT.clear();
  const used = new Set(), walk = (n, par) => { NODES.set(n.id, n); if (par) PARENT.set(n.id, par.id); for (const f of n.fills) if (typeof f === 'string') { used.add(f); PARENT.set(f, n.id); } else walk(f, n); };
  TREE.forEach(n => walk(n, null));
  // tot el que no surt a l'arbre: travesses a «Travesses de refugis», reptes a «Altres» del seu esport
  const ref = NODES.get('trav-ref'); ref.items = st.lists.travesses.map(g => g.id).filter(id => !used.has(id)); ref.items.forEach(id => PARENT.set(id, ref.id));
  for (const sp of TREE) {
    const rest = st.lists.reptes.filter(g => !used.has(g.id) && (g.mode === sp.id || (sp.id === 'peu' && !['bici', 'esqui'].includes(g.mode)))).map(g => g.id);
    sp.extra = rest; rest.forEach(id => PARENT.set(id, sp.id));
  }
}
/* ordre personal de carpetes i llistes: st.ordre[lloc] = ids. El que no hi surt (llistes noves) va al final, en l'ordre de sempre */
const kidId = k => typeof k === 'string' ? k : k.id;
function ordena(lloc, arr, id = kidId) { const o = st.ordre[lloc]; if (!o || !o.length) return arr; const pos = new Map(o.map((x, i) => [x, i])); return arr.map((x, i) => [x, pos.has(id(x)) ? pos.get(id(x)) : 1e6 + i]).sort((a, b) => a[1] - b[1]).map(x => x[0]); }
const ordBtn = lloc => `<button type="button" class="linkb ordb" data-ord="${esc(lloc)}">${st.ord === lloc ? 'Fet' : 'Ordena'}</button>`;
const NANSA = '<span class="nansa" role="button" tabindex="0" aria-label="Arrossega per canviar l\'ordre (o fletxes amunt i avall)"><svg viewBox="0 0 24 24"><path d="M5 8h14M5 12h14M5 16h14"/></svg></span>';
// les targetes d'un lloc; mentre s'ordena, cada una porta la nansa per arrossegar-la
const cardsHtml = (lloc, L, cls = '') => { const on = st.ord === lloc; return `<div class="cards${on ? ' ordenant' : ' ' + cls}" data-lloc="${esc(lloc)}">${L.map(([id, h]) => on ? `<div class="ordi" data-oid="${esc(id)}">${NANSA}<div class="ordc" inert>${h}</div></div>` : h).join('')}</div>${on ? `<p class="hint">Arrossega per la nansa.${st.ordre[lloc] ? ` <button type="button" class="linkb" data-ordreset="${esc(lloc)}">Torna a l'ordre original</button>` : ''}</p>` : ''}`; };
const saveOrdre = () => DB.set('ordre', st.ordre);
function desaOrdre(box) { st.ordre[box.dataset.lloc] = [...box.children].map(x => x.dataset.oid); saveOrdre(); if (box.dataset.lloc === 'meves') st.ulists = ordena('meves', st.ulists, l => 'ul:' + l.id); }
{ // arrossegar per la nansa
  const P_ = $('#p-reptes'); let D = null;
  const mou = y => { const its = [...D.box.children]; for (const el of its) { if (el === D.el) continue; const r = el.getBoundingClientRect(), mig = r.top + r.height / 2; if (D.el.compareDocumentPosition(el) & 4 ? y > mig : y < mig) { const t0 = D.el.getBoundingClientRect().top; D.el.compareDocumentPosition(el) & 4 ? el.after(D.el) : el.before(D.el); D.y0 += D.el.getBoundingClientRect().top - t0; break; } } D.el.style.transform = `translateY(${y - D.y0}px)`; };
  P_.addEventListener('pointerdown', e => { const n = e.target.closest('.nansa'); if (!n) return; e.preventDefault(); const el = n.closest('.ordi'); D = {el, box: el.parentElement, y0: e.clientY, y: e.clientY, id: e.pointerId}; el.classList.add('mou'); n.setPointerCapture(e.pointerId);
    const auto = () => { if (!D) return; const r = body.getBoundingClientRect(), v = D.y < r.top + 70 ? -7 : D.y > r.bottom - 70 ? 7 : 0; if (v) { const a = body.scrollTop; body.scrollTop += v; D.y0 -= body.scrollTop - a; mou(D.y); } requestAnimationFrame(auto); }; requestAnimationFrame(auto); });
  P_.addEventListener('pointermove', e => { if (D && e.pointerId === D.id) { D.y = e.clientY; mou(e.clientY); } });
  const fi = e => { if (!D || e.pointerId !== D.id) return; D.el.style.transform = ''; D.el.classList.remove('mou'); const b = D.box; D = null; desaOrdre(b); };
  P_.addEventListener('pointerup', fi); P_.addEventListener('pointercancel', fi);
  P_.addEventListener('keydown', e => { const n = e.target.closest('.nansa'); if (!n || !/^Arrow(Up|Down)$/.test(e.key)) return; e.preventDefault(); const el = n.closest('.ordi'), o = e.key === 'ArrowUp' ? el.previousElementSibling : el.nextElementSibling; if (!o) return; e.key === 'ArrowUp' ? o.before(el) : o.after(el); n.focus(); desaOrdre(el.parentElement); });
}
const nodeKids = n => [...n.fills.flatMap(f => f === '*trav' ? (n.items || []) : [f]), ...(n.extra || [])];
const nodeLeaves = n => nodeKids(n).flatMap(k => typeof k === 'string' ? [k] : nodeLeaves(k));
// una fila per repte: nom, progrés i barra (o km i desnivell, si és una travessa)
function repteFila(g) {
  if (g.geo) { const c = st.cover[g.id], G = g.geo, U = st.ugeo[g.id], km = U ? U.km : G.km, up = U ? U.up : G.up, pc = c == null ? null : Math.round(c * 100);
    return `<button type="button" class="rpf" data-grup="${esc(g.id)}"><p>${esc(g.nom)}<span>${pc == null ? '' : pc + ' <i>%</i>'}</span></p><small>${[km ? fmtN(km) + ' km' : G.nogeo && !U ? 'sense traçat' : '', up ? `↑ ${fmtN(up)} m` : '', G.etapes ? G.etapes.length + ' etapes' : ''].filter(Boolean).join(' · ') || esc(g.desc)}</small>${pc ? `<u><i style="width:${pc}%"></i></u>` : ''}</button>`; }
  const s = groupStats(g), N = g.objectiu || s.N; return `<button type="button" class="rpf" data-grup="${esc(g.id)}"><p>${esc(g.nom)}<span>${s.n} <i>/ ${N}</i></span></p><u><i style="width:${s.n ? Math.max(1.5, Math.min(100, 100 * s.n / (N || 1))).toFixed(1) : 0}%"></i></u></button>`;
}
const kidsDe = n => ordena(n.id, nodeKids(n)).filter(k => typeof k !== 'string' || st.groups.get(k));
// «A peu» porta directament als cims i a les travesses, amb una pestanya per a cada cosa
function renderPeu(id) {
  const n = NODES.get('peu'), T = id === 'peu' ? st.peuT || 'peu-cims' : id; st.peuT = T; st.page.id = T;
  const m = NODES.get(T), nb = k => nodeLeaves(NODES.get(k)).filter(x => st.groups.get(x)).length, extra = (n.extra || []).filter(x => st.groups.get(x));
  const L = kidsDe(m), ord = st.ord === m.id, sec = k => { const F = kidsDe(k); return F.length ? `<h3 class="reg">${esc(k.nom)} <i>${F.length}</i></h3><div class="grp">${F.map(x => repteFila(st.groups.get(x))).join('')}</div>${k.link ? `<p class="hint"><a href="${esc(k.link[0])}" target="_blank" rel="noopener">${esc(k.link[1])} ↗</a></p>` : ''}` : ''; };
  $('#p-reptes').innerHTML = `<div class="cap2"><button class="back" data-home>‹ Reptes</button>${ordBtn(m.id)}</div>
    <div class="dhead"><div><h2><span class="cico">${ICON.peu}</span>A peu</h2></div></div>
    <div class="seg wide sgp">${[['peu-cims', 'Cims'], ['peu-trav', 'Travesses']].map(([k, nom]) => `<button type="button" data-cat="${k}" class="${k === T ? 'on' : ''}">${nom} <i>${nb(k) + (k === 'peu-cims' ? extra.length : 0)}</i></button>`).join('')}</div>
    ${ord ? cardsHtml(m.id, L.map(k => [kidId(k), typeof k === 'string' ? repteCard(st.groups.get(k)) : catCard(k)]))
      : T === 'peu-cims' ? `<div class="grp">${[...L, ...extra].map(k => repteFila(st.groups.get(k))).join('')}</div><p class="hint">Els cims fets amb esquís també compten.</p>` : L.map(sec).join('')}`;
}
/* ---------- cascades de gel del Pirineu ----------
   Les vies i les últimes sortides són de Camptocamp (CC BY-SA), en directe des del mòbil. El temps, del Meteocat (estacions) i d'Open-Meteo (previsió).
   Pronòstic: un conjunt d'arbres petits (data/gel.json). Aprèn de 7.974 sortides (Alps i Pirineu) i, amb cinc vegades més pes, de 370 del Pirineu (2004-2026) llegides una per una
   sense mirar quin temps feia: ben formada, prima o sense formar. El temps del Pirineu surt de vuit estacions del Meteocat de 1.970 a 2.540 m, i no d'un model.
   Provat en hiverns que no havia vist: distingeix formada de sense formar amb 0,82 sobre 1 (l'atzar és 0,5); la versió d'abans, 0,77. */
const GEL = {m: null, on: false, mal: '', f: ls.get('gelF', 'g1')}, GELB = [42.0, -1.6, 43.2, 2.9], GCOND = {excellent: ['molt bé', 'v'], good: ['bé', 'v'], average: ['regular', 't'], poor: ['malament', 'r'], awful: ['molt malament', 'r'], no: ['sense formar', 'r']};
const gelWeb = () => !pkNatiu() && location.port !== '8766', gelBB = () => [mercX(GELB[1]), mercY(GELB[0]), mercX(GELB[3]), mercY(GELB[2])].map(Math.round);
const GXE = {Z5: [42.7, 1.272, 2398], Z1: [42.647, .985, 2262], Z7: [42.534, 1.055, 2519], Z2: [42.466, .884, 2537], VS: [42.638, .779, 2245], ZB: [42.519, 1.366, 2451], Z3: [42.466, 1.7785, 2229], DG: [42.398, 2.155, 1971]};
// la màxima i la mínima oficials són d'un instant; el model va aprendre amb les de cada mitja hora, mig grau menys extremes
async function gelEst() {
  const V = {1000: 0, 1001: 1, 1002: 2, 1400: 3, 1300: 4, 1100: 5}, d0 = gelOct(new Date()), Q = s => encodeURIComponent(s).replace(/'/g, '%27');
  const q = await fetch(`https://analisi.transparenciacatalunya.cat/resource/7bvh-jvq2.json?$select=${Q('codi_estacio as e,codi_variable as v,data_lectura as d,valor as x')}&$where=${Q(`codi_estacio in('${Object.keys(GXE).join("','")}') and codi_variable in('${Object.keys(V).join("','")}') and data_lectura>='${d0}'`)}&$limit=20000`); if (!q.ok) throw new Error(q.status);
  const S = {}; for (const x of await q.json()) { const n = gelDies(d0, x.d.slice(0, 10)), v = +x.x, t = V[x.v]; if (n < 0 || !isFinite(v) || t < 3 && Math.abs(v) > 35) continue; const s = S[x.e] = S[x.e] || [[], [], [], [], [], []]; s[t][n] = Math.round((t === 3 ? v / 3.6 : t === 1 ? v - .5 : t === 2 ? v + .3 : v) * 100) / 100; } return {d0, S};
}
// el temps d'un lloc segons les estacions: pesen més les properes i les d'alçada semblant
function gelEstA(E, la, lo, h, n) {
  const K = Object.keys(E.S).filter(k => GXE[k]), w = K.map(k => Math.exp(-Math.hypot((GXE[k][0] - la) * 111.2, (GXE[k][1] - lo) * 82) / 40) * Math.exp(-(((GXE[k][2] - h) / 600) ** 2) / 2) + 1e-5), G = [.005, .0055, .0045, 0, 0, 0];
  return G.map((g, t) => Array.from({length: n}, (_, i) => { let s = 0, p = 0; K.forEach((k, j) => { const v = E.S[k][t][i]; if (v != null) { s += w[j] * (v - g * (h - GXE[k][2])); p += w[j]; } }); return p ? s / p : null; }));
}
const gelSor = d => { const g = JSON.parse(d.geometry?.geom || 'null')?.coordinates, l = ['ca', 'es', 'fr', 'en'].map(k => d.locales.find(x => x.lang === k)).find(Boolean) || d.locales[0]; return g && [d.document_id, d.date_start, d.condition_rating || '', +invY(g[1]).toFixed(4), +(g[0] / 20037508.34 * 180).toFixed(4), l ? l.title : '']; };
async function gelBaixa() {
  if (GEL.on) return; if (!GEL.m) { GEL.m = await DB.get('gel').catch(() => null) || {t: 0, ts: 0, tt: 0, R: [], S: [], T: {}}; if (!GEL.m.D || !GEL.m.E) GEL.m.tt = 0; } GEL.mod = GEL.mod || await fetch('data/gel.json').then(r => r.json()).catch(() => null); const M = GEL.m, ara = Date.now(), vR = ara - M.t > 30 * 864e5, vS = ara - M.ts > 6 * 36e5, vT = ara - M.tt > 6 * 36e5; if (!(vR || vS || vT) || !navigator.onLine || gelWeb()) return;
  GEL.on = true; GEL.mal = ''; const api = 'https://api.camptocamp.org/', act = '?act=ice_climbing&bbox=' + gelBB(), pinta = () => { if (st.page.k === 'gel') renderGel(); };
  try {
    if (vR) { const R = []; for (let o = 0; o < 800; o += 100) { const j = await viuGet(`${api}routes${act}&limit=100&offset=${o}`); for (const d of j.documents) { const x = deC2c(d, 'gel'); if (x && x.grau) R.push([+x.id.slice(1), x.cim, x.nom, x.grau, +x.la.toFixed(4), +x.lo.toFixed(4), x.alt || 0, x.ori, x.llarg || 0]); } if (o + 100 >= j.total) break; } if (R.length) { M.R = R; M.t = ara; } pinta(); }
    if (vS) { const j = await viuGet(`${api}outings${act}&limit=60`); M.S = j.documents.map(gelSor).filter(Boolean); M.ts = ara; pinta(); }
  } catch (e) { GEL.mal = 'Camptocamp no respon ara.'; }
  try {
    if (!M.H || ara - (M.th || 0) > 30 * 864e5) { const H = []; for (let o = 0; o < 2000; o += 100) { const j = await viuGet(`${api}outings${act}&limit=100&offset=${o}`); H.push(...j.documents.map(gelSor).filter(Boolean)); if (o + 100 >= j.total) break; } if (H.length) { M.H = H; M.th = ara; } pinta(); }
  } catch (e) {}
  try { if (vT) M.E = await gelEst(); } catch (e) {}
  try {   // el temps es demana per quadrats de 15 km, a 2.000 m, i es passa a l'alçada de cada lloc (5° cada 1.000 m)
    if (vT && M.R.length) {
      const K = [...new Set(M.R.map(x => gelQ(x[4], x[5])))], D = {}, C = 'temperature_2m_mean,temperature_2m_max,temperature_2m_min,shortwave_radiation_sum,precipitation_sum,relative_humidity_2m_mean', o0 = gelOct(new Date());
      const baixa = async (k, u) => { const q = await fetch(`https://${u}&latitude=${k.map(x => x.split(',')[0])}&longitude=${k.map(x => x.split(',')[1])}&elevation=${k.map(() => 2000)}&daily=${C}&timezone=auto`); if (!q.ok) throw new Error(q.status); const j = await q.json(); return (Array.isArray(j) ? j : [j]).map(x => ({d0: x.daily.time[0], v: C.split(',').map((c, n) => x.daily[c].map(v => v == null ? null : Math.round((n === 3 ? v / 3.6 : v) * 10) / 10))})); };
      const abans = (a, b) => { const n = gelDies(a.d0, b.d0); return n > 0 && a.v[0].length >= n ? {d0: a.d0, v: b.v.map((l, i) => [...a.v[i].slice(0, n), ...l])} : b; };   // a davant de b
      for (let i = 0; i < K.length; i += 20) {
        const k = K.slice(i, i + 20), N = await baixa(k, 'api.open-meteo.com/v1/forecast?past_days=92&forecast_days=12'); k.forEach((x, n) => { D[x] = M.D && M.D[x] ? abans(M.D[x], N[n]) : N[n]; const s = gelDies(D[x].d0, o0); if (s > 0) D[x] = {d0: o0, v: D[x].v.map(l => l.slice(s))}; });
        // a partir de mitjans de gener, el principi de la tardor ja no hi cap: es demana a part, un sol cop
        const f = k.filter(x => D[x].d0 > o0); if (f.length) { const d1 = new Date(D[f[0]].d0 + 'T12:00'); d1.setDate(d1.getDate() - 1); try { (await baixa(f, `historical-forecast-api.open-meteo.com/v1/forecast?start_date=${o0}&end_date=${ymd(d1)}`)).forEach((a, n) => { D[f[n]] = abans(a, D[f[n]]); }); } catch (e) {} }
      }
      M.D = D; delete M.T; M.tt = ara;
    }
  } catch (e) { GEL.malT = true; } finally { GEL.on = false; DB.set('gel', M).catch(() => {}); pinta(); }
}
const gelQ = (la, lo) => `${(Math.round(la / .15) * .15).toFixed(2)},${(Math.round(lo / .2) * .2).toFixed(2)}`;
// els sectors: les vies amb el mateix lloc al davant del nom; si no en porten, les que són a menys de 400 m
function gelSectors() {
  const M = GEL.m; if (!M) return []; if (GEL.sec && GEL.secK === [M.t, M.ts, M.tt, M.th, today(), !!GEL.mod, JSON.stringify(ls.get('gelNotes', {}))].join()) return GEL.sec; const S = [];
  for (const x of M.R) { let s = S.find(y => x[1] ? y.n === x[1] && hav(y.la, y.lo, x[4], x[5]) < 4000 : hav(y.la, y.lo, x[4], x[5]) < 400); if (!s) S.push(s = {n: x[1] || x[2], la: x[4], lo: x[5], V: []}); s.V.push(x); }
  for (const s of S) { const A = s.V.map(x => x[6]).filter(Boolean).sort((a, b) => a - b); s.id = s.V[0][0]; s.alt = A[A.length >> 1] || 0; s.la = s.V.reduce((a, x) => a + x[4], 0) / s.V.length; s.lo = s.V.reduce((a, x) => a + x[5], 0) / s.V.length; const G = s.V.map(x => x[3]).sort(); s.g = [G[0], G[G.length - 1]]; s.o = []; }
  const vist = new Set(M.S.map(o => o[0])); for (const o of [...M.S, ...(M.H || []).filter(o => !vist.has(o[0]))]) { let b = null, bd = 1500; for (const s of S) { const d = hav(s.la, s.lo, o[3], o[4]) - (sAcc(o[5]).startsWith(sAcc(s.n).slice(0, 12)) ? 3000 : 0); if (d < bd) { bd = d; b = s; } } if (b) b.o.push(o); }
  for (const s of S) { s.o.sort((a, b) => b[1].localeCompare(a[1])); s.h = gelHist(s); s.w = gelTemps(s); }
  GEL.secK = [M.t, M.ts, M.tt, M.th, today(), !!GEL.mod, JSON.stringify(ls.get('gelNotes', {}))].join(); return GEL.sec = S;
}
const gelDies = (a, b) => Math.round((new Date(b + 'T12:00') - new Date(a + 'T12:00')) / 864e5), gelOct = d => `${d.getMonth() >= 8 ? d.getFullYear() : d.getFullYear() - 1}-10-15`;
const GOSC = .00215, GNIV = [['Dubtós', 'r', 6], ['Probable', 't', 8], ['Molt probable', 'v', 9]];
function gelArbres(m, x) { let s = m.b; for (const t of m.T) { let k = 0; while (t[k].length > 2) { const [a, th, l, r, ms] = t[k], v = x[a]; k = (Number.isNaN(v) ? ms : v <= th) ? l : r; } s += t[k][1]; } return 1 / (1 + Math.exp(-s)); }
// el temps que hi ha fet i el que hi farà, i què en diu el càlcul per a cada dia d'avui a d'aquí 11
function gelTemps(s) {
  const M = GEL.m, D = M.D && M.D[gelQ(s.la, s.lo)]; if (!D || !s.alt) return null; const a = gelDies(D.d0, today()), om = (l, d) => { let p = d; return l.map(v => p = v == null ? p : v); }, dz = (2000 - s.alt + 60) * .005;
  // com més amunt, menys diferència entre dia i nit que al fons de la vall
  const osc = Math.max(0, s.alt - 1650) * GOSC, W0 = [0, 1, 2].map(i => om(D.v[i], 0).map(v => v + dz + [0, -osc, osc][i])).concat([om(D.v[3], 2), om(D.v[4], 0), om(D.v[5], 70)]), n = W0[0].length;
  // on hi ha dades de les estacions, manen; als dies que no n'hi ha (avui i els que vindran), el model corregit amb la diferència de l'últim mes
  if (M.E && M.E.S && Object.keys(M.E.S).length > 3) { const k = gelDies(D.d0, M.E.d0), E = gelEstA(M.E, s.la, s.lo, s.alt - 60, Math.max(0, n - k)); for (let t = 0; t < 6; t++) { const J = []; for (let i = Math.max(0, a - 32); i < a; i++) if (E[t][i - k] != null) J.push(i); const m = J.length > 9 ? J.reduce((q, i) => q + E[t][i - k] - W0[t][i], 0) / J.length : 0; for (let i = 0; i < n; i++) { const v = E[t][i - k]; W0[t][i] = v != null ? v : t === 4 ? W0[t][i] : t === 5 ? Math.min(100, Math.max(5, W0[t][i] + m)) : t === 3 ? Math.max(.1, W0[t][i] + m) : W0[t][i] + m; } } }
  const [T, X, N, S, P, H] = W0; if (a < 14 || a >= n) return null;
  const W = T.map((t, i) => { const h = Math.max(5, H[i]); return t * Math.atan(.151977 * Math.sqrt(h + 8.313659)) + Math.atan(t + h) - Math.atan(h - 1.676331) + .00391838 * h ** 1.5 * Math.atan(.023101 * h) - 4.686035; }), ac = (l, m, top) => { let v = 0; return l.map(t => v = Math.min(top, Math.max(0, v + (t < 0 ? -t : -m * t)))); }, A = ac(T, 1.6, 300), A6 = ac(T, 3, 60), AW = ac(W, 1.6, 300);
  const O = [...new Set(s.V.flatMap(x => [0, 1, 2, 3, 4, 5, 6, 7].filter(b => x[7] & 1 << b)))], sud = O.length ? O.reduce((q, b) => q - Math.cos(b * Math.PI / 4), 0) / O.length : NaN, dies = gelDies(gelOct(new Date()), D.d0), L = [], R3 = [];
  // cada dia és la mitjana amb els dos d'abans: el gel no canvia d'un dia a l'altre
  const gent = GEL.mod && gelGent(s); if (GEL.mod && dies < 45) for (let i = a - 2; i < Math.min(n, a + 12); i++) {
    if (i < 30) continue; const m = (l, k) => { let q = 0; for (let j = i - k; j < i; j++) q += l[j]; return q; }, mj = (l, k) => m(l, k) / k, mx = Math.max(...X.slice(i - 14, i)), pl = P.map((p, j) => T[j] > 1 ? p : 0), nv = P.map((p, j) => T[j] > 1 ? 0 : p), cal = T.map(t => t > 0 ? 1 : 0), d = new Date(D.d0 + 'T12:00'); d.setDate(d.getDate() + i);
    const f = {alt: s.alt - 60, sud, dia: dies + i + 14, ac300: A[i - 1], ac60: A6[i - 1], acwb: AW[i - 1], T3: mj(T, 3), T7: mj(T, 7), T14: mj(T, 14), T30: mj(T, 30), TXm14: mx, TX3: mj(X, 3), TN7: mj(N, 7), pos14: m(T.map(t => Math.max(0, t)), 14), dc14: m(cal, 14), dc30: m(cal, 30), osc7: mj(X, 7) - mj(N, 7), sol7: mj(S, 7), sol14: mj(S, 14), pl3: m(pl, 3), pl14: m(pl, 14), pl30: m(pl, 30), rh7: mj(H, 7), nv3: m(nv, 3), nv14: m(nv, 14), cic30: m(X.map((x, j) => x > 0 && N[j] < 0 ? 1 : 0), 30), ...gent(ymd(d))};
    const x = GEL.mod.k.map(k => Math.round(f[k] * 1e4) / 1e4), p0 = gelArbres(GEL.mod, x); R3.push(p0); if (i < a) continue; const u = R3.slice(-3), p = u.reduce((q, v) => q + v, 0) / u.length; L.push({d: ymd(d), p, n: p < .4 ? 0 : p < .55 ? 1 : 2, f});
  }
  // el cap de setmana que ve: dissabte (o diumenge, si avui ja és dissabte)
  const cs = L.slice(1).find(q => [0, 6].includes(new Date(q.d + 'T12:00').getDay())) || null;
  return {P: L, cs, L: T.slice(0, a + 1).slice(-45), I: A.slice(0, a + 1).slice(-45), N: T.slice(a + 1), ac: A[a]};
}
const gelSet = d => new Date(d + 'T12:00').toLocaleDateString(LLENGUA === 'ca' ? 'ca-ES' : 'en-GB', {weekday: 'short'}).replace('.', ''), gelXip = (t, q) => `<span class="gx ${GNIV[q.n][1]}">${t} ${GNIV[q.n][0].toLowerCase()}</span>`;
function gelPer(q) {
  const f = q.f, c = (n, t) => `<li class="${'rtv'[n]}">${t}</li>`, g = Math.round(f.TXm14), pl = Math.round(f.pl14), nv = Math.round(f.nv3);
  return c(f.ac300 >= 80 ? 2 : f.ac300 >= 30 ? 1 : 0, f.ac300 >= 80 ? 'Molt fred acumulat' : f.ac300 >= 30 ? 'Fred acumulat just' : 'Poc fred acumulat') + c(g >= 7 ? 0 : g >= 3 ? 1 : 2, g >= 3 ? `Calor els 14 dies d'abans: fins a ${g}°` : 'Cap dia càlid els 14 dies d\'abans') + (pl >= 3 ? c(pl >= 10 ? 0 : 1, `${fmtN(pl)} mm de pluja els 14 dies d'abans`) : '') + (nv >= 10 ? c(1, `Neu nova els 3 dies d'abans: uns ${fmtN(Math.round(nv / 5) * 5)} cm`) : '');
}
// què en diu la gent, resumit com un motiu més
function gelPerG(s) {
  const c = (n, t) => `<li class="${'rtv'[n]}">${t}</li>`, u = gelUlt(s), g = u && GCOND[u[2]], h = s.h, d = u && gelDies(u[1], today()), v = h.e >= 5 && h.v / h.e;
  return (g ? c('rtv'.indexOf(g[1]), `${d < 1 ? 'Avui' : d < 2 ? 'Ahir' : `Fa ${d} dies`} algú la va trobar ${g[0]}`) : c(1, `Ningú n'ha dit res els últims 14 dies`)) + (v ? c(v >= .75 ? 2 : v >= .6 ? 1 : 0, `Altres hiverns: ${h.v} de ${h.e} sortides, bé`) : '');
}
function gelPron(s) {
  const P = s.w && s.w.P; if (!P || !P.length) return ''; const k = Math.min(P.length - 1, GEL.dia || 0), q = P[k];
  return `<div class="sec" id="gPr"><h3>Estarà formada?</h3><div class="gdi">${P.map((x, i) => `<button type="button" data-gd="${i}" class="${GNIV[x.n][1]}${i === k ? ' on' : ''}" aria-label="${gelDia(x.d)}: ${GNIV[x.n][0]}"><small>${i ? gelSet(x.d) : 'avui'}</small><b>${+x.d.slice(8)}</b><i></i></button>`).join('')}</div>
    <p class="gni ${GNIV[q.n][1]}">${GNIV[q.n][0]}<small>En dies així, ${GNIV[q.n][2]} de cada 10 la van trobar ben formada</small></p><ul class="gpq">${gelPerG(s)}${gelPer(q)}</ul><p class="hint">${k > 6 ? 'A més d\'una setmana vista, el temps encara pot canviar molt. ' : ''}Suma el temps de les estacions del Meteocat, el que n'ha dit la gent i els altres hiverns. Comprovat amb 370 sortides del Pirineu.</p></div>`;
}
// el que n'han dit els 45 dies abans (pesa més com més recent) i els altres hiverns, en les mateixes unitats que el model
function gelGent(s) {
  const mu = GEL.mod.mu, V = {excellent: 3, good: 3, average: 2, poor: 1, awful: 0, no: 0}, hv = d => +d.slice(0, 4) + (+d.slice(5, 7) >= 9 ? 1 : 0), ara = hv(today()), O = [...s.o.map(o => [o[1], o[2]]), ...gelNotes(s).map(n => [n.d, n.r])].filter(o => o[1] in V).map(o => [o[0], V[o[1]] - mu]).sort((a, b) => a[0].localeCompare(b[0])), H = O.filter(o => hv(o[0]) !== ara), hist = H.reduce((q, o) => q + o[1], 0) / (H.length + 8);
  return d => { const L = O.map(o => [Math.max(1, gelDies(o[0], d)), o[1], o[0]]).filter(o => o[0] <= 45 && o[2] <= d), w = L.map(o => Math.exp(-o[0] / 10)), t = w.reduce((a, b) => a + b, 0), u = L[L.length - 1]; return {ult: u ? u[1] : NaN, dult: u ? u[0] : NaN, rec: u ? L.reduce((q, o, i) => q + w[i] * o[1], 0) / (t + .7) : NaN, nrec: u ? t : NaN, hist, nh: H.length}; };
}
// altres hiverns: quants dels últims 12 hi va anar algú per aquestes dates, i com ho va trobar
function gelHist(s) {
  const hv = d => +d.slice(0, 4) + (+d.slice(5, 7) >= 9 ? 1 : 0), ara = hv(today()), D = d => { const h = hv(d); return gelDies(`${h - 1}-10-01`, d); }, a = D(today()), V = s.o.filter(o => hv(o[1]) < ara), Y = new Set(V.filter(o => hv(o[1]) >= ara - 12 && Math.abs(D(o[1]) - a) <= 10).map(o => hv(o[1]))), E = V.filter(o => GCOND[o[2]]), n = k => E.filter(o => GCOND[o[2]][1] === k).length;
  return {n: V.length, y: Y.size, e: E.length, v: n('v'), t: n('t'), r: n('r')};
}
// el que t'han dit, apuntat a mà. Es queda al mòbil
const gelNotes = s => { const N = ls.get('gelNotes', {}); return s.V.flatMap(x => (N[x[0]] || []).map((n, i) => ({...n, k: x[0], i}))).sort((a, b) => b.d.localeCompare(a.d)); };
// l'últim que se n'ha dit, si fa menys de 15 dies
const gelUlt = s => { const n = gelNotes(s)[0], o = s.o[0], m = avDia(-14), a = n && n.d >= m ? [0, n.d, n.r, 1] : null, b = o && o[1] >= m ? o : null; return a && b ? (b[1] > a[1] ? b : a) : a || b; };
const gelDia = d => new Date(d + 'T12:00').toLocaleDateString(LLENGUA === 'ca' ? 'ca-ES' : 'en-GB', {day: 'numeric', month: 'short', ...(gelDies(d, today()) < 180 ? {} : {year: 'numeric'})});
const gelSort = o => o ? `<span class="gx ${(GCOND[o[2]] || ['', ''])[1]}">${gelDia(o[1])}${GCOND[o[2]] ? ': ' + GCOND[o[2]][0] : ''}</span>` : '';
/* ---------- el sol a la paret ----------
   Una paret per cada lloc i cara diferents de la cascada. El càlcul es fa un cop i es desa; les hores de cada dia surten d'aquí */
const GSO = {on: new Set(), m: null}, gsK = x => `${x[4].toFixed(3)},${x[5].toFixed(3)},${x[7] || 0}`;
const gsP = s => { const K = new Map(); for (const x of s.V) { const k = gsK(x), q = K.get(k); if (!q) K.set(k, x); else if (!q[6] && x[6]) K.set(k, x); } return [...K].slice(0, 8); };
async function gelSolDe(s) {
  if (GSO.on.has(s.id)) return; GSO.on.add(s.id); GSO.m = GSO.m || await DB.get('gelsol').catch(() => null) || {}; const d = new Date(); d.setHours(0, 0, 0, 0); let nou = false;
  try {
    for (const [k, x] of gsP(s)) { const r = await ask2('gelsol', {la: x[4], lo: x[5], ori: x[7] || 0, cim: x[6] || s.alt, des: x[8], G: GSO.m[k], t0: +d, dies: gsDies()}); if (r.G) { GSO.m[k] = r.G; nou = true; } (s.sol = s.sol || {})[k] = r; }
    s.solD = today();
  } catch (e) { s.solMal = true; }
  GSO.on.delete(s.id); if (nou) { const K = Object.keys(GSO.m); for (const k of K.slice(0, Math.max(0, K.length - 300))) delete GSO.m[k]; DB.set('gelsol', GSO.m).catch(() => {}); }
  if (st.page.k === 'gel' && st.page.id === s.id) { const el = $('#gSo'); if (el) el.outerHTML = gelSolHtml(s); for (const b of document.querySelectorAll('[data-gsv]')) { const t = gsVia(s, b.dataset.gsv); if (t) b.textContent = ' · ' + t; } }
}
// de novembre a abril, un dia de cada deu; i d'avui a d'aquí quatre mesos, dia a dia, per saber quan hi torna
const gsDies = () => { const a = hora0(new Date()).slice(0, 10), y = +a.slice(0, 4) - (+a.slice(5, 7) < 9 ? 1 : 0), L = []; for (let d = new Date(y, 10, 1, 0), i = 0; i < 18; i++, d.setDate(d.getDate() + 10)) L.push(+d); return L; };
const gsH = h => h < .25 ? 'sense sol' : h < .75 ? 'mitja hora de sol' : `${fmtN(Math.round(h * 2) / 2, h * 2 % 2 < .5 || h * 2 % 2 > 1.5 ? 0 : 1)} h de sol`;
const gsVia = (s, k) => s.sol && s.sol[k] ? gsH(s.sol[k].h) : '';
function gelSolHtml(s) {
  const cap = '<div class="sec" id="gSo"><h3>Sol a la paret</h3>'; if (!s.sol || s.solD !== today()) { if (!s.solMal) setTimeout(() => gelSolDe(s), 0); return cap + `<p class="hint">${s.solMal ? (navigator.onLine ? 'Ara no es pot calcular.' : 'Cal connexió, o el mapa baixat.') : 'Calculant el sol amb el relleu…'}</p></div>`; }
  const R = Object.values(s.sol), a = R.reduce((x, r) => r.h < x.h ? r : x), b = R.reduce((x, r) => r.h > x.h ? r : x), un = b.h - a.h < .75, mitj = R[0].D.map((_, i) => R.reduce((q, r) => q + r.D[i], 0) / R.length), mx = Math.max(6, ...mitj), d0 = gsDies(), q = 320 / d0.length, ara = (Date.now() - d0[0]) / 864e5 / 10 * q, dia = t => gelDia(ymd(new Date(t))).replace(/\.$/, '');
  const fra = b.h < .25 ? `<b>Avui no hi toca el sol.</b>${b.torna ? ` Hi torna cap al ${dia(b.torna)}.` : ''}` : un ? `<b>Avui hi toca ${b.T.length ? (LLENGUA === 'en' ? '' : 'de ') + b.T.map(([x, y]) => `${dHm(x)}${LLENGUA === 'en' ? '–' : ' a '}${dHm(y)}`).join(LLENGUA === 'en' ? ', ' : ' i de ') : 'una estona'}.</b>` : a.h < .25 ? `<b>Avui, fins a ${gsH(b.h)}, segons la via.</b> A d'altres no n'hi toca.` : `<b>Avui, de ${gsH(a.h).replace(' de sol', '')} a ${gsH(b.h)}, segons la via.</b>`;
  const M = [10, 11, 0, 1, 2, 3].map(m => DM.format(new Date(2026, m, 15)).slice(0, 3)), Mx = [0, 30, 61, 92, 120, 151];
  return `${cap}<p>${fra}</p><svg class="gsv gss" viewBox="0 0 320 76" role="img" aria-label="Hores de sol al dia, de novembre a abril">${mitj.map((v, i) => `<rect x="${(i * q + 1).toFixed(1)}" width="${(q - 2).toFixed(1)}" y="${(58 - Math.max(1.5, v / mx * 50)).toFixed(1)}" height="${Math.max(1.5, v / mx * 50).toFixed(1)}" rx="2" fill="${v < .25 ? 'var(--line)' : '#ffc53d'}"/>`).join('')}<line x1="${ara.toFixed(1)}" x2="${ara.toFixed(1)}" y1="4" y2="60" stroke="var(--ink)" stroke-width="1.500"/>${M.map((t, i) => `<text x="${(Mx[i] / 10 * q + 12).toFixed(1)}" y="73">${t}</text>`).join('')}</svg>
    <p class="hint">Hores de sol directe al dia; la ratlla és avui. ${b.h < 1.5 ? 'Al Pirineu, amb poc sol o gens, estaven bé 8 de cada 10 sortides.' : 'Al Pirineu, amb més d\'hora i mitja de sol, estaven bé 6 de cada 10 sortides; a l\'ombra, 8.'} Calculat amb el relleu: on és la paret pot fallar uns ${fmtN(Math.max(100, Math.round(b.inc / 50) * 50))} m.</p></div>`;
}
/* Un missatge d'un grup: l'app en treu la cascada, com està i el dia, i tu ho confirmes. Es llegeix i es queda al mòbil. */
const GMT = [['good', 'Bé'], ['average', 'Regular'], ['poor', 'Malament'], ['no', 'Sense formar']];
const gmS = id => gelSectors().find(x => x.id === id), gmNom = s => s.V.length === 1 && s.V[0][2] !== s.n ? s.n + ' · ' + s.V[0][2] : s.n;
async function gmLlegeix() { const m = GEL.mis, S = gelSectors(); if (!m || !m.t.trim() || !S.length) return; if (!self.gelLlegeix) await loadScript('gelmis.js'); if (GEL.mis !== m) return; const q = gelLlegeix(m.t, S, today()); m.p = true; m.dit = !!q.d; m.tria = null; m.L = q.L.length ? q.L.map(x => ({id: x.s.id, r: x.r, t: x.t, d: x.d || today(), alt: (x.alt || []).map(s => s.id)})) : [{id: null, d: q.d || today(), r: q.r, t: m.t.replace(/\s+/g, ' ').trim(), alt: []}]; gmPinta(); }
const gmPinta = () => { const e = $('#gmR'); if (e) e.innerHTML = gmRes(); };
function gmTria(i, q) { const m = GEL.mis, S = gelSectors(), n = sAcc(q || '').trim(), A = m.L[i].alt; return (n ? S.filter(s => sAcc([s.n, ...s.V.map(v => v[2])].join(' ').replace(/joclar/ig, '$& Juclar')).includes(n)) : A.length ? A.map(gmS).filter(Boolean) : [...S].sort((a, b) => b.o.length - a.o.length)).slice(0, 6).map(s => `<button type="button" class="gmo" data-gmo="${s.id}">${esc(gmNom(s))}${s.alt ? `<small>${fmtN(s.alt)} m</small>` : ''}</button>`).join('') || '<p class="hint">No la trobo.</p>'; }
function gmRes() {
  const m = GEL.mis; if (!m || !m.L) return ''; const una = m.L.length === 1;
  return m.L.map((x, i) => { const s = x.id && gmS(x.id); return `<div class="gmr"><div class="gmc"><button type="button" class="gmn${s ? '' : ' buit'}" data-gmc="${i}" aria-expanded="${m.tria === i}"><b>${s ? esc(gmNom(s)) : 'Quina cascada?'}</b>${UI.avall}</button>${una ? '' : `<button type="button" class="gnx" data-gmx="${i}" aria-label="Treu-la">✕</button>`}</div>${m.tria === i ? `<div class="gmt"><input id="gmQ" placeholder="Busca una cascada" autocomplete="off"><div id="gmO">${gmTria(i)}</div></div>` : ''}<div class="gme">${GMT.map(([k, t]) => `<button type="button" class="${{good: 'v', average: 't', poor: 'r', no: 'r'}[k]}${x.r === k ? ' on' : ''}" data-gmr="${i}|${k}" aria-pressed="${x.r === k}">${t}</button>`).join('')}</div><label class="gmd"><span>${m.dit ? 'Dia' : 'Dia <small>(no ho diu)</small>'}</span><input type="date" data-gmd="${i}" max="${today()}" value="${x.d}"></label></div>`; }).join('');
}
const gmCard = () => { const m = GEL.mis; return !m ? `<div class="grp gmb">${fila('data-gmis', UI.mes, 'Enganxa un missatge', `D'un grup: l'app hi busca com està`)}</div>` : `<div class="gmi" id="gMi"><textarea id="gmT" rows="3" maxlength="4000" placeholder="Enganxa-hi el missatge del grup" aria-label="Missatge">${esc(m.t)}</textarea><div id="gmR">${gmRes()}</div><div class="gnb"><button type="button" class="btn" data-gmz="no">Cancel·la</button><button type="button" class="btn primary" data-gmz="si">Desa</button></div></div>`; };
function gmObre(t) { GEL.mis = {t: t || ''}; if (st.page.k !== 'gel' || st.page.id) { st.page = {k: 'gel', id: null}; } renderGel(); if (!ample()) setSheet('ple'); gmLlegeix(); }
// text compartit des d'una altra app
function textRebut(u) { let t = ''; try { t = new URL(u.replace('cat.rutesicims.app://', 'https://')).searchParams.get('t') || ''; } catch (e) {} t = t.trim(); if (!t || textRebut.t === t && Date.now() - textRebut.d < 4000) return; textRebut.t = t; textRebut.d = Date.now(); ls.set('gmUlt', t.slice(0, 200)); setTab('reptes'); GEL.f = 'g1'; gmObre(t); $('#body').scrollTop = 0; gelBaixa(); }
$('#p-reptes').addEventListener('input', e => { const m = GEL.mis; if (!m) return; if (e.target.id === 'gmT') { m.t = e.target.value; clearTimeout(gmLlegeix.x); if (!m.t.trim()) { m.L = null; gmPinta(); } else gmLlegeix.x = setTimeout(gmLlegeix, 250); } else if (e.target.id === 'gmQ') $('#gmO').innerHTML = gmTria(m.tria, e.target.value); else if (e.target.dataset.gmd && e.target.value) m.L[+e.target.dataset.gmd].d = e.target.value; });
$('#p-reptes').addEventListener('click', e => {
  const b = e.target.closest('[data-gmis],[data-gmc],[data-gmx],[data-gmo],[data-gmr],[data-gmz]'); if (!b) return; e.stopImmediatePropagation(); tic(); const D = b.dataset, m = GEL.mis;
  if (D.gmis != null) { gmObre(''); const R = RASTRE(), M = GEL.mis, buit = () => { const q = $('#gmT'); if (GEL.mis === M && !M.t && q) q.focus({preventScroll: true}); }; if (!R || !R.enganxa) return buit();
    // el que acabes de copiar, només si parla d'alguna cascada
    Promise.all([R.enganxa(), self.gelLlegeix ? 0 : loadScript('gelmis.js')]).then(([q]) => { const t = String(q && q.t || '').trim(); if (GEL.mis === M && !M.t && t && gelQuina(t, gelSectors()).length) { M.t = t; renderGel(); gmLlegeix(); } else buit(); }).catch(buit); return; }
  if (!m) return; if (D.gmc) { m.tria = m.tria === +D.gmc ? null : +D.gmc; return gmPinta(); } if (D.gmx) { m.L.splice(+D.gmx, 1); m.tria = null; return gmPinta(); }
  if (D.gmo) { m.L[m.tria].id = +D.gmo; m.tria = null; return gmPinta(); } if (D.gmr) { const [i, k] = D.gmr.split('|'); m.L[i].r = k; return gmPinta(); }
  if (D.gmz === 'no') { GEL.mis = null; return renderGel(); }
  const L = (m.L || []).filter(x => x.id && x.r); if (!L.length) return toast(!m.L ? 'Enganxa-hi el missatge' : !m.L.some(x => x.id) ? 'Tria quina cascada és' : 'Tria com està', 3000);
  const N = ls.get('gelNotes', {}); for (const x of L) (N[x.id] = N[x.id] || []).unshift({d: x.d > today() ? today() : x.d, r: x.r, t: x.t.slice(0, 160)}); ls.set('gelNotes', N); GEL.mis = null; if (L.length === 1) st.page = {k: 'gel', id: L[0].id}; GEL.dia = 0; renderGel(); $('#body').scrollTop = 0; toast(L.length > 1 ? `Apuntat a ${L.length} cascades` : 'Apuntat', 2500);
}, true);
function renderGel() {
  const bu = $('#gelBu'), buV = bu && bu.value, buF = bu && document.activeElement === bu, M = GEL.m, S = gelSectors(), s = st.page.id && S.find(x => x.id === st.page.id), el = $('#p-reptes'); if (st.page.id && s) return renderGelS(s); const f = GEL.f, pr = x => { const q = x.w && (x.w.cs || x.w.P[0]); return q ? q.p : -1; }, qn = x => [gelNotes(x)[0]?.d || '', x.o[0]?.[1] || ''].sort().pop();
  const L = [...S].sort(f === 'g1' ? (a, b) => qn(b).localeCompare(qn(a)) || pr(b) - pr(a) || b.V.length - a.V.length : f === 'g2' ? (a, b) => pr(b) - pr(a) : (a, b) => kmDe({lat: a.la, lon: a.lo}) - kmDe({lat: b.la, lon: b.lo}));
  el.innerHTML = `<button class="back" data-cat="alp">‹ Alpinisme i escalada</button><div class="dhead"><div><h2><span class="cico">${UI.neu}</span>Cascades de gel</h2><p>Pirineu. Com les ha trobat la gent i si estaran formades.</p></div></div>
    ${gelWeb() ? `<p class="hint">Aquesta llista només funciona a l'app d'Android. <a href="https://www.camptocamp.org/outings?act=ice_climbing&bbox=${gelBB()}" target="_blank" rel="noopener">Mira les últimes sortides a Camptocamp ↗</a></p>${gelEnll()}` : S.length ? `<div class="seg wide sgp">${[['g1', 'Gent'], ['g2', 'Pronòstic'], ['g3', 'A prop']].map(([k, t]) => `<button type="button" data-gelf="${k}" class="${k === f ? 'on' : ''}">${t}</button>`).join('')}</div>${GEL.mal ? `<p class="hint">${GEL.mal}</p>` : ''}${gmCard()}${gelEnll()}<div class="grp">${filtre('gelBu', 'Busca una cascada')}${L.map(x => { const u = gelUlt(x) || (x.o[0] && x.o[0][1] >= avDia(-45) ? x.o[0] : null), h = x.h; return `<button type="button" class="rpf gel" data-gel="${x.id}" data-nom="${esc([x.n, ...x.V.map(v => v[2])].join(' ').replace(/joclar/ig, '$& Juclar'))}"><p>${esc(x.n)}</p><small>${[x.V.length === 1 && x.V[0][2] !== x.n && esc(x.V[0][2]), x.alt && fmtN(x.alt) + ' m', x.V.length > 1 ? `${x.V.length} vies` : '', 'grau ' + (x.g[0] === x.g[1] ? x.g[0] : x.g[0] + ' – ' + x.g[1])].filter(Boolean).join(' · ')}</small>${u ? `<small>${gelSort(u)}${u[3] === 1 && !u[0] ? ' · t\'ho han dit' : ''}</small>` : ''}${h.y && !gelUlt(x) ? `<small>Per aquestes dates, gent ${h.y} de 12 hiverns</small>` : ''}${x.w && x.w.P[0] ? `<small class="gtm">Formada? ${gelXip('avui', x.w.P[0])}${x.w.cs ? ' · ' + gelXip(gelSet(x.w.cs.d) + ' ' + +x.w.cs.d.slice(8), x.w.cs) : ''}</small>` : ''}</button>`; }).join('')}</div><p class="hint">Refia't primer d'algú que hi hagi anat fa pocs dies. Vies i sortides de Camptocamp (CC BY-SA). Temps del Meteocat i Open-Meteo.</p>`
    : `<p class="hint">${GEL.on ? 'Carregant…' : GEL.mal || (navigator.onLine ? 'Carregant…' : 'Sense connexió: el primer cop cal internet.')}</p>`}`;
  if (GEL.mis && !GEL.mis.p && GEL.mis.t && S.length) setTimeout(gmLlegeix, 0);
  if (buV) { const q = $('#gelBu'); if (q) { q.value = buV; filtraLl(q); if (buF) q.focus({preventScroll: true}); } }
}
// un xip per font, com als refugis i als butlletins. Els grups privats (Telegram, WhatsApp, Facebook) els afegeix cadascú i es queden al mòbil
const gelMeus = () => ls.get('gelEnl', []);
const gelUrl = u => { u = u.trim(); if (/^@\w{4,}$/.test(u)) u = 'https://t.me/' + u.slice(1); if (u && !/^https?:\/\//i.test(u)) u = 'https://' + u; return okUrl(u) && /^https?:\/\/[^\s/]+\.[^\s/]+/i.test(u) ? u : ''; };
function gelEnll(s) {
  const T = (t, n) => `<a href="tel:${t.replace(/ /g, '')}">${UI.tel}${n}</a>`, km = (a, b) => hav(s.la, s.lo, a, b) / 1000, G = !s || km(42.7, 0) < 45, A = !s || km(42.65, 1.6) < 45, N = gelMeus(), L = [];
  const bb = s ? [mercX(s.lo - .03), mercY(s.la - .022), mercX(s.lo + .03), mercY(s.la + .022)].map(Math.round) : gelBB();
  L.push(enll(`https://www.camptocamp.org/outings?act=ice_climbing&bbox=${bb}`, s ? 'Sortides aquí' : 'Camptocamp'), ...(s ? [] : [enll('https://forum.camptocamp.org/c/alpinisme-et-cascade/conditions-alpinisme-et-cascade-de-glace/33', 'Fòrum C2C')]), enll('https://www.facebook.com/search/groups/?q=' + encodeURIComponent('glace dry pyrénéens'), 'Grups de Facebook'));
  if (G) L.push(enll('https://www.guides-luz.com/activites-hiver/cascade-de-glace', 'Guies de Luz'), T('+33 5 62 92 48 24', 'CRS Gavarnie'), T('+33 5 62 92 71 82', 'PGHM Gavarnie')); if (A) L.push(enll('https://www.guides-ariege.com/', `Guies de l'Arieja`));
  const cap = s ? `<div id="gEn"><h4 class="qh">On es publica l'estat</h4>` : `<details id="gEn" class="gde"${GEL.enl || ls.get('gelEnO', 0) ? ' open' : ''}><summary><b>On es publica l'estat</b><span>${N.length ? esc(N.map(x => x.n).join(', ')) : 'Webs, grups i telèfons'}</span>${UI.avall}</summary>`;
  return `${cap}<div class="lnk dos gen">${N.map((x, i) => GEL.enl ? `<button type="button" class="gem" data-genx="${i}" aria-label="Esborra ${esc(x.n)}">${esc(x.n)} ✕</button>` : enll(x.u, esc(x.n))).join('')}${L.join('')}</div>
    ${GEL.enl ? `<div class="gnw gef2"><input id="geN" maxlength="40" placeholder="Nom del grup" autocomplete="off"><input id="geU" type="url" inputmode="url" maxlength="300" placeholder="Enllaç (Telegram, WhatsApp, web…)" autocomplete="off" autocapitalize="off"><div class="gnb"><button type="button" class="btn" data-gens="no">Tanca</button><button type="button" class="btn primary" data-gens="si">Desa</button></div></div>` : `<button type="button" class="gea" data-genl>${UI.mes}${N.length ? 'Afegeix o treu un grup' : 'Afegeix un grup teu'}</button>`}${G ? `<p class="hint">A Gavarnie, l'oficina de turisme recomana trucar al CRS o al PGHM per saber com està el gel.</p>` : ''}${s ? '</div>' : '</details>'}`;
}
function gelDiu(s) {
  const N = gelNotes(s), u = gelUlt(s), h = s.h, O = s.o.filter((o, i) => i < 3 || o[1] > avDia(-30)).slice(0, 6);
  return `<div id="gDi"><h4 class="qh">Què en diu la gent</h4><div class="grp">${N.map(n => `<div class="gfi"><span class="ft"><b>${gelSort([0, n.d, n.r])}</b><small>${n.t ? esc(n.t) : 'T\'ho han dit'}</small></span><button type="button" class="gnx" data-gnx="${n.k}|${n.i}" aria-label="Esborra-ho">✕</button></div>`).join('')}${O.map(o => `<a class="gfi" href="https://www.camptocamp.org/outings/${o[0]}" target="_blank" rel="noopener"><span class="ft"><b>${gelSort(o)}</b><small>${esc(o[5])}</small></span><span class="fv">↗</span></a>`).join('')}
    ${GEL.nou ? `<div class="gnw"><input id="gnT" maxlength="80" placeholder="Qui o què (opcional)" autocomplete="off"><div class="gnb">${[['good', 'Bé'], ['average', 'Regular'], ['poor', 'Malament'], ['no', 'Sense formar']].map(([k, t]) => `<button type="button" class="btn" data-gnr="${k}">${t}</button>`).join('')}</div></div>` : fila('data-gnou', UI.mes, 'Apunta el que t\'han dit')}</div>
    ${h.n ? `<div class="sec"><h3>Altres hiverns</h3><p><b>${h.y} dels últims 12</b> hi va anar algú per aquestes dates (10 dies amunt o avall).</p>${h.e ? `<p>De ${h.e} sortides amb estat: <span class="gx v">${h.v} bé</span>, <span class="gx t">${h.t} regular</span>${h.r ? `, <span class="gx r">${h.r} malament</span>` : ''}.</p>` : ''}<p class="hint">Només les que es publiquen a Camptocamp.</p></div>` : ''}</div>`;
}
function renderGelS(s) {
  const w = s.w, el = $('#p-reptes'); let g = '';
  if (w) { const L = w.L, mx = Math.max(4, ...L.map(v => Math.abs(v || 0))), q = 320 / L.length, im = Math.max(20, ...w.I), des = new Date(); des.setDate(des.getDate() - L.length + 1);
    const cal = L.map((v, i) => [v, L.length - 1 - i]).filter(x => x[0] > .5 && x[1] < 14), N = w.N.slice(0, 3), mN = N.length ? N.reduce((a, b) => a + b, 0) / N.length : null;
    g = `<div class="sec"><h3>Temperatura mitjana de cada dia</h3><svg class="gsv" viewBox="0 0 320 104"><line x1="0" x2="320" y1="52" y2="52" stroke="var(--line)"/>${L.map((v, i) => v == null ? '' : `<rect x="${(i * q + .6).toFixed(1)}" width="${(q - 1.2).toFixed(1)}" y="${v > 0 ? (52 - v / mx * 48).toFixed(1) : 52}" height="${(Math.abs(v) / mx * 48).toFixed(1)}" rx="1.5" fill="${v > 0 ? '#e0653a' : '#3f9bff'}"/>`).join('')}</svg><div class="nvx"><span>${gelDia(hora0(des).slice(0, 10))}</span><span><span class="gca">calor</span> · <span class="gfr">fred</span></span><span>avui</span></div><p>${cal.length ? `<b>Per sobre de zero ${cal.length} dels últims 14 dies</b>, amb un màxim de ${fmtN(Math.max(...cal.map(x => x[0])), 1)}° de mitjana.` : '<b>Cap dia per sobre de zero</b> en els últims 14.'}${mN != null ? ` Els pròxims dies, uns ${fmtN(Math.round(mN))}°.` : ''}</p></div>
      <div class="sec"><h3>Fred acumulat</h3><svg class="gsv" viewBox="0 0 320 64"><path d="M${w.I.map((v, i) => `${(i * q + q / 2).toFixed(1)} ${(61 - v / im * 56).toFixed(1)}`).join('L')}L320 64L0 64Z" fill="rgba(63,155,255,.22)"/><path d="M${w.I.map((v, i) => `${(i * q + q / 2).toFixed(1)} ${(61 - v / im * 56).toFixed(1)}`).join('L')}" fill="none" stroke="#3f9bff" stroke-width="2.500"/></svg><p class="hint">Puja amb el fred i baixa amb la calor.</p></div>`; }
  el.innerHTML = `<button class="back" data-gelt>‹ Cascades de gel</button><div class="dhead"><div><h2>${esc(s.n)}</h2><p>${[s.alt && fmtN(s.alt) + ' m', 'grau ' + (s.g[0] === s.g[1] ? s.g[0] : s.g[0] + ' – ' + s.g[1])].filter(Boolean).join(' · ')}</p></div></div>${gelDiu(s)}${gelPron(s)}${gelSolHtml(s)}${gelEnll(s)}${g}
    <h4 class="qh">Vies</h4><div class="grp">${s.V.map(x => `<a class="gfi" href="https://www.camptocamp.org/routes/${x[0]}" target="_blank" rel="noopener"><span class="ft"><b>${esc(x[2])}</b><small>${['grau ' + x[3], x[8] && fmtN(x[8]) + ' m de via', x[7] && oriTxt(x[7])].filter(Boolean).join(' · ')}<span data-gsv="${gsK(x)}">${gsVia(s, gsK(x)) ? ' · ' + gsVia(s, gsK(x)) : ''}</span></small></span><span class="fv">↗</span></a>`).join('')}</div><button type="button" class="btn block" data-gelm>${UI.mapa}Mostra-ho al mapa</button>`;
}
const gelFila = () => `<div class="grp gef"><button type="button" class="rpf" data-gelt><p>Cascades de gel del Pirineu<span><i>›</i></span></p><small>Què en diu la gent i si estaran formades</small></button></div>`;
$('#p-reptes').addEventListener('toggle', e => { if (e.target.id === 'gEn') ls.set('gelEnO', e.target.open ? 1 : 0); }, true);
$('#p-reptes').addEventListener('click', e => {
  const q = s => e.target.closest(s), g = q('[data-gel]'), f = q('[data-gelf]'), gd = q('[data-gd]'), gn = q('[data-gnou],[data-gnr],[data-gnx]'), ge = q('[data-genl],[data-gens],[data-genx]'); if (ge) {
    tic(); const D = ge.dataset, N = gelMeus(), torna = () => { const s = st.page.id && gelSectors().find(x => x.id === st.page.id); $('#gEn').outerHTML = gelEnll(s || undefined); };
    if (D.genx) { const [x] = N.splice(+D.genx, 1); ls.set('gelEnl', N); torna(); return toastB(`«${x.n}» esborrat`, 'Desfés', () => { const M = gelMeus(); M.splice(+D.genx, 0, x); ls.set('gelEnl', M); if ($('#gEn')) torna(); }, 5000); }
    if (D.gens === 'si') { const u = gelUrl($('#geU').value), n = $('#geN').value.trim(); if (!u) { $('#geU').focus(); return toast(`Enganxa-hi l'enllaç del grup`, 3000); } N.push({n: n || u.split('/')[2].replace(/^www\./, ''), u}); ls.set('gelEnl', N); GEL.enl = false; $('#toast').hidden = true; } else GEL.enl = D.genl != null && D.gens == null;
    torna(); if (GEL.enl) $('#geN').focus({preventScroll: true}); return; } if (gn) { tic(); const s = gelSectors().find(x => x.id === st.page.id), N = ls.get('gelNotes', {}), D = gn.dataset; if (!s) return; if (D.gnr) { (N[s.id] = N[s.id] || []).unshift({d: today(), r: D.gnr, t: $('#gnT').value.trim()}); ls.set('gelNotes', N); GEL.nou = false; } else if (D.gnx) { const [k, i] = D.gnx.split('|'); N[k].splice(+i, 1); ls.set('gelNotes', N); } else GEL.nou = true; const s2 = gelSectors().find(x => x.id === s.id) || s; $('#gDi').outerHTML = gelDiu(s2); if ($('#gPr')) $('#gPr').outerHTML = gelPron(s2); return; } if (gd) { tic(); GEL.dia = +gd.dataset.gd; const s = gelSectors().find(x => x.id === st.page.id); if (s) $('#gPr').outerHTML = gelPron(s); return; } if (!(g || f || q('[data-gelt],[data-gelmes],[data-gelm]'))) return; e.stopImmediatePropagation(); tic(); const dalt = () => { $('#body').scrollTop = 0; };
  if (q('[data-gelm]')) { const s = gelSectors().find(x => x.id === st.page.id); if (!s) return; if (!ample()) setSheet('peek'); const P = s.sol ? gsP(s).map(([k, x]) => s.sol[k] && [s.sol[k].la, s.sol[k].lo, x[2], s.V.filter(y => gsK(y) === k).length]).filter(Boolean) : []; if (!P.length) P.push([s.la, s.lo, s.n, 1]); if (P.length > 1) map.fitBounds(L.latLngBounds(P.map(p => [p[0], p[1]])).pad(.6), {maxZoom: 15}); else map.setView([P[0][0], P[0][1]], 15);
    for (const p of P) L.circleMarker([p[0], p[1]], {radius: 11, color: '#0b0f13', weight: 3, fillColor: '#5cc8e8', fillOpacity: 1}).addTo(map).bindTooltip(esc(P.length > 1 ? p[2] + (p[3] > 1 ? ` +${p[3] - 1}` : '') : s.n), {permanent: P.length < 4, direction: 'top'}).on('click', ev => ev.target.remove()); return; }
  if (q('[data-gelmes]')) { GEL.max = (GEL.max || 30) + 60; return renderGel(); } if (f) { GEL.f = f.dataset.gelf; ls.set('gelF', GEL.f); GEL.max = 0; return renderGel(); }
  GEL.dia = 0; GEL.nou = GEL.enl = false; GEL.mis = null; st.page = {k: 'gel', id: g ? +g.dataset.gel : null}; renderGel(); dalt(); gelBaixa();
}, true);
/* ---------- vies d'alpinisme del Pirineu ----------
   Parets nord, corredors i goulottes. Les vies i les sortides són de Camptocamp (CC BY-SA), en directe des del mòbil; la previsió, d'Open-Meteo, a l'alçada de la paret.
   No hi ha cap pronòstic de «com estarà»: s'ha provat amb 2.788 sortides i el temps, l'època i la gent junts només encerten 0,63 sobre 1 (l'atzar és 0,5; amb el gel de cascada s'arriba a 0,82).
   Per això es donen els fets per separat: què ha trobat la gent, quan s'hi va, quanta neu hi ha, allaus, i si regela, neva o fa vent. */
const VA = {m: null, on: false, mal: '', f: ls.get('vaF', 'v0'), g: ls.get('vaG', ''), W: {}, D: {}, T: new Map(), X: ls.get('vaX', {})}, VAACT = '?act=snow_ice_mixed&bbox=', VAG = ['PD', 'AD', 'D', 'TD', 'ED'];
// d'entrada, quatre clàssiques: nord del Perdut, Jean Arlaud, Gran Diagonal i Gaube. Es treuen i se n'hi posen amb l'estrella
const vaMeves = () => ls.get('vaM', [54023, 118753, 54022, 55020]), vaTria = id => { const M = vaMeves(), i = M.indexOf(id); if (i < 0) M.push(id); else M.splice(i, 1); ls.set('vaM', M); ls.set('vaX', Object.fromEntries(Object.entries(VA.X).filter(([k]) => M.includes(+k)))); return i < 0; };
const vaRuta = d => { const x = deC2c(d, 'alp'); return x && {id: d.document_id, c: x.cim, n: x.nom, g: x.grau || '', la: +x.la.toFixed(4), lo: +x.lo.toFixed(4), alt: x.alt || 0, o: x.ori, ll: x.llarg || 0, tx: x.tx.slice(0, 3), s: vaNet(x.sum).slice(0, 260)}; }, vaNet = s => (s || '').replace(/\[\[[^|\]]*\|?([^\]]*)\]\]|\[\/?[a-z*][^\]]*\]|[*_#]/gi, '$1').replace(/\s+/g, ' ').trim();
const vaNom = v => v.c ? `${v.c} · ${v.n}` : v.n, vaPar = v => v.alt ? Math.max(1200, v.alt - Math.min(500, (v.ll || 300) / 2)) : 2700, vaSub = v => [v.g && 'grau ' + v.g, v.alt && fmtN(v.alt) + ' m', v.ll && fmtN(v.ll) + ' m de via', v.o && oriTxt(v.o)].filter(Boolean).join(' · ');
async function vaBaixa() {
  if (VA.on) return; if (!VA.m) VA.m = await DB.get('alpi').catch(() => null) || {t: 0, ts: 0, th: 0, R: [], S: [], H: []}; const M = VA.m, ara = Date.now(), vR = ara - M.t > 30 * 864e5 || M.v !== 2, vS = ara - M.ts > 6 * 36e5, vH = ara - M.th > 30 * 864e5, pinta = () => { VA.L = null; if (st.page.k !== 'alpi') return; if (!st.page.id) vaRender(); else if (!$('#vaP') && vaDe(st.page.id)) vaObre(st.page.id); }; if (!navigator.onLine || gelWeb()) return; vaTemps(vaMeves()); if (!(vR || vS || vH)) return;
  VA.on = true; VA.mal = ''; const api = 'https://api.camptocamp.org/', b = VAACT + gelBB();
  try {
    if (vR) { const R = []; for (let o = 0; o < 2000; o += 100) { const j = await viuGet(`${api}routes${b}&limit=100&offset=${o}`); for (const d of j.documents) { const v = vaRuta(d); if (v && VAG.includes(v.g.replace(/[+-].*/, ''))) R.push(v); } if (o + 100 >= j.total) break; } if (R.length) { M.R = R; M.t = ara; M.v = 2; } pinta(); vaTemps(vaMeves()); }
    if (vS) { const j = await viuGet(`${api}outings${b}&limit=100`); M.S = j.documents.map(gelSor).filter(Boolean); M.ts = ara; pinta(); }
  } catch (e) { VA.mal = 'Camptocamp no respon ara.'; }
  // les sortides d'altres anys, per saber quan s'hi va. Un cop al mes
  try { if (vH && M.R.length) { const H = []; for (let o = 0; o < 3500; o += 100) { const j = await viuGet(`${api}outings${b}&limit=100&offset=${o}`); H.push(...j.documents.map(gelSor).filter(Boolean)); if (o + 100 >= j.total) break; } if (H.length) { M.H = H; M.th = ara; } } } catch (e) {}
  VA.on = false; DB.set('alpi', M).catch(() => {}); pinta();
}
// de quina via és cada sortida: a prop i amb les mateixes paraules al nom
const vaMots = s => new Set(sAcc(s).split(/[^a-z0-9]+/).filter(w => w.length > 2 && !/^(pic|pico|pique|mont|monte|the|par|per|del|des|les|los|depuis|via|voie|ruta|refuge|cara|face|nord|norte|couloir|corredor|canal|classique|clasica|classica)$/.test(w)));
function vaLlista() {
  const M = VA.m; if (!M || !M.R.length) return []; if (VA.L) return VA.L; const G = new Map(), k = (a, b) => `${Math.floor(a / .02)},${Math.floor(b / .027)}`; for (const v of M.R) { v.O = []; v.mt = v.mt || [...vaMots(v.c + ' ' + v.n)]; v.mc = v.mc || sAcc(v.n); const q = k(v.la, v.lo); if (!G.has(q)) G.set(q, []); G.get(q).push(v); }
  const vist = new Set(); for (const o of [...M.S, ...M.H]) { if (vist.has(o[0])) continue; vist.add(o[0]); const T = vaMots(o[5]), s = sAcc(o[5]); let b = null, m = 1.5; const a = Math.floor(o[3] / .02), c = Math.floor(o[4] / .027);
    for (let i = -1; i < 2; i++) for (let j = -1; j < 2; j++) for (const v of G.get(`${a + i},${c + j}`) || []) { let p = v.mc.length > 4 && s.includes(v.mc) ? 3 : 0; for (const w of v.mt) if (T.has(w)) p++; p = p * (p >= 3 ? 1 : p / Math.max(1, Math.min(v.mt.length, 3))) - hav(v.la, v.lo, o[3], o[4]) / 3000; if (p > m) { m = p; b = v; } } if (b) b.O.push(o); }
  for (const v of M.R) v.O.sort((a, b) => b[1].localeCompare(a[1])); return VA.L = M.R;
}
// quan s'hi va: els mesos seguits que tenen tres quartes parts de les sortides
function vaEpoca(O) {
  const m = Array(12).fill(0), b = Array(12).fill(0); for (const o of O) { const k = +o[1].slice(5, 7) - 1; m[k]++; if (o[2] === 'excellent' || o[2] === 'good') b[k]++; } const n = O.length; if (n < 5) return {n, m, b}; let s = null;
  for (let l = 1; l <= 12 && !s; l++) { let mx = 0; for (let a = 0; a < 12; a++) { let q = 0; for (let i = 0; i < l; i++) q += m[(a + i) % 12]; if (q >= n * .75 && q > mx) { mx = q; s = [a, l]; } } }
  const c = new Date().getMonth(), d = (c - s[0] + 12) % 12; return {n, m, b, a: s[0], l: s[1], z: (s[0] + s[1] - 1) % 12, e: d < s[1] ? 2 : d === s[1] || d === 11 ? 1 : 0};
}
const vaMes = (i, m = 'short') => new Date(2026, i, 15).toLocaleDateString(LLENGUA === 'ca' ? 'ca' : 'en-GB', {month: m}).replace('.', ''), vaMaj = s => s.replace(/^./, c => c.toUpperCase());
const vaEpT = e => e.l >= 11 ? `Tot l'any` : e.l === 1 ? vaMaj(vaMes(e.a, 'long')) : `${vaMaj(vaMes(e.a))} – ${vaMes(e.z)}`, vaEpA = e => [`Ara no és l'època`, 'Just abans o després', `Ara és l'època`][e.e];
/* El temps a la paret, dia a dia. De nit: si regela (per sota de -4°, o de -1° amb cel clar). De dia: si passa de 2° o de 5° (cau gel i pedra), neu dels tres dies d'abans,
   vent de mitjana i què cau. Mana el pitjor. */
async function vaTemps(I) {
  const L = I.map(id => VA.X[id] || (VA.m && VA.m.R || []).find(v => v.id === id)).filter(v => v && !(VA.W[v.id] && Date.now() - VA.W[v.id].t < 3 * 36e5)).slice(0, 20); if (!L.length || !navigator.onLine || VA.wx) return; VA.wx = true;
  try {
    const q = await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${L.map(v => v.la)}&longitude=${L.map(v => v.lo)}&elevation=${L.map(v => Math.round(vaPar(v)))}&hourly=temperature_2m,snowfall,precipitation,wind_speed_10m,cloud_cover&past_days=4&forecast_days=8&timezone=auto`); if (!q.ok) throw new Error(q.status); const j = await q.json();
    (Array.isArray(j) ? j : [j]).forEach((x, i) => { VA.W[L[i].id] = {t: Date.now(), P: vaDies(x.hourly)}; }); DB.set('alpiW', VA.W).catch(() => {});
  } catch (e) { if (!VA.wd) { VA.wd = 1; VA.W = {...(await DB.get('alpiW').catch(() => null) || {}), ...VA.W}; } } VA.wx = false; if (st.page.k === 'alpi') { if (!st.page.id) vaRender(); else { const v = vaDe(st.page.id); if (v) vaParts(v); } }
}
function vaDies(h) {
  const n = h.time.length / 24, V = (k, a, b) => h[k].slice(Math.max(0, a), b).filter(x => x != null), S = l => l.reduce((a, b) => a + b, 0), P = [];
  for (let d = 4; d < n; d++) {
    const o = d * 24, nit = V('temperature_2m', o - 3, o + 8), dia = V('temperature_2m', o + 8, o + 17); if (nit.length < 6 || dia.length < 5) break; const tn = Math.min(...nit), tx = Math.max(...dia), nu = S(V('cloud_cover', o - 3, o + 7)) / 10, nv = S(V('snowfall', o - 64, o + 8)), ve = Math.max(...V('wind_speed_10m', o + 6, o + 17)), mm = S(V('precipitation', o + 5, o + 17)), F = [];
    const rg = tn <= -4 || tn <= -1 && nu < 40 ? 2 : tn <= 0 ? 1 : 0; F.push([rg, [`No regela: mínima de ${Math.round(tn)}°`, `Regela just: mínima de ${Math.round(tn)}°`, `Regela bé: mínima de ${Math.round(tn)}°`][rg]]); if (tx > 2) F.push([tx > 5 ? 0 : 1, `De dia, ${Math.round(tx)}°: la neu s'estova i pot caure gel i pedra`]);
    if (nv >= 3) F.push([nv >= 25 ? 0 : nv >= 8 ? 1 : 2, `Neu nova els 3 dies d'abans: uns ${nv < 10 ? Math.round(nv) : Math.round(nv / 5) * 5} cm`]); F.push([ve >= 45 ? 0 : ve >= 28 ? 1 : 2, `Vent de fins a ${Math.round(ve / 5) * 5} km/h`]); if (mm >= .5) F.push([mm >= 4 ? 0 : 1, `Durant el dia, ${tx < 1 ? 'neva' : 'plou o neva'}: ${fmtN(mm, 1)} mm`]);
    P.push({d: h.time[o].slice(0, 10), n: Math.min(...F.map(f => f[0])), F});
  } return P;
}
const vaDe = id => vaLlista().find(v => v.id === id) || VA.X[id] || null, VAN = [['Mal temps per anar-hi', 'r'], ['Just', 't'], ['Bon temps per anar-hi', 'v']];
// les sortides d'aquesta via (les diu Camptocamp quan l'obres; mentrestant, les que s'hi assemblen)
const vaS = v => VA.D[v.id] && VA.D[v.id].O || v.O || [], vaNotes = v => gelNotes({V: [[v.id]]});
const vaUlt = v => { const n = vaNotes(v)[0], o = vaS(v)[0]; return n && (!o || n.d >= o[1]) ? [0, n.d, n.r] : o || null; };
const vaCer = v => esc(`${vaNom(v)} ${sAcc(vaNom(v)).replace(/perdu\b|perdido/g, 'perdut $&').replace(/face|cara/g, 'cara').replace(/\bn\b|norte?/g, 'nord').replace(/couloir|corredor/g, 'corredor canal')}`);
function vaFila(v, meva) {
  const u = vaUlt(v), e = vaEpoca(vaS(v)), w = VA.W[v.id], rec = u && gelDies(u[1], today()) < 30, P = w && w.P.filter(x => x.d >= today()).slice(0, 7);
  return `<div class="vaf" data-nom="${vaCer(v)}"><button type="button" class="rpf gel" data-va="${v.id}"><p>${esc(vaNom(v))}</p><small>${vaSub(v)}</small>${u ? `<small>${rec ? gelSort(u) : `Última: ${gelDia(u[1])}${GCOND[u[2]] ? ', ' + GCOND[u[2]][0] : ''}`}</small>` : ''}${e.a != null ? `<small>${vaEpT(e)} · <span class="gx ${['', 't', 'v'][e.e]}">${vaEpA(e).toLowerCase()}</span>${meva ? '' : ` · ${e.n} sortides`}</small>` : ''}${meva && P && P.length ? `<span class="vad" aria-label="El temps dels pròxims dies">${P.map(x => `<i class="${'rtv'[x.n]}">${gelSet(x.d)}</i>`).join('')}</span>` : ''}</button><button type="button" class="vae${meva ? ' on' : ''}" data-vae="${v.id}" aria-label="${meva ? 'Treu-la de les teves' : 'Posa-la a les teves'}">${UI.estrella}</button></div>`;
}
const VATOP = `<button class="back" data-cat="alp">‹ Alpinisme i escalada</button><div class="dhead"><div><h2>Vies d'alpinisme</h2><p>Pirineu. Com les ha trobat la gent, quan s'hi va i si ara és el moment.</p></div></div>`;
// idees d'altres llocs: les del mapa, que són de tot el món
const vaMapa = fila('data-vamapa', UI.mapa, 'Idees al mapa', `Als Alps o on vulguis, amb el mateix detall`);
// vies semblants: del mateix grau, amunt o avall, a prop i de les que més es fan
function vaSemb(v) {
  const g = rang('alp', v.g), S = new Set([v.id, ...vaMeves()]); return vaLlista().filter(x => !S.has(x.id) && x.O.length > 2 && Math.abs(rang('alp', x.g) - g) < 2).map(x => [x, Math.log(1 + x.O.length) * Math.exp(-hav(v.la, v.lo, x.la, x.lo) / 45000) * (rang('alp', x.g) === g ? 1.3 : 1) * (v.o && x.o & v.o ? 1.2 : 1)]).filter(x => x[1] > .25).sort((a, b) => b[1] - a[1]).slice(0, 4).map(x => x[0]);
}
const vaMot = q => nzs(q).split(/[^a-z0-9]+/).filter(w => w && !/^(de|del|dels|la|el|les|els|d|l|al)$/.test(w));
function vaTotes(A, ME) {
  const w = vaMot(VA.q || ''), f = VA.f, gr = v => v.g.replace(/[+-].*/, ''), S = new Set(ME), d = v => { const u = vaUlt(v); return u ? u[1] : ''; }, c = new Date().getMonth(), ep = v => { if (v._ep == null || v._en !== v.O.length) { v._en = v.O.length; const e = vaEpoca(v.O); v._ep = e.a == null ? 0 : (e.m[c] + .5 * (e.m[(c + 1) % 12] + e.m[(c + 11) % 12])) * (e.e ? 1 : .2); } return v._ep; };
  const R = A.filter(v => w.length ? w.every(x => (v._c = v._c || nzs(vaCer(v))).includes(x)) : !S.has(v.id) && (!VA.g || (VA.g === 'TD' ? /^(TD|ED)$/.test(gr(v)) : gr(v) === VA.g))).sort(w.length || f === 'v0' ? (a, b) => b.O.length - a.O.length || b.O.length - a.O.length : f === 'v1' ? (a, b) => d(b).localeCompare(d(a)) : f === 'v2' ? (a, b) => ep(b) - ep(a) || b.O.length - a.O.length : (a, b) => kmDe({lat: a.la, lon: a.lo}) - kmDe({lat: b.la, lon: b.lo})), n = VA.max || 25;
  return `<div id="vaR">${R.length ? `<div class="grp">${R.slice(0, n).map(v => vaFila(v, S.has(v.id))).join('')}</div>` : `<p class="hint">${w.length ? 'Cap via amb aquest nom.' : `Cap via d'aquest grau.`}</p>`}${R.length > n ? `<button type="button" class="btn block" data-vames>Mostra'n més</button>` : ''}</div>`;
}
function vaRender() {
  const id = st.page.id, v = id && vaDe(id); if (v) return vaVia(v); const el = $('#p-reptes'), A = vaLlista(), bu = $('#vaBu'), fo = bu && document.activeElement === bu;
  if (gelWeb()) { el.innerHTML = VATOP + `<p class="hint">Aquesta llista només funciona a l'app d'Android. <a href="https://www.camptocamp.org/outings${VAACT + gelBB()}" target="_blank" rel="noopener">Mira les últimes sortides a Camptocamp ↗</a></p>`; return; }
  if (!A.length || id) { el.innerHTML = VATOP + `<p class="hint">${VA.on || id && !A.length && navigator.onLine ? 'Carregant…' : VA.mal || (id ? 'Aquesta via no és a la llista.' : navigator.onLine ? 'Carregant…' : 'Sense connexió: el primer cop cal internet.')}</p>`; return; }
  const ME = vaMeves(), M = ME.map(vaDe).filter(Boolean);
  el.innerHTML = VATOP + `${VA.mal ? `<p class="hint">${VA.mal}</p>` : ''}<input type="search" class="cff vab" id="vaBu" placeholder="Busca una via o un cim" autocomplete="off" enterkeyhint="search" value="${esc(VA.q || '')}"><div id="vaM"${VA.q ? ' hidden' : ''}>${M.length ? `<h4 class="qh">Les teves</h4><div class="grp">${M.map(v => vaFila(v, 1)).join('')}</div>` : ''}<h4 class="qh">Descobreix-ne</h4><div class="seg wide sgp">${[['v0', 'Clàssiques'], ['v2', 'Ara'], ['v1', 'Recents'], ['v3', 'A prop']].map(([k, t]) => `<button type="button" data-vaf="${k}" class="${k === VA.f ? 'on' : ''}">${t}</button>`).join('')}</div><div class="vag">${[['', 'Tots'], ['PD', 'PD'], ['AD', 'AD'], ['D', 'D'], ['TD', 'TD i més']].map(([k, t]) => `<button type="button" class="chip${k === VA.g ? ' on' : ''}" data-vag="${k}">${t}</button>`).join('')}</div></div>${vaTotes(A, ME)}<div class="grp">${vaMapa}</div><p class="hint">Vies de PD en amunt. Vies i sortides de Camptocamp (CC BY-SA). Temps d'Open-Meteo.</p>`;
  if (fo) { const i = $('#vaBu'); i.focus({preventScroll: true}); i.setSelectionRange(i.value.length, i.value.length); }
}
function vaObre(id) { Object.assign(VA, {dia: 0, nou: false, mg: false, ob: null}); st.page = {k: 'alpi', id}; vaRender(); body.scrollTop = id ? 0 : VA.y || 0; vaBaixa(); const n = id && vaDe(id); if (n) { vaDetall(n); vaTerra(n); vaTemps([n.id]); } }
// des d'una idea del mapa
function vaIdea(x) { const id = +x.id.slice(1); if (!vaLlista().some(v => v.id === id)) VA.X[id] = {id, c: x.cim, n: x.nom, g: x.grau || '', la: +x.la.toFixed(4), lo: +x.lo.toFixed(4), alt: x.alt || 0, o: x.ori || 0, ll: x.llarg || 0, tx: x.tx.slice(0, 3), s: vaNet(x.sum).slice(0, 260), O: []}; tancaIdea(); VA.y = 0; if (tab !== 'reptes') setTab('reptes'); if (!ample()) setSheet('ple'); vaObre(id); }
/* una via: el que decideix, en quatre peces, com a les rutes */
async function vaDetall(v) {
  const D = VA.D[v.id]; if (D && Date.now() - D.t < 36e5 || !navigator.onLine || gelWeb()) return; const x = VA.D[v.id] = {t: Date.now(), O: D && D.O, X: D && D.X || []}, api = 'https://api.camptocamp.org/outings', aqui = () => st.page.k === 'alpi' && st.page.id === v.id && vaParts(v);
  try { const j = await viuGet(`${api}?r=${v.id}&limit=100`); x.O = j.documents.map(gelSor).filter(Boolean).sort((a, b) => b[1].localeCompare(a[1])); aqui(); } catch (e) { x.t = 0; }
  // què en van escriure els tres últims
  for (const o of (x.O || []).slice(0, 3)) { if (x.X.some(q => q.id === o[0])) continue; try { const d = await viuGet(`${api}/${o[0]}`), l = d.locales.find(q => q.conditions) || d.locales[0] || {}, tx = String(l.conditions || '').replace(/\[\/?[a-z*][^\]]*\]|[*_#|]+/gi, ' ').replace(/\s+/g, ' ').trim(); x.X.push({id: o[0], a: d.author && d.author.name || '', tx}); aqui(); } catch (e) { break; } }
}
async function vaTerra(v) {
  const k = v.id, a = VA.T.get(k); if (a && Date.now() - a.t < 36e5) return; const x = {t: Date.now()}; VA.T.set(k, x); const pts = [[v.la, v.lo, vaPar(v)]], aqui = () => st.page.k === 'alpi' && st.page.id === k && vaParts(v);
  ask2('gruix', {pts}).then(g => { if (g && g.g && g.g[0] >= 0) { x.g = g.g[0]; aqui(); } }).catch(() => {}); if (esHivern() || AV.data) loadAllaus().then(() => { const z = suggestRegion(v.la, v.lo), r = z && (z.inside || z.km < 5) ? z.x.r.id : null; x.av = r && avB(r) || null; x.ar = r; aqui(); }).catch(() => {});
}
function vaPeces(v) {
  const G = '#1aa35a', T = '#e08a00', R = '#e0453a', gris = '#6b7682', C = {v: G, t: T, r: R}, u = vaUlt(v), n = u && gelDies(u[1], today()), e = vaEpoca(vaS(v)), x = VA.T.get(v.id) || {}, c = u && GCOND[u[2]], b = x.av;
  const P = [['gent', 'Últim que hi va anar', !u ? 'Sense dades' : n < 1 ? 'Avui' : n < 2 ? 'Ahir' : n < 45 ? LLENGUA === 'ca' ? `Fa ${n} dies` : `${n} days ago` : `${vaMaj(vaMes(+u[1].slice(5, 7) - 1, 'long'))} ${u[1].slice(0, 4)}`, c ? 'La va trobar ' + c[0] : '', c && n < 30 ? C[c[1]] : gris], ['epoca', `Quan s'hi va`, e.a == null ? 'Poques dades' : vaEpT(e), e.a == null ? '' : vaEpA(e), e.a == null ? gris : [gris, T, G][e.e]],
    ['neu', 'Neu a la paret', x.g == null ? '—' : gxA(x.g) ? `${gxA(x.g)} cm` : 'Poca o gens', x.g == null ? '' : `estimada a ${fmtN(Math.round(vaPar(v) / 50) * 50)} m`, '#3f9bff'], ['bpa', AV.date ? `Allaus ${avNom(AV.date)}` : 'Allaus', b && b.max > 0 ? esc(AVN[b.max]) : b ? 'Sense neu' : 'Sense butlletí', b && b.max > 0 ? esc([...new Set(b.probs.map(q => q[0]))].slice(0, 2).join(', ')) : 'No vol dir sense perill', b && b.max > 0 ? AVC[b.max] : gris]];
  return `<div class="tls" id="vaP">${P.map(([k, t, a, s, c]) => `<button type="button" class="tl" data-vap="${k}" style="--c:${c}"><small>${t}</small><b>${a}</b><span>${s || '&nbsp;'}</span></button>`).join('')}</div>`;
}
function vaWx(v) {
  const w = VA.W[v.id], P = w && w.P.filter(x => x.d >= today()); if (!P || !P.length) return `<div class="sec" id="vaW"><h3>Els pròxims dies</h3><p class="hint">${navigator.onLine ? 'Mirant el temps…' : 'Sense connexió'}</p></div>`; const k = Math.min(P.length - 1, VA.dia || 0), q = P[k];
  return `<div class="sec" id="vaW"><h3>Els pròxims dies</h3><div class="gdi vui">${P.map((x, i) => `<button type="button" data-vad="${i}" class="${'rtv'[x.n]}${i === k ? ' on' : ''}" aria-label="${gelDia(x.d)}: ${VAN[x.n][0]}"><small>${x.d === today() ? 'avui' : gelSet(x.d)}</small><b>${+x.d.slice(8)}</b><i></i></button>`).join('')}</div><p class="gni ${VAN[q.n][1]}">${VAN[q.n][0]}</p><ul class="gpq">${[...q.F].sort((a, b) => a[0] - b[0]).map(f => `<li class="${'rtv'[f[0]]}">${f[1]}</li>`).join('')}</ul><p class="hint">Només el temps, a uns ${fmtN(Math.round(vaPar(v) / 50) * 50)} m. No diu com està la via.</p></div>`;
}
function vaGent(v) {
  const N = vaNotes(v), O = vaS(v), X = VA.D[v.id] && VA.D[v.id].X || [], m = avDia(-21), id = new Set(O.map(o => o[0])), Z = [...(VA.m && VA.m.S || [])].filter(o => o[1] >= m && !id.has(o[0]) && hav(v.la, v.lo, o[3], o[4]) < 12000).slice(0, 4), W = o => { const x = X.find(q => q.id === o[0]), l = x && x.tx, ob = VA.ob === o[0]; return `<div class="vao"><a class="gfi" href="https://www.camptocamp.org/outings/${o[0]}" target="_blank" rel="noopener"><span class="ft"><b>${gelSort(o)}</b><small>${esc(o[5])}${x && x.a ? ' · ' + esc(x.a) : ''}</small></span><span class="fv">↗</span></a>${l ? `<p class="${ob ? '' : 'curt'}"${l.length > 170 ? ` data-vao="${o[0]}"` : ''}>${esc(l)}</p>` : ''}</div>`; };
  return `<div id="vaG"><h4 class="qh">Què en diu la gent</h4><div class="grp">${N.map(n => `<div class="gfi"><span class="ft"><b>${gelSort([0, n.d, n.r])}</b><small>${n.t ? esc(n.t) : `T'ho han dit`}</small></span><button type="button" class="gnx" data-vax="${n.i}" aria-label="Esborra-ho">✕</button></div>`).join('')}${O.slice(0, VA.mg ? 12 : 3).map(W).join('')}${!O.length ? `<p class="hint">${VA.D[v.id] && VA.D[v.id].O ? `Ningú n'ha publicat cap sortida a Camptocamp.` : navigator.onLine ? 'Carregant…' : 'Sense connexió'}</p>` : ''}
    ${VA.nou ? `<div class="gnw"><input id="vaT" maxlength="160" placeholder="Qui o què (opcional)" autocomplete="off"><div class="gnb">${[['good', 'Bé'], ['average', 'Regular'], ['poor', 'Malament']].map(([k, t]) => `<button type="button" class="btn" data-var="${k}">${t}</button>`).join('')}</div></div>` : fila('data-vanou', UI.mes, `Apunta el que t'han dit`)}</div>${Z.length ? `<h4 class="qh">A prop, les últimes tres setmanes</h4><div class="grp">${Z.map(o => `<a class="gfi" href="https://www.camptocamp.org/outings/${o[0]}" target="_blank" rel="noopener"><span class="ft"><b>${gelSort(o)}</b><small>${esc(o[5])} · ${fmtN(hav(v.la, v.lo, o[3], o[4]) / 1000)} km</small></span><span class="fv">↗</span></a>`).join('')}</div>` : ''}</div>`;
}
function vaMesos(v) {
  const e = vaEpoca(vaS(v)); if (!e.n) return '<div id="vaE"></div>'; const M = Math.max(...e.m), c = new Date().getMonth();
  return `<div class="sec" id="vaE"><h3>Quan s'hi va</h3><div class="vam">${e.m.map((n, i) => `<div class="${i === c ? 'vamara' : ''}"><em>${n || ''}</em><i style="height:${n ? Math.max(4, n / M * 54) : 2}px"><u style="height:${n ? e.b[i] / n * 100 : 0}%"></u></i><small>${vaMes(i)[0].toUpperCase()}</small></div>`).join('')}</div><p class="hint">${e.n} ${e.n === 1 ? 'sortida publicada' : 'sortides publicades'}. En verd, les que la van trobar bé.</p></div>`;
}
function vaParts(v) { for (const [s, f] of [['#vaP', vaPeces], ['#vaW', vaWx], ['#vaG', vaGent], ['#vaE', vaMesos]]) { if (s === '#vaG' && VA.nou && $('#vaT')) continue; const e = $(s), h = f(v); if (e && e._h !== h) { e.outerHTML = h; $(s)._h = h; } } }
function vaVia(v) {
  const me = vaMeves().includes(v.id), bb = [mercX(v.lo - .03), mercY(v.la - .022), mercX(v.lo + .03), mercY(v.la + .022)].map(Math.round);
  $('#p-reptes').innerHTML = `<button class="back" data-val>‹ Vies d'alpinisme</button><div class="dhead vah"><div><h2>${esc(vaNom(v))}</h2><p>${[vaSub(v), ...v.tx].filter(Boolean).join(' · ')}</p></div><button type="button" class="vae${me ? ' on' : ''}" data-vae="${v.id}" aria-label="${me ? 'Treu-la de les teves' : 'Posa-la a les teves'}">${UI.estrella}</button></div>${v.s ? `<p class="vas">${esc(v.s)}</p>` : ''}${vaPeces(v)}${vaWx(v)}${vaGent(v)}${vaMesos(v)}
    <button type="button" class="btn block" data-vasat>${UI.mapa}Mira-la al satèl·lit</button><div class="lnk dos gen">${enll(`https://www.camptocamp.org/routes/${v.id}`, 'La via a Camptocamp')}${enll(`https://www.camptocamp.org/outings?bbox=${bb}`, 'Sortides per la zona')}${enll('https://www.pakocrestas.com/escalada-alpina/', 'Pako Crestes')}${enll(mbUrl(v.la, v.lo, vaPar(v)), 'Meteoblue')}</div>${(S => S.length ? `<h4 class="qh">També et pot agradar</h4><div class="grp">${S.map(x => vaFila(x)).join('')}</div>` : '')(vaSemb(v))}<p class="hint">Refia't primer d'algú que hi hagi anat fa pocs dies. Sortides de Camptocamp (CC BY-SA). Neu i temps, calculats.</p>`;
}
const vaFilaCat = () => `<div class="grp gef"><button type="button" class="rpf" data-val><p>Vies d'alpinisme del Pirineu<span><i>›</i></span></p><small>Parets nord i corredors: com estan i quan s'hi va</small></button></div>`;
$('#p-reptes').addEventListener('click', e => {
  const q = s => e.target.closest(s), k = q('[data-va],[data-val],[data-vae],[data-vaf],[data-vag],[data-vamapa],[data-vames],[data-vad],[data-vap],[data-vao],[data-vanou],[data-var],[data-vax],[data-vasat]'); if (!k) return; e.stopImmediatePropagation(); tic(); const D = k.dataset, v = st.page.k === 'alpi' && st.page.id && vaDe(st.page.id), refa = () => { VA.nou = false; vaParts(v); };
  if (D.vae) { const on = vaTria(+D.vae); toast(on ? 'Ja és a «Les teves»' : 'Treta de «Les teves»', 2000); if (v) return k.classList.toggle('on', on); const y = body.scrollTop; vaRender(); body.scrollTop = y; if (on) vaTemps([+D.vae]); return; }
  if (D.vamapa != null) { ID.t = 'alp'; ls.set('idT', 'alp'); st.pfView = 'idees'; tab = ''; setTab('perfer'); if (!ample()) setSheet('mig'); return; } if (D.vag != null) { VA.g = D.vag; ls.set('vaG', VA.g); VA.max = 0; const y = body.scrollTop; vaRender(); body.scrollTop = y; return; }
  if (D.vaf) { VA.f = D.vaf; ls.set('vaF', VA.f); VA.max = 0; const y = body.scrollTop; vaRender(); body.scrollTop = y; return; } if (D.vames != null) { VA.max = (VA.max || 25) + 50; const y = body.scrollTop; vaRender(); body.scrollTop = y; return; }
  if (D.va || D.val != null) { if (D.va) VA.y = body.scrollTop; else if (st.page.k !== 'alpi') { VA.y = 0; VA.q = ''; VA.max = 0; } return vaObre(D.va ? +D.va : null); }
  if (!v) return; if (D.vad) { VA.dia = +D.vad; $('#vaW').outerHTML = vaWx(v); return; } if (D.vao) { VA.ob = VA.ob === +D.vao ? null : +D.vao; $('#vaG').outerHTML = vaGent(v); return; }
  if (D.vanou != null) { VA.nou = true; $('#vaG').outerHTML = vaGent(v); return; } if (D.var) { const N = ls.get('gelNotes', {}); (N[v.id] = N[v.id] || []).unshift({d: today(), r: D.var, t: $('#vaT').value.trim()}); ls.set('gelNotes', N); return refa(); } if (D.vax) { const N = ls.get('gelNotes', {}); N[v.id].splice(+D.vax, 1); ls.set('gelNotes', N); return refa(); }
  if (D.vasat != null) { if (!ample()) setSheet('peek'); setBase('sat'); map.setView([v.la, v.lo], 14); L.circleMarker([v.la, v.lo], {radius: 9, color: '#0b0f13', weight: 3, fillColor: '#ffd84d', fillOpacity: .9}).addTo(map).bindTooltip(esc(vaNom(v)), {permanent: true, direction: 'top'}).on('click', ev => ev.target.remove()); return; }
  if (D.vap === 'bpa') { const x = VA.T.get(v.id), z = x && x.ar && suggestRegion(v.la, v.lo); return z && obreBpa(z.x.r, L.latLng(v.la, v.lo)); } const a = {gent: '#vaG', epoca: '#vaE'}[D.vap]; if (a && $(a)) $(a).scrollIntoView({block: 'start', behavior: 'smooth'});
}, true);
$('#p-reptes').addEventListener('input', e => { if (e.target.id !== 'vaBu') return; VA.q = e.target.value; VA.max = 0; $('#vaM').hidden = !!vaMot(VA.q).length; $('#vaR').outerHTML = vaTotes(vaLlista(), vaMeves()); });
function renderCat(n) {
  if (n.id === 'peu' || n.id === 'peu-cims' || n.id === 'peu-trav') return renderPeu(n.id);
  const kids = ordena(n.id, nodeKids(n)).filter(k => typeof k !== 'string' || st.groups.get(k)), par = PARENT.get(n.id), back = par ? NODES.get(par).nom : 'Reptes';
  $('#p-reptes').innerHTML = `<button class="back" ${par ? `data-cat="${esc(par)}"` : 'data-home'}>‹ ${esc(back)}</button>
    <div class="dhead"><div><h2>${n.ico ? `<span class="cico">${ICON[n.ico]}</span>` : ''}${esc(n.nom)}</h2>${n.desc && !n.buit ? `<p>${esc(n.desc)}</p>` : ''}${n.link ? `<p><a href="${esc(n.link[0])}" target="_blank" rel="noopener">${esc(n.link[1])} ↗</a></p>` : ''}</div></div>
    ${kids.length ? `${kids.length > 1 ? `<div class="ordh">${ordBtn(n.id)}</div>` : ''}${st.ord !== n.id && kids.every(k => typeof k === 'string') ? `<div class="grp">${kids.map(k => repteFila(st.groups.get(k))).join('')}</div>` : cardsHtml(n.id, kids.map(k => [kidId(k), typeof k === 'string' ? repteCard(st.groups.get(k)) : catCard(k)]))}` : `<p class="hint">${esc(n.buit || 'Encara no hi ha res aquí.')}</p>`}${n.id === 'alp' && st.ord !== 'alp' ? vaFilaCat() + gelFila() : ''}`;
}
const catQue = n => { const L = nodeLeaves(n).map(id => st.groups.get(id)).filter(Boolean), nt = L.filter(g => g.geo).length, nr = L.length - nt; return [nr ? nr + (nr === 1 ? ' repte' : ' reptes') : '', nt ? nt + (nt === 1 ? ' travessa' : ' travesses') : ''].filter(Boolean).join(' · '); };
const catTile = n => `<button class="card rajola" data-cat="${esc(n.id)}"><span class="fi">${ICON[n.ico] || ICON.llista}</span><b>${esc(n.nom)}</b><span class="sub">${catQue(n)}</span></button>`;
function catCard(n) {
  const what = catQue(n);
  return `<button class="card cat" data-cat="${esc(n.id)}"><div class="top"><b>${n.ico ? `<span class="cico">${ICON[n.ico]}</span>` : ''}${esc(n.nom)}</b><span class="n">${what ? `<i>${what}</i>` : ''}</span></div><span class="sub">${esc(n.desc || '')}</span></button>`;
}
function repteCard(g) {
  if (g.geo) { const c = st.cover[g.id], pc = c == null ? null : Math.round(c * 100), G = g.geo, U = st.ugeo[g.id], km = U ? U.km : G.km, up = U ? U.up : G.up; return `<button class="card" data-grup="${esc(g.id)}"><div class="top"><b>${esc(g.nom)}</b><span class="n">${pc == null ? (G.nogeo && !U ? '<i>sense traçat</i>' : '') : pc + ' <i>%</i>'}</span></div>
    <div class="tr"><i style="width:${pc || 0}%"></i></div><span class="sub">${esc(g.desc)}</span>${km ? `<span class="sub km">${fmtN(km)} km${up ? ` · +${fmtN(up)} m` : ''}${G.etapes ? ` · ${G.etapes.length} etapes` : ''}</span>` : ''}</button>`; }
  const s = groupStats(g), N = g.objectiu || s.N; return `<button class="card" data-grup="${esc(g.id)}"><div class="top"><b>${esc(g.nom)}</b><span class="n">${s.n} <i>de ${N}</i></span></div>
    <div class="tr"><i style="width:${Math.min(100, 100 * s.n / (N || 1)).toFixed(1)}%"></i></div><span class="sub">${esc(g.desc)}</span></button>`;
}
function renderReptes() {
  const v = st.page, el = $('#p-reptes');
  if (!NODES.size) buildTree();
  if (v.k === 'cat' && NODES.get(v.id)) return renderCat(NODES.get(v.id));
  if (v.k === 'cerca') return renderCerca();
  if (v.k === 'gel') { gelBaixa(); return renderGel(); }
  if (v.k === 'alpi') { vaBaixa(); return vaRender(); }
  if (v.k === 'grup') return renderGrup(st.groups.get(v.id));
  if (v.k === 'fets') return renderFets(v.kind);
  if (v.k === 'goals') return renderGoals();
  if (v.k === 'dubtes') return renderDubtes();
  if (v.k === 'ulist') return renderUL(st.ulists.find(l => l.id === v.id));
  let cims = 0, colls = 0, petits = 0;
  for (const id of new Set([...st.auto.keys(), ...Object.keys(st.marks)])) { const p = st.pts.get(id); if (!p || !done(p).any) continue; if (!significant(p)) petits++; else if (p.k === 'p') cims++; else if (p.k === 'c' && p.sub !== 'final') colls++; }
  const G = goalItems(), gd = G.filter(p => done(p).any).length;
  const goalsCard = `<button class="card goals" data-goals><div class="top"><b><span class="cico">${ICON.llista}</span>Objectius</b><span class="n">${G.length ? `${gd} <i>de ${G.length}</i>` : ''}</span></div>
      ${G.length ? `<div class="tr"><i style="width:${(100 * gd / G.length).toFixed(1)}%"></i></div><span class="sub">${esc(G.filter(p => !done(p).any).slice(0, 3).map(p => p.name).join(' · ') || 'Tots fets!')}</span>` : '<span class="sub">Posa-hi els cims que vols fer.</span>'}${(() => { const b = G.filter(p => !done(p).any && wxBad(p.id)); return b.length ? `<span class="wxw">⚠ Mal temps previst a ${b.length === 1 ? esc(b[0].name) : b.length + ' objectius'}</span>` : ''; })()}</button>`;
  const reptes = `<div class="ordh"><h2>Reptes</h2>${ordBtn('home')}</div>${cardsHtml('home', ordena('home', TREE).map(n => [n.id, st.ord === 'home' ? catCard(n) : catTile(n)]), 'graella')}`;
  const lm = ordena('meves', [['goals', goalsCard], ...st.ulists.filter(l => !l.carp).map(l => ['ul:' + l.id, ulCard(l)])], x => x[0]);
  const meves = `<div class="ordh"><h2>Les meves llistes</h2><span><button type="button" class="linkb ordb" data-orddalt>${st.ordre.dalt ? 'A baix' : 'A dalt'}</button>${ordBtn('meves')}</span></div>${cardsHtml('meves', lm)}${lm.length > 1 ? '' : '<p class="hint">Fes-te més llistes, amb cims, refugis, rutes i activitats.</p>'}
    <form id="ulNew" class="ulnew"><input id="ulName" placeholder="Nom d'una llista nova" maxlength="60"><button class="btn" type="submit">Crea</button></form>`;
  el.innerHTML = `${cercador('qIn', 'Busca cims, refugis, rutes, llistes…', st.q)}<div id="qRes"></div>
    <div class="tally"><button data-fets="p"><span class="ico pk done">${svgFor({k: 'p'})}</span><span><span class="num">${fmtN(cims)}</span><small>cims fets</small></span></button><button data-fets="c"><span class="ico pk done">${svgFor({k: 'c'})}</span><span><span class="num">${fmtN(colls)}</span><small>colls fets</small></span></button></div>
    ${(() => { const n = perDir().length; return n ? `<div class="grp dubtg">${fila('data-dubtes', UI.dubte, 'Hi vas arribar?', 'Hi vas passar a prop i no queda clar', n, 'dub')}</div>` : ''; })()}
    ${petits ? `<p class="hint">També has passat per ${petits === 1 ? 'un turó o coll petit, que no compta' : petits + ' turons i colls petits, que no compten'}.</p>` : ''}
    ${st.ordre.dalt ? meves + reptes : reptes + meves}
    ${st.tracks.length ? '' : '<p class="hint" style="margin-top:16px">Afegeix activitats a la pestanya Fetes o connecta Strava a Ajustos, i els cims es marcaran sols.</p>'}`;
}
const rowIcon = (p, d) => `<span class="ico pk${d.any ? ' done' : ''}">${svgFor(p)}</span>`;
const badges = d => MODES.filter(m => d[m]).map(m => `<span class="badge">${ICON[m]}</span>`).join('');
const backTo = id => { if (!NODES.size) buildTree(); let p = PARENT.get(id); if (/^trav-/.test(p)) p = 'peu-trav'; if (p === 'peu') p = 'peu-cims'; return p ? `<button class="back" data-cat="${esc(p)}">‹ ${esc(NODES.get(p).nom)}</button>` : '<button class="back" data-home>‹ Reptes</button>'; };
/* d'on es compten les distàncies: on ets, si ja se sap; si no, el mig del mapa */
const LLOC = {p: null, t: 0};
async function onSoc() { if (st.follow && st.follow.fix) { LLOC.p = [st.follow.fix.la, st.follow.fix.lo]; return; } if (Date.now() - LLOC.t < 3e5) return; LLOC.t = Date.now(); if (!await llocSap()) return; navigator.geolocation.getCurrentPosition(p => { const abans = LLOC.p; desaLloc(p); if (!abans && ['grup', 'cerca'].includes(st.page.k)) invalidate('reptes'); if (st.sScope === 'prop' && (!abans || hav(abans[0], abans[1], LLOC.p[0], LLOC.p[1]) > 2000)) requestSugg(); }, () => {}, {maximumAge: 9e5, timeout: 8000}); }
const kmDe = p => { const c = LLOC.p || [map.getCenter().lat, map.getCenter().lng]; return hav(c[0], c[1], p.lat, p.lon) / 1000; };
const txtKm = k => (LLENGUA === 'ca' ? 'a ' : '') + (k < 1 ? fmtN(Math.round(k * 20) * 50) + ' m' :  fmtN(k, k < 10 ? 1 : 0) + ' km');
// cims pendents que són molt junts: la cadena més llarga (fins a 5) amb salts de menys d'1,2 km i, si n'hi ha d'iguals, la que tens més a prop
function cadena(L) {
  // només es miren els veïns de cada cim (caselles d'1,2 km): amb 500 cims, comparar-los tots amb tots aturava la pantalla
  const n = L.length; if (!n) return null; const c0 = Math.cos(L[0].lat * Math.PI / 180) * 111.3, X = L.map(p => p.lon * c0), Y = L.map(p => p.lat * 111.2), G = new Map(), K = (a, b) => a * 65536 + b, V = L.map(() => []);
  for (let i = 0; i < n; i++) { const k = K(Math.floor(X[i] / 1.3) + 32768, Math.floor(Y[i] / 1.3)); if (!G.has(k)) G.set(k, []); G.get(k).push(i); }
  for (let i = 0; i < n; i++) { const a = Math.floor(X[i] / 1.3) + 32768, b = Math.floor(Y[i] / 1.3); for (let u = -1; u < 2; u++) for (let w = -1; w < 2; w++) for (const j of G.get(K(a + u, b + w)) || []) if (j !== i) { const d = Math.hypot(X[i] - X[j], Y[i] - Y[j]); if (d < 1.2) V[i].push([d, j]); } V[i].sort((p, q) => p[0] - q[0]); }
  let best = null; for (let i = 0; i < n; i++) { const T = [i]; let km = 0; while (T.length < 5) { const a = V[T[T.length - 1]].find(q => !T.includes(q[1])), b = V[T[0]].find(q => !T.includes(q[1])), cap = b && (!a || b[0] < a[0]), m = cap ? b : a; if (!m || km + m[0] > 5) break; cap ? T.unshift(m[1]) : T.push(m[1]); km += m[0]; }
    if (T.length >= 3 && (!best || T.length > best.T.length || (T.length === best.T.length && kmDe(L[T[0]]) < best.lluny))) best = {T, km, lluny: kmDe(L[T[0]])}; }
  return best && {...best, T: best.T.map(i => L[i])};
}
function renderGrup(g) {
  if (g && g.act) return renderActs(g);
  if (!g) { st.page = {k: 'home'}; return renderReptes(); }
  if (g.geo) return renderTrek(g);
  const s = groupStats(g), isT = st.lists.travesses.includes(g), N = g.objectiu || s.N, apm = g.id.startsWith('apm-'), simple = !isT && !apm && s.items.length > 1; if (simple) onSoc();
  const D = s.items.map(p => ({p, d: done(p)})), F = D.filter(x => x.d.any), P = D.filter(x => !x.d.any), vf = simple && (st.gv === 'fets' ? F.length > 0 : !P.length), ord = ls.get('ordG', 'prop');
  let L = simple ? (vf ? F.sort((a, b) => (b.d.date || '').localeCompare(a.d.date || '') || (b.p.ele || 0) - (a.p.ele || 0)) : ord === 'alt' ? P.sort((a, b) => (b.p.ele || 0) - (a.p.ele || 0)) : ord === 'nom' ? P.sort((a, b) => a.p.name.localeCompare(b.p.name, 'ca')) : P.map(x => ({...x, km: kmDe(x.p)})).sort((a, b) => a.km - b.km)) : D;
  const list = L.map(x => x.p), junts = simple && !vf ? cadena(P.map(x => x.p)) : null; st.junts = junts; const nomsJ = junts ? junts.T.map(p => p.name).join(' · ') : '';
  $('#p-reptes').innerHTML = `${backTo(g.id)}
    <div class="dhead"><div><h2>${esc(g.nom)}</h2>${g.desc && !(simple && s.n) ? `<p>${esc(g.desc)}</p>` : ''}</div><span class="num" data-gran>${s.n}/${N}</span></div>
    <div class="tr" style="margin-bottom:12px"><i style="width:${Math.min(100, 100 * s.n / (N || 1)).toFixed(1)}%"></i></div>
    ${simple ? `<div class="gfil"><button type="button" class="chip${vf ? '' : ' on'}" data-gv="fer">Per fer ${fmtN(P.length)}</button><button type="button" class="chip${vf ? ' on' : ''}" data-gv="fets"${F.length ? '' : ' disabled'}>Fets ${fmtN(F.length)}</button>${vf ? '' : `<select id="gOrd" aria-label="Ordre">${[['prop', 'A prop'], ['alt', 'Més alts'], ['nom', 'De la A a la Z']].map(([k, n]) => `<option value="${k}"${k === ord ? ' selected' : ''}>${n}</option>`).join('')}</select>`}</div>` : ''}
    ${junts ? `<div class="grp">${fila('data-junts', UI.cadena, `${junts.T.length} cims molt junts`, `${esc(nomsJ)}<br>${fmtDist(junts.km)} en línia recta de punta a punta`)}</div>` : ''}
    ${g.edit ? `${cercador('qIn', 'Busca un cim per afegir-lo', st.q)}<div id="qRes"></div>` : ''}
    ${apm ? apmList(D.sort((a, b) => a.d.any !== b.d.any ? (a.d.any ? -1 : 1) : (b.p.ele || 0) - (a.p.ele || 0)).map(x => x.p)) : `<ul class="list">${list.map((p, i) => { const h = rowLi(p, simple && !vf ? txtKm(L[i].km ?? kmDe(p)) : ''); return g.edit ? h.replace(/<\/li>$/, `<button type="button" class="del" data-gdel="${esc(p.id)}" aria-label="Treu de la llista">✕</button></li>`) : h; }).join('')}</ul>`}
    ${simple && !vf && ord === 'prop' ? `<p class="hint">Distàncies en línia recta des d${LLOC.p ? '\'on ets' : 'el mig del mapa'}.</p>` : ''}
    ${g.font ? `<p class="hint">Llista: <a href="${esc(g.font.url)}" target="_blank" rel="noopener" style="color:var(--cyan)">${esc(g.font.nom)}</a></p>` : ''}`;
  if (g.edit && st.q) doSearch(st.q);
}
$('#p-reptes').addEventListener('change', e => { if (e.target.id === 'gOrd') { ls.set('ordG', e.target.value); renderReptes(); } });
$('#p-reptes').addEventListener('click', e => {
  const v = e.target.closest('[data-gv]'); if (v) { st.gv = v.dataset.gv; return renderReptes(); }
  if (e.target.closest('[data-junts]') && st.junts) {
    selectTrack(null); tancaFitxa(); const T = st.junts.T, ll = T.map(p => [p.lat, p.lon]); if (!ample()) setSheet('peek'); selLayer.clearLayers(); L.polyline(ll, {color: '#ffcf33', weight: 3, dashArray: '2 8', interactive: false}).addTo(selLayer);
    for (const p of T) L.circleMarker([p.lat, p.lon], {radius: 13, color: '#ffcf33', weight: 2.5, fill: false, interactive: false}).addTo(selLayer); map.fitBounds(L.latLngBounds(ll), {...padding(), maxZoom: 15}); toast('La línia només uneix els cims: mira si el terreny permet enllaçar-los', 5000); return;
  }
  const c = e.target.closest('[data-cc]'); if (c) { st.cat = st.cat === c.dataset.cc ? '' : c.dataset.cc; const v = $('#qIn').value; renderCerca(); if (v) { $('#qIn').value = v; doSearch(v); } return; }
  const qm = e.target.closest('[data-qmon]'); if (qm) { e.stopPropagation(); return cercaMon(qm.dataset.qmon); }
  const ll = e.target.closest('li[data-lloc]'); if (ll) { e.stopPropagation(); const [a, o, z] = ll.dataset.lloc.split(',').map(Number); if (!ample()) setSheet('peek'); map.setView([a, o], z, {animate: false}); toastB(ll.dataset.nom || ll.querySelector('.nm')?.textContent || '', 'Idees per aquí', () => { st.sScope = 'zona'; map.setZoom(Math.min(map.getZoom(), 11), {animate: false}); setTab('sugg'); setSheet('mig'); requestSugg(true); if (ID.t !== 'cims') carregaIdees(); }, 8000); return; }
  const r = e.target.closest('#qRes li, #cercaDef li'); if (r && st.page.k === 'cerca') desaCerca(r);
}, true);
/* ---------- cercar ---------- */
function desaCerca(li) {
  const D = li.dataset, [t, id] = D.pk ? ['p', D.pk] : D.qplan ? ['pl', D.qplan] : D.qtrk ? ['tr', D.qtrk] : D.qg ? ['g', D.qg] : D.ul ? ['ul', D.ul] : []; if (!t) return;
  const n = li.querySelector('.nm')?.textContent || ''; const p = t === 'p' && st.pts.get(id); ls.set('cerques', [{t, id, n, r: p ? [p.id, p.name, p.k, p.ele, p.lat, p.lon, p.sub] : null}, ...ls.get('cerques', []).filter(x => x.id !== id)].slice(0, 6));
}
const CATS = {p: 'Cims', r: 'Refugis', c: 'Colls', rt: 'Rutes'};
function renderCerca() {
  onSoc(); const cat = st.cat || '', B = map.getBounds(), dins = p => p.lat > B.getSouth() && p.lat < B.getNorth() && p.lon > B.getWest() && p.lon < B.getEast(), ctr = map.getCenter();
  const at = {p: 'data-pk', pl: 'data-qplan', tr: 'data-qtrk', g: 'data-qg', ul: 'data-ul'}, ult = cat ? [] : ls.get('cerques', []).filter(x => x.t === 'p' ? (x.r && addPt(x.r)) : x.t === 'pl' ? planById(x.id) : x.t === 'tr' ? st.meta.has(x.id) : x.t === 'ul' ? st.ulists.some(l => l.id === x.id) : st.groups.has(x.id));
  let zona = '';
  if (cat !== 'rt') { let Z = [...st.pts.values()].filter(p => dins(p) && !p.anonim && (!cat || p.k === cat) && (significant(p) || cat)); const imp = p => (p.lists.length ? 2 : 0) + (p.k === 'r' ? 1.2 : 0) + (p.ele || 0) / 1500 - 2.2 * hav(ctr.lat, ctr.lng, p.lat, p.lon) / Math.max(1, hav(ctr.lat, ctr.lng, B.getNorth(), ctr.lng)); Z.sort((a, b) => imp(b) - imp(a)); Z = Z.slice(0, cat ? 30 : 10); zona = Z.map(p => rowLi(p, KIND[p.k] + ' · ' + txtKm(kmDe(p)) + (LLOC.p ? ' de tu' : ''))).join(''); }
  const x0 = (B.getWest() + 180) / 360, x1 = (B.getEast() + 180) / 360, my_ = la => { const s = Math.sin(la * Math.PI / 180); return .5 - Math.log((1 + s) / (1 - s)) / (4 * Math.PI); }, y0 = my_(B.getNorth()), y1 = my_(B.getSouth());
  const RT = cat && cat !== 'rt' ? [] : [...perFer().map(p => { const bb = planBB(p); return bb && bb.isValid && bb.intersects(B) ? `<li data-qplan="${esc(p.id)}"><span class="ico" style="color:var(--mute)">${ICON[menaDe(p)] || ICON.peu}</span><div><div class="nm">${esc(p.name)}</div><div class="mt">Per fer · ${fmtN(p.km, 1)} km${p.up ? ' · ↑ ' + fmtN(p.up) + ' m' : ''}</div></div></li>` : ''; }).filter(Boolean),
    ...(cat ? st.tracks.filter(t => { const b = st.bb.get(t.id); return b && b[0] < x1 && b[2] > x0 && b[1] < y1 && b[3] > y0; }).slice(0, 25).map(t => `<li data-qtrk="${esc(t.id)}"><span class="ico" style="color:var(--mute)">${ICON[t.mode] || ICON.peu}</span><div><div class="nm">${esc(t.name)}</div><div class="mt">Feta · ${fmtDate(t.date)} · ${fmtN(t.dist / 1000, 1)} km</div></div></li>`) : [])];
  $('#p-reptes').innerHTML = `<div class="cercat"><button type="button" class="back nu" data-home aria-label="Torna als reptes">‹</button>${cercador('qIn', 'Busca un cim, poble, refugi…', st.q)}</div>
    <div class="chips">${Object.entries(CATS).map(([k, n]) => `<button type="button" class="chip${cat === k ? ' on' : ''}" data-cc="${k}">${n}</button>`).join('')}</div><div id="qRes"></div>
    <div id="cercaDef">${cat ? '' : ``}${ult.length ? `<h4 class="qh">Últimes cerques</h4><ul class="list">${ult.map(x => `<li ${at[x.t]}="${esc(x.id)}"><span class="ico" style="color:var(--mute)">${UI.rellotge}</span><div><div class="nm">${esc(x.n)}</div><div class="mt">${x.r ? [KIND[x.r[2]], x.r[3] && fmtN(x.r[3]) + ' m'].filter(Boolean).join(' · ') : {pl: 'Ruta per fer', tr: 'Activitat feta', g: 'Repte', ul: 'Llista meva'}[x.t]}</div></div></li>`).join('')}</ul>` : ''}
    ${zona || RT.length ? `<h4 class="qh">A la zona que mires</h4><ul class="list">${RT.slice(0, cat ? 60 : 3).join('')}${zona}</ul>` : `<p class="hint">${cat === 'rt' ? 'No tens cap ruta en aquesta zona del mapa.' : 'Acosta el mapa a una muntanya.'}</p>`}</div>`;
  if (st.q) doSearch(st.q);
}
const rowLi = (p, extra) => { const d = done(p); return `<li data-pk="${esc(p.id)}">${rowIcon(p, d)}<div><div class="nm">${esc(p.name)}</div><div class="mt">${[p.ele ? fmtN(p.ele) + ' m' : '', extra || '', d.any && d.date ? 'fet el ' + fmtDate(d.date) : ''].filter(Boolean).join(' · ')}</div>${d.any ? '' : wxTag(p)}</div><div class="rt">${badges(d)}</div></li>`; };
function apmList(list) {
  const by = new Map();
  for (const p of list) { const r = st.apm.get(p.id)?.reg || ''; if (!by.has(r)) by.set(r, []); by.get(r).push(p); }
  return [...by].map(([r, ps]) => `<h3 class="reg">${esc(r)} <i>${ps.filter(p => done(p).bici).length}/${ps.length}</i></h3><ul class="list">${ps.map(p => { const c = st.apm.get(p.id).c; return rowLi(p, c.length > 1 ? c.length + ' vessants' : 'per ' + esc(c[0][1])); }).join('')}</ul>`).join('');
}
function renderTrek(g) {
  const c = st.cover[g.id], pc = c == null ? 0 : Math.round(c * 100), s = groupStats(g), G = g.geo, U = st.ugeo[g.id], has = !G.nogeo || U;
  const km = U ? U.km : G.km, up = U ? U.up : G.up;
  const src = U ? 'Traçat: el GPX que hi has afegit tu.' : G.osm ? `Traçat: <a href="https://www.openstreetmap.org/relation/${G.osm}" target="_blank" rel="noopener">relació d'OpenStreetMap</a>` : G.nogeo ? '' : !G.aprox && G.src ? 'Traçat: ' + esc(G.src) + '.' : 'Traçat aproximat (BRouter). Comprova\'l amb la guia oficial.';
  $('#p-reptes').innerHTML = `${backTo(g.id)}
    <div class="dhead"><div><h2>${esc(g.nom)}</h2><p>${esc(g.desc)}</p></div>${has ? `<span class="num" data-gran>${pc}<i style="font-size:16px"> %</i></span>` : ''}</div>
    ${has ? `<div class="tr" style="margin-bottom:12px"><i style="width:${pc}%"></i></div>` : ''}
    <div class="tstats"><div><b>${km ? fmtN(km, 1) : '—'}</b><small>km</small></div><div><b>${up ? '+' + fmtN(up) : '—'}</b><small>m de pujada</small></div><div><b>${G.etapes ? G.etapes.length : '—'}</b><small>etapes</small></div></div>
    ${g.web ? `<a class="btn block" href="${esc(g.web)}" target="_blank" rel="noopener" style="margin-bottom:10px">Web oficial ↗</a>` : ''}
    ${has ? `<div class="row2"><button class="btn" data-tprof>Perfil d'altitud</button><button class="btn" data-gpx>Descarrega el GPX</button></div>
    <button class="btn primary block" data-toplan style="margin-bottom:12px">${perFer().some(p => p.from === g.id) ? 'Obre-la a «Per fer»' : 'Afegeix a «Per fer» (seguir-la i mapa sense connexió)'}</button>` : `<p class="hint">No en tenim el traçat. Afegeix-hi el GPX del web oficial i podràs veure'n el perfil i seguir-la.</p>`}
    ${G.nogeo || U ? `<button class="btn${has ? '' : ' primary'} block" data-tgeo style="margin-bottom:12px">${U ? 'Canvia el traçat (un altre GPX)' : 'Afegeix el traçat (GPX)'}</button>` : ''}
    ${G.etapes ? `<ol class="etapes">${G.etapes.map((e, i) => `<li><span>Etapa ${i + 1}${e.n ? ` · ${esc(e.n)}` : ''}</span><i>${fmtN(e.km, 1)} km · +${fmtN(e.up)} m</i></li>`).join('')}</ol>` : ''}
    <p class="hint">${src}${has && c != null && st.tracks.length ? ` · La part verda del mapa és la que ja has fet a peu.` : ''}</p>
    ${s.items.length ? `<h3 class="reg">Refugis <i>${s.n}/${s.N}</i></h3><ul class="list">${s.items.map(p => rowLi(p)).join('')}</ul>` : ''}`;
}
// el traçat d'una travessa que no en tenia (o un altre): un GPX que tria l'usuari, desat al mòbil
async function setTrekGeo(g, files) {
  if (!files.length) return;
  try {
    const r = await ask('parsePlan', {files}), x = r.find(v => !v.bad); if (!x) return toast('No s\'ha pogut llegir el GPX', 4000);
    await DB.set('trekgeo:' + g.id, {polys: [x.poly], ele: x.hasEle, src: 'GPX afegit per tu', km: x.dist / 1000, up: x.gain});
    st.ugeo[g.id] = {km: x.dist / 1000, up: x.gain}; await DB.set('trekgeoIds', st.ugeo);
    await ask('planGone', {gid: g.id}); requestCovers(); renderReptes(); showGroupOnMap(g);
    toast('Traçat afegit', 3000);
  } catch (e) { toast('Error llegint el GPX: ' + e.message, 5000); }
}
/* ---------- llistes d'activitats (crestes, corredors, gel): es marquen a mà ---------- */
const actLi = (it, gid) => {
  const p = it.p && st.pts.get(it.p), pd = p && done(p), on = !!st.actDone[it.id];
  const g = st.groups.get(gid), m = st.actM === it.id, B = [];
  if (p || it.ll) B.push(`<button type="button" data-amap="${esc(it.id)}" data-g="${esc(gid)}">${UI.mapa}Al mapa</button>`);
  (it.l || []).forEach((u, i) => B.push(`<a href="${esc(u)}" target="_blank" rel="noopener">${UI.fitxer}Ressenya${it.l.length > 1 ? ' ' + (i + 1) : ''}</a>`));
  B.push(`<a href="https://www.google.com/search?q=${encodeURIComponent(it.n + ' ' + (it.z || ''))}" target="_blank" rel="noopener">${UI.busca}Google</a>`);
  return `<li class="act${on ? ' on' : ''}"><button type="button" class="chk${on ? ' on' : ''}" data-adone="${esc(it.id)}" aria-pressed="${on}" aria-label="Fet">✓</button><div><div class="nm">${esc(it.n)}</div>
    ${it.g || it.z ? `<div class="mt">${esc([it.g, it.z].filter(Boolean).join(' · '))}</div>` : ''}${on ? `<div class="mt ja">Fet el ${fmtDate(st.actDone[it.id])}</div>` : pd && pd.any ? `<div class="mt ja">Ja has pujat a ${esc(p.name)}</div>` : ''}
    <div class="abt">${B.join('')}</div></div>${g && g.edit ? `<button type="button" class="m3" data-am="${esc(it.id)}" aria-expanded="${!!m}" aria-label="Més opcions">${UI.punts}</button>` : ''}</li>`;
};
// el menú dels tres punts: flota al costat del botó, sense moure la llista
function menuAct(g) {
  const it = g.edit && st.actM && g.items.find(x => x.id === st.actM), b = it && $(`#p-reptes [data-am="${CSS.escape(it.id)}"]`); if (!b) return;
  const gid = g.id, altres = st.actMou ? st.lists.reptes.filter(x => x.act && x.edit && x.id !== gid) : null, P_ = $('#p-reptes');
  $('.flot')?.remove(); b.setAttribute('aria-expanded', 'true');
  P_.insertAdjacentHTML('beforeend', `<div class="amn flot" role="menu">${altres ? altres.map(x => `<button type="button" data-amou="${esc(x.id)}">${esc(x.nom)}</button>`).join('') : `<button type="button" data-aedit>${UI.llapis}Edita</button>${st.lists.reptes.some(x => x.act && x.edit && x.id !== gid) ? `<button type="button" data-amoure>${UI.llistaMes}Mou a una altra llista</button>` : ''}<button type="button" class="ver" data-gdel="${esc(it.id)}">✕ Treu de la llista</button>`}</div>`);
  const f = P_.lastElementChild, r = b.getBoundingClientRect(), o = P_.getBoundingClientRect(), v = body.getBoundingClientRect(), baix = Math.min(v.bottom, innerHeight) - r.bottom;
  f.style.top = (baix > f.offsetHeight + 12 ? r.bottom - o.top - 2 : r.top - o.top - f.offsetHeight + 2) + 'px';
}
function tancaMenuAct() { const f = $('.flot'); if (!f) return false; f.remove(); st.actM = null; st.actMou = false; $$('[data-am][aria-expanded=true]').forEach(b => b.setAttribute('aria-expanded', 'false')); return true; }
document.addEventListener('pointerdown', e => { if ($('.flot') && !e.target.closest('.flot,[data-am]')) { tancaMenuAct(); if (e.target.closest('#p-reptes')) { const no = c => { c.stopPropagation(); c.preventDefault(); }; addEventListener('click', no, {capture: true, once: true}); setTimeout(() => removeEventListener('click', no, true), 450); } } }, true);
function renderActs(g) {
  st.actForm = st.actForm || {};
  const s = groupStats(g);
  $('#p-reptes').innerHTML = `${backTo(g.id)}
    <div class="dhead"><div><h2>${esc(g.nom)}</h2><p>${esc(g.desc)}${g.font ? ` <a href="${esc(g.font)}" target="_blank" rel="noopener">Font ↗</a>` : ''}</p></div><span class="num" data-gran>${s.n}/${s.N}</span></div>
    <div class="tr" style="margin-bottom:12px"><i style="width:${(100 * s.n / (s.N || 1)).toFixed(1)}%"></i></div>
    ${g.edit ? st.actNou ? `<h3 class="reg">${st.actEd ? 'Edita' : 'Afegeix-n\'hi una'}</h3><form id="actF" class="actf"><input id="aN" placeholder="Nom (p. ex. Cresta dels Besiberris)" maxlength="120" required value="${esc(st.actForm.aN)}"><div class="row2"><input id="aG" placeholder="Grau (opcional)" maxlength="40" value="${esc(st.actForm.aG)}"><input id="aZ" placeholder="Zona (opcional)" maxlength="60" value="${esc(st.actForm.aZ)}"></div><input id="aL" type="url" placeholder="Enllaç a una ressenya (opcional)" value="${esc(st.actForm.aL)}">
      ${st.actRef && st.pts.get(st.actRef) ? `<p class="hint">Cim de referència: <b>${esc(st.pts.get(st.actRef).name)}</b> <button type="button" class="linkb" data-aref>treu-lo</button></p>` : `<div class="srch"><input id="qIn" type="search" placeholder="Cim de referència (opcional): busca'l" autocomplete="off" value="${esc(st.q)}"></div><div id="qRes"></div>`}
      <button class="btn primary block" type="submit">${st.actEd ? 'Desa els canvis' : `Afegeix a «${esc(g.nom)}»`}</button><button class="btn block ghost" type="button" data-anou>Cancel·la</button></form>` : `<button type="button" class="btn block anou" data-anou>${UI.mes}Afegeix-n'hi una</button>` : ''}
    <ul class="list acts">${g.items.map(it => actLi(it, g.id)).join('')}</ul>
    <p class="hint">Marca-les a mà amb ✓. Si tenen un cim de referència, et diem si ja hi has pujat (potser per una altra via). La posició al mapa és la del cim o la zona, aproximada.</p>`;
  if (g.edit && st.actNou && st.q && !st.actRef) doSearch(st.q);
}
// a l'APK el navegador intern no sap ni compartir ni baixar fitxers (no fa res i no avisa): es desen amb el sistema
const PLUG = n => window.Capacitor.Plugins[n] || window.Capacitor.registerPlugin(n);
const b64 = b => new Promise((ok, ko) => { const r = new FileReader(); r.onload = () => ok(r.result.slice(r.result.indexOf(',') + 1)); r.onerror = () => ko(r.error); r.readAsDataURL(b); });
async function desaFitxer(blob, name) {
  const F = PLUG('Filesystem'), S = 3 << 19; let uri = null, on = null;   // a trossos (múltiple de 3 bytes), perquè una còpia gran no ompli la memòria
  for (let o = 0; o === 0 || o < blob.size; o += S) { const data = await b64(blob.slice(o, o + S)); if (!o) uri = (await F.writeFile({path: name, data, directory: 'CACHE'})).uri; else await F.appendFile({path: name, data, directory: 'CACHE'}); }
  const [, base, ext] = /^(.*?)(\.\w+)?$/.exec(name);
  await F.mkdir({path: 'Rutes i cims', directory: 'DOCUMENTS', recursive: true}).catch(() => {});
  for (const n of [name, `${base}-${Date.now().toString(36)}${ext || ''}`]) { try { await F.copy({from: name, directory: 'CACHE', to: 'Rutes i cims/' + n, toDirectory: 'DOCUMENTS'}); on = n; break; } catch (e) {} }   // si ja n'hi ha un que no es pot tocar, amb un altre nom
  return {uri, on};
}
async function shareFile(blob, name, title) {
  if (window.Capacitor?.isNativePlatform?.()) {
    try {
      const {uri, on} = await desaFitxer(blob, name); if (on) toast(`Desat al mòbil: Documents › Rutes i cims › ${on}`, 7000);
      try { await RASTRE().envia({uri, titol: title, tipus: blob.type || 'application/octet-stream'}).catch(() => PLUG('Share').share({title, files: [uri]})); } catch (e) { if (!on && !/cancel/i.test(e.message || '')) throw e; }
      return !!on;
    } catch (e) { toast('No s\'ha pogut desar el fitxer: ' + (e.message || e), 8000); }
    return false;
  }
  const file = new File([blob], name, {type: blob.type});
  if (navigator.canShare && navigator.canShare({files: [file]})) { try { await navigator.share({files: [file], title}); return true; } catch (e) { if (e.name === 'AbortError') return false; } }
  const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 4000); return true;
}
const slug = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^\w]+/g, '-').replace(/^-|-$/g, '').toLowerCase();
async function downloadGpx(g) {
  const wpts = groupStats(g).items.map(p => [p.name, p.lat, p.lon, p.ele]);
  const x = await ask('gpx', {gid: g.id, name: g.nom, wpts});
  await shareFile(new Blob([x], {type: 'application/gpx+xml'}), slug(g.nom) + '.gpx', g.nom);
}
let coverSeq = 0;
const requestCovers = raf(() => {
  const items = [...st.lists.travesses.filter(g => g.geo && (!g.geo.nogeo || st.ugeo[g.id])).map(g => ({gid: g.id, mode: 'peu'})), ...st.plans.map(p => ({gid: 'plan:' + p.id, mode: p.mode}))], seq = ++coverSeq; if (!items.length) return;
  ask('covers', {items}).then(r => {
    if (seq !== coverSeq) return;
    st.cover = {}; st.planCover = {};
    for (const [k, v] of Object.entries(r)) k.startsWith('plan:') ? st.planCover[k.slice(5)] = v : st.cover[k] = v;
    invalidate('reptes', 'perfer'); if (st.trek && st.focus === st.trek.id) showGroupOnMap(st.groups.get(st.trek.id), true); }).catch(() => {});
});
function goalItems() { const out = []; for (const id of Object.keys(st.goals)) { const p = st.pts.get(id); if (p) out.push(p); } return out; }
/* ---------- mal temps previst als cims de les teves llistes (Open-Meteo, a l'altitud del cim) ---------- */
const WX = {t: 0, d: {}, busy: false};
const DOW = ['dg.', 'dl.', 'dt.', 'dc.', 'dj.', 'dv.', 'ds.'];
function wxDay(iso) { const t = today(); if (iso === t) return 'avui'; const dm = new Date(Date.parse(t) + 864e5).toISOString().slice(0, 10); return iso === dm ? 'demà' : DOW[new Date(iso + 'T12:00').getDay()]; }
function wxWhy(c, pr, sn, g, tn) {
  const w = [];
  if (c >= 95) w.push('tempesta'); if (g >= 70) w.push(`vent ${Math.round(g)} km/h`); if (sn >= 10) w.push(`neu ${Math.round(sn)} cm`);
  else if (pr >= 12) w.push(`pluja ${Math.round(pr)} mm`); if (tn <= -18) w.push(`${Math.round(tn)} °C`);
  return w.join(', ');
}
const wxPts = () => { const ids = new Set([...Object.keys(st.goals), ...st.ulists.flatMap(l => l.items.filter(i => i.t === 'p').map(i => i.id))]); return [...ids].map(id => st.pts.get(id)).filter(p => p && p.lat != null).slice(0, 80); };
async function loadWx(force) {
  if (WX.busy) return; WX.busy = true;
  try {
    if (!WX.t) { const c = await DB.get('wx').catch(() => null); if (c) Object.assign(WX, {t: c.t, d: c.d}); }
    const P = wxPts().filter(p => force || !WX.d[p.id] || Date.now() - WX.t > 3 * 3600e3);
    if (!P.length || !navigator.onLine) return;
    for (let i = 0; i < P.length; i += 40) {
      const ch = P.slice(i, i + 40), q = k => ch.map(k).join(',');
      const r = await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${q(p => p.lat.toFixed(3))}&longitude=${q(p => p.lon.toFixed(3))}&elevation=${q(p => Math.round(p.ele || 0) || 'nan')}&daily=weather_code,precipitation_sum,snowfall_sum,wind_gusts_10m_max,temperature_2m_min&forecast_days=4&timezone=auto`);
      if (!r.ok) throw new Error(r.status);
      let j = await r.json(); if (!Array.isArray(j)) j = [j];
      j.forEach((x, k) => { const D = x.daily || {}; WX.d[ch[k].id] = (D.time || []).map((d, n) => [d, wxWhy(D.weather_code[n], D.precipitation_sum[n], D.snowfall_sum[n], D.wind_gusts_10m_max[n], D.temperature_2m_min[n])]).filter(x => x[1]); });
    }
    WX.t = Date.now(); await DB.set('wx', {t: WX.t, d: WX.d});
    invalidate('reptes'); invalidate('perfer');
    const bad = Object.keys(st.goals).map(id => [st.pts.get(id), wxBad(id, 2)]).filter(x => x[0] && x[1]);
    if (bad.length && ls.get('wxToast') !== today()) { ls.set('wxToast', today()); toast(`⚠ Mal temps previst ${bad.length === 1 ? 'a ' + bad[0][0].name : `a ${bad.length} dels teus objectius`} (${bad[0][1]})`, 6000); }
  } catch (e) {} finally { WX.busy = false; }
}
// el primer dia dolent dels pròxims «n» dies (avui inclòs), en text curt
function wxBad(id, n = 3) { const t = today(), lim = new Date(Date.parse(t) + n * 864e5).toISOString().slice(0, 10); const x = (WX.d[id] || []).find(([d]) => d >= t && d < lim); return x ? `${wxDay(x[0])}: ${x[1]}` : ''; }
const wxTag = p => { const w = wxBad(p.id); return w ? `<span class="wxw">⚠ ${esc(w)}</span>` : ''; };
function renderGoals() {
  const G = goalItems().map(p => ({p, d: done(p)})).sort((a, b) => a.d.any !== b.d.any ? (a.d.any ? 1 : -1) : (b.p.ele || 0) - (a.p.ele || 0));
  const n = G.filter(x => x.d.any).length;
  $('#p-reptes').innerHTML = `<button class="back" data-home>‹ Reptes</button>
    <div class="dhead"><div><h2>Objectius</h2><p>El que vols fer. Es marca sol quan hi passes.</p></div><span class="num" data-gran>${n}/${G.length}</span></div>
    <div class="tr" style="margin-bottom:12px"><i style="width:${G.length ? (100 * n / G.length).toFixed(1) : 0}%"></i></div>
    ${cercador('qIn', 'Busca un cim, coll o refugi', st.q)}<div id="qRes"></div>
    ${G.some(({p}) => wxBad(p.id)) ? `<p class="wxnote">⚠ Mal temps previst en ${G.filter(({p}) => wxBad(p.id)).length} d'aquests cims els pròxims 3 dies (tempesta, vent de més de 70 km/h, molta neu o pluja). Mira'n la previsió a Meteoblue abans de sortir.</p>` : ''}
    ${G.length ? `<ul class="list">${G.map(({p}) => rowLi(p).replace(/<\/li>$/, `<button type="button" class="del" data-goaldel="${esc(p.id)}" aria-label="Treu dels objectius">✕</button></li>`)).join('')}</ul>` : '<p class="hint">Encara no n\'hi ha cap. Busca\'ls aquí dalt, o toca un cim al mapa › «Afegeix a una llista» › Objectius.</p>'}`;
  if (st.q) doSearch(st.q);
}
function renderDubtes() {
  const L = perDir().map(q => ({q, p: st.pts.get(q[0])})).sort((a, b) => (b.p.ele || 0) - (a.p.ele || 0));
  $('#p-reptes').innerHTML = `<button class="back" data-home>‹ Reptes</button>
    <div class="dhead"><div><h2>Hi vas arribar?</h2><p>El GPS t'hi situa a prop, però no prou per estar-ne segur.</p></div></div>
    ${L.length ? `<ul class="list dubt">${L.map(({q: [id, m, date, tid, d], p}) => `<li>${rowIcon(p, done(p))}<div><div class="nm">${esc(p.name)}</div><div class="mt">${p.ele ? fmtN(p.ele) + ' m · ' : ''}a ${fmtN(d)} m${date ? ' el ' + fmtDate(date) : ''}</div>${st.meta.has(tid) ? `<button type="button" class="linkb" data-dmap="${esc(id)}">Mira-ho al mapa</button>` : ''}</div><div class="rt"><button type="button" class="btn" data-dsi="${esc(id)}">Sí</button><button type="button" class="btn" data-dno="${esc(id)}">No</button></div></li>`).join('')}</ul>` : '<p class="hint">Ja està tot respost.</p>'}`;
}
function answerDubte(id, yes) {
  const q = perDir().find(x => x[0] === id), p = st.pts.get(id); if (!q || !p) return;
  st.marks[id] = {[q[1]]: yes, ...(yes && q[2] ? {date: q[2]} : {}), p: [p.id, p.name, p.k, p.ele, p.lat, p.lon, p.sub]};
  dataChanged(); saveKV(); ask('marks', {marks: st.marks}); renderReptes();
  toast(yes ? `«${p.name}» fet` : `«${p.name}» no compta. Si canvies d'idea, el pots marcar des del mapa.`, 3000);
}
function renderFets(kind) {
  const list = [];
  for (const id of new Set([...st.auto.keys(), ...Object.keys(st.marks)])) { const p = st.pts.get(id); if (p && p.k === kind) { const d = done(p); if (d.any) list.push({p, d}); } }
  list.sort((a, b) => (b.d.date || '').localeCompare(a.d.date || '') || (b.p.ele || 0) - (a.p.ele || 0));
  $('#p-reptes').innerHTML = `<button class="back" data-home>‹ Reptes</button><h2>${kind === 'p' ? 'Cims fets' : 'Colls fets'}</h2>
    <ul class="list">${list.length ? list.slice(0, 500).map(({p, d}) => `<li data-pk="${esc(p.id)}">${rowIcon(p, d)}<div><div class="nm">${esc(p.name)}</div><div class="mt">${[p.ele ? fmtN(p.ele) + ' m' : '', d.date ? fmtDate(d.date) : ''].filter(Boolean).join(' · ')}</div></div><div class="rt">${badges(d)}</div></li>`).join('') : '<li class="empty">Encara cap.</li>'}</ul>`;
}
/* traçat d'una travessa o ruta per fer: vora fosca, part pendent blanca i part feta verda */
function drawRoute(t, layer, color) {
  const runs = [], n = t.lat.length; let cur = null;
  for (let i = 0; i < n; i++) {
    const c = t.cov && t.cov[i] && (i === 0 || t.brk[i] || t.cov[i - 1]) ? 1 : 0;
    if (t.brk[i] || !cur || cur.c !== c) { if (cur && !t.brk[i]) cur.ll.push([t.lat[i], t.lon[i]]); cur = {c, ll: []}; runs.push(cur); }
    cur.ll.push([t.lat[i], t.lon[i]]);
  }
  const all = runs.map(r => r.ll);
  L.polyline(all, {color: '#0b0f13', weight: 7, opacity: .55, interactive: false}).addTo(layer);
  L.polyline(runs.filter(r => !r.c).map(r => r.ll), {color: color || '#f4f7fa', weight: 3.5, opacity: .95, interactive: false}).addTo(layer);
  const dn = runs.filter(r => r.c && r.ll.length > 1).map(r => r.ll);
  if (dn.length) L.polyline(dn, {color: '#6fe3b1', weight: 4.5, interactive: false}).addTo(layer);
  L.circleMarker([t.lat[0], t.lon[0]], {radius: 6, color: '#0b0f13', weight: 2, fillColor: color || '#f4f7fa', fillOpacity: 1, interactive: false}).addTo(layer);
  return L.latLngBounds(all.flat());
}
async function showGroupOnMap(g, keepView) {
  st.focus = g.id; lineLayer.clearLayers();
  if (g.act) { const P = g.items.map(it => it.p && st.pts.get(it.p)).filter(Boolean); if (P.length) map.fitBounds(L.latLngBounds(P.map(p => [p.lat, p.lon])), {...padding(), maxZoom: 12}); marks.redraw(); return; }
  if (g.geo && g.geo.nogeo && !st.ugeo[g.id]) { marks.redraw(); return; }
  if (g.geo) {
    if (!keepView) { if (st.sel) selectTrack(null); st.trek = null; }
    const t = await ask('trek', {gid: g.id, mode: 'peu'}); if (!t || st.focus !== g.id) return;
    st.trek = {id: g.id, t};
    const bb = drawRoute(t, lineLayer);
    if (!keepView) map.fitBounds(bb, {...padding(), maxZoom: 13});
    if (keepView && !$('#prof').hidden && prof.trek) showTrekProfile(g);
    marks.redraw(); return;
  }
  const items = groupStats(g).items; if (!items.length) return;
  map.fitBounds(L.latLngBounds(items.map(p => [p.lat, p.lon])), {...padding(), maxZoom: 12});
  marks.redraw();
}
$('#p-reptes').addEventListener('click', e => {
  const ob = e.target.closest('[data-ord]'); if (ob) { st.ord = st.ord === ob.dataset.ord ? null : ob.dataset.ord; return renderReptes(); }
  const or = e.target.closest('[data-ordreset]'); if (or) { delete st.ordre[or.dataset.ordreset]; saveOrdre(); return renderReptes(); }
  if (e.target.closest('[data-orddalt]')) { st.ordre.dalt = !st.ordre.dalt; saveOrdre(); renderReptes(); body.scrollTop = 0; return; }
  if (e.target.closest('.ordi')) return;
  if (e.target.closest('[data-dubtes]')) { st.page = {k: 'dubtes'}; renderReptes(); return; }
  const ds = e.target.closest('[data-dsi],[data-dno]'); if (ds) { answerDubte(ds.dataset.dsi || ds.dataset.dno, !!ds.dataset.dsi); return; }
  const dm = e.target.closest('[data-dmap]'); if (dm) { const q = perDir().find(x => x[0] === dm.dataset.dmap), p = q && st.pts.get(q[0]); if (p) { selectTrack(q[3], false).then(() => { setSheet('peek'); map.setView([p.lat, p.lon], 17); }); } return; }
  const ai = e.target.closest('[data-addit]');
  if (ai) { e.stopPropagation(); const [t, id] = ai.dataset.addit.split('|'); const p = st.pts.get(id), row = p && [p.id, p.name, p.k, p.ele, p.lat, p.lon, p.sub || ''];
    if (st.page.k === 'goals') { if (p && !isGoal(p)) toggleGoal(p); }
    else if (st.page.k === 'grup') addToGroup(st.page.id, {id, row});
    else addToList(st.page.id, t, id, true);
    ai.textContent = '✓'; ai.disabled = true; renderReptes(); return; }
  const am3 = e.target.closest('[data-am]'); if (am3) { const k = am3.dataset.am, ja = st.actM === k; tancaMenuAct(); if (!ja) { st.actM = k; menuAct(st.groups.get(st.page.id)); } return; }
  if (e.target.closest('[data-amoure]')) { st.actMou = true; menuAct(st.groups.get(st.page.id)); return; }
  const amo = e.target.closest('[data-amou]'); if (amo) { const it = st.groups.get(st.page.id).items.find(x => x.id === st.actM); delFromGroup(st.page.id, it.id); addToGroup(amo.dataset.amou, it); editInGroup(amo.dataset.amou, it); st.actM = null; toast(`Moguda a «${st.groups.get(amo.dataset.amou).nom}»`, 2500); renderReptes(); return; }
  if (e.target.closest('[data-aedit]')) { const it = st.groups.get(st.page.id).items.find(x => x.id === st.actM); st.actEd = it.id; st.actNou = true; st.actM = null; st.actRef = it.p || null; st.actForm = {aN: it.n, aG: it.g, aZ: it.z, aL: (it.l || [])[0]}; renderReptes(); body.scrollTop = 0; return; }
  if (e.target.closest('[data-anou]')) { st.actNou = !st.actNou; st.actEd = null; st.actRef = null; st.actForm = {}; st.q = ''; renderReptes(); if (st.actNou) setTimeout(() => $('#aN')?.focus(), 50); return; }
  const gdl = e.target.closest('[data-gdel]'); if (gdl) { e.stopPropagation(); delFromGroup(st.page.id, gdl.dataset.gdel); st.actM = null; toast('Treta de la llista', 2000); renderReptes(); return; }
  const gol = e.target.closest('[data-goaldel]'); if (gol) { e.stopPropagation(); const p = st.pts.get(gol.dataset.goaldel); if (p && isGoal(p)) toggleGoal(p); renderReptes(); return; }
  const apk = e.target.closest('[data-apick]'); if (apk) { e.stopPropagation(); st.actRef = apk.dataset.apick; st.q = ''; renderReptes(); return; }
  if (e.target.closest('[data-aref]')) { st.actRef = null; renderReptes(); return; }
  const ud = e.target.closest('[data-uldel]');
  if (ud) { e.stopPropagation(); const [t, id] = ud.dataset.uldel.split('|'); const cop = JSON.stringify(st.ulists); delFromList(st.page.id, t, id); renderReptes(); toastDesfes('Tret de la llista', () => { st.ulists = JSON.parse(cop); saveUL(); renderReptes(); }); return; }
  const ul = e.target.closest('[data-ul]');
  if (ul && (st.ulists.find(l => l.id === ul.dataset.ul) || {}).carp) return obreCarp(ul.dataset.ul);
  if (ul) { st.page = {k: 'ulist', id: ul.dataset.ul}; st.q = ''; st.ulDelSure = false; renderReptes(); body.scrollTop = 0; const g = st.groups.get('ul:' + ul.dataset.ul); if (g && g.items.length) showGroupOnMap(g); return; }
  if (e.target.closest('[data-ulren]')) { st.ulRen = true; renderReptes(); setTimeout(() => $('#ulRenIn')?.focus(), 50); return; }
  if (e.target.closest('[data-uldellist]')) { const cop = JSON.stringify(st.ulists), id = st.page.id; st.ulists = st.ulists.filter(x => x.id !== id); saveUL(); st.ulDelSure = false; st.page = {k: 'home'}; renderReptes(); toastDesfes('Llista esborrada', () => { st.ulists = JSON.parse(cop); saveUL(); st.page = {k: 'ulist', id}; renderReptes(); }); return; }
  const qg = e.target.closest('[data-qg]'); if (qg) { e.stopPropagation(); st.page = {k: 'grup', id: qg.dataset.qg}; st.q = ''; renderReptes(); body.scrollTop = 0; showGroupOnMap(st.groups.get(qg.dataset.qg)); return; }
  const qp = e.target.closest('[data-qplan]'); if (qp) { setTab('perfer'); openPlan(qp.dataset.qplan); return; }
  const qt = e.target.closest('[data-qtrk]'); if (qt) { selectTrack(qt.dataset.qtrk, true); return; }
  const ad = e.target.closest('[data-adone]');
  if (ad) { const id = ad.dataset.adone; if (st.actDone[id]) delete st.actDone[id]; else st.actDone[id] = today(); DB.set('actsDone', st.actDone); renderReptes(); return; }
  const am = e.target.closest('[data-amap]');
  if (am) { const g = st.groups.get(am.dataset.g), it = g && g.items.find(x => x.id === am.dataset.amap); if (!it) return;
    if (it.p && st.pts.get(it.p)) return openPeak(it.p, true);
    if (!ample()) setSheet('peek'); map.setView(it.ll, 14); L.popup().setLatLng(it.ll).setContent(`<div class="pp"><h3>${esc(it.n)}</h3><p class="sub">${esc([it.g, it.z].filter(Boolean).join(' · '))} · posició aproximada</p></div>`).openOn(map); return; }
  if (e.target.closest('[data-tgeo]')) { const g = st.groups.get(st.page.id); const inp = document.createElement('input'); inp.type = 'file'; inp.accept = '.gpx,.fit,.tcx,application/gpx+xml'; inp.onchange = () => setTrekGeo(g, [...inp.files]); inp.click(); return; }
  const ct = e.target.closest('[data-cat]');
  if (ct) { const leaving = st.page.k === 'grup'; st.page = {k: 'cat', id: ct.dataset.cat}; if (leaving) { st.focus = null; st.trek = null; if (prof.trek) selectTrack(null); lineLayer.clearLayers(); marks.redraw(); } renderReptes(); body.scrollTop = 0; return; }
  const g = e.target.closest('[data-grup]'); if (g) { st.page = {k: 'grup', id: g.dataset.grup}; st.actNou = false; st.actM = st.actEd = null; renderReptes(); body.scrollTop = 0; showGroupOnMap(st.groups.get(g.dataset.grup)); return; }
  if (e.target.closest('[data-goals]')) {
    st.page = {k: 'goals'}; renderReptes(); body.scrollTop = 0; st.focus = 'goals'; lineLayer.clearLayers();
    const G = goalItems(); if (G.length) map.fitBounds(L.latLngBounds(G.map(p => [p.lat, p.lon])), {...padding(), maxZoom: 12});
    marks.redraw(); return;
  }
  const f = e.target.closest('[data-fets]'); if (f) { st.page = {k: 'fets', kind: f.dataset.fets}; renderReptes(); body.scrollTop = 0; return; }
  if (e.target.closest('[data-home]')) { st.page = {k: 'home'}; st.focus = null; st.trek = null; if (prof.trek) selectTrack(null); lineLayer.clearLayers(); marks.redraw(); renderReptes(); return; }
  const g2 = st.page.k === 'grup' && st.groups.get(st.page.id);
  if (g2 && e.target.closest('[data-gpx]')) { downloadGpx(g2).catch(err => toast('No s\'ha pogut crear el GPX: ' + err.message, 5000)); return; }
  if (g2 && e.target.closest('[data-tprof]')) { if (!st.follow && prof.trek === g2.id && !$('#prof').hidden) selectTrack(null); else showTrekProfile(g2); return; }
  if (g2 && e.target.closest('[data-toplan]')) { planFromTrek(g2).catch(err => toast('No s\'ha pogut afegir: ' + err.message, 5000)); return; }
});

/* ---------- suggeriments (calculats al fil de fons) ---------- */
let suggSeq = 0;
function requestSugg(force) {
  if (!force && curPanel() !== 'sugg' && st.sugg.length) { st.suggStale = true; return; }
  st.suggStale = false;
  const b = map.getBounds(), seq = ++suggSeq, c0 = map.getCenter(); if (st.sScope === 'prop') onSoc(); st.sgPos = LLOC.p || [c0.lat, c0.lng];
  ask('suggest', {mode: st.sMode, scope: st.sScope, pos: st.sgPos, bounds: [b.getSouth(), b.getWest(), b.getNorth(), b.getEast()]}).then(r => {
    if (seq !== suggSeq) return;
    st.sugg = r.map(x => ({p: st.pts.get(x.id) || (x.p && addPt(x.p)), near: x.near})).filter(x => x.p);
    st.suggSet = new Set(st.sugg.map(x => x.p.id));
    rebuildCand(); marks.redraw(); invalidate('sugg');
  }).catch(() => {});
}
// el refugi guardat (o gîte de muntanya) més proper (i més baix que el cim), fins a 8 km: d'on se sol sortir
function refugiProp(p, sempre) {
  if (p.k !== 'p' || !p.ele || (st.sMode === 'bici' && !sempre)) return null; let h = null, d = 8000; const kx = 111320 * Math.cos(p.lat * Math.PI / 180);
  for (const q of st.pts.values()) { if (q.k !== 'r' || !q.ele || q.ele >= p.ele - 50 || !(hutT(q) === 'guardat' || hutT(q) === 'gite' && q.ele > 1400)) continue; const x = Math.hypot((q.lat - p.lat) * 111320, (q.lon - p.lon) * kx); if (x < d) { d = x; h = q; } }
  return h && {p: h, d};
}
// «Refugi de la Renclusa» → «des de la Renclusa»; «Refuge d'En Beys» → «des d'En Beys»
const desDe = n => { const r = n.replace(/^(xalet-refugi|xalet|refugi|refugio|refuge|rifugio|cabane|g[iî]te(?: d'[eé]tape)?)\s+/i, '').replace(/^(des|du) /i, 'de '); return 'des ' + (/^(d'|de |del |dels )/i.test(r) ? r : /^[aeiouhàèéíòóú]/i.test(r) ? "d'" + r : 'de ' + r); };
function renderSugg() {
  pintaFiltres(); if (ID.t !== 'cims') return carregaIdees(); pintaIdees();
  if (!AV.data && !st.sgAv && esHivern()) { st.sgAv = true; loadAllaus().then(() => { if (curPanel() === 'sugg') renderSugg(); }).catch(() => {}); }
  const PM = ambPerill() && AV.data && AV.rings ? +idPerill() : 0; let am = 0, sb = 0;
  const LS = PM ? st.sugg.filter(({p}) => { const z = suggestRegion(p.lat, p.lon), b = z && (z.inside || z.km < 3) && AV.data[z.x.r.id]; if (b && b.max >= 0 && b.max <= PM) return true; am++; if (!b || b.max < 0) sb++; return false; }) : st.sugg;
  const NT = [st.sMode !== 'bici' && LS.some(x => refugiProp(x.p)) ? 'Desnivell i km en línia recta des del refugi més proper.' : '', PM ? notaPerill(am, sb).replace('amagades', 'amagats').replace('amagada', 'amagat') : ''].filter(Boolean); $('#suggNota').hidden = !NT.length; $('#suggNota').innerHTML = NT.join(' ');
  $('#suggList').innerHTML = LS.length ? LS.map(({p, near}) => {
      const gm = st.sMode === 'esqui' ? 'peu' : st.sMode, g = p.lists.map(l => st.groups.get(l)).find(g => g && g.mode === gm), h = refugiProp(p);
      const z = AV.data && AV.rings && st.sMode !== 'bici' ? suggestRegion(p.lat, p.lon) : null, x = z && (z.inside || z.km < 3) ? z.x : null, b = x && AV.data[x.r.id], av = b && b.max >= 0 && (b.max > 0 || esHivern()) ? nivQ(b.max) : x && esHivern() ? nivQ(-1) : '';
      const why = [st.sScope === 'prop' && h && near != null ? txtKm(near) + (LLOC.p ? ' d\'aquí' : '') : '', g && (st.sScope === 'reptes' || !h) ? esc(g.curt || g.nom) : '', h ? `↑ ${fmtN(p.ele - h.p.ele)} m · ${fmtN(h.d / 1000, 1)} km <span>${esc(desDe(h.p.name))}</span>` : near != null && st.sScope === 'prop' ? `${txtKm(near)}${LLOC.p ? ' d\'aquí' : ''}` : near != null ? (near < .1 ? 'hi has passat a tocar' : `a ${near < 1 ? Math.round(near * 20) * 50 + ' m' : fmtN(near, 1) + ' km'} d'una ruta teva`) : '', !g && !h && near == null ? (p.k === 'c' && SUB[p.sub] ? 'Coll ' + SUB[p.sub] : KIND[p.k]) : ''].filter(Boolean).join(' · ');
      return `<li data-pk="${esc(p.id)}">${rowIcon(p, NONE)}<div><div class="nm"><span>${esc(p.name)}</span>${p.ele ? `<em>${fmtN(p.ele)} m</em>` : ''}</div><div class="why">${why}</div></div><div class="rt">${av}</div></li>`;
    }).join('') : '<li class="empty">Res amb aquest filtre. Mou el mapa o canvia\'l.</li>';
}

/* ---------- rutes ---------- */
function buildYears() {
  const ys = [...new Set(st.tracks.map(t => t.year))].sort().reverse();
  if (st.year !== 'tot' && !PERIODS[st.year] && st.year !== 'rang' && !ys.includes(st.year)) st.year = 'tot';
  const o = (v, l) => `<option value="${esc(v)}"${v === st.year ? ' selected' : ''}>${esc(l)}</option>`;
  $('#year').innerHTML = o('tot', 'Sempre') + Object.entries(PERIODS).map(([k, [l]]) => o(k, l)).join('') + o('rang', 'Entre dues dates…') + ys.map(y => o(y, y)).join('');
  $('#dRange').hidden = st.year !== 'rang';
}
/* ---------- fetes ---------- */
const MET = {up: ['Pujada', 'm'], km: ['Distància', 'km'], n: ['Sortides', ''], h: ['Hores', 'h']};
const metDe = (t, k) => k === 'up' ? t.gain || 0 : k === 'km' ? (t.dist || 0) / 1000 : k === 'n' ? 1 : (t.mt || 0) / 3600;
const MESOS = ['gener', 'febrer', 'març', 'abril', 'maig', 'juny', 'juliol', 'agost', 'setembre', 'octubre', 'novembre', 'desembre'];
function pintaBarres(list) {
  const te = st.tracks.some(t => t.mt), M = Object.keys(MET).filter(k => k !== 'h' || te); let k = ls.get('metrica', 'up'); if (!M.includes(k)) k = 'up';
  $('#bMet').innerHTML = `${MET[k][0]}${UI.avall}`; $('#bMet').onclick = () => { ls.set('metrica', M[(M.indexOf(k) + 1) % M.length]); renderRoutes(); };
  const any = /^\d{4}$/.test(st.year), B = new Map(), clau = t => any ? (t.date || '').slice(5, 7) : st.year === 'tot' ? (t.date || '').slice(0, 4) : (t.date || '').slice(0, 7);
  if (any) for (let i = 1; i <= 12; i++) B.set(String(i).padStart(2, '0'), 0);
  else { const ks = list.map(clau).filter(Boolean).sort(); if (ks.length) { if (st.year === 'tot') for (let y = +ks[0]; y <= +ks[ks.length - 1]; y++) B.set(String(y), 0); else { let [y, m] = ks[0].split('-').map(Number); for (let i = 0; i < 24; i++) { const q = y + '-' + String(m).padStart(2, '0'); B.set(q, 0); if (q === ks[ks.length - 1]) break; if (++m > 12) { m = 1; y++; } } } } }
  for (const t of list) { const c = clau(t); if (B.has(c)) B.set(c, B.get(c) + metDe(t, k)); }
  const max = Math.max(1e-6, ...B.values()), ara = today(), act = any ? (st.year === ara.slice(0, 4) ? ara.slice(5, 7) : '') : st.year === 'tot' ? ara.slice(0, 4) : ara.slice(0, 7), et = c => any ? MESOS[+c - 1][0].toUpperCase() : st.year === 'tot' ? (B.size > 9 ? '’' + c.slice(2) : c) : MESOS[+c.slice(5) - 1].slice(0, 3);
  $('#barres').innerHTML = B.size > 1 ? [...B].map(([c, v]) => `<button type="button" data-bar="${c}" class="${c === act ? 'act' : ''}" aria-label="${any ? MESOS[+c - 1] : c}: ${fmtN(v, k === 'km' || k === 'h' ? 0 : 0)} ${MET[k][1]}"><i style="height:${v ? Math.max(4, Math.round(62 * v / max)) : 2}px"${v ? '' : ' class="zero"'}></i><span>${et(c)}</span></button>`).join('') : '';
  const ys = ['tot', ...new Set(st.tracks.map(t => t.year).filter(y => /^\d{4}$/.test(y)).sort())], i = ys.indexOf(st.year); $('#yPrev').disabled = $('#yNext').disabled = ys.length < 2;
  const va = d => { st.year = ys[i < 0 ? ys.length - 1 : (i + d + ys.length) % ys.length]; $('#year').value = st.year; $('#year').onchange({target: $('#year')}); }; $('#yPrev').onclick = () => va(-1); $('#yNext').onclick = () => va(1);
}
{ const R = $('.resum'); let x0 = null, y0 = 0; R.addEventListener('touchstart', e => { x0 = e.touches[0].clientX; y0 = e.touches[0].clientY; }, {passive: true}); R.addEventListener('touchend', e => { if (x0 == null) return; const t = e.changedTouches[0], dx = t.clientX - x0; x0 = null; if (Math.abs(dx) > 50 && Math.abs(dx) > 1.6 * Math.abs(t.clientY - y0)) { tic(); $(dx < 0 ? '#yNext' : '#yPrev').click(); } }, {passive: true}); }
$('#barres').onclick = e => { const b = e.target.closest('[data-bar]'); if (!b) return; const c = b.dataset.bar; if (st.year === 'tot') { st.year = c; $('#year').value = c; $('#year').onchange({target: $('#year')}); return; } const k = c.length === 2 ? st.year + '-' + c : c; st.routeLimit = 3000; renderRoutes(); const h = $(`#routeList [data-mes="${k}"]`); if (h) h.scrollIntoView({block: 'start', behavior: 'smooth'}); };
// silueta i cims de cada activitat: els calcula el fil de fons, els de la llista que es veu primer, i es desen
const MINI = {m: null, cua: new Set(), on: false};
const miniK = t => (t.dist || 0) + (t.lowres ? 'l' : '');
async function minis() {
  if (!MINI.m) MINI.m = new Map(Object.entries((await DB.get('minis').catch(() => null)) || {})); pintaMinis();
  if (MINI.on) return; MINI.on = true; let nous = 0;
  try {
    for (;;) {
      const L = $$('#routeList li[data-id]').map(l => st.meta.get(l.dataset.id)).filter(t => t && (MINI.m.get(t.id) || [])[0] !== miniK(t)).slice(0, 16); if (!L.length || curPanel() !== 'rutes') break;
      const r = await ask('minis', {ids: L.map(t => t.id)}); for (const t of L) MINI.m.set(t.id, [miniK(t), ...(r[t.id] || ['', 0])]); nous += L.length; pintaMinis(); await new Promise(q => setTimeout(q, 30));
    }
  } catch (e) {} MINI.on = false; if (nous) DB.set('minis', Object.fromEntries([...MINI.m].filter(([id]) => st.meta.has(id)))).catch(() => {});
}
function pintaMinis() { for (const l of $$('#routeList li[data-id]:not([data-ok])')) { const q = MINI.m.get(l.dataset.id), t = st.meta.get(l.dataset.id); if (!q || !t || q[0] !== miniK(t)) continue; l.dataset.ok = 1; if (q[1]) l.querySelector('.sil').innerHTML = `<svg viewBox="0 0 44 44"><path d="${q[1]}"/></svg>`; if (q[2]) l.querySelector('.rt').innerHTML = `<span class="ncim">▲ ${q[2]}</span>`; } }
function renderRoutes() {
  const q = nzs(st.actQ || ''), list = q ? visibleTracks().filter(t => nzs(t.name || '').includes(q) || (t.date || '').includes(st.actQ)) : visibleTracks(); let km = 0, dp = 0, low = 0;
  for (const t of list) { km += (t.dist || 0) / 1000; dp += t.gain || 0; if (t.lowres) low++; }
  $('#routesSum').innerHTML = [[fmtN(list.length), list.length === 1 ? 'sortida' : 'sortides'], [fmtN(km), 'km'], [fmtN(dp), 'm']].map(([a, b]) => `<div><b>${a}</b> <small>${b}</small></div>`).join('');
  $('#routesLow').hidden = !low; $('#routesLow').textContent = low ? `${fmtN(low)} encara amb el traç simplificat de Strava` : '';
  pintaBarres(list);
  const li = t => `<li data-id="${esc(t.id)}" class="${t.id === st.sel ? 'sel' : ''}"><span class="sil">${ICON[t.mode] || ICON.bici}</span>
      <div><div class="nm">${esc(t.name)}</div><div class="mt">${[t.date ? DW.format(new Date(t.date + 'T12:00')) : '', fmtN(t.dist / 1000, 1) + ' km', t.gain ? '↑ ' + fmtN(t.gain) + ' m' : ''].filter(Boolean).join(' · ')}</div></div><div class="rt"></div></li>`;
  // per mesos, amb el total de cada mes
  const M = new Map(); for (const t of list) { const k = (t.date || '').slice(0, 7); let m = M.get(k); if (!m) M.set(k, m = {L: [], km: 0, up: 0}); m.L.push(t); m.km += (t.dist || 0) / 1000; m.up += t.gain || 0; }
  const any = /^\d{4}$/.test(st.year), UL = $('#routeList'), it = M.entries(); let k, m, a = 0;
  const cap = () => { const nom = k ? (any ? DM : DMY).format(new Date(k + '-15T12:00')).replace(' del ', ' ').replace(' de ', ' ') : 'Sense data'; return `<li class="mesg" data-mes="${esc(k)}"><h3><b>${esc(nom[0].toUpperCase() + nom.slice(1))}</b><span>${fmtN(m.km)} km · ↑ ${fmtN(m.up)} m</span></h3><ul class="list">`; };
  // n activitats més, a continuació de les que ja hi ha
  const mes = n => { let h = '', ult = a && m ? UL.lastElementChild.lastElementChild : null; while (n > 0) { if (!m || a >= m.L.length) { const x = it.next(); if (x.done) { m = null; break; } [k, m] = x.value; a = 0; h += cap(); const L = m.L.slice(0, n); h += L.map(li).join('') + '</ul></li>'; a = L.length; n -= L.length; } else { const L = m.L.slice(a, a + n); ult.insertAdjacentHTML('beforeend', L.map(li).join('')); a += L.length; n -= L.length; } } if (h) UL.insertAdjacentHTML('beforeend', h); };
  UL.innerHTML = ''; if (st.rObs) st.rObs.disconnect();
  if (!list.length) UL.innerHTML = `<li class="buit">${st.tracks.length ? 'Cap activitat amb aquest filtre.' : '<b>Encara no hi ha res</b><div class="buit2"><button type="button" class="btn primary block" data-bstrava>Connecta Strava</button><button type="button" class="btn block" data-brell>Garmin, Suunto o Coros</button><button type="button" class="btn block" data-bfitx>Afegeix fitxers o un zip</button></div>'}</li>`;
  else {
    mes(st.routeLimit); let fets = st.routeLimit;
    if (fets < list.length) { const fi = $('#routeFi') || UL.insertAdjacentElement('afterend', Object.assign(document.createElement('div'), {id: 'routeFi'})); st.rObs = new IntersectionObserver(e => { if (!e.some(x => x.isIntersecting)) return; mes(60); fets += 60; st.routeLimit = fets; minis(); if (fets >= list.length) st.rObs.disconnect(); else { st.rObs.unobserve(fi); st.rObs.observe(fi); } }, {root: body, rootMargin: '900px 0px'}); st.rObs.observe(fi); }
  }
  minis();
}
$('#p-rutes').addEventListener('click', async e => {
  if (e.target.closest('[data-pick]')) { $('#rMes').hidden = true; return $('#file').click(); }
  if (e.target.closest('#rBusca')) { const b = $('#rSrch'); b.hidden = !b.hidden; if (b.hidden) { if (st.actQ) { st.actQ = ''; $('#actQ').value = ''; renderRoutes(); } } else $('#actQ').focus(); $('#rBusca').classList.toggle('on', !b.hidden); return; }
  if (e.target.closest('#rAfegeix')) { $('#rMes').hidden = !$('#rMes').hidden; $('#rAfegeix').setAttribute('aria-expanded', !$('#rMes').hidden); return; }
  if (e.target.closest('[data-brell]')) { $('#rMes').hidden = true; st.aj = 'rellotges'; setTab('ajustos'); setSheet(ample() ? 'mig' : 'ple'); return; }
  if (e.target.closest('[data-bstrava]')) { st.aj = 'strava'; setTab('ajustos'); setSheet(ample() ? 'mig' : 'ple'); return; }
  if (e.target.closest('[data-bfitx]')) { $('[data-pick]').click(); return; }
  if (e.target.closest('[data-svara]')) { $('#rMes').hidden = true; toast('Mirant a Strava…', 0); return syncStrava(true); }
  const g = e.target.closest('[data-grava]'); if (g) { $('#rMes').hidden = true; if (st.follow) return toast(st.follow.lliure ? 'Ja s\'està gravant' : 'Ja s\'està gravant, amb la ruta que segueixes', 3000); ls.set('recMode', g.dataset.grava); return startFollow(null); }
  const li = e.target.closest('li[data-id]'); if (li) selectTrack(li.dataset.id, true);
});
document.addEventListener('click', e => { const li = e.target.closest('#p-reptes li[data-pk], #suggList li[data-pk]'); if (li) openPeak(li.dataset.pk, true); });

/* ---------- rutes per fer ---------- */
const senseTmp = p => Object.fromEntries(Object.entries(p).filter(([k]) => k[0] !== '_')), savePlans = () => DB.set('plans', st.plans.map(senseTmp));
const VERSIO = 130;
if (ls.get('llengua', null) == null) ls.set('llengua', LLENGUA);
// les rutes que només són en carpetes arxivades
const arxPl = () => { const S = new Set(); for (const l of st.ulists) if (l.arx) for (const i of l.items) if (i.t === 'pl') S.add(i.id); if (S.size) for (const l of st.ulists) if (!l.arx) for (const i of l.items) S.delete(i.id); return S; };
const perFer = () => { const A = arxPl(); return st.plans.filter(p => !p.fet && !A.has(p.id)); };
const planById = id => st.plans.find(p => p.id === id);
const newId = () => 'p' + Date.now().toString(36) + Math.random().toString(36).slice(2, 5);
const fmtMB = b => b >= 1e9 ? fmtN(b / 1e9, 1) + ' GB' : fmtN(b / 1e6, b < 1e7 ? 1 : 0) + ' MB';
/* ---------- temps a la teva mida ----------
   Hores = a·km + b·(0,75·pujada + 0,25·baixada). La a i la b surten de les teves sortides (temps en moviment); si n'hi ha poques, el mètode suís de sempre.
   El repartiment 75/25 és el de la regla de Naismith i Langmuir: baixar per on és dret també cansa, però un terç del que costa pujar. */
/* Què és cada ruta: caminant o corrent, esquí de muntanya o alpí. La base (peu, esqui, bici) és la mateixa per a mapes i camins; el que canvia és el temps */
const MENA = {peu: {m: 'peu', n: 'Caminant'}, corre: {m: 'peu', n: 'Corrent'}, esqui: {m: 'esqui', n: 'Esquí de muntanya', c: 'Muntanya'}, pistes: {m: 'esqui', n: 'Esquí alpí', c: 'Alpí'}, bici: {m: 'bici', n: 'Bici'}};
const menaDe = o => o ? MENA[o.sub] && MENA[o.sub].m === o.mode ? o.sub : o.mode : 'peu';
const posaMena = (o, k) => { o.mode = MENA[k].m; if (k === o.mode) delete o.sub; else o.sub = k; };
const RITME = {}, MINIM = 8, RKS = ['peu', 'corre', 'trail', 'esqui', 'pistes', 'bici'];
// corrent o caminant? El que hagis dit tu; si no, el tipus que porta la sortida, i si no en porta, la velocitat un cop descomptat el que costa pujar
function corrent(m) { if (m.corr != null) return !!m.corr; const k = m.kind || ''; if (/run|corr|carrera|cursa|footing|jogg|trail|course|lauf/i.test(k)) return true; if (/hik|walk|camin|senderis|excursi|trek|marxa|randonn|alpin|mountaineer|raquet|snowshoe/i.test(k)) return false; const h = m.mt / 3600; return m.dist / 1000 / Math.max(.2 * h, h - (m.gain || 0) / 900) > 6.8; }
// córrer per muntanya no és córrer per asfalt: compta com a trail si la sortida ho diu o si puja més de 15 m per km
const COSTA = 15, esTrail = m => /trail/i.test(m.kind || '') || m.dist > 0 && (m.gain || 0) / (m.dist / 1000) >= COSTA;
const menaAct = m => m.mode !== 'peu' ? m.mode : !corrent(m) ? 'peu' : esTrail(m) ? 'trail' : 'corre';
const meuR = k => ls.get('ritmeOn', true) && RITME[k] || null;
const quinR = (km, up, k) => { if (k !== 'corre' && k !== 'trail') return k; const a = k === 'trail' || km > 0 && up / km >= COSTA ? 'trail' : 'corre', b = a === 'trail' ? 'corre' : 'trail'; return meuR(a) || !meuR(b) ? a : b; };
function hoursFor(km, up, k, dn) {
  k = quinR(km, up, k); const q = meuR(k) || {corre: {a: .1, b: .0016}, trail: {a: .125, b: .002}, pistes: {a: .05, b: .0005}}[k];
  if (q) return q.a * km + q.b * (.75 * up + .25 * (dn ?? up));
  if (k === 'bici') return km / 18 + up / 900;
  const a = km / 4, b = up / 400; return Math.max(a, b) + Math.min(a, b) / 2;
}
const parades = k => meuR(k)?.par || ({peu: 1.2, esqui: 1.2, corre: 1.05, trail: 1.08, pistes: 1.4}[k] || 1.1);
/* El temps surt sempre com una forquilla: on han caigut la majoria de les teves sortides (6 de cada 10) respecte del que tocava. Sense prou sortides, de −15 % a +25 % */
const marge = k => { const q = meuR(k); return q ? [q.lo, q.hi] : k === 'pistes' ? [.7, 1.4] : [.85, 1.25]; };
function forquilla(h, k, f = 1) {
  if (!isFinite(h)) return '—'; const [a, b] = marge(k), m = h * 60, x = m * (1 - (1 - a) * f), y = m * (1 + (b - 1) * f), p = y < 150 ? 5 : y < 420 ? 10 : 15;
  let u = Math.max(5, Math.round(x / p) * p), v = Math.round(y / p) * p; if (v <= u) v = u + p; const t = q => q < 60 ? q + ' min' : `${Math.floor(q / 60)} h${q % 60 ? ' ' + String(q % 60).padStart(2, '0') : ''}`;
  return v < 60 ? `${u}–${v} min` : `${t(u)} – ${t(v)}`;
}
const tempsR = (km, up, k, dn) => forquilla(hoursFor(km, up, k, dn), quinR(km, up, k));
const tempsTxt = (km, up, k) => tempsR(km, up, k) + (k === 'corre' ? ' corrent' : k === 'pistes' ? ' (alpí)' : '');
// ajust robust: cada sortida compta en proporció (errors relatius), les estranyes pesen poc i les dels dos últims anys pesen el doble
function calcRitme() {
  for (const k of Object.keys(RITME)) delete RITME[k];
  const ara = Date.now(), pv = PV(), tot = {}; for (const k of RKS) tot[k] = [];
  for (const m of st.meta.values()) {
    const k = menaAct(m); if (pv[m.id] && pv[m.id].gr > 1) continue; if (!tot[k] || !m.mt || !(m.dist > 2000)) continue;
    const h = m.mt / 3600, km = m.dist / 1000, up = m.gain || 0; if (h < (k === 'corre' || k === 'trail' ? .3 : .4) || km / h > {bici: 45, peu: 7.5, corre: 21, trail: 21, esqui: 14, pistes: 60}[k]) continue;
    tot[k].push({h, km, u: up / 100, w0: ara - Date.parse(m.date) < 63e9 ? 1 : .5, par: m.et > m.mt ? m.et / m.mt : 1});
  }
  for (const k of RKS) {
    let L = tot[k]; const n = L.length, altre = k === 'corre' ? 'trail' : k === 'trail' ? 'corre' : null;
    // poques de trail (o d'asfalt): s'hi afegeixen les altres, amb poc pes
    if (altre && n >= 3 && n < MINIM && n + tot[altre].length >= MINIM) L = [...L, ...tot[altre].map(x => ({...x, w0: x.w0 * .15, alt: 1}))];
    if (L.length < MINIM) { if (n) RITME['_' + k] = {n}; continue; }
    const d = {peu: [.25, .25], corre: [.1, .16], trail: [.125, .2], esqui: [.2, .25], pistes: [.05, .05], bici: [.055, .11]}[k]; let a = d[0], b = d[1];
    for (let it = 0; it < 25; it++) {
      // una mica d'ancoratge als valors de sempre, per si totes les teves sortides s'assemblen
      let A = 1.5 / d[0] ** 2, B = 0, C = 1.5 / d[1] ** 2, P = 1.5 / d[0], Q = 1.5 / d[1];
      for (const x of L) { const e = (a * x.km + b * x.u - x.h) / x.h, w = x.w0 * Math.min(1, .2 / Math.max(1e-6, Math.abs(e))), p = x.km / x.h, q = x.u / x.h; A += w * p * p; B += w * p * q; C += w * q * q; P += w * p; Q += w * q; }
      const z = A * C - B * B; let na = (P * C - Q * B) / z, nb = (Q * A - P * B) / z; na = Math.max(d[0] * .4, Math.min(d[0] * 2, na)); nb = Math.max(d[1] * .4, Math.min(d[1] * 2, nb));
      if (Math.abs(na - a) + Math.abs(nb - b) < 1e-5) break; a = na; b = nb;
    }
    const J = L.filter(x => !x.alt), R = J.map(x => x.h / (a * x.km + b * x.u)).sort((p, q) => p - q), par = J.map(x => x.par).sort((p, q) => p - q), qt = f => { const i = f * (R.length - 1), j = Math.floor(i); return R[j] + (i - j) * ((R[j + 1] ?? R[j]) - R[j]); }, s = J.length / (J.length + 6);
    RITME[k] = {a, b: b / 100, n: J.length, lo: Math.max(.65, Math.min(.96, s * qt(.2) + (1 - s) * .85)), hi: Math.max(1.05, Math.min(1.6, s * qt(.8) + (1 - s) * 1.25)), par: Math.max(1.03, Math.min(1.7, par[par.length >> 1]))};
  }
}
const RNOM = {peu: 'Caminant', corre: 'Corrent, pla', trail: 'Corrent, muntanya', esqui: 'Esquí de muntanya', pistes: 'Esquí alpí', bici: 'Bici'};
const ritmeTxt = () => RKS.filter(k => RITME[k]).map(k => { const q = RITME[k], mm = h => h * 60, pu = `100 m ↑ en ${fmtN(mm(q.b * 100 * .75))} min`; return `<li><b>${RNOM[k]}</b><span>${k === 'pistes' ? `${fmtN(1 / q.a)} km/h de mitjana` : k === 'bici' ? `${fmtN(1 / q.a)} km/h al pla · ${pu}` : `1 km al pla, ${fmtN(mm(q.a), k === 'corre' || k === 'trail' ? 1 : 0)} min · ${pu}`} · parades, +${fmtN((q.par - 1) * 100)} %</span><small>${fmtN(q.n)} sortides · la majoria, entre −${fmtN((1 - q.lo) * 100)} % i +${fmtN((q.hi - 1) * 100)} %</small></li>`; }).join('');
$('#rCinc').innerHTML = Object.entries(MENA).map(([k, q]) => `<button type="button" class="btn" data-grava="${k}" aria-label="${q.n}">${ICON[k]}<span>${q.c || q.n}</span></button>`).join('');
const fmtH = h => { if (!isFinite(h)) return '—'; const m = Math.round(h * 60 / 5) * 5; return m < 60 ? m + ' min' : `${Math.floor(m / 60)} h${m % 60 ? ' ' + String(m % 60).padStart(2, '0') : ''}`; };
$('#planFile').onchange = e => { const f = [...e.target.files]; e.target.value = ''; addPlanFiles(f); };
async function addPlanFiles(files) {
  if (!files.length) return;
  toast('Llegint…', 0);
  try {
    for (const f of files.filter(f => /\.zip$/i.test(f.name))) { const j = await ask('llegeixCarp', {f}).catch(() => null); if (j) await rebCarp(j); else toast('Aquest zip no és una carpeta de rutes', 4000); } files = files.filter(f => !/\.zip$/i.test(f.name)); if (!files.length) return;
    const r = await ask('parsePlan', {files}), ok = r.filter(x => !x.bad);
    for (const x of ok) st.plans.unshift({id: newId(), name: x.name, mode: x.mode, polys: [x.poly], km: x.dist / 1000, up: x.gain, hasEle: x.hasEle, wpts: x.wpts, at: today(), src: 'GPX importat', ...(x.sub ? {sub: x.sub} : {})});
    let nC = ''; for (const p of st.plans.slice(0, ok.length).reverse()) nC = aCarpeta(p.id); await savePlans(); requestCovers(); invalidate('perfer'); if (ok.length > 1 && nC) carpEnquadra();
    const tx = [ok.length && `${ok.length} ${ok.length === 1 ? 'ruta afegida' : 'rutes afegides'} a «${nC || 'Per fer'}»`, r.length - ok.length && `${r.length - ok.length} no s'han pogut llegir`].filter(Boolean).join(' · ') || 'Cap ruta', ids = st.plans.slice(0, ok.length).map(p => p.id).reverse(); if (ok.length) desatA(tx, nC, l => { posaCarpeta(ids, l); renderPlans(); }); else toast(tx, 5000);
    if (ok.length === 1) openPlan(st.plans[0].id);
  } catch (err) { toast('Error llegint la ruta: ' + err.message, 6000); }
}
async function planFromTrek(g) {
  const ex = st.plans.find(p => p.from === g.id); if (ex) { if (ex.fet) { delete ex.fet; ex.pend = 1; await savePlans(); } openPlan(ex.id); return; }
  const geo = await fetch('data/travesses/' + g.id + '.json').then(r => r.json());
  const pl = {id: newId(), name: g.nom, mode: 'peu', polys: geo.polys, km: g.geo.km, up: g.geo.up, hasEle: !!geo.ele, wpts: groupStats(g).items.map(p => [p.name, p.lat, p.lon]), at: today(), src: geo.src || '', from: g.id};
  st.plans.unshift(pl); await savePlans(); requestCovers(); invalidate('reptes'); openPlan(pl.id);
}
/* ---------- parte d'allaus d'avui sobre les rutes de «Per fer» ---------- */
// zones del butlletí que travessa cada ruta, amb la cota mínima i màxima de la ruta dins de cada zona
function planZones(pl) {
  if (!AV.rings) return [];
  if (pl._avz) return pl._avz;
  const z = {};
  for (const s of pl.polys || []) { const c = RIC.decode3(s); for (let i = 0; i < c.length; i += 2) { const [la, lo, e] = c[i], x = regionAt(la, lo); if (!x) continue; const o = z[x.r.id] || (z[x.r.id] = {r: x.r, lo: 9e9, hi: -9e9}); if (e != null) { o.lo = Math.min(o.lo, e); o.hi = Math.max(o.hi, e); } } }
  return (pl._avz = Object.values(z));
}
function planAval(pl) {
  if (!AV.data || !AV.rings) return null;
  let best = null; const falta = [];
  for (const {r, lo, hi} of planZones(pl)) {
    const b = AV.data[r.id]; if (!b || b.max < 0) { falta.push(r); continue; }
    const H = hi > -9e9 ? hi : 9e9, Lo = lo < 9e9 ? lo : -9e9;
    const v = b.rr && b.rr.length ? Math.max(0, ...b.rr.filter(x => (x.lo == null || H >= x.lo - 100) && (x.hi == null || Lo <= x.hi + 100)).map(x => x.v)) : b.max;
    if (!best || v > best.v) best = {v, r, b};
  }
  if (best) best.falta = falta;
  return best || (falta.length ? {v: -1, r: falta[0], b: null, falta} : null);
}
// la capçalera del perill d'allaus de la llista: només a l'hivern i si alguna ruta passa per una zona amb butlletí
const esHivern = () => [10, 11, 0, 1, 2, 3, 4].includes(new Date().getMonth());
const avRutes = () => !!AV.data && perFer().some(p => { const a = planAval(p); return a && (a.v > 0 || esHivern()); });
const capAv = () => avRutes() ? `<div class="avcap"><span>Perill d'allaus a cada ruta</span>${avTabs()}</div>` : '';
function avRuta(p) {   // a la dreta de cada ruta: el nivell (es toca per veure'n els problemes)
  const a = planAval(p); if (!a || (a.v < 1 && (!esHivern() || p.mode === 'bici'))) return '';
  return a.v > 0 ? `<button type="button" class="avn" data-avx="${esc(p.id)}" aria-expanded="${st.avx === p.id}" aria-label="Perill d'allaus ${a.v}: mostra els problemes">${nivQ(a.v)}</button>` : `<button type="button" class="avn" data-avx="${esc(p.id)}" aria-expanded="${st.avx === p.id}">${nivQ(-1)}</button>`;
}
const avDet = a => `${a.b ? `<p><b>${esc(AVN[a.v].split(' · ')[1])}</b> a les altituds de la ruta · ${esc(a.r.name)}</p>${probsHtml(a.b)}` : ''}${(a.falta || []).length ? `<p class="fav"><b>Sense butlletí vàlid per ${avNom(AV.date)}:</b> ${esc(ambI(a.falta.map(r => r.name)))}. No vol dir que no hi hagi perill.</p>` : ''}<button type="button" class="btn block" data-avr="${esc(a.r.id)}">Obre el butlletí</button>`;
/* ---------- carpetes de «Per fer» ----------
   Una carpeta és una llista (st.ulists) amb carp: true. Les llistes de Reptes que tenen rutes també s'hi veuen.
   Oberta, totes les seves rutes surten alhora al mapa, cadascuna amb el color i el número que té a la llista. */
const CCOL = ['#ff5a4f', '#3da5ff', '#ff9f1c', '#b98aff', '#22cfae', '#ff7dbd', '#b4dc2a', '#d9a273'];
// l'ordre és el teu, si les has arrossegat (les noves, a dalt); si no, les últimes que has fet servir
const arxs = () => st.ulists.filter(l => l.arx).sort((a, b) => b.arx.localeCompare(a.arx));
const carps = () => { const L_ = st.ulists.filter(l => !l.arx && (l.carp || l.items.some(i => i.t === 'pl'))), o = st.ordre.carps; if (!o) return recents(L_); const p = new Map(o.map((x, i) => [x, i])); return L_.sort((a, b) => (p.has(a.id) ? p.get(a.id) : -1) - (p.has(b.id) ? p.get(b.id) : -1)); };
const solts = () => { const S = new Set(carps().flatMap(l => l.items.filter(i => i.t === 'pl').map(i => i.id))); return perFer().filter(p => !S.has(p.id)); };
const carpOn = () => !st.carp ? null : st.carp === '*' ? {id: '*', nom: 'Sense carpeta', items: solts().map(p => ({t: 'pl', id: p.id})), amaga: st.carpAm = st.carpAm || []} : carps().find(l => l.id === st.carp) || arxs().find(l => l.id === st.carp) || null;
const carpAra = () => { const l = tab === 'perfer' ? carpOn() : null; return l && l.id !== '*' && !l.arx ? l : null; };   // on va el que facis de nou
const carpItems = l => { const R = []; for (const it of l.items) { const o = it.t === 'pl' ? planById(it.id) : it.t === 'p' ? st.pts.get(it.id) : it.t === 'id' ? it.x : null; if (o && !(it.t === 'pl' && o.fet && !l.arx)) R.push({t: it.t, id: it.id, o, n: R.length + 1, col: CCOL[R.length % CCOL.length]}); } return R; };
function aCarpeta(id) { const l = carpAra(); if (!l) return ''; if (!ulHas(l, 'pl', id)) { l.items.push({t: 'pl', id}); saveUL(); } return l.nom; }
function posaCarpeta(ids, l) { for (const c of [...carps(), ...arxs()]) if (c.carp && c !== l) c.items = c.items.filter(i => !(i.t === 'pl' && ids.includes(i.id))); if (l) { for (const id of ids) if (!ulHas(l, 'pl', id)) l.items.push({t: 'pl', id}); l.us = Date.now(); } saveUL(); invalidate('reptes', 'perfer'); }
const recents = L_ => [...L_].sort((a, b) => (b.us || 0) - (a.us || 0));
// les carpetes amb l'ull obert es queden al mapa, encara que no hi siguis a dins. Amb més d'una, cada carpeta té un color
const CM = () => st.carpMap || (st.carpMap = new Set(ls.get('carpMap', [])));
// les rutes sense carpeta amb l'ull obert fan com una carpeta més, «~»
const SOLV = () => st.solMap || (st.solMap = new Set(ls.get('solMap', [])));
const solVista = () => { const S = solts(), items = S.filter(p => SOLV().has(p.id)).map(p => ({t: 'pl', id: p.id})); return items.length ? [{id: '~', nom: 'Sense carpeta', items}] : []; };
const mapaVista = () => [...carps().filter(l => CM().has(l.id)), ...solVista()];
const carpVista = () => { if (st.follow) return []; const l = tab === 'perfer' ? carpOn() : null; return l ? [l] : mapaVista(); };
const carpCol = l => { const V = mapaVista(), i = V.findIndex(x => x.id === l.id); return V.length > 1 && i >= 0 ? CCOL[i % CCOL.length] : ''; };
const CP = {ly: L.layerGroup().addTo(map), k: '', sel: null, R: [], M: [], fluix: false, LL: new WeakMap()};
const cpLin = p => { let a = CP.LL.get(p.polys); if (!a) CP.LL.set(p.polys, a = (p.polys || []).map(s => RIC.decode3(s).map(q => [q[0], q[1]])).filter(q => q.length)); return a; };
const carpVist = V => { const S = new Set(); return V.flatMap(l => carpItems(l).filter(x => !(l.amaga || []).includes(x.id) && !S.has(x.t + x.id) && S.add(x.t + x.id)).map(x => ({...x, l, col: V.length > 1 ? carpCol(l) : x.col}))); };
function carpPinta() {
  const V = carpVista(), fluix = !!(st.plan || PL.on || VO.on || st.sel || st.focus || ID.sel || tab === 'perfer' && st.pfView === 'idees'), I = V.length ? carpVist(V).filter(x => x.id !== st.plan) : [];
  const k = JSON.stringify([fluix, CP.sel, I.map(x => [x.id, x.n, x.col, x.o.km, x.o.polys && x.o.polys.length])]);
  if (k === CP.k) return; CP.k = k; CP.fluix = fluix; CP.ly.clearLayers(); CP.R = []; CP.M = []; const pos = [];
  for (const x of [...I].sort((a, b) => (a.id === CP.sel) - (b.id === CP.sel))) {
    const s = x.id === CP.sel; let q = null;
    if (x.t === 'pl') {
      const P = cpLin(x.o); if (!P.length) continue; const T = P.flat(), bb = L.latLngBounds(T); CP.R.push({x, P, bb});
      L.polyline(P, {color: '#0b0f13', weight: s ? 9 : 6.5, opacity: fluix ? .25 : .6, interactive: false}).addTo(CP.ly);
      L.polyline(P, {color: x.col, weight: s ? 5.5 : 3.8, opacity: fluix ? .55 : 1, interactive: false}).addTo(CP.ly);
      L.circleMarker(T[0], {radius: 4, color: '#0b0f13', weight: 1.5, fillColor: '#fff', fillOpacity: fluix ? .5 : 1, interactive: false}).addTo(CP.ly);
      // el número, on no en tapi cap altre
      let m = -1; for (const f of [.5, .38, .62, .25, .75, .9]) { const c = T[Math.floor(f * (T.length - 1))], d = Math.min(.02, ...pos.map(o => Math.hypot(o[0] - c[0], (o[1] - c[1]) * .7))); if (d > m * 1.15) { m = d; q = c; } }
    } else q = x.t === 'p' ? [x.o.lat, x.o.lon] : [x.o.la, x.o.lo];
    pos.push(q); const mk = L.marker(q, {icon: L.divIcon({className: 'cpn' + (s ? ' sel' : ''), html: `<b style="background:${x.col}">${x.n}</b>`, iconSize: [40, 40]}), opacity: fluix ? .6 : 1, interactive: !fluix, zIndexOffset: s ? 900 : 0, keyboard: false}).addTo(CP.ly);
    if (!fluix) mk.on('click', () => carpToca(x, q)); CP.M.push({mk, q, s});
  }
  carpNet();
}
// amb moltes rutes, els números que se superposen s'amaguen fins que t'hi acostes. Les línies hi són sempre
function carpNet() { const A = []; for (const m of [...CP.M].sort((a, b) => b.s - a.s)) { const c = map.latLngToContainerPoint(m.q), ok = m.s || !A.some(o => Math.abs(o.x - c.x) < 21 && Math.abs(o.y - c.y) < 21), e = m.mk.getElement(); if (ok) A.push(c); if (e) e.style.display = ok ? '' : 'none'; } }
map.on('zoomend', carpNet);
{ const neta = lineLayer.clearLayers; lineLayer.clearLayers = function () { requestAnimationFrame(carpPinta); return neta.call(this); }; }   // en obrir o tancar una altra cosa, les carpetes s'esvaeixen o tornen
const carpSub = x => x.t === 'pl' ? [fmtN(x.o.km, 1) + ' km', x.o.up ? '↑ ' + fmtN(x.o.up) + ' m' : '', tempsTxt(x.o.km, x.o.up || 0, menaDe(x.o))].filter(Boolean).join(' · ') : x.t === 'p' ? [KIND[x.o.k], x.o.ele ? fmtN(x.o.ele) + ' m' : ''].filter(Boolean).join(' · ') : ['Idea', x.o.grau, x.o.up && '↑ ' + fmtN(x.o.up) + ' m', x.o.font].filter(Boolean).map(esc).join(' · ');
const carpNom = x => x.t === 'id' ? [x.o.cim, x.o.nom].filter(Boolean).join(' · ') : x.o.name;
function carpObre(x) { map.closePopup(); if (x.t === 'pl') { if (!ample() && sheetState === 'peek') setSheet('mig'); if (tab !== 'perfer') setTab('perfer'); st.pfView = 'plans'; if (x.l) st.carp = x.l.id === '~' ? null : x.l.id; openPlan(x.id); } else if (x.t === 'p') openPeak(x.id, true); else obreIdea(x.o); }
// tocar una ruta al mapa: es ressalta, i se'n veu el nom amb un botó per obrir-la
function carpToca(x, ll) {
  if (x.t === 'pl' && !st.follow) { CP.sel = x.id; carpPinta(); map.closePopup(); if (!ample() && sheetState !== 'peek') setSheet('peek'); tic(); return rmObre(x.o, true); } if (prof.rm) selectTrack(null);
  CP.sel = x.id; carpPinta(); $$('#p-perfer .cpl li').forEach(e => { const s = e.dataset.cpx === x.id; e.classList.toggle('cps', s); if (s && sheetState !== 'peek') e.scrollIntoView({block: 'nearest'}); });
  const el = document.createElement('div'); el.className = 'pp cpp'; el.innerHTML = `<h3>${esc(carpNom(x))}</h3><p class="sub">${carpSub(x)}${carpVista().length > 1 ? '<br>' + esc(x.l.nom) : ''}</p><button type="button" class="btn primary block">Obre</button>`; el.querySelector('button').onclick = () => carpObre(x);
  L.popup({minWidth: 200, maxWidth: 270, offset: [0, -8], closeButton: false}).setLatLng(ll).setContent(el).openOn(map);
}
function carpMapa(e) {
  if (!CP.R.length || CP.fluix) return false; const c = e.containerPoint; let m = 18, r = null;
  const zona = L.latLngBounds(map.containerPointToLatLng([c.x - 18, c.y + 18]), map.containerPointToLatLng([c.x + 18, c.y - 18]));
  for (const {x, P, bb} of CP.R) if (bb.intersects(zona)) for (const t of P) { let a = null; for (const q of t) { const b = map.latLngToContainerPoint(q); if (a && Math.min(a.x, b.x) - 18 < c.x && Math.max(a.x, b.x) + 18 > c.x && Math.min(a.y, b.y) - 18 < c.y && Math.max(a.y, b.y) + 18 > c.y) { const d = L.LineUtil.pointToSegmentDistance(c, a, b); if (d < m) { m = d; r = x; } } a = b; } }
  if (r) { carpToca(r, e.latlng); return true; } if (CP.sel) { CP.sel = null; if (prof.rm && prof.rm.cp) selectTrack(null); carpPinta(); $$('#p-perfer .cps').forEach(e => e.classList.remove('cps')); } return false;
}
function carpEnquadra(V = carpVista()) { const b = L.latLngBounds([]); for (const x of carpVist(V)) { if (x.t === 'pl') for (const t of cpLin(x.o)) for (const q of t) b.extend(q); else b.extend(x.t === 'p' ? [x.o.lat, x.o.lon] : [x.o.la, x.o.lo]); } if (b.isValid()) enquadra(b); }
function obreCarp(id) {
  st.plan = null; st.trek = null; st.focus = null; st.carp = id; st.carpTria = false; CP.sel = null; lineLayer.clearLayers(); map.closePopup(); if (st.sel) selectTrack(null); else if (!st.follow) $('#prof').hidden = true;
  { const l = carps().find(l => l.id === id); if (l) { l.us = Date.now(); saveUL(); } }
  st.pfView = 'plans'; if (tab !== 'perfer') setTab('perfer'); if (!ample() && sheetState !== 'mig') setSheet('mig'); renderPlans(); st.dirty.perfer = false; body.scrollTop = 0; carpEnquadra();
}
const rutaLi = (p, x, y) => { const F = st.follow, c = st.planCover[p.id], off = planRegs(p.id).some(r => r[1].done), a = planAval(p), av = avRuta(p); return `<li data-plan="${esc(p.id)}"${x ? ` data-cpx="${esc(p.id)}" class="${x.am ? 'apag' : ''}${CP.sel === p.id ? ' cps' : ''}"` : ''}>${x ? `<span class="cpd" style="background:${x.col}">${x.n}</span>` : y && y.col ? `<span class="cpd" style="background:${y.col}">${y.n}</span>` : `<span class="ico" style="color:var(--mute)">${ICON[menaDe(p)] || ICON.peu}</span>`}<div><div class="nm">${esc(p.name)}</div><div class="mt">${[[fmtN(p.km, 1) + ' km', p.up ? '↑ ' + fmtN(p.up) + ' m' : ''].filter(Boolean).join(' · ') + cxLi(p), c >= .01 ? Math.round(c * 100) + ' % fet' : '', off ? '<span class="ja">mapa baixat</span>' : '', esbs()[p.id] ? '<span class="falta">canvis sense desar</span>' : ''].filter(Boolean).join(' · ')}</div>${av && a.v > 0 && a.falta.length ? '<div class="mt falta">Falta el butlletí d\'una part</div>' : ''}</div><div class="rt">${F && F.id === p.id ? '<span class="badge live">GPS</span>' : ''}${av}${x ? ullBtn(x) : y ? `<button type="button" class="cpu${y.col ? ' on' : ''}" data-solull="${esc(p.id)}" aria-pressed="${!!y.col}" aria-label="Mostra-la al mapa">${y.col ? UI.ull : UI.ullNo}</button>` : ''}</div>${x ? (rxTxt(p) + nvLi(p)).replace('</div><div class="rx nv">', '').replace('class="rx nv"', 'class="rx"') : ''}${av && st.avx === p.id ? `<div class="avx">${avDet(a)}</div>` : ''}</li>`; };
const ullBtn = x => `<button type="button" class="cpu${x.am ? '' : ' on'}" data-cpull="${esc(x.id)}" aria-pressed="${!x.am}" aria-label="Mostra-la al mapa">${x.am ? UI.ullNo : UI.ull}</button>`;
const accH = l => `<div class="accions"><button type="button" class="pri" data-drawplan>${UI.llapis}<b>Dibuixa</b></button><button type="button" data-volta>${UI.volta}<b>Circular</b></button><button type="button" data-addplan>${UI.fitxer}<b>Afegeix</b></button><button type="button" data-idees>${UI.idea}<b>Idees</b></button></div>`;
const nRutes = n => `${fmtN(n)} ${n === 1 ? 'ruta' : 'rutes'}`;
const avNota = L_ => L_.some(p => { const a = planAval(p); return a && (a.v > 0 || esHivern()); }) ? '<p class="hint">Perill oficial a les altituds de la ruta. És orientatiu: llegeix el butlletí i valora el terreny.</p>' : '';
function renderCarp(l) {
  const I = carpItems(l), am = l.amaga || [], S = l.id === '*', R = I.filter(x => x.t === 'pl'), altres = I.length - R.length, lliures = S || l.arx ? [] : solts();
  const vell = $('#cpName'), viu = vell && document.activeElement === vell && [vell.value, vell.selectionStart, vell.selectionEnd];
  $('#p-perfer').innerHTML = `<button class="back" data-cpt>‹ Per fer</button>
    <div class="rth">${S ? '<h2>Sense carpeta</h2>' : st.canviaNom === l.id ? `<input id="cpName" class="nomg" type="text" value="${esc(l.nom)}" maxlength="60" enterkeyhint="done" aria-label="Nom de la carpeta">` : `<h2><button type="button" data-cpnom aria-label="Canvia el nom: ${esc(l.nom)}"><span>${esc(l.nom)}</span>${UI.llapis}</button></h2>`}<p>${[R.length ? nRutes(R.length) : '', altres ? `${altres} ${altres === 1 ? 'lloc o idea' : 'llocs o idees'}` : '', l.arx ? `arxivada el ${fmtDate(l.arx)}` : ''].filter(Boolean).join(' &nbsp;·&nbsp; ')}</p>${I.length > 1 ? `<button type="button" class="cplk" data-cptot>${am.length ? UI.ull : UI.ullNo}${am.length ? 'Mostra-les totes' : 'Amaga-les totes'}</button>` : ''}</div>
    ${S || l.arx ? '' : accH()}${R.length && !l.arx ? capDia(R) : ''}
    <ul class="list pfl cpl${rxDia() > 1 || l.arx ? ' nobpa' : ''}${l.arx ? ' arxl' : ''}">${ordenaI(I, ordAra()).map(x => { x.am = am.includes(x.id); return x.t === 'pl' ? rutaLi(x.o, x) : `<li data-cpo="${esc(x.id)}" data-cpx="${esc(x.id)}" class="${x.am ? 'apag' : ''}"><span class="cpd" style="background:${x.col}">${x.n}</span><div><div class="nm">${esc(carpNom(x))}</div><div class="mt">${carpSub(x)}</div></div><div class="rt"><button type="button" class="cpu" data-cptreu="${esc(x.t + '|' + x.id)}" aria-label="Treu de la carpeta">✕</button>${ullBtn(x)}</div></li>`; }).join('') || '<li class="empty">Encara és buida. El que afegeixis amb aquests botons anirà aquí.</li>'}</ul>${l.arx ? '' : avNota(R.map(x => x.o))}
    ${lliures.length ? `<div class="grp">${fila(`data-cptria aria-expanded="${!!st.carpTria}"`, UI.mes, 'Posa-hi rutes que ja tens', st.carpTria ? '' : `${fmtN(lliures.length)} sense carpeta`)}${st.carpTria ? `${lliures.length > 10 ? filtre('cpF1', 'Busca una ruta') : ''}<ul class="list cptl">${lliures.map(p => `<li data-cpadd="${esc(p.id)}" data-nom="${esc(p.name)}"><span class="ico" style="color:var(--mute)">${ICON[menaDe(p)] || ICON.peu}</span><div><div class="nm">${esc(p.name)}</div><div class="mt">${fmtN(p.km, 1)} km</div></div><button type="button" class="addl" aria-label="Afegeix">＋</button></li>`).join('')}</ul>` : ''}</div>` : ''}
    ${l.carp ? `<button type="button" class="btn block cparx" ${l.arx ? 'data-cpdarx' : 'data-cparx'}>${l.arx ? 'Torna-la a «Per fer»' : `${UI.fet}Arxiva-la sencera`}</button>` : ''}${l.carp ? `<div class="cbt"><button type="button" class="btn" data-cpenv${I.length ? '' : ' disabled'}>${UI.gpx}Envia la carpeta</button><button type="button" class="btn perill cpdel" data-cpdel>Esborra-la</button></div>` : ''}${R.length && !l.arx ? `<p class="hint">Temps al punt més alt, de 6 a 20 h.${RX.mal ? ' Ara no es pot consultar.' : !navigator.onLine ? ' Sense connexió, l\'últim que tens.' : ''}</p>` : ''}`; if (!l.arx) rxBaixa(R.map(x => x.o)); cxLlista(R.map(x => x.o)); if (st.ordC === 'neu') nvBaixa(R.map(x => x.o).filter(p => p.mode !== 'bici')); else if (!NV.m) nvBaixa([]).then(() => { if (Object.keys(NV.m).length) nvPinta({}); });
  if (viu && $('#cpName')) { const i = $('#cpName'); i.value = viu[0]; i.focus({preventScroll: true}); i.setSelectionRange(viu[1], viu[2]); }   // si es repinta mentre hi escrius, no es perd res
}
/* ---------- la carpeta, per decidir ----------
   A cada ruta, el temps al punt més alt i el perill del dia que triïs, i l'ordre que et convingui. */
// sense neu ni butlletins, ordenar per neu o per perill no diu res
const ordOp = () => Object.entries(ORD).filter(([k]) => (k !== 'neu' || nvTemps()) && (k !== 'perill' || bpaHiHa())), ordAra = () => ordOp().some(([k]) => k === st.ordC) ? st.ordC : 'meu';
const ORD = {meu: 'El meu ordre', neu: 'Més neu', prop: 'Més a prop', curta: 'Menys hores', up: 'Menys desnivell', perill: 'Menys perill', vent: 'Menys vent', sol: 'Més sol'};
const RX = {m: null, on: false, mal: false}, rxDia = () => { const k = st.wxK ?? (AV.date === avDia(1) || new Date().getHours() >= 18 ? 1 : 0); return k; };
const cimR = p => { let b = p.polys && CP.LL.get(p.polys), c = b && b.cim; if (!c) { cpLin(p); for (const s of p.polys || []) for (const q of RIC.decode3(s)) if (!c || (q[2] || 0) > (c[2] || 0)) c = q; if (p.polys) CP.LL.get(p.polys).cim = c; } return c; };
const rxOn = p => { const c = cimR(p); return c ? c[0].toFixed(3) + ',' + c[1].toFixed(3) : ''; };   // si edites la ruta i canvia el punt més alt, es torna a demanar
// hores de sol d'un dia, curt
const solH = s => s == null ? '' : s < .5 ? '0\u00a0h' : fmtN(Math.round(s)) + '\u00a0h';
// a quina hora comença a ploure, si no plou ja de bon matí
const plouA = x => { const q = (x.h || []).find(q => q[4] >= .3 && (q[3] == null || q[3] >= 35)); return q && q[0] > 8 ? q[0] - 1 : 0; };
const cauNeu = x => x.neu > x.mm / 2;
const nuvol = ic('<path d="M7 18h10.500a4 4 0 0 0 .4-8 6 6 0 0 0-11.500 1.600A3.300 3.300 0 0 0 7 18z"/>');
const rxDe = p => { const x = RX.m && RX.m[p.id]; return x && x.L.find(q => q.d === avDia(rxDia())); };
async function rxBaixa(R) {
  if (!RX.m) RX.m = await DB.get('wxr').catch(() => null) || {}; const F = R.filter(p => { const x = RX.m[p.id]; return cimR(p) && !(x && Date.now() - x.t < 3 * 36e5 && x.k === rxOn(p) && x.L.some(q => q.s != null)); }).slice(0, 40); if (!F.length || RX.on || !navigator.onLine) return; RX.on = true; RX.mal = false;
  try {
    const C = F.map(cimR), r = await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${C.map(c => c[0].toFixed(4))}&longitude=${C.map(c => c[1].toFixed(4))}&elevation=${C.map(c => c[2] ? Math.round(c[2]) : 'nan')}&hourly=temperature_2m,precipitation,precipitation_probability,cloud_cover,wind_speed_10m${NIV.map(n => `,wind_speed_${n[0]}hPa`).join('')}&daily=sunshine_duration&forecast_days=4&timezone=auto`); if (!r.ok) throw new Error(r.status);
    let j = await r.json(); if (!Array.isArray(j)) j = [j]; j.forEach((x, i) => { const L = tempsDies(x.hourly || {}, C[i][2], true, x.daily); if (L.length) RX.m[F[i].id] = {t: Date.now(), L, k: rxOn(F[i])}; }); for (const k of Object.keys(RX.m)) if (Date.now() - RX.m[k].t > 2 * 864e5) delete RX.m[k]; DB.set('wxr', RX.m).catch(() => {});
  } catch (e) { RX.mal = true; } finally { RX.on = false; } const pl = st.plan && planById(st.plan), b = pl && $('#terrBox'); if (!b) return invalidate('perfer'); st.dirty.perfer = true; b.innerHTML = terrainHtml(pl); if (!RX.mal && !(RX.m[pl.id] && RX.m[pl.id].k === rxOn(pl))) rxBaixa([pl]);
}
const rxTxt = p => { const x = rxDe(p); if (!x) return ''; const n = v => fmtN(Math.round(v)).replace('-', '−'), g = (ic, t, c = '') => `<span class="${c}">${ic}${t}</span>`, a = Math.round(x.a), b = Math.round(x.b), plou = x.mm >= .1; return `<div class="rx">${g(UI.termo, a === b ? n(a) + '°' : `${n(a)} a ${n(b)}°`)}${x.v == null ? '' : g(UI.vent, fmtN(x.v) + ' km/h', x.v >= 60 ? 'fort' : '')}${x.s == null ? '' : g(UI.sol, solH(x.s))}${x.p > 0 || plou ? g(plou && x.neu > x.mm / 2 ? UI.neu : UI.gota, [x.p != null ? fmtN(x.p) + ' %' : '', plou ? quantCau(x).replace('<', '&lt;') : ''].filter(Boolean).join(' · ')) : ''}</div>`; };   // la probabilitat, sempre que n'hi hagi; els mm, si n'han de caure
/* El temps dins de la fitxa: a la fila, el resum del dia (el mateix que a la llista); en obrir-la, tres dies i, del que toquis, cada dues hores. */
const rxNom = d => d === avDia(0) ? 'Avui' : d === avDia(1) ? 'Demà' : DW.format(new Date(d + 'T12:00')).replace(/^./, c => c.toUpperCase()), rxN = v => fmtN(Math.round(v)).replace('-', '−'), rxT = x => Math.round(x.a) === Math.round(x.b) ? rxN(x.a) + '°' : `${rxN(x.a)} a ${rxN(x.b)}°`;
const rxTres = p => { const x = RX.m && RX.m[p.id], des = avDia(new Date().getHours() >= 18 ? 1 : 0); return x && x.k === rxOn(p) ? x.L.filter(q => q.d >= des).slice(0, 3) : []; };
const rxTria = L => L.find(x => x.d === st.plD) || L.find(x => x.d === avDia(rxDia())) || L[0];
const rxNo = () => !navigator.onLine ? 'Sense connexió: no tinc el temps d\'aquí' : RX.mal ? 'Ara no es pot consultar el temps' : 'Mirant el temps…';
function rxDetall(p) {
  const L = rxTres(p), c = cimR(p); if (!L.length) return `<p class="hint">${rxNo()}</p>`; const s = rxTria(L), h = (Date.now() - RX.m[p.id].t) / 36e5;
  const f = (ic, g) => `<span class="twi">${ic}</span>${L.map(x => `<span>${g(x)}</span>`).join('')}`;
  let H = ''; if (s.h) {
    // trams de dues hores: temperatura en començar, vent i probabilitat més alts, i el que cau
    const T = [6, 8, 10, 12, 14, 16, 18].map(a => { const q = s.h.filter(x => x[0] >= a && x[0] <= a + 2), i = q.find(x => x[0] === a); if (!i) return null; const mx = k => q.reduce((m, x) => x[k] == null ? m : Math.max(m ?? 0, x[k]), null), cau = q.filter(x => x[0] > a), neu = i[1] != null && i[1] <= 1, mm = cau.reduce((m, x) => m + x[4], 0); return {a, t: i[1], n: i[5] == null ? null : Math.round(q.slice(0, 2).reduce((s, x) => s + (x[5] ?? i[5]), 0) / Math.min(2, q.length)), v: mx(2), p: cau.reduce((m, x) => x[3] == null ? m : Math.max(m ?? 0, x[3]), null), pl: neu ? 0 : mm, ne: neu ? mm * .7 : 0}; }).filter(Boolean);
    const g = (ic, k, tx, cl) => `<span class="twi">${ic}</span>${T.map(x => `<span${cl && cl(x) ? ' class="fort"' : ''}>${x[k] == null ? '–' : tx(x[k])}</span>`).join('')}`, cu = v => v < .1 ? '·' : v < .95 ? fmtN(v, 1) : fmtN(Math.round(v));
    H = `<div class="twh" style="--n:${T.length}"><i></i>${T.map(x => `<b>${x.a} h</b>`).join('')}${g(UI.termo, 't', v => rxN(v) + '°')}${g(UI.vent, 'v', v => fmtN(v), x => x.v >= 60)}${T.some(x => x.n != null) ? g(nuvol, 'n', v => fmtN(v)) : ''}${g(UI.gota, 'p', v => fmtN(v))}${T.some(x => x.pl >= .1) ? g(UI.mm, 'pl', cu) : ''}${T.some(x => x.ne >= .1) ? g(UI.neu, 'ne', cu) : ''}</div><p class="hint">Vent en km/h, ${T.some(x => x.n != null) ? 'núvols i ' : ''}probabilitat en %${T.some(x => x.pl >= .1) ? ', pluja en mm' : ''}${T.some(x => x.ne >= .1) ? ', neu en cm' : ''}.</p>`;
  }
  return `<p><b>Punt més alt${c[2] ? ` · ${fmtN(Math.round(c[2]))} m` : ''}</b></p><div class="twg twd" style="--n:${L.length}"><i></i>${L.map(x => `<button type="button" data-rxh="${x.d}" class="${x === s ? 'on' : ''}" aria-pressed="${x === s}">${rxNom(x.d)}</button>`).join('')}${f(UI.termo, rxT)}${f(UI.vent, x => x.v == null ? '–' : `<em class="${x.v >= 60 ? 'fort' : ''}">${fmtN(x.v)}</em> km/h`)}${L.some(x => x.s != null) ? f(UI.sol, x => solH(x.s) || '–') : ''}${f(UI.gota, x => x.p == null ? '–' : fmtN(x.p) + ' %')}${L.some(x => x.mm >= .1) ? f(UI.mm, x => x.mm >= .1 ? `${quantCau(x).replace('<', '&lt;')}${x.neu > x.mm / 2 ? UI.neu : ''}` : '–') : ''}</div>${H}${h > 6 ? `<small class="twv">Previsió de fa ${fmtN(h)} h</small>` : ''}`;
}
/* ---------- neu vista des del satèl·lit, a la ruta i a la carpeta ----------
   El càlcul és a neu.js (fil del terreny). Aquí es desa el resultat de cada ruta, perquè surti a l'instant i sense connexió. */
const NV = {m: null, on: new Set(), mal: {}, cua: [], n: 0};
const nvTemps = () => { const m = new Date().getMonth(); return m >= 10 || m <= 5; };
const nvOn = p => { const c = cxInici(p), t = cimR(p); return c && t ? [c[0].toFixed(3), c[1].toFixed(3), t[0].toFixed(3), t[1].toFixed(3), (p.km || 0).toFixed(1)].join() : ''; };
// surt sola a les rutes de neu i, de novembre a juny, a les que passen de 1.000 m
const nvToca = p => { const c = cimR(p), i = cxInici(p); if (menaDe(p) === 'esqui') return true; if (!c || (c[2] && c[2] <= 1000)) return false; return !AV.rings || [c, i].some(q => { const z = q && suggestRegion(q[0], q[1]); return z && (z.inside || z.km < 3); }); };
const nvAlta = p => { const c = cimR(p); return !!c && (c[2] || 0) > 2500; };
const nvVol = p => { const c = cimR(p); return nvTemps() ? nvVolH(p, c) : p.mode !== 'bici' && nvAlta(p); }, nvVolH = (p, c) => { return p.mode !== 'bici' && menaDe(p) !== 'pistes' && nvToca(p); };
const nvDe = p => { const x = NV.m && NV.m[p.id]; return x && x.k === nvOn(p) && Date.now() - x.t < 12 * 864e5 ? x : null; };
const nvPunts = p => { const P = []; for (const s of p.polys || []) for (const q of RIC.decode3(s)) P.push([q[0], q[1], q[2] || 0]); const O = []; let d = 0, z = 0; for (let i = 0; i < P.length; i++) { if (i) d += hav(P[i - 1][0], P[i - 1][1], P[i][0], P[i][1]); P[i].push(d); } const pas = Math.max(35, d / 900); let i = 0; for (z = 0; z <= d && P.length > 1; z += pas) { while (i < P.length - 2 && P[i + 1][3] < z) i++; const a = P[i], b = P[i + 1], u = b[3] > a[3] ? Math.min(1, (z - a[3]) / (b[3] - a[3])) : 0; O.push([a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, a[2] + (b[2] - a[2]) * u, z]); } return O; };
/* del que es veu a cada punt, el que importa per decidir: on comença la neu bona i quant s'ha de caminar sense.
   «Bona»: des d'allà fins al punt més alt, almenys nou de cada deu metres en tenen */
function nvRes(P, r) {
  const S = r.S, n = S.length, si = v => v === 2 || v === 4, no = v => v === 1 || v === 3; let a = 0, b = 0, top = 0; for (let i = 0; i < n; i++) { if (si(S[i])) a++; else if (no(S[i])) b++; if (P[i][2] > P[top][2]) top = i; }
  if (!P[top][2]) top = n - 1; let c = -1, s = 0, t = 0, u = 0; for (let i = top; i >= 0; i--) { if (si(S[i])) { s++; t++; } else if (no(S[i])) t++; else u++; if (si(S[i]) && t >= Math.min(4, top) && s >= t * .9 && u <= (t + u) * .4) c = i; }
  let sense = 0, nse = 0; if (c > 0) for (let i = 0; i < c; i++) { const m = P[i + 1][3] - P[i][3]; if (no(S[i])) sense += m; else if (!S[i]) nse += m; }
  const D = Object.entries(r.H).sort((x, y) => y[1] - x[1]), tot = D.reduce((x, y) => x + y[1], 0); let Q = ''; for (const v of S) Q += v;
  return {q: Q, pc: a + b ? a / (a + b) : null, vist: (a + b) / n, arb: r.arbres / n, c, h: c >= 0 ? Math.round(P[c][2]) : null, d: c >= 0 ? Math.round(P[c][3]) : null, sense: Math.round(sense), nse: Math.round(nse), top: Math.round(P[top][3]), dia: D.length ? D[0][0] : '', vella: D.filter(x => x[1] > tot * .1).map(x => x[0]).sort()[0] || ''};
}
const nvDia = d => new Intl.DateTimeFormat('ca-ES', {day: 'numeric', month: 'long'}).format(new Date(d + 'T12:00'));
const nvFa = d => { const n = Math.round((new Date(avDia(0) + 'T12:00') - new Date(d + 'T12:00')) / 864e5); return n <= 0 ? 'imatge d\'avui' : n === 1 ? 'imatge d\'ahir' : `imatge de fa ${n} dies`; };
const nvM = m => m < 950 ? fmtN(Math.round(m / 50) * 50) + ' m' : fmtN(m / 1000, 1) + ' km';
/* ---------- els últims 3 dies i la nit, al punt més alt ----------
   Vent i neu nova (per saber on n'hi pot haver d'acumulada) i si de nit regela. Només per a la ruta oberta, i un cop cada 3 hores. */
const U3 = {m: null, on: new Set()}, VDE = ['del nord', 'del nord-est', 'de l\'est', 'del sud-est', 'del sud', 'del sud-oest', 'de l\'oest', 'del nord-oest'];
async function u3Baixa(p) {
  const c = cimR(p), k = rxOn(p); if (!c || !navigator.onLine || U3.on.has(k)) return; if (!U3.m) U3.m = await DB.get('wx3').catch(() => null) || {}; const x = U3.m[k]; if (x && Date.now() - x.t < 3 * 36e5 || U3.on.has(k)) return; U3.on.add(k);
  try {
    const V = NIV.map(n => `,wind_speed_${n[0]}hPa,wind_direction_${n[0]}hPa`).join(''), q = await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${c[0].toFixed(4)}&longitude=${c[1].toFixed(4)}&elevation=${c[2] ? Math.round(c[2]) : 'nan'}&hourly=temperature_2m,precipitation,cloud_cover,wind_speed_10m,wind_direction_10m${V}&past_days=3&forecast_days=3&timezone=auto`); if (!q.ok) throw new Error(q.status);
    const h = (await q.json()).hourly || {}, ele = c[2] || 0, nv = NIV.reduce((a, b) => Math.abs(b[1] - ele) < Math.abs(a[1] - ele) ? b : a), dir = h[`wind_direction_${nv[0]}hPa`] || h.wind_direction_10m || [];
    U3.m[k] = {t: Date.now(), e: ele, H: (h.time || []).map((t, i) => [t.slice(0, 13), h.temperature_2m?.[i] ?? null, h.precipitation?.[i] || 0, h.cloud_cover?.[i] ?? null, Math.round(ventA(h, i, ele) ?? 0), dir[i] ?? null])};
    for (const j of Object.keys(U3.m)) if (Date.now() - U3.m[j].t > 864e5) delete U3.m[j]; DB.set('wx3', U3.m).catch(() => {}); if (st.plan === p.id && $('#terrBox')) $('#terrBox').innerHTML = terrainHtml(p);
  } catch (e) {} finally { U3.on.delete(k); }
}
const u3De = p => U3.m && U3.m[rxOn(p)], hora0 = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}T${String(d.getHours()).padStart(2, '0')}`;
function u3Vent(p) {
  const x = u3De(p); if (!x) return null; const ara = hora0(new Date()), des = hora0(new Date(Date.now() - 72 * 36e5)); let neu = 0, mx = 0, X = 0, Y = 0, dm = null;
  for (const [t, T, mm, , v, d] of x.H) { if (t < des || t > ara) continue; if (T != null && T <= 1) neu += mm; if (v > mx) { mx = v; dm = d; } if (v >= 30 && d != null) { const w = v ** 3; X += w * Math.sin(d * Math.PI / 180); Y += w * Math.cos(d * Math.PI / 180); } }
  const g = X || Y ? (Math.atan2(X, Y) * 180 / Math.PI + 360) % 360 : dm, k = g == null ? null : Math.round(g / 45) % 8, s = (k + 4) % 8; return {neu, mx, k, e: x.e, A: X || Y ? [(s + 7) % 8, s, (s + 1) % 8] : []};
}
function u3Html(p) {
  const q = u3Vent(p); if (!q) return ''; const n = q.neu < 1 ? 'Sense neu nova.' : `Neu nova: ${fmtN(Math.round(q.neu))} cm.`;
  return `<small class="h5">Últims 3 dies${q.e ? ` · ${fmtN(Math.round(q.e / 10) * 10)} m` : ''}</small><div class="prb">${q.A.length ? rosa(q.A) : `<span class="fi">${UI.vent}</span>`}<div><b>${q.A.length ? `Vent ${VDE[q.k]}, fins a ${fmtN(q.mx)} km/h` : `Poc vent, fins a ${fmtN(q.mx)} km/h`}</b><small>${n} ${q.A.length ? `El vent n'ha pogut acumular a ${ambI(q.A.map(v => ASPN[v]))}.` : 'No n\'ha pogut moure gaire.'}</small></div></div>`;
}
/* cada tram dret contra els problemes del butlletí: hi coincideix, hi és a prop (100 m de desnivell) o res */
function cruxAvis(c) {
  const z = AV.rings && regionAt(c.lat, c.lon), b = z && AV.data && AV.data[z.r.id]; if (!b || !b.pr) return null; const a = ASPI[c.dir]; let prop = null;
  for (let i = 0; i < b.pr.length; i++) { const q = b.pr[i], A = q.a && q.a.length ? q.a : [0, 1, 2, 3, 4, 5, 6, 7], nom = q.n || 'avís del butlletí'; if (!A.includes(a)) continue; if (c.el == null || ((q.lo == null || c.el >= q.lo) && (q.hi == null || c.el <= q.hi))) return [nom, 'r']; if ((q.lo != null && c.el < q.lo && q.lo - c.el <= 100) || (q.hi != null && c.el > q.hi && c.el - q.hi <= 100)) prop = prop || [nom, 't', q.lo != null && c.el < q.lo ? q.lo : q.hi]; }
  return prop;
}
const caraDe = c => c.as != null ? ORN[Math.round(c.as / 45) % 8] : c.dir;
/* sol i regel als trams drets i al punt més alt */
function solDemana(p, n) {
  const T = p._terr, c = cimR(p); if (!c) return null; const d = new Date(); d.setDate(d.getDate() + n); d.setHours(0, 0, 0, 0); const C = T && T.cruxes ? T.cruxes.slice(0, 4) : [], k = +d + '|' + rxOn(p) + '|' + (T ? C.length : 'x');
  if (p._sol && p._sol.k === k) return p._sol.L; if (p._solOn === k || !T) return null; p._solOn = k;
  ask2('solhi', {t0: +d, pts: [[c[0], c[1], c[2] || 0, null, 0], ...C.map(x => [x.lat, x.lon, x.el || 0, x.as ?? null, x.max])]}).then(L => { p._sol = {k, L, C}; if (st.plan === p.id && $('#terrBox')) $('#terrBox').innerHTML = terrainHtml(p); }).catch(() => {}).finally(() => { p._solOn = null; }); return null;
}
function nitDe(p, n) {   // la nit abans del dia: mínima al punt més alt, núvols, i si l'endemà passa de zero
  const x = u3De(p); if (!x) return null; const a = avDia(n - 1), d = avDia(n), N = x.H.filter(q => (q[0].startsWith(a) && +q[0].slice(11) >= 21) || (q[0].startsWith(d) && +q[0].slice(11) <= 7)).filter(q => q[1] != null), J = x.H.filter(q => (q[0].startsWith(a) || q[0].startsWith(d)) && q[1] != null); if (N.length < 6) return null;
  const mn = Math.min(...N.map(q => q[1])), cl = N.reduce((s, q) => s + (q[3] ?? 50), 0) / N.length, s = mn - 3 * (1 - cl / 100); return {mn, cl, fred: Math.max(...J.map(q => q[1])) < -2, r: s <= -3 ? 2 : s <= 0 ? 1 : 0};
}
const hhmm = T => T.map(([a, b]) => `${dHm(a)}–${dHm(b)}`).join(' i ');
function solHtml(p, n) {
  const L = solDemana(p, n), N = nitDe(p, n), hiv = (nvTemps() || nvAlta(p)) && nvToca(p), F = []; if (N && hiv) F.push([UI.lluna, `Nit: ${fmtN(Math.round(N.mn))}°${N.cl < 35 ? ', cel clar' : N.cl > 75 ? ', tapat' : ''}`, N.fred ? 'Fred tot el dia: la neu no s\'estova' : N.r === 2 ? 'Regelarà bé: neu dura al matí' : N.r ? 'Regelarà just: durarà poc' : '<span class="falta">No regelarà: neu tova ja al matí</span>']);
  if (L) { const C = p._sol.C; C.forEach((c, i) => F.push([`<i class="num">${i + 1}</i>`, `Tram ${i + 1}, cara ${caraDe(c)}`, L[i + 1] && L[i + 1].length ? `Sol ${hhmm(L[i + 1])}` : 'No hi toca el sol'])); F.push([UI.sol, 'Punt més alt', L[0].length ? `Sol ${hhmm(L[0])}` : 'No hi toca el sol']); }
  if (!F.length) return ''; const pq = hiv ? 'De nit la neu es glaça i aguanta més. Quan hi toca el sol s\'estova: hi ha més allaus de neu humida i cauen pedres. Per això els trams al sol, millor d\'hora.' : 'Amb sol hi fa més calor i cauen més pedres als trams drets: millor passar-los d\'hora.';
  return `<small class="h5">Sol${hiv ? ' i regel' : ''}</small><ul class="sll">${F.map(([i, a, b]) => `<li>${i}<div><b>${a}</b><small>${b}</small></div></li>`).join('')}</ul><p class="hint">${pq}</p>`;
}
/* avís a algú de casa: un missatge tranquil, amb marge fins al vespre. Es pot retocar abans d'enviar-lo */
function avisaCasa(p) {
  const d = diaDe(p), i = cxInici(p); if (!d || !i) return; const e = $('#openAs'), k = $('#openAs .card'), min = t => { const [a, b] = t.split(':'); return +a * 60 + +b; }, hh = m => dHm(m).padStart(5, '0');
  const X = {s: d.s, f: d5(d.s + d.c + d.llarg), h: 0, sc: !!ls.get('avSc', {})[p.id]}, minH = () => X.f + (X.sc ? d.c : 0) + 60; X.h = Math.min(1410, Math.max(1200, Math.ceil((X.f + d.c + 240) / 30) * 30)); let tocat = false;
  // tres trossos: el que canvia d'hora se substitueix encara que hagis retocat la resta del missatge
  const tx = () => [`Surto cap a les ${dHm(X.s)} i calculo acabar cap a les ${dHm(X.f)}.`, X.sc ? `On acabo potser no hi ha cobertura: t'escriuré quan en torni a tenir${d.c >= 5 ? `, cap a les ${dHm(d5(X.f + d.c))}` : ''}.` : 'T\'escric quan acabi.', `Si a les ${dHm(X.h)} encara no saps res de mi, truca'm.`];
  const tot = q => `${d.n ? 'Demà' : 'Avui'} faig ${p.name} (${fmtN(p.km, 1)} km${p.up ? `, ${fmtN(p.up)} m de pujada` : ''}). ${q[0]} ${q[1]}\n\n${q[2]} El més normal és que no tingui cobertura.\n\nInici de la ruta: https://www.google.com/maps?q=${i[0].toFixed(5)},${i[1].toFixed(5)}`;
  const fil = (c, n, q) => `<div class="avr"><span>${n}</span><button type="button" data-avh="${c}" data-d="${-q}" aria-label="${n}: abans">−</button><label><b data-avb="${c}">${dHm(X[c])}</b><input type="time" data-avt="${c}" aria-label="${n}" value="${hh(X[c])}"></label><button type="button" data-avh="${c}" data-d="${q}" aria-label="${n}: després">+</button></div>`;
  k.innerHTML = `<b>Avisa algú de casa</b><div class="avrs">${fil('s', 'Surto', 15)}${fil('f', 'Acabo la ruta', 15)}${fil('h', 'Que em truqui si no dic res', 30)}</div><button type="button" class="avc" role="switch" aria-checked="${X.sc}" data-avc><span>Potser no hi ha cobertura on acabo</span><i></i></button><textarea id="avT" rows="9" aria-label="Missatge"></textarea><button type="button" class="btn primary block" data-avok>Envia</button><button type="button" class="btn ghost block" data-oa="no">Cancel·la</button>`;
  const T = k.querySelector('#avT'); let Q = tx(); T.value = tot(Q); T.oninput = () => { tocat = true; }; e.hidden = false;
  const posa = (c, v) => { const f0 = X.f; if (c === 's') { X.f += v - X.s; X.s = v; } else if (c) X[c] = v; if (c === 's' || c === 'f') { if (X.f <= X.s) X.f = X.s + 15; if (X.f > 1435) X.f = 1435; } if (c === 'h') X.h = Math.max(X.h, d5(X.f) + 15); else X.h = Math.min(1435, Math.max(X.h, minH()));
    k.querySelectorAll('[data-avt]').forEach(q => { q.value = hh(X[q.dataset.avt]); }); k.querySelectorAll('[data-avb]').forEach(q => { q.textContent = dHm(X[q.dataset.avb]); }); const N = tx(); if (tocat) N.forEach((t, j) => { T.value = T.value.replace(Q[j], () => t); }); else T.value = tot(N); Q = N; };
  k.querySelectorAll('[data-avh]').forEach(b => { b.onclick = ev => { ev.stopPropagation(); tic(); const c = b.dataset.avh; posa(c, Math.max(0, Math.min(1435, X[c] + +b.dataset.d))); }; });
  k.querySelectorAll('[data-avt]').forEach(q => { q.onclick = ev => { ev.stopPropagation(); try { q.showPicker(); } catch (x) {} }; q.onchange = () => { if (q.value) posa(q.dataset.avt, min(q.value)); else q.value = hh(X[q.dataset.avt]); }; });
  k.querySelector('[data-avc]').onclick = ev => { ev.stopPropagation(); tic(); X.sc = !X.sc; const S = ls.get('avSc', {}); if (X.sc) S[p.id] = 1; else delete S[p.id]; ls.set('avSc', S); ev.currentTarget.setAttribute('aria-checked', X.sc); posa(); };
  k.querySelector('[data-avok]').onclick = async ev => { ev.stopPropagation(); const text = T.value; try { if (NATIVE) await PLUG('Share').share({text}); else if (navigator.share) await navigator.share({text}); else { await navigator.clipboard.writeText(text); toast('Copiat', 2000); } e.hidden = true; } catch (x) {} };
}
/* ---------- el teu dia: a quina hora surts, i si tornes amb llum ----------
   Cotxe + ruta amb parades + quan es fa fosc. No depèn de cap servei: si no se sap el temps en cotxe, compta des de l'inici. */
const TDIA = {h: null};
const diaRell = ic('<circle cx="12" cy="12" r="8.500"/><path d="M12 7.500V12l3 2"/>');
const dHm = m => `${Math.floor(((m % 1440) + 1440) % 1440 / 60)}:${String(((m % 1440) + 1440) % 1440 % 60).padStart(2, '0')}`, d5 = (m, f = Math.round) => f(m / 5) * 5;
// quant dura: [normal, llarg], en minuts i amb parades; i la part fins al punt més alt
function diaRuta(p) {
  if (p._dia && p._dia.k === menaDe(p) + (p.up || 0) + '/' + (p.km || 0) + '/' + grDe(p)) return p._dia; const P = nvPunts(p), n = P.length; let t = 0; for (let i = 1; i < n; i++) if (P[i][2] > P[t][2]) t = i;
  const k = quinR(p.km, p.up || 0, menaDe(p)), pr = parades(k) * grDe(p), h = hoursFor(p.km, p.up || 0, k) * 60 * pr, km = n ? P[t][3] / 1000 : 0, tot = n ? P[n - 1][3] / 1000 : 0; let up = 0, r = n ? P[0][2] : 0; for (let i = 1; i <= t; i++) { const e = P[i][2]; if (e - r > 5) { up += e - r; r = e; } else if (r - e > 5) r = e; }
  // la baixada: el que queda, però mai menys d'un quart del total si el cim no és al final
  const cim = t > n * .1 && t < n * .93 && tot ? Math.min(h * .8, hoursFor(km, up, k, 0) * 60 * pr) : 0;
  return p._dia = {k: menaDe(p) + (p.up || 0) + '/' + (p.km || 0) + '/' + grDe(p), h, llarg: h * Math.max(1.1, marge(k)[1]), cim};
}
function diaDe(p) {
  const i = cxInici(p); if (!i || !p.km) return null; const r = diaRuta(p), x = cxDe(p), c = x && x.s < 6 * 3600 ? x.s / 60 : 0, ara = new Date(), am = ara.getHours() * 60 + ara.getMinutes();
  const f = n => { const d = new Date(); d.setDate(d.getDate() + n); d.setHours(12, 0, 0, 0); const q = fosc(i[0], i[1], d); return q ? q.getHours() * 60 + q.getMinutes() : null; };
  let n = 0, fo = f(0), lim = fo == null ? null : d5(fo - 30 - r.llarg - c, Math.floor); if (lim != null && am > lim) { n = 1; fo = f(1); lim = fo == null ? null : d5(fo - 30 - r.llarg - c, Math.floor); }
  const s = TDIA.h ?? (n === 0 && am > 300 ? d5(am + 5, Math.ceil) : Math.max(300, Math.min(480, lim ?? 480))); return {...r, c, x, n, fo, lim, s};
}
// l'última hora per sortir i tornar amb llum. Si ha de ploure abans que es faci fosc, mana la pluja
function diaLim(p) {
  const d = diaDe(p); if (!d) return null; const w = rxTres(p).find(x => x.d === avDia(d.n)), pl_ = w ? plouA(w) * 60 : 0, q = pl_ ? d5(pl_ - d.llarg - d.c, Math.floor) : 0, ara = new Date(), be = d.lim != null && q >= 300 && q < d.lim && !!(d.n || q > ara.getHours() * 60 + ara.getMinutes());
  return {d, w, pl: pl_, be, h: d.lim == null ? null : be ? q : d.lim};
}
function diaDetall(p) {
  const d = diaDe(p); if (!d) return ''; const w = rxTres(p).find(x => x.d === avDia(d.n)), pl_ = w ? plouA(w) * 60 : 0, a = d.s + d.c, z0 = d5(a + d.h), z1 = d5(a + d.llarg), mulla = pl_ && z1 > pl_ && a < pl_ + 240, tard = d.fo != null && z1 > d.fo, L = [];
  if (d.c) L.push([dHm(d5(a)), 'Comences', cxT(d.x) + ' en cotxe']); if (d.cim) L.push(['~' + dHm(d5(a + d.cim)), 'Punt més alt', '']); L.push([`${dHm(z0)} – ${dHm(z1)}`, d.c ? 'Tornes al cotxe' : 'Acabes', '', tard ? 'falta' : '']); if (d.c) L.push([`${dHm(d5(z0 + d.c))} – ${dHm(d5(z1 + d.c))}`, 'Arribes', '']); if (pl_) { const k = L.findIndex(q => (+q[0].replace('~', '').split(':')[0]) * 60 + +q[0].replace('~', '').split(':')[1].slice(0, 2) > pl_); L.splice(k < 0 ? L.length : k, 0, [dHm(pl_), 'Pot començar a ' + (cauNeu(w) ? 'nevar' : 'ploure'), '', mulla ? 'falta' : '']); } if (d.fo != null) L.push([dHm(d.fo), 'Es fa fosc', '']);
  return `<div class="diah"><button type="button" data-diah="-15" aria-label="15 minuts abans">−</button><div><small>${d.c ? 'Surts' : 'Comences'}${d.n ? ' demà' : ''}</small><b>${dHm(d.s)}</b></div><button type="button" data-diah="15" aria-label="15 minuts després">+</button></div><ul class="dial">${L.map(([h, t, s, c]) => `<li class="${c || ''}"><b>${h}</b><span>${t}${s ? `<small>${s}</small>` : ''}</span></li>`).join('')}</ul>${mulla ? `<p class="falta">Et pot ${cauNeu(w) ? 'nevar' : 'ploure'} abans d'acabar.</p>` : ''}${tard ? '<p class="falta">Pot ser que tornis de fosc.</p>' : ''}<p class="hint">Amb parades curtes. El cotxe, sense trànsit.</p>${grHtml(p)}${solHtml(p, d.n)}<button type="button" class="btn block" data-full>Full de ruta</button><button type="button" class="btn block" data-avisa>Avisa algú de casa</button>`;
}
/* gruix de la neu a la ruta: del model, corregit on el satèl·lit ha vist terra. Mana la pujada (de l'inici al punt més alt) */
const GXMIN = 20;   // per sota d'això, amb esquís es toca pedra
const gxA = v => v < 3 ? 0 : v < 25 ? Math.max(5, Math.round(v / 5) * 5) : Math.round(v / 10) * 10;
const gxQ = (L, q) => { const S = L.filter(v => v >= 0).sort((a, b) => a - b); return S.length ? S[Math.min(S.length - 1, Math.floor(S.length * q))] : -1; };
function gxRes(P, S, g, dia) {
  const n = P.length, fresc = dia && Date.now() - new Date(dia + 'T12:00') < 4 * 864e5, G = g.g.map((v, i) => fresc && S[i] === 1 ? 0 : v); let top = 0; for (let i = 0; i < n; i++) if (P[i][2] > P[top][2]) top = i; if (!P[top][2] || top < 3) top = n - 1;
  if (G.filter(v => v >= 0).length < n * .8) return null; const U = G.slice(0, top + 1); let c = -1, s = 0, t = 0; for (let i = top; i >= 0; i--) { t++; if (G[i] >= GXMIN) s++; if (G[i] >= GXMIN && s >= t * .85) c = i; }
  // per franges d'alçada, a tot el recorregut
  let a = 1e9, b = -1e9; for (const q of P) { a = Math.min(a, q[2]); b = Math.max(b, q[2]); } const B = []; if (b - a > 60) { const k = Math.max(2, Math.min(4, Math.round((b - a) / 200))), pas = (b - a) / k; for (let j = 0; j < k; j++) { const lo = a + pas * j, hi = lo + pas, I = []; for (let i = 0; i < n; i++) if (P[i][2] >= lo && (P[i][2] < hi || j === k - 1)) I.push(i); if (I.length) B.push([Math.round(lo / 10) * 10, Math.round(hi / 10) * 10, gxQ(I.map(i => G[i]), .5), g.d ? gxQ(I.map(i => g.d[i]), .5) : -1]); } }
  else B.push([Math.round(a / 10) * 10, Math.round(b / 10) * 10, gxQ(G, .5), g.d ? gxQ(g.d, .5) : -1]);
  const D = c > 0 ? U.slice(c) : U; return {k: g.k, lo: gxQ(D, .2), hi: gxQ(D, .9), c, h: c >= 0 ? Math.round(P[c][2]) : 0, m: c >= 0 ? Math.round(P[c][3]) : 0, top: Math.round(P[top][3]), B: B.reverse(), est: g.est || [], aj: !!g.aj};
}
const gxT = g => { const a = gxA(g.lo), b = gxA(g.hi); return a === b ? (b ? `uns ${b} cm` : '0 cm') : `${a}–${b} cm`; };
// el que diu el satèl·lit i el gruix, en una sola frase
function nvTot(x) {
  const [t, c] = nvFrase(x), g = x.g; if (!g || (x.pc != null && x.vist >= .3 && x.pc < .05)) return [t, c];
  if (g.c < 0) return gxA(g.hi) ? [`Poca neu: ${gxT(g)}`, 'r'] : ['Sense neu', 'r'];
  if (g.m > 400 && !(x.c > 0 && x.d > g.m - 300)) return [`Poca neu fins a ${fmtN(Math.round(g.h / 10) * 10)} m, després ${gxT(g)}`, g.m > 2000 || g.m > g.top * .4 ? 'r' : 't'];
  return c === 'z' ? [gxT(g) + ' de neu', 't'] : [`${t} · ${gxT(g)}`, c];
}
function gxTaula(x) {
  const g = x.g; if (!g) return ''; const M = Math.max(50, ...g.B.map(b => b[2])), dm = g.B.some(b => b[3] >= 0 && Math.abs(gxA(b[3]) - gxA(b[2])) >= 5), col = v => { let c = 'transparent'; for (const [l, q] of LLEG.gruix[1]) if (v >= +l) c = q; return c; };
  return `<div class="gxt${dm ? ' dm' : ''}"><small>Gruix estimat</small><small></small><small>ara</small>${dm ? '<small>demà</small>' : ''}${g.B.map(([a, b, v, d]) => `<span>${fmtN(a)}–${fmtN(b)} m</span><i><u style="width:${Math.max(0, v) / M * 100}%;background:${col(v)}"></u></i><b>${gxA(v)} cm</b>${dm ? `<b>${d < 0 ? '–' : gxA(d) + ' cm'}</b>` : ''}`).join('')}</div>${(g.est || []).length ? `<div class="gxe"><small>Mesurat a prop</small><small></small>${g.est.map(s => `<span>${esc(s.n)} · ${fmtN(s.e)} m<em>${s.km < 1 ? 'aquí mateix' : `${fmtN(s.km)} km`}${s.t && Date.now() - s.t > 20 * 36e5 ? ', ' + gelDia(ymd(new Date(s.t))) : ''}</em></span><b>${fmtN(s.h)} cm</b>`).join('')}</div>` : ''}`;
}
// en una frase: [text, color]
function nvFrase(x) {
  if (x.pc == null || x.vist < .3) return ['No s\'hi veu prou', 'z']; if (x.pc < .05) return ['Sense neu', 'r'];
  if (x.c < 0) return [`A trossos: ${Math.round(x.pc * 100)} % de la ruta`, 'r']; if (x.sense + x.nse < 150) return x.pc >= .8 ? ['Neu des de l\'inici', 'v'] : [`Neu al ${Math.round(x.pc * 100)} % de la ruta`, 't'];
  // abans d'arribar-hi: si és bosc i no s'hi veu, es diu; no es dona per fet ni que sí ni que no
  const h = `Neu des de ${fmtN(Math.round(x.h / 10) * 10)} m`; if (x.nse > x.sense) return [`${h}. Abans no s'hi veu`, 't'];
  return [`${h}, ${nvM(x.sense + x.nse)} a peu`, x.sense > 2000 || x.sense > x.top * .4 ? 'r' : 't'];
}
async function nvBaixa(R, force) {
  if (!NV.m) NV.m = await DB.get('neur').catch(() => null) || {}; if (!navigator.onLine && !cdQuan()) return;
  for (const p of R) { const x = NV.m[p.id]; if (NV.on.has(p.id) || !nvOn(p) || (!force && Date.now() - (NV.mal[p.id] || 0) < 6e4) || (x && x.k === nvOn(p) && Date.now() - x.t < 6 * 36e5 && x.v === 3 && x.g)) continue; NV.on.add(p.id); NV.cua.push(p); } nvCua();
}
async function nvCua() {
  while (NV.n < 2 && NV.cua.length) { const p = NV.cua.shift(); NV.n++; (async () => {
    try { const P = nvPunts(p); if (P.length < 3) return; const pts = P.map(q => [q[0], q[1], q[2]]), [s, g] = await Promise.all([ask2('neu', {lat: P.map(q => q[0]), lon: P.map(q => q[1])}).catch(() => null), ask2('gruix', {pts}).catch(() => null)]); if (!s && !g) throw new Error('neu');
      const r = s || {S: P.map(() => 0), H: {}, arbres: 0}, x = nvRes(P, r); NV.m[p.id] = {t: Date.now(), v: 3, k: nvOn(p), ...x, g: g ? gxRes(P, r.S, g, x.dia) : null}; delete NV.mal[p.id]; for (const k of Object.keys(NV.m)) if (Date.now() - NV.m[k].t > 20 * 864e5) delete NV.m[k]; DB.set('neur', NV.m).catch(() => {}); }
    catch (e) { NV.mal[p.id] = Date.now(); } finally { NV.n--; NV.on.delete(p.id); nvPinta(p); nvCua(); }
  })(); }
}
function nvPinta(p) {
  const b = st.plan === p.id && $('#terrBox'); if (b) { b.innerHTML = terrainHtml(p); st.dirty.perfer = true; return; }
  if (st.plan || tab !== 'perfer') { st.dirty.perfer = true; return; } clearTimeout(nvPinta.t); nvPinta.t = setTimeout(() => { if (!st.plan && !$('.arrs')) invalidate('perfer'); }, NV.cua.length || NV.n ? 700 : 60);
}
const nvLi = p => { const x = nvDe(p); if (x) { const [t, c] = nvTot(x); return `<div class="rx nv"><span class="nv${c}">${UI.neu}${t}</span></div>`; } return st.ordC === 'neu' && NV.on.has(p.id) ? `<div class="rx nv"><span>${UI.neu}Mirant la neu…</span></div>` : ''; };
const nvNo = p => !navigator.onLine && !cdQuan() ? 'Sense connexió: no es pot mirar' : NV.on.has(p.id) || !NV.m ? 'Mirant el satèl·lit…' : NV.mal[p.id] ? 'Ara no es pot consultar' : 'Toca per mirar-ho';
const nvResum = p => { const x = nvDe(p); if (!x) return nvNo(p); const [t, c] = nvTot(x); return `<span class="${c === 'r' && menaDe(p) !== 'esqui' ? '' : 'nv' + c}">${t}</span>${x.dia && (!x.g || Date.now() - new Date(x.dia + 'T12:00') > 3.5 * 864e5) ? ' · ' + nvFa(x.dia) : ''}`; };
const NVC = {0: '#8b95a0', 1: '#b5651d', 2: '#1e88ff', 3: '#b5651d', 4: '#1e88ff'};
// el perfil de la ruta, pintat segons si hi ha neu: ple si s'ha vist, a ratlles si és una estimació sota els arbres
function nvPerfil(p, x) {
  const P = nvPunts(p), n = x.q.length; if (P.length !== n || n < 3) return ''; const L = P[n - 1][3] || 1; let a = 1e9, b = -1e9; for (const q of P) { a = Math.min(a, q[2]); b = Math.max(b, q[2]); } const te = b > a + 5, X = i => (P[i][3] / L * 320).toFixed(1), Y = i => te ? (74 - (P[i][2] - a) / (b - a) * 62).toFixed(1) : 34; let s = '', i = 0;
  while (i < n - 1) { let j = i + 1; while (j < n - 1 && x.q[j] === x.q[i]) j++; let d = `M${X(i)} 84`; for (let k = i; k <= j; k++) d += `L${X(k)} ${Y(k)}`; const v = +x.q[i]; s += `<path d="${d}L${X(j)} 84Z" fill="${v > 2 ? `url(#nv${v})` : NVC[v]}"/>`; i = j; }
  const pat = v => `<pattern id="nv${v}" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="6" height="6" fill="${NVC[v]}" opacity=".35"/><rect width="3" height="6" fill="${NVC[v]}"/></pattern>`;
  return `<svg class="nvp" viewBox="0 0 320 84" preserveAspectRatio="none" aria-hidden="true"><defs>${pat(3)}${pat(4)}</defs>${s}</svg><div class="nvx"><span>${te ? fmtN(Math.round(P[0][2])) + ' m' : '0'}</span><span>${te ? 'màx. ' + fmtN(Math.round(b)) + ' m · ' : ''}${fmtN(L / 1000, 1)} km</span></div>`;
}
const copUrl = (p, d) => { const c = cimR(p) || cxInici(p), k = d || avDia(0); return `https://browser.dataspace.copernicus.eu/?zoom=13&lat=${c[0].toFixed(4)}&lng=${c[1].toFixed(4)}&datasetId=S2_L2A_CDAS&fromTime=${k}T00%3A00%3A00.000Z&toTime=${k}T23%3A59%3A59.999Z&layerId=1_TRUE_COLOR`; };
function nvDetall(p) {
  const x = nvDe(p); if (!x) { if (!NV.on.has(p.id) && (obert('neu') || st.tl === 'neu')) setTimeout(() => nvBaixa([p]), 0); return `<p class="hint">${nvNo(p)}</p>`; } const te = v => x.q.includes(v), bosc = te('3') || te('4');
  const g = [te('2') || te('4') ? ['2', 'Neu'] : 0, te('1') || te('3') ? ['1', 'Sense neu'] : 0, te('0') ? ['0', 'No s\'hi veu'] : 0].filter(Boolean).map(([v, t]) => `<span style="--c:${NVC[v]}">${t}</span>`).join('') + (bosc ? '<span class="rat">Sota arbres: estimat</span>' : '');
  return `${nvPerfil(p, x)}<div class="leg nvl">${g}</div><p>${x.pc == null ? '' : `<b>${Math.round(x.pc * 100)} %</b> de la ruta amb neu. `}Vist el ${nvDia(x.dia || avDia(0))}${x.vella && x.vella !== x.dia ? ` i, on hi havia núvols, el ${nvDia(x.vella)}` : ''}. <a href="${copUrl(p, x.dia)}" target="_blank" rel="noopener">Mira la imatge ↗</a></p>${x.g ? `${gxTaula(x)}<p class="hint">D'un model ${x.g.k === 'ch' ? `d'1 km (MeteoSwiss)${x.g.aj ? ', corregit amb estacions: falla uns 20 cm' : ': falla uns 30 cm'}` : `de 5 km (KNMI)${x.g.aj ? ', corregit amb estacions: falla uns 15 cm' : ': és orientatiu'}`}. No sap on el vent se l'ha endut.</p>` : '<p class="hint">No diu quanta n\'hi ha, ni si ha nevat o s\'ha fos després.</p>'}<div class="cbt gxb"><button type="button" class="btn" data-nvmapa="neu">${UI.neu}Neu al mapa</button><button type="button" class="btn" data-nvmapa="gruix">${UI.gruix}Gruix al mapa</button></div>`;
}
// per ordenar: primer les que tenen neu des de l'inici, després segons quant s'hi camina; al final, les que no se saben
const nvPes = p => { const x = nvDe(p); return !x || x.pc == null || x.vist < .3 ? 1e8 : x.pc < .05 ? 1e7 : x.c < 0 ? 1e6 - x.pc * 1e5 : (x.g && x.g.c < 0 ? 5e5 : 0) + Math.max(x.sense + x.nse < 150 ? 0 : x.sense + x.nse * .7, x.g && x.g.c >= 0 ? x.g.m : 0) + (1 - x.pc) * 100; };
const onSocA = () => LLOC.p || (ls.get('ultLloc', null) || []).slice(0, 2);
function ordenaI(I, o) {
  if (o === 'meu') return I; const J = onSocA(), v = x => { if (x.t !== 'pl') return 1e9; const p = x.o, a = planAval(p), w = rxDe(p), i = cpLin(p)[0]; const cx = o === 'prop' && cxDe(p); return o === 'neu' ? nvPes(p) : o === 'prop' ? cx ? cx.s : J.length === 2 && i ? hav(J[0], J[1], i[0][0], i[0][1]) / 11 : 1e8 : o === 'curta' ? hoursFor(p.km, p.up || 0, menaDe(p)) : o === 'up' ? p.up || 0 : o === 'perill' ? a && a.v > 0 && rxDia() < 2 ? a.v : 9 : o === 'sol' ? w && w.s != null ? -w.s : 1e6 : w && w.v != null ? w.v : 1e6; };
  return I.map(x => [v(x), x]).sort((a, b) => a[0] - b[0] || a[1].n - b[1].n).map(x => x[1]);
}
const capDia = R => { const k = rxDia(), D = new Date(Date.now() + 2 * 864e5); return `<div class="cdia"><div class="seg" role="group" aria-label="Dia">${['Avui', 'Demà', DW.format(D)].map((n, i) => `<button type="button" data-rxd="${i}" class="${i === k ? 'on' : ''}">${n}</button>`).join('')}</div><button type="button" class="fsel${ordAra() !== 'meu' ? ' on' : ''}" id="ordC" aria-haspopup="listbox">${ORD[ordAra()]}</button></div>`; };
/* enviar una carpeta sencera: un zip amb un GPX per ruta (el llegeix qualsevol app) i una fitxa perquè aquí torni a sortir igual */
async function enviaCarp(l) {
  toast('Preparant la carpeta…', 0); try {
    const I = carpItems(l), F = [], V = new Set(), P = []; for (const x of I) if (x.t === 'pl') { let n = slug(x.o.name) || 'ruta'; while (V.has(n)) n += '-2'; V.add(n); F.push([`${String(x.n).padStart(2, '0')} ${n}.gpx`, await ask('gpx', {gid: 'plan:' + x.id, name: x.o.name, wpts: [...(x.o.wpts || []), ...(x.o.pk || []).map(k => [k.n, k.la, k.lo])].map(w => [w[0], w[1], w[2], null])})]); P.push(Object.fromEntries(Object.entries(x.o).filter(([k]) => k[0] !== '_' && !['fet', 'pend'].includes(k)))); }
    const items = l.items.map(i => i.t === 'p' ? {t: 'p', id: i.id, row: i.row || (p => p && [p.id, p.name, p.k, p.ele, p.lat, p.lon, p.sub || ''])(st.pts.get(i.id))} : i); F.push(['carpeta.json', JSON.stringify({app: 'rutes-i-cims', carpeta: 1, id: l.id, nom: l.nom, plans: P, items})]);
    const u = await ask('zipa', {F}); $('#toast').hidden = true; await shareFile(new Blob([u], {type: 'application/zip'}), (l.nom.normalize('NFC').replace(/[^\p{L}\d ._-]+/gu, ' ').trim() || 'Carpeta') + '.zip', l.nom);
  } catch (e) { toast('No s\'ha pogut enviar: ' + e.message, 5000); }
}
async function rebCarp(j) {
  const tx = (s, n) => String(s || '').slice(0, n), P = (j.plans || []).filter(p => p && p.id && Array.isArray(p.polys)).slice(0, 300), tinc = new Set(st.plans.map(p => p.id)); let nous = 0;
  for (const p of P) if (!tinc.has(p.id)) { st.plans.push({id: tx(p.id, 40), name: tx(p.name, 90) || 'Ruta', mode: MODES.includes(p.mode) ? p.mode : 'peu', ...(MENA[p.sub] ? {sub: p.sub} : {}), polys: p.polys.map(String), km: +p.km || 0, up: +p.up || 0, hasEle: !!p.hasEle, wpts: Array.isArray(p.wpts) ? p.wpts.filter(w => Array.isArray(w) && isFinite(w[1]) && isFinite(w[2])).map(w => [tx(w[0], 80), +w[1], +w[2]]) : [], ...(Array.isArray(p.pk) ? {pk: p.pk.filter(k => k && isFinite(k.la) && isFinite(k.lo)).slice(0, 50).map(k => ({id: newId(), la: +k.la, lo: +k.lo, n: tx(k.n, 60)}))} : {}), at: today(), src: tx(p.src, 200), ...(p.draw && Array.isArray(p.draw.pts) ? {draw: p.draw} : {})}); nous++; }
  let l = st.ulists.find(x => x.id === j.id && x.carp); if (!l) { l = newList(tx(j.nom, 60) || 'Carpeta', true); l.id = tx(j.id, 40) || l.id; }
  for (const i of j.items || []) { if (!i || !i.id || ulHas(l, i.t, i.id)) continue; if (i.t === 'pl' && planById(i.id)) l.items.push({t: 'pl', id: i.id}); else if (i.t === 'p' && Array.isArray(i.row)) { l.items.push({t: 'p', id: i.id, row: i.row}); if (!st.pts.has(i.id)) addPt(i.row); } else if (i.t === 'id' && i.x && /^https:\/\//.test(i.x.url || '') && isFinite(i.x.la) && isFinite(i.x.lo)) l.items.push({t: 'id', id: i.id, x: {...i.x, tx: Array.isArray(i.x.tx) ? i.x.tx.map(String) : []}}); }
  l.us = Date.now(); await savePlans(); await saveUL(); requestCovers(); obreCarp(l.id); toast(nous ? `Carpeta «${l.nom}»: ${nRutes(nous)}` : `«${l.nom}» ja la tenies al dia`, 4000);
}
// el punt blau: on ets, per enviar-ho o dir-ho per telèfon. Funciona sense dades (SMS i trucada)
function obreJo(la, lo, acc) {
  const gm = (v, a, b) => { const u = Math.abs(v), g = Math.floor(u); return `${g}° ${((u - g) * 60).toFixed(3).replace('.', LLENGUA === 'ca' ? ',' : '.')}′ ${v >= 0 ? a : b}`; }, txt = `${la.toFixed(5)}, ${lo.toFixed(5)}`, el = document.createElement('div'); el.className = 'pp jo';
  el.innerHTML = `<h3>Ets aquí</h3><p class="cco">${txt}</p><p class="sub">${gm(la, 'N', 'S')} · ${gm(lo, 'E', 'O')}<br><span class="ealt"></span>± ${fmtN(acc)} m</p><div class="jb"><button type="button" class="btn primary" data-jo="envia">Envia on soc</button><a class="btn" href="tel:112">Truca al 112</a><button type="button" class="btn" data-jr>Refugis a prop</button><button type="button" class="btn" data-jv>Què has vist?</button></div>`; el.querySelector('[data-jv]').onclick = () => obObre(la, lo);
  el.querySelector('[data-jr]').onclick = () => { map.closePopup(); LR.L = LR.L && hav(LR.la, LR.lo, la, lo) < 250 ? LR.L : null; fCarta('r'); lrBusca(la, lo); };
  ask2('ele', {pts: [[la, lo]]}).then(e => { if (e && e[0] > -100) el.querySelector('.ealt').textContent = fmtN(Math.round(e[0])) + ' m · '; }).catch(() => {});
  el.querySelector('[data-jo]').onclick = async () => { const t = `Soc aquí: ${txt} (± ${Math.round(acc)} m, ${new Date().toTimeString().slice(0, 5)})\nhttps://www.google.com/maps?q=${la.toFixed(5)},${lo.toFixed(5)}`; try { if (NATIVE) await PLUG('Share').share({text: t}); else if (navigator.share) await navigator.share({text: t}); else { await navigator.clipboard.writeText(t); toast('Copiat', 2000); } } catch (e) {} };
  L.popup({minWidth: 230, maxWidth: 290, offset: [0, -6], closeButton: false}).setLatLng([la, lo]).setContent(el).openOn(map);
}
let avPlansAsked = 0;
function renderPlans() { if (DR.on) return; if (DR.pend) { DR.rep = true; return; } const a = document.activeElement, viu = a && a.id && a.matches('#p-perfer [data-filtra]') && [a.id, a.value]; pintaPlans(); const i = viu && document.getElementById(viu[0]); if (i) { i.value = viu[1]; i.focus({preventScroll: true}); filtraLl(i); } }
function pintaPlans() { const l = carpOn(); if (st.carp && !l) st.carp = null; if (perFer().length && !AV.t && navigator.onLine && Date.now() - avPlansAsked > 6e5) { avPlansAsked = Date.now(); loadAllaus().then(() => { if (AV.data) invalidate('perfer'); }).catch(() => {}); } if (st.plan) renderPlan(planById(st.plan)); else if (l) renderCarp(l); else renderPerFer(); carpPinta(); }
const filtre = (id, t) => `<input type="search" class="cff" id="${id}" data-filtra placeholder="${t}" autocomplete="off" enterkeyhint="search">`;
const carpQue = l => { const I = carpItems(l), n = I.filter(x => x.t === 'pl').length, a = I.length - n; return I.length ? [n ? nRutes(n) : '', a ? `${a} ${a === 1 ? 'lloc o idea' : 'llocs o idees'}` : ''].filter(Boolean).join(' · ') : 'Buida'; };
const carpFila = l => { const on = CM().has(l.id), c = carpCol(l); return `<div class="cfr" data-cf="${esc(l.id)}" data-nom="${esc(l.nom)}">${fila(`data-carp="${esc(l.id)}"`, `<span${c ? ` style="color:${c}"` : ''}>${UI.carpeta}</span>`, esc(l.nom), carpQue(l))}<button type="button" class="cpu${on ? ' on' : ''}" data-cfull="${esc(l.id)}" aria-pressed="${on}" aria-label="Mostra la carpeta al mapa">${on ? UI.ull : UI.ullNo}</button></div>`; };
// fins a 6, totes; si n'hi ha més, les 4 primeres i les que són al mapa. La resta, amb un buscador
function carpLlista(C) {
  if (C.length <= 6) return `<div class="grp">${C.map(carpFila).join('')}</div>`;
  if (st.cfTot) return `<div class="grp">${filtre('cpF2', 'Busca una carpeta')}${C.map(carpFila).join('')}${fila('data-cfmes', UI.avall, 'Només les primeres', '', '', 'cfg')}</div>`;
  const D = C.filter((l, i) => i < 4 || CM().has(l.id)); return `<div class="grp">${D.map(carpFila).join('')}${fila('data-cfmes', UI.busca, 'Totes les carpetes', '', C.length)}</div>`;
}
// en repintar mentre busques, el que has escrit es queda
const filtraLl = i => { const n = nzs(i.value.trim()), g = i.parentElement; let q = 0; for (const e of g.querySelectorAll('[data-nom]')) { const si = nzs(e.dataset.nom).includes(n); e.hidden = !si; q += si; } return q; };
document.addEventListener('input', e => { const i = e.target; if (i.matches && i.matches('[data-filtra]')) { const q = filtraLl(i); if (i.id === 'tcF') tcNova(i.value.trim(), q); } });
/* triar carpeta: el mateix quadre des d'una ruta, una idea, un cim o un fitxer acabat d'obrir */
let TRC = null;
function triaCarpeta({ara = null, cap = true, fet}) {
  const C = recents(carps()), m = C.length > 6; TRC = {fet};
  $('#triaC .card').innerHTML = `<b>A quina carpeta?</b>${m ? filtre('tcF', 'Busca o crea una carpeta') : ''}${C.length ? `<div class="tcl">${cap && ara ? '<button type="button" data-tc="" data-nom="Sense carpeta"><i></i><span>Sense carpeta</span></button>' : ''}${C.map(l => `<button type="button" data-tc="${esc(l.id)}" data-nom="${esc(l.nom)}" class="${ara === l.id ? 'on' : ''}">${UI.carpeta}<span>${esc(l.nom)}</span><small>${ara === l.id ? '✓' : ''}</small></button>`).join('')}</div>` : ''}<div id="tcN"></div><button type="button" class="btn ghost block" data-tcno>Cancel·la</button>`;
  tcNova('', 1); $('#triaC').hidden = false; if (!C.length) tcEscriu();
}
function tcNova(t, q) { const g = $('#tcN'); g.innerHTML = `<button type="button" class="btn block" data-tcnova="${esc(t)}">${t ? `＋ Crea «${esc(t)}»` : '＋ Carpeta nova'}</button>`; g.hidden = !!t && $$('#triaC [data-tc]').some(b => nzs(b.dataset.nom) === nzs(t)); }
function tcEscriu() { $('#tcN').innerHTML = '<div class="ulnew"><input id="tcNom" placeholder="Nom de la carpeta" maxlength="60" enterkeyhint="done"><button type="button" class="btn primary" data-tcmk>Crea</button></div>'; $('#tcNom').focus(); }
const tcTanca = l => { const t = TRC; TRC = null; $('#triaC').hidden = true; if (t && l !== undefined) t.fet(l); };
$('#triaC').onclick = e => { const b = e.target.closest('button'); if (!b) { if (e.target.id === 'triaC') tcTanca(); return; } if ('tcno' in b.dataset) return tcTanca(); if ('tc' in b.dataset) return tcTanca(b.dataset.tc ? carps().find(l => l.id === b.dataset.tc) : null); if ('tcnova' in b.dataset) return b.dataset.tcnova ? tcTanca(newList(b.dataset.tcnova, true)) : tcEscriu(); if ('tcmk' in b.dataset) { const v = $('#tcNom').value.trim(); if (v) tcTanca(newList(v, true)); else $('#tcNom').focus(); } };
$('#triaC').addEventListener('keydown', e => { if (e.key === 'Enter' && e.target.id === 'tcNom') $('#triaC [data-tcmk]').click(); });
// s'ha desat: es diu on, i amb un toc es canvia de carpeta. Mai es pregunta abans
function desatA(txt, nom, mou) { toastB(txt, nom ? 'Canvia' : 'Carpeta', () => triaCarpeta({ara: (carps().find(l => l.nom === nom) || {}).id, fet: l => { mou(l); carpPinta(); toast(l ? `Ara és a «${l.nom}»` : 'Ara és sense carpeta', 2500); }}), 7000); }
// el número i el color que té al mapa, si s'hi veu
const solY = p => { const l = solVista()[0], i = l ? l.items.findIndex(q => q.id === p.id) : -1; return i < 0 ? {} : {n: i + 1, col: carpCol(l) || CCOL[i % CCOL.length]}; };
function renderPerFer() {
  const F = st.follow, C = carps(), S = solts(); cxLlista(S);
  $('#p-perfer').innerHTML = `${F ? `<div class="sec follow-on"><h3>${F.lliure ? 'Gravant una sortida' : 'Seguint: ' + esc(F.name)}</h3><div class="btns"><button class="btn" data-fshow>Mostra-la</button><button class="btn ghost" data-fstop>Acaba</button></div></div>` : ''}
    ${accH()}${esbHtml()}
    ${C.length ? `<div class="ordh"><h2>Carpetes</h2><span><button type="button" class="cplk" data-cpnova>＋ Nova</button></span></div>${carpLlista(C)}` : ''}
    <div class="ordh"><h2>${C.length ? 'Sense carpeta' : 'Rutes'}</h2><span>${S.length > 1 ? `<button type="button" class="cplk" data-carp="*">${UI.mapa}Totes al mapa</button>` : ''}${C.length ? '' : '<button type="button" class="cplk" data-cpnova>＋ Carpeta</button>'}</span></div>
    ${capAv()}
    <ul class="list pfl sol">${S.map(p => rutaLi(p, null, solY(p))).join('') || (C.length ? '<li class="empty">Totes són en alguna carpeta.</li>' : '<li class="empty">Encara no hi tens cap ruta. Comença amb un dels botons de dalt.</li>')}</ul>${C.length && S.length && !ls.get('drVist', false) ? '<p class="hint">Prem i aguanta una ruta per portar-la a una carpeta.</p>' : ''}${avNota(S)}${acabades()}${arxHtml()}${fetesHtml()}`;
}
/* ---------- arrossegar a «Per fer» ----------
   Prem i aguanta: una carpeta es mou de lloc; el que hi ha dins d'una carpeta també, i si surt del panell cap al mapa es pot portar a una altra;
   una ruta sense carpeta, o una idea, es porta fins a una carpeta. */
const DR = {on: false, pend: false, rep: false};
for (const P_ of [$('#p-perfer'), $('#p-sugg')]) {
  let T = null, D = null;
  const deixa = () => { if (T) clearTimeout(T.tm); T = null; DR.pend = false; if (DR.rep) { DR.rep = false; setTimeout(renderPlans, 0); } if (DR.repI) { DR.repI = false; setTimeout(pintaIdees, 0); } };
  P_.addEventListener('touchmove', e => { if (DR.on) e.preventDefault(); }, {passive: false});
  P_.addEventListener('contextmenu', e => { if (e.target.closest('li[data-plan],li[data-cpx],li[data-idea],.cfr')) e.preventDefault(); });
  P_.addEventListener('pointerdown', e => {
    if (D || (st.plan && P_.id === 'p-perfer') || (e.pointerType === 'mouse' && e.button) || e.target.closest('input,.cpu,.avn,.avx,.addl,.fetes')) return;
    const c = e.target.closest('.cfr'), li = e.target.closest('.pfl li[data-plan],.pfl li[data-cpx],li[data-idea]'), el = c || li; if (!el || (c && $('#cpF2') && $('#cpF2').value)) return;
    deixa(); DR.pend = true; T = {el, tipus: c ? 'carpeta' : li.dataset.idea ? 'idea' : st.carp && st.carp !== '*' && (st.ordC || 'meu') === 'meu' ? 'dins' : 'ruta', x: e.clientX, y: e.clientY, id: e.pointerId, tm: setTimeout(agafa, 330)};
  });
  // el quadre de carpetes, damunt del mapa
  const etiqueta = () => { D.g = document.createElement('div'); D.g.className = 'drg'; D.g.textContent = (D.el.querySelector('.nm,b') || D.el).textContent.trim(); document.body.append(D.g); };
  // des de dins d'una carpeta: una tira a dalt de tot; en tocar-la surten les altres
  const tira = () => { D.t = document.createElement('div'); D.t.className = 'drt'; D.t.innerHTML = `${UI.carpeta}Porta-la a una altra carpeta`; document.body.append(D.t); };
  const moll = () => {
    const ara = D.tipus === 'dins' ? carpOn() : null, C = carps().filter(l => l !== ara); D.k = document.createElement('div'); D.k.className = 'drk';
    D.k.innerHTML = `<b>Porta-la a una carpeta</b><div>${C.slice(0, C.length > 9 ? 8 : 9).map(l => `<span data-drc="${esc(l.id)}">${UI.carpeta}${esc(l.nom)}</span>`).join('')}${C.length > 9 ? '<span data-drc="mes">Altres…</span>' : ''}<span data-drc="nova">＋ Nova</span></div>`; document.body.append(D.k); D.el.classList.add('duta');
  };
  const agafa = () => {
    const t = T; T = null; DR.pend = DR.rep = false; if (!t || !t.el.isConnected) return; const {el} = t; D = {...t, y0: t.y, box: el.parentElement}; DR.on = true; tic(); $('#toast').hidden = true; etiqueta();
    if (D.tipus === 'carpeta' || D.tipus === 'dins') { el.classList.add('mou'); if (D.tipus === 'dins') tira(); } else moll(); segueix();
    const auto = () => { if (!D) return; const r = body.getBoundingClientRect(), k = D.k && D.k.getBoundingClientRect().bottom, d0 = Math.max(r.top, k || 0, 0), b0 = Math.min(r.bottom, innerHeight - ($('.tabs')?.offsetHeight || 0)), mg = Math.max(50, Math.min(75, (b0 - d0) * .2)), da = d0 + mg, ba = b0 - mg, lliure = !(k && D.y < k + 4) && !(D.t && D.y < D.t.getBoundingClientRect().bottom + 6);
      const v = !lliure ? 0 : D.y < da ? -Math.min(18, 5 + (da - D.y) / 4) : D.y > ba ? Math.min(18, 5 + (D.y - ba) / 4) : 0; if (v) { const a = body.scrollTop; body.scrollTop += v; if (body.scrollTop !== a) { D.y0 -= body.scrollTop - a; if (D.k) segueix(); else ordena_(); } } requestAnimationFrame(auto); }; requestAnimationFrame(auto);
  };
  const segueix = () => { D.g.style.transform = `translate(${Math.max(8, Math.min(innerWidth - D.g.offsetWidth - 8, D.x - D.g.offsetWidth / 2))}px,${D.y > 96 ? D.y - 82 : D.y + 46}px)`; if (!D.k) return; const q = document.elementFromPoint(D.x, D.y), s = q && q.closest('[data-drc],.cfr'); if (s !== D.s) { if (D.s) D.s.classList.remove('sob'); D.s = s; if (s) { s.classList.add('sob'); tic(); } } };
  const ordena_ = () => {
    if (D.tipus === 'dins') {   // fora del panell: cap a una altra carpeta
      if (!D.k && D.y < D.t.getBoundingClientRect().bottom + 4) { D.el.classList.remove('mou'); D.el.style.transform = ''; D.t.style.visibility = 'hidden'; moll(); tic(); }
      if (D.k) { if (D.y > D.k.getBoundingClientRect().bottom + 14) { D.k.remove(); if (D.s) D.s.classList.remove('sob'); D.k = D.s = null; D.t.style.visibility = ''; D.el.classList.remove('duta'); D.el.classList.add('mou'); const e = D.el.getBoundingClientRect(); D.y0 = e.top + e.height / 2; } else return segueix(); }
    }
    for (let n = 0, canvi = true; canvi && n < 200; n++) { canvi = false; for (const el of D.box.children) { if (el === D.el || !el.matches('.cfr,li')) continue; const r = el.getBoundingClientRect(), mig = r.top + r.height / 2, sota = D.el.compareDocumentPosition(el) & 4; if (sota ? D.y > mig : D.y < mig) { const t0 = D.el.offsetTop; if (sota) el.after(D.el); else el.before(D.el); D.y0 += D.el.offsetTop - t0; if (!n) tic(); canvi = true; break; } } }
    { const e = D.el, t = [...D.box.children].filter(x => x.matches('.cfr,li')), a = t[0].offsetTop - e.offsetTop - 14, b = t[t.length - 1].offsetTop + t[t.length - 1].offsetHeight - e.offsetTop - e.offsetHeight + 14; e.style.transform = `translateY(${Math.max(a, Math.min(b, D.y - D.y0))}px)`; } segueix();
  };
  addEventListener('pointermove', e => { if (T && e.pointerId === T.id && Math.hypot(e.clientX - T.x, e.clientY - T.y) > 9) return deixa(); if (!D || e.pointerId !== D.id) return; D.x = e.clientX; D.y = e.clientY; if (D.tipus === 'carpeta' || D.tipus === 'dins') ordena_(); else segueix(); });
  const fi = bo => e => {
    if (T && e.pointerId === T.id) deixa(); if (!D || e.pointerId !== D.id) return; const d = D; D = null; DR.on = false; if (DR.repI) { DR.repI = false; setTimeout(pintaIdees, 0); } d.el.classList.remove('mou', 'duta'); d.el.style.transform = ''; for (const e of [d.g, d.k, d.t]) if (e) e.remove(); if (d.s) d.s.classList.remove('sob');
    const para = ev => { ev.stopPropagation(); ev.preventDefault(); }; P_.addEventListener('click', para, {capture: true, once: true}); setTimeout(() => P_.removeEventListener('click', para, {capture: true}), 60);
    if (!bo) return renderPlans(); const cop = JSON.stringify(st.ulists), des = ls.get('idDes', []);
    if (d.tipus === 'carpeta') { const V = [...d.box.querySelectorAll('.cfr')].map(x => x.dataset.cf), S = new Set(V); let i = 0; st.ordre.carps = carps().map(l => S.has(l.id) ? V[i++] : l.id); saveOrdre(); }
    else if (d.s) {
      const q = d.s.dataset.drc || d.s.dataset.cf, l0 = d.tipus === 'dins' ? carpOn() : null, x = d.tipus === 'idea' ? idTroba(d.el.dataset.idea) : null;
      const posa = l => { if (!l) return; if (l0) { const it = l0.items.find(i => i.id === d.el.dataset.cpx); if (it && l !== l0) { l0.items = l0.items.filter(i => i !== it); if (!ulHas(l, it.t, it.id)) l.items.push(it); l.us = Date.now(); saveUL(); invalidate('reptes'); } } else if (x) posaIdea(x, l); else posaCarpeta([d.el.dataset.plan], l);
        ls.set('drVist', true); renderPlans(); toastDesfes(`Ara és a «${l.nom}»`, () => { st.ulists = JSON.parse(cop); if (x) ls.set('idDes', des); saveUL(); invalidate('perfer', 'reptes'); renderPlans(); }); };
      if (q === 'mes' || q === 'nova') { triaCarpeta({cap: false, fet: posa}); if (q === 'nova') tcEscriu(); } else posa(carps().find(l => l.id === q));
    } else if (d.tipus === 'dins') { const l = carpOn(), O = [...d.box.children].map(x => x.dataset.cpx); if (l) { l.items = [...l.items].sort((a, b) => (O.indexOf(a.id) + 1 || 1e6) - (O.indexOf(b.id) + 1 || 1e6)); saveUL(); } }
    renderPlans();
  };
  addEventListener('pointerup', fi(true)); addEventListener('pointercancel', fi(false));   // a la finestra: en moure la fila de lloc, el navegador en perd la captura
}
async function carpClic(e) {
  const q = s => e.target.closest(s); let b;
  if (b = q('[data-esbt]')) { const k = b.dataset.esbt, E = esbs()[k]; treuEsb(k); renderPlans(); toastDesfes('Esborrany esborrat', () => { esbs()[k] = E; desaEsbs(); renderPlans(); }); return true; }
  if (b = q('[data-esb]')) { continuaEsb(b.dataset.esb); return true; }
  if (b = q('[data-solull]')) { const M = SOLV(), id = b.dataset.solull; if (M.has(id)) M.delete(id); else M.add(id); for (const k of M) if (!planById(k)) M.delete(k); ls.set('solMap', [...M]); tic(); const y = body.scrollTop; renderPlans(); body.scrollTop = y; if (M.has(id)) { if (!ample() && sheetState === 'ple') setSheet('mig'); carpEnquadra(solVista()); } return true; }
  if (b = q('[data-carp]')) return obreCarp(b.dataset.carp), true;
  if (b = q('[data-cfull]')) { const l = carps().find(l => l.id === b.dataset.cfull), M = CM(); if (!l) return true; if (M.has(l.id)) M.delete(l.id); else { if (!carpItems(l).length) return toast('Encara és buida', 2500), true; M.add(l.id); if (carpItems(l).every(x => (l.amaga || []).includes(x.id))) { l.amaga = []; saveUL(); } } ls.set('carpMap', [...M]); tic(); const y = body.scrollTop; renderPlans(); body.scrollTop = y; if (M.has(l.id)) { if (!ample() && sheetState === 'ple') setSheet('mig'); carpEnquadra(); } return true; }
  if (q('[data-cfmes]')) { st.cfTot = !st.cfTot; renderPlans(); return true; }
  if (q('[data-cpnova]')) { const l = newList('Carpeta nova', true); obreCarp(l.id); st.carpTria = solts().length > 0; st.canviaNom = l.id; renderPlans(); const i = $('#cpName'); i.focus(); i.select(); return true; }
  if (q('[data-cpt]')) { st.carp = null; CP.sel = null; map.closePopup(); renderPlans(); body.scrollTop = 0; return true; }
  if (st.plan || !st.carp) return false; const l = carpOn(); if (!l) return false;
  if (b = q('[data-cpull]')) { const id = b.dataset.cpull, A = l.amaga = l.amaga || [], i = A.indexOf(id); if (i < 0) A.push(id); else A.splice(i, 1); if (l.id !== '*') saveUL(); renderPlans(); return true; }
  if (b = q('[data-rxd]')) { st.wxK = +b.dataset.rxd; if (st.wxK < 2) { AV.pick = avDia(st.wxK); await avApply(); avRefresca(); } renderPlans(); return true; }
  if (b = q('#ordC')) { obreMenu(b, ordOp(), ordAra(), v => { st.ordC = v; if (v === 'prop' && onSocA().length !== 2) onSoc(); renderPlans(); }); return true; }
  if (q('[data-cpenv]')) { enviaCarp(l); return true; }
  if (q('[data-cptot]')) { l.amaga = l.amaga && l.amaga.length ? [] : carpItems(l).map(x => x.id); if (l.id === '*') st.carpAm = l.amaga; else saveUL(); renderPlans(); if (!l.amaga.length) carpEnquadra(); return true; }
  if (b = q('[data-cptreu]')) { const [t, id] = b.dataset.cptreu.split('|'), cop = l.items; delFromList(l.id, t, id); renderPlans(); toastDesfes('Tret de la carpeta', () => { l.items = cop; saveUL(); invalidate('perfer'); }); return true; }
  if (b = q('[data-cpo]')) { const x = carpItems(l).find(x => x.id === b.dataset.cpo); if (x) carpObre(x); return true; }
  if (q('[data-cpnom]')) { st.canviaNom = l.id; renderPlans(); const i = $('#cpName'); i.focus(); i.select(); return true; }
  if (q('[data-cptria]')) { st.carpTria = !st.carpTria; renderPlans(); return true; }
  if (b = q('[data-cpadd]')) { posaCarpeta([b.dataset.cpadd], l); tic(); renderPlans(); carpEnquadra(); return true; }
  if (q('[data-cparx]')) { const n = carpItems({...l, arx: 1}).filter(x => x.t === 'pl').length; l.arx = today(); const M = CM().has(l.id); CM().delete(l.id); ls.set('carpMap', [...CM()]); saveUL(); tic(); st.carp = null; CP.sel = null; renderPlans(); body.scrollTop = 0; toastDesfes(`«${l.nom}» arxivada amb ${nRutes(n)}. És al final de «Per fer».`, () => { delete l.arx; if (M) { CM().add(l.id); ls.set('carpMap', [...CM()]); } saveUL(); invalidate('perfer'); }); return true; }
  if (q('[data-cpdarx]')) { delete l.arx; l.us = Date.now(); saveUL(); tic(); renderPlans(); toast(`«${l.nom}» torna a ser a «Per fer»`, 3000); return true; }
  if (q('[data-cpdel]')) { const i = st.ulists.indexOf(l); st.ulists = st.ulists.filter(x => x !== l); CM().delete(l.id); ls.set('carpMap', [...CM()]); saveUL(); st.carp = null; CP.sel = null; renderPlans(); body.scrollTop = 0; toastDesfes('Carpeta esborrada. Les rutes hi són totes.', () => { st.ulists.splice(i, 0, l); saveUL(); invalidate('perfer'); }); return true; }
  return false;
}
const cpDesaNom = () => { const l = carpOn(), i = $('#cpName'); if (!l || !i || st.canviaNom !== l.id || document.activeElement === i) return; const v = i.value.trim().slice(0, 60); st.canviaNom = null; if (v) { l.nom = v; saveUL(); } renderPlans(); };
$('#p-perfer').addEventListener('keydown', e => { if (e.target.id === 'cpName' && e.key === 'Enter') e.target.blur(); });
$('#p-perfer').addEventListener('focusout', e => { if (e.target.id === 'cpName') setTimeout(cpDesaNom, 60); });
function offlineHtml(pl) {
  const src = dlSrc(), regs = planRegs(pl.id), job = OFF.job && (OFF.job.id === pl.id || OFF.job.id.startsWith(pl.id + '@')) ? OFF.job : null;
  const have = regs.map(([id, r]) => `<li><div><div class="nm">${r.done ? '✓ ' : ''}${esc(DL[regSrc(r)]?.nom || 'Mapa')}</div><div class="mt">${fmtN(r.keys.length)} trossos · ${fmtMB(r.bytes || 0)}${r.done ? '' : ' · a mitges'}</div></div><div class="rt">${delMapa(id)}</div></li>`).join('');
  const list = have ? `<ul class="list">${have}</ul><p class="hint">Sense cobertura, tria aquest mapa a les capes (ho fa sol si no hi ha connexió). Es veu fins al zoom ${OFF.maxZ}.</p>` : '';
  if (job) return list + `<p>Baixant… ${fmtN(job.done)} de ${fmtN(job.total)} trossos · ${fmtMB(job.bytes)}</p><div class="tr" style="margin-bottom:10px"><i style="width:${(100 * job.done / (job.total || 1)).toFixed(1)}%"></i></div><button class="btn ghost" type="button" data-offstop>Atura la baixada</button>` + satHtml(pl);
  const cur = OFF.idx[regId(pl.id, src)], z = planZona(pl);
  const E = pl._est && pl._est.src === src ? pl._est : null;
  return list + (z ? `<p>Tota la ruta és dins de la zona <b>${esc(ambI(z))}</b>, que ja tens al mòbil: els mapes «Suau» i «OpenStreetMap», el relleu i el 3D funcionen sense cobertura. Només cal baixar-ne un altre si el vols (el satèl·lit, per exemple).</p>` : '') + `<p>Baixa el mapa de tota la ruta i <b>${E ? fmtN(E.km) : 5} km més a cada costat</b>, per si has de canviar de camí. ${E ? `Són ${fmtN(E.n)} trossos, uns ${fmtMB(E.n * 40000)}. ` : ''}${E && E.km < 5 ? `Aquest mapa té un límit de mida i no hi caben 5 km. ` : ''}Millor amb wifi.</p>
    <div class="field"><label>Mapa a baixar</label>${dlSelect()}</div>
    <button class="btn${z ? '' : ' primary'} block" type="button" data-offget>${z && !cur ? 'Baixa aquest altre mapa' : cur && cur.done ? 'Torna a baixar aquest mapa' : cur ? 'Continua la baixada' : `Baixa el mapa${E ? ` (${fmtN(E.km)} km al voltant)` : ''}`}</button>` + satHtml(pl);
}
const delMapa = id => `<button class="btn${st.offSure === id ? ' danger' : ' ghost'}" type="button" data-offdel="${esc(id)}">${st.offSure === id ? 'Segur?' : 'Esborra'}</button>`;   // es confirma amb un segon toc
// files que s'obren al mateix lloc; st.plOb recorda quines són obertes
const obert = k => (st.plOb = st.plOb || new Set()).has(k);
const filaOb = (k, icona, nom, sub, dreta, cos, id = '') => `<div class="fob${obert(k) ? ' ob' : ''}">${fila(`data-pob="${k}" aria-expanded="${obert(k)}"${id ? ` id="${id}"` : ''}`, icona, nom, sub, dreta)}<div class="fco"${obert(k) ? '' : ' hidden'}>${cos}</div></div>`;
// les zones baixades que cobreixen tota la ruta (null si en queda algun tros fora)
function planZona(pl) {
  if (!PK.L.length) return null; const Z = new Set();
  for (const c of pl.polys || []) { const P = RIC.decode3(c), n = Math.max(1, Math.floor(P.length / 80)); for (let i = 0; i < P.length; i += n) { const z = PK.te(P[i][0], P[i][1]); if (!z) return null; Z.add(z.nom); } }
  return Z.size ? [...Z] : null;
}
function offTop(pl) {
  const job = OFF.job && (OFF.job.id === pl.id || OFF.job.id.startsWith(pl.id + '@')), have = planRegs(pl.id).filter(([, r]) => r.done), E = pl._est, z = planZona(pl);
  const sub = job ? `Baixant… ${Math.round(100 * OFF.job.done / (OFF.job.total || 1))} %` : z ? `<span class="ja">✓ Ja el tens: zona ${esc(ambI(z))}</span>` : have.length ? `<span class="ja">✓ Baixat: ${esc(ambI(have.map(([, r]) => (DL[regSrc(r)]?.nom || '').split(' (')[0])))}</span>` : `Baixa'l per anar-hi sense cobertura${E ? ` · uns ${fmtMB(E.n * 40000)}` : ''}`;
  return fila(`data-pob="mapa" id="offTop" aria-expanded="${obert('mapa')}"`, UI.mapa, 'Mapa al mòbil', sub);
}
/* ---------- quant es triga en cotxe fins a l'inici ----------
   Només si la ubicació ja està activada: no es demana mai el permís per això. El càlcul és d'OSRM (FOSSGIS), amb carreteres d'OpenStreetMap: no sap el trànsit ni si un port és tancat.
   Si no respon, Valhalla. Comparat amb Google des de Tarvisio: Pramollo 45 i 45 min; Sella Nevea 25 i 26 (Valhalla en deia 43 i 35). S'hi envia la teva posició arrodonida a uns 100 m. El resultat es guarda una setmana. */
const CX = {on: null, m: null, mal: 0, mll: 0, no: '', ll: 0};
/* Dins d'una app d'Android, el navegador no sap si tens el permís d'ubicació donat (sempre diu «cal preguntar»): s'ha de mirar al sistema.
   Torna null si no es pot saber on ets sense preguntar-ho */
async function llocSap() {
  if (NATIVE && RASTRE()?.ultim) { const o = await RASTRE().ultim().catch(() => null); if (o) return o.on === false || !(o.perm || o.la != null) ? null : o; }
  try { return (await navigator.permissions.query({name: 'geolocation'})).state === 'granted' ? {} : null; } catch (e) { return LLOC.p ? {} : null; }
}
const cxOn = async () => {
  const u = ls.get('ultLloc', null); if (st.follow && st.follow.fix) return [st.follow.fix.la, st.follow.fix.lo]; if (LLOC.p && u && Date.now() - u[3] < 18e5) return LLOC.p;
  const o = await llocSap(); if (!o) return null; if (o.t && Date.now() - o.t < 18e5) return LLOC.p = [o.la, o.lo];
  return new Promise(f => navigator.geolocation.getCurrentPosition(p => { desaLloc(p); f(LLOC.p); }, () => f(o.t && Date.now() - o.t < 432e5 ? [o.la, o.lo] : null), {maximumAge: 18e5, timeout: 8000}));
};
const cxInici = pl => { const c = cpLin(pl)[0]; return c && c[0] ? [c[0][0], c[0][1]] : null; };
const cxClau = (a, b) => `${a[0].toFixed(2)},${a[1].toFixed(2)}|${b[0].toFixed(3)},${b[1].toFixed(3)}`;
// el que ja se sap, sense esperar: des d'on eres l'última vegada
const cxMem = () => { if (CX.m) return CX.m; CX.m = ls.get('cotxe', {}); for (const k in CX.m) if (CX.m[k].v !== 3) delete CX.m[k]; return CX.m; };
const cxDe = pl => { const a = CX.p, b = cxInici(pl); if (!a || !b) return null; const y = cxMem()[cxClau(a, b)], x = y && Date.now() - y.t < 7 * 864e5 ? y : null, c = cxCor(a, b); return c ? {m: 0, p: 0, f: 0, ...x, s: c.m * 60, meu: 1} : x; };
const cxDesa = (a, b, x) => { const m = cxMem(); m[cxClau(a, b)] = {...x, v: 3, t: Date.now()}; const K = Object.keys(m); if (K.length > 200) for (const k of K.sort((x, y) => m[x].t - m[y].t).slice(0, 60)) delete m[k]; ls.set('cotxe', m); };
const cxTx = s => { const m = Math.round(s / 60); if (m < 60) return `${m < 10 ? Math.max(1, m) : Math.round(m / 5) * 5} min`.replace('60 min', '1 h'); const q = Math.round(m / 5) * 5; return `${Math.floor(q / 60)} h${q % 60 ? ' ' + String(q % 60).padStart(2, '0') : ''}`; };
const cxBoto = pl => { const x = cxDe(pl); return `<button class="arr" type="button" aria-label="${x ? `Com arribar-hi: ${cxT(x)} en cotxe` : 'Com arribar-hi'}" data-parriba>${UI.cotxe}<b>${x ? cxT(x) : 'Arribar-hi'}</b></button>`; };
const cxPeu = pl => { const x = cxDe(pl); return x ? `${cxT(x)} en cotxe${x.m ? ` · ${fmtN(Math.round(x.m / 1000))} km` : ''}${x.pt ? ' · amb peatge' : ''}<br>${x.meu ? 'El temps que hi has posat tu' : 'Sense comptar trànsit ni ports tancats'}${x.p > 400 ? `<br>Els últims ${nvM(x.p)}, per pista` : ''}${x.f > 300 ? `<br>La carretera acaba ${nvM(x.f)} abans de l\'inici` : ''}` : CX.no === 'lloc' ? 'Activa la ubicació per veure quant s\'hi triga en cotxe' : ''; };
const cxQue = p => { const x = cxDe(p); return x ? ` · <span class="cxl">${UI.cotxe}${cxT(x)}</span>` : ''; }, cxLi = p => `<span data-cxp="${esc(p.id)}">${cxQue(p)}</span>`;
/* TomTom, si hi has posat la teva clau (gratuïta, sense targeta): sap a quina velocitat s'hi va de debò. Sempre sense trànsit: es mira a la tarda i s'hi va a primera hora. Es queda en aquest mòbil i no va a les còpies.
   Sense clau, o si no respon, OSRM. Comparat amb 11 rutes conegudes: OSRM corregit s'equivoca un 10 % de mitjana, Valhalla un 15 */
let ttK = null, ttM = ''; DB.get('tomtom').then(c => { if (c && c.clau) { ttK = c.clau; st.dirty.ajustos = true; } }).catch(() => {});
async function cxTomTom(a, b, k = ttK) {
  const r = await fetch(`https://api.tomtom.com/routing/1/calculateRoute/${a[0].toFixed(3)},${a[1].toFixed(3)}:${b[0].toFixed(5)},${b[1].toFixed(5)}/json?key=${encodeURIComponent(k)}&traffic=false&travelMode=car&routeRepresentation=summaryOnly&computeTravelTimeFor=all`, {signal: AbortSignal.timeout ? AbortSignal.timeout(9000) : undefined}); if (!r.ok) throw new Error('tt' + r.status);
  const s = ((await r.json()).routes || [])[0]?.summary; if (!s || !(s.travelTimeInSeconds > 0)) throw new Error('cap'); return {s: s.noTrafficTravelTimeInSeconds || s.travelTimeInSeconds, m: s.lengthInMeters, p: 0, f: 0, tt: 1};
}
const cxLliure = (a, b) => cxOsrm(a, b).catch(() => cxValhalla(a, b)), cxCalc = (a, b) => ttK ? cxTomTom(a, b).catch(() => cxLliure(a, b)) : cxLliure(a, b);
const cxBe = x => !!(x && x.m && (!ttK || x.tt));
/* el temps que hi has posat tu mana: per a la mateixa sortida (3 km) i el mateix inici de ruta (1 km), per sempre */
const cxCor = (a, b) => ls.get('cxCor', []).find(c => hav(c.a[0], c.a[1], a[0], a[1]) < 3000 && hav(c.b[0], c.b[1], b[0], b[1]) < 1000);
const cxT = x => x.meu && x.s < 5400 ? `${Math.round(x.s / 60)} min` : cxTx(x.s);
function cxCorregeix(pl) {
  const a = CX.p, b = cxInici(pl), x = cxDe(pl); if (!a || !b) return; const c = cxCor(a, b), e = $('#openAs'), k = $('#openAs .card'), tanca = () => { e.hidden = true; k.onsubmit = null; };
  k.innerHTML = `<b>Quant s'hi triga?</b><p>Des d'on ets ara, sense trànsit.</p><form><div class="field"><label for="cxM">Minuts</label><input id="cxM" type="number" inputmode="numeric" min="1" max="1500" required value="${x ? Math.round(x.s / 60) : ''}"></div><button class="btn primary block" type="submit">Desa</button></form>${c ? '<button type="button" class="btn block" data-cxno>Torna al calculat</button>' : ''}<button type="button" class="btn ghost block" data-oa="no">Cancel·la</button>`;
  const desa = m => { const L = ls.get('cxCor', []).filter(q => !(c && q.a[0] === c.a[0] && q.a[1] === c.a[1] && q.b[0] === c.b[0] && q.b[1] === c.b[1])); if (m) L.unshift({a: a.map(v => +v.toFixed(3)), b: b.map(v => +v.toFixed(4)), m}); ls.set('cxCor', L.slice(0, 200)); tanca(); st.dirty.perfer = true; if (st.plan === pl.id) renderPlan(pl); };
  k.onsubmit = ev => { ev.preventDefault(); const m = Math.round(+$('#cxM').value); if (m > 0 && m <= 1500) desa(m); }; const n = k.querySelector('[data-cxno]'); if (n) n.onclick = ev => { ev.stopPropagation(); desa(0); };
  e.hidden = false; $('#cxM').focus(); $('#cxM').select();
}
const ttHtml = () => `<div class="sec"><p>Sempre sense trànsit, com a primera hora del matí. Si un temps no quadra, toca el botó del cotxe a la ruta i corregeix-lo: l'app se'l queda.</p></div>` + (ttK ? `<div class="sec"><h3>TomTom</h3><p>Els temps venen de TomTom, amb la teva clau.</p><button class="btn block" type="button" id="ttFora">Treu la clau</button></div>`
  : `<div class="sec"><h3>TomTom, si en vols provar un altre</h3><ol><li>Crea un compte gratuït a <a href="https://developer.tomtom.com" target="_blank" rel="noopener">developer.tomtom.com</a>. No demana targeta.</li><li>Copia la clau («API key») i enganxa-la aquí.</li></ol><form id="ttForm"><div class="field"><label for="ttC">Clau de TomTom</label><input id="ttC" type="password" autocomplete="off" required></div><button class="btn primary block" type="submit">Comprova i desa</button></form>${ttM ? `<p class="err">${esc(ttM)}</p>` : ''}<p class="hint">La clau es queda en aquest mòbil. Gratis fins a 2.500 consultes al dia.</p></div>`);
async function ttDesa(k) {
  if (k.length < 10) return toast('Enganxa la clau sencera', 3000); if (!navigator.onLine) return toast('Ara no tens connexió', 3000); toast('Comprovant…', 0);
  try { await cxTomTom([46.506, 13.586], [46.389, 13.476], k); ttK = k; ttM = ''; await DB.set('tomtom', {clau: k}); st.dirty.perfer = true; toast('Fet ✓ Ara els temps són de TomTom', 3500); } catch (e) { $('#toast').hidden = true; ttM = /tt(401|403)/.test(e.message) ? 'TomTom no accepta aquesta clau' : /tt429/.test(e.message) ? 'Massa consultes avui. Prova-ho demà' : 'TomTom no respon. Torna-ho a provar'; } renderAjustos();
}

const cxDemana = async (u, cos) => { const r = await fetch(u, {...(cos ? {method: 'POST', headers: {'content-type': 'application/json'}, body: JSON.stringify(cos)} : {}), signal: AbortSignal.timeout ? AbortSignal.timeout(9000) : undefined}); if (!r.ok) throw new Error(r.status); return r.json(); };
const VALH = 'https://valhalla1.openstreetmap.de/';
// punts d'una línia codificada (f: 1e5 o 1e6)
function cxLinia(s, f) { const O = []; let i = 0, la = 0, lo = 0; const n = () => { let q = 0, h = 0, b; do { b = s.charCodeAt(i++) - 63; q |= (b & 31) << h; h += 5; } while (b >= 32); return q & 1 ? ~(q >> 1) : q >> 1; }; while (i < s.length) { la += n(); lo += n(); O.push([la / f, lo / f]); } return O; }
async function cxValhalla(a, b) {
  const j = await cxDemana(VALH + 'route', {locations: [{lat: +a[0].toFixed(3), lon: +a[1].toFixed(3)}, {lat: +b[0].toFixed(5), lon: +b[1].toFixed(5)}], costing: 'auto', directions_type: 'maneuvers', units: 'kilometers'}), g = j.trip && j.trip.legs && j.trip.legs[0]; if (!g || !(g.summary.time > 0)) throw new Error('cap');
  // una pista a què posa 5 km/h, com la de Fontalba, es compta a 20
  let s = 0, p = 0; for (const m of g.maneuvers) { if (m.length > .25 && m.length / m.time * 3600 < 13) { s += m.length / 20 * 3600; p += m.length * 1000; } else s += m.time; }
  const L = cxLinia(g.shape, 1e6), z = L[L.length - 1], f = hav(z[0], z[1], b[0], b[1]); if (f > 8000) throw new Error('lluny'); return {s: Math.round(s), p: Math.round(p), m: Math.round(g.summary.length * 1000), f: Math.round(f), pt: g.summary.has_toll ? 1 : 0};
}
/* OSRM no veu els revolts: a les carreteres de ziga-zagues (més de 550° de gir per km) es compta com a molt a 35 km/h */
async function cxOsrm(a, b) {
  const j = await cxDemana(`https://routing.openstreetmap.de/routed-car/route/v1/driving/${a[1].toFixed(3)},${a[0].toFixed(3)};${b[1].toFixed(5)},${b[0].toFixed(5)}?overview=false&steps=true`), R = j.routes && j.routes[0], W = j.waypoints || []; if (!R || !(R.duration > 0) || (W[0] && W[0].distance > 5000) || (W[1] && W[1].distance > 8000)) throw new Error('cap');
  let s = 0, p = 0; for (const e of (R.legs || []).flatMap(l => l.steps || [])) {
    const d = e.distance, v = e.duration > 0 ? d / e.duration * 3.6 : 0; if (!(d > 0)) continue; if (d > 250 && v < 16) { s += d / 20 * 3.6; p += d; continue; } if (d < 1000 || v <= 35 || !e.geometry) { s += e.duration; continue; }
    let q = null, r = null, g = 0; for (const c of cxLinia(e.geometry, 1e5)) { if (q) { const y = (c[0] - q[0]) * 111320, x = (c[1] - q[1]) * 111320 * Math.cos(c[0] * Math.PI / 180); if (Math.hypot(x, y) < 4) continue; const h = Math.atan2(x, y) * 180 / Math.PI; if (r != null) g += Math.abs((h - r + 540) % 360 - 180); r = h; } q = c; }
    const k = g / d * 1000; s += d / Math.min(v, k > 550 ? 35 : 200) * 3.6;
  } return {s: Math.round(s || R.duration), p: Math.round(p), m: Math.round(R.distance), f: Math.round(W[1] ? W[1].distance : 0)};
}
async function cotxe(pl) {
  const b = cxInici(pl); if (!b || CX.on === pl.id) return; CX.on = pl.id;
  try {
    const a = await cxOn(); CX.no = a ? '' : 'lloc'; if (!a) return; CX.p = a; const pinta = () => { const e = st.plan === pl.id && $('#p-perfer [data-parriba]'); if (e) e.outerHTML = cxBoto(pl); const t = e && $('#terrBox'); if (t && t.children.length) t.innerHTML = terrainHtml(pl); }, x = cxDe(pl); if (x) pinta(); if (cxBe(x) || !navigator.onLine || Date.now() - CX.mal < 3e4) return;
    const d = hav(a[0], a[1], b[0], b[1]); if (d < 2500 || d > 2e6) return; cxDesa(a, b, await cxCalc(a, b)); pinta(); st.dirty.perfer = true;
  } catch (e) { CX.mal = Date.now(); } finally { if (CX.on === pl.id) CX.on = null; }
}
// les rutes d'una llista, una per segon (és el que demana el servei). Cada temps surt al seu lloc així que se sap
async function cxLlista(R) {
  if (!R.length) return; CX.vol = R; if (CX.ll || Date.now() - CX.mll < 3e4) return; CX.ll = 1; const Pinta = () => $$('#p-perfer [data-cxp]').forEach(e => { const p = planById(e.dataset.cxp), h = p ? cxQue(p) : ''; if (h && e.innerHTML !== h) e.innerHTML = h; }); let fets = 0;
  try {
    const a = await cxOn(); if (!a) return; CX.p = a; Pinta(); const V = new Set();
    while (navigator.onLine && fets < 40 && tab === 'perfer' && !st.plan) {
      const p = CX.vol.find(p => { const b = cxInici(p); if (!b || cxBe(cxDe(p)) || V.has(cxClau(a, b))) return false; const d = hav(a[0], a[1], b[0], b[1]); return d > 2500 && d < 6e5; }); if (!p) break;
      const b = cxInici(p), t = Date.now(); V.add(cxClau(a, b)); try { cxDesa(a, b, await cxCalc(a, b)); fets++; Pinta(); } catch (e) { if (e.message !== 'cap' && e.message !== 'lluny') throw e; } await new Promise(f => setTimeout(f, Math.max(0, 1050 - (Date.now() - t))));
    }
  } catch (e) { CX.mll = Date.now(); } finally { CX.ll = 0; if (fets && st.ordC === 'prop' && st.carp && !st.plan && tab === 'perfer' && !$('.arrs') && !DR.on) renderPlans(); }
}
function renderPlan(pl) {
  if (!pl) { st.plan = null; return renderPlans(); }
  if (st.full === pl.id) { const h = frHtml(pl); if (h) { $('#p-perfer').innerHTML = h; return; } st.full = null; toast('Aquesta ruta és massa curta per fer-ne un full', 3000); }
  { const src = dlSrc(planBB(pl)); if (!pl._est || pl._est.src !== src) { pl._est = pl._est || null; planKeys(pl, src).then(r => { pl._est = {n: r.keys.length, km: r.km, src}; if (st.plan === pl.id) { const el = $('#offBox'), t = $('#offTop'); if (el) el.innerHTML = offlineHtml(pl); if (t) t.outerHTML = offTop(pl); } }).catch(() => {}); } }
  if (PK.carrega && !PK.L.length && !st.pkEsp) { st.pkEsp = true; PK.carrega.then(() => { const t = $('#offTop'); if (st.plan === pl.id && t) { t.outerHTML = offTop(pl); $('#offBox').innerHTML = offlineHtml(pl); } }); }
  const c = st.planCover[pl.id], pc = c == null ? 0 : Math.round(c * 100), fol = st.follow && st.follow.id === pl.id, seg = st.confirmPlan === pl.id, nL = carps().filter(l => ulHas(l, 'pl', pl.id)), cM = carpOn();
  const B = (at, i, t, on) => `<button type="button" ${at} class="${on ? 'on' : ''}">${i}<span>${t}</span></button>`;
  $('#p-perfer').innerHTML = `<div class="rcap"><button class="back" type="button" data-plans aria-label="Torna a ${cM ? esc(cM.nom) : 'Per fer'}">‹</button><div class="rth">${st.canviaNom === pl.id ? `<input id="plName" class="nomg" type="text" value="${esc(pl.name)}" maxlength="80" enterkeyhint="done" aria-label="Nom de la ruta">` : `<h2><button type="button" data-pnom aria-label="Canvia el nom: ${esc(pl.name)}"><span>${esc(pl.name)}</span>${UI.llapis}</button></h2>`}<p>${[fmtN(pl.km, 1) + ' km', pl.up ? '↑ ' + fmtN(pl.up) + ' m' : '', `<span>${tempsPl(pl)}</span>`].filter(Boolean).join(' · ')}</p></div></div>
    ${pc ? `<div class="prgr"><div class="tr"><i style="width:${pc}%"></i></div><span>${pc} % fet</span></div>` : ''}
    <div class="segar"><button class="btn block gros${fol ? '' : ' primary'}" type="button" data-follow>${UI.nav}${fol ? 'Acaba' : '<em>Segueix<span> la ruta</span></em>'}</button><button class="arr act" type="button" data-mact aria-haspopup="listbox" aria-label="Activitat: ${MENA[menaDe(pl)].n}">${ICON[menaDe(pl)]}<b>${MENA[menaDe(pl)].c || MENA[menaDe(pl)].n}${UI.avall}</b></button>${pl.polys && pl.polys.length ? cxBoto(pl) : ''}</div>
    <div class="acc">${B('data-pprof', UI.perfil, 'Perfil', ample() && prof.trek === 'plan:' + pl.id && !$('#prof').hidden)}${B('data-ptria', UI.carpeta, nL.length ? esc(nL[0].nom) : 'Carpeta', nL.length)}${B('data-pedit', UI.llapis, 'Edita')}${B('data-penvia', UI.gpx, 'Envia')}</div>
    <div id="terrBox"></div><div class="grp gpl"><div class="fob${obert('mapa') ? ' ob' : ''}">${offTop(pl)}<div class="fco" id="offBox"${obert('mapa') ? '' : ' hidden'}>${offlineHtml(pl)}</div></div></div>
    <div class="row2 fi2">${pl.fet ? `<button type="button" class="btn" data-pnofeta="${esc(pl.id)}">Torna-la a «Per fer»</button>` : `<button class="btn" type="button" data-pfeta="${esc(pl.id)}">✓ Ja l'he feta</button>`}<button class="btn perill" type="button" data-pdel>Esborra</button></div>
    <p class="hint">${[pl.fet ? 'Feta: la vas treure de «Per fer» el ' + fmtDate(pl.fet) : 'Afegida el ' + fmtDate(pl.at), esc(pl.src || ''), pc && st.tracks.length ? 'La part verda del mapa és la que ja has fet' : ''].filter(Boolean).join(' · ')}</p>`;
  fillTerrain(pl); cotxe(pl);
}
// la ruta, sencera i tan gran com hi càpiga a la part del mapa que es veu
function enquadra(bb) { if (ape()) return map.fitBounds(bb, {...padding(), maxZoom: 16}); const q = padding(), a = ample() ? 20 : 34; map.fitBounds(bb, {paddingTopLeft: [a, q.paddingTopLeft[1]], paddingBottomRight: [ample() ? q.paddingBottomRight[0] : a, q.paddingBottomRight[1] + 12], maxZoom: 16}); }
async function openPlan(id, keepTab) {
  const pl = planById(id); if (!pl) return;
  RM.no = null; { const l = carpOn(); if (l && !ulHas(l, 'pl', id)) st.carp = null; } CP.sel = null; map.closePopup(); if (prof.rm && prof.rm.id !== id) selectTrack(null);
  if (st.plan !== id) st.tl = null; st.full = null; st.plan = id; st.confirmPlan = null; if (pkTria.fi) pkTria.fi();
  if (tab !== 'perfer' && !keepTab) setTab('perfer'); else invalidate('perfer');
  body.scrollTop = 0; if (!ample() && (sheetState === 'ple' || sheetState === 'peek' && !keepTab)) setSheet('mig');
  if (pl.polys && pl.polys.length) { const c = pl.polys.flatMap(s => RIC.decode3(s)); if (c.length) enquadra(L.latLngBounds(c.map(p => [p[0], p[1]]))); }
  await showPlanOnMap(pl);
}
async function showPlanOnMap(pl, keepView) {
  st.focus = null; lineLayer.clearLayers(); marks.redraw();
  if (!keepView && st.sel) selectTrack(null);
  const gid = 'plan:' + pl.id, t = await ask('trek', {gid, mode: pl.mode}); if (st.plan !== pl.id) return;
  st.trek = {id: gid, t};
  const bb = drawRoute(t, lineLayer, '#ffd84d');
  for (const [n, la, lo] of pl.wpts || []) L.circleMarker([la, lo], {radius: 4, color: '#0b0f13', weight: 1.5, fillColor: '#fff', fillOpacity: 1, interactive: false}).bindTooltip(n, {direction: 'top', offset: [0, -4]}).addTo(lineLayer);
  pkPosa(pl, lineLayer); if (!keepView) enquadra(bb); rmMira();
}
function showPlanProfile(pl) {
  if (st.follow) { toast(st.follow.lliure ? 'Primer atura la gravació' : 'Ara mateix el perfil mostra la ruta que segueixes', 3000); return; }
  if (!st.trek || st.trek.id !== 'plan:' + pl.id) return showPlanOnMap(pl).then(() => showPlanProfile(pl));
  selLayer.clearLayers(); prof.cursor = null; prof.dot = null;
  showProfile({name: pl.name, gain: pl.up, mode: pl.mode}, st.trek.t); prof.trek = 'plan:' + pl.id;
  const c = st.planCover[pl.id]; if (c >= .01) $('#pExtra').textContent = `${Math.round(c * 100)} % fet`;
  if (!ample() && sheetState === 'ple') setSheet('mig');
}
const plGpx = async pl => new Blob([await ask('gpx', {gid: 'plan:' + pl.id, name: pl.name, wpts: [...(pl.wpts || []), ...(pl.pk || []).map(x => [x.n, x.la, x.lo])].map(w => [w[0], w[1], w[2], null])})], {type: 'application/gpx+xml'});
// Strava no deixa posar-hi una ruta des d'una altra app: s'obre el seu heatmap allà mateix, o se'n desa el GPX i s'obre la seva pàgina de rutes
async function enviaPla(pl, v) {
  try {
    if (v === 'heat') { const c = pl.polys.flatMap(s => RIC.decode3(s)), b = L.latLngBounds(c.map(p => [p[0], p[1]])), m = b.getCenter(); return obreWeb(stravaHeatUrl(m.lat, m.lng, Math.max(3, Math.min(16, Math.floor(map.getBoundsZoom(b)))))); }
    const x = await plGpx(pl), n = slug(pl.name) + '.gpx';
    if (v === 'strava') { if (NATIVE) { const {on} = await desaFitxer(x, n); toast(on ? `GPX desat a Documents › Rutes i cims. A Strava, toca pujar i tria «${on}».` : 'No s\'ha pogut desar el GPX', 9000); if (!on) return; } else await shareFile(x, n, pl.name); return setTimeout(() => obreNav('https://www.strava.com/routes/new'), 1800); }
    await shareFile(x, n, pl.name);
  } catch (err) { toast('No s\'ha pogut enviar: ' + err.message, 5000); }
}
// una ruta per fer que ja has fet: surt de la llista però no es perd
async function planFeta(pl, si) {
  if (st.follow && st.follow.id === pl.id) { if (st.follow.est !== 'punt') return fAcaba(); stopFollow(); }
  if (si) { pl.fet = pl.fet || today(); delete pl.pend; } else { delete pl.fet; pl.pend = 1; }
  await savePlans(); st.plan = null; lineLayer.clearLayers(); if (prof.trek === 'plan:' + pl.id) selectTrack(null);
  invalidate('perfer', 'reptes'); toast(si ? `«${pl.name}» ja no surt a «Per fer». La tens al final, a «Ja fetes».` : `«${pl.name}» torna a ser a «Per fer»`, 4000);
}
// si has passat per gairebé tota la ruta, l'app ho pregunta en lloc de treure-la pel seu compte
function acabades() {
  const L = perFer().filter(p => !p.pend && st.planCover[p.id] >= .9); if (!L.length) return '';
  return `<div class="grp acab">${fila(`data-acab aria-expanded="${!!st.acab}"`, UI.fet, L.length === 1 ? 'Una ruta que potser ja has fet' : `${L.length} rutes que potser ja has fet`, st.acab ? '' : esc(ambI(L.slice(0, 3).map(p => p.name)) + (L.length > 3 ? '…' : '')))}${st.acab ? `<ul class="acl">${L.map(p => `<li><div><b>${esc(p.name)}</b><small>Has passat pel ${Math.round(st.planCover[p.id] * 100)} % del traçat</small></div><span class="rt"><button type="button" class="btn" data-pfeta="${esc(p.id)}">Sí, treu-la</button><button type="button" class="btn ghost" data-ppend="${esc(p.id)}">No</button></span></li>`).join('')}</ul>` : ''}</div>`;
}
const arxHtml = () => { const L = arxs(); return L.length ? `<details class="fetes"><summary>Arxivades (${L.length})</summary><div class="grp">${L.map(l => fila(`data-carp="${esc(l.id)}"`, UI.carpeta, esc(l.nom), `${carpQue(l)} · ${fmtDate(l.arx)}`)).join('')}</div></details>` : ''; };
const fetesHtml = () => { const A = arxPl(), L = st.plans.filter(p => p.fet && !A.has(p.id)).sort((a, b) => b.fet.localeCompare(a.fet)); return L.length ? `<details class="fetes"${st.fetesObert ? ' open' : ''}><summary>Ja fetes (${L.length})</summary><ul class="list">${L.map(p => `<li data-plan="${esc(p.id)}"><span class="ico" style="color:var(--mute)">${ICON[menaDe(p)] || ICON.peu}</span><div><div class="nm">${esc(p.name)}</div><div class="mt">${fmtN(p.km, 1)} km · treta el ${fmtDate(p.fet)}</div></div><div class="rt"><button type="button" class="btn ghost" data-pnofeta="${esc(p.id)}">Torna-la</button></div></li>`).join('')}</ul></details>` : ''; };
async function deletePlan(pl) {
  if (st.follow && st.follow.id === pl.id) { if (st.follow.est !== 'punt') return fAcaba(); stopFollow(); }
  const i = st.plans.indexOf(pl), F = [...st.plans]; st.plans = st.plans.filter(p => p !== pl); await savePlans(); const seu = prof.trek === 'plan:' + pl.id;
  st.plan = null; lineLayer.clearLayers(); if (seu) selectTrack(null); invalidate('perfer', 'reptes'); setTab('perfer');
  // els mapes baixats d'aquesta ruta no s'esborren fins que ja no es pot desfer
  const t = setTimeout(async () => { ask('planGone', {gid: 'plan:' + pl.id}); for (const [id] of planRegs(pl.id)) await deleteOffline(id); { const F = satFix(); delete F[pl.id]; ls.set('satFix', F); } requestCovers(); invalidate('perfer', 'reptes'); }, 6500);
  toastDesfes('Ruta esborrada', async () => { clearTimeout(t); if (!st.plans.includes(pl)) st.plans.splice(Math.min(i, st.plans.length), 0, pl); await savePlans(); invalidate('perfer', 'reptes'); });
}
$('#p-perfer').addEventListener('click', async e => {
  const fz = e.target.closest('[data-pfeta],[data-pnofeta],[data-ppend]');
  if (fz) { e.stopPropagation(); const p = planById(fz.dataset.pfeta || fz.dataset.pnofeta || fz.dataset.ppend); if (!p) return; if (fz.dataset.ppend) { p.pend = 1; await savePlans(); return invalidate('perfer'); } return planFeta(p, !!fz.dataset.pfeta); }
  const q = sel => e.target.closest(sel);
  if (q('[data-addplan]')) return $('#planFile').click();
  if (q('[data-volta]')) return obreVolta();
  if (q('[data-idees]')) { st.pfView = 'idees'; tab = ''; return setTab('perfer'); }
  if (await carpClic(e)) return;
  if (q('[data-drawplan]')) { st.plan = null; lineLayer.clearLayers(); return openPlanner(); }
  if (q('[data-fstop]')) return fAcaba();
  if (q('[data-fshow]')) { const F = st.follow; if (!ample()) setSheet('peek'); if (F && F.fix) { F.center = true; centerOn([F.fix.la, F.fix.lo], Math.max(map.getZoom(), 14)); updateFollowUI(); } return; }
  const ax = q('[data-avx]'); if (ax) { st.avx = st.avx === ax.dataset.avx ? null : ax.dataset.avx; return renderPlans(); }
  if (q('.avx') && !q('[data-avr]')) return;
  if (q('[data-acab]')) { st.acab = !st.acab; return renderPlans(); }
  const avb = q('[data-avr]'); if (avb) { const x = AV.rings && AV.rings.find(y => y.r.id === avb.dataset.avr); if (x) obreBpa(x.r, L.polygon(x.rings).getBounds().getCenter()); return; }
  const li = q('li[data-plan]'); if (li) return openPlan(li.dataset.plan);
  if (q('[data-plans]')) { st.plan = null; lineLayer.clearLayers(); st.trek = null; if (prof.trek && prof.trek.startsWith('plan:') && !st.follow) selectTrack(null); renderPlans(); if (st.carp && !st.follow) carpEnquadra(); return; }
  const pl = st.plan && planById(st.plan); if (!pl) return;
  if (q('[data-follow]')) { if (st.follow && st.follow.id === pl.id) fAcaba(); else startFollow(pl); return; }
  if (q('[data-pnom]')) { st.canviaNom = pl.id; renderPlan(pl); const i = $('#plName'); i.focus(); i.select(); return; }
  const ar = q('[data-parriba]'); if (ar) { const i = cpLin(pl)[0][0]; return obreMenu(ar, [...MAPES(), ...(CX.p ? [['cor', 'Corregeix el temps', UI.llapis]] : [])], '', v => v === 'cor' ? cxCorregeix(pl) : obreMaps({t: {lat: [i[0]], lon: [i[1]]}, name: pl.name, fix: LLOC.p ? {la: LLOC.p[0], lo: LLOC.p[1]} : null}, v), cxPeu(pl)); }
  if (q('[data-pprof]') && !ample() && !st.follow) { RM.no = null; tic(); setSheet('peek'); if (!st.trek || st.trek.id !== 'plan:' + pl.id) await showPlanOnMap(pl); return rmMira(); }
  if (q('[data-pprof]')) { if (!st.follow && prof.trek === 'plan:' + pl.id && !$('#prof').hidden) selectTrack(null); else await showPlanProfile(pl); q('[data-pprof]')?.classList.toggle('on', !$('#prof').hidden); return; }
  const en = q('[data-penvia]'); if (en) return obreMenu(en, [['full', 'Full de ruta (PDF o missatge)'], ['heat', 'Strava: el heatmap d\'aquesta ruta'], ['strava', 'Strava: crea-hi la ruta'], ['app', 'Garmin, Suunto, Coros… (GPX)']], '', v => v === 'full' ? obreFull(pl) : enviaPla(pl, v));
  if (q('[data-pedit]')) return openPlanner(pl);
  if (q('[data-ptria]')) return triaCarpeta({ara: (carps().find(l => l.carp && ulHas(l, 'pl', pl.id)) || {}).id, fet: l => { posaCarpeta([pl.id], l); renderPlans(); }});
  const cx = q('[data-crux]'); if (cx) { const [la, lo] = cx.dataset.crux.split(',').map(Number); map.setView([la, lo], 15); if (!OV.slope) { OV.slope = true; OV.aspect = OV.neu = OV.gruix = false; saveOV(); applyOV(); } if (!ample()) setSheet('peek'); return; }
  if (q('a[href^="http"]')) return;
  const nm = q('[data-nvmapa]'); if (nm) { const k = nm.dataset.nvmapa; if (!OV[k]) posaCapa(k, true); if (!ample()) setSheet('peek'); return; }
  if (q('[data-avisa]')) { const p = planById(st.plan); if (p) { tic(); avisaCasa(p); } return; }
  const dh = q('[data-diah]'); if (dh) { const pl = planById(st.plan), d = pl && diaDe(pl); if (d) { tic(); TDIA.h = Math.max(180, Math.min(1200, d5(d.s) + +dh.dataset.diah)); $('#terrBox').innerHTML = terrainHtml(pl); } return; }
  const rd = q('[data-rxh]'); if (rd) { st.plD = rd.dataset.rxh; const pl = planById(st.plan); if (pl) $('#terrBox').innerHTML = terrainHtml(pl); return; }
  const tl = q('[data-tl]'); if (tl) { tic(); const k = tl.dataset.tl, on = st.tl !== k; st.tl = on ? k : null; if (on && k === 'neu') { delete NV.mal[pl.id]; nvBaixa([pl]).then(() => nvPinta(pl)); } $('#terrBox').innerHTML = terrainHtml(pl); if (!e.detail) $(`[data-tl="${k}"]`)?.focus({preventScroll: true}); return; }
  if (q('[data-full]')) { tic(); return obreFull(pl); } if (q('[data-frx]')) { st.full = null; renderPlan(pl); return; } if (q('[data-frwa]')) { tic(); await frDesa(pl); return frMissatge(pl); } if (q('[data-frpdf]')) { tic(); await frDesa(pl); return frEnvia(pl); } const gr = q('[data-gr]'); if (gr) { tic(); if (st.full) await frDesa(pl); return grPosa(pl, +gr.dataset.gr); }
  if (q('[data-satb]')) { tic(); return satBaixa(pl); } if (q('[data-satx]')) { const F = satFix(); delete F[pl.id]; ls.set('satFix', F); $('#offBox').innerHTML = offlineHtml(pl); return; }
  if (q('[data-pkn]')) { tic(); return pkTria(pl); } if (q('[data-pkt]')) { st.pkT = pl.id; $('#terrBox').innerHTML = terrainHtml(pl); return; } const kx = q('[data-pkx]'); if (kx) { tic(); return pkTreu(pl, kx.dataset.pkx); }
  const kv = q('[data-pkv]'); if (kv) { tic(); if (!ample()) setSheet('peek'); map.setView(kv.dataset.pkv.split(',').map(Number), Math.max(15, map.getZoom())); return; }
  const po = q('[data-pob]'); if (po) {
    const k = po.dataset.pob, on = !obert(k); if (on) st.plOb.add(k); else st.plOb.delete(k);
    const f = q('.fob'); if (!f) { renderPlan(pl); if (on && k === 'nom') $('#plName')?.scrollIntoView({block: 'center'}); return; }
    f.classList.toggle('ob', on); po.setAttribute('aria-expanded', on); f.querySelector('.fco').hidden = !on; if (on && k === 'neu') { delete NV.mal[pl.id]; nvBaixa([pl]).then(() => nvPinta(pl)); } return;
  }
  if (q('[data-offget]')) return downloadOffline(pl);
  if (q('[data-offstop]')) { if (OFF.job) OFF.job.stop = true; return; }
  const od = q('[data-offdel]'); if (od) {
    const id = od.dataset.offdel, sure = st.offSure === id; st.offSure = sure ? null : id;
    if (sure) { await deleteOffline(id); toast('Mapa esborrat del mòbil. La ruta continua aquí.', 3000); } else setTimeout(() => { if (st.offSure === id) { st.offSure = null; pinta(); } }, 4000);
    const pinta = () => { if (st.plan !== pl.id) return; const el = $('#offBox'), t = $('#offTop'); if (el) el.innerHTML = offlineHtml(pl); if (t) t.outerHTML = offTop(pl); }; pinta(); return;
  }
  if (q('[data-pdelask]')) { st.confirmPlan = pl.id; return renderPlan(pl); }
  if (q('[data-pdel]')) return deletePlan(pl);
});
$('#p-perfer').addEventListener('keydown', e => { if (e.target.id === 'plName' && e.key === 'Enter') e.target.blur(); });
$('#p-perfer').addEventListener('focusout', e => { if (e.target.id === 'plName') setTimeout(() => { if (st.canviaNom && st.plan === st.canviaNom) { st.canviaNom = null; renderPlan(planById(st.plan)); } }, 120); });
$('#p-perfer').addEventListener('click', async e => {
  const b = e.target.closest('[data-mact]'), pl = b && st.plan && planById(st.plan); if (!pl) return;
  obreMenu(b, Object.entries(MENA).map(([k, q]) => [k, q.n, ICON[k]]), menaDe(pl), async k => { const m = pl.mode; posaMena(pl, k); const y = body.scrollTop; renderPlan(pl); body.scrollTop = y; await savePlans(); if (pl.mode !== m) requestCovers(); st.dirty.perfer = true; });
});
$('#p-perfer').addEventListener('change', async e => {
  const pl = st.plan && planById(st.plan); if (!pl) return;
  if (e.target.id === 'plName') { const v = e.target.value.trim(); st.canviaNom = null; if (v) { pl.name = v; await savePlans(); } renderPlan(pl); st.dirty.perfer = true; return; }
});

/* ---------- mapa sense connexió ---------- */
const saveOff = () => DB.set('offline', OFF.idx);
// baixa una llista de trossos (z/x/y) i els camins de les cel·les donades; el registre queda a OFF.idx[id]
async function downloadKeys(id, name, keys, cells, paint, src = 'ign') {
  if (!self.caches) return toast('Aquest navegador no permet desar mapes', 5000);
  if (OFF.job) return toast('Ja s\'està baixant un altre mapa', 3000);
  if (!navigator.onLine) return toast('Ara no hi ha connexió', 3000);
  const D = DL[src] || {};
  if (D.max && keys.length > D.max) return toast(`Massa trossos per a ${D.nom.split(' (')[0]} (${fmtN(keys.length)}, màxim ${fmtN(D.max)}). Apropa't més, baixa la ruta a trams o tria un altre mapa.`, 6000);
  const job = OFF.job = {id, total: keys.length, done: 0, bytes: 0, stop: false, fail: 0};
  const reg = OFF.idx[id] = OFF.idx[id] || {keys: [], bytes: 0, done: false};
  reg.keys = keys; reg.done = false; reg.src = src; if (name) reg.name = name; await saveOff();
  try { await navigator.storage?.persist?.(); } catch {}
  const cache = await caches.open(OFF.cache);
  let q = 0, last = 0, falten = 0;
  const tick = () => { const now = Date.now(); if (now - last < 400) return; last = now; paint && paint(); };
  const run = async () => {
    while (!job.stop && q < keys.length) {
      const k = keys[q++]; let be = true;
      for (const u of tileUrls(k, src)) {
        try {
          if (await cache.match(u)) continue;
          // un servidor ocupat es torna a provar; un tros que no existeix (fora del mapa) no compta com a error
          let r = null; for (let i = 0; i < 3 && !job.stop && navigator.onLine; i++) { if (i) await espera(i * 1200); r = await demana(u, 20000).catch(() => null); if (r && (r.ok || (r.st >= 400 && r.st < 500 && r.st !== 408 && r.st !== 429))) break; }
          if (!r || (!r.ok && !(r.st >= 400 && r.st < 500 && r.st !== 408 && r.st !== 429))) throw new Error('tros');
          if (!r.ok) continue;
          const b = r.b;
          if (b.size > 200 && /^image\//.test(b.type)) { await cache.put(u, new Response(b, {headers: {'Content-Type': b.type}})); job.bytes += b.size; }
        } catch (err) { be = false; job.fail++; if (!navigator.onLine || job.fail > 60) job.stop = true; }
      }
      if (be) OFF.set.add(src + '|' + k); else falten++; job.done++; tick();
      if (D.delay) await new Promise(r => setTimeout(r, D.delay));
    }
  };
  await Promise.all(Array.from({length: D.conc || 4}, run));
  // camins (dificultat), per veure'ls sense connexió
  if (!job.stop && cells && cells.length) { try { await ask2('trails', {keys: cells}); } catch (e) {} }
  reg.bytes += job.bytes; reg.done = job.done >= keys.length && !job.stop && !falten;
  OFF.job = null; await saveOff();
  toast(reg.done ? `Mapa desat (${fmtMB(reg.bytes)}). Ja el pots fer servir sense cobertura.` : falten && !job.stop ? `Falten ${fmtN(falten)} trossos que el servidor no ha donat. Toca «Continua la baixada» per demanar-los.` : 'Baixada aturada. La pots continuar més tard.', 6000);
  if (reg.done && st.base !== src) { setBase(src); }
  invalidate('perfer', 'ajustos'); paint && paint();
}
/* trossos de la ruta i «km» a cada costat, del zoom 8 al 15. Si no hi caben (rutes molt llargues, mapes amb límit), una franja més estreta */
async function planKeys(pl, src) {
  const mx = DL[src]?.max || 9000, P = (pl.polys || []).map(p => RIC.decode3(p)), pts = [];
  for (const c of P) { let q = null; for (const p of c) if (!q || RIC.hav([q[0], q[1]], [p[0], p[1]]) > 300) { pts.push(p); q = p; } if (c.length) pts.push(c[c.length - 1]); }
  const my_ = la => { const s = Math.sin(la * Math.PI / 180); return .5 - Math.log((1 + s) / (1 - s)) / (4 * Math.PI); };
  for (const km of [5, 3, 2, 1]) {
    const S = new Set();
    for (let z = 8; z <= OFF.maxZ; z++) { const N = 2 ** z; for (const [la, lo] of pts) { const dy = km / 111.2, dx = dy / Math.cos(la * Math.PI / 180), x1 = Math.floor((lo + dx + 180) / 360 * N), y1 = Math.floor(my_(la - dy) * N); for (let x = Math.floor((lo - dx + 180) / 360 * N); x <= x1; x++) for (let y = Math.floor(my_(la + dy) * N); y <= y1; y++) S.add(z + '/' + x + '/' + y); } if (S.size > mx) break; }
    if (S.size <= mx) return {keys: [...S], km};
  }
  return {keys: await ask('tiles', {gid: 'plan:' + pl.id}), km: .7};
}
async function downloadOffline(pl, src = dlSrc(planBB(pl))) {
  if (OFF.job) return toast('Ja s\'està baixant un altre mapa', 3000);
  const {keys} = await planKeys(pl, src), cells = new Set();
  try {
    const t = await ask('trek', {gid: 'plan:' + pl.id, mode: pl.mode}), xk = new Set();
    for (let i = 0; i < t.lat.length; i++) { cells.add(Math.floor(t.lon[i] / .05) + '_' + Math.floor(t.lat[i] / .05)); if (!inBase(t.lat[i], t.lon[i])) xk.add(xkey(t.lat[i], t.lon[i])); }
    if (xk.size) await xFetch([...xk].slice(0, 12));   // cims i refugis de la zona, per tenir-los sense connexió
  } catch (e) {}
  await downloadKeys(regId(pl.id, src), pl.name, keys, [...cells], () => { if (st.plan !== pl.id) return; const el = $('#offBox'), t = $('#offTop'); if (el) el.innerHTML = offlineHtml(pl); if (t) t.outerHTML = offTop(pl); }, src);
}
/* zona sencera (com Locus): el rectangle que veus, del zoom 8 al 15 */
const AREA_MAX = 7000;
function areaKeys(b) {
  const keys = [], my_ = la => { const s = Math.sin(la * Math.PI / 180); return 0.5 - Math.log((1 + s) / (1 - s)) / (4 * Math.PI); };
  for (let z = 8; z <= OFF.maxZ; z++) {
    const N = 2 ** z, x0 = Math.floor((b.getWest() + 180) / 360 * N), x1 = Math.floor((b.getEast() + 180) / 360 * N), y0 = Math.floor(my_(b.getNorth()) * N), y1 = Math.floor(my_(b.getSouth()) * N);
    for (let x = x0; x <= x1; x++) for (let y = y0; y <= y1; y++) keys.push(z + '/' + x + '/' + y);
  }
  return keys;
}
function areaName(b) {
  const c = b.getCenter(); let best = null, bd = Infinity;
  for (const p of st.cand || []) { if (p.k !== 'p' || !p.name || (p.ele || 0) < 1500) continue; const d = (p.lat - c.lat) ** 2 + ((p.lon - c.lng) * .74) ** 2; if (d < bd) { bd = d; best = p; } }
  return best ? 'Zona de ' + best.name : 'Zona del ' + fmtDate(today());
}
async function downloadArea() {
  const b = map.getBounds(), keys = areaKeys(b);
  if (keys.length > AREA_MAX) return toast(`La zona és massa gran (${fmtN(keys.length)} trossos). Apropa't una mica i torna-ho a provar.`, 5000);
  const cells = [];
  for (let x = Math.floor(b.getWest() / .05); x <= Math.floor(b.getEast() / .05); x++) for (let y = Math.floor(b.getSouth() / .05); y <= Math.floor(b.getNorth() / .05); y++) cells.push(x + '_' + y);
  const id = 'area:' + Date.now().toString(36);
  toast(`Baixant ${fmtN(keys.length)} trossos de mapa…`, 0);
  const src = dlSrc(b);
  await xFetch(xKeysFor(b, 9));
  await downloadKeys(id, areaName(b), keys, cells.length <= 80 ? cells : [], () => { const j = OFF.job; if (j) toast(`Baixant la zona… ${fmtN(j.done)} de ${fmtN(j.total)} · ${fmtMB(j.bytes)}`, 0); }, src);
}
async function deleteOffline(id) {
  const reg = OFF.idx[id]; if (!reg) return;
  if (OFF.job && OFF.job.id === id) OFF.job.stop = true;
  delete OFF.idx[id];
  const src = regSrc(reg), keep = new Set(); for (const r of Object.values(OFF.idx)) if (regSrc(r) === src) for (const k of r.keys) keep.add(k);
  if (self.caches) { const cache = await caches.open(OFF.cache); for (const k of reg.keys) if (!keep.has(k)) { OFF.set.delete(src + '|' + k); for (const u of tileUrls(k, src)) await cache.delete(u); } }
  await saveOff(); invalidate('perfer', 'ajustos');
}
// sense connexió, el mapa IGN no demana zooms que no s'han baixat
let xarxaT = 0;
function mapaSenseConnexio() {
  if (navigator.onLine || st.baseMa) return;
  const b = offBase(); if (!b) return;
  if (b !== st.base) { const a = baseAbans || st.base; setBase(b, true); baseAbans = a; applyOV(); toast('Sense connexió: mapa desat al mòbil', 3000); }
}
// a la muntanya la cobertura va i ve: no es canvia res fins que l'estat dura uns segons
addEventListener('offline', () => { clearTimeout(xarxaT); xarxaT = setTimeout(() => { if (navigator.onLine) return; const b = st.base; mapaSenseConnexio(); if (b === st.base && DL[b]) setBase(b, true); }, 1500); });
addEventListener('online', () => { clearTimeout(xarxaT); xarxaT = setTimeout(() => { if (!navigator.onLine || FLX.on) return; st.baseMa = false; if (baseAbans) { setBase(baseAbans); applyOV(); } else if (DL[st.base]) setBase(st.base, true); }, 5000); });
map.on('moveend', () => { if (!navigator.onLine) { clearTimeout(xarxaT); xarxaT = setTimeout(mapaSenseConnexio, 400); } });

/* ---------- seguir una ruta amb el GPS (funciona sense cobertura) ---------- */
const followLayer = L.layerGroup().addTo(map), meLayer = L.layerGroup().addTo(map);
let geoWatch = null, wake = null;
// centra un punt a la part del mapa que es veu (entre la capçalera i el perfil o el panell)
function centerOn(ll, z, anim = true) {
  if (z != null && z !== map.getZoom()) map.setView(ll, z, {animate: false});
  const pr = $('#prof'), top = 84;
  let bot = !ample() ? innerHeight - visibleSheet() : innerHeight;
  if (!pr.hidden) { const r = pr.getBoundingClientRect(); if (r.top > innerHeight / 3) bot = Math.min(bot, r.top); }
  const [xl, xr] = ape() ? lliureA() : [0, innerWidth]; if (ape()) bot = innerHeight;
  const want = L.point((xl + xr) / 2, (top + Math.max(top + 60, bot)) / 2), cur = map.latLngToContainerPoint(ll), dv = cur.subtract(want);
  if (z == null && Math.abs(dv.x) < 40 && Math.abs(dv.y) < 40) return;   // el GPS sempre balla uns metres: no moguis el mapa per això
  map.panBy(dv, {animate: anim, duration: .5});
}
const KA = () => (window.Capacitor?.isNativePlatform?.() ? self.capacitorKeepAwake?.KeepAwake : null);
/* gravar amb la pantalla apagada: ho fa un servei del sistema (RastreService.java). Al navegador, o si el servei falla, es fa amb el GPS de la pàgina i la pantalla encesa */
const RASTRE = () => { if (!window.Capacitor?.isNativePlatform?.()) return self.__rastre || null; try { return PLUG('Rastre'); } catch (e) { return null; } };
async function keepAwake() { if (st.follow && st.follow.nat) return; if (st.follow && KA()) { KA().keepAwake().catch(() => {}); return; } try { if (st.follow && 'wakeLock' in navigator && !wake) { wake = await navigator.wakeLock.request('screen'); wake.addEventListener('release', () => { wake = null; }); } } catch {} }
document.addEventListener('visibilitychange', () => { const F = st.follow; if (document.visibilityState !== 'visible' || !F) return; if (F.nat) posaPunts(F); else keepAwake(); });
// abans de seguir una ruta: hi ha permís i el GPS dona alguna posició?
async function gpsCheck() {
  try { const r = await navigator.permissions?.query({name: 'geolocation'}); if (r && r.state === 'denied') return 'denied'; } catch (e) {}
  return new Promise(res => navigator.geolocation.getCurrentPosition(() => res('ok'), e => res(e.code === 1 ? 'denied' : e.code === 2 ? 'off' : 'slow'), {enableHighAccuracy: false, timeout: 8000, maximumAge: 600000}));
}
const GPSMSG = {denied: 'Falta el permís d\'ubicació: Ajustos del mòbil › Aplicacions › Rutes i cims › Permisos.', off: 'La ubicació del mòbil està desactivada. Activa-la i torna-ho a provar.', slow: 'Encara no hi ha GPS. Surt a cel obert o mira si la ubicació està activada.'};
// pujada i baixada acumulades, amb una mica de marge (5 m) perquè el soroll de l'altitud no les infli
function acumula(t) {
  const n = t.lat.length, up = new Float32Array(n), dn = new Float32Array(n); let ref = t.ele[0];
  for (let i = 1; i < n; i++) { let a = 0, b = 0; const e = t.ele[i]; if (t.brk && t.brk[i]) ref = e; else if (t.hasEle) { if (e - ref > 5) { a = e - ref; ref = e; } else if (ref - e > 5) { b = ref - e; ref = e; } } up[i] = up[i - 1] + a; dn[i] = dn[i - 1] + b; }
  return {up, dn};
}
const BUIDA = () => ({lat: [], lon: [], ele: [], d: [0], brk: [], peaks: [], hasEle: false});
/* pl: la ruta que se segueix; null = gravar una sortida sense ruta.
   Una ruta s'obre de seguida «a punt»: es veu on ets i què et falta per arribar-hi, i no es grava res fins que toques «Comença».
   F.est: punt (a punt) · grava · pausa */
async function startFollow(pl, resumed) {
  if (!navigator.geolocation) return toast('Aquest mòbil no dona la ubicació', 4000);
  if (st.follow && st.follow.est !== 'punt' && st.follow.recKm > .05) return fAcaba();   // no es perd mai el que ja portes
  stopFollow(true);
  const lliure = !pl, id = pl ? pl.id : '*', gid = 'plan:' + id, sub = pl ? menaDe(pl) : MENA[ls.get('recMode', 'peu')] ? ls.get('recMode', 'peu') : 'peu', mode = MENA[sub]?.m || 'peu', nom = pl ? pl.name : 'Sortida', q = ++folSeq;
  if (!resumed) tic(30);
  const t = !pl ? BUIDA() : st.trek && st.trek.id === gid && st.trek.t ? st.trek.t : await ask('trek', {gid, mode}); if (q !== folSeq) return;
  const E = resumed && ls.get('followE', null) || {}, vell = E.id === id ? E : {};
  document.body.classList.add('following'); setTimeout(applyMine, 0);
  const F = st.follow = {id, gid, gr: grDe(pl), name: nom, mode, sub, lliure, t, ...acumula(t), i: null, km: 0, dist: 0, center: true, off: false, fix: null, rec: [], rk: [], recKm: 0, recUp: 0, recDn: 0, mou: 0, n: 0, hist: [], rev: false, vista: 'ara', est: 'punt', pau: vell.pau || 0, pauDes: 0};
  followLayer.clearLayers();
  if (st.sel) selectTrack(null);
  selLayer.clearLayers(); prof.cursor = null; prof.dot = null;
  if (resumed && ls.get('followRev', false) && !lliure) gira(F, true); else ls.set('followRev', false);
  if (!lliure) { drawRoute({...F.t, cov: null}, followLayer, '#ffd84d'); pkPosa(pl, followLayer); }
  F.linia = [L.polyline([], {color: '#0b0f13', weight: 7, opacity: .55, interactive: false}).addTo(followLayer), L.polyline([], {color: '#3aa0ff', weight: 4, interactive: false}).addTo(followLayer)];
  showProfile({name: nom, gain: pl ? pl.up : 0, mode}, F.t); prof.trek = gid; $('#pNoEle').hidden = true;
  $('#fPerf').prepend($('#pBox')); $('#fPerf').append($('#pTira')); prof.win = null; $('#fPag').scrollLeft = 0; F.vista = 'ara';   // el perfil de sempre, amb els pendents, passa a dins del panell
  $('#pFollow').hidden = false; $('#pClose').hidden = true; if (lliure || resumed) setFollowMin(+ls.get('fmin', 0)); else setFollowMin(1, true);
  if (!ample()) setSheet('peek');
  geoOn(F); gpsCheck().then(g => { if (st.follow !== F) return; if (g === 'denied') { toast(GPSMSG.denied, 7000); if (F.est === 'punt') stopFollow(true), $('#prof').hidden = true; } else if (g === 'off') { F.gpsErr = 'La ubicació del mòbil està desactivada'; updateFollowUI(); } });
  // si en 20 s no arriba cap posició, avisa (el GPS pot estar apagat encara que hi hagi permís)
  setTimeout(() => { if (st.follow === F && !F.fix) { F.gpsErr = 'No arriba cap posició: tens la ubicació (GPS) activada?'; updateFollowUI(); } }, 20000);
  clearInterval(st.folT); st.folT = setInterval(() => { if (!document.hidden) updateFollowUI(); }, 30000);   // l'hora d'arribada avança encara que t'aturis
  if (!navigator.onLine && pl && !(st.base === 'sat' && (satFix()[pl.id] || FP.zona(...cxInici(pl))))) { const r = planRegs(pl.id).find(([, r]) => r.done); if (r && st.base !== regSrc(r[1])) { const a = baseAbans || st.base; setBase(regSrc(r[1]), true); baseAbans = a; applyOV(); } }
  if (!lliure && !resumed) enquadraF(F);
  invalidate('perfer', 'rutes');
  if (lliure || resumed) await grava(F, resumed, vell);
}
let folSeq = 0;
// a punt: es veuen la ruta i tu, si no ets a l'altra punta de món
function enquadraF(F) { if (!F.t.lat.length || st.follow !== F || F.est !== 'punt') return; if (map._animatingZoom) return map.once('zoomend', () => setTimeout(() => enquadraF(F), 0)); const b = L.latLngBounds([...F.t.lat].map((a, i) => [a, F.t.lon[i]])), f = F.fix; if (f && F.lluny != null && F.lluny < 30) b.extend([f.la, f.lo]); F.center = false; const P = $('#prof').getBoundingClientRect(), g = ample(); if (ape()) return map.fitBounds(b, {...padding(), maxZoom: 16}); map.fitBounds(b, {paddingTopLeft: [34, padding().paddingTopLeft[1]], paddingBottomRight: [g ? padding().paddingBottomRight[0] : 34, Math.max(40, (g ? 0 : innerHeight - P.top) + 24)], maxZoom: 16}); }
// la posició de l'app mateixa: surt de seguida i serveix mentre no arriba la del servei que grava
function geoOn(F) {
  if (geoWatch == null) geoWatch = navigator.geolocation.watchPosition(onFix, onGeoErr, {enableHighAccuracy: true, maximumAge: 3000, timeout: 60000});
  if (NATIVE && !F.fix && RASTRE()?.ultim) RASTRE().ultim().then(o => { if (st.follow !== F || F.fix) return; if (o.on === false) { F.gpsErr = 'La ubicació del mòbil està desactivada'; updateFollowUI(); llocOff(); } else if (o.t && Date.now() - o.t < 6e4) onFix({coords: {latitude: o.la, longitude: o.lo, accuracy: o.acc, altitude: null}, timestamp: o.t}); }).catch(() => {});
  if (!F.fix) navigator.geolocation.getCurrentPosition(p => { if (st.follow === F && !F.fix) onFix(p); }, () => {}, {enableHighAccuracy: false, maximumAge: 60000, timeout: 6000});
}
const geoOff = () => { if (geoWatch != null) navigator.geolocation.clearWatch(geoWatch); geoWatch = null; };
const desaE = F => ls.set('followE', {id: F.id, e: F.est, pau: F.pau, des: F.pauDes});
// comença a gravar de debò (o continua el que es gravava quan es va tancar l'app)
async function grava(F, resumed, vell = {}) {
  if (F.est !== 'punt' || F.engega) return; F.engega = true; F.est = 'grava'; F.i = null; F.hist = []; F.off = false; F.center = true; treuCami(F); if (F.fix && !F.lliure) avanca(F, F.fix.la, F.fix.lo, 0);
  ls.set('follow', F.id); desaE(F); $('#fBan').hidden = true;
  if (!resumed) { tic(30); setFollowMin(+ls.get('fmin', 0)); if (F.fix) centerOn([F.fix.la, F.fix.lo], Math.max(map.getZoom(), 15)); }
  if (resumed) { const r = await DB.get('followRec').catch(() => null); if (r && r.id === F.id && r.pts?.length && !RASTRE()) { for (const q of r.pts) afegeix(F, q); recStats(F); dibRec(F); F.salt = true; } }
  else DB.set('followRec', null).catch(() => {});
  const R = RASTRE(); let nat = false, viuP = null;
  if (R) try {
    if (!st.rastreEsc) { st.rastreEsc = true; R.addListener('fix', o => { const F = st.follow; if (F && F.nat && F.est === 'grava') { F.ult = o; geoOff(); if (!document.hidden) fixNatiu(F, o); } }); R.addListener('pausa', o => { const F = st.follow; if (F && F.nat) posaEst(F, o.on ? 'pausa' : 'grava', true); }); R.addListener('error', o => { const F = st.follow; if (F) { F.gpsErr = o.m === 'gps' ? 'La ubicació del mòbil està desactivada' : 'El GPS ha fallat: ' + o.m; updateFollowUI(); } }); }
    F.pkP = F.lliure ? [] : pkAvisos(F.id); F.pkN = JSON.stringify(F.pkP); const e = await R.estat(); if (resumed && e.viu) viuP = !!e.pausa; if (!(resumed && e.viu)) await R.comenca({en: LLENGUA === 'en', titol: F.lliure ? 'Gravant la sortida' : F.name, so: ls.get('avisos', true), ruta: F.lliure ? null : rutaPla(F.t), punts: F.pkP, continua: !!resumed && e.fitxer > 0});
    nat = F.nat = true; if (resumed) await posaPunts(F); else setTimeout(() => { if (st.follow === F && F.est === 'grava' && !F.ult && !F.rec.length && !F.gpsErr) toast('Encara no arriba cap satèl·lit. A cel obert sol trigar poc.', 6000); }, 25000);
  } catch (e) { if (/denied/.test(e.message)) { toast(GPSMSG.denied, 7000); return stopFollow(); } toast('No s\'ha pogut engegar la gravació de fons: deixa la pantalla encesa', 6000); }
  F.engega = false; if (st.follow !== F) return;
  if (!nat) keepAwake();
  // si s'havia posat en pausa, hi continua (també si s'ha fet des de l'avís del mòbil amb l'app tancada)
  if (resumed && (viuP == null ? vell.e === 'pausa' : viuP)) { posaEst(F, 'pausa', viuP != null); if (vell.des) { F.pauDes = vell.des; desaE(F); } }
  updateFollowUI();
  if (!resumed) toast(nat ? `Gravant. Pots apagar la pantalla${F.lliure ? '' : ': t\'avisarà si surts de la ruta'}.` : 'Gravant. Deixa la pantalla encesa per no perdre cap tros.', 3500);
}
// pausa i continua. deNat: ho han tocat a l'avís del mòbil, i el servei ja ho ha fet
function posaEst(F, e, deNat) {
  if (F.est === e || F.est === 'punt') return;
  if (e === 'pausa') F.pauDes = Date.now(); else { F.pau += F.pauDes ? Date.now() - F.pauDes : 0; F.pauDes = 0; F.salt = !F.nat; F.hist = []; }
  F.est = e; F.off = false; F.torn = 0; treuCami(F); if (F.toRoute) { followLayer.removeLayer(F.toRoute); F.toRoute = null; } desaE(F); if (!F.nat) DB.set('followRec', {id: F.id, pts: F.rec}).catch(() => {});
  if (F.nat && !deNat) RASTRE().pausa({on: e === 'pausa'}).catch(() => {}); if (F.nat && e === 'pausa') { posaPunts(F); geoOn(F); }
  updateFollowUI();
}
// acabar: primer es posa en pausa i després es tria si es desa, es descarta o es continua
async function fAcaba() {
  const F = st.follow; if (!F) return; if (F.est === 'punt') return stopFollow();
  posaEst(F, 'pausa'); if (F.nat) await posaPunts(F); await recEle(F); recStats(F); if (st.follow !== F) return;
  const hi = F.rec.length > 1 && F.recKm > .02;
  $('#recAsQ').textContent = hi ? 'Acabes la sortida?' : 'Encara no hi ha res gravat'; $('#recAsTxt').textContent = hi ? `${fmtN(F.recKm, 1)} km · ↑ ${fmtN(F.recUp)} m · ${fmtDur(durF(F))}` : ''; $('#recAsTxt').hidden = !hi;
  $('#recNom').hidden = $('#recAs [data-ra=save]').hidden = !hi; $('#recNom').value = F.lliure ? nomSortida(F) : F.name; const d = $('#recAs [data-ra=drop]'); d.textContent = hi ? 'Descarta' : 'Surt'; d.dataset.segur = hi ? '' : '1'; $('#recAs').hidden = false;
}
// hores des que has començat, sense les pauses
const durF = F => F.rec.length ? Math.max(0, Date.now() - F.rec[0][3] - F.pau - (F.pauDes ? Date.now() - F.pauDes : 0)) / 36e5 : 0;
/* el camí per anar (o tornar) a la ruta. Surt dels camins baixats al mòbil; si no n'hi ha i tens connexió, d'OpenStreetMap */
function treuCami(F) { if (F.cam) { for (const l of F.cam.L || []) followLayer.removeLayer(l); F.cam = null; } F.camT = 0; }
async function camiA(a, b, prof) { if (!prof) return null; let c = null; try { const l = await ask2('cami', {a, b, prof}); if (l && l.c.length > 1) c = l.c; } catch (e) {} if (!c && navigator.onLine) { const s = await routeSeg(a, b, prof, true).catch(() => null); if (s && s.prof !== 'recta' && s.c.length > 2) c = s.c; } return c; }
async function cercaCami(F, la, lo) {
  const C = F.cam; if (F.camB || (C && restaCami(C, la, lo) < 35 && Date.now() - F.camT < 3e5) || (F.camP && hav(F.camP[0], F.camP[1], la, lo) < 40 && Date.now() - F.camT < 6e4)) return;
  F.camB = true; F.camT = Date.now(); F.camP = [la, lo]; const t = F.t, est = F.est, pf = {peu: 'peu', bici: 'bici'}[F.mode], n = t.lat.length, B = [];
  if (est === 'punt') B.push([t.lat[0], t.lon[0], 0]);
  else { // el punt més proper de la ruta, i un altre una mica més endavant: potser hi arribes abans sense recular
    const p = km => { let i = 0; while (i < n - 2 && t.d[i + 1] < km) i++; const u = Math.max(0, Math.min(1, (km - t.d[i]) / ((t.d[i + 1] - t.d[i]) || 1))); return [t.lat[i] + u * (t.lat[i + 1] - t.lat[i]), t.lon[i] + u * (t.lon[i + 1] - t.lon[i]), km]; };
    B.push(p(F.km)); const k2 = F.km + Math.max(.25, F.dist / 1000 * 1.5); if (k2 < t.d[n - 1]) B.push(p(k2)); }
  let m = null; for (const b of B) { const c = await camiA([la, lo], [b[0], b[1]], pf); if (!c) continue; const l = llargC(c) + hav(c[0][0], c[0][1], la, lo), v = l - (b[2] - F.km) * 1000; if (l < hav(la, lo, b[0], b[1]) * 10 + 1500 && (!m || v < m.v)) m = {c, l, v}; }
  F.camB = false; if (st.follow !== F || F.est !== est || (est === 'grava' && !F.off)) return; treuCami(F); F.camT = Date.now(); if (!m) return updateFollowUI();
  const ll = m.c.map(p => [p[0], p[1]]); F.cam = {c: m.c, queda: m.l, L: [L.polyline(ll, {color: '#0b0f13', weight: 8, opacity: .5, interactive: false}).addTo(followLayer), L.polyline(ll, {color: '#ff9a3d', weight: 5, dashArray: '1 9', lineCap: 'round', interactive: false}).addTo(followLayer)]};
  F.me && F.me.bringToFront(); restaCami(F.cam, la, lo); updateFollowUI();
}
// el que queda d'aquest camí des d'on ets, i cap on tira ara. Torna a quants metres ets del camí
function restaCami(C, la, lo) {
  const c = C.c; let bi = 0, bd = 1e9; for (let i = 0; i < c.length; i++) { const d = hav(la, lo, c[i][0], c[i][1]); if (d < bd) { bd = d; bi = i; } }
  let q = bd, j = bi; for (let i = bi + 1; i < c.length; i++) { q += hav(c[i - 1][0], c[i - 1][1], c[i][0], c[i][1]); if (j === bi && hav(la, lo, c[i][0], c[i][1]) > 30) j = i; }
  C.queda = q; C.cap = rumbA(la, lo, c[j][0], c[j][1]); return distC(c, la, lo);
}
function distC(c, la, lo) { const kx = 111320 * Math.cos(la * Math.PI / 180), ky = 110540; let m = 1e9; for (let i = 1; i < c.length; i++) { const ax = (c[i - 1][1] - lo) * kx, ay = (c[i - 1][0] - la) * ky, dx = (c[i][1] - c[i - 1][1]) * kx, dy = (c[i][0] - c[i - 1][0]) * ky, u = Math.max(0, Math.min(1, -(ax * dx + ay * dy) / (dx * dx + dy * dy || 1e-9))); m = Math.min(m, Math.hypot(ax + u * dx, ay + u * dy)); } return m; }
const rumbA = (la, lo, a, b) => (Math.atan2((b - lo) * Math.cos(la * Math.PI / 180), a - la) * 180 / Math.PI + 360) % 360;
// des d'on ets fins al punt de sortida, amb l'app que triïs
const MAPES = () => [['google', 'Google Maps'], ['waze', 'Waze'], ...(IOS ? [['apple', 'Apple Maps']] : []), ...(NATIVE || navigator.share ? [['altres', 'Una altra app…']] : [])];
const obreMaps = (F, a) => { const la = F.t.lat[0].toFixed(6), lo = F.t.lon[0].toFixed(6); if (a === 'waze') return obreWeb(`https://waze.com/ul?ll=${la},${lo}&navigate=yes`); if (a === 'apple') return window.open(`https://maps.apple.com/?daddr=${la},${lo}`, '_blank'); if (a === 'altres' && !NATIVE) return navigator.share({title: F.name, url: `https://www.google.com/maps/search/?api=1&query=${la},${lo}`}).catch(() => {}); if (a === 'altres') return RASTRE().mapes({la, lo, nom: F.name, titol: 'Com hi arribo'}).catch(() => toast('No hi ha cap altra app de mapes', 3000)); const d = F.fix ? hav(F.fix.la, F.fix.lo, F.t.lat[0], F.t.lon[0]) / 1000 : 99; obreWeb(`https://www.google.com/maps/dir/?api=1&destination=${F.t.lat[0].toFixed(6)},${F.t.lon[0].toFixed(6)}&travelmode=${d < 2.5 ? 'walking' : 'driving'}`); };
const rutaPla = t => { const o = []; for (let i = 0; i < t.lat.length; i++) { if (i && t.brk && t.brk[i]) o.push(null, null); o.push(+t.lat[i].toFixed(6), +t.lon[i].toFixed(6)); } return o; };
function stopFollow(silent) {
  folSeq++; geoOff(); clearInterval(st.folT);
  try { wake && wake.release(); } catch {} wake = null;
  try { KA() && KA().allowSleep().catch(() => {}); } catch {}
  const was = st.follow; st.follow = null; if (was) { ls.set('follow', null); ls.set('followE', null); }
  if (was && was.nat) RASTRE().atura({esborra: !silent}).catch(() => {});
  document.body.classList.remove('fpunt', 'following', 'fpoc', 'fres', 'fquiet', 'fv3'); $('#pFollow').hidden = true; $('#fCen2').hidden = true; $('#fObre').hidden = true; $('#fBan').hidden = true; tancaCarta(); $('#fPil').hidden = true; $('#fTog').hidden = true; $('#bpaMenu').hidden = true; setTimeout(applyMine, 0); pintaMapaB(); setSheet(sheetState, true);
  followLayer.clearLayers(); prof.win = null; fTercera(0); $('#prof .pinf').before($('#pBox')); $('#prof .pinf').append($('#pTira'));
  if (was && !silent) { $('#prof').hidden = true; prof.t = null; prof.trek = null; if (was.est !== 'punt') toast('Gravació descartada', 2000); }
  invalidate('perfer', 'rutes');
}
function onGeoErr(err) {
  if (!st.follow) return;
  if (err.code === 1) { toast('Cal donar permís d\'ubicació a l\'app per seguir la ruta', 6000); stopFollow(true); $('#prof').hidden = true; return; }
  st.follow.gpsErr = err.code === 3 ? 'Sense senyal GPS (sigues a cel obert)' : 'No es troba la ubicació: tens el GPS activat?'; updateFollowUI();
  if (err.code === 2 && !st.follow.warned2) { st.follow.warned2 = true; toast(GPSMSG.off, 7000); }
}
function matchRoute(F, la, lo) {
  const t = F.t, n = t.lat.length, kx = 111320 * Math.cos(la * Math.PI / 180), ky = 110540;
  const seg = (a, b, primer) => {
    let best = Infinity, bi = 0, bu = 0; const T = primer ? [] : null;
    for (let s = Math.max(0, a); s < Math.min(n - 1, b); s++) {
      if (t.brk[s + 1]) continue;
      const ax = (t.lon[s] - lo) * kx, ay = (t.lat[s] - la) * ky, dx = (t.lon[s + 1] - t.lon[s]) * kx, dy = (t.lat[s + 1] - t.lat[s]) * ky;
      const L2 = dx * dx + dy * dy || 1e-9, u = Math.max(0, Math.min(1, -(ax * dx + ay * dy) / L2)), ex = ax + u * dx, ey = ay + u * dy, dd = ex * ex + ey * ey;
      if (T) T.push([s, u, dd]); if (dd < best) { best = dd; bi = s; bu = u; }
    }
    // en començar, si la ruta passa dues vegades per aquí (anada i tornada, volta), es comença per la primera
    if (T) { const lim = (Math.sqrt(best) + 30) ** 2, k = T.findIndex(x => x[2] <= lim); if (k >= 0) { let m = T[k]; for (let j = k; j < T.length && T[j][2] <= lim; j++) if (T[j][2] < m[2]) m = T[j]; [bi, bu, best] = m; } }
    return {i: bi, u: bu, dist: Math.sqrt(best)};
  };
  let m = null;
  if (F.i != null) {   // a prop d'on érem: moltes rutes tornen pel mateix lloc, i el tros de tornada també seria a tocar
    let a = F.i, b = F.i; while (a > 0 && t.d[F.i] - t.d[a] < .4) a--; while (b < n - 1 && t.d[b] - t.d[F.i] < 1.2) b++;
    m = seg(a, b + 1);
    if (m.dist > 80) {   // ets sobre la ruta, però en un altre tros? (una drecera). Si n'hi ha més d'un, el primer que ve
      const C = []; for (let s = 0; s < n - 1; s += 1) { const q = seg(s, s + 1); if (q.dist < 40) C.push(q); }
      if (C.length) { let q = C.find(x => x.i > F.i) || C[0]; for (const x of C) if (x.i >= q.i && x.i < q.i + 12 && x.dist < q.dist) q = x; m = q; }
    }
  } else m = seg(0, n - 1, true);
  m.km = t.d[m.i] + m.u * ((t.d[m.i + 1] ?? t.d[m.i]) - t.d[m.i]);
  return m;
}
/* Un punt més del recorregut: on ets de la ruta i en quin sentit la fas. Serveix igual per al moment que per posar-se al dia
   amb els punts gravats amb la pantalla apagada. rk: quilòmetres que portaves en aquest punt */
function avanca(F, la, lo, rk) {
  if (F.lliure) return;
  const m = matchRoute(F, la, lo); F.i = m.i; F.u = m.u; F.km = m.km; F.dist = m.dist;
  if (m.dist > 45) { F.hist = []; return; }
  const H = F.hist; H.push([rk, F.km, la, lo]); while (H.length > 2 && rk - H[1][0] > .2) H.shift();
  const dr = rk - H[0][0], dk = F.km - H[0][1];
  if (dk > .06) F.reves = false;
  if (dr < .15 || dk > -.1 || -dk > dr * 1.7) return;
  // cap enrere. Potser la ruta torna pel mateix lloc: hi ha un tros que hi passi en el sentit que camines?
  const t = F.t, n = t.lat.length, kx = 111320 * Math.cos(la * Math.PI / 180), ky = 110540, vx = (lo - H[0][3]) * kx, vy = (la - H[0][2]) * ky, vl = Math.hypot(vx, vy) || 1; let c = null;
  for (let s = 0; s < n - 1; s++) {
    if (t.brk[s + 1]) continue;
    const dx = (t.lon[s + 1] - t.lon[s]) * kx, dy = (t.lat[s + 1] - t.lat[s]) * ky, l = Math.hypot(dx, dy); if (!l || (dx * vx + dy * vy) / (l * vl) < .5) continue;
    const ax = (t.lon[s] - lo) * kx, ay = (t.lat[s] - la) * ky, u = Math.max(0, Math.min(1, -(ax * dx + ay * dy) / (l * l))), d = Math.hypot(ax + u * dx, ay + u * dy);
    if (d < 40 && (!c || (s > F.i && c.i <= F.i) || (s > F.i === c.i > F.i && d < c.d - 10))) c = {i: s, u, d};
  }
  F.hist = [];
  if (c) { F.i = c.i; F.u = c.u; F.dist = c.d; F.km = t.d[c.i] + c.u * (t.d[c.i + 1] - t.d[c.i]); }
  else if (!F.noReves) F.reves = true;
}
// la mateixa ruta en l'altre sentit
function gira(F, callat) {
  const t = F.t, n = t.lat.length, D = t.d[n - 1], R = a => Array.from(a).reverse(), brk = new Uint8Array(n); for (let j = 1; j < n; j++) brk[j] = t.brk && t.brk[n - j] ? 1 : 0;
  F.t = {...t, lat: R(t.lat), lon: R(t.lon), ele: R(t.ele), d: R(t.d).map(x => D - x), brk, peaks: t.peaks.map(p => ({...p, km: D - p.km})).reverse()};
  Object.assign(F, acumula(F.t)); F.rev = !F.rev; F.reves = false; F.hist = []; ls.set('followRev', F.rev);
  if (F.i != null) { F.i = Math.max(0, n - 2 - F.i); F.km = D - F.km; }
  if (callat) return;
  prof.t = F.t; prof.secs = F.t.hasEle ? sections(F.t.d, F.t.ele, F.mode === 'bici') : []; prof.peaks = prof.peaks.map(p => ({...p, km: D - p.km})).reverse(); prof.pk = prof.sec = null; pintaTira();
  if (F.fix) { avanca(F, F.fix.la, F.fix.lo, F.recKm); prof.cursor = F.i; } updateFollowUI(); toast('Ruta girada: ara la segueixes en aquest sentit', 3000);
}
function onFix(pos) {
  const F = st.follow; if (!F) return;
  const {latitude: la, longitude: lo, accuracy: acc, altitude: alt} = pos.coords;
  if (!F.nat && !F.engega && F.est === 'grava' && recPoint(F, la, lo, alt, acc)) dibRec(F);
  mostraFix(F, la, lo, acc);
}
/* Del servei arriba cada posició i quants punts porta gravats; els que falten es demanen de cop */
function fixNatiu(F, o) { const [la, lo, , acc] = o.p; if (o.n > F.n) posaPunts(F).then(() => { if (st.follow === F) mostraFix(F, la, lo, acc); }); else mostraFix(F, la, lo, acc); }
async function posaPunts(F) {
  if (F.sinc) { F.sincMes = true; return F.sinc; }
  F.sinc = (async () => {
    do { F.sincMes = false; const r = await RASTRE().punts({de: F.n}); if (r.p.length) { for (const q of r.p) afegeix(F, [q[0], q[1], q[2] != null ? Math.round(q[2]) : null, q[4], null, q[3] < 0 ? 1 : 0]); F.n = r.n; recStats(F); dibRec(F); recEle(F); } } while (F.sincMes && st.follow === F);
  })().catch(() => {});
  await F.sinc; F.sinc = null; if (st.follow === F && !document.hidden) { if (F.rec.length && !F.fix) { const q = F.rec[F.rec.length - 1]; mostraFix(F, q[0], q[1], 15); } else updateFollowUI(); }
}
function mostraFix(F, la, lo, acc) {
  F.fix = {la, lo, acc: Math.round(acc)}; F.gpsErr = null;
  if (!F.me) {
    F.acc = L.circle([la, lo], {radius: acc, color: '#4cd3ff', weight: 1, fillColor: '#4cd3ff', fillOpacity: .12, interactive: false}).addTo(followLayer);
    F.me = L.circleMarker([la, lo], {radius: 8, color: '#fff', weight: 3, fillColor: '#2a9df4', fillOpacity: 1, interactive: false}).addTo(followLayer);
    if (F.est !== 'punt') centerOn([la, lo], Math.max(map.getZoom(), 15), false);
  } else { F.me.setLatLng([la, lo]); F.acc.setLatLng([la, lo]).setRadius(acc); }
  if (F.toRoute) followLayer.removeLayer(F.toRoute);
  F.toRoute = null;
  if (!F.lliure) {
    avanca(F, la, lo, F.recKm);
    if (F.est === 'punt') { const ini = hav(la, lo, F.t.lat[0], F.t.lon[0]), p1 = F.lluny == null; F.sort = ini; F.lluny = Math.min(ini, F.dist) / 1000; F.hist = []; if (p1) enquadraF(F); if (F.dist > 60 && ini > 60 && ini < 12000) cercaCami(F, la, lo); else treuCami(F); updateFollowUI(); return; }
    const off = F.est === 'grava' && F.dist > Math.max(60, acc * 1.2); if (F.off && !off && F.est === 'grava') { F.torn = Date.now(); setTimeout(() => st.follow === F && updateFollowUI(), 6200); }
    if (off) { if (F.cam) restaCami(F.cam, la, lo); cercaCami(F, la, lo); } else treuCami(F);
    if (off) { const t = F.t, i = F.i, q = [t.lat[i] + F.u * ((t.lat[i + 1] ?? t.lat[i]) - t.lat[i]), t.lon[i] + F.u * ((t.lon[i + 1] ?? t.lon[i]) - t.lon[i])]; F.torna = (Math.atan2((q[1] - lo) * Math.cos(la * Math.PI / 180), q[0] - la) * 180 / Math.PI + 360) % 360; F.toRoute = L.polyline([[la, lo], q], {color: '#ff6b6b', weight: 2.5, dashArray: '4 6', interactive: false}).addTo(followLayer); }
    if (!F.nat && F.est === 'grava') avisWeb(F, off); pkMira(F, la, lo);
    F.off = off; if (!prof.pk && !prof.sec) prof.cursor = F.i;
  }
  if (F.center && !map._animatingZoom) centerOn([la, lo]);
  updateFollowUI(); lpMira(F, la, lo);
}
// sense el servei del sistema: vibració i, si els avisos són encesos, tres notes que baixen, i les mateixes pujant quan hi tornes
function avisWeb(F, off) {
  if (off === F.off) return; if (navigator.vibrate) navigator.vibrate([400, 150, 400, 150, 400]);
  if (!ls.get('avisos', true)) return; try { const A = st.audio = st.audio || new AudioContext(); (off ? [990, 740, 550] : [550, 740, 990]).forEach((f, k) => { const o = A.createOscillator(), g = A.createGain(), t = A.currentTime + k * .25; o.frequency.value = f; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.5, t + .02); g.gain.linearRampToValueAtTime(0, t + .24); o.connect(g).connect(A.destination); o.start(t); o.stop(t + .25); }); } catch (e) {}
}
/* el recorregut real: distància i desnivell que has fet de debò (cims extres, desviaments…), no els del traçat */
const hav = (a, b, c, d) => { const r = Math.PI / 180, x = Math.sin((c - a) * r / 2) ** 2 + Math.cos(a * r) * Math.cos(c * r) * Math.sin((d - b) * r / 2) ** 2; return 12742000 * Math.asin(Math.sqrt(x)); };
// q: [lat, lon, altitud del GPS, hora, altitud del relleu]
function afegeix(F, q) { const R = F.rec, u = R[R.length - 1]; if (u && !q[5]) { F.recKm += hav(u[0], u[1], q[0], q[1]) / 1000; const dt = (q[3] - u[3]) / 1000; F.mou += dt <= 180 ? dt : 45; } R.push(q); F.rk.push(F.recKm); avanca(F, q[0], q[1], F.recKm); }
function dibRec(F) { const ll = [[]]; for (const q of F.rec) { if (q[5]) ll.push([]); ll[ll.length - 1].push([q[0], q[1]]); } for (const l of F.linia || []) l.setLatLngs(ll); }
function recPoint(F, la, lo, alt, acc) {
  if (acc > 40) return false;   // posició massa imprecisa
  const R = F.rec, L = R[R.length - 1];
  if (L && !F.salt && hav(L[0], L[1], la, lo) < Math.max(10, acc * .5)) return false;   // quiet: el GPS balla
  afegeix(F, [+la.toFixed(6), +lo.toFixed(6), alt != null ? Math.round(alt) : null, Date.now(), null, F.salt && L ? 1 : 0]); F.salt = false;
  if (R.length % 6 === 0) recEle(F);
  recStats(F);
  if (R.length % 10 === 0) DB.set('followRec', {id: F.id, pts: R}).catch(() => {});
  return true;
}
// altitud del model del terreny (més fiable que la del GPS); si no n'hi ha, la del GPS
async function recEle(F) {
  if (F.eleBusy) return; const idx = []; F.rec.forEach((q, i) => { if (q[4] == null) idx.push(i); }); if (!idx.length) return;
  F.eleBusy = true;
  try { const es = await ask2('ele', {pts: idx.map(i => [F.rec[i][0], F.rec[i][1]])}); idx.forEach((i, k) => { if (es && es[k] != null && es[k] > -100) F.rec[i][4] = Math.round(es[k]); }); recStats(F); if (st.follow === F && !document.hidden) updateFollowUI(); } catch (e) {}
  F.eleBusy = false;
}
function recStats(F) {
  const es = F.rec.map(q => q[4] ?? q[2]).filter(e => e != null);
  const sm = es.map((e, i) => { let s = 0, n = 0; for (let k = Math.max(0, i - 2); k < Math.min(es.length, i + 3); k++) { s += es[k]; n++; } return s / n; });
  let up = 0, dn = 0, ref = sm[0]; for (const e of sm) { if (e - ref > 5) { up += e - ref; ref = e; } else if (ref - e > 5) { dn += ref - e; ref = e; } }
  F.recUp = Math.round(up); F.recDn = Math.round(dn);
}
function recGpx(F, nom) {
  const x = v => String(v).replace(/[<&>"]/g, c => ({'<': '&lt;', '&': '&amp;', '>': '&gt;', '"': '&quot;'})[c]);
  const type = {peu: 'hiking', bici: 'cycling', esqui: 'backcountry_skiing'}[F.sub === 'corre' || F.sub === 'pistes' ? F.sub : F.mode === 'peu' && corrent({kind: '', mt: F.mou, dist: F.recKm * 1000, gain: F.recUp}) ? 'corre' : F.mode] || (F.sub === 'pistes' ? 'alpine_skiing' : F.mode === 'peu' ? 'running' : 'hiking');
  return `<?xml version="1.0" encoding="UTF-8"?>\n<gpx version="1.1" creator="Rutes i cims" xmlns="http://www.topografix.com/GPX/1/1"><trk><name>${x(nom || F.name)}</name><type>${type}</type><trkseg>`
    + F.rec.map((q, i) => `${q[5] && i ? '</trkseg><trkseg>' : ''}<trkpt lat="${q[0]}" lon="${q[1]}">${(q[4] ?? q[2]) != null ? `<ele>${q[4] ?? q[2]}</ele>` : ''}<time>${new Date(q[3]).toISOString()}</time></trkpt>`).join('') + '</trkseg></trk></gpx>';
}
/* ---- el panell ---- */
const RUMB = ['al nord', 'al nord-est', 'a l\'est', 'al sud-est', 'al sud', 'al sud-oest', 'a l\'oest', 'al nord-oest'];
const rumb = g => RUMB[Math.round(g / 45) % 8];
const fmtHm = d => d.toLocaleTimeString('ca-ES', {hour: '2-digit', minute: '2-digit', hour12: false});
const fmtDist = km => km < 1 ? fmtN(Math.round(km * 100) * 10) + ' m' : fmtN(km, 1) + ' km';
const fmtDur = h => { const m = Math.round(h * 60); return m < 60 ? m + ' min' : `${Math.floor(m / 60)} h ${String(m % 60).padStart(2, '0')}`; };
// quan es fa fosc: el sol 6 graus per sota de l'horitzó (fi del crepuscle civil)
function fosc(la, lo, d = new Date(), alt = -6) {
  const R = Math.PI / 180, n = Math.floor((Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) - Date.UTC(2000, 0, 1)) / 864e5) - lo / 360, M = (357.5291 + .98560028 * n) % 360 * R, C = 1.9148 * Math.sin(M) + .02 * Math.sin(2 * M), l = ((M / R + C + 282.9372) % 360) * R;
  const J = n + .0053 * Math.sin(M) - .0069 * Math.sin(2 * l), s = Math.sin(l) * Math.sin(23.44 * R), c = (Math.sin(alt * R) - Math.sin(la * R) * s) / (Math.cos(la * R) * Math.cos(Math.asin(s)));
  return Math.abs(c) > 1 ? null : new Date(Date.UTC(2000, 0, 1, 12) + (J + Math.acos(c) / R / 360) * 864e5);
}
// com vas avui respecte del que tocaria: pesa més com més estona portes
function ritmeAvui(F) { const e = hoursFor(F.recKm, F.recUp, F.sub, F.recDn), r = F.mou / 3600; const g = F.gr || 1; if (e < .25) return g; return g + Math.min(1, e / 1.5) * (Math.max(.6, Math.min(2.2, r / e)) - g); }
function falta(F, fins) {   // el que queda fins a un punt de la ruta (o fins al final)
  const t = F.t, n = t.lat.length, D = t.d[n - 1] || 0; let j = n - 1; if (fins != null) { j = F.i; while (j < n - 1 && t.d[j] < fins) j++; }
  const km = Math.max(0, (fins ?? D) - F.km) + (F.off ? F.dist / 1000 : 0), up = Math.max(0, F.up[j] - F.up[F.i]), dn = Math.max(0, F.dn[j] - F.dn[F.i]);
  const k = quinR(km, up, F.sub), h = hoursFor(km, up, F.sub, dn) * ritmeAvui(F) * parades(k), cf = 1 - .5 * Math.min(1, F.mou / 5400), [a, b] = marge(k);   // com més estona portes, més se sap a quin ritme vas
  return {km, up, dn, h, k, cf, pm: Math.max(5, Math.round(h * 60 * (b - a) / 2 * cf / 5) * 5)};
}
function updateFollowUI() {
  const F = st.follow; if (!F) return;
  const t = F.t, n = t.lat.length, ara = Date.now(), dur = durF(F), seg = (k, x) => `<div><b>${k}</b><small>${x}</small></div>`;
  let cap = '', cos = '', cos2 = '', ban = null;
  $('#fNi').innerHTML = F.lliure ? '<i class="fviu"></i>' : '';
  if (F.lliure) {
    cap = `<b>${F.est === 'pausa' ? 'En pausa' : 'Gravant la sortida'}</b><small>${F.nat && !F.ult && !F.rec.length && !F.gpsErr ? 'Buscant satèl·lits…' : F.fix ? `GPS ±${fmtN(F.fix.acc)} m` : esc(F.gpsErr || 'Buscant el GPS…')}</small>`;
    const h = F.rec.length ? (F.rec[F.rec.length - 1][4] ?? F.rec[F.rec.length - 1][2]) : null;
    cos = `<div class="fgrid">${seg(fmtN(F.recKm, 1), 'km fets')}${seg(fmtN(F.recUp), 'm de pujada')}${seg(fmtDur(dur).replace(' min', '′'), h != null ? `ets a ${fmtN(h)} m` : 'de temps')}</div>`;
    const f2 = (nom, v) => `<tr><th>${nom}</th><td><b>${v}</b></td></tr>`; cos2 = `<div class="fgrid cp">${seg('↓ ' + fmtN(F.recDn), 'm de baixada')}${seg(fmtDur(F.mou / 3600).replace(' min', '′'), 'en moviment')}${seg(F.mou > 60 ? fmtN(F.recKm / (F.mou / 3600), 1) : '—', 'km/h de mitjana')}</div><table class="ftau un"><tbody>${F.po ? f2('Distància', fmtN(F.recKm, 1) + ' km') : ''}${f2('Pujada i baixada', `↑ ${fmtN(F.recUp)} m  ↓ ${fmtN(F.recDn)} m`)}${f2('En moviment', fmtDur(F.mou / 3600))}${f2('Mitjana en moviment', F.mou > 60 ? fmtN(F.recKm / (F.mou / 3600), 1) + ' km/h' : '—')}</tbody></table>`;
    if (F.po && F.est === 'grava') { const x = lpUi(F, seg); cap = x.cap; cos = x.cos; $('#fNi').innerHTML = `<span class="ico pk">${svgFor(F.po.p)}</span>`; }
  } else if (!F.fix || F.est === 'punt') {
    const d = F.sort, on = !F.fix ? esc(F.gpsErr || 'Buscant el GPS…') : F.dist < 60 ? (d < 100 ? 'Ets a la sortida' : `Ets a la ruta, a ${fmtDist(d / 1000)} de la sortida`) : `Sortida a ${fmtDist(F.cam ? F.cam.queda / 1000 : d / 1000)}${F.cam ? ' pel camí' : ' en línia recta'}`;
    cap = `<b>${esc(F.name)}</b><small>${on}${F.fix ? ` · GPS ±${fmtN(F.fix.acc)} m` : ''}</small>`; cos = `<div class="fgrid">${seg(fmtN(t.d[n - 1], 1), 'km')}${seg(t.hasEle ? fmtN(F.up[n - 1]) : '—', 'm de pujada')}${seg(forquilla(hoursFor(t.d[n - 1], F.up[n - 1], F.sub, F.dn[n - 1]) * (F.gr || 1), quinR(t.d[n - 1], F.up[n - 1], F.sub)).replace(' – ', '–'), 'en moviment').replace('<div>', '<div class="rg">')}</div>`; }
  else {
    const Q = falta(F), next = prof.peaks.find(x => x.km > F.km + .05), here = t.ele[F.i], arr = new Date(ara + Q.h * 36e5), fo = fosc(F.fix.la, F.fix.lo), tard = fo && arr > fo;
    if (next) { const q = falta(F, next.km); $('#fNi').innerHTML = `<span class="ico pk">${svgFor(next.p)}</span>`; cap = `<b>${esc(next.p.name)}</b><small>${fmtDist(q.km)}${t.hasEle && next.p.ele ? ` · ${next.p.ele - here >= 0 ? '+' : '−'}${fmtN(Math.abs(next.p.ele - here))} m` : ''} · cap a les ${fmtHm(new Date(ara + q.h * 36e5))}</small>`; }
    else cap = `<b>${Q.km < .06 ? 'Has arribat al final' : 'Final de la ruta'}</b><small>${esc(F.name)}</small>`;
    if (F.est === 'pausa') cap = `<b>En pausa</b><small>${esc(F.name)}</small>`;
    if (F.gpsErr) cap = cap.replace(/<small>.*<\/small>/, `<small>${esc(F.gpsErr)}</small>`);
    const pla = t.d[n - 1], tot = F.recKm + Q.km, pc = Math.min(100, Math.round(100 * F.recKm / (tot || 1))), dif = tot - pla;
    cos = `<div class="fgrid">${seg(fmtN(Q.km, 1), 'km falten')}${seg(t.hasEle ? fmtN(Q.up) : '—', 'm de pujada')}<div class="${tard ? 'tard' : ''}"><b>${fmtHm(arr)}</b><small>acabes ±${Q.pm} min${fo ? `<span class="fosc"> · fosc ${fmtHm(fo)}</span>` : ''}</small></div></div>`;
    { const f = (nom, a, b, u) => `<tr><th>${nom}</th><td class="fe">${a}${u}</td><td><b>${b}${u}</b></td></tr>`;
      cos2 = `<div class="fgrid cp">${seg(fmtN(F.recKm, 1), 'km fets')}${seg(fmtN(F.recUp), 'm pujats')}${seg(fmtDur(dur).replace(' min', '′'), 'portes')}</div><div class="fbar"><i style="width:${pc}%"></i></div><table class="ftau"><thead><tr><th>${pc} % fet</th><td><i class="q" style="background:#3aa0ff"></i>Fet</td><td><i class="q" style="background:#ffd84d"></i>Falta</td></tr></thead><tbody>${f('Distància', fmtN(F.recKm, 1), fmtN(Q.km, 1), ' km')}${t.hasEle ? f('Pujada', '↑ ' + fmtN(F.recUp), '↑ ' + fmtN(Q.up), ' m') + f('Baixada', '↓ ' + fmtN(F.recDn), '↓ ' + fmtN(Q.dn), ' m') : ''}${f('Temps', fmtDur(dur), forquilla(Q.h, Q.k, Q.cf), '')}</tbody></table>
        <p class="fnot">Acabaràs amb ${fmtN(tot, 1)} km${t.hasEle ? ` i ↑ ${fmtN(F.recUp + Q.up)} m` : ''}${Math.abs(dif) >= .2 ? ` (${fmtN(Math.abs(dif), 1)} km ${dif > 0 ? 'més' : 'menys'} que la ruta)` : ''}${F.rev ? ' · en sentit contrari' : ''}</p>`; }
    if (F.off) ban = `<span class="fl2" style="transform:rotate(${Math.round((F.cam ? F.cam.cap : F.torna) || 0)}deg)">${UI.amunt}</span><div><b>Has sortit de la ruta</b><small>${F.cam ? `Pel camí ${fmtDist(F.cam.queda / 1000)} · recte ${fmtDist(F.dist / 1000)} cap ${rumb(F.torna || 0)}` : `Torna-hi: ${fmtDist(F.dist / 1000)} cap ${rumb(F.torna || 0)}`}</small></div>`;
    else if (F.torn && ara - F.torn < 6000) ban = `<span class="fl2">${UI.fet}</span><div><b>Tornes a ser a la ruta</b></div>`;
    else if (F.pkA) ban = `<span class="fl2">${UI.band}</span><div><b>${esc(F.pkA.p[2])}</b><small>${F.pkA.d < 25 ? 'És aquí' : `${fmtN(Math.round(F.pkA.d / 10) * 10)} m`}</small></div><button type="button" data-pkok aria-label="Entesos">✕</button>`;
    else if (F.reves) ban = `<div><b>La segueixes al revés?</b><small>Si la gires, el que falta i les hores seran els bons</small></div><button type="button" data-gira="1">Gira-la</button><button type="button" data-gira="0" aria-label="No, deixa-la com està">✕</button>`;
  }
  const B = $('#fBan'), k = F.off ? 'fora' : F.torn && ara - F.torn < 6000 ? 'dins' : F.pkA ? 'punt' : 'reves'; B.hidden = !ban; if (ban && (B._h !== ban || B.className !== k)) { B.innerHTML = B._h = ban; B.className = k; }
  $('#fNx').innerHTML = cap; for (const [id, h] of [['#fP1', cos], ['#fP2', cos2]]) { const e = $(id); if (e._h !== h) e.innerHTML = e._h = h; }
  fPagina();
  // els botons canvien amb l'estat: a punt, gravant o en pausa
  const E = F.est, lluny = E === 'punt' && F.fix && F.dist > 150 && F.sort > 500; document.body.classList.toggle('fquiet', E !== 'grava'); document.body.classList.toggle('fpunt', E === 'punt');
  { const b = (id, cl, h) => `<button type="button" class="btn${cl}" id="${id}">${h}</button>`, h = E === 'punt' ? b('fSurt', '', UI.creu || '✕').replace('id=', 'aria-label="Surt" id=') + (lluny ? b('fMaps', ' primary', UI.nav + '<span>Com hi arribo</span>') + b('fGo', '', '<span>Comença</span>') : b('fGo', ' primary', '<i class="gra"></i><span>Comença</span>')) : E === 'pausa' ? b('fFi', '', '<i class="atu"></i><span>Acaba</span>') + b('fGo', ' primary', '<i class="gra"></i><span>Continua</span>') : b('fStop', '', '<i class="pau"></i><span>Pausa</span>'), e = $('#fAcc'); if (e._h !== h) e.innerHTML = e._h = h; }
  $('#fMes').hidden = !F.niv; $('#fMenys').lastChild.textContent = F.niv ? 'Amaga' : 'Menys'; $('#fMenys').hidden = E !== 'grava' && !!F.niv;
  const so = ls.get('avisos', true); $('#fAvis').hidden = F.lliure || E !== 'grava'; $('#fAvis').innerHTML = `${so ? UI.so : UI.mut}<span>${so ? 'Amb so' : 'Sense so'}</span>`; $('#fAvis').setAttribute('aria-pressed', so);
  $('#fCen2').hidden = F.center || !F.fix || E === 'punt'; fPil();
  if (F.lliure) F.po ? lpPerfil(F) : perfilFet(F); fProxims(F); $('#fZoom').hidden = F.lliure || !prof.t || !prof.t.hasEle || !F.fix || (prof.t.d[prof.t.d.length - 1] || 0) < 5; $('#fZoom').textContent = prof.win ? 'Tota la ruta' : '3 km vinents';
  if (prof.win && F.fix) { const D = prof.t.d[prof.t.d.length - 1], a = Math.max(0, Math.min(D - 3.3, F.km - .3)); prof.win = [a, Math.min(D, a + 3.3)]; }
  if (!F.niv || F.vista === 'perfil') requestAnimationFrame(drawProfile);
}
// en una sortida sense ruta, el perfil és el que portes gravat
function perfilFet(F) {
  const n = F.rec.length; if (n < 5) { $('#pBox').hidden = true; return; } if (F._pn && n - F._pn < 3 && n >= F._pn && F._pe === F.rec.filter(q => q[4] != null).length) return; F._pn = n; F._pe = F.rec.filter(q => q[4] != null).length;
  const R = F.rec, E = R.map(q => q[4] ?? q[2]); let u = E.find(e => e != null); if (u == null) { $('#pBox').hidden = true; return; } const e1 = E.map(e => (u = e ?? u)), e2 = e1.map((e, i) => { let s = 0, k = 0; for (let j = Math.max(0, i - 2); j < Math.min(n, i + 3); j++) { s += e1[j]; k++; } return s / k; });
  prof.t = {lat: R.map(q => q[0]), lon: R.map(q => q[1]), ele: e2, d: F.rk.slice(), brk: [], peaks: [], hasEle: true}; prof.secs = sections(prof.t.d, prof.t.ele, F.mode === 'bici'); prof.peaks = []; prof.pk = prof.sec = null; prof.cursor = n - 1; $('#pBox').hidden = false;
}
/* ---------- hora de girar cua ----------
   L'última hora per ser a dalt i tornar a l'inici una hora abans que es faci fosc, al teu ritme d'avui. Es pot canviar a mà. */
UI.gira = ic('<path d="M7 20V9a5 5 0 0 1 10 0v5"/><path d="M13 11l4 4 4-4"/>'); UI.refugi = ic('<path d="M3 12l9-7 9 7"/><path d="M6 10v9h12v-9"/><path d="M10 19v-5h4v5"/>');
function gcDe(F) {
  if (!F || F.lliure || !F.fix || F.est === 'punt' || F.i == null || !F.t.hasEle) return null; const t = F.t, n = t.lat.length; let k = 0; for (let i = 1; i < n; i++) if (t.ele[i] > t.ele[k]) k = i;
  const D = t.d[n - 1], volta = hav(t.lat[0], t.lon[0], t.lat[n - 1], t.lon[n - 1]) < 600; if (k < n * .1) return null; if (!volta && k < n * .93) return null; if (F.km > t.d[k] - .05) return null;
  const q = volta ? [D - t.d[k], F.up[n - 1] - F.up[k], F.dn[n - 1] - F.dn[k]] : [t.d[k], F.dn[k], F.up[k]], km = Math.max(.05, q[0]), up = Math.max(0, q[1]), dn = Math.max(0, q[2]), kk = quinR(km, up, F.sub), h = hoursFor(km, up, F.sub, dn) * ritmeAvui(F) * parades(kk);
  const fo = fosc(F.fix.la, F.fix.lo), auto = fo ? +fo - 36e5 - h * 36e5 : null, m = ls.get('gcH', null), meu = m && m.id === F.id && m.d === avDia(0) ? m.h : null, lim = meu ?? (auto && Math.floor(auto / 3e5) * 3e5); if (!lim) return null;
  const dalt = Date.now() + falta(F, t.d[k]).h * 36e5; return {lim, fo, meu: meu != null, dalt, h, e: Date.now() > lim ? 'r' : dalt > lim + 3e5 ? 't' : ''};
}
/* ---------- refugis i llocs segurs a prop ----------
   Els refugis de l'app (guardats i lliures), pel camí si se'n troba i, si no, en línia recta. Va sense connexió amb el mapa baixat. */
const LR = {la: null, lo: null, L: null, on: false, seq: 0, ly: L.layerGroup()}, HUTN = {guardat: 'Guardat', lliure: 'Lliure', gite: 'Gîte'};
async function lrBusca(la, lo) {
  if (LR.on || (LR.L && hav(LR.la, LR.lo, la, lo) < 250)) return; LR.on = true; const s = ++LR.seq;
  try {
    const C = []; for (const p of st.pts.values()) if (p.k === 'r' && Math.abs(p.lat - la) < .14 && Math.abs(p.lon - lo) < .2) { const m = hav(la, lo, p.lat, p.lon); if (m < 12000) C.push([m, p]); } C.sort((a, b) => a[0] - b[0]);
    const T = C.slice(0, 5), sub = st.follow && st.follow.mode === 'esqui' ? 'esqui' : 'peu', R = [];
    for (const [m, p] of T) { let c = null; if (R.length < 4) c = await Promise.race([ask2('cami', {a: [la, lo], b: [p.lat, p.lon], prof: 'peu'}).then(r => r && r.c.length > 1 ? r.c : null).catch(() => null), new Promise(f => setTimeout(f, 9000, null))]);
      let km = m / 1000, up = 0, dn = 0; if (c) { km = 0; for (let i = 1; i < c.length; i++) km += hav(c[i - 1][0], c[i - 1][1], c[i][0], c[i][1]) / 1000; if (km > m / 1000 * 6 + 3) { c = null; km = m / 1000; } }
      const q = c || [[la, lo], [p.lat, p.lon]], E = await ask2('ele', {pts: q.map(x => [x[0], x[1]])}).catch(() => null); if (E) { let r = null; for (const e of E) if (e > -100) { if (r == null) r = e; else if (e - r > 5) { up += e - r; r = e; } else if (r - e > 5) { dn += r - e; r = e; } } }
      R.push({p, c: c && c.map(x => [x[0], x[1]]), km, up, dn, h: c ? hoursFor(km, up, sub, dn) * 1.1 * (st.follow?.gr || 1) : null}); }
    if (s !== LR.seq) return; R.sort((a, b) => (a.h ?? a.km / 2 + 1) - (b.h ?? b.km / 2 + 1)); Object.assign(LR, {la, lo, L: R.slice(0, 4)});
  } finally { LR.on = false; } fPil(); if (FC.k === 'r') fCarta('r', true);
}
const FC = {k: null}, pilOn = k => ls.get('pil_' + k, true);
function fPil() {
  const F = st.follow, el = $('#fPil'), g = F && gcDe(F), viu = !!F && F.est !== 'punt' && F.fix; if (viu && pilOn('r')) lrBusca(F.fix.la, F.fix.lo);
  const x = LR.L && LR.L[0], gran = !!F && F.niv === 0, hG = viu && gran && g && pilOn('g') ? `<button type="button" data-pil="g" class="${g.e}" aria-label="Hora de girar cua">${UI.gira}${g.e === 'r' ? 'Gira cua' : 'Gira a les ' + fmtHm(new Date(g.lim))}</button>` : '', hR = viu && pilOn('r') && (gran || !$('#fCen2').hidden) ? `<button type="button" data-pil="r" aria-label="Refugis a prop">${UI.refugi}${x ? fmtDist(x.km) : LR.on ? '…' : 'Cap a prop'}</button>` : '', hO = viu && pilOn('o') ? `<button type="button" data-pil="o" class="${gran ? '' : 'so'}" aria-label="Què has vist?">${UI.ull}${gran ? 'Apunta' : ''}</button>` : '', h = hO + hR + hG;
  if (el._h !== h) el.innerHTML = el._h = h; el.hidden = !h; if (!viu && FC.k && F) tancaCarta();
  const tg = $('#fTog'), t = viu ? `${gcDe(F) ? `<button type="button" data-tog="g" aria-pressed="${pilOn('g')}">${UI.gira}Girar cua</button>` : ''}<button type="button" data-tog="r" aria-pressed="${pilOn('r')}">${UI.refugi}Refugis a prop</button><button type="button" data-tog="o" aria-pressed="${pilOn('o')}">${UI.ull}Apunta</button>` : ''; if (tg._h !== t) tg.innerHTML = tg._h = t; tg.hidden = !t || F.niv !== 0;
  // un avís quan ja és l'hora, i un altre si el ritme no hi arriba
  if (g && F.est === 'grava' && pilOn('g') && g.e && F._gc !== g.e) { F._gc = g.e; if (navigator.vibrate) navigator.vibrate([300, 150, 300]); toast(g.e === 'r' ? 'És l\'hora de girar cua' : `A aquest ritme arribes a dalt a les ${fmtHm(new Date(g.dalt))}. L'hora de girar cua és a les ${fmtHm(new Date(g.lim))}`, 9000); }
  if (FC.k === 'g') fCarta('g', true);
}
function tancaCarta() { FC.k = null; $('#fCard').hidden = true; LR.ly.clearLayers().remove(); document.body.classList.remove('carta'); }
function fCarta(k, refresca) {
  const el = $('#fCard'), F = st.follow; let h = '';
  if (k === 'g') { const g = F && gcDe(F); if (!g) return tancaCarta(); const df = Math.round((g.lim - g.dalt) / 6e4);
    h = `<div class="fch"><b>Hora de girar cua</b><button type="button" data-fc="x" aria-label="Tanca">✕</button></div><div class="diah"><button type="button" data-gch="-15" aria-label="15 minuts abans">−</button><div><b>${fmtHm(new Date(g.lim))}</b></div><button type="button" data-gch="15" aria-label="15 minuts després">+</button></div><p class="${g.e ? 'falta' : ''}">Ets a dalt cap a les ${fmtHm(new Date(g.dalt))}${df >= 0 ? `: ${fmtDur(df / 60)} de marge` : `, ${fmtDur(-df / 60)} tard`}.</p><p class="hint">${g.meu ? 'L\'has posat tu.' : `Per tornar a l'inici una hora abans que es faci fosc${g.fo ? ` (${fmtHm(g.fo)})` : ''}.`} Avisa amb la pantalla encesa.</p><div class="cbt">${g.meu ? '<button type="button" class="btn" data-fc="auto">Automàtica</button>' : ''}<button type="button" class="btn" data-fc="amaga">Amaga-ho</button></div>`;
  } else { const Q = LR.L; h = `<div class="fch"><b>Refugis a prop</b><button type="button" data-fc="x" aria-label="Tanca">✕</button></div>${!Q ? '<p class="hint">Buscant…</p>' : Q.length ? `<ul class="frl">${Q.map((x, i) => `<li data-frp="${i}"><b>${esc(x.p.name)}</b><span>${x.h != null ? fmtDur(x.h) : fmtDist(x.km)}</span><small>${[HUTN[hutT(x.p)] || 'Refugi', x.h != null ? fmtDist(x.km) : 'en línia recta', x.up >= 10 && '↑ ' + fmtN(Math.round(x.up / 10) * 10) + ' m', x.dn >= 10 && '↓ ' + fmtN(Math.round(x.dn / 10) * 10) + ' m'].filter(Boolean).join(' · ')}</small></li>`).join('')}</ul>` : '<p>Cap refugi a menys de 12 km.</p>'}${F && F.fix && !F.lliure && F.i != null && F.km > .1 ? (() => { const a = hoursFor(F.km, F.dn[F.i], F.sub, F.up[F.i]) * 1.1 * (F.gr || 1); return `<ul class="frl"><li data-frp="ini"><b>Inici de la ruta</b><span>${fmtDur(a)}</span><small>Per on has vingut · ${fmtDist(F.km)}</small></li></ul>`; })() : ''}<p class="hint">Els guardats poden ser tancats: toca'l per veure-ho.</p>${F ? '<button type="button" class="btn block" data-fc="amaga">Amaga-ho</button>' : ''}`;
    if (Q && !refresca || Q && !LR.ly.getLayers().length) { LR.ly.clearLayers().addTo(map); Q.forEach((x, i) => { const c = x.c || [[LR.la, LR.lo], [x.p.lat, x.p.lon]]; L.polyline(c, {color: '#0b0f13', weight: 6, opacity: .4, interactive: false}).addTo(LR.ly); L.polyline(c, {color: '#22c55e', weight: 4, dashArray: x.c ? null : '2 9', interactive: false}).addTo(LR.ly); }); }
  }
  FC.k = k; if (el._h !== h || el.hidden) el.innerHTML = el._h = h; el.hidden = false; document.body.classList.add('carta');
}
$('#fPil').onclick = e => { const b = e.target.closest('[data-pil]'); if (!b) return; tic(); if (b.dataset.pil === 'o') { const F = st.follow; return F && F.fix ? obObre(F.fix.la, F.fix.lo) : 0; } if (FC.k === b.dataset.pil) return tancaCarta(); tancaCarta(); fCarta(b.dataset.pil); };
$('#fTog').onclick = e => { const b = e.target.closest('[data-tog]'); if (!b) return; tic(); const k = b.dataset.tog; ls.set('pil_' + k, !pilOn(k)); if (!pilOn(k) && FC.k === k) tancaCarta(); fPil(); };
$('#fCard').onclick = e => {
  const F = st.follow, x = e.target.closest('[data-fc]'), g = e.target.closest('[data-gch]'), q = e.target.closest('[data-frp]'); if (x || g || q) tic();
  if (g && F) { const c = gcDe(F); if (c) { ls.set('gcH', {id: F.id, d: avDia(0), h: c.lim + g.dataset.gch * 6e4}); F._gc = null; fPil(); fCarta('g'); } return; }
  if (x) { const v = x.dataset.fc; if (v === 'auto') { ls.set('gcH', null); F._gc = null; fPil(); return fCarta('g'); } if (v === 'amaga') { ls.set('pil_' + FC.k, false); toast('Per tornar-ho a veure: Més, mentre segueixes la ruta', 5000); } tancaCarta(); return fPil(); }
  if (q) { if (F) F.center = false; if (q.dataset.frp === 'ini') return map.panTo([F.t.lat[0], F.t.lon[0]]); const y = LR.L[+q.dataset.frp]; tancaCarta(); if (y) { map.panTo([y.p.lat, y.p.lon]); openPeak(y.p.id); } }
};
/* El que ve, per ordre: cims, colls i refugis, i els trams de pendent. Els trossos seguits amb un pendent semblant van junts. */
const trCl = (g, b) => { const v = b ? Math.abs(g) : graus(g), k = (b ? [3, 8, 15, 25] : [3, 10, 20, 27, 35, 42, 50]).filter(x => v >= x).length; return k && Math.sign(g) * k; };
function trams(t, bici) {
  const n = t.d.length, D = t.d[n - 1]; if (!t.hasEle || !(D > 0)) return [];
  const pas = Math.max(.1, Math.min(1, D / 60)), e = km => { let a = 0, b = n - 1; while (b - a > 1) { const m = (a + b) >> 1; if (t.d[m] < km) a = m; else b = m; } const l = t.d[b] - t.d[a]; return t.ele[a] + (l > 0 ? (km - t.d[a]) / l : 0) * (t.ele[b] - t.ele[a]); };
  let T = []; for (let k = 0; k < D - 1e-6; k += pas) { const k1 = D - k - pas < pas / 2 ? D : k + pas, a = e(k), b = e(k1); T.push({k0: k, k1, dz: b - a}); if (k1 === D) break; }
  const g = s => s.dz / ((s.k1 - s.k0) * 10), junta = () => { const o = []; for (const s of T) { const u = o[o.length - 1]; if (u && trCl(g(u), bici) === trCl(g(s), bici)) { u.k1 = s.k1; u.dz += s.dz; } else o.push({...s}); } T = o; };
  junta(); const min = Math.max(.25, D / 40);
  for (;;) { let k = -1; T.forEach((s, i) => { if (s.k1 - s.k0 < min && (k < 0 || s.k1 - s.k0 < T[k].k1 - T[k].k0)) k = i; }); if (k < 0 || T.length < 2) break; const s = T[k], p = T[k - 1], q = T[k + 1], u = !q || (p && Math.abs(g(p) - g(s)) <= Math.abs(g(q) - g(s))) ? p : q; u.k0 = Math.min(u.k0, s.k0); u.k1 = Math.max(u.k1, s.k1); u.dz += s.dz; T.splice(k, 1); junta(); }
  return T.map(s => ({...s, g: g(s), b: bici}));
}
function fVe(F) {
  if (F._trT !== F.t) { F._trT = F.t; F._tr = trams(F.t, F.mode === 'bici'); }
  const vist = new Set(), P = prof.peaks.filter(x => x.km > F.km + .05 && !vist.has(x.p.id) && vist.add(x.p.id)).map(x => ({km: x.km, x}));
  return [...P, ...F._tr.filter(s => s.k1 > F.km + .05).map(s => ({km: Math.max(s.k0, F.km), s, ara: s.k0 <= F.km + .05}))].sort((a, b) => a.km - b.km);
}
const trPc = s => `<i class="trp" style="background:${gradeCol(s.g, s.b)}">${trCl(s.g, s.b) ? `${s.g < 0 ? '↓' : '↑'} ${pctT(s.g, s.b)}` : 'pla'}</i>`;
const fLl = (F, s) => Math.max(.01, s.k1 - Math.max(s.k0, F.km)), fDz = dz => `${dz >= 0 ? '↑' : '↓'} ${fmtN(Math.abs(Math.round(dz)))} m`;
function fProxims(F) {
  const el = $('#fProx'); if (Date.now() - (F._toc || 0) < 1500) return; let h = ''; if (!F.niv && F.vista === 'perfil') fLlista(F);
  if (F.fix && !F.lliure) { const he = F.t.ele[F.i]; h = fVe(F).slice(0, 24).map(({x, s, ara}) => s ? `<button type="button" data-ftr="${s.k0}"${ara ? ' class="ara"' : ''}>${trPc(s)}<small>${ara ? 'queden ' : ''}${fmtDist(fLl(F, s))}</small></button>` : fProxB([x.p, `${fmtDist(x.km - F.km)}${x.p.ele && F.t.hasEle ? ' · ' + fDz(x.p.ele - he) : ''}`])).join(''); }
  else if (F.fix) { const {la, lo} = F.fix; if (!F._pr || hav(F._pr[0], F._pr[1], la, lo) > 120) { const D = []; for (const p of st.pts.values()) { if (Math.abs(p.lat - la) > .05 || Math.abs(p.lon - lo) > .07 || !significant(p)) continue; const d = hav(la, lo, p.lat, p.lon) / 1000; if (d < 5) D.push([p, d]); } F._pr = [la, lo, D.sort((a, b) => a[1] - b[1]).slice(0, 10)]; }
    const R = F.rec[F.rec.length - 1], he = R && (R[4] ?? R[2]); h = F._pr[2].map(([p]) => { const g = (Math.atan2((p.lon - lo) * Math.cos(la * Math.PI / 180), p.lat - la) * 180 / Math.PI + 360) % 360; return fProxB([p, `${fmtDist(hav(la, lo, p.lat, p.lon) / 1000)} ${rumb(g)}${he != null && p.ele ? ' · ' + fDz(p.ele - he) : ''}`]); }).join(''); }
  if (el._h !== h) el.innerHTML = el._h = h; el.hidden = !h || !$('#pTira').hidden;
}
const fProxB = ([p, a]) => `<button type="button" data-fpk="${esc(p.id)}"><span class="ico pk${done(p).any ? ' done' : ''}">${svgFor(p)}</span><b>${esc(p.name)}</b><small>${a}</small></button>`;
// al panell gran, tot el que ve fins al final, una cosa per fila
function fLlista(F) {
  const el = $('#fLl'); if (Date.now() - (F._toc || 0) < 1500) return; let h = ''; if (F.lliure) h = $('#fProx')._h || '';
  else if (F.fix && F.i != null) { const ara_ = Date.now(), he = F.t.ele[F.i]; h = fVe(F).map(({x, s, ara}) => { if (s) return `<button type="button" class="trm" data-ftr="${s.k0}">${trPc(s)}<b>${ara ? 'Queden ' : ''}${fmtDist(fLl(F, s))}</b><small>${trCl(s.g, s.b) ? fDz(s.g * fLl(F, s) * 10) : ''}</small><small>${ara ? 'ara' : 'a ' + fmtDist(s.k0 - F.km)}</small></button>`;
      const q = falta(F, x.km); return `<button type="button" data-fpk="${esc(x.p.id)}"><span class="ico pk${done(x.p).any ? ' done' : ''}">${svgFor(x.p)}</span><b>${esc(x.p.name)}</b><small>${fmtDist(q.km)}${x.p.ele && F.t.hasEle ? ' · ' + fDz(x.p.ele - he) : ''}</small><small>${fmtHm(new Date(ara_ + q.h * 36e5))}</small></button>`; }).join('') || '<p>Ja ets al final.</p>'; }
  if (el._h !== h) { el.innerHTML = el._h = h; if (F.vista === 'perfil') fPagina(); }
}
// tocant un cim s'hi va; tocant un tram, es ressalta al mapa
$('#fProx').onclick = $('#fLl').onclick = e => {
  const b = e.target.closest('[data-fpk],[data-ftr]'), F = st.follow; if (!b || !F) return; F._toc = 0;
  if (F._res) { followLayer.removeLayer(F._res); F._res = null; } clearTimeout(F._resT);
  if (b.dataset.fpk) { const p = st.pts.get(b.dataset.fpk); if (!p) return; F.center = false; map.panTo([p.lat, p.lon]); return updateFollowUI(); }
  const s = F._tr.find(q => String(q.k0) === b.dataset.ftr), t = F.t; if (!s) return; const P = []; for (let i = 0; i < t.d.length; i++) if (t.d[i] >= Math.max(s.k0, F.km) - .02 && t.d[i] <= s.k1 + .02) P.push([t.lat[i], t.lon[i]]); if (P.length < 2) return;
  F.center = false; F._res = L.polyline(P, {color: gradeCol(s.g, s.b), weight: 11, opacity: .85, interactive: false}).addTo(followLayer).bringToBack(); F._resT = setTimeout(() => { if (F._res) { followLayer.removeLayer(F._res); F._res = null; } }, 12000);
  map.fitBounds(L.latLngBounds(P), {...padding(), maxZoom: 16}); updateFollowUI();
};
for (const q of ['#fProx', '#fLl']) for (const ev of ['pointerdown', 'scroll']) $(q).addEventListener(ev, () => { if (st.follow) st.follow._toc = Date.now(); }, {passive: true});
$('#fZoom').onclick = () => { prof.win = prof.win ? null : [0, 3.3]; updateFollowUI(); };
// dues pàgines, lliscant: «Ara» i «Fet i falta». El panell fa l'alçada de la que es veu
const FV = ['ara', 'fet', 'perfil'];
function fPagina() { const F = st.follow, P = $('#fPag'); if (!F) return; if (F.vista === 'perfil' && $('#fP3').hidden) F.vista = 'ara'; const k = Math.max(0, FV.indexOf(F.vista)); $$('#fDot i').forEach((i, j) => i.classList.toggle('on', j === k)); document.body.classList.toggle('fv3', F.vista === 'perfil'); if (F._ll) return; $('#prof').style.setProperty('--k', F.vista === 'perfil' ? 1 : 0); const h = P.children[k].offsetHeight; if (h) P.style.height = h + 'px'; }
// mentre el dit llisca, l'alçada acompanya el moviment; el contingut només canvia quan la pàgina ja és a lloc
{
  const P = $('#fPag'); let tm = 0; const prepara = () => { const F = st.follow; if (!F || F.est === 'punt') return; F._toc = 0; if (!F.niv) fLlista(F); requestAnimationFrame(drawProfile); };
  { const o = new ResizeObserver(() => { const F = st.follow; if (F && !F._ll) fPagina(); }); for (const e of P.children) o.observe(e); }
  let dit = false; const queda = () => { const F = st.follow; if (!F || dit) return; F._ll = false; P.style.transition = ''; const v = FV[Math.round(P.scrollLeft / (P.clientWidth || 1))] || 'ara', nou = v !== F.vista; F.vista = v; fPagina(); if (!nou) return; if (v === 'perfil' || !F.niv) updateFollowUI(); if (F.center && F.fix) setTimeout(() => st.follow === F && F.center && centerOn([F.fix.la, F.fix.lo]), 120); };
  P.addEventListener('touchstart', () => { dit = true; }, {passive: true}); for (const e of ['touchend', 'touchcancel']) P.addEventListener(e, () => { dit = false; clearTimeout(tm); tm = setTimeout(queda, 90); }, {passive: true});
  P.addEventListener('pointerdown', prepara, {passive: true});
  P.addEventListener('scroll', () => { const F = st.follow, W = P.clientWidth; if (!F || !W) return; const x = Math.max(0, P.scrollLeft / W), i = Math.floor(x), f = x - i, C = [...P.children].filter(e => !e.hidden), a = C[i], b = C[Math.min(C.length - 1, i + 1)]; if (!a) return; F._ll = true; P.style.transition = 'none'; $('#prof').style.setProperty('--k', Math.min(1, Math.max(0, x - 1)).toFixed(3)); P.style.height = a.offsetHeight * (1 - f) + b.offsetHeight * f + 'px'; $$('#fDot i').forEach((e, k) => e.classList.toggle('on', k === Math.round(x))); clearTimeout(tm); tm = setTimeout(queda, 90); }, {passive: true});
  $('#fDot').onclick = () => { prepara(); const n = $('#fP3').hidden ? 2 : 3, k = (Math.max(0, FV.indexOf(st.follow?.vista)) + 1) % n; P.scrollTo({left: k * P.clientWidth, behavior: 'smooth'}); };
}
// tercera pàgina: el perfil i tot el que ve. Amb el panell petit s'hi posen el perfil i els propers cims; amb el gran, el perfil puja i a sota hi ha la llista sencera
function fTercera(k) {
  { const d = $('#fDot'); if (k === 1) $('#fAnsaR').append(d); else if (d.parentElement !== $('#pFollow')) $('#fPag').after(d); }
  const p3 = $('#fP3'), F = st.follow, on = !!F && !(F.lliure && F.rec.length < 5), pt = on && k === 1; p3.hidden = !on; $('#fDot').lastElementChild.hidden = !on;
  const dins = $('#fPerf').parentElement === p3; if (pt && !dins) p3.append($('#fPerf'), $('#fProx')); else if (!pt && dins) $('#pFollow > .fbtn').before($('#fPerf'), $('#fProx'));
  if (!on) document.body.classList.remove('fv3'); if (F) { if (!on && F.vista === 'perfil') F.vista = 'ara'; const P = $('#fPag'), n = Math.max(0, FV.indexOf(F.vista)); requestAnimationFrame(() => { if (st.follow === F && P.clientWidth) P.scrollLeft = n * P.clientWidth; }); }
}
// 0: més info (perfil, cims que venen, botons) · 1: poca (tres xifres) · 2: cap (només el mapa amb la ruta i el que has fet)
function setFollowMin(k, calla) {
  k = Math.max(0, Math.min(2, +k || 0)); document.body.classList.toggle('fpoc', k === 1); document.body.classList.toggle('fres', k === 2); if (!calla && !(st.follow && st.follow.est !== 'grava')) ls.set('fmin', k); if (st.follow) st.follow.niv = k;
  fTercera(k); $('#fObre').hidden = k !== 2; const F = st.follow; if (F) updateFollowUI(); pintaMapaB(); setSheet(sheetState, true);
  setTimeout(() => { if (st.follow === F && F && F.center && F.fix) centerOn([F.fix.la, F.fix.lo]); }, 60);
}
{ // amunt, més info; avall, menys. De costat es passa d'«Ara» a «Fet i falta». El panell segueix el dit
  const P = $('#prof'); let g = null;
  const mou = e => { if (!g) return; const dy = e.clientY - g.y, dx = e.clientX - g.x; if (!g.on) { if (Math.abs(dy) < 9 || Math.abs(dy) < Math.abs(dx) * 1.2) { if (Math.abs(dx) > 14) fi(); return; } g.on = true; } g.dy = dy; g.el.style.transform = `translate${g.obre ? '(-50%,' : 'Y('}${dy > 0 ? dy * .7 : dy * .25}px)`; };
  const fi = () => { const q = g; g = null; removeEventListener('pointermove', mou); removeEventListener('pointerup', fi); removeEventListener('pointercancel', fi); if (!q || !q.on) return; q.el.style.transform = ''; st.fArr = Date.now(); const F = st.follow; if (!F || Math.abs(q.dy) < 26) return; const n = Math.max(0, Math.min(F.est === 'grava' ? 2 : 1, (F.niv || 0) + (q.dy > 0 ? 1 : -1))); if (n !== F.niv) { tic(); setFollowMin(n); } };
  const ini = obre => e => { if (!st.follow || (e.pointerType === 'mouse' && e.button) || (!obre && e.target.closest('#fPerf,#fProx,.fbtn,.fcap button'))) return; g = {y: e.clientY, x: e.clientX, dy: 0, on: false, obre, el: obre ? $('#fObre') : P}; addEventListener('pointermove', mou); addEventListener('pointerup', fi); addEventListener('pointercancel', fi); };
  P.addEventListener('pointerdown', ini(false)); $('#fObre').addEventListener('pointerdown', ini(true));
  const toc = f => () => { if (Date.now() - (st.fArr || 0) > 250) { tic(); f(); } };
  $('#fAnsa').onclick = toc(() => setFollowMin(st.follow && st.follow.niv ? 0 : 1)); $('#fMes').onclick = toc(() => setFollowMin(0)); $('#fMenys').onclick = toc(() => setFollowMin((st.follow?.niv || 0) + 1)); $('#fObre').onclick = toc(() => setFollowMin(1));
  $('#fPag').addEventListener('click', () => { if (st.follow && st.follow.niv === 1 && st.follow.vista !== 'perfil' && Date.now() - (st.fArr || 0) > 250) { tic(); setFollowMin(0); } });
}
$('#fBan').onclick = e => { const b = e.target.closest('[data-gira]'), F = st.follow; if (!F) return; if (b) { if (b.dataset.gira === '1') gira(F); else { F.reves = false; F.noReves = true; updateFollowUI(); } return; } if (F.off && F.fix) { const i = F.i; F.center = false; map.fitBounds(L.latLngBounds([[F.fix.la, F.fix.lo], [F.t.lat[i], F.t.lon[i]], ...(F.cam ? F.cam.c.map(p => [p[0], p[1]]) : [])]), {...padding(), maxZoom: 16}); updateFollowUI(); } };
$('#fAvis').onclick = () => { const v = !ls.get('avisos', true); ls.set('avisos', v); const F = st.follow, R = RASTRE(); if (F && F.nat) R.canvia({so: v}).then(() => v && R.prova()).catch(() => {}); updateFollowUI(); toast(v ? 'Sonarà i vibrarà quan surtis de la ruta i quan hi tornis' : 'Només vibrarà', 3000); };
posaTema(!!ls.get('clar', false));
$('#pClar').onclick = () => { posaTema(!document.documentElement.classList.contains('clar'), true); updateFollowUI(); };
$('#fCen2').onclick = () => { const F = st.follow; if (!F) return; tic(); F.center = true; if (F.center && F.fix) centerOn([F.fix.la, F.fix.lo], Math.max(map.getZoom(), 14)); updateFollowUI(); };
$('#fAcc').onclick = e => {
  const b = e.target.closest('button'), F = st.follow; if (!b || !F) return; tic();
  if (b.id === 'fSurt') stopFollow(); else if (b.id === 'fMaps') obreMenu(b, MAPES(), '', v => obreMaps(F, v)); else if (b.id === 'fFi') fAcaba(); else if (b.id === 'fStop') posaEst(F, 'pausa');
  else if (F.est === 'punt') grava(F); else { posaEst(F, 'grava'); F.center = true; if (F.fix) centerOn([F.fix.la, F.fix.lo]); }
};
// un nom per defecte: el cim, coll o refugi més alt per on has passat
function nomSortida(F) {
  let b = null; const pas = Math.max(1, Math.floor(F.rec.length / 400));
  for (const p of st.pts.values()) { if (!significant(p) || (b && (p.k === 'p') === (b.k === 'p') && (p.ele || 0) <= (b.ele || 0)) || (b && b.k === 'p' && p.k !== 'p')) continue; for (let i = 0; i < F.rec.length; i += pas) { const q = F.rec[i]; if (Math.abs(q[0] - p.lat) < .0009 && hav(q[0], q[1], p.lat, p.lon) < 80) { b = p; break; } } }
  return b ? b.name : 'Sortida del ' + new Date().toLocaleDateString('ca-ES', {day: 'numeric', month: 'long'}).replace(/^de /, '');
}
$('#recAs').onclick = async e => {
  const b = e.target.closest('[data-ra]'); if (!b) return; const F = st.follow; if (b.dataset.ra === 'drop' && !b.dataset.segur) { b.dataset.segur = '1'; b.textContent = 'Segur? S\'esborrarà'; return; } $('#recAs').hidden = true;
  if (!F) return; if (b.dataset.ra === 'cancel') return posaEst(F, 'grava');
  if (b.dataset.ra === 'save') {
    const nom = $('#recNom').value.trim().slice(0, 100) || F.name, f = new File([recGpx(F, nom)], `${nom.replace(/[^\p{L}\p{N} ._-]/gu, '').slice(0, 60) || 'Ruta'} ${today()}.gpx`, {type: 'application/gpx+xml'}), R = F.nat && RASTRE(), X = pvFes(F);
    const r = await importFiles([f], true);
    if (!r || !(r.ok || r.dup)) { toast('No s\'ha pogut desar. No s\'ha perdut res: torna-ho a provar', 7000); return; }   // no s'atura ni s'esborra res fins que ja és a «Fetes»
    stopFollow(true); $('#prof').hidden = true; prof.trek = null;
    if (R) R.atura({esborra: true}).catch(() => {}); toast('Desada a «Fetes»', 2500); if (r.imported && r.imported[0]) { selectTrack(r.imported[0], true); if (X) { pvDesa(r.imported[0], X); setTimeout(() => pvObre(X), 1200); } }
  } else stopFollow();
  DB.set('followRec', null).catch(() => {});
};
map.on('dragstart', () => { if (st.follow && st.follow.center) { st.follow.center = false; updateFollowUI(); } });
// on sóc (sense seguir cap ruta): primer on eres fa un moment o la posició aproximada, que surten de seguida; després s'afina amb el GPS
function toastB(t, nom, f, ms = 9000) { toast(t, ms); const e = $('#toast'), q = document.createElement('button'); q.type = 'button'; q.textContent = nom; q.onclick = () => { e.hidden = true; tic(); f(); }; e.append(q); }
const llocOff = () => toastB('La ubicació del mòbil està desactivada.', 'Activa-la', () => RASTRE().obreLloc().catch(() => {}));
const JO = {w: null, t: 0, seq: 0}, desaLloc = p => { LLOC.p = [p.coords.latitude, p.coords.longitude]; ls.set('ultLloc', [p.coords.latitude, p.coords.longitude, p.coords.accuracy, p.timestamp || Date.now()]); };
function pintaJo(la, lo, acc) { meLayer.clearLayers(); L.circle([la, lo], {radius: acc, color: '#4cd3ff', weight: 1, fillColor: '#4cd3ff', fillOpacity: .12, interactive: false}).addTo(meLayer); L.circleMarker([la, lo], {radius: 8, color: '#fff', weight: 3, fillColor: '#2a9df4', fillOpacity: 1, interactive: true, bubblingMouseEvents: false}).on('click', () => obreJo(la, lo, acc)).addTo(meLayer); }
$('#bLoc').onclick = () => {
  if (st.follow) { st.follow.center = true; if (st.follow.fix) centerOn([st.follow.fix.la, st.follow.fix.lo], Math.max(map.getZoom(), 15)); updateFollowUI(); return; }
  if (!navigator.geolocation) return toast('Aquest mòbil no dona la ubicació', 4000);
  const G = navigator.geolocation, q = ++JO.seq, b = $('#bLoc'), t0 = Date.now(); let bo = null, tocat = false; b.classList.add('busca'); if (JO.w != null) G.clearWatch(JO.w); if (sheetState === 'ple' && !ample()) setSheet('peek');
  const zoom = acc => Math.max(map.getZoom(), acc > 1500 ? 13 : 15), mou = () => { tocat = true; }; map.once('dragstart', mou);
  const fi = () => { if (q !== JO.seq) return; JO.seq++; b.classList.remove('busca'); if (JO.w != null) G.clearWatch(JO.w); JO.w = null; map.off('dragstart', mou); };
  const posa = (la, lo, acc) => { if (q !== JO.seq || (bo && acc >= bo.acc * .9)) return; const d = bo ? hav(la, lo, bo.la, bo.lo) : 1e9, vell = bo; bo = {la, lo, acc}; pintaJo(la, lo, acc); if (!tocat && (!vell || d > Math.max(25, acc))) centerOn([la, lo], zoom(acc)); $('#toast').hidden = true; if (acc <= 25) fi(); };
  const mal = e => { if (q !== JO.seq) return; if (e.code === 1) { fi(); toast('L\'app no té permís d\'ubicació: dona-l\'hi als ajustos del mòbil', 5000); } };
  // l'última posició coneguda surt a l'instant, amb el cercle tan gran com calgui segons l'estona que fa; després s'afina
  const vella = u => { if (!u || bo) return; const s = (Date.now() - u[3]) / 1000; if (s < 1800) posa(u[0], u[1], Math.max(u[2], Math.min(3000, 40 + s * 1.5))); };
  vella(ls.get('ultLloc', null)); if (NATIVE && RASTRE()?.ultim) RASTRE().ultim().then(o => { if (o.on === false && q === JO.seq) { fi(); return llocOff(); } if (o.t) { const n = [o.la, o.lo, o.acc, o.t]; if (Date.now() - o.t < 6e4) rep({coords: {latitude: o.la, longitude: o.lo, accuracy: o.acc}, timestamp: o.t}); else vella(n); } }).catch(() => {});
  const rep = p => { if (q !== JO.seq) return; desaLloc(p); posa(p.coords.latitude, p.coords.longitude, p.coords.accuracy); };
  G.getCurrentPosition(rep, mal, {enableHighAccuracy: false, timeout: 8000, maximumAge: 3e5}); JO.w = G.watchPosition(rep, mal, {enableHighAccuracy: true, timeout: 25000, maximumAge: 5000});
  setTimeout(() => { if (q === JO.seq && !bo) toast('Buscant on ets…', 0); }, 700);
  setTimeout(() => { if (q !== JO.seq) return; const te = bo; fi(); if (!te) toast('No trobo on ets. Tens la ubicació (GPS) activada al mòbil?', 5000); else if (te.acc > 60) toast(`Ets per aquí (±${fmtN(te.acc)} m)`, 2500); }, 16000);
};

/* ---------- fil del terreny: pendent, altituds i camins ---------- */
const TW = new Worker('terrain.js');
let trq = 0; const tpend = new Map();
const ask2 = (type, data = {}) => new Promise((res, rej) => { const id = ++trq; tpend.set(id, {res, rej}); TW.postMessage({id, type, ...data}); });
TW.onmessage = e => {
  const d = e.data;
  if (d.ev === 'trails') return trailsArrived(d.key, d.d); if (d.ev === 'xarxa') { CG.b += d.n; return; }
  if (d.ev === 'paquet') return toast(`Copiant el paquet a l'app… ${fmtMB(d.a)} de ${fmtMB(d.b)}. No tanquis l'app.`, 0);
  const f = tpend.get(d.id); if (!f) return; tpend.delete(d.id);
  d.error ? f.rej(new Error(d.error)) : f.res(d.r);
};

/* ---------- capes per sobre del mapa ---------- */
const OV = Object.assign({peaks: true, cols: true, colsb: (ls.get('ov', {}) || {}).cols !== false, mine: true, slope: false, aspect: false, risk: false, neu: false, gruix: false, allaus: false, trails: false, pop: false, gps: false, wmt: false, ski: false, huts: true}, ls.get('ov', {}), {gps: false});
// el meu heatmap: una sola opció, igual al mapa normal i mentre segueixes una ruta
function applyMine() { const on = OV.mine; if (on && !map.hasLayer(heat)) heat.addTo(map); else if (!on && map.hasLayer(heat)) map.removeLayer(heat); }
// fins a la v47 la dificultat era un mapa a part: qui el feia servir la continua veient
if (!ls.get('dif48', 0)) { if (st.base === 'camins') { OV.trails = true; ls.set('ov', OV); } ls.set('dif48', 1); }
const saveOV = () => ls.set('ov', OV);
/* Pirineu, Catalunya i Alps: la foto recent, ja muntada cada dia fora del mòbil (GitHub Actions), a trossos d'uns 25 kB amb les dates a dins. Es demanen tots de cop i sense passar pel fil del terreny.
   Els que ja s'han vist queden al mòbil i, sense connexió, surten encara que siguin d'un altre dia. */
const FP = (() => {
  const URL_ = 'https://daniroes.github.io/rutes-i-cims-satellit/', cau = () => caches.open('ric-sat').catch(() => null), vol = new Map(), dec = new Map(), esp = ms => self.AbortSignal && AbortSignal.timeout ? {signal: AbortSignal.timeout(ms)} : {}; let E = ls.get('satE', null), t = 0, vo = null, n = 0;
  const lru = (m, k, v, max) => { m.delete(k); m.set(k, v); if (m.size > max) { const q = m.keys().next().value, w = m.get(q); m.delete(q); w.m && w.m.close && w.m.close(); } };
  // l'última que se sap serveix de seguida i es mira de fons si n'hi ha una de nova
  function estat() {
    if (!vo && navigator.onLine && Date.now() - t > (E ? 30 : 5) * 6e4) vo = fetch(URL_ + 'estat.json?' + Math.floor(Date.now() / 18e5), esp(5000)).then(async r => { t = Date.now(); if (r.status === 404) { E = null; ls.set('satE', null); } else if (r.ok) { const j = await r.json(), a = E; if (j.v && j.z && j.bb) { E = {v: j.v, z: j.z, bb: j.bb, k: j.k, kv: j.kv, zb: j.zb, l: j.l}; ls.set('satE', E); if (a && a.v !== E.v) { dec.clear(); const l = ftCapa(); if (l && l._map) l.redraw(); } } } }).catch(() => { t = Date.now() - (E ? 28 : 4) * 6e4; }).finally(() => { vo = null; });
    return E || vo && Promise.race([vo, espera(900)]).then(() => E);
  }
  // els trossos de lluny que hi ha, amb la versió del quadre més nou que hi surt
  const LL = new WeakMap(), lluny = E => { let m = LL.get(E); if (!m) { LL.set(E, m = new Map()); if (E.l && E.k) for (const q of Object.keys(E.k)) { const [x, y] = q.split('/').map(Number), v = E.kv && E.kv[q] || E.v; for (let z = 9; z >= E.l; z--) { const k = `${z}/${x >> 10 - z}/${y >> 10 - z}`; if (!(m.get(k) >= v)) m.set(k, v); } } } return m; };
  const dins = (E, z, x, y) => { if (z < 10) return !!E.l && lluny(E).has(`${z}/${x}/${y}`) && !(navigator.onLine && Date.now() / 1000 - E.v > 6 * 86400); const s = 2 ** z, lo = (x + .5) / s * 360 - 180, la = Math.atan(Math.sinh(Math.PI * (1 - 2 * (y + .5) / s))) * 180 / Math.PI, B = E.bb; if (E.k && !(z >= 10 && `${x >> z - 10}/${y >> z - 10}` in E.k)) return false; return z >= E.z[0] && lo > B[0] && lo < B[2] && la > B[1] && la < B[3] && !(navigator.onLine && Date.now() / 1000 - E.v > 6 * 86400); };
  function dates(b) { const v = new DataView(b), n = b.byteLength; for (let p = 12; p + 8 <= n;) { const l = v.getUint32(p + 4, true); if (v.getUint32(p) === 0x584d5020) try { return JSON.parse(new TextDecoder().decode(new Uint8Array(b, p + 8, l))); } catch (e) { return null; } p += 8 + l + (l & 1); } return null; }
  // de quan és el quadre d'un tros: si no ha canviat, el que ja tens al mòbil és bo
  const ver = k => { const [z, x, y] = k.split('/').map(Number); return z < 10 ? lluny(E).get(k) || E.v : E.kv && E.kv[`${x >> z - 10}/${y >> z - 10}`] || E.v; }, cl = k => 'https://sat.local/g1/' + k, cauZ = () => caches.open('ric-satz').catch(() => null), bo = (h, k) => h && +h.headers.get('x-v') >= ver(k);
  async function mira(k) { const C = await cau(), a = C && await C.match(cl(k)).catch(() => null); if (bo(a, k)) return {h: a, C}; const Z = Object.keys(satZ()).length && await cauZ(), z = Z && await Z.match(cl(k)).catch(() => null); return z ? {h: z, C: Z} : {h: a, C}; }
  async function baixa(k) {
    const {h, C} = await mira(k); if (bo(h, k)) return h.arrayBuffer();
    if (navigator.onLine) try { const r = await fetch(URL_ + k + '.webp?' + ver(k), esp(9000)); if (r.status === 404) return null; if (r.ok) { const b = await r.arrayBuffer(); if (C) { C.put(cl(k), new Response(b.slice(0), {headers: {'x-v': String(E.v)}})).catch(() => {}); if (++n % 200 === 0) poda(await cau()); } return b; } } catch (e) {}
    return h ? h.arrayBuffer() : null;
  }
  // el que has baixat per a una ruta no s'esborra mai sol
  async function poda(C) { if (!C) return; const T = new Set(Object.values(satFix()).flatMap(x => x.k)), K = (await C.keys()).filter(k => k.url.includes('/g1/') && !T.has(k.url.split('/g1/')[1])); for (const k of K.slice(0, Math.max(0, K.length - 2500))) await C.delete(k); }
  const bytes = (k, v) => { let p = vol.get(k); if (!p) { p = baixa(k, v).finally(() => vol.delete(k)); vol.set(k, p); } return p; };
  const clau = (E, z, x, y) => { const m = E.k && z >= 13 ? E.k[`${x >> z - 10}/${y >> z - 10}`] >> ((y >> z - 11 & 1) * 2 + (x >> z - 11 & 1)) & 1 : 1, q = Math.max(0, z - (m ? E.z[1] : 12)); return [`${z - q}/${x >> q}/${y >> q}`, q]; };
  async function imatge(k, v) { const d = dec.get(k); if (d) { lru(dec, k, d, 40); return d; } const b = await bytes(k, v); if (!b) return null; const H = dates(b); if (!H) return null; const m = await createImageBitmap(new Blob([b], {type: 'image/webp'})), r = {m, H}; lru(dec, k, r, 40); return r; }
  const talla = (x, m, q, a, b, S = 512) => { const t = m.width >> q; x.drawImage(m, a * t, b * t, t, t, 0, 0, S, S); };
  return {
    estat,
    async tros(z, x, y) { const E = await estat(); if (!E || !dins(E, z, x, y)) return null; const [k, q] = clau(E, z, x, y), r = await imatge(k, E.v); return r && {...r, q, a: x & (1 << q) - 1, b: y & (1 << q) - 1}; },
    // el mateix lloc en un zoom més allunyat que ja és a la memòria: surt borrós, però a l'instant
    pare(z, x, y) { for (let q = 0; q < 5 && z - q >= (z < 10 ? 6 : 10); q++) { const r = dec.get(`${z - q}/${x >> q}/${y >> q}`); if (r) return {m: r.m, q, a: x & (1 << q) - 1, b: y & (1 << q) - 1}; } return null; },
    talla,
    v: () => E ? E.v : 0, min: () => E && E.l || 10,
    claus(p) { if (!E) return []; const S = new Set(), R = nvPunts(p); for (let z = 10; z <= E.z[1]; z++) { const n = 2 ** z; for (let i = 0; i < R.length; i += 8) { const [la, lo] = R[i], dy = 2 / 111.2, dx = dy / Math.cos(la * Math.PI / 180); for (let x = Math.floor(mx(lo - dx) * n); x <= Math.floor(mx(lo + dx) * n); x++) for (let y = Math.floor(my(la + dy) * n); y <= Math.floor(my(la - dy) * n); y++) if (dins(E, z, x, y)) S.add(clau(E, z, x, y)[0]); } } return [...S]; },
    async desa(k) { const b = await bytes(k, E.v); if (b) return b.byteLength; const r = await fetch(URL_ + k + '.webp?' + ver(k), esp(9000)); return r.status === 404 ? 0 : -1; },
    zb: z => E && E.zb && E.zb[z] ? E.zb[z][0] : 0,
    // tots els trossos d'una serralada, dels zooms de fora cap a dins
    clausZ(z) { if (!E || !E.k) return []; const L = [[], [], [], []]; for (const [q, m] of Object.entries(E.k)) { const [x, y] = q.split('/').map(Number); if (((x + .5) / 1024 * 360 - 180 > 4.4) !== (z === 'alps')) continue; for (let d = 0; d < 4; d++) { const s = 1 << d; for (let i = 0; i < s; i++) for (let j = 0; j < s; j++) if (d < 3 || m >> ((j >> 2) * 2 + (i >> 2)) & 1) L[d].push(`${10 + d}/${x * s + i}/${y * s + j}`); } } const P = new Set(E.l ? L[0].flatMap(k => { const [, x, y] = k.split('/').map(Number), O = []; for (let q = E.l; q < 10; q++) O.push(`${q}/${x >> 10 - q}/${y >> 10 - q}`); return O; }) : []); return [...[...P].sort(), ...L.flat()]; },
    // un tros per a la serralada: si ja és bo no es baixa; torna la mida, o -1 si no ha pogut
    async desaZ(k) {
      const Z = await cauZ(); if (!Z) return -1; const a = await Z.match(cl(k)); if (bo(a, k)) return +a.headers.get('x-b') || (await a.arrayBuffer()).byteLength; const C = await cau(), c = C && await C.match(cl(k)).catch(() => null); let b = bo(c, k) ? await c.arrayBuffer() : null;
      if (!b) { const r = await fetch(URL_ + k + '.webp?' + ver(k), esp(20000)); if (r.status === 404) return 0; if (!r.ok) return -1; b = await r.arrayBuffer(); } await Z.put(cl(k), new Response(b, {headers: {'x-v': String(E.v), 'x-b': String(b.byteLength)}})); return b.byteLength;
    },
    async treuZ(z) { const Z = await cauZ(); if (!Z) return; if (!Object.keys(satZ()).length) return caches.delete('ric-satz'); for (const k of await Z.keys()) { const [q, x] = k.url.split('/g1/')[1].split('/').map(Number); if (q > 9 && ((x + .5) / 2 ** q * 360 - 180 > 4.4) === (z === 'alps')) await Z.delete(k); } },
    zona(la, lo) { const x = satZ()[lo > 4.4 ? 'alps' : 'pirineu-catalunya']; return !!(x && x.fet && E && E.k && `${Math.floor(mx(lo) * 1024)}/${Math.floor(my(la) * 1024)}` in E.k); },
    te(la, lo) { if (!E) return false; if (FP.zona(la, lo)) return true; const T = Object.values(satFix()); return T.length > 0 && [13, 12].some(z => { const k = `${z}/${Math.floor(mx(lo) * 2 ** z)}/${Math.floor(my(la) * 2 ** z)}`; return T.some(x => x.k.includes(k)); }); },
    // per al 3D, tal com ve
    async webp(z, x, y) { const E = await estat(); if (!E || !dins(E, z, x, y)) return null; const [k, q] = clau(E, z, x, y); if (!q) { const b = await bytes(k, E.v); return b && b.slice(0); } const r = await imatge(k, E.v); if (!r) return null; const cv = document.createElement('canvas'); cv.width = cv.height = 512; talla(cv.getContext('2d'), r.m, q, x & (1 << q) - 1, y & (1 << q) - 1); const b = await new Promise(f => cv.toBlob(f, 'image/webp', .85)); return b && b.arrayBuffer(); },
    // quan el mapa està quiet: el zoom de fora, el de dins i el voltant, perquè el proper gest ja ho trobi fet
    async avanca() {
      if (!E || !navigator.onLine || !xarxaBona() || st.base !== 'sat') return; const z0 = E.l || E.z[0], z = Math.min(E.z[1], Math.round(map.getZoom())); if (z < z0) return; const c = map.getCenter(), b = map.getBounds(), L = [], s = (z, B) => { if (z < z0 || z > E.z[1]) return; const n = 2 ** z, K = []; for (let x = Math.floor(mx(B.getWest()) * n); x <= Math.floor(mx(B.getEast()) * n); x++) for (let y = Math.floor(my(B.getNorth()) * n); y <= Math.floor(my(B.getSouth()) * n); y++) if (dins(E, z, x, y)) K.push([Math.hypot(x + .5 - mx(c.lng) * n, y + .5 - my(c.lat) * n), clau(E, z, x, y)[0]]); for (const [, k] of K.sort((a, b) => a[0] - b[0])) if (!L.includes(k)) L.push(k); };
      s(z - 1, b.pad(.3)); if (z > 9) s(10, b); s(z + 1, b.pad(-.2)); s(z, b.pad(.35)); const v = E.v, m = avanca_.k = {}; for (const [i, k] of L.slice(0, 40).entries()) { if (avanca_.k !== m || FT.n) return; if (i < 14 ? dec.has(k) : vol.has(k)) continue; await (i < 14 ? imatge(k, v) : bytes(k, v)).catch(() => {}); }
    },
  };
})(), avanca_ = {}, FT = {n: 0};
const avancaFoto = () => { clearTimeout(avanca_.t); avanca_.t = setTimeout(() => FP.avanca().catch(() => {}), 350); };
setTimeout(() => FP.estat(), 1500);
/* Un tros de la foto: primer el que hi hagi a mà (el mateix lloc d'un altre zoom), després la foto preparada i, on no n'hi ha, Esri mentre el mòbil munta la recent. */
function trosFoto(l, c, cv, done) {
  const x = cv.getContext('2d'); let fet = 0, dit = 0; const fi = () => { if (!dit) { dit = 1; done(null, cv); } }, viu = () => { const t = l._map && l._tiles[c.x + ':' + c.y + ':' + c.z]; return t && t.el === cv; }; x.imageSmoothingQuality = 'high';
  const p = FP.pare(c.z, c.x, c.y); if (p) { FP.talla(x, p.m, p.q, p.a, p.b); queueMicrotask(fi); } FT.n++;
  FP.tros(c.z, c.x, c.y).catch(() => null).then(r => {
    if (c.z < 10) { if (r) { x.clearRect(0, 0, 512, 512); FP.talla(x, r.m, r.q, r.a, r.b); ftDies(c, r.H); } return fi(); }   // de lluny, on no hi ha foto recent es veu Esri a sota
    if (r) { FP.talla(x, r.m, r.q, r.a, r.b); fet = 1; ftDies(c, r.H); return fi(); } if (!viu()) return;
    cv._esp = 1; if (navigator.onLine && !p) { const i = new Image(); i.crossOrigin = 'anonymous'; i.onload = () => { if (!fet) { x.drawImage(i, 0, 0, 512, 512); fi(); } }; i.src = `https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/${c.z}/${c.y}/${c.x}`; }
    SQ.q.push({l, c, cv, done: () => { fet = 1; cv._esp = 0; fi(); mapLleg(); }}); cuaPend();
  }).finally(() => { FT.n--; if (!FT.n) { avancaFoto(); if (!SQ.n && !SQ.q.length) demanaVolt(); } });
}
map.on('moveend', () => { if (st.base === 'sat') avancaFoto(); });
const SlopeLayer = L.GridLayer.extend({
  createTile(c, done) {
    cgToc(); const cv = document.createElement('canvas'); cv.width = cv.height = this.options.kind === 'foto' ? 512 : 256; if (this.options.kind === 'foto') cv.classList.add('fot5'); if (this.options.kind === 'foto') { trosFoto(this, c, cv, done); return cv; }
    SQ.q.push({l: this, c, cv, done}); clearTimeout(SQ.t); SQ.t = setTimeout(cuaPend, 0); return cv;
  },
  _getTiledPixelBounds(c) { return ambVolt(L.GridLayer.prototype._getTiledPixelBounds.call(this, c), this.options.kind === 'neu' || this.options.kind === 'foto' ? 90 : VPX.pend, this._tileZoom); },
});
/* Els trossos es calculen d'un en un o de dos en dos: primer els que es veuen, del centre cap enfora, i després els del voltant.
   Els que ja no calen perquè t'has mogut no es calculen: abans feien esperar tota la resta. */
const SQ = {q: [], n: 0, t: 0}, xarxaBona = () => { const c = navigator.connection; return !c || !c.saveData && (c.type ? c.type === 'wifi' || c.type === 'ethernet' : c.effectiveType === '4g'); };
function cuaPend() {
  const C = map.getCenter(); SQ.q = SQ.q.filter(o => { const t = o.l._map && o.l._tiles[o.c.x + ':' + o.c.y + ':' + o.c.z]; return t && t.el === o.cv; });
  const B = map.getPixelBounds(), pes = o => { const s = 256 * map.getZoomScale(map.getZoom(), o.c.z), n = 2 ** o.c.z, x = o.c.x * s, y = o.c.y * s; return (x + s < B.min.x || x > B.max.x || y + s < B.min.y || y > B.max.y ? 1e6 : 0) + Math.hypot(o.c.x + .5 - mx(C.lng) * n, o.c.y + .5 - my(C.lat) * n); };
  while (SQ.q.length) {
    let k = 0, p = Infinity; SQ.q.forEach((o, i) => { const v = pes(o); if (v < p) { p = v; k = i; } }); if (SQ.n >= (SQ.q[k].l.options.kind === 'neu' || SQ.q[k].l.options.kind === 'foto' ? p >= 1e6 ? 1 : 4 : p >= 1e6 ? 1 : 2)) return;
    const o = SQ.q.splice(k, 1)[0]; SQ.n++;
    (o.l.options.kind === 'foto' ? ask2('foto', {z: o.c.z, x: o.c.x, y: o.c.y, fi: xarxaBona()}).then(r => { ftDies(o.c, r.H); return r.b; }) : o.l.options.kind === 'neu' ? ask2('neucapa', {z: o.c.z, x: o.c.x, y: o.c.y, lent: !xarxaBona()}).then(r => { nvDies(o.c, r.H); return r.b; }) : o.l.options.kind === 'gruix' ? ask2('gruixcapa', {z: o.c.z, x: o.c.x, y: o.c.y}).then(r => r.b) : ask2('slope', {z: o.c.z, x: o.c.x, y: o.c.y, kind: o.l.options.kind})).then(bmp => { const x = o.cv.getContext('2d'); if (bmp.px) x.putImageData(new ImageData(new Uint8ClampedArray(bmp.px), bmp.w, bmp.h), 0, 0); else x.drawImage(bmp, 0, 0); bmp.close && bmp.close(); o.done(null, o.cv); CG.mal = 0; }).catch(() => { CG.mal = Date.now(); o.k = (o.k || 0) + 1; setTimeout(() => { SQ.q.push(o); cuaPend(); }, Math.min(60000, 3000 * 2 ** o.k)); }).finally(() => { SQ.n--; cuaPend(); if (!SQ.n && !SQ.q.length) demanaVolt(); });
  }
}
map.createPane('terrain').style.zIndex = 250;
map.createPane('trails').style.zIndex = 380;
map.createPane('allaus').style.zIndex = 260; { const p = map.createPane('avnoms'); p.style.zIndex = 640; p.style.pointerEvents = 'none'; }
/* Zones del butlletí: en general n'hi ha prou amb el color. El número només surt quan la zona es veu prou gran, i el nom, quan també hi cap.
   c = [lat, lon, radi en km] del cercle més gran que cap dins de la zona. */
const avEt = new Map();
// el butlletí que es pinta: el del dia triat o, si el de demà encara no ha sortit, el d'avui, que és vàlid fins a mitjanit
const avVell = id => !(AV.data && AV.data[id]) && AV.date === avDia(1) && AV.last && AV.last[id] && AV.last[id].d === avDia(0) && AV.last[id].b.max >= 0;
const avB = id => (AV.data && AV.data[id]) || (avVell(id) ? AV.last[id].b : null);
function avNoms() {
  if (typeof zonesBpa === 'undefined') return; const z = map.getZoom(), te = OV.allaus && AV.rings && z <= 12.5, B = map.getBounds().pad(.1), vull = new Set();
  if (te) for (const {r} of AV.rings) {
    const [la, lo, km] = r.c, px = 2 * km * 256 * 2 ** z / (40075 * Math.cos(la * Math.PI / 180)); if (px < 56 || !B.contains([la, lo])) continue;
    const b = avB(r.id), v = b ? b.max : -1, vell = avVell(r.id), nom = px > 88 && r.name.length * 6.6 < px * 1.35; if (v < 1 && !nom) continue; vull.add(r.id);
    const k = v + (nom ? 'n' : '') + (vell ? 'a' : ''), h = avEt.get(r.id); if (h && h._k === k) continue; if (h) h.remove();
    const m = L.marker([la, lo], {pane: 'avnoms', interactive: false, keyboard: false, icon: L.divIcon({className: 'avlab', html: `<span>${v > 0 ? `<b style="background:${AVC[v]}${v > 3 ? ';color:#fff' : ''}">${v}</b>` : ''}${vell ? '<i>avui</i>' : ''}${nom ? `<i>${esc(r.name)}</i>` : ''}</span>`, iconSize: null})}).addTo(map); m._k = k; avEt.set(r.id, m);
  }
  for (const [id, m] of avEt) if (!vull.has(id)) { m.remove(); avEt.delete(id); }
}
map.on('moveend', () => { if (OV.allaus || avEt.size) avNoms(); });
const ovLayers = {
  slope: new SlopeLayer({updateWhenZooming: false, updateInterval: 150, keepBuffer: 3, pane: 'terrain', kind: 'slope', minZoom: 11, maxZoom: 18, opacity: .5, attribution: 'Pendent: relleu © <a href="https://mapterhorn.com/attribution">Mapterhorn</a>'}),
  aspect: new SlopeLayer({updateWhenZooming: false, updateInterval: 150, keepBuffer: 3, pane: 'terrain', kind: 'aspect', minZoom: 11, maxZoom: 18, opacity: .55}),
  wmt: L.tileLayer('https://tile.waymarkedtrails.org/hiking/{z}/{x}/{y}.png', {updateWhenZooming: false, pane: 'trails', maxZoom: 18, opacity: .9, attribution: 'Itineraris © <a href="https://hiking.waymarkedtrails.org">Waymarked Trails</a> (CC-BY-SA)'}),
  ski: L.tileLayer('https://tiles.opensnowmap.org/pistes/{z}/{x}/{y}.png', {updateWhenZooming: false, pane: 'trails', maxZoom: 18, attribution: 'Pistes © <a href="https://www.opensnowmap.org">OpenSnowMap</a> (CC-BY-SA)'}),
  camins: new SuauLayer({pane: 'trails', estil: 'sobre', falla: () => { st.camMal = true; applyOV(); }, attribution: 'Camins © <a href="https://openstreetmap.us/our-work/tileservice/">OpenStreetMap US</a> · © OpenStreetMap'}),
  neu: new SlopeLayer({updateWhenZooming: false, updateInterval: 200, keepBuffer: 0, pane: 'terrain', kind: 'neu', minZoom: 9, maxZoom: 18, opacity: .8, attribution: 'Neu: conté dades Copernicus Sentinel · boscos © ESA WorldCover'}),
  gruix: new SlopeLayer({updateWhenZooming: false, updateInterval: 200, keepBuffer: 0, pane: 'terrain', kind: 'gruix', minZoom: 7, maxZoom: 18, opacity: .85, attribution: 'Gruix de neu: MeteoSwiss i KNMI, via Open-Meteo · estacions: <a href="https://www.slf.ch">SLF</a>, Météo-France, Meteocat, LWD Tirol, GeoSphere, Meteotrentino, ARPA Lombardia, ARSO, DWD'}),
  risk: new SlopeLayer({updateWhenZooming: false, updateInterval: 150, keepBuffer: 3, pane: 'terrain', kind: 'risk', minZoom: 11, maxZoom: 18, opacity: .7, attribution: 'Risc: butlletins EAWS i mètode de reducció gràfic (orientatiu)'}),
  gps: L.tileLayer('https://gps.tile.openstreetmap.org/lines/{z}/{x}/{y}.png', {updateWhenZooming: false, pane: 'trails', className: 'gpsl', maxZoom: 18, maxNativeZoom: 18, opacity: 1, attribution: 'Traces GPS públiques © col·laboradors d\'<a href="https://www.openstreetmap.org/traces">OpenStreetMap</a>'}),
};
function applyOV() {
  applyMine(); const dif = OV.trails; for (const l of baseLayers) if (l._dif) l._dif(dif);
  if (OV.risk && ambBpa()) loadAllaus().catch(() => {});
  for (const k of ['slope', 'aspect', 'risk', 'neu', 'gruix', 'gps', 'wmt', 'ski']) { const on = OV[k] && (k !== 'risk' || ambBpa()), l = ovLayers[k]; if (on && !map.hasLayer(l)) l.addTo(map); else if (!on && map.hasLayer(l)) map.removeLayer(l); }
  if (OV.allaus && ambBpa()) showAllaus(); else { if (zonesBpa._map) zonesBpa.remove(); setTimeout(avNoms, 0); }
  avChip(); $('#bBpa').classList.toggle('on', !!OV.allaus); $('#bBpa').setAttribute('aria-pressed', !!OV.allaus);
  // la dificultat, amb connexió, surt dels trossos de tot Europa; sense connexió (o si fallen), dels camins desats amb el mapa baixat
  const gl = dif && st.base !== 'camins' && (navigator.onLine || ambPaquet()) && !st.camMal, G_ = ovLayers.camins;
  if (gl && !map.hasLayer(G_)) G_.addTo(map); else if (!gl && map.hasLayer(G_)) map.removeLayer(G_);
  if (dif && map.getZoom() < 11 && Date.now() - trailNote > 15000) { trailNote = Date.now(); if (tab !== 'perfer') toast(OV.pop ? 'Apropa\'t per veure els camins' : 'Apropa\'t per veure la dificultat dels camins', 2500); }
  const tmode = dif && !gl && st.base !== 'camins' ? 'dif' : OV.pop ? 'pop' : null;
  if (tmode !== trailMode) { trailLayer.clearLayers(); trailDrawn.clear(); trailMode = tmode; }
  if (tmode) refreshTrails();
}

/* dificultat dels camins (escala SAC d'OpenStreetMap) */
const FERR = ['#7a3b12', 'Via ferrada'];
const SACC = {0: ['#aab4bf', 'Camí sense dificultat indicada'], 1: ['#35b34a', 'T1 · senderisme'], 2: ['#2b86f0', 'T2 · muntanya'], 3: ['#ff9f0a', 'T3 · muntanya exigent'], 4: ['#ef3636', 'T4 · alpí'], 5: ['#a83ddb', 'T5 · alpí exigent'], 6: ['#ff57d8', 'T6 · alpí difícil'], 9: ['#b08968', 'Pista']};
const trailRenderer = L.canvas({pane: 'trails', padding: .3});
const trailLayer = L.layerGroup().addTo(map), trailDrawn = new Map();
let trailMode = null;
const POPC = {3: ['#ff8c1a', 'Itinerari senyalitzat (GR, PR, SL…)'], 2: ['#ffd84d', 'Traça ben visible'], 1: ['#7fb8d6', 'Traça intermitent'], '-1': ['#c07bff', 'Gairebé no es veu'], 0: ['#8a96a3', 'Sense dades']};
const cellsInView = pad => {
  const b = map.getBounds().pad(pad || 0), out = [];
  for (let x = Math.floor(b.getWest() / .05); x <= Math.floor(b.getEast() / .05); x++) for (let y = Math.floor(b.getSouth() / .05); y <= Math.floor(b.getNorth() / .05); y++) out.push(x + '_' + y);
  return out;
};
let trailNote = 0;
const refreshTrails = raf(() => {
  if (!trailMode) return;
  if (map.getZoom() < 13) { if (Date.now() - trailNote > 15000 && map.getZoom() >= 10) { trailNote = Date.now(); toast(OV.pop ? 'Apropa\'t (zoom 13) per veure els camins' : 'Apropa\'t (zoom 13) per veure la dificultat dels camins', 2500); } return; }
  const want = cellsInView(.15);
  if (want.length > 30) return;
  const need = want.filter(k => !trailDrawn.has(k));
  for (const [k, l] of trailDrawn) if (!want.includes(k) && trailDrawn.size > 60) { trailLayer.removeLayer(l); trailDrawn.delete(k); }
  if (need.length) { need.forEach(k => trailDrawn.set(k, null)); ask2('trails', {keys: need}).catch(() => {}); }
});
function trailsArrived(key, d) {
  if (!trailMode || !trailDrawn.has(key)) return;
  if (!d) { trailDrawn.delete(key); if (navigator.onLine) toast('No s\'han pogut baixar els camins d\'aquesta zona. Torna-ho a provar d\'aquí a una estona.', 3500); return; }
  const g = L.layerGroup();
  const by = {};
  if (trailMode === 'pop') {
    for (const [c, s, p] of d) { if (c === 9) continue; const k = p ?? 0; (by[k] = by[k] || []).push(RIC.decode2(s)); }
    for (const k of [0, -1, 1, 2, 3]) { const lines = by[k]; if (!lines) continue;
      if (k >= 2) L.polyline(lines, {renderer: trailRenderer, color: '#0b0f13', weight: 7, opacity: .5, interactive: false}).addTo(g);
      L.polyline(lines, {renderer: trailRenderer, color: POPC[k][0], weight: k === 3 ? 4.5 : k === 2 ? 3.5 : 2.5, opacity: .95, dashArray: k === 1 ? '6 4' : k === -1 ? '2 5' : k === 0 ? '4 5' : null, interactive: false}).addTo(g); }
    g.addTo(trailLayer); trailDrawn.set(key, g); return;
  }
  for (const [c, s] of d) (by[c] = by[c] || []).push(RIC.decode2(s));
  for (const [c, lines] of Object.entries(by)) {
    const col = SACC[c][0], hard = +c >= 4 && +c <= 6;
    if (hard || +c >= 1 && +c <= 6) L.polyline(lines, {renderer: trailRenderer, color: '#0b0f13', weight: 6, opacity: .5, interactive: false}).addTo(g);
    L.polyline(lines, {renderer: trailRenderer, color: col, weight: +c === 0 || +c === 9 ? 2 : 3.5, opacity: .95, dashArray: +c === 0 ? '4 5' : +c === 6 ? '6 4' : null, interactive: false}).addTo(g);
  }
  g.addTo(trailLayer); trailDrawn.set(key, g);
}
map.on('moveend', () => { if (trailMode) refreshTrails(); });
for (const ev of ['online', 'offline']) addEventListener(ev, () => { st.camMal = false; applyOV(); });

/* ---------- risc d'allaus: butlletins oficials del dia (EAWS) ---------- */
// butlletins EAWS: Pirineu, tots els Alps i Còrsega
const AVS = ['ES-CT', 'ES-CT-L', 'AD', 'ES-AR', 'FR', 'ES', 'SI', 'IT-34', 'IT-36', 'IT-32-BZ', 'IT-32-TN', 'AT-07', 'AT-02', 'AT-03', 'AT-04', 'AT-05', 'AT-06', 'AT-08', 'DE-BY', 'CH', 'IT-21', 'IT-23', 'IT-25'];
// el fitxer de Suïssa pesa 30 vegades més que els altres (325 kB al dia): només es baixa si mires Suïssa o hi tens una ruta per fer
const CHBB = L.latLngBounds([45.8, 5.9], [47.9, 10.6]), volCH = () => AV.ch || (AV.ch = (map.getZoom() >= 6 && (OV.allaus || OV.risk || !$('#bpaMenu').hidden) && map.getBounds().intersects(CHBB)) || perFer().some(p => { const b = planBB(p); return b.isValid() && b.intersects(CHBB); }));
const avsCal = () => AVS.filter(s => s !== 'CH' || volCH());
const AVC = {0: '#8a96a3', 1: '#ccff66', 2: '#ffff00', 3: '#ff9900', 4: '#ff0000', 5: '#9c0000'};
const AVN = {0: 'Sense neu', 1: '1 · Feble', 2: '2 · Limitat', 3: '3 · Marcat', 4: '4 · Fort', 5: '5 · Molt fort'};
const AVL = {no_snow: 0, low: 1, moderate: 2, considerable: 3, high: 4, very_high: 5};
const PROB = {new_snow: 'Neu recent', wind_slab: 'Plaques de vent', persistent_weak_layers: 'Capes febles persistents', wet_snow: 'Neu humida', gliding_snow: 'Lliscament basal', cornices: 'Cornises', favourable_situation: 'Situació favorable', no_distinct_avalanche_problem: 'Sense problema destacat'};
const ASP = {N: 'N', NE: 'NE', E: 'E', SE: 'SE', S: 'S', SW: 'SO', W: 'O', NW: 'NO'};
/* src: tots els butlletins desats, per dia i per font · date: el dia que es mira · data: les zones amb butlletí per a aquell dia
   last: l'últim butlletí conegut de les zones que no en tenen (caducat: només s'ensenya com a tal) · bad: fonts que no s'han pogut baixar */
const AV = {regions: null, rings: null, data: null, date: null, loading: null, src: {}, last: {}, bad: new Set(), pick: null, ver: 0, t: 0, prova: 0, fet: ''};
// pàgina oficial del butlletí de perill d'allaus (BPA) de cada zona
const BPA = {
  cat: {nom: 'Catalunya · ICGC', url: 'https://bpa.icgc.cat'},
  aran: {nom: 'Aran · Lauegi', url: 'https://lauegi.report'},
  and: {nom: 'Andorra · SMA', url: 'https://www.meteo.ad/en/snowstate'},
  esp: {nom: 'Aragó i Navarra · AEMET', url: 'https://www.aemet.es/es/eltiempo/prediccion/montana/boletin_peligro_aludes'},
  arag: {nom: 'Aragó · Aludes Aragón', url: 'https://aludes.aragon.es/'},
  fra: {nom: 'França · Météo-France', url: 'https://meteofrance.com/meteo-montagne/pyrenees/risques-avalanche'},
  zona: {nom: 'Àustria, Tirol del Sud, Trentino, Vèneto i Friül · avalanche.report', url: 'https://avalanche.report/bulletin/latest'},
  slo: {nom: 'Eslovènia · ARSO', url: 'https://si.lawinen-warnung.eu/bulletin/latest'},
  slf: {nom: 'Suïssa · SLF', url: 'https://www.slf.ch/en/avalanche-bulletin-and-snow-situation/'},
  ita: {nom: 'Itàlia · AINEVA', url: 'https://bollettini.aineva.it/bulletin/latest'},
  met: {nom: 'Itàlia · Meteomont (Carabinieri)', url: 'https://meteomont.carabinieri.it/home'},
  fvg: {nom: 'Friül · Protecció Civil', url: 'https://www.protezionecivile.fvg.it/it/bollettino-valanghe'},
  ktn: {nom: 'Caríntia · LWD Kärnten', url: 'https://lawinenwarndienst.ktn.gv.at'},
  sbg: {nom: 'Salzburg · LWZ', url: 'https://lawine.salzburg.at/'},
  stm: {nom: 'Estíria · LWD Steiermark', url: 'https://www.lawine-steiermark.at'},
  ooe: {nom: 'Alta Àustria · LWD', url: 'https://www.land-oberoesterreich.gv.at/lawinenwarndienst.htm'},
  noe: {nom: 'Baixa Àustria · LWD', url: 'https://www.lawinenwarndienst-niederoesterreich.at'},
  vbg: {nom: 'Vorarlberg · LWD', url: 'https://warnung.vorarlberg.at'},
  bay: {nom: 'Baviera · LWD Bayern', url: 'https://www.lawinenwarndienst.bayern.de'},
  eaws: {nom: 'Mapa europeu · EAWS', url: 'https://www.avalanches.org'},
};
const bpaFor = id => /^ES-CT-L-0[123]/.test(id) ? ['aran', 'cat'] : id.startsWith('ES-CT') ? ['cat'] : id.startsWith('AD') ? ['and'] : id.startsWith('ES-AR') ? ['esp', 'arag'] : id.startsWith('ES-NA') ? ['esp'] : id.startsWith('FR') ? ['fra']
  : id.startsWith('SI') ? ['slo', 'eaws'] : id.startsWith('IT-36') ? ['zona', 'fvg', 'met'] : id.startsWith('CH') ? ['slf'] : /^IT-2/.test(id) ? ['ita', 'met'] : id.startsWith('IT-') ? ['zona', 'ita', 'met'] : id.startsWith('AT-') ? ['zona', ...({'AT-02': ['ktn'], 'AT-03': ['noe'], 'AT-04': ['ooe'], 'AT-05': ['sbg'], 'AT-06': ['stm'], 'AT-08': ['vbg']}[id.slice(0, 5)] || [])] : id.startsWith('DE-BY') ? ['bay'] : ['eaws'];
/* Météo-France no té una adreça fixa per al butlletí de cada massís (el PDF es genera amb una clau).
   El més directe: la pàgina d'una estació d'aquell massís, on la icona «Risque d'avalanche» obre el butlletí del massís. */
const MFST = {'FR-65': 'gourette/642041', 'FR-66': 'cauterets-2415m/6513810', 'FR-67': 'saint-lary-soulan/653881', 'FR-68': 'superbagneres-1800m/314701', 'FR-69': 'guzet/090292', 'FR-70': 'le-chioula/091401', 'FR-72': 'mijanes-donezan/091931', 'FR-73': 'porte-puymorens/661471', 'FR-74': 'puigmal/660671'};
function bpaUrl(k, id) {
  // aquestes pàgines s'obren a la zona exacta i al dia que es mira
  if ((k === 'zona' || k === 'slo') && id) return `${BPA[k].url.replace('latest', AV.data && AV.data[id] ? AV.date : 'latest')}?region=${encodeURIComponent(id)}`;
  if (k !== 'fra' || !id) return BPA[k].url;
  if (MFST[id]) return 'https://meteofrance.com/meteo-montagne/' + MFST[id];
  const n = +(id.match(/^FR-(\d+)/) || [])[1];
  return n >= 64 ? BPA.fra.url : `https://meteofrance.com/meteo-montagne/${n && n <= 15 ? 'alpes-du-nord' : 'alpes-du-sud'}/risques-avalanche`;
}
const regName = id => (AV.regions || []).find(r => r.id === id)?.name || '';
const bpaNom = (k, id) => k === 'fra' && id && MFST[id] ? `Météo-France · ${regName(id) || 'massís'} (toca «Risque d'avalanche»)` : k === 'zona' && id ? 'Butlletí d\'aquesta zona · avalanche.report' : k === 'slo' && id ? 'Butlletí d\'aquesta zona · ARSO' : BPA[k].nom;
const bpaLinks = id => bpaFor(id).map(k => `<a href="${bpaUrl(k, id)}" target="_blank" rel="noopener">${k === 'zona' || k === 'slo' ? '' : 'BPA '}${esc(bpaNom(k, id))} ↗</a>`).join('');
// nom del lloc: el cim, coll o refugi més proper de l'app (va sense connexió) i el poble, si hi ha connexió
function nearestPoint(la, lo) {
  let best = null, bd = Infinity; const kx = Math.cos(la * Math.PI / 180);
  for (const p of st.pts.values()) { if (!p.name) continue; const d = Math.hypot((p.lat - la) * 111.3, (p.lon - lo) * 111.3 * kx); if (d < bd) { bd = d; best = p; } }
  return best && bd < 6 ? {p: best, km: bd} : null;
}
async function placeName(la, lo) {
  if (!navigator.onLine) return '';
  try {
    const r = await Promise.race([fetch(`https://nominatim.openstreetmap.org/reverse?format=json&zoom=14&accept-language=ca&lat=${la.toFixed(4)}&lon=${lo.toFixed(4)}`).then(r => r.json()), new Promise(r => setTimeout(() => r(null), 2500))]);
    const a = r && r.address; return a ? (a.village || a.hamlet || a.town || a.city || a.municipality || a.county || '') : '';
  } catch (e) { return ''; }
}
// zona de butlletí suggerida: la que conté el punt o, si no n'hi ha cap, la més propera
function suggestRegion(la, lo) {
  const inside = regionAt(la, lo); if (inside) return {x: inside, inside: true};
  if (!AV.rings) return null;
  let best = null, bd = Infinity; const kx = Math.cos(la * Math.PI / 180);
  for (const x of AV.rings) for (const rg of x.rings) for (let i = 0; i < rg.length; i += 3) { const d = Math.hypot((rg[i][0] - la) * 111.3, (rg[i][1] - lo) * 111.3 * kx); if (d < bd) { bd = d; best = x; } }
  return best && bd < 60 ? {x: best, inside: false, km: bd} : null;
}
// zones veïnes a menys de ~5 km (a la carena, la vessant de l'altre costat té un altre butlletí)
function nearRegions(la, lo, skip) {
  const out = new Map(), kx = Math.cos(la * Math.PI / 180);
  for (const km of [1.5, 3, 5]) for (let k = 0; k < 12; k++) { const t = k * Math.PI / 6, x = regionAt(la + km * Math.cos(t) / 111.3, lo + km * Math.sin(t) / (111.3 * kx)); if (x && x.r.id !== skip && !out.has(x.r.id)) out.set(x.r.id, {x, km}); }
  return [...out.values()];
}
// rosa de les orientacions d'un problema (0 = N, 1 = NE… en el sentit del rellotge)
const ASPI = {N: 0, NE: 1, E: 2, SE: 3, S: 4, SO: 5, O: 6, NO: 7};
const ASPN = Object.keys(ASPI);
// ordenades seguint el rellotge, començant després d'un forat: «SE, S, SO i O», «NO, N i NE»
const aspDe = a => { const A = [...new Set(a.split(' ').map(x => ASPI[x]).filter(v => v != null))].sort(); const g = A.findIndex(v => !A.includes((v + 7) % 8)); return g > 0 ? [...A.slice(g), ...A.slice(0, g)] : A; };
function rosa(A) {
  const R = 20, pt = d => { const a = (d - 90) * Math.PI / 180; return `${(22 + R * Math.cos(a)).toFixed(1)} ${(22 + R * Math.sin(a)).toFixed(1)}`; };
  return `<svg class="rs" viewBox="0 0 44 44" aria-hidden="true">${[0, 1, 2, 3, 4, 5, 6, 7].map(k => `<path class="${A.includes(k) ? 'si' : ''}" d="M22 22L${pt(k * 45 - 22.5)}A${R} ${R} 0 0 1 ${pt(k * 45 + 22.5)}z"/>`).join('')}<text class="${A.includes(0) ? 'si' : ''}" x="22" y="9.5" text-anchor="middle">N</text></svg>`;
}
const ambI = L => L.length < 2 ? L.join('') : L.slice(0, -1).join(', ') + ' i ' + L[L.length - 1];
const cotaT = e => e ? e.replace(/(\d)(\d{3})(?= m)/g, '$1.$2') : 'a totes les altituds';
// de vegades la font dona dos graus per al mateix lloc sense dir a quina altitud canvien: es queda el més alt, i es diu
const nivells = L => { const o = []; for (const [v, e, p] of L) { const q = o.find(x => x[1] === e && x[2] === p); if (!q) o.push([v, e, p, '']); else if (v !== q[0]) { q[3] = [...new Set([...String(q[3] || '').split(' i ').filter(Boolean), Math.min(v, q[0])])].join(' i '); q[0] = Math.max(v, q[0]); } } return o; };
const nivQ = (v, c = '') => v > 0 ? `<span class="lv ${c}" style="background:${AVC[v]}">${v}</span>` : v === 0 ? `<span class="lv ${c}" style="background:${AVC[0]}">0</span>` : '<span class="lvno">sense butlletí</span>';
const probsHtml = b => b.probs.map(([n, a, e]) => { const A = aspDe(a || ''); return `<div class="prb">${A.length ? rosa(A) : `<span class="fi">${UI.allau}</span>`}<div><b>${esc(n)}</b><small>${esc([A.length === 8 ? 'Totes les orientacions' : A.length ? ambI(A.map(v => ASPN[v])) : '', A.length || e ? cotaT(e) : ''].filter(Boolean).join(' · '))}</small></div></div>`; }).join('');
// tot el butlletí d'una zona: nivell, problemes, text, enllaços oficials i d'on surt
function butlletiHtml(r, nota) {
  const vell = avVell(r.id), b = avB(r.id), links = `<div class="lnk dos">${bpaFor(r.id).map(k => enll(bpaUrl(k, r.id), 'Butlletí ' + esc((BPA[k].nom.split(' · ')[1] || BPA[k].nom).replace(/^EAWS$/, 'europeu')))).join('')}</div>${MFST[r.id] ? '<p class="tiny">A la pàgina de Météo-France, toca la icona «Risque d\'avalanche».</p>' : ''}`;
  if (!b || b.max < 0) return `<div class="box niv"><div class="nvh"><span class="lv xl no">–</span><div><h3>${esc(r.name)}</h3>${nota || ''}</div></div>${avSense(r)}</div>${links}`;
  const cad = b.to && b.to < Date.now(), nom = b.max ? AVN[b.max].split(' · ')[1] : AVN[0], var_ = b.ratings.length > 1 || b.ratings.some(x => x[1] || x[2]), dia = avNom(vell ? avDia(0) : AV.date);
  return `<div class="box niv"><div class="nvh"><span class="lv xl" style="background:${AVC[b.max]}">${b.max}</span><div><h3>${esc(nom)}</h3><b>${esc(r.name)}</b><small>${dia[0].toUpperCase() + dia.slice(1)}${var_ ? ` · ${fmtDate(vell ? avDia(0) : AV.date)}` : ', a totes les altituds'}</small>${nota || ''}</div></div>${vell ? '<p class="st"><b>El de demà encara no ha sortit.</b> Aquest és el d\'avui.</p>' : ''}
    <div class="esc" aria-hidden="true">${[1, 2, 3, 4, 5].map(n => `<i class="${n === b.max ? 'si' : ''}" style="background:${AVC[n]}"></i>`).join('')}</div>
    ${var_ ? `<ul class="rat">${nivells(b.ratings).map(([v, e, p, mes]) => `<li>${nivQ(v, 'sm')} ${esc([mes ? '' : e ? cotaT(e) : 'a totes les altituds', p && 'a la ' + p].filter(Boolean).join(', ').replace('a la matí', 'al matí'))}${mes ? `${p ? ', ' : ''}${esc(e ? cotaT(e) + ', ' : '')}com a màxim. El butlletí també hi dona ${mes} i no diu a quina altitud canvia.` : ''}</li>`).join('')}</ul>` : ''}
    ${cad ? `<p class="fav"><b>Aquest butlletí va caducar ${avHora(b.to)}.</b></p>` : ''}</div>
    ${b.probs.length ? `<div class="box prbs">${probsHtml(b)}</div>` : ''}
    ${b.text || b.det.length ? `<div class="box txb">${b.text ? `<p>${esc(b.text)}</p>` : ''}${b.det.length ? `<details class="avdet"><summary>Text sencer del butlletí</summary>${b.det.map(t => `<p>${esc(t)}</p>`).join('')}</details>` : ''}</div>` : ''}${links}
    <p class="tiny">${esc(b.src)}${b.pub ? ` · publicat ${avHora(b.pub)}` : ''}${b.to && !cad ? ` · vàlid fins ${avHora(b.to)}` : ''}. És orientatiu: llegeix el butlletí sencer i valora el terreny.</p><p class="mirat"><span>Mirat ${AV.t ? avHora(AV.t) : '—'}. Es torna a mirar sol cada hora.</span><button type="button" data-avara>Mira-ho ara</button></p>`;
}
// BV: el lloc que es mira (on ets o el centre del mapa) i, si n'has triat una altra, la zona del butlletí
const BV = {la: 0, lo: 0, ele: 0, town: '', reg: null, gps: false};
function bpaMenu() {
  const {la, lo, ele, town, gps} = BV, np = nearestPoint(la, lo), sg = suggestRegion(la, lo), tria = BV.reg && (!sg || BV.reg.id !== sg.x.r.id) ? BV.reg : null, reg = tria || (sg && sg.x.r), keys = reg ? bpaFor(reg.id) : [];
  const label = [np ? (np.km < .4 ? np.p.name : `a ${fmtN(np.km, 1)} km de ${np.p.name}`) : '', town && (!np || !np.p.name.includes(town)) ? town : ''].filter(Boolean).join(' · ');
  const veines = sg && sg.inside && !tria ? nearRegions(la, lo, sg.x.r.id) : [], hiv = bpaHiHa();
  const nota = tria ? '' : sg && !sg.inside ? `<small>És la zona més propera, a ${fmtN(sg.km)} km</small>` : '';
  const zones = tria ? (sg ? [[sg.x.r, gps ? 'La zona on ets' : 'La zona del centre del mapa']] : []) : veines.map(({x, km}) => [x.r, `Zona veïna, a ${fmtN(km, 1)} km`]);
  const temps = `<h4>Temps</h4><p class="here">${gps ? 'On ets' : 'Centre del mapa'}${label ? `: <b>${esc(label)}</b>` : ''}${ele > 0 ? ` · ${fmtN(ele)} m` : ''}</p><div class="lnk dos">${enll(mbUrl(la, lo, ele), '7 dies')}${enll(mbUrl(la, lo, ele, 'multi'), 'Multimodel')}</div>`;
  const allaus = reg ? `${butlletiHtml(reg, nota)}${zones.length ? `<div class="box zns">${zones.map(([r, t]) => `<button type="button" class="zn" data-avr="${esc(r.id)}"><span><b>${esc(r.name)}</b><small>${t}</small></span>${nivQ(avB(r.id)?.max ?? -1)}</button>`).join('')}</div>` : ''}` : `<p class="hint">${AV.rings ? 'Aquí no hi ha cap zona amb butlletí d\'allaus a prop.' : 'No s\'han pogut carregar els butlletins.'}</p>`;
  return `<div class="lhead"><b>Perill d'allaus</b>${reg ? avTabs(reg.id) : ''}<button type="button" class="lx" data-bpax aria-label="Tanca">✕</button></div><div class="bpc">${hiv || tria ? allaus + temps : temps + allaus}
    <h4>Altres butlletins</h4><div class="bpa box">${Object.entries(BPA).filter(([k]) => !keys.includes(k)).map(([, b]) => enll(b.url, esc(b.nom))).join('')}</div></div>`;
}
$('#bpaMenu').addEventListener('click', e => {
  if (e.target.closest('[data-bpax]')) { $('#bpaMenu').hidden = true; return; }
  if (e.target.closest('[data-avara]')) { if (!navigator.onLine) return toast('Sense connexió: veus l\'últim butlletí que es va baixar', 3500); toast('Mirant els butlletins…', 0); const t0 = AV.t; loadAllaus(true).then(() => toast(AV.t > t0 ? 'Butlletins al dia' : 'No s\'han pogut mirar. Torna-ho a provar d\'aquí a una estona.', 2500)).catch(() => toast('No s\'han pogut mirar els butlletins', 3000)).then(avRefresca); return; }
  const a = e.target.closest('[data-avr]'), x = a && AV.rings && AV.rings.find(y => y.r.id === a.dataset.avr); if (!x) return;
  BV.reg = x.r; bpaRe(); $('#bpaMenu').scrollTop = 0;
});
// obre el panell: al lloc que mires o, si es diu, a la zona i el punt triats
async function obreBpa(r, ll) {
  const el = $('#bpaMenu'), F = !ll && st.follow && st.follow.fix, c = ll || map.getCenter();
  $('#layers').hidden = true; tancaFitxa(); Object.assign(BV, {la: F ? F.la : c.lat, lo: F ? F.lo : c.lng, gps: !!F, reg: r || null, ele: 0, town: ''});
  const clau = BV.clau = {}, viu = () => !el.hidden && BV.clau === clau;
  bpaRe = () => { el.innerHTML = bpaMenu(); };
  if (AV.data) bpaRe(); else el.innerHTML = '<p class="hint" style="padding:14px 2px">Carregant el temps i el butlletí…</p>';
  el.hidden = false; el.scrollTop = 0; if (!ample() && sheetState !== 'peek') setSheet('peek');
  loadAllaus().catch(() => {}).then(() => { if (viu()) bpaRe(); });
  ask2('ele', {pts: [[BV.la, BV.lo]]}).then(e => { if (viu() && e && e[0] > 0) { BV.ele = e[0]; if (AV.data) bpaRe(); } }).catch(() => {});
  placeName(BV.la, BV.lo).then(t => { if (t && viu()) { BV.town = t; if (AV.data) bpaRe(); } });
}
{ // un toc encén o apaga les zones, sense obrir res. El butlletí s'obre tocant una zona del mapa, o mantenint premut el botó
  const b = $('#bBpa'); let tm = 0, llarg = false, ult = 0;
  b.addEventListener('pointerdown', () => { llarg = false; clearTimeout(tm); tm = setTimeout(() => { llarg = true; tic(14); obreBpa(); }, 480); }); for (const ev of ['pointerup', 'pointercancel', 'pointerleave']) b.addEventListener(ev, () => clearTimeout(tm)); b.addEventListener('contextmenu', e => e.preventDefault());
  b.onclick = () => {
    if (llarg) { llarg = false; return; } const doble = Date.now() - ult < 340; ult = Date.now();
    if (doble) { ult = 0; tic(); if (!OV.allaus) { OV.allaus = true; saveOV(); applyOV(); } $('#toast').hidden = true; return obreBpa(); }
    if (!$('#bpaMenu').hidden) { $('#bpaMenu').hidden = true; return; } tic();
    OV.allaus = !OV.allaus; saveOV(); applyOV(); if (!$('#layers').hidden) renderLayers(); if (!OV.allaus) return;
    if (!ample() && sheetState !== 'peek') setSheet('peek'); b.classList.add('fent'); loadAllaus().catch(() => {}).then(() => b.classList.remove('fent'));
    const n = ls.get('bpaAjuda', 0); if (n < 3) { ls.set('bpaAjuda', n + 1); toast('Toca una zona, o fes doble toc a BPA, per llegir el butlletí', 3500); }
  };
}
/* Zones del butlletí, en un sol llenç. Abans eren més de 500 polígons de Leaflet i cada zoom tornava a projectar tots els punts de tots els contorns.
   Ara cada contorn es projecta un sol cop, es desa simplificat per a cada nivell de zoom (menys de mig píxel d'error) i només es pinten els que es veuen. */
const Zones = CanvasLayer.extend({
  options: {pane: 'allaus', pad: .3},
  // el llenç és una mica més gran que la pantalla: així en arrossegar no surten vores buides
  frame() { const m = this._map, s = m.getSize(), z = m.getZoom(), dx = Math.round(s.x * this.options.pad), dy = Math.round(s.y * this.options.pad * .7), o = L.point(-dx, -dy); return {m, z, S: 256 * 2 ** z, size: L.point(s.x + 2 * dx, s.y + 2 * dy), pb: m.getPixelBounds().min.add(o), nw: m.containerPointToLatLng(o)}; },
  prepara() {
    if (this.G || !AV.rings) return;
    this.G = AV.rings.map(({r, rings}) => { let a = 1, b = 1, c = 0, d = 0; const R = rings.map(g => { const P = new Float64Array(g.length * 2); g.forEach(([la, lo], i) => { const x = P[2 * i] = mx(lo), y = P[2 * i + 1] = my(la); if (x < a) a = x; if (x > c) c = x; if (y < b) b = y; if (y > d) d = y; }); return P; }); return {id: r.id, R, bb: [a, b, c, d], L: {}}; });
  },
  detall(g, z) { const k = Math.min(14, Math.ceil(z / 1.5) * 1.5); return g.L[k] || (g.L[k] = g.R.map(P => aprima(P, .45 / (256 * 2 ** k))).filter(P => P.length > 5)); },
  redraw() {
    if (!this._map || !AV.rings) return; this.prepara(); clearTimeout(this._t);
    const f = this.frame(), r = Math.min(window.devicePixelRatio || 1, 2), c = this._c, W = f.size.x, H = f.size.y, w = Math.round(W * r), h = Math.round(H * r), ctx = c.getContext('2d');
    if (c.width !== w || c.height !== h) { c.width = w; c.height = h; c.style.width = W + 'px'; c.style.height = H + 'px'; } else { ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, w, h); }
    this.placed(f); ctx.setTransform(r, 0, 0, r, 0, 0); ctx.lineJoin = 'round';
    const S = f.S, ox = f.pb.x, oy = f.pb.y, x0 = ox / S, y0 = oy / S, x1 = (ox + W) / S, y1 = (oy + H) / S, N = new Map(), lluny = f.z < 8.5;
    for (const g of this.G) { if (g.bb[0] > x1 || g.bb[2] < x0 || g.bb[1] > y1 || g.bb[3] < y0) continue; const b = avB(g.id), v = b ? b.max + (avVell(g.id) ? .5 : 0) : -1; N.has(v) || N.set(v, []); N.get(v).push(g); }
    for (const [q, G] of [...N].sort((a, b) => a[0] - b[0])) {
      const v = Math.floor(q), vell = q > v;
      ctx.beginPath();
      for (const g of G) for (const P of this.detall(g, f.z)) { ctx.moveTo(P[0] * S - ox, P[1] * S - oy); for (let i = 2; i < P.length; i += 2) ctx.lineTo(P[i] * S - ox, P[i + 1] * S - oy); ctx.closePath(); }
      ctx.fillStyle = ctx.strokeStyle = v >= 0 ? AVC[v] : '#8a96a3'; ctx.globalAlpha = v > 0 ? .26 : .04; ctx.fill('evenodd');
      ctx.globalAlpha = lluny ? .4 : .75; ctx.lineWidth = lluny ? .5 : 1.2; ctx.setLineDash(v < 0 || vell ? [4, 4] : []); ctx.stroke();
    }
    ctx.globalAlpha = 1;
  },
});
// Douglas-Peucker sobre coordenades del món (0-1)
function aprima(P, tol) {
  const n = P.length / 2; if (n < 5) return P; const t2 = tol * tol, K = new Uint8Array(n); let far = 0, fd = -1; for (let i = 1; i < n; i++) { const d = (P[2 * i] - P[0]) ** 2 + (P[2 * i + 1] - P[1]) ** 2; if (d > fd) { fd = d; far = i; } }
  K[0] = K[far] = K[n - 1] = 1; const Q = [0, far, far, n - 1];
  while (Q.length) { const b = Q.pop(), a = Q.pop(); if (b - a < 2) continue; const ax = P[2 * a], ay = P[2 * a + 1], dx = P[2 * b] - ax, dy = P[2 * b + 1] - ay, q = dx * dx + dy * dy; let m = -1, md = t2;
    for (let i = a + 1; i < b; i++) { const px = P[2 * i] - ax, py = P[2 * i + 1] - ay, u = q ? Math.max(0, Math.min(1, (px * dx + py * dy) / q)) : 0, d = (px - u * dx) ** 2 + (py - u * dy) ** 2; if (d > md) { md = d; m = i; } }
    if (m > 0) { K[m] = 1; Q.push(a, m, m, b); } }
  let c = 0; for (let i = 0; i < n; i++) c += K[i]; const R = new Float64Array(c * 2); for (let i = 0, j = 0; i < n; i++) if (K[i]) { R[j++] = P[2 * i]; R[j++] = P[2 * i + 1]; } return R;
}
const zonesBpa = new Zones();

const ymd = d => { const p = n => String(n).padStart(2, '0'); return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`; };
const cota = v => v === 'treeline' ? 'el límit del bosc' : v + ' m', cotaDe = v => v === 'treeline' ? 'del límit del bosc' : `de ${v} m`;
const bound = e => !e ? '' : e.lowerBound && e.upperBound ? `entre ${cota(e.lowerBound)} i ${cota(e.upperBound)}` : e.lowerBound ? `per sobre ${cotaDe(e.lowerBound)}` : e.upperBound ? `per sota ${cotaDe(e.upperBound)}` : '';
const strip = s => String(s || '').replace(/<br\s*\/?>/gi, ' ').replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim();
function parseBulletins(list) {
  const m = {};
  for (const j of list) for (const b of j.bulletins || []) {
    const lv = (b.dangerRatings || []).map(r => ({v: AVL[r.mainValue] ?? -1, e: r.elevation, p: r.validTimePeriod}));
    // «límit del bosc»: al Pirineu cap als 2.200 m; als Alps orientals força més avall
    const r0 = b.regions?.[0]?.regionID || '', tl = /^(SI|AT-0[3468])/.test(r0) ? 1600 : /^(IT-36|AT-0[25]|DE-BY)/.test(r0) ? 1700 : /^(IT-34|IT-32|AT-07)/.test(r0) ? 1900 : 2200;
    const num = v => v == null ? null : v === 'treeline' ? tl : +v;
    const info = {
      rr: lv.filter(x => x.v >= 0).map(x => ({v: x.v, lo: num(x.e?.lowerBound), hi: num(x.e?.upperBound)})),
      pr: (b.avalancheProblems || []).filter(p => p.problemType !== 'favourable_situation' && p.problemType !== 'no_distinct_avalanche_problem').map(p => ({n: PROB[p.problemType] || '', a: (p.aspects || []).map(a => ({N: 0, NE: 1, E: 2, SE: 3, S: 4, SW: 5, W: 6, NW: 7})[a]).filter(v => v != null), lo: num(p.elevation?.lowerBound), hi: num(p.elevation?.upperBound)})),
      max: Math.max(-1, ...lv.map(x => x.v)), ratings: lv.filter(x => x.v >= 0).map(x => [x.v, bound(x.e), x.p && x.p !== 'all_day' ? (x.p === 'earlier' ? 'matí' : 'tarda') : '']),
      probs: (b.avalancheProblems || []).map(p => [PROB[p.problemType] || p.problemType, (p.aspects || []).map(a => ASP[a] || a).join(' '), bound(p.elevation)]),
      text: strip(b.avalancheActivity?.highlights || b.highlights || b.avalancheActivity?.comment || ''),
      det: [b.avalancheActivity?.highlights || b.highlights ? b.avalancheActivity?.comment : '', b.snowpackStructure?.comment, (Array.isArray(b.tendency) ? b.tendency : [b.tendency]).map(t => t?.highlights).filter(Boolean).join(' ')].map(strip).filter(Boolean),
      src: b.source?.provider?.name || '', from: Date.parse(b.validTime?.startTime) || 0, to: Date.parse(b.validTime?.endTime) || 0, pub: Date.parse(b.publicationTime) || 0,
    };
    for (const r of b.regions || []) m[r.regionID] = info;
  }
  return m;
}
const avDia = n => { const d = new Date(); d.setDate(d.getDate() + n); return ymd(d); };
const avNom = d => d === avDia(0) ? 'avui' : d === avDia(1) ? 'demà' : fmtDate(d);
const avHora = t => { const d = new Date(t), p = n => String(n).padStart(2, '0'); return `${avNom(ymd(d))} a les ${d.getHours()}:${p(d.getMinutes())}`; };
// un fitxer de butlletins; null si aquell dia no n'hi ha. Amb poca cobertura no es queda esperant per sempre
async function avGet(d, s) {
  const ac = new AbortController(), t = setTimeout(() => ac.abort(), 15000);
  try {
    const r = await fetch(`https://static.avalanche.report/eaws_bulletins/${d}/${d}-${s}.json`, {signal: ac.signal, cache: 'no-cache'});
    if (r.status === 404 || r.status === 403) return null;
    if (!r.ok) throw new Error('butlletí ' + r.status);
    return parseBulletins([await r.json()]);
  } finally { clearTimeout(t); }
}
// el butlletí de cada zona per a un dia. Si surt a més d'un fitxer (les fronteres), mana el del seu servei
function avView(d) {
  const out = {}, own = {}; for (const r of AV.regions || []) own[r.id] = r.src;
  for (const [s, m] of Object.entries(AV.src[d] || {})) for (const id in m) if (!out[id] || own[id] === s) out[id] = m[id];
  return out;
}
// quin dia es mira: avui; a partir de les 17 h, demà (els butlletins nous ja han sortit i els d'avui caduquen)
function avAuto() {
  if (AV.pick && AV.pick >= avDia(0)) return AV.pick;
  AV.pick = null;
  return new Date().getHours() >= 17 && demaSurt() ? avDia(1) : avDia(0);
}
// el de demà surt a la tarda, i no a tot arreu alhora (Andorra el publica molt abans): fins que no el té la meitat de les zones que mires, no s'ofereix
function demaSurt(ids) {
  const D = avView(avDia(1)), H = avView(avDia(0)); if (!Object.keys(D).length) return false; if (!ids) ids = Object.keys(H);
  let a = 0, b = 0; for (const id of ids) { if (H[id] || D[id]) a++; if (D[id]) b++; } return b > 0 && b >= a / 2;
}
const avVista = () => { const B = map.getBounds(); return (AV.rings || []).filter(({r}) => r.c ? B.intersects(L.latLngBounds([[r.c[0] - .12, r.c[1] - .16], [r.c[0] + .12, r.c[1] + .16]])) : true).map(x => x.r.id); };
async function avApply() {
  const days = Object.keys(AV.src).sort(), d = avAuto(), k = [d, AV.t, days.length].join('|'); if (k === AV.fet) return;
  AV.fet = k;
  AV.date = d; AV.data = avView(d); AV.last = {};
  for (const x of days) if (x < d) for (const [id, b] of Object.entries(avView(x))) if (!AV.data[id]) AV.last[id] = {d: x, b};
  AV.ver++;
  await ask2('avdata', {d: {regs: AV.env ? 1 : AV.rings.map(x => ({id: x.r.id, rings: x.rings})), data: AV.data}}); AV.env = true;
  if (map.hasLayer(ovLayers.risk)) ovLayers.risk.redraw();
  avChip();
}
const avMissing = () => new Date().getHours() >= 16 && avsCal().some(s => !(AV.src[avDia(1)] || {})[s] && (AV.src[avDia(0)] || {})[s]);
async function loadAllaus(force) {
  if (AV.loading) return AV.loading;
  AV.loading = (async () => {
    if (!AV.regions) {
      const R = await fetch('data/allaus-regions.json').then(r => r.json());
      AV.rings = R.map(r => ({r, rings: r.rings.map(s => RIC.decode2(s))})); AV.regions = R;
    }
    if (!AV.t && !Object.keys(AV.src).length) { const c = await DB.get('allaus2').catch(() => null); if (c && c.src) { AV.src = c.src; AV.t = AV.prova = c.t; AV.bad = new Set(c.bad || []); await avApply(); } }
    const hui = avDia(0), dema = avDia(1);
    // es torna a mirar cada hora, i cada 10 minuts a la tarda mentre falten butlletins de demà
    const vell = Date.now() - AV.prova > (AV.bad.size ? 60e3 : avMissing() ? 6e5 : 36e5) || (!AV.src[hui] && Date.now() - AV.prova > 60e3) || (volCH() && !(AV.src[hui] || {}).CH && Date.now() - (AV.provaCH || 0) > 60e3); if (volCH()) AV.provaCH = Date.now();
    if (navigator.onLine && (force || vell)) {
      AV.prova = Date.now();
      const bad = new Set(); let ok = 0;
      const get = (d, s) => avGet(d, s).then(m => { ok++; if (m) (AV.src[d] = AV.src[d] || {})[s] = m; return m; }, () => { bad.add(s); return null; });
      await Promise.all(avsCal().map(async s => {
        const [a] = await Promise.all([get(hui, s), get(dema, s)]);
        // si avui no n'hi ha, el d'ahir (caducat) serveix per saber com estava
        if (!a && !bad.has(s) && !(AV.src[hui] || {})[s]) await get(avDia(-1), s);
      }));
      AV.bad = bad;
      if (ok) {
        const keep = Object.keys(AV.src).sort().filter(d => d >= avDia(-7)).slice(-4);
        AV.src = Object.fromEntries(keep.map(d => [d, AV.src[d]])); AV.t = Date.now();
        await DB.set('allaus2', {t: AV.t, src: AV.src, bad: [...bad]}).catch(() => {});
      }
    }
    await avApply();
  })().finally(() => { AV.loading = null; });
  return AV.loading;
}
/* avui o demà */
function avTabs(id, ids) {
  if (!AV.date || (AV.date === avDia(0) && !demaSurt(id ? [id] : ids))) return '';
  const lv = d => { const b = id && avView(d)[id]; return id ? (b && b.max >= 0 ? ` · ${b.max || '0'}` : ' · –') : ''; };
  return `<div class="seg avseg" role="group" aria-label="Dia del butlletí">${[avDia(0), avDia(1)].map(d => `<button type="button" data-avday="${d}" class="${d === AV.date ? 'on' : ''}">${d === avDia(0) ? 'Avui' : 'Demà'}${lv(d)}</button>`).join('')}</div>`;
}
let bpaRe = null;
function avRefresca() {
  if (OV.allaus) showAllaus(true);
  invalidate('perfer');
  const pl = st.plan && planById(st.plan); if (pl && $('#terrBox')) fillTerrain(pl);
  if (!$('#bpaMenu').hidden && bpaRe) bpaRe();
}
document.addEventListener('click', async e => {
  const b = e.target.closest && e.target.closest('[data-avday]'); if (!b) return;
  e.preventDefault(); e.stopPropagation();
  AV.pick = b.dataset.avday; await avApply(); avRefresca();
}, true);
/* ---------- on i quan té sentit el butlletí d'allaus ----------
   BPAZ: on hi ha zones amb butlletí, en quadres d'un quart de grau [fila, primera columna, última].
   Fora d'aquí (els Andes, l'Himàlaia…) i a l'estiu, el botó BPA, les seves capes i els filtres de perill no surten. */
const BPAZ = [[166,36,37],[167,36,37],[168,5,8],[168,35,37],[169,0,10],[169,35,36],[170,-4,10],[170,35,36],[171,-6,8],[172,-6,2],[175,25,30],[176,25,32],[177,25,32],[178,20,29],[178,36,37],[179,20,29],[179,36,37],[180,20,31],[181,20,34],[181,54,61],[182,22,34],[182,37,47],[182,54,62],[183,23,51],[183,54,62],[184,23,64],[185,23,64],[186,23,64],[187,23,61],[188,23,64],[189,27,65],[190,27,65],[191,33,38],[191,44,65],[192,57,64]];
const bpaAqui = (B = map.getBounds()) => { const s = B.getSouth() * 4, n = B.getNorth() * 4, w = B.getWest() * 4, e = B.getEast() * 4; return BPAZ.some(([j, a, b]) => j <= n && j + 1 >= s && a <= e && b + 1 >= w); };
// a l'hivern, sempre; a l'estiu, només si aquell dia hi ha algun butlletí de debò
const bpaHiHa = () => esHivern() || !!AV.data && Object.values(AV.data).some(b => b.max > 0);
var bpaV = null;
function ambBpa() { return bpaV !== false; }
function bpaEstat() {
  const v = bpaAqui() && bpaHiHa(); if (v === bpaV) return; const abans = bpaV; bpaV = v; document.body.classList.toggle('nobpa', !v);
  if (abans === null && v) return; if (!v) $('#bpaMenu').hidden = true; applyOV(); if (!$('#layers').hidden) renderLayers(); if (curPanel() === 'sugg') renderSugg();
}
// els que publiquen butlletins fora d'Europa
const BPAM = [[[24, -170], [50, -66], 'Avalanche.org', 'https://avalanche.org/'], [[48, -141], [70, -57], 'Avalanche Canada', 'https://avalanche.ca/'], [[-48, 166], [-34, 179], 'NZ Avalanche Advisory', 'https://www.avalanche.net.nz/'], [[30, 129], [46, 146], 'Japan Avalanche Network', 'https://nadare.jp/']];
function bpaNo() {
  if (bpaAqui()) return 'Fora de temporada no surten butlletins d\'allaus.';
  const c = map.getCenter(), L_ = BPAM.filter(([a, b]) => c.lat > a[0] && c.lat < b[0] && c.lng > a[1] && c.lng < b[1]);
  return `Aquí l'app no té butlletí d'allaus.${L_.length ? ` ${L_.map(x => enll(x[3], x[2])).join(' ')}` : ''}`;
}
/* Fora de les zones dels reptes no hi ha cap cim triat: s'ensenyen els que hi ha al mapa, els més alts primer */
function foraEu(la, lo) { return !(la > 34 && la < 72 && lo > -12 && lo < 45); }
function llocNou() { const c = map.getCenter(); if (inBase(c.lat, c.lng)) return false; if (foraEu(c.lat, c.lng)) return true; for (const p of st.cand) if (p.lists.length && p.k !== 'c' && Math.abs(p.lat - c.lat) < .5 && Math.abs(p.lon - c.lng) < .7) return false; return true; }
let visQ = 0, visL = [], visM = [];
function miraVista() {
  const z = map.getZoom(), nou = z >= 10 && llocNou(), q = ++visQ; if (nou !== !!st.nou) { st.nou = nou; marks.redraw(); }
  if (!(nou || st.showAll && z >= 12)) { visL = []; visM = []; if (st.view.length) { st.view = []; marks.redraw(); } return; }
  const b = map.getBounds(), ajunta = () => { if (q !== visQ) return; const O = new Map(); for (const r of visM.concat(visL)) O.set(String(r[0]), r); st.view = [...O.values()].map(addPt); marks.redraw(); };
  ask('view', {bounds: [b.getSouth(), b.getWest(), b.getNorth(), b.getEast()], z}).then(rows => { visL = rows; ajunta(); }).catch(() => {});
  if (!nou) { visM = []; return; }
  const tz = Math.max(9, Math.min(13, Math.floor(z) - 1)), N = 2 ** tz, x0 = Math.floor(mx(b.getWest()) * N), x1 = Math.floor(mx(b.getEast()) * N), y0 = Math.floor(my(b.getNorth()) * N), y1 = Math.floor(my(b.getSouth()) * N), K = [];
  for (let x = x0; x <= x1; x++) for (let y = y0; y <= y1; y++) if (y >= 0 && y < N) K.push([tz, ((x % N) + N) % N, y]);
  if (K.length <= 24) suauTiles().then(tpl => ask2('cimsmon', {K, tpl})).then(d => { if (q !== visQ || !d.L.length) return; const T = d.L.map(r => { const i = r[0].slice(2); return st.pts.has(i) ? [i, ...r.slice(1)] : r; }); visM = T; ajunta(); for (const r of T) { const p = st.pts.get(String(r[0])); if (p && !p.lists.length) p._tros = r; } }).catch(() => {});
}
/* un mapa d'un país (ICGC, IGN, swisstopo…) queda en blanc quan te'n vas lluny: s'ofereix el d'OpenStreetMap, que és de tot el món */
let lluV = '';
function mapaCurt() {
  const c = COB[st.base], b = map.getBounds(); if (!c || b.intersects(L.latLngBounds(c))) { lluV = ''; return; } if (lluV === st.base) return; lluV = st.base;
  toast('Aquest mapa no arriba fins aquí.', 9000); const t = $('#toast'), q = document.createElement('button'); q.type = 'button'; q.textContent = 'Canvia\'l'; q.onclick = () => { t.hidden = true; tic(); setBase('camins'); }; t.append(q);
}
map.on('moveend', () => { bpaEstat(); mapaCurt(); });
setTimeout(onSoc, 1500);
setTimeout(() => { bpaEstat(); if (!esHivern() && navigator.onLine && bpaAqui() && ls.get('avEstiu', '') !== avDia(0)) { ls.set('avEstiu', avDia(0)); loadAllaus().then(bpaEstat).catch(() => {}); } }, 6000);
/* un lloc de qualsevol part del món, pel nom. Només quan es demana amb el botó */
async function cercaMon(q) {
  const el = $('#qMon'); if (!el) return; el.innerHTML = '<p class="hint">Buscant…</p>'; let R = null;
  try { R = await viuGet(`https://nominatim.openstreetmap.org/search?format=jsonv2&limit=8&accept-language=ca,es,en&q=${encodeURIComponent(q)}`); } catch (e) {}
  if (!$('#qMon')) return; if (R) R = R.filter((x, i) => !R.slice(0, i).some(y => y.name === x.name && hav(+x.lat, +x.lon, +y.lat, +y.lon) < 5e4)); const Z = {country: 6, state: 7, region: 7, province: 8, city: 11, town: 12};
  $('#qMon').innerHTML = !R ? '<p class="hint">No s\'ha pogut buscar. Mira si tens connexió.</p>' : !R.length ? '<p class="hint">Cap lloc amb aquest nom.</p>' : `<h4 class="qh">Al món</h4><ul class="list">${R.map(x => { const P = String(x.display_name || '').split(', '); return `<li data-lloc="${+x.lat},${+x.lon},${Z[x.addresstype] || 13}"><span class="ico" style="color:var(--mute)">${UI.mapa}</span><div><div class="nm">${esc(x.name || P[0])}</div><div class="mt">${esc([P[1], P.length > 2 && P[P.length - 1]].filter(Boolean).join(' · '))}</div></div></li>`; }).join('')}</ul>`;
}
/* un cim escrit al mapa que l'app encara no té: en tocar-lo s'obre igual. El número del tros porta el d'OpenStreetMap (i a l'última xifra, si és un punt, una via o una relació) */
function cimDelMapa(ll) {
  const l = baseLayers.find(l => l._gl && !l._pk && l._gl.getLayer('pkp')); if (!l) return null;
  const g = l._gl, q = g.project([ll.lng, ll.lat]), R = 20; let F = []; try { F = g.queryRenderedFeatures([[q.x - R, q.y - R], [q.x + R, q.y + R]], {layers: ['pkp', 'pkc']}); } catch (e) { return null; }
  let b = null, bd = 1e9; for (const f of F) { const P = f.properties, t = ' nwr'[f.id % 10], c = f.geometry.coordinates, o = g.project(c), d = Math.hypot(o.x - q.x, o.y - q.y), n = VT.nom(P); if (!t || t === ' ' || !n || !/^(peak|volcano|saddle)$/.test(P.class) || d >= bd) continue; bd = d; const i = Math.floor(f.id / 10); b = [st.pts.has(String(i)) ? String(i) : 'o' + t + i, n, P.class === 'saddle' ? 'c' : 'p', P.ele || null, c[1], c[0], '']; }
  if (!b) return null; if (!st.pts.has(b[0])) ask('xdesa', {fila: b}).catch(() => {}); return addPt(b);
}
// la llegenda dels colors, a sobre del mapa mentre la capa és encesa
/* ---------- el voltant, a punt ----------
   Uns 3 km al voltant del que es veu ja estan carregats, perquè en moure't no calgui esperar. Primer sempre va el que tens a la vista. */
const KM_VOLT = 3000, VPX = GRAN ? {img: 1700, pend: 900, vec: 3400} : {img: 600, pend: 512, vec: 1200}, VOLUNT = /opentopomap|freemap|wanderreitkarte|cyclosm|openmaps\.fr|topotresc|openstreetmap/;
const voltPx = (max, z = map.getZoom()) => Math.min(max, KM_VOLT / (40075016 * Math.cos(map.getCenter().lat * Math.PI / 180) / 256 / 2 ** z));
const ambVolt = (b, max, z) => { const p = Math.round(voltPx(max, z)); return L.bounds(b.min.subtract([p, p]), b.max.add([p, p])); };
{ const f = L.GridLayer.prototype._getTiledPixelBounds; L.TileLayer.include({_getTiledPixelBounds(c) { const b = f.call(this, c); return this._ane ? ambVolt(b, this._ane, this._tileZoom) : navigator.onLine ? b : ambVolt(b, 256, this._tileZoom); }}); }
// quan el que es veu ja hi és i tot està quiet, es posa també el voltant: en línia, el que la precàrrega ja ha baixat; sense connexió, el que hi ha al mòbil
function anella() { if (document.hidden || map._animatingZoom) return; for (const l of baseLayers) { if (!l._url || !l._map) continue; l._ane = navigator.onLine ? Math.min(VPX.img, (l._pad || 0) * 256) : VPX.img; if (l._ane) try { l._update(); } catch (e) {} l._ane = 0; } }
// els mapes vectorials: quan està tot dibuixat i quiet, es demanen els trossos del voltant, que es queden a la memòria
const VOLT = {t: 0};
function voltant(l) {
  const g = l._gl; if (!g || !l._map || document.hidden || !g.style || !g.style.tileManagers) return;
  const p = Math.round(voltPx(VPX.vec)), T = g.transform.clone(), M = Object.entries(g.style.tileManagers).filter(([k]) => k !== 'c' || !(SQ.q.length || SQ.n)); T.resize(T.width + 2 * p, T.height + 2 * p);
  if (navigator.onLine && !l._pk && (slowNet() || VT.lent())) return;
  l._volt = true; for (const [, m] of M) { if (m._outOfViewCache) m._maxTileCacheSize = GRAN ? 260 : 140; m.__u = m.__u || m.update; m.update = function (tr, te) { return this.__u.call(this, l._volt ? T : tr, te); }; }
  try { g._sourcesDirty = true; g.triggerRepaint(); } catch (e) {}
}
const noVoltant = () => { clearTimeout(VOLT.t); for (const l of [...baseLayers, ovLayers.camins]) if (l && l._volt) { l._volt = false; try { l._gl && (l._gl._sourcesDirty = true); } catch (e) {} } };
map.on('movestart zoomstart', noVoltant);
VT.primer = () => primerV.p || (primerV.p = (async () => { await espera(60); for (const t = Date.now(); Date.now() - t < 7000; await espera(120)) { const L = baseLayers.filter(l => l && l._gl && l._map); if (!L.length || L.every(l => { try { return ['o', 't'].every(k => !l._gl.getSource(k) || l._gl.isSourceLoaded(k)); } catch (e) { return true; } })) break; } })().finally(() => { primerV.p = null; }));
const primerV = {p: null}, demanaVolt = () => { clearTimeout(VOLT.t); VOLT.t = setTimeout(() => { if (SQ.n || SQ.q.length || FT.n) { VOLT.t = setTimeout(demanaVolt, 1500); return; } for (const l of [...baseLayers, ovLayers.camins]) if (l && l._gl && l._map) { if (l._gl.loaded()) voltant(l); else l._gl.once('idle', () => { if (!map._panTransition?._inProgress) voltant(l); }); } }, 500); };
map.on('moveend', demanaVolt);

/* ---------- connexió fluixa ----------
   Amb una ratlla de cobertura el mòbil diu que hi ha xarxa, però els mapes no arriben i quedaven forats negres. Si al cap d'uns segons falta mig mapa
   i d'aquí en tens un al mòbil, es posa aquest. Cada tant es prova si la xarxa ha tornat. */
const FLX = {t: 0, r: 0, on: false};
const falten = () => { let n = 0, f = 0; const B = map.getPixelBounds(); for (const l of baseLayers) { if (!l._url || !l._tiles) continue; const z = l._tileZoom, s = 256 * map.getZoomScale(map.getZoom(), z); for (const t of Object.values(l._tiles)) { const c = t.coords; if (c.z !== z || (c.x + 1) * s < B.min.x || c.x * s > B.max.x || (c.y + 1) * s < B.min.y || c.y * s > B.max.y) continue; n++; if (!t.loaded || t.el.dataset?.pare || !t.el.naturalWidth) f++; } } return n ? f / n : 0; };
function miraFluixa() {
  clearTimeout(FLX.t); if (!navigator.onLine || FLX.on || st.baseMa || document.hidden) return;
  FLX.t = setTimeout(() => { if (!navigator.onLine || FLX.on || st.baseMa || falten() < .4) return; const b = offBase(); if (!b || b === st.base) return;
    FLX.on = true; const a = baseAbans || st.base; setBase(b, true); baseAbans = a; applyOV(); toast('Connexió fluixa: mapa desat al mòbil', 3500); clearInterval(FLX.r); FLX.r = setInterval(provaXarxa, 40000); }, 6000);
}
async function provaXarxa() {
  if (!FLX.on) return clearInterval(FLX.r); if (!navigator.onLine || document.hidden) return;
  const l = baseAbans && BASES[baseAbans] ? BASES[baseAbans].layers().find(x => x._url) : null; if (!l) return; const z = 14, n = 2 ** z, c = map.getCenter(); l._map = map; let ok = false;
  try { const t = performance.now(); await new Promise((f, x) => { const i = new Image(), k = setTimeout(x, 2500); i.onload = () => { clearTimeout(k); f(); }; i.onerror = () => { clearTimeout(k); x(); }; const u = tileUrl(l, Math.floor(mx(c.lng) * n), Math.floor(my(c.lat) * n), z); i.src = u + (u.includes('?') ? '&' : '?') + 'x=' + Date.now(); }); ok = performance.now() - t < 2500; } catch (e) {}
  if (ok && FLX.on) { fiFluixa(); if (baseAbans) { setBase(baseAbans); applyOV(); } }
}
const fiFluixa = () => { FLX.on = false; clearInterval(FLX.r); };
map.on('moveend', miraFluixa); addEventListener('offline', fiFluixa);

/* ---------- quins mapes tens al mòbil ---------- */
const alMobil = () => { const c = map.getCenter(), n = 2 ** 13, k = '|13/' + Math.floor(mx(c.lng) * n) + '/' + Math.floor(my(c.lat) * n), S = {aqui: new Set(), lluny: new Set()}; for (const b of ['camins', 'suau']) if (PK.te(c.lat, c.lng)) S.aqui.add(b); else if (PK.L.length) S.lluny.add(b); for (const r of Object.values(OFF.idx)) if (r.keys.length) { const b = regSrc(r); if (OFF.set.has(b + k)) S.aqui.add(b); else S.lluny.add(b); } return S; };
const senseXarxa = () => !navigator.onLine || FLX.on;
function posaMapa(k) { setBase(k); st.baseMa = senseXarxa(); if (FLX.on) fiFluixa(); applyOV(); renderLayers(); }

/* ---------- els mapes vectorials també es refan ----------
   MapLibre no torna a demanar mai un tros que ha fallat: quedava el forat fins que canviaves de zoom. Es repassa cada pocs segons, i de seguida si torna la xarxa. */
const RFG = {n: 0, t: 0, cn: new Set()};
function refaGL() {
  clearTimeout(RFG.t); let mal = 0;
  if (!document.hidden) for (const l of [...baseLayers, ovLayers.camins]) { const g = l && l._map && l._gl; if (!g || !g.style || !g.style.tileManagers) continue;
    for (const [k, m] of Object.entries(g.style.tileManagers)) for (const t of m._inViewTiles?.getAllTiles?.() || []) { const c = t.tileID.canonical, q = c.z + '/' + c.x + '/' + c.y, e = t.state === 'errored', v = k === 'c' && RFG.cn.has(q); if (!e && !v) continue; mal++; if (navigator.onLine || l._pk) { RFG.cn.delete(q); try { m._reloadTile(t.tileID.key, 'reloading'); } catch (x) {} } } }
  RFG.n = mal ? RFG.n + 1 : 0; RFG.t = setTimeout(refaGL, document.hidden ? 15000 : Math.min(40000, 5000 * 2 ** Math.min(3, RFG.n)));
}
setTimeout(refaGL, 6000); addEventListener('online', () => setTimeout(() => { RFG.n = 0; refaGL(); }, 1200)); document.addEventListener('visibilitychange', () => { if (!document.hidden) { RFG.n = 0; clearTimeout(RFG.t); RFG.t = setTimeout(refaGL, 800); } });

// de quin dia és la neu que es veu: el que surt més als trossos que hi ha a la pantalla
const nvD = new Map();
function nvDies(c, H) { nvD.set(c.x + ':' + c.y + ':' + c.z, H); if (nvD.size > 300) nvD.delete(nvD.keys().next().value); clearTimeout(nvDies.t); nvDies.t = setTimeout(mapLleg, 60); }
const nvQuan = () => { const T = ovLayers.neu._tiles || {}, S = {}; for (const k in T) for (const [d, n] of Object.entries(nvD.get(k) || {})) S[d] = (S[d] || 0) + n; const D = Object.entries(S).sort((a, b) => b[1] - a[1])[0]; return D ? 'Neu, ' + nvFa(D[0]) + (gelDies(D[0], today()) > 9 ? '. Mira el gruix' : '') : Object.keys(T).some(k => nvD.has(k)) ? 'Neu: massa núvols' : navigator.onLine ? 'Mirant el satèl·lit…' : 'Neu: sense connexió'; };
// i de quin dia és la foto: el dia que més surt i, si n'hi ha un altre que també ocupa força, tots dos
const ftD = new Map();
function ftDies(c, H) { ftD.set(c.x + ':' + c.y + ':' + c.z, H); if (ftD.size > 300) ftD.delete(ftD.keys().next().value); clearTimeout(nvDies.t); nvDies.t = setTimeout(mapLleg, 60); }
const ftCapa = () => baseLayers.find(l => l.options.kind === 'foto');
const ftQuan = () => { const l = ftCapa(), T = l && l._tiles || {}, S = {}; let t = 0, q = 0; for (const k in T) if (T[k].current) { if (T[k].el._esp) q++; for (const [d, n] of Object.entries(ftD.get(k) || {})) { S[d] = (S[d] || 0) + n; t += n; } } if (!t || q && navigator.onLine) return navigator.onLine ? 'Buscant la foto més recent…' : 'Sense connexió'; const D = Object.entries(S).sort((a, b) => b[1] - a[1]).filter((x, i) => !i || x[1] > t * .15).slice(0, 2).map(x => x[0]).sort((a, b) => a.replace('n', '') < b.replace('n', '') ? 1 : -1), d = q => gelDia(q.replace('n', '')); return 'Foto del ' + D.map(d).join(' i del ') + (D.some(q => q[0] === 'n') ? ', amb núvols' : ''); };
map.on('moveend zoomend', () => { if (OV.neu || st.base === 'sat') mapLleg(); });
const LLEG = {gruix: ['Gruix estimat, cm', [['1', '#ecd696'], ['10', '#b0e0f0'], ['25', '#68b2e8'], ['50', '#3076d6', 1], ['100', '#4a3ab0', 1], ['200', '#781e82', 1]]], neu: ['', [['Neu', '#1e6fe0', 1], ['Sense neu', '#d99a5b'], ['Núvols', '#8b95a0'], ['Bosc: no es veu', 'transparent', 1]]], slope: ['Pendent', [['27°', '#f5e14a'], ['30°', '#ffa01e'], ['35°', '#ff3b30', 1], ['40°', '#c03ad9', 1], ['45°', '#4a4ae8', 1], ['50°', '#1f1f8f', 1]]],
  risk: ['Respecte del límit', [['−10°', '#fadc3c'], ['−5°', '#ff8c00'], ['límit', '#e11e2d', 1], ['+5°', '#6e0a5f', 1]]],
  pop: ['Traça del camí', [['Senyalitzat', '#ff8c1a'], ['Clara', '#ffd84d'], ['A trossos', '#7fb8d6'], ['Es perd', '#c07bff']]],
  aspect: ['Cap on mira', [['N', '#4c6ef5', 1], ['NE', '#15aabf'], ['E', '#40c057'], ['SE', '#fab005'], ['S', '#fd7e14'], ['SO', '#fa5252'], ['O', '#be4bdb', 1], ['NO', '#7950f2', 1]]]};
function posaBaix() {
  if (sheet.classList.contains('drag')) return;
  const H = innerHeight; let b = visibleSheet();
  if (!ape()) for (const q of ['#planner', '#fitxa', '#prof']) { const e = $(q); if (!e || e.hidden || !e.offsetHeight) continue; b = Math.max(b, H - e.getBoundingClientRect().top); }
  // la barra pot créixer més tard (el marge de baix d'Android) o canviar de lloc en girar el mòbil: es mira on és de debò
  if (!ape() && !ample() && barra.offsetHeight) b = Math.max(b, H - barra.getBoundingClientRect().top);
  const v = Math.round(b) + 'px'; if (v !== posaBaix.v) { posaBaix.v = v; for (const q of ['#bCred', '#mLleg', '#fCen2', '#fPil', '#fCard']) { const e = $(q); if (e) e.style.setProperty('--baix', v); } }
  document.body.classList.toggle('pocmapa', H - b < 230);
}
{ let t = 0; const f = () => { cancelAnimationFrame(t); t = requestAnimationFrame(posaBaix); clearTimeout(f.t); f.t = setTimeout(posaBaix, 330); }, ro = new ResizeObserver(f), mo = new MutationObserver(f);
  for (const q of ['#planner', '#fitxa', '#prof', '#sheet']) { ro.observe($(q)); mo.observe($(q), {attributes: true, attributeFilter: ['hidden', 'style', 'class']}); } addEventListener('resize', f);
  let bh = 0; new ResizeObserver(() => { const h = barra.offsetHeight; if (!h || h === bh) return; const abans = bh; bh = h; if (abans && !ample() && !sheet.classList.contains('drag')) setSheet(sheetState, true); f(); }).observe(barra, {box: 'border-box'}); }
function mapLleg() {
  let el = $('#mLleg'); const K = [['risk', 'slope', 'aspect', 'neu', 'gruix'].find(q => OV[q] && (q !== 'risk' || ambBpa())), OV.pop && !OV.trails && 'pop'].filter(Boolean), T = (OV.risk || OV.allaus) && ambBpa() && AV.date ? avTabs(null, avVista()) : '';
  if (!el) { el = document.createElement('div'); el.id = 'mLleg'; el.style.setProperty('--mapb', mapb || '0px'); if (posaBaix.v) el.style.setProperty('--baix', posaBaix.v); document.body.append(el); }
  const ft = st.base === 'sat' && ftCapa(); el.hidden = !K.length && !T && !ft; if (el.hidden) return; el.classList.toggle('nomes', !K.length);
  const enc = OV.allaus && AV.date === avDia(1) && avVista().filter(avVell);
  el.innerHTML = (enc && enc.length ? `<small class="enc">${enc.every(id => /^ES-CT/.test(id)) ? 'Catalunya' : 'Amb ratlles'}: encara el d'avui</small>` : '') + (ft ? `<small class="fot">${map.getZoom() < FP.min() ? 'Fes zoom per veure la foto recent' : ftQuan()}</small>` : '') + T + (!K.length ? '' : map.getZoom() < (OV.gruix ? 7 : OV.neu ? 9 : 11) ? '<small class="ap">Fes zoom per veure els colors</small>' : K.map(k => `<small>${k === 'neu' ? nvQuan() : LLEG[k][0] + (k === 'gruix' && !navigator.onLine && cdQuan() && cdQuan().g ? `, baixat ${avNomT(cdQuan().g)}` : '')}</small><div class="l_${k}">${LLEG[k][1].map(([t, c, b]) => `<span style="background:${c};color:${b ? '#fff' : '#14191e'}">${t}</span>`).join('')}</div>`).join(''));
  if (CG.t0) cgMira();
}
/* ---------- què falta per carregar ----------
   Compta els trossos que es veuen de la capa encesa. Només surt si triga més de mig segon */
const CG = {t: 0, t0: 0, b: 0, mal: 0};
function cgQuant() {
  const l = st.base === 'sat' && ftCapa() && map.getZoom() >= FP.min() && map.getZoom() >= 10 ? ftCapa() : null, o = ['risk', 'slope', 'aspect', 'neu', 'gruix'].map(k => OV[k] && ovLayers[k]).find(x => x && x._map && map.getZoom() >= x.options.minZoom), B = map.getPixelBounds(); let n = 0, f = 0;
  for (const c of [l, o]) if (c && c._tiles) for (const q of Object.values(c._tiles)) { if (!q.current) continue; const m = c.getTileSize().x * map.getZoomScale(map.getZoom(), q.coords.z), x = q.coords.x * m, y = q.coords.y * m; if (x + m <= B.min.x || x >= B.max.x || y + m <= B.min.y || y >= B.max.y) continue; n++; if (q.loaded && !q.el._esp) f++; }
  return {n, f};
}
function cgMira() {
  clearTimeout(CG.t); const {n, f} = cgQuant(), el = $('#cgB'), ara = Date.now(); if (!n || f >= n || document.hidden) { if (el) { el.classList.add('fet'); setTimeout(() => { const e = $('#cgB'); if (e && e.classList.contains('fet')) e.remove(); }, 250); } CG.t0 = 0; CG.b = 0; return; }
  if (!CG.t0) CG.t0 = ara; const s = (ara - CG.t0) / 1000; CG.t = setTimeout(cgMira, s < .5 ? 520 : 350); if (s < .5) return; const ll = $('#mLleg'); if (!ll || ll.hidden) return;
  const off = !navigator.onLine, t = off ? 'Sense connexió' : CG.mal && ara - CG.mal < 20000 ? 'No arriba: torno a provar…' : `${s > 9 && CG.b / s < 2e5 ? 'Connexió lenta' : 'Carregant'}: ${f} de ${n}${CG.b > 3e5 ? ' · ' + fmtMB(CG.b) : ''}`; let e = el; if (!e) { e = document.createElement('div'); e.id = 'cgB'; e.innerHTML = '<i></i><span></span>'; } e.classList.remove('fet'); if (e.parentNode !== ll || ll.firstChild !== e) ll.prepend(e);
  e.style.setProperty('--p', Math.max(4, Math.round(f / n * 100)) + '%'); const sp = e.lastChild; if (sp.textContent !== t) sp.textContent = t;
}
const cgToc = () => { if (!CG.t0) { clearTimeout(CG.t); CG.t = setTimeout(cgMira, 80); } };
map.on('moveend zoomend', cgToc);
map.on('zoomend', () => { if (OV.slope || OV.risk || OV.aspect || OV.pop || OV.neu || OV.gruix) mapLleg(); });
const avChip = () => mapLleg();
map.on('moveend', () => { if ((OV.allaus || OV.risk) && AV.date) mapLleg(); });
map.on('moveend', () => { if ((OV.allaus || OV.risk) && AV.t && !AV.ch && navigator.onLine && volCH()) { AV.prova = 0; loadAllaus().then(avRefresca).catch(() => {}); } });
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible' && AV.date && (OV.risk || OV.allaus || AV.date < avDia(0))) loadAllaus().then(avRefresca).catch(() => {}); });
async function showAllaus(fet) {
  if (!fet) try { await loadAllaus(); } catch (e) { toast('No s\'han pogut carregar els butlletins d\'allaus', 4000); return; }
  if (!OV.allaus || !ambBpa()) return;
  /* un sol dibuix, que només es refà si canvien les dades (quan se n'apilaven, el mòbil es quedava sense memòria gràfica i parpellejava) */
  const clau = [AV.date, AV.ver, AV.t].join('|');
  if (!zonesBpa._map) zonesBpa.addTo(map); else if (zonesBpa._clau !== clau) zonesBpa.redraw(); else return;
  zonesBpa._clau = clau; avNoms();
  if (!fet && AV.date && !Object.keys(AV.data).length) toast(`No tens cap butlletí d'allaus vàlid per ${avNom(AV.date)}. Connecta't per baixar-lo.`, 5000);
}
function inRing(la, lo, ring) {
  let c = false;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const [yi, xi] = ring[i], [yj, xj] = ring[j];
    if ((yi > la) !== (yj > la) && lo < (xj - xi) * (la - yi) / (yj - yi) + xi) c = !c;
  }
  return c;
}
// primer el requadre de cada zona, que descarta gairebé totes sense mirar-ne el contorn; i la zona de l'últim punt, que sol ser la mateixa
let regU = null; const capsaR = x => x._bb || (x._bb = x.rings.reduce((b, rg) => { for (const [a, o] of rg) { if (a < b[0]) b[0] = a; if (o < b[1]) b[1] = o; if (a > b[2]) b[2] = a; if (o > b[3]) b[3] = o; } return b; }, [1e9, 1e9, -1e9, -1e9]));
const dinsR = (x, la, lo) => { const b = capsaR(x); return la >= b[0] && la <= b[2] && lo >= b[1] && lo <= b[3] && x.rings.some(rg => inRing(la, lo, rg)); };
const regionAt = (la, lo) => { if (!AV.rings) return undefined; if (regU && AV.rings.includes(regU) && dinsR(regU, la, lo)) return regU; return regU = AV.rings.find(x => dinsR(x, la, lo)); };
// per què no hi ha butlletí i quin era l'últim
function avSense(r) {
  const l = AV.last[r.id], d = AV.date || avDia(0);
  const per = !navigator.onLine ? 'Sense connexió: no s\'ha pogut baixar.' : AV.bad.has(r.src) ? 'No s\'ha pogut baixar. Torna-ho a provar d\'aquí a un minut.' : d > avDia(0) ? 'Encara no ha sortit. Sol ser cap a les 17 h.' : 'No n\'hi ha cap per a aquest dia.';
  return `<p class="st"><b>Sense butlletí vàlid per ${avNom(d)}.</b> ${per}</p>${l ? `<p class="st">L'últim que tens és del ${fmtDate(l.d)}: nivell ${Math.max(0, l.b.max)} (<b>caducat</b>).</p>` : ''}<p class="st">Que no n'hi hagi no vol dir que no hi hagi perill.</p>`;
}
const obreAv = (r, ll) => obreBpa(r, ll);
function openAllausAt(ll) {
  const x = regionAt(ll.lat, ll.lng); if (!x) return false;
  obreAv(x.r, ll);
  return true;
}

/* ---------- planificador de rutes (tipus gpx.studio) ---------- */
const PROFS = {peu: {nom: 'A peu', br: 'hiking-mountain', mode: 'peu'}, esqui: {nom: 'Esquí', br: null, mode: 'esqui'}, bici: {nom: 'Bici', br: 'fastbike', mode: 'bici'}, btt: {nom: 'BTT', br: 'mtb', mode: 'bici'}, recta: {nom: 'Recta', br: null, mode: null}};
const SACN = {hiking: 1, mountain_hiking: 2, demanding_mountain_hiking: 3, alpine_hiking: 4, demanding_alpine_hiking: 5, difficult_alpine_hiking: 6};
const plMena = () => { const m = PROFS[PL.sport || PL.prof].mode || 'peu'; return PL.sub && MENA[PL.sub].m === m ? PL.sub : m; }, menaP = b => b.dataset.p === PL.prof && (b.dataset.sub || '') === (PL.sub && MENA[PL.sub].m === PL.prof ? PL.sub : ''), plMira = () => $$('#dProf button').forEach(b => b.classList.toggle('on', menaP(b)));
const PL = {on: false, sub: ls.get('drawSub', ''), pts: [], segs: [], prof: ls.get('drawProf', 'peu'), sport: null, undo: [], layer: L.layerGroup(), mk: L.layerGroup(), editId: null, busy: 0};
async function straightSeg(a, b) {
  const L0 = RIC.hav(a, b), n = Math.max(2, Math.ceil(L0 / 25) + 1), pts = [];
  for (let i = 0; i < n; i++) { const f = i / (n - 1); pts.push([a[0] + f * (b[0] - a[0]), a[1] + f * (b[1] - a[1])]); }
  let el = null; try { el = await Promise.race([ask2('ele', {pts}), new Promise(k => setTimeout(k, 5000, null))]); } catch (e) {}
  return {c: pts.map((p, i) => [p[0], p[1], el && isFinite(el[i]) ? Math.round(el[i]) : null]), diff: [], prof: 'recta'};
}
async function routeSeg(a, b, prof, xarxa) {
  const P = PROFS[prof];
  if (!P.br) return {...await straightSeg(a, b), prof};
  let buit = false;
  // amb el mapa baixat, el camí es busca al mòbil: és immediat i no cal cobertura. Si no hi surt, es demana al servei
  if (!xarxa) try { const l = await ask2('cami', {a: [a[0], a[1]], b: [b[0], b[1]], prof: prof === 'esquic' ? 'peu' : prof}); if (l && l.c.length > 1) {
    const s = {c: l.c, diff: l.diff, prof, local: true, salt: l.salt}, D = PL.dit, k = D ? [a, b].findIndex(p => Math.abs(p[0] - D.lat) + Math.abs(p[1] - D.lng) < 1e-9) : -1, err = q => D && k >= 0 ? RIC.hav(q.c[k ? q.c.length - 1 : 0], [D.lat, D.lng]) : 0; s.fro = k >= 0 && !!(l.fro && l.fro[k]);
    // el camí més proper queda lluny: potser és nou i al mapa baixat encara no hi és. Es mira al servei, sense fer esperar gaire
    if (D && navigator.onLine && err(s) > marDit(D.lat)) { const q = await Promise.race([routeSeg(a, b, prof, true), new Promise(f => setTimeout(f, 2500, null))]); if (q && q.c.length > 1 && err(q) < err(s) - 25) return q; }
    return s; } if (l && l.no) buit = true; } catch (e) {}
  const ac = new AbortController(), t1 = setTimeout(() => { if (!xarxa) toast('El servei de camins va lent, un moment…', 5000); }, 3000), t2 = setTimeout(() => ac.abort(), xarxa ? 9000 : buit ? 3500 : 8000); let lent = false; ac.signal.addEventListener('abort', () => { lent = true; });
  try {
    const r = await fetch(`https://brouter.de/brouter?lonlats=${a[1].toFixed(6)},${a[0].toFixed(6)}|${b[1].toFixed(6)},${b[0].toFixed(6)}&profile=${P.br}&alternativeidx=0&format=geojson`, {signal: ac.signal});
    if (!r.ok) throw new Error((await r.text()).slice(0, 80));
    const f = (await r.json()).features[0], msg = f.properties.messages || [], diff = [];
    for (let i = 1; i < msg.length; i++) { const tg = msg[i][9] || '', m = /sac_scale=(\w+)/.exec(tg); diff.push([+msg[i][3] || 0, m ? SACN[m[1]] || 0 : /highway=(path|footway|steps)/.test(tg) ? 0 : 9]); }
    return {c: f.geometry.coordinates.map(c => [c[1], c[0], c[2] != null ? Math.round(c[2]) : null]), diff, prof};
  } catch (e) {
    if (xarxa) return null;
    const falla = buit ? 'Aquí no hi ha cap camí' : !navigator.onLine ? 'Sense connexió no puc buscar el camí' : lent || e instanceof TypeError ? 'El servei de camins no respon' : 'Aquí no hi ha cap camí'; if (!PL.fent) toast(falla, 3500);
    return {...await straightSeg(a, b), prof: prof === 'esquic' ? 'esqui' : 'recta', falla};
  } finally { clearTimeout(t1); clearTimeout(t2); }
}
const dIcon = cls => L.divIcon({className: 'dpt ' + cls, html: '<i></i>', iconSize: [36, 36], iconAnchor: [18, 18]});
function drawPlanner() {
  PL.layer.clearLayers(); PL.mk.clearLayers();
  const V = PL.prov, lines = [...PL.segs.filter((s, i) => s && !(V && (i >= V.a && i < V.b))).map(s => s.c)].map(c => c.map(p => [p[0], p[1]]));
  for (let i = 1; !V && i < PL.segs.length; i++) { const a = PL.segs[i - 1], b = PL.segs[i]; if (!a || !b || !a.c.length || !b.c.length) continue; const p = a.c[a.c.length - 1], q = b.c[0]; if (RIC.hav(p, q) > 2) lines.push([[p[0], p[1]], [q[0], q[1]]]); }   // on dos trams no es toquen, la ruta hi va recta
  const ll_ = PL.segs.filter((s, i) => esLliure(s) && s.c.length && !(V && (i >= V.a && i < V.b))).map(s => s.c.map(p => [p[0], p[1]]));   // els trams lliures, a punts
  if (lines.length) { L.polyline(lines, {color: '#0b0f13', weight: 8, opacity: .55, interactive: false}).addTo(PL.layer); L.polyline(lines, {color: '#ffd84d', weight: 4.5, interactive: false}).addTo(PL.layer); if (ll_.length) L.polyline(ll_, {color: '#0b0f13', weight: 2, opacity: .8, dashArray: '1 9', interactive: false}).addTo(PL.layer); }
  const pend = V ? [...V.pend] : []; for (let i = 0; i < PL.pts.length - 1; i++) if (!(V && i >= V.a && i < V.b)) if (!PL.segs[i] || !PL.segs[i].c.length) pend.push([PL.pts[i], PL.pts[i + 1]]);
  if (pend.length) L.polyline(pend, {color: '#ffd84d', weight: 3, opacity: .9, dashArray: '6 8', interactive: false}).addTo(PL.layer);
  if (PL.desti) L.marker([PL.desti.la, PL.desti.lo], {icon: dIcon('end'), interactive: false, keyboard: false}).addTo(PL.mk);
  plannerStats(); nanses(); esbAviat();
}
function planCoords() { const out = []; PL.segs.forEach((s, i) => { if (s) s.c.forEach((p, k) => { if (k || !i) out.push(p); }); }); if (!PL.segs.length && PL.pts.length) out.push([...PL.pts[0], null]); return out; }
const ICOD = k => k === 'recta' ? UI.recta : k === 'btt' ? ICON.bici : ICON[k];
function plannerStats() {
  const c = planCoords(), s = RIC.stats(c), km = s.dist / 1000, mode = PROFS[PL.sport || PL.prof].mode || 'peu';
  const dk = {}; for (const g of PL.segs) if (g) for (const [d, k] of g.diff) dk[k] = (dk[k] || 0) + d / 1000;
  const maxT = Math.max(0, ...Object.keys(dk).filter(k => k >= 1 && k <= 6 && dk[k] > .02).map(Number));
  const poc = PL.pts.length < 2;
  $('#planner').classList.toggle('poc', poc); $('#dTitle').hidden = !poc && !PL.editId;
  $('#planner').classList.toggle('desti', !!PL.desti); $('#dMeta').innerHTML = PL.desti ? destiHtml() : poc ? (PL.pts.length ? 'Toca el mapa per afegir el punt següent' : 'Toca el mapa on comences') : `<b>${fmtN(km, 1)} km</b><b>↑ ${fmtN(s.gain)} m</b><b class="rg">${tempsR(km, s.gain, plMena()).replace(/ – /, '–')}</b>${maxT ? `<i style="--c:${SACC[maxT][0]}">T${maxT}</i>` : ''}${PL.busy ? '<small>calculant…</small>' : `<span class="xev${$('#dMes').hidden ? '' : ' ob'}">${UI.avall}</span>`}`;
  { const h = escala(mode === 'bici'), e = $('#dLeg'); if (e._h !== h) e.innerHTML = e._h = h; }
  $('#dDiff').innerHTML = Object.keys(dk).length && mode !== 'bici' ? Object.entries(dk).filter(([, v]) => v >= .05).sort((a, b) => a[0] - b[0]).map(([k, v]) => `<span><i style="background:${(SACC[k] || SACC[0])[0]}"></i>${k >= 1 && k <= 6 ? 'T' + k : +k === 9 ? 'Pista/carretera' : 'Camí'} ${fmtN(v, 1)} km</span>`).join('') : '';
  { const k = PL.sub && MENA[PL.sub].m === PL.prof ? PL.sub : PL.prof; $('#dSport').innerHTML = `${ICOD(k)}<span>${k === 'btt' ? PROFS.btt.nom : (MENA[k] || PROFS[k]).n || PROFS[k].nom}</span>${UI.avall}`; }
  $('#dCami').innerHTML = `<i${lliure() ? '' : ' class="on"'}>${UI.cami}<span>Camí</span></i><i${lliure() ? ' class="on"' : ''}>${UI.recta}<span>Lliure</span></i>`; $('#dCami').setAttribute('aria-label', lliure() ? 'Lliure: toca per anar pels camins' : 'Pels camins: toca per anar lliure'); $('#dTreu').innerHTML = `${UI.brossa}<span>${PL.editId ? 'Descarta els canvis' : 'Esborra el dibuix'}</span>`; $('#dTreu').disabled = !brut(); $('#dTorna').disabled = $('#dRev').disabled = poc || PL.busy > 0; $('#dLoop').disabled = poc || PL.busy > 0 || esVolta();
  $('#dPerf').disabled = poc; if (poc) { $('#dMes').hidden = true; $('#dPerf').setAttribute('aria-expanded', 'false'); }
  drawMini(c);
  $('#dSave').disabled = PL.pts.length < 2 || PL.busy > 0;
  $('#dUndo').disabled = !PL.undo.length;
}
/* El perfil del dibuix: el color és el pendent, la ratlla de sota la dificultat. Hi passes el dit i veus al mapa on és cada punt. */
function drawMini(c) {
  const cv = $('#dCv'), r = devicePixelRatio || 1, W = cv.clientWidth, H = cv.clientHeight, pt = $('#dPt'); PL.mp = null;
  if (!W) return; cv.width = W * r; cv.height = H * r;
  const x = cv.getContext('2d'); x.scale(r, r); x.clearRect(0, 0, W, H); if (PL.punt) { PL.punt.remove(); PL.punt = null; }
  const e = c.map(p => p[2]).filter(v => v != null); if (e.length < 2) { pt.textContent = c.length > 1 ? 'Sense altituds' : ''; return; }
  const d = [0]; for (let i = 1; i < c.length; i++) d.push(d[i - 1] + RIC.hav(c[i - 1], c[i]));
  const lo = Math.min(...e), hi = Math.max(...e) + 1, D = d[d.length - 1] || 1, B = H - 9, ce = []; let u = e[0]; for (const p of c) ce.push(u = p[2] != null ? p[2] : u);
  const dk = d.map(v => v / 1000), PX = km => km * 1000 / D * W, PY = v => B - 3 - (v - lo) / (hi - lo) * (B - 20), S = sections(dk, ce, PROFS[PL.sport || PL.prof].mode === 'bici');
  // dificultat de cada tros, en metres des de l'inici
  const T = []; let m = 0; for (const s of PL.segs) if (s) { const ll = llargC(s.c), sd = (s.diff || []).reduce((a, q) => a + q[0], 0), f = sd > 0 ? ll / sd : 0; let n = m; for (const [q, k] of s.diff || []) { T.push([n, n + q * f, k]); n += q * f; } m += ll; }
  const curve = () => ce.forEach((v, i) => i ? x.lineTo(PX(dk[i]), PY(v)) : x.moveTo(PX(dk[i]), PY(v)));
  drawSections(x, S, PX, PY, B, curve); x.beginPath(); curve(); x.strokeStyle = TC.lin; x.lineWidth = 1.6; x.stroke();
  for (const [a, b, k] of T) { x.fillStyle = (SACC[k] || SACC[0])[0]; x.fillRect(PX(a / 1000), H - 5, Math.max(1, PX((b - a) / 1000)), 5); }
  x.fillStyle = TC.txt; x.font = '11px Barlow, sans-serif'; x.fillText(fmtN(lo) + '–' + fmtN(hi) + ' m', 4, 11);
  PL.mp = {c, d, ce, S, T, D, W, H, B, PX, PY, img: x.getImageData(0, 0, cv.width, cv.height)}; pt.innerHTML = '<span>Passa-hi el dit per veure on és cada punt</span>';
}
{
  const cv = $('#dCv'); let on = false;
  const veu = e => {
    const M = PL.mp; if (!M) return; const b = cv.getBoundingClientRect(), m = Math.max(0, Math.min(1, (e.clientX - b.left) / b.width)) * M.D; let a = 0, z = M.d.length - 1; while (z - a > 1) { const q = a + z >> 1; if (M.d[q] <= m) a = q; else z = q; }
    const f = Math.min(1, Math.max(0, (m - M.d[a]) / (M.d[z] - M.d[a] || 1))), ll = [M.c[a][0] + f * (M.c[z][0] - M.c[a][0]), M.c[a][1] + f * (M.c[z][1] - M.c[a][1])], el = M.ce[a] + f * (M.ce[z] - M.ce[a]), s = M.S.find(s => m / 1000 <= s.k1) || M.S[M.S.length - 1], t = M.T.find(t => m >= t[0] && m <= t[1]);
    const x = cv.getContext('2d'), r = devicePixelRatio || 1; x.setTransform(1, 0, 0, 1, 0, 0); x.putImageData(M.img, 0, 0); x.scale(r, r); const X = M.PX(m / 1000), Y = M.PY(el); x.strokeStyle = TC.lin; x.lineWidth = 1.2; x.beginPath(); x.moveTo(X, 16); x.lineTo(X, M.B); x.stroke(); x.beginPath(); x.arc(X, Y, 5, 0, 7); x.fillStyle = '#4cd3ff'; x.fill(); x.lineWidth = 2; x.strokeStyle = '#0b0f13'; x.stroke();
    $('#dPt').innerHTML = `<b>${fmtN(m / 1000, 1)} km</b><b>${fmtN(el)} m</b>${s ? `<b style="color:${gradeCol(s.g, s.b)}">${s.g >= 0 ? '↑' : '↓'} ${pctT(s.g, s.b)}</b>` : ''}${t && t[2] >= 1 && t[2] <= 6 ? `<i style="--c:${SACC[t[2]][0]}">T${t[2]}</i>` : ''}`;
    if (!PL.punt) PL.punt = L.circleMarker(ll, {radius: 9, color: '#0b0f13', weight: 3, fillColor: '#4cd3ff', fillOpacity: 1, interactive: false}).addTo(map); else PL.punt.setLatLng(ll);
    const p = map.latLngToContainerPoint(ll), g = map.getSize(), baix = g.y - $('#planner').offsetHeight - 30; if (p.x < 20 || p.x > g.x - 20 || p.y < 80 || p.y > baix) map.panBy([p.x - g.x / 2, p.y - (80 + baix) / 2], {animate: false});
  };
  cv.addEventListener('pointerdown', e => { on = true; try { cv.setPointerCapture(e.pointerId); } catch (x) {} veu(e); }); cv.addEventListener('pointermove', e => { if (on) veu(e); });
  for (const t of ['pointerup', 'pointercancel']) cv.addEventListener(t, () => { on = false; });
}
/* El camí trobat al mòbil surt de seguida, però al mapa baixat li falten passos petits (passos de vianants, entrades…). Si hi ha connexió, es compara amb el que
   surt d'OpenStreetMap sencer i, si aquell és força més curt, es canvia. */
const llargC = c => { let d = 0; for (let i = 1; i < c.length; i++) d += RIC.hav(c[i - 1], c[i]); return d; };
async function repassa(i) {
  const s = PL.segs[i], a = PL.pts[i], b = PL.pts[i + 1]; if (!s || !s.local || !a || !b || !navigator.onLine || llargC(s.c) < 1.15 * RIC.hav(a, b)) return;
  const q = await routeSeg(a, b, s.prof, true).catch(() => null), j = PL.segs.indexOf(s); if (!q || j < 0 || !PL.on || q.c.length < 2 || llargC(q.c) > .88 * llargC(s.c)) return;
  PL.segs[j] = {...enganxa(q, PL.pts[j], PL.pts[j + 1]), zn: s.zn}; drawPlanner();
}
/* ---------- refer un tros de la ruta ----------
   Qualsevol ruta es pot editar, també un GPX. El traç original és un tram «gpx»: no es recalcula mai sencer. En arrossegar-ne un punt, només canvia
   el tros del voltant, entre dos punts d'unió que no es veuen (pts[i][2] = 1). La resta queda exactament com era. */
PROFS.gpx = {nom: 'Original', br: null, mode: null}; PROFS.esquic = {nom: 'Esquí', br: 'hiking-mountain', mode: 'esqui'};
/* «Pel camí» o «Lliure»: és a part de l'esport i val per al que facis a partir d'ara; cada tram es pot canviar tocant-lo.
   Amb esquís es comença lliure (la neu tapa els camins); amb la resta, pel camí. */
const lliure = () => (ls.get('drawLl', {})[PL.prof]) ?? PL.prof === 'esqui', ara_ = () => PL.forca ?? lliure(), profAra = (ll = ara_()) => PL.prof === 'recta' ? 'recta' : PL.prof === 'esqui' ? ll ? 'esqui' : 'esquic' : ll ? 'recta' : PL.prof;
const esLliure = s => !!s && (s.prof === 'recta' || s.prof === 'esqui');
const capD = (s, m) => tallaDif(s.diff, m), cuaD = (s, m) => tallaDif([...(s.diff || [])].reverse(), m).reverse();
PL.nh = L.layerGroup(); PL.prov = null; PL.pre = null; PL.tok = 0;
const profDe = m => m === 'bici' ? 'bici' : m === 'esqui' ? 'esqui' : 'peu', esGpx = s => !!s && s.prof === 'gpx';
function tramsDe(pl) {
  const T = (pl.polys || []).map(s => RIC.decode3(s)).filter(c => c.length > 1).map(c => c.map(p => [p[0], p[1], p[2] == null ? null : Math.round(p[2])])); PL.pts = []; PL.segs = [];
  T.forEach((c, i) => {
    if (i) { const a = T[i - 1][T[i - 1].length - 1]; if (RIC.hav(a, c[0]) > 1) { PL.segs.push({c: [a, c[0]], diff: [], prof: 'gpx'}); PL.pts.push([c[0][0], c[0][1], 1]); } }
    else PL.pts.push([c[0][0], c[0][1]]);
    PL.segs.push({c, diff: [], prof: 'gpx'}); PL.pts.push([c[c.length - 1][0], c[c.length - 1][1], i < T.length - 1 ? 1 : 0]);
  });
}
// fins on arriba el canvi, comptant des d'un extrem del tram
const cap = (c, R) => { let d = 0, i = 0; while (i < c.length - 1 && d < R) { d += RIC.hav(c[i], c[i + 1]); i++; } return i; };
const cua = (c, R) => { let d = 0, i = c.length - 1; while (i > 0 && d < R) { d += RIC.hav(c[i], c[i - 1]); i--; } return i; };
/* El mode mana: en «Camí» la línia segueix camins i prou. Si on has deixat el punt no n'hi ha cap, la ruta es queda com estava i es diu per què;
   la línia recta només es posa si la tries tu, amb el botó de l'avís o canviant a «Lliure». */
const desfa = () => { const u = PL.undo.pop(); if (!u) return; PL.pts = u.pts; PL.segs = u.segs; PL.prov = null; PL.tok++; PL.ultim = null; drawPlanner(); };
const pxM = (n, la) => n * 40075016 * Math.cos((la ?? map.getCenter().lat) * Math.PI / 180) / 256 / 2 ** map.getZoom(), marDit = la => Math.max(30, pxM(48, la));
const lluny = ll => { const kx = Math.cos(ll.lat * Math.PI / 180) * 111320, C = planCoords(); let m = Infinity;
  for (let i = 1; i < C.length; i++) { const ax = (C[i - 1][1] - ll.lng) * kx, ay = (C[i - 1][0] - ll.lat) * 111320, ex = (C[i][1] - C[i - 1][1]) * kx, ey = (C[i][0] - C[i - 1][0]) * 111320, t = Math.max(0, Math.min(1, -(ax * ex + ay * ey) / (ex * ex + ey * ey || 1e-9))); m = Math.min(m, Math.hypot(ax + t * ex, ay + t * ey)); } return m > marDit(ll.lat); };
const capCami = fro => fro ? 'Aquesta ratlla és la frontera, no un camí' : 'Aquí no hi ha cap camí', ambCami = () => !ara_() && PL.prof !== 'recta';
const diuSalt = () => { const m = Math.max(0, ...PL.segs.map(s => s && s.salt || 0)); for (const s of PL.segs) if (s) s.salt = 0; if (m > 14) toast(`Hi ha ${fmtN(m)} m sense camí marcat`, 3500); };
async function fes(f, ll) {
  if (PL.busy) { drawPlanner(); return toast('Un moment: encara busco el camí', 2000); }
  const n = PL.undo.length, abans = new Set(PL.segs); PL.fent = true; PL.dit = ll || null; try { await f(); } finally { PL.fent = false; } if (!PL.on || PL.undo.length !== n + 1 || PL.busy) return;
  if (ambCami()) {
    const nous = PL.segs.filter(s => s && !abans.has(s)), mal = nous.find(s => s.falla);
    if (mal || ll && lluny(ll)) { const t = mal ? mal.falla : capCami(nous.some(s => s.fro)); desfa(); return ofereixRecta(t, n, async () => { let p; PL.forca = true; try { p = f(); } finally { PL.forca = null; } await p; }); }
  }
  diuSalt(); PL.ultim = {n: n + 1, f: () => fes(f, ll)};
}
const ofereixRecta = (t, n, f) => { PL.avis = true; toastB(t, 'Línia recta', () => { if (PL.on && !PL.busy && PL.undo.length === n) f(); }, 8000); };
/* ---------- els punts que es veuen ----------
   La ruta es toca pels punts que surten a la pantalla: els que has posat i, entremig, un cada SEP píxels. En moure'n un, el d'abans i el de després s'hi uneixen
   de nou; en esborrar-lo, aquests dos s'uneixen entre ells. La resta no es toca. Cada tram comença i acaba exactament als seus dos punts: cap punt no queda fora de la línia.
   pts[i][2] = 1 vol dir que el punt no l'has posat tu: si el camí nou hi torna enrere, es pot recular fins on se separen. */
const SEP = 84;
function punts() {
  const u = PL.pts.length - 1; if (u < 0) return []; const z = map.getZoom(), S = 256 * 2 ** z, rd = Math.PI / 180;
  const q = p => [(p[1] + 180) / 360 * S, (1 - Math.asinh(Math.tan(p[0] * rd)) / Math.PI) / 2 * S], di = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]), R = PL.pts.map(q), M = [0];
  for (let i = 1; i < u; i++) if (di(R[i], R[M[M.length - 1]]) >= 34 && di(R[i], R[u]) >= 34) M.push(i); if (u) M.push(u);
  const T = M.map(i => ({i, q: R[i], ll: [PL.pts[i][0], PL.pts[i][1]]})), oc = T.map(t => t.q), out = [T[0]];
  for (let m = 1; m < M.length; m++) {
    const a = M[m - 1], b = M[m], G = PL.segs.slice(a, b), V = []; let l = 0;
    if (!PL.busy && G.length && G.every(s => s && s.c.length > 1)) {
      G.forEach((s, g) => { let p = q(s.c[0]); for (let k = 1; k < s.c.length; k++) { const n = q(s.c[k]), d = di(p, n); V.push([a + g, k - 1, l, d]); l += d; p = n; } });
      const n = G.some(s => s.zn != null && z < s.zn + .9) ? 0 : Math.max(Math.floor(l / SEP) - 1, l > 120 || (u === 1 && l > 60) ? 1 : 0); let v = 0;   // d'on s'ha esborrat un punt no en surt cap altre fins que acostes el mapa
      for (let h = 1; h <= n; h++) {
        const t = l * h / (n + 1); while (v < V.length - 1 && V[v][2] + V[v][3] < t) v++; const [j, k, l0, d] = V[v], f = d ? (t - l0) / d : 0, A = PL.segs[j].c[k], B = PL.segs[j].c[k + 1], ll = [A[0] + f * (B[0] - A[0]), A[1] + f * (B[1] - A[1])], pq = q(ll);
        if (oc.some(o => di(o, pq) < 30)) continue; oc.push(pq); out.push({j, k, f, ll, q: pq});
      }
    }
    out.push(T[m]);
  }
  return out;
}
// un punt que només es veia passa a ser-ho de debò: el tram es parteix allà. Torna on queda i si s'ha afegit
function fixa(x, dalt) {
  if (x.i != null) return [x.i, 0]; const s = PL.segs[x.j], k = x.k, f = dalt && dalt.j === x.j && dalt.k === k && dalt.f > 0 && k === s.c.length - 2 ? Math.min(1, x.f / dalt.f) : x.f, A = s.c[k], B = s.c[k + 1], N = [x.ll[0], x.ll[1], A[2] != null && B[2] != null ? Math.round(A[2] + f * (B[2] - A[2])) : A[2]];
  const c1 = [...s.c.slice(0, k + 1), N], c2 = [N, ...s.c.slice(k + 1)]; PL.segs.splice(x.j, 1, {...s, cru: null, c: c1, diff: capD(s, llargC(c1))}, {...s, cru: null, c: c2, diff: cuaD(s, llargC(c2))}); PL.pts.splice(x.j + 1, 0, [N[0], N[1], 1]); return [x.j + 1, 1];
}
// el tram comença a A i acaba a B, encara que el camí més proper en quedi a uns metres
function enganxa(s, A, B) {
  if (!s || !s.c.length) return s; let c = s.c, d = s.diff || []; const u = c.length - 1, a = RIC.hav(c[0], A), b = RIC.hav(c[u], B);
  if (a > .5) { c = [[A[0], A[1], c[0][2]], ...c]; d = [[a, 0], ...d]; } else c = [[A[0], A[1], c[0][2]], ...c.slice(1)];
  const e = c[c.length - 1]; if (b > .5 || c.length < 2) { c = [...c, [B[0], B[1], e[2]]]; d = [...d, [b, 0]]; } else c = [...c.slice(0, -1), [B[0], B[1], e[2]]]; return {...s, c, diff: d};
}
// quants metres del camí nou (n) tornen enrere per la línia que ja hi arribava (c): [tros de c on se separen, punt de n]
function recula(c, n) {
  const kx = 111320 * Math.cos(n[0][0] * Math.PI / 180), dt = (p, a, b) => { const ax = (a[1] - p[1]) * kx, ay = (a[0] - p[0]) * 111320, ex = (b[1] - a[1]) * kx, ey = (b[0] - a[0]) * 111320, t = Math.max(0, Math.min(1, -(ax * ex + ay * ey) / (ex * ex + ey * ey || 1e-9))); return Math.hypot(ax + t * ex, ay + t * ey); };
  let m = 0, q = c.length - 1, tot = 0, ok = 0;
  for (let i = 1; i < n.length - 1; i++) { const pas = RIC.hav(n[i - 1], n[i]); let l = 0, t = -1; for (let k = q; k > 0 && l < pas + 40; k--) { if (dt(n[i], c[k - 1], c[k]) < 14) { t = k; break; } l += RIC.hav(c[k - 1], c[k]); } if (t < 0) break; tot += pas; m = i; q = t; ok = tot; }
  return ok > 20 ? [q - 1, m] : null;
}
const girat = s => ({...s, c: [...s.c].reverse(), diff: [...(s.diff || [])].reverse()});
/* El canvi: D són els punts que es veien, n el que has tocat i ll on l'has deixat (res = esborrat). */
async function canvia(D, n, ll) {
  // un punt del mig d'una recta no fa de veí: la recta s'hi va posar pel punt que ara canvia, i es refà sencera fins al seu extrem
  const vei = d => { let i = n + d; while (D[i] && D[i + d] && (D[i].i == null ? esLliure(PL.segs[D[i].j]) : PL.pts[D[i].i][2] && esLliure(PL.segs[D[i].i - 1]) && esLliure(PL.segs[D[i].i]))) i += d; return D[i]; }, a = vei(-1), b = vei(1); snap(); let ia = null, ib = null, dalt = null;
  if (b) { const r = fixa(b); ib = r[0]; if (r[1]) dalt = b; } if (a) { const r = fixa(a, dalt); ia = r[0]; if (ib != null) ib += r[1]; }
  const P = ll ? [ll.lat, ll.lng] : null, A = a ? PL.pts[ia] : null, B = b ? PL.pts[ib] : null, net = () => { const L_ = PL.pts; if (L_.length) { L_[0] = L_[0].slice(0, 2); L_[L_.length - 1] = L_[L_.length - 1].slice(0, 2); } };
  if (!P && !(A && B)) { PL.pts = A ? PL.pts.slice(0, ia + 1) : B ? PL.pts.slice(ib) : []; PL.segs = A ? PL.segs.slice(0, ia) : B ? PL.segs.slice(ib) : []; net(); return drawPlanner(); }
  if (P && !A && !B) { PL.pts = [P]; PL.segs = []; return drawPlanner(); }
  const prof = profAra(), cam = !!PROFS[prof].br, S = PL.segs, tok = ++PL.tok; PL.prov = {a: ia ?? 0, b: ib ?? PL.pts.length - 1, pend: P ? [A && [A, P], B && [P, B]].filter(Boolean) : [[A, B]]}; PL.busy++; drawPlanner();
  let s1 = null, s2 = null; try { if (P) [s1, s2] = await Promise.all([A && routeSeg(A, P, prof), B && routeSeg(P, B, prof)]); else s1 = await routeSeg(A, B, prof); } finally { PL.busy--; }
  if (tok !== PL.tok || !PL.on || PL.segs !== S) { if (PL.on) drawPlanner(); return; } PL.prov = null;
  let E = P; if (P && cam && !(s1 && s1.falla) && !(s2 && s2.falla)) { const e = s1 ? s1.c[s1.c.length - 1] : s2.c[0]; E = [e[0], e[1]]; }   // el punt queda sobre el camí
  const nous = (P ? [s1 && enganxa(s1, A, E), s2 && enganxa(s2, E, B)] : [{...enganxa(s1, A, B), zn: map.getZoom()}]).filter(Boolean), abans = S.slice(0, ia ?? 0), desp = ib != null ? S.slice(ib) : [], pA = A ? PL.pts.slice(0, ia + 1) : [], pB = B ? PL.pts.slice(ib) : [];
  if (cam && A && A[2] && abans.length) { const w = abans[abans.length - 1], s = nous[0], z = recula(w.c, s.c); if (z) { const c = [...w.c.slice(0, z[0] + 1), s.c[z[1]]], c2 = s.c.slice(z[1]); abans[abans.length - 1] = {...w, cru: null, c, diff: capD(w, llargC(c))}; nous[0] = {...s, c: c2, diff: cuaD(s, llargC(c2))}; pA[pA.length - 1] = [c2[0][0], c2[0][1], 1]; } }
  if (cam && B && B[2] && desp.length) { const w = girat(desp[0]), h = nous.length - 1, s = girat(nous[h]), z = recula(w.c, s.c); if (z) { const c = [...w.c.slice(0, z[0] + 1), s.c[z[1]]], c2 = s.c.slice(z[1]); desp[0] = girat({...w, cru: null, c, diff: capD(w, llargC(c))}); nous[h] = girat({...s, c: c2, diff: cuaD(s, llargC(c2))}); pB[0] = [c2[0][0], c2[0][1], 1]; } }
  PL.pts = [...pA, ...(P ? [E] : []), ...pB]; PL.segs = [...abans, ...nous, ...desp]; net(); drawPlanner(); for (const s of nous) if (s.local) repassa(PL.segs.indexOf(s));
}
// en obrir una ruta o un esborrany d'abans: si algun punt havia quedat fora de la línia, hi torna
function normalitza() {
  for (let i = 0; i < PL.pts.length; i++) { const x = PL.segs[i - 1], y = PL.segs[i], e = x && x.c.length ? x.c[x.c.length - 1] : null, f = y && y.c.length ? y.c[0] : null, p = PL.pts[i], on = e && f ? RIC.hav(e, f) < 30 ? e : null : e || f; if (on) PL.pts[i] = p[2] ? [on[0], on[1], 1] : [on[0], on[1]]; }
  // els trams pel camí que no arribaven als seus punts es tornen a buscar
  const refer = PL.segs.flatMap((s, i) => s && s.c.length && PL.pts[i + 1] && PROFS[s.prof]?.br && Math.max(RIC.hav(s.c[0], PL.pts[i]), RIC.hav(s.c[s.c.length - 1], PL.pts[i + 1])) > 30 ? [i] : []);
  PL.segs = PL.segs.map((s, i) => s && s.c.length && PL.pts[i + 1] ? enganxa(s, PL.pts[i], PL.pts[i + 1]) : s); return refer;
}
const linia = (P, o) => L.polyline(P, {interactive: false, ...o});
function previsualitza(L_) { if (PL.pre) PL.pre.remove(); PL.pre = L_ && linia(L_, {color: '#fff', weight: 3, dashArray: '5 8', opacity: .95}).addTo(PL.layer); }
function nanses() {
  PL.nh.clearLayers(); PL.D = []; if (!PL.on || !PL.pts.length) return; const D = PL.D = punts(), u = D.length - 1, m = map.getSize(), V = PL.prov;
  D.forEach((d, n) => {
    if (V && d.i > V.a && d.i < V.b) return; const c = map.latLngToContainerPoint(d.ll); if (c.x < -20 || c.y < -20 || c.x > m.x + 20 || c.y > m.y + 20) return;
    const h = L.marker(d.ll, {draggable: !V, icon: dIcon((n === 0 ? 'start' : n === u ? 'end' : 'mig') + (PL.cap && n === 0 ? ' cap' : '')), zIndexOffset: n === 0 || n === u ? 1000 : 500, keyboard: false, bubblingMouseEvents: false}), veins = [D[n - 1], D[n + 1]];
    h._n = n; h.on('dragstart', () => { tic(); PL.nh.eachLayer(x => { if (x !== h && x._n !== n - 1 && x._n !== n + 1) x.setOpacity(.25); }); });
    h.on('drag', () => { const l = h.getLatLng(); previsualitza([veins[0] && veins[0].ll, [l.lat, l.lng], veins[1] && veins[1].ll].filter(Boolean)); });
    h.on('dragend', () => { previsualitza(null); const l = h.getLatLng(); fes(() => canvia(D, n, l), l); });
    h.on('click', ev => { L.DomEvent.stop(ev); menuPunt(h.getElement(), D, n); }); h.addTo(PL.nh);
  });
}
map.on('moveend', () => { if (PL.on) nanses(); });
const tallaDif = (D, m) => { const o = []; for (const [d, k] of D || []) { if (m <= 0) break; o.push([Math.min(d, m), k]); m -= d; } return o; };
const esVolta = () => PL.pts.length > 1 && PL.segs.every(Boolean) && RIC.hav(PL.pts[0], PL.pts[PL.pts.length - 1]) < 60;
// talla la ruta per un punt: comença aquí, acaba aquí o, si és una volta, fes-la sortir d'aquí
function tallaRuta(v, i) {
  if (v === 'fi') { PL.pts = PL.pts.slice(0, i + 1); PL.segs = PL.segs.slice(0, i); PL.pts[i] = PL.pts[i].slice(0, 2); }
  else if (v === 'ini') { PL.pts = PL.pts.slice(i); PL.segs = PL.segs.slice(i); PL.pts[0] = PL.pts[0].slice(0, 2); }
  else {
    const u = PL.pts[PL.pts.length - 1], p0 = PL.pts[0], salt = RIC.hav(u, p0) > 2 ? [{c: [[u[0], u[1], null], [p0[0], p0[1], null]], diff: [], prof: 'gpx'}] : [], P = PL.pts, S = PL.segs;
    PL.pts = [P[i].slice(0, 2), ...P.slice(i + 1, salt.length ? undefined : -1).map(p => [...p]), ...P.slice(0, i).map(p => [...p]), P[i].slice(0, 2)]; PL.segs = [...S.slice(i), ...salt, ...S.slice(0, i)];
  }
  drawPlanner();
}
function menuPunt(el, D, n) {
  if (PL.busy) return; const u = D.length - 1, x = D[n], O = [['treu', 'Esborra el punt']], j = x.i != null ? Math.min(x.i, PL.segs.length - 1) : x.j;
  if (!n && u > 0) O.push(['mes', PL.cap ? 'Allarga des del final' : 'Allarga des d\'aquí']); else if (n && n < u) { if (esLliure(PL.segs[j])) O.push(['cami', 'Tram pel camí']); if (esVolta()) O.push(['surt', 'Surt d\'aquí, volta sencera']); O.push(['ini', 'Treu el tros d\'abans'], ['fi', 'Treu el tros de després']); }
  obreMenu(el, O, '', v => {
    if (v === 'treu') return fes(() => canvia(D, n)); if (v === 'cami') return fes(() => { snap(); PL.segs[j] = {c: [], diff: [], prof: profAra(false)}; drawPlanner(); return recompute([j]); });
    if (v === 'mes') { PL.cap = !PL.cap; drawPlanner(); return toast(PL.cap ? 'Ara toca el mapa per allargar-la des de l\'inici' : 'Ara toca el mapa per allargar-la des del final', 3500); }
    snap(); tallaRuta(v, fixa(x)[0]);
  });
}
// editant, tocar la línia hi posa un punt
function puntALinia(ll) {
  if (!PL.editId || PL.cap || PL.busy) return false; const c = map.latLngToContainerPoint(ll); let b = null;
  PL.segs.forEach((s, j) => { if (!s) return; let p = null; s.c.forEach((w, k) => { const n = map.latLngToContainerPoint(w); if (p) { const ex = n.x - p.x, ey = n.y - p.y, f = Math.max(0, Math.min(1, ((c.x - p.x) * ex + (c.y - p.y) * ey) / (ex * ex + ey * ey || 1e-9))), d = Math.hypot(p.x + f * ex - c.x, p.y + f * ey - c.y); if (d < 16 && (!b || d < b.d)) { const A = s.c[k - 1]; b = {d, j, k: k - 1, f, ll: [A[0] + f * (w[0] - A[0]), A[1] + f * (w[1] - A[1])]}; } } p = n; }); });
  if (!b) return false; snap(); const [i] = fixa(b); PL.pts[i] = PL.pts[i].slice(0, 2); tic(); drawPlanner(); return true;
}
async function addInici(ll) {
  snap(); const P = [ll.lat, ll.lng], p = profAra(); PL.pts = [P, ...PL.pts.map(q => [...q])]; PL.segs = [{c: [], diff: [], prof: p}, ...PL.segs]; const S = PL.segs; PL.busy++; drawPlanner(); let s; try { s = await routeSeg(P, PL.pts[1], p); } finally { PL.busy--; } if (!PL.on || PL.segs !== S) return;
  if (!s.falla && PROFS[p].br) PL.pts[0] = [s.c[0][0], s.c[0][1]]; PL.segs[0] = enganxa(s, PL.pts[0], PL.pts[1]); drawPlanner();
}
const snap = () => { PL.tocat = true; PL.avis = false; PL.ultim = null; return PL.undo.push({pts: PL.pts.map(p => [...p]), segs: [...PL.segs]}); };
async function recompute(idxs) {
  PL.busy++; plannerStats();
  try { await Promise.all(idxs.filter(i => i >= 0 && i < PL.pts.length - 1).map(async i => { const prof = PL.segs[i]?.prof || profAra(); PL.segs[i] = enganxa(await routeSeg(PL.pts[i], PL.pts[i + 1], prof), PL.pts[i], PL.pts[i + 1]); })); }
  finally { PL.busy--; drawPlanner(); }
  for (const i of idxs) repassa(i);
}
const lliga = () => { PL.segs = PL.segs.map((s, i) => s && s.cru && PL.pts[i + 1] ? {...enganxa({...s, c: s.cru, diff: s.crud}, PL.pts[i], PL.pts[i + 1]), cru: s.cru, crud: s.crud} : s); };
async function addPoint(ll, desti) {
  // no cal esperar el tram anterior: cada tram es calcula sol i, mentrestant, es veu una línia discontínua
  if (PL.prov) return; if (PL.cap && PL.pts.length > 1) return PL.busy ? undefined : fes(() => addInici(ll), ll); if (!desti && puntALinia(ll)) return;
  snap(); const n0 = PL.undo.length - 1, i = PL.pts.length - 1, cam = ambCami(), prof = profAra(); PL.pts.push([ll.lat, ll.lng]);
  if (i < 0) { const D = PL.desti; if (D) { PL.desti = null; return addPoint(L.latLng(D.la, D.lo), true); } return drawPlanner(); }
  PL.segs[i] = {c: [], diff: [], prof}; PL.busy++; drawPlanner(); PL.fent = true; PL.dit = desti ? null : ll; let s; try { s = await routeSeg(PL.pts[i], [ll.lat, ll.lng], prof); } finally { PL.busy--; PL.fent = false; }
  const P = PL.pts[i + 1]; if (!PL.on) return; if (!P || P[0] !== ll.lat || P[1] !== ll.lng || !PL.segs[i]) return drawPlanner();
  const E = s.c[s.c.length - 1], d = RIC.hav(E, P);
  // sense camí fins aquí: el punt no es posa, i es pot acabar recte si ho tries
  if (cam && (s.falla || !desti && d > marDit(ll.lat))) {
    const t = s.falla || capCami(s.fro); if (!PL.busy && PL.pts.length === i + 2 && PL.undo.length === n0 + 1) { desfa(); return ofereixRecta(t, n0, async () => { snap(); const a = PL.pts[PL.pts.length - 1], ok = !s.falla && RIC.hav(a, E) > 20, q = [ll.lat, ll.lng], r = await straightSeg(ok ? [E[0], E[1]] : a, q); if (!PL.on) return; if (ok) { PL.segs.push(enganxa(s, a, E)); PL.pts.push([E[0], E[1]]); } PL.segs.push({...r, prof: PL.prof === 'esqui' ? 'esqui' : 'recta'}); PL.pts.push(q); drawPlanner(); }); }
    toast(t, 3500);
  }
  if (cam && !s.falla) { if (!desti && d <= marDit(ll.lat)) { P[0] = E[0]; P[1] = E[1]; } if (i === 0 && RIC.hav(s.c[0], PL.pts[0]) < marDit(ll.lat)) PL.pts[0] = [s.c[0][0], s.c[0][1]]; }
  PL.segs[i] = {...s, cru: s.c, crud: s.diff || []}; lliga(); diuSalt(); drawPlanner(); if (s.local) repassa(i);
}
/* El temps a dalt d'un punt, els tres dies que venen, de 6 a 20 h (Open-Meteo). La temperatura és a l'altitud del punt.
   El vent és el de l'aire lliure a l'altitud del cim: el de «10 m» del model és el del relleu suavitzat i a dalt es queda molt curt. */
const TW_ = {m: null, on: new Set(), H: 3 * 36e5}, NIV = [[850, 1460], [800, 1950], [700, 3010], [600, 4200]];
const ventA = (h, i, ele) => {
  const v10 = h.wind_speed_10m?.[i] ?? null; if (!(ele >= 1200)) return v10; const V = NIV.map(([p, a]) => [a, h[`wind_speed_${p}hPa`]?.[i]]).filter(x => x[1] != null); if (!V.length) return v10;
  let v = V[0][1]; for (let k = 0; k < V.length; k++) { if (ele >= V[k][0]) v = k + 1 < V.length ? V[k][1] + (V[k + 1][1] - V[k][1]) * Math.min(1, (ele - V[k][0]) / (V[k + 1][0] - V[k][0])) : V[k][1]; }
  return Math.max(v, v10 ?? 0);
};
const quantCau = (x, cm = x.neu * .7) => x.neu > x.mm / 2 ? cm < .5 ? '<1 cm' : `${fmtN(Math.round(cm))} cm` : `${fmtN(x.mm, x.mm < 2 ? 1 : 0)} mm`;
function tempsDies(h, ele, hores, dia) {
  const D = new Map(); (h.time || []).forEach((t, i) => { const H = +t.slice(11, 13); if (H < 6 || H > 20) return; const d = t.slice(0, 10); let x = D.get(d); if (!x) D.set(d, x = {d, a: 99, b: -99, v: null, p: null, mm: 0, neu: 0});
    const T = h.temperature_2m?.[i]; if (T != null) { x.a = Math.min(x.a, T); x.b = Math.max(x.b, T); } const w = ventA(h, i, ele); if (w != null) x.v = Math.max(x.v ?? 0, w); const p = h.precipitation_probability?.[i]; if (p != null) x.p = Math.max(x.p ?? 0, p); if (H > 6) { const r = h.precipitation?.[i] || 0; x.mm += r; if (T != null && T <= 1) x.neu += r; } if (hores) (x.h = x.h || []).push([H, T ?? null, w == null ? null : Math.round(w), p ?? null, h.precipitation?.[i] || 0, h.cloud_cover?.[i] ?? null]); });
  // hores de sol: quan el sol toca de debò (més de 120 W/m²), sense comptar l'ombra de les muntanyes
  ((dia && dia.time) || []).forEach((d, i) => { const x = D.get(d), s = dia.sunshine_duration?.[i]; if (x && s != null) x.s = Math.round(s / 360) / 10; });
  return [...D.values()].filter(x => x.b > -99);
}
function tempsHtml(p) {
  const c = TW_.m && TW_.m[p.id], hora = new Date().getHours(), des = hora >= 18 ? avDia(1) : avDia(0), L = c ? c.L.filter(x => x.d >= des).slice(0, 3) : [];
  if (!L.length) return `<p class="twb${!navigator.onLine || TW_.mal ? ' mal' : ''}">${!navigator.onLine ? 'Sense connexió: no tinc el temps d\'aquí' : c === null || TW_.mal ? 'Ara no es pot consultar el temps' : 'Mirant el temps…'}</p>`;
  const f = (ic, g) => `<span class="twi">${ic}</span>${L.map(x => `<span>${g(x)}</span>`).join('')}`, n = v => fmtN(v).replace('-', '−'), nom = d => d === avDia(0) ? 'Avui' : d === avDia(1) ? 'Demà' : DW.format(new Date(d + 'T12:00'));
  const h = (Date.now() - c.t) / 36e5;
  return `<div class="twg" style="--n:${L.length}"><i></i>${L.map(x => `<b>${nom(x.d)}</b>`).join('')}${f(UI.termo, x => Math.round(x.a) === Math.round(x.b) ? n(Math.round(x.a)) + '°' : `${n(Math.round(x.a))} a ${n(Math.round(x.b))}°`)}${f(UI.vent, x => x.v == null ? '–' : `<em class="${x.v >= 60 ? 'fort' : ''}">${fmtN(x.v)}</em> km/h`)}${L.some(x => x.s != null) ? f(UI.sol, x => solH(x.s) || '–') : ''}${f(UI.gota, x => x.p == null ? '–' : fmtN(x.p) + ' %')}${L.some(x => x.mm >= .1) ? f(UI.mm, x => x.mm >= .1 ? `${quantCau(x).replace('<', '&lt;')}${x.neu > x.mm / 2 ? UI.neu : ''}` : '–') : ''}</div>${h > 6 ? `<small class="twv">Previsió de fa ${fmtN(h)} h</small>` : ''}`;
}
async function tempsCim(p) {
  if (!TW_.m) TW_.m = await DB.get('wxp').catch(() => null) || {}; const pinta = () => { const b = fx.id === p.id && pop.el.querySelector('.twa'); if (b) b.innerHTML = tempsHtml(p); }; TW_.mal = false; pinta();
  const c = TW_.m[p.id]; if (!navigator.onLine || TW_.on.has(p.id) || (c && Date.now() - c.t < TW_.H)) return; TW_.on.add(p.id);
  try {
    // si algun dia deixen de donar el vent per altituds, es queda el de superfície
    const dem = V => fetch(`https://api.open-meteo.com/v1/forecast?latitude=${p.lat.toFixed(4)}&longitude=${p.lon.toFixed(4)}${p.ele ? '&elevation=' + Math.round(p.ele) : ''}&hourly=temperature_2m,precipitation,precipitation_probability,wind_speed_10m${V}&daily=sunshine_duration&forecast_days=4&timezone=auto`);
    let r = await dem(NIV.map(n => `,wind_speed_${n[0]}hPa`).join('')); if (r.status === 400) r = await dem(''); if (!r.ok) throw new Error(r.status);
    const j = await r.json(), L = tempsDies(j.hourly || {}, p.ele, false, j.daily); if (!L.length) throw new Error('buit'); TW_.m[p.id] = {t: Date.now(), L};
    const K = Object.keys(TW_.m); if (K.length > 150) for (const k of K.sort((a, b) => TW_.m[a].t - TW_.m[b].t).slice(0, 50)) delete TW_.m[k]; DB.set('wxp', TW_.m).catch(() => {});
  } catch (e) { TW_.mal = true; } finally { TW_.on.delete(p.id); pinta(); }
}
// el perill d'allaus de la zona, a la capçalera de la fitxa
function perillCim(p) { if (!esHivern() || !AV.data || !AV.rings || !((p.ele || 0) >= 1200)) return ''; const z = suggestRegion(p.lat, p.lon), x = z && (z.inside || z.km < 3) ? z.x : null, b = x && avB(x.r.id), dm = AV.date === avDia(1) && !(x && avVell(x.r.id)); return b && b.max > 0 ? `<button type="button" class="fxp" data-act="bpa" aria-label="Perill d'allaus ${b.max}, ${dm ? 'demà' : 'avui'}. Obre el butlletí"><span class="lv" style="background:${AVC[b.max]}${b.max > 3 ? ';color:#fff' : ''}">${b.max}</span><small>${dm ? 'demà' : 'avui'}</small></button>` : ''; }
/* «Ruta fins aquí»: s'obre el dibuix amb el destí posat; només cal dir d'on surts */
function rutaFins(p) {
  if (st.follow) return toast('Atura el seguiment per dibuixar una ruta', 3000); const h = refugiProp(p, true); openPlanner(); if (!PL.on) return; onSoc();
  PL.nom = p.name; PL.desti = {la: p.lat, lo: p.lon, nom: p.name, ref: h ? h.p : null}; const B = L.latLngBounds([[p.lat, p.lon]]); if (h) B.extend([h.p.lat, h.p.lon]);
  drawPlanner(); map.fitBounds(B.pad(.35), {...padPl('#planner'), maxZoom: 14});
  for (const t of [800, 2500, 6000]) setTimeout(() => PL.on && PL.desti && desOnSoc() && !$('#planner [data-des=gps]') && drawPlanner(), t);
}
const desOnSoc = () => { const D = PL.desti, c = LLOC.p; return D && c && hav(c[0], c[1], D.la, D.lo) < 30000 ? c : null; };
function destiHtml() { const D = PL.desti, c = desOnSoc(); return `<div class="dfi"><span>Toca el mapa d'on surts per anar a <strong>${esc(D.nom)}</strong></span>${c || D.ref ? `<div>${c ? `<button type="button" class="chip" data-des="gps">Des d'on soc</button>` : ''}${D.ref ? `<button type="button" class="chip" data-des="ref">${esc(desDe(D.ref.name).replace(/^d/, 'D'))}</button>` : ''}</div>` : ''}</div>`; }
$('#planner').addEventListener('click', e => { const b = e.target.closest('[data-des]'), D = PL.desti; if (!b || !D) return; const c = b.dataset.des === 'gps' ? desOnSoc() : [D.ref.lat, D.ref.lon]; if (c) addPoint(L.latLng(c[0], c[1])); });
function openPlanner(pl) {
  if (st.follow) return st.follow.est === 'punt' ? toastB('Estàs seguint una ruta', pl ? 'Atura i edita' : 'Atura i dibuixa', () => { stopFollow(); openPlanner(pl); }, 7000) : toast('Estàs gravant: acaba la sortida per poder editar', 4000);
  PL.on = true; PL.recup = PL.tocat = false; PL.esbK = pl ? pl.id : 'nou' + Date.now().toString(36); PL.carp = pl ? null : (carpAra() || {}).id; PL.cap = false; if (PL.prof === 'recta') PL.prof = 'peu'; PL.nom = ''; PL.desti = null; PL.undo = []; PL.editId = pl ? pl.id : null; PL.sport = null;
  PL.pts = []; PL.segs = [];
  if (pl && pl.draw) {
    const c = RIC.decode3 ? RIC.decode3(pl.polys[0]) : [];
    PL.pts = pl.draw.pts.map((p, i) => pl.draw.anc && pl.draw.anc[i] ? [p[0], p[1], 1] : [p[0], p[1]]);
    PL.segs = pl.draw.cut.slice(0, -1).map((a, i) => ({c: c.slice(a, pl.draw.cut[i + 1] + 1), diff: (pl.draw.diff || [])[i] || [], prof: pl.draw.profs[i] || 'peu'}));
    { const u = pl.draw.profs.filter(p => p !== 'gpx' && p !== 'recta').pop(); PL.prof = u === 'esquic' ? 'esqui' : u || profDe(pl.mode); }
  } else if (pl) { tramsDe(pl); PL.prof = profDe(pl.mode); if (PL.pts.length < 2) { PL.on = false; return toast('Aquesta ruta no té traç', 3000); } }
  const rf = normalitza(); PL.prov = null; PL.pre = null; PL.ultim = PL.forca = null; PL.tok++; PL.nh.addTo(map); if (pl) PL.sport = PL.prof;
  PL.layer.addTo(map); PL.mk.addTo(map);
  document.body.classList.add('planning'); setTimeout(carpPinta, 0); $('#planner').hidden = false; $('#prof').hidden = true; lineLayer.clearLayers(); map.closePopup(); tancaFitxa();
  $('#dTitle').textContent = pl ? pl.name : 'Nova ruta'; plObre(null); $('#dMes').hidden = true; $('#dUndo').innerHTML = UI.desfes; $('#dMore').innerHTML = UI.punts;
  PL.sub = pl ? pl.sub || '' : ls.get('drawSub', ''); $$('#dProf button').forEach(b => { const k = b.dataset.sub || b.dataset.p; b.innerHTML = ICOD(k) + `<span>${k === 'btt' ? PROFS.btt.nom : MENA[k].c || MENA[k].n}</span>`; if (MENA[k]) b.setAttribute('aria-label', MENA[k].n); }); plMira();
  if (!ample()) setSheet('peek');
  drawPlanner();
  if (pl) { map.fitBounds(L.latLngBounds(planCoords().map(p => [p[0], p[1]])), {...padPl('#planner'), maxZoom: 15}); if (!ls.get('dibEdita', false)) { ls.set('dibEdita', true); toast('Arrossega un punt per moure\'l i toca\'l per esborrar-lo.', 5000); } const E = esbs()[pl.id]; if (!E && rf.length) recompute(rf); if (E) { posaEsb(E); toastB('Hi tens canvis sense desar', 'Descarta\'ls', () => { treuEsb(pl.id); closePlanner(); openPlanner(pl); }, 8000); } }
  else { if (!ls.get('dibAjuda', false)) { ls.set('dibAjuda', true); toast('Arrossega un punt per moure\'l i toca\'l per esborrar-lo.', 4500); } }
}
/* ---------- esborranys ----------
   Tancar el dibuix no perd res: el que no has desat queda com a esborrany, i també si l'app es tanca de cop. Només la paperera l'esborra. */
const ESB = {t: 0}, esbs = () => st.esb || (st.esb = {}), desaEsbs = () => DB.set('esb', esbs()).catch(() => {});
const brut = () => PL.on && (PL.editId ? PL.undo.length > 0 || PL.recup : PL.pts.length > 1);
function desaEsb() {
  clearTimeout(ESB.t); if (!brut() || !PL.esbK) return false; const S = PL.segs.map(s => s && s.c && s.c.length > 1 ? {c: s.c, diff: s.diff || [], prof: s.prof} : null);
  esbs()[PL.esbK] = {pts: PL.pts.map(p => [...p]), segs: S, prof: PL.prof, sport: PL.sport, sub: PL.sub, nom: PL.nom, id: PL.editId, carp: PL.carp, at: Date.now(), km: llargC(planCoords()) / 1000}; desaEsbs(); return true;
}
const treuEsb = k => { clearTimeout(ESB.t); if (k && esbs()[k]) { delete esbs()[k]; desaEsbs(); } };
const esbAviat = () => { clearTimeout(ESB.t); if (PL.busy) return; if (brut()) ESB.t = setTimeout(desaEsb, 700); else if (PL.on && PL.tocat) treuEsb(PL.esbK); };
function posaEsb(E) { PL.pts = E.pts.map(p => [...p]); PL.segs = E.segs.map(s => s || {c: [], diff: [], prof: E.prof}); PL.prof = E.prof; PL.sport = E.sport; PL.sub = E.sub || ''; plMira(); PL.nom = E.nom; PL.carp = E.carp; PL.recup = true; const rf = normalitza(); drawPlanner(); const falta = E.segs.flatMap((s, i) => s && !rf.includes(i) ? [] : [i]); if (falta.length) recompute(falta); }
function continuaEsb(k) { const E = esbs()[k]; if (!E) return; if (E.id) { const pl = planById(E.id); return pl ? openPlanner(pl) : treuEsb(k); } openPlanner(); if (!PL.on) return; PL.esbK = k; posaEsb(E); map.fitBounds(L.latLngBounds(planCoords().map(p => [p[0], p[1]])), {...padPl('#planner'), maxZoom: 15}); }
const torna = id => { invalidate('perfer'); if (id && planById(id)) openPlan(id); else if (tab === 'perfer' && !ample() && sheetState === 'peek') setSheet('mig'); };   // en sortir, on eres
function tancaDibuix() {
  const k = PL.esbK, si = desaEsb(), id = PL.editId; if (!si) treuEsb(k); closePlanner(); torna(id); if (si) toastB(id ? 'Canvis pendents de desar' : 'Guardat com a esborrany', 'Continua', () => continuaEsb(k), 6000);
}
function descartaDibuix() {
  const k = PL.esbK, id = PL.editId; desaEsb(); const E = esbs()[k]; treuEsb(k); closePlanner(); torna(id);
  if (E) toastDesfes(id ? 'Canvis descartats' : 'Dibuix esborrat', () => { esbs()[k] = E; desaEsbs(); invalidate('perfer'); continuaEsb(k); });
}
const quan = t => { const d = new Date(t), h = String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0'); return Date.now() - t < 864e5 && d.getDate() === new Date().getDate() ? 'avui, ' + h : fmtDate(d.toISOString().slice(0, 10)); };
const esbHtml = () => { const K = Object.entries(esbs()).filter(([, E]) => !E.id).sort((a, b) => b[1].at - a[1].at); return K.length ? `<div class="grp esbs">${K.map(([k, E]) => `<div class="esr">${fila(`data-esb="${esc(k)}"`, UI.llapis, esc(E.nom || 'Esborrany'), `${E.nom ? 'Esborrany · ' : ''}${fmtN(E.km || 0, 1)} km · ${quan(E.at)}`)}<button type="button" class="cpu on" data-esbt="${esc(k)}" aria-label="Esborra l'esborrany">${UI.brossa}</button></div>`).join('')}</div>` : ''; };
function closePlanner() {
  clearTimeout(ESB.t); if (PL.punt) { PL.punt.remove(); PL.punt = null; }
  PL.on = false; if (PL.avis) { PL.avis = false; $('#toast').hidden = true; } setTimeout(carpPinta, 0); PL.desti = null; PL.layer.remove(); PL.mk.remove(); PL.nh.remove(); PL.prov = null; PL.pts = []; PL.segs = [];
  document.body.classList.remove('planning'); $('#planner').hidden = true; setSheet(sheetState, true);   // les pestanyes hi tornen a ser: el que queda a sota s'ha de tornar a mesurar
}
async function savePlanner() {
  if (PL.pts.length < 2 || PL.busy) return;
  const all = [], cut = [0];
  PL.segs.forEach((s, i) => { s.c.forEach((p, k) => { if (k || !i) all.push(p); }); cut.push(all.length - 1); });
  const s = RIC.stats(all), profs = PL.segs.map(x => x.prof), modes = profs.map(p => PROFS[p].mode).filter(Boolean);
  const mode = modes.includes('bici') ? 'bici' : modes.includes('esqui') ? 'esqui' : modes.length ? 'peu' : (PL.editId ? planById(PL.editId).mode : PROFS[PL.prof].mode || 'peu');
  const draw = {pts: PL.pts.map(p => [+p[0].toFixed(6), +p[1].toFixed(6)]), cut, profs, diff: PL.segs.map(x => x.diff || []), anc: PL.pts.map(p => p[2] ? 1 : 0)};
  const geo = {polys: [RIC.encode(all)], km: s.dist / 1000, up: s.gain, hasEle: s.hasEle, draw, src: 'Dibuixada a l\'app (camins: BRouter i OpenStreetMap)'};
  let pl;
  if (PL.editId && (pl = planById(PL.editId))) {
    if (profs.includes('gpx')) geo.src = (pl.src || '').replace(/ · editada$/, '') + ' · editada'; Object.assign(pl, geo); delete pl._est; delete pl._terr; delete pl._dif;
    ask('planGone', {gid: 'plan:' + pl.id});
    const rr = planRegs(pl.id); if (rr.length) { for (const [, r] of rr) r.done = false; saveOff(); }
  } else {
    pl = {id: newId(), name: PL.nom || 'Ruta del ' + fmtDate(today()), mode, at: today(), ...geo};
    st.plans.unshift(pl);
  }
  if (!PL.editId) pl.mode = mode;
  if ((PROFS[PL.sport || PL.prof].mode || 'peu') === pl.mode) posaMena(pl, PL.sub && MENA[PL.sub].m === pl.mode ? PL.sub : pl.mode);
  treuEsb(PL.esbK); let nC = ''; if (!PL.editId) { const l = carps().find(l => l.id === PL.carp); if (l) { posaCarpeta([pl.id], l); nC = l.nom; } } await savePlans(); closePlanner(); requestCovers(); if (curPanel() === 'sugg') { st.pfView = 'plans'; tab = ''; }
  if (PL.editId) toast('Ruta actualitzada', 4000); else desatA(`Ruta desada a «${nC || 'Per fer'}»`, nC, l => { posaCarpeta([pl.id], l); renderPlans(); });
  openPlan(pl.id);
}
$('#dProf').addEventListener('click', e => { const b = e.target.closest('[data-p]'); if (!b) return; PL.prof = b.dataset.p; PL.sub = b.dataset.sub || ''; $('#dCami').blur(); if (PROFS[PL.prof].mode) PL.sport = PL.prof; ls.set('drawProf', PL.prof); ls.set('drawSub', PL.sub); plMira(); plObre(null); plannerStats(); });
/* La barra de dibuix: esport, desfer, perfil, més i desar. El que no fas servir a cada punt queda amagat i el mapa es veu gairebé sencer */
function plObre(k) { for (const [id, b] of [['dProf', 'dSport'], ['dMenu', 'dMore']]) { const on = k === id && $('#' + id).hidden; $('#' + id).hidden = !on; $('#' + b).setAttribute('aria-expanded', on); } }
$('#dSport').onclick = () => plObre('dProf'); $('#dMore').onclick = () => plObre('dMenu');
$('#dPerf').onclick = () => { const on = $('#dMes').hidden; plObre(null); $('#dMes').hidden = !on; $('#dPerf').setAttribute('aria-expanded', on); plannerStats(); nanses(); };
$('#dMeta').onclick = e => { if (!e.target.closest('button') && !$('#dPerf').disabled) $('#dPerf').click(); };
$('#dUndo').onclick = () => { if (PL.busy) return; desfa(); };
$('#dLoop').onclick = () => { plObre(null); if (PL.pts.length > 1 && !PL.busy) addPoint(L.latLng(PL.pts[0])); };
$('#dRev').onclick = () => { plObre(null); if (PL.pts.length < 2 || PL.busy) return; snap(); PL.pts = [...PL.pts].reverse(); PL.segs = [...PL.segs].reverse().map(s => ({...s, zona: null, c: [...s.c].reverse(), diff: [...s.diff].reverse()})); drawPlanner(); };
$('#dSave').onclick = () => savePlanner();
$('#dCami').onclick = () => { const D = ls.get('drawLl', {}); D[PL.prof] = !lliure(); ls.set('drawLl', D); plObre(null); tic(); plannerStats(); const u = PL.ultim, t = lliure() ? 'Ara la línia anirà recta' : 'Ara la línia seguirà els camins'; if (u && !PL.busy && PL.undo.length === u.n) toastB(t, 'Refés l\'últim canvi', () => { if (PL.ultim === u && !PL.busy) { desfa(); u.f(); } }, 5000); else toast(t, 2600); };
$('#dTorna').onclick = () => { plObre(null); if (PL.pts.length < 2 || PL.busy) return; snap(); PL.pts = [...PL.pts, ...PL.pts.slice(0, -1).reverse().map(p => [...p])]; PL.segs = [...PL.segs, ...[...PL.segs].reverse().map(s => ({...s, zona: null, c: [...s.c].reverse(), diff: [...(s.diff || [])].reverse()}))]; drawPlanner(); };
$('#dTreu').onclick = () => { plObre(null); descartaDibuix(); };
$('#dClose').onclick = tancaDibuix;

/* ---------- Strava: obrir el mateix lloc al seu heatmap ---------- */
/* Enllaços de fora: primer l'app, si la tens (Strava, meteoblue, Wikiloc, Google Maps, Instagram… o qualsevol que el sistema sàpiga que obre aquella adreça);
   si no, el navegador del mòbil, fora de l'app: l'app queda a part a les recents, tal com la tenies. */
const APPS = [[/^https:\/\/(www\.)?strava\.com\//, 'com.strava'], [/^https:\/\/([a-z]+\.)?meteoblue\.com\//, 'com.meteoblue.droid'], [/^https:\/\/([a-z]+\.)?wikiloc\.com\//, 'com.wikiloc.wikilocandroid'], [/^https:\/\/(www\.google\.[a-z.]+\/maps|maps\.google\.)/, 'com.google.android.apps.maps'], [/^https:\/\/([a-z]+\.)?waze\.com\//, 'com.waze'], [/^https:\/\/(www\.)?instagram\.com\//, 'com.instagram.android'], [/^https:\/\/([a-z-]+\.)?facebook\.com\//, 'com.facebook.katana'], [/^https:\/\/((www|m)\.)?(youtube\.com|youtu\.be)\//, 'com.google.android.youtube']];
const obreNav = async u => { const R = NATIVE && RASTRE(); if (!NATIVE) return void window.open(u, '_blank', 'noopener'); try { await R.obreFora({url: u}); } catch (e) { if (CapLaunch) CapLaunch.openUrl({url: u}).catch(() => {}); else window.open(u, '_blank'); } };
const tornaWeb = (t, u) => { const f = () => { if (document.hidden) return; document.removeEventListener('visibilitychange', f); toastB(t, 'Web', () => obreNav(u), 9000); }; setTimeout(() => document.addEventListener('visibilitychange', f), 300); };
async function obreWeb(u) {
  const mb = /^https:\/\/www\.meteoblue\.com\/.*\/((-?[\d.]+)N(-?[\d.]+)E\d*)$/.exec(u)?.slice(1), mbP = mb && `${mb[1]}, ${mb[2]}`;
  const R = NATIVE && RASTRE(), a = APPS.find(x => x[0].test(u)), heat = /^https:\/\/www\.strava\.com\/maps/.test(u); if (!R || !R.obreApp || !u.startsWith('https:')) return obreNav(u);
  try {
    const r = await R.obreApp({url: u, app: a ? a[1] : '', ...(heat ? {alt: ['https://www.strava.com/maps', 'strava://maps'], inici: true} : mb ? {alt: [`https://www.meteoblue.com/en/weather/week/${mb[0]}`, `geo:${mbP}?q=${mbP}`.replace(/ /g, '')], altLloc: true, inici: true, copia: mbP.replace(',', ''), avis: 'Punt copiat: enganxa\'l al cercador'} : {})});
    if (mb && r && r.com === 'app') return tornaWeb('Meteoblue no obre el punt exacte', u);
    // l'app de Strava no accepta el lloc del heatmap: en tornar, es pot veure a la web en el punt exacte
    if (heat && r && r.com === 'app') tornaWeb('L\'app de Strava no obre el lloc exacte', u);
  } catch (e) { obreNav(u); }
}
document.addEventListener('click', e => { const a = e.target.closest && e.target.closest('a[href^="https://"],a[href^="http://"]'); if (!a || !NATIVE || a.origin === location.origin) return; e.preventDefault(); obreWeb(a.href); });
const stravaHeatUrl = (la, lo, zz) => { const c = la == null ? map.getCenter() : {lat: la, lng: lo}, z = zz || Math.round(map.getZoom()); return `https://www.strava.com/maps/global-heatmap?sport=All&style=dark&terrain=false&labels=true&poi=false&cPhotos=false&gColor=hot&gOpacity=100#${z}/${c.lat.toFixed(5)}/${c.lng.toFixed(5)}`; };

/* ---------- neu, allaus i pendent d'una ruta per fer ---------- */
async function analyseTerrain(pl) {
  if (pl._terr && pl._terrDay === AV.ver) return pl._terr;
  pl._terrDay = AV.ver;
  const t = await ask('trek', {gid: 'plan:' + pl.id, mode: pl.mode});
  const r = await ask2('terrain', {lat: Array.from(t.lat), lon: Array.from(t.lon), brk: Array.from(t.brk)});
  pl._terr = r; if (r.falta >= .02 || !r.fi) pl._terrDay = -1;   // incomplet: es torna a calcular el proper cop
  return r;
}
function terrainHtml(pl) {
  if (pl.mode !== 'bici') u3Baixa(pl);
  const T = pl._terr, regs = AV.rings ? planZones(pl).map(x => x.r) : [], bici = pl.mode === 'bici';
  const av = regs.length ? `<ul class="avl">${regs.map(r => { const b = AV.data && AV.data[r.id], v = b ? b.max : -1; return `<li data-avr="${esc(r.id)}"><span class="lv" style="background:${v >= 0 ? AVC[v] : '#55606b'}">${v > 0 ? v : '–'}</span><div><div class="nm">${esc(r.name)}</div><div class="mt">${b ? esc([AVN[Math.max(0, v)], b.probs.map(p => p[0]).join(', ')].filter(Boolean).join(' · ')) : `Sense butlletí vàlid per ${avNom(AV.date || avDia(0))}`}</div></div><a class="bpal" href="${bpaUrl(bpaFor(r.id)[0], r.id) || '#'}" target="_blank" rel="noopener">BPA ↗</a></li>`; }).join('')}</ul><p class="hint">Butlletins per ${AV.date ? `${avNom(AV.date)}, ${fmtDate(AV.date)}` : '—'} (${[...new Set(regs.map(r => AV.data?.[r.id]?.src).filter(Boolean))].join(', ') || 'EAWS'}). Toca'n un per veure'l sencer.</p>` : `<p class="hint">${AV.rings ? 'Aquesta ruta no passa per cap zona amb butlletí d\'allaus.' : 'Carregant els butlletins…'}</p>`;
  const sl = !T ? '<p class="hint">Calculant el pendent del terreny…</p>' : `<div class="tstats"><div><b>${fmtN(T.cls[1] + T.cls[2] + T.cls[3], 1)}</b><small>km a més de 30°</small></div><div><b>${fmtN(T.cls[2] + T.cls[3], 1)}</b><small>km a més de 35°</small></div><div><b>${fmtN(T.max)}°</b><small>pendent màxim</small></div></div>
    ${T.falta >= .02 ? `<p><b>Falten dades del relleu de ${fmtN(T.falta, 1)} km</b> de la ruta: els números d'aquest apartat es queden curts. Connecta't o baixa el mapa de la ruta.</p>` : ''}${T.av && T.risk[2] >= .02 ? `<p><b>${fmtN(T.risk[2], 1)} km</b> passen per pendents d'allau (més de 30°) on <b>no tens butlletí vàlid</b> per ${avNom(AV.date)}.</p>` : ''}${T.av && AV.data && regs.some(r => AV.data[r.id]) ? `<p>Segons el butlletí per ${avNom(AV.date)}: <b style="color:#ff5b5b">${fmtN(T.risk[1], 1)} km</b> per terreny per sobre del límit de pendent i <b style="color:#ffa000">${fmtN(T.risk[0], 1)} km</b> a prop del límit. Només compta el terra que trepitges: mira també el vessant que tens a sobre, sobretot amb nivell 3 o més.</p>` : ''}
    ${T.cruxes.length ? '' : Math.round(T.max) > 35 ? '<p>Només algun tram molt curt passa de 35°.</p>' : '<p>Cap tram de la ruta passa per pendents de més de 35°.</p>'}
    <p class="hint">Pendent del terreny per on passa la ruta (${T.fi ? 'model d\'elevació d\'uns 13 m' : 'model d\'elevació de ~30 m, menys precís: connecta\'t per tenir el detallat'}: els passos curts i drets poden no sortir). Activa la capa «Pendent» per veure què tens a sobre.</p>`;
  let steep = '', steepS = '';
  if (st.trek && st.trek.id === 'plan:' + pl.id && st.trek.t.hasEle) {
    const B = pl.mode === 'bici', S = sections(st.trek.t.d, st.trek.t.ele, B), up = S.reduce((a, b) => (!a || b.g > a.g) ? b : a, null), dn = S.reduce((a, b) => (!a || b.g < a.g) ? b : a, null);
    steepS = [up && up.g > 1 ? `Pujada fins a ${pctT(up.g, B)}` : '', dn && dn.g < -1 ? `baixada fins a ${pctT(dn.g, B)}` : ''].filter(Boolean).join(' · ');
    if (up && up.g > 1) steep += `<p>Tram de més pujada: km ${fmtN(up.k0, 1)}–${fmtN(up.k1, 1)} · <i class="q" style="background:${gradeCol(up.g, B)}"></i><b>${pctT(up.g, B)}</b></p>`;
    if (dn && dn.g < -1) steep += `<p>Tram de més baixada: km ${fmtN(dn.k0, 1)}–${fmtN(dn.k1, 1)} · <i class="q" style="background:${gradeCol(dn.g, B)}"></i><b>${pctT(dn.g, B)}</b></p>`;
  }
  let dk = {}, fora = 0; if (pl._dif) { dk = pl._dif.km; fora = pl._dif.fora; } else for (const seg of (pl.draw && pl.draw.diff) || []) for (const [d, k] of seg) dk[k] = (dk[k] || 0) + d / 1000;
  const df = Object.keys(dk).length ? `<div class="ddiff big">${Object.entries(dk).filter(([, v]) => v >= .05).sort((a, b) => a[0] - b[0]).map(([k, v]) => `<span><i style="background:${(SACC[k] || SACC[0])[0]}"></i>${esc((SACC[k] || SACC[0])[1])}: ${fmtN(v, 1)} km</span>`).join('')}${fora >= .1 ? `<span><i style="background:#fff"></i>Fora de camí: ${fmtN(fora, 1)} km</span>` : ''}</div><p class="hint">Escala SAC dels camins d'OpenStreetMap${pl._dif ? ', del mapa que tens baixat' : ''}.</p>` : '';
  let wx = '';
  if (st.trek && st.trek.id === 'plan:' + pl.id) {
    const t = st.trek.t; let hi = 0; if (t.hasEle) for (let i = 1; i < t.ele.length; i++) if (t.ele[i] > t.ele[hi]) hi = i;
    const dos = (n, k) => `<p><b>${n}</b></p><div class="lnk dos">${enll(mbUrl(t.lat[k], t.lon[k], t.hasEle ? t.ele[k] : 0), '7 dies')}${enll(mbUrl(t.lat[k], t.lon[k], t.hasEle ? t.ele[k] : 0, 'multi'), 'Multimodel')}</div>`;
    wx = (t.hasEle && hi ? dos(`Meteoblue, punt més alt · ${fmtN(t.ele[hi])} m`, hi) : '') + dos('Meteoblue, inici' + (t.hasEle ? ` · ${fmtN(t.ele[0])} m` : ''), 0);
  }
  /* El que decideix, a dalt i en quatre peces: amb neu, les allaus, la neu, el temps i l'hora de sortir; sense, la pluja i el camí ocupen el lloc de les dues primeres.
     Cada peça obre el seu detall sencer a sota. La resta del terreny va en una sola fila. */
  const D = {}, S = [], G = '#1aa35a', TT = '#e08a00', R = '#e0453a', gris = '#6b7682', X = rxTres(pl), w = X.length ? rxTria(X) : null, mx = Math.max(0, ...Object.keys(dk).filter(k => +k >= 1 && +k <= 6 && dk[k] >= .05).map(Number)), baixes = [];
  if (!bici && bpaHiHa() && (!AV.rings || regs.length)) {
    const a = planAval(pl), pr = a && a.v > 0 ? (Q => Q.length > 1 ? `${Q[0]} +${Q.length - 1}` : Q[0] || '')([...new Set(a.b.probs.map(x => x[0]))]) : '';
    D.allaus = (regs.length ? avTabs() : '') + (a ? `<div class="avx">${avDet(a)}</div>` : '') + u3Html(pl) + (regs.length > 1 || !a ? av : '');
    S.push(['allaus', AV.date ? `Allaus ${avNom(AV.date)}` : 'Allaus', !AV.rings ? 'Mirant…' : a && a.v > 0 ? esc(AVN[a.v]) : a && a.v === 0 ? 'Sense neu' : '<span class="falta">Sense butlletí</span>', a && a.v > 0 ? a.falta.length ? '<span class="falta">Falta una part</span>' : esc(pr) : AV.rings && !(a && a.v === 0) ? 'No vol dir sense perill' : '', a && a.v > 0 ? AVC[a.v] : a && a.v === 0 ? G : gris]);
  }
  if (!bici && nvOn(pl) && nvToca(pl) && (nvTemps() || nvAlta(pl))) {
    if (nvTemps()) { const x = nvDe(pl); D.neu = nvDetall(pl); if (!x) S.push(['neu', 'Neu ara', '…', nvNo(pl), gris]); else { const [t, c] = nvTot(x), i = t.lastIndexOf(' · '); S.push(['neu', 'Neu ara', i > 0 ? t.slice(i + 3) : t, i > 0 ? t.slice(0, i) : x.dia ? nvFa(x.dia) : '', {r: R, t: TT, v: G}[c] || gris]); } }
    else baixes.push(filaOb('neu', UI.neu, 'Neu ara', nvResum(pl), '', nvDetall(pl)));   // de juliol a octubre, la neu només compta amunt de tot
  }
  D.temps = cimR(pl) ? rxDetall(pl) + wx : '';
  const cau = w && w.mm >= .1, h = w ? plouA(w) : 0, ve = w && w.v != null ? `${fmtN(w.v)} km/h` : '', quin = w ? rxNom(w.d).toLowerCase() : '', qm = cau ? quantCau(w).replace('<', '&lt;') : '';
  const temps = ['temps', w ? `Temps ${quin}` : 'El temps', w ? rxT(w) : '—', w ? [ve && (w.v >= 60 ? `<span class="falta">${ve}</span>` : ve), S.length > 1 && cau ? `${cauNeu(w) ? 'neva' : 'plou'}${h ? ` a les ${h}\u00a0h` : ''}` : w.s == null ? '' : solH(w.s) + ' de sol'].filter(Boolean).join(' · ') : rxNo().length > 20 ? navigator.onLine ? 'No disponible ara' : 'Sense connexió' : rxNo(), !w ? gris : w.v >= 60 ? R : w.v >= 40 || S.length > 1 && cau ? TT : G];
  const pluja = ['pluja', cau && cauNeu(w) ? 'Neva' : 'Pluja', !w ? '—' : !cau ? 'No en cau' : h ? `A les ${h}\u00a0h` : qm, !w ? '' : [w.p != null ? fmtN(w.p) + '\u00a0%' : '', cau && h ? qm : ''].filter(Boolean).join(' · '), !w ? gris : !cau ? (w.p >= 40 ? TT : G) : w.mm >= 3 && w.p >= 50 ? R : TT, 'temps'];
  const l = bici ? null : diaLim(pl); if (!bici && l) D.dia = diaDetall(pl);
  const dia = l && ['dia', l.h == null || l.h < 240 ? 'El teu dia' : `${l.d.c ? 'Surt' : 'Comença'}${l.d.n ? ' demà' : ''} abans de`, l.h == null ? 'No es fa fosc' : l.h < 240 ? '<span class="falta">Poca llum</span>' : dHm(l.h), l.pl && l.pl < l.d.fo ? `<span class="${l.be ? '' : 'falta'}">${cauNeu(l.w) ? 'neva' : 'plou'} a les ${l.pl / 60}\u00a0h</span>` : l.d.fo != null ? 'fosc ' + dHm(l.d.fo) : '', l.h == null ? G : l.h < 240 ? R : l.h < 480 || l.pl && l.pl < l.d.fo ? TT : G];
  D.cami = df; const cami = ['cami', 'Camí', mx ? 'T' + mx : df ? 'Sense dades' : 'Mirant…', mx ? SACC[mx][1].split(' · ')[1].replace(/^./, c => c.toUpperCase()) : df ? 'de dificultat' : '', mx ? SACC[mx][0] : gris];
  D.rampa = steep ? steep + escala(bici) : '';
  const rampa = bici && steepS ? ['rampa', 'Rampa', steepS.split(' · ')[0].replace(/^\D+/, ''), 'La més dreta', TT] : null, vent = ['vent', 'Vent', ve || '—', w && w.s != null ? solH(w.s) + ' de sol' : '', !w || w.v == null ? gris : w.v >= 50 ? R : w.v >= 30 ? TT : G, 'temps'];
  const P = (bici ? [temps, pluja, vent, rampa] : S.length > 1 ? [...S, temps, dia || cami] : S.length ? [S[0], temps, pluja, dia || cami] : [temps, pluja, cami, dia]).filter(Boolean), ob = P.find(t => t[0] === st.tl);
  const cap = P.length ? `<div class="tls">${P.map(([k, n, v, s, c]) => `<button type="button" class="tl${ob && ob[0] === k ? ' on' : ''}" data-tl="${k}" aria-expanded="${!!ob && ob[0] === k}" style="--c:${c}"><small>${n}</small><b>${v}</b><span>${s || '&nbsp;'}</span></button>`).join('')}</div>${ob ? `<div class="grp tld"><div class="fco">${D[ob[5] || ob[0]] || '<p class="hint">Encara no hi ha dades.</p>'}</div></div>` : ''}` : '';
  const curt = T && T.cls[2] + T.cls[3] < .05 && Math.round(T.max) > 35, tot = [!bici && (T ? [T.cls[2] + T.cls[3] >= .05 ? `${fmtN(T.cls[2] + T.cls[3], 1)} km a més de 35°` : curt ? 'Un tram curt a més de 35°' : '', `màxim ${fmtN(T.max)}°`] : pl._terrMal ? 'No s\'ha pogut calcular' : 'Calculant…'), mx ? `camí fins a T${mx}` : '', bici ? steepS : ''].flat().filter(Boolean).join(' · ');
  const cos = (bici ? '' : `<h4>Pendent del terreny</h4>${T || !pl._terrMal ? sl : `<p class="hint">No s'ha pogut calcular el pendent${navigator.onLine ? '' : ' sense connexió (baixa el mapa de la ruta per tenir-lo)'}.</p>`}`) + (steep ? `<h4>Pujades i baixades</h4>${steep}${escala(bici)}<p class="hint">Els colors són iguals a totes les rutes.</p>` : '') + (df ? `<h4>Dificultat dels camins</h4>${df}` : '');
  return `${cap}${pkHtml(pl)}<div class="grp">${cos ? filaOb('pendent', UI.pend, 'Terreny', tot, '', cos) : ''}${baixes.join('')}</div>`;
}
/* ---------- punts clau ----------
   Els que marques tu (on cal decidir, esperar-se…) i els trams de més de 35°. Seguint la ruta, avisa quan ets a 200 m d'un punt teu
   i, amb neu, dels trams on el butlletí avisa. Es desen amb la ruta: van al GPX, a la carpeta que envies i a la còpia. */
UI.band = ic('<path d="M6 21V4"/><path d="M6 4.500h11l-2.500 3.700 2.500 3.800H6"/>');
const PKN = () => ['Decidim', 'Ens esperem', 'Canvi de material', 'Pas delicat'], pkAv = (c, pl) => { const q = cruxAvis(c); return q || (menaDe(pl) === 'esqui' && nvTemps() ? ['', ''] : null); };
function pkDe(pl) {
  const k = JSON.stringify(pl.pk || []), P = pl._pkC && pl._pkC.k === k && pl._pkC.p === pl.polys ? pl._pkC.L : (() => { const R = nvPunts(pl), L = (pl.pk || []).map(x => { let b = null, m = 1e9; for (const q of R) { const d = hav(x.la, x.lo, q[0], q[1]); if (d < m) { m = d; b = q; } } return {u: 1, ...x, km: b ? b[3] / 1000 : 0, el: b && b[2] ? b[2] : null}; }); pl._pkC = {k, p: pl.polys, L}; return L; })();
  const T = pl._terr, C = T && T.cruxes ? T.cruxes.map((c, i) => ({c: i + 1, x: c, la: c.lat, lo: c.lon, km: c.k0})) : [];
  return [...P, ...C].sort((a, b) => a.km - b.km);
}
const pkCrux = (c, i) => { const q = cruxAvis(c); return `<li data-crux="${c.lat},${c.lon}"><i class="${q && q[1] === 'r' ? 'r' : ''}">${i}</i><div><b>Pendent de ${fmtN(c.max)}°, cara ${caraDe(c)}</b><small>km ${fmtN(c.k0, 1)}${c.k1 - c.k0 >= .1 ? '–' + fmtN(c.k1, 1) : ''}${c.el != null ? ` · ${fmtN(Math.round(c.el / 10) * 10)} m` : ''}${q ? ` · <span class="${q[1] === 'r' ? 'falta' : 'cxt'}">${esc(q[0].toLowerCase())}${q[1] === 't' ? ` des de ${fmtN(q[2])} m` : ''}</span>` : ''}</small></div></li>`; };
function pkHtml(pl) {
  const L = pkDe(pl), O = obProp(pl), C = L.filter(x => !x.u), av = C.filter(x => cruxAvis(x.x)), pes = x => { const q = cruxAvis(x.x); return (q ? q[1] === 'r' ? 200 : 100 : 0) + x.x.max; }, tots = st.pkT === pl.id || C.length < 5, V = new Set(tots ? C : [...C].sort((a, b) => pes(b) - pes(a)).slice(0, 3));
  const li = x => x.u ? `<li data-pkv="${+x.la},${+x.lo}"><i class="u">${UI.band}</i><div><b>${esc(x.n)}</b><small>km ${fmtN(x.km, 1)}${x.el ? ` · ${fmtN(Math.round(x.el / 10) * 10)} m` : ''}</small></div><button type="button" class="gnx" data-pkx="${esc(x.id)}" aria-label="Treu el punt ${esc(x.n)}">✕</button></li>` : pkCrux(x.x, x.c);
  return `<div class="grp pkb"><div class="pkh"><b>Punts clau</b><button type="button" data-pkn>${UI.mes}Marca'n un</button></div>${L.length || O.length ? `<ul class="pks">${L.filter(x => x.u || V.has(x)).map(li).join('')}${O.map(o => `<li data-obv="${esc(o.id)}"><i class="o ${OBK[o.k][1]}">${UI.ull}</i><div><b>${OBK[o.k][0]}</b><small>Vist ${obFa(o)}</small></div></li>`).join('')}</ul>${tots ? '' : `<button type="button" class="pkt" data-pkt>Tots els trams de més de 35° (${C.length})</button>`}${av.length ? '<p class="hint">En vermell, on avisa el butlletí. En taronja, a menys de 100 m de desnivell.</p>' : ''}` : `<p class="hint">Marca on caldrà decidir i t'avisarà quan hi arribis.</p>`}</div>`;
}
// els punts teus, al mapa: amb la ruta oberta o la que segueixes
const pkPosa = (pl, capa) => { for (const x of pl && pl.pk || []) L.marker([x.la, x.lo], {icon: L.divIcon({className: 'pkm', html: UI.band, iconSize: [30, 30], iconAnchor: [15, 15]}), zIndexOffset: 700, keyboard: false}).bindTooltip(esc(x.n), {direction: 'top', offset: [0, -14]}).addTo(capa); };
const clauPinta = pl => { if (st.plan !== pl.id) return; showPlanOnMap(pl, true); if ($('#terrBox')) $('#terrBox').innerHTML = terrainHtml(pl); };
// tocar la ruta per triar el lloc
function pkTria(pl) {
  if (pkTria.fi) pkTria.fi(); if (!ample()) setSheet('peek'); let e = $('#pkTr'), d = null; if (!e) { e = document.createElement('div'); e.id = 'pkTr'; document.body.append(e); } e.innerHTML = '<span>Toca la ruta on vols el punt</span><button type="button">Cancel·la</button>'; e.hidden = false;
  const m = $('#map'), a = ev => { d = [ev.clientX, ev.clientY]; }, b = ev => {
    if (!d || Math.hypot(ev.clientX - d[0], ev.clientY - d[1]) > 10) return; ev.stopPropagation(); ev.preventDefault(); const c = map.mouseEventToContainerPoint(ev); let q = null, n = 45; for (const r of nvPunts(pl)) { const p = map.latLngToContainerPoint([r[0], r[1]]), h = Math.hypot(p.x - c.x, p.y - c.y); if (h < n) { n = h; q = r; } }
    if (!q) return toast('Toca a sobre de la ruta', 2500); fi(); pkNom(pl, q);
  }, fi = () => { e.hidden = true; m.removeEventListener('pointerdown', a, true); m.removeEventListener('click', b, true); pkTria.fi = null; }; pkTria.fi = fi;
  m.addEventListener('pointerdown', a, true); m.addEventListener('click', b, true); e.querySelector('button').onclick = () => { fi(); if (!ample()) setSheet('mig'); };
}
function pkNom(pl, q) {
  const e = $('#openAs'), k = $('#openAs .card'), torna = () => { if (st.plan === pl.id && !ample()) setSheet('mig'); }; k.onsubmit = null;
  k.innerHTML = `<b>Punt clau</b><p>${q[2] ? fmtN(Math.round(q[2] / 10) * 10) + ' m · ' : ''}km ${fmtN(q[3] / 1000, 1)}</p><div class="pkc">${PKN().map(n => `<button type="button" class="btn">${n}</button>`).join('')}</div><form><div class="field"><input id="pkT" maxlength="60" placeholder="O escriu-ho tu" autocomplete="off" aria-label="Nom del punt"></div><button class="btn primary block" type="submit">Desa</button></form><button type="button" class="btn ghost block" data-oa="no">Cancel·la</button>`;
  const desa = async n => { n = n.trim(); if (!n) return toast('Escriu què hi passa', 2000); e.hidden = true; pl.pk = [...(pl.pk || []), {id: newId(), la: +q[0].toFixed(6), lo: +q[1].toFixed(6), n}]; await savePlans(); torna(); clauPinta(pl); };
  k.querySelectorAll('.pkc .btn').forEach(b => { b.onclick = ev => { ev.stopPropagation(); tic(); desa(b.textContent); }; }); k.querySelector('form').onsubmit = ev => { ev.preventDefault(); desa($('#pkT').value); }; e.hidden = false;
}
async function pkTreu(pl, id) { const v = pl.pk; pl.pk = v.filter(x => x.id !== id); const p = async () => { await savePlans(); clauPinta(pl); }; await p(); toastDesfes('Punt tret', () => { pl.pk = v; p(); }); }
/* seguint la ruta: [lat, lon, nom]. Avisa a 200 m i no hi torna fins que te n'has allunyat 500 */
const pkAvisos = id => { const pl = planById(id); return pl ? pkDe(pl).flatMap(x => x.u ? [[x.la, x.lo, x.n]] : pkAv(x.x, pl) ? [[x.la, x.lo, `Pendent de ${fmtN(x.x.max)}°, cara ${caraDe(x.x)}`]] : []) : []; };
function pkMira(F, la, lo) {
  if (F.lliure || F.est !== 'grava') return; const pl = planById(F.id), k = pl ? JSON.stringify(pl.pk || []) + (pl._terr ? 1 : 0) : ''; if (F.pkK !== k) { const v = new Map((F.pkL || []).map(x => [x.k, x.a])); F.pkK = k; F.pkL = pkAvisos(F.id).map(x => ({p: x, k: x.join(), a: v.get(x.join()) || 0})); const n = JSON.stringify(F.pkL.map(x => x.p)); if (F.nat && pl && pl._terr && F.pkN !== n) { F.pkN = n; RASTRE().canvia({punts: F.pkL.map(x => x.p)}).catch(() => {}); } }
  let bo = null; for (const x of F.pkL) { const d = hav(la, lo, x.p[0], x.p[1]); x.d = d; if (x.a && d > 500) x.a = x.x = 0; if (!x.a && d <= 200) { x.a = Date.now(); if (!F.nat) avisPunt(); } if (x.a && !x.x) { x.m = Math.min(x.m ?? 1e9, d); if (d > x.m + 70) { x.x = 1; x.m = null; } else if (!bo || d < bo.d) bo = x; } } F.pkA = bo;
}
function avisPunt() { if (navigator.vibrate) navigator.vibrate([200, 120, 200]); if (!ls.get('avisos', true)) return; try { const A = st.audio = st.audio || new AudioContext(); [740, 740].forEach((f, k) => { const o = A.createOscillator(), g = A.createGain(), t = A.currentTime + k * .3; o.frequency.value = f; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.5, t + .02); g.gain.linearRampToValueAtTime(0, t + .2); o.connect(g).connect(A.destination); o.start(t); o.stop(t + .22); }); } catch (e) {} }
$('#fBan').addEventListener('click', e => { if (!e.target.closest('[data-pkok]')) return; const F = st.follow; if (F && F.pkA) { F.pkA.x = 1; F.pkA.m = null; F.pkA = null; tic(); updateFollowUI(); } });
/* ---------- què has vist ----------
   Apunts de camp amb el lloc, l'altitud i l'orientació del pendent. Es queden al mòbil (la foto també) i es poden enviar. */
const OBK = {allau: ['Allau recent', 'r'], esq: ['Esquerdes a la neu', 'r'], sot: ['Sotrac de la neu', 'r'], vent: ['Neu ventada', 't'], hum: ['Neu humida', 't'], gla: ['Pas glaçat', 't'], bona: ['Bona neu', 'v'], pedra: ['Cauen pedres', 'r'], tall: ['Camí tallat', 'r'], perd: ['Camí perdut', 't'], cong: ['Congesta dura', 't'], riu: ['Riu difícil', 't'], aigua: ['Font amb aigua', 'v'], seca: ['Font seca', 't'], altre: ['Altra cosa', 'z']};
const OBN = ['allau', 'esq', 'sot', 'vent', 'hum', 'gla', 'bona', 'altre'], OBE = ['pedra', 'tall', 'perd', 'cong', 'riu', 'aigua', 'seca', 'altre'], OB = {L: [], ly: L.layerGroup().addTo(map)};
const obDies = o => ['aigua', 'seca', 'tall', 'perd'].includes(o.k) ? 365 : 14, obFa = o => { const n = Math.round((new Date(avDia(0) + 'T12:00') - new Date(ymd(new Date(o.at)) + 'T12:00')) / 864e5); return n <= 0 ? `avui a les ${fmtHm(new Date(o.at))}` : n === 1 ? 'ahir' : `fa ${n} dies`; };
const obOn = o => [o.el != null ? `${fmtN(o.el)} m` : '', o.sl >= 8 ? `cara ${ORN[Math.round(o.as / 45) % 8]}, ${fmtN(o.sl)}°` : ''].filter(Boolean).join(' · ');
const obDesa = () => { DB.set('obs', OB.L).catch(() => {}); obPinta(); };
const obBo = o => o && OBK[o.k] && isFinite(o.la) && isFinite(o.lo) && isFinite(o.at) && /^\w+$/.test(o.id);
OB.llest = DB.get('obs').then(l => { if (Array.isArray(l)) { OB.L = l.filter(obBo); obPinta(); st.dirty.ajustos = true; } }).catch(() => {});
// d'una còpia: només s'hi afegeix el que no hi és
async function obTorna(l, F) { await OB.llest; const T = new Set(OB.L.map(o => o.id)); for (const o of l) if (obBo(o) && !T.has(o.id)) { const f = F && F[o.id], b = typeof f === 'string' && /^data:image\/jpeg;base64,[\w+/=]+$/.test(f); if (b) await DB.set('obsf:' + o.id, f).catch(() => {}); OB.L.push({id: o.id, la: +o.la, lo: +o.lo, at: +o.at, k: o.k, tx: String(o.tx || '').slice(0, 300), ...(isFinite(o.el) && o.el != null ? {el: +o.el, sl: +o.sl || 0, as: +o.as || 0} : {}), ...(b ? {f: 1} : {})}); } OB.L.sort((a, b) => b.at - a.at); obDesa(); }
function obPinta() { OB.ly.clearLayers(); for (const o of OB.L) if (Date.now() - o.at < obDies(o) * 864e5) L.marker([o.la, o.lo], {icon: L.divIcon({className: 'obm ' + OBK[o.k][1], html: UI.ull, iconSize: [30, 30]}), zIndexOffset: 650, keyboard: false}).on('click', () => obVeu(o)).addTo(OB.ly); }
// les d'aquests dies, a menys d'1 km de la ruta
const obProp = pl => { const L_ = OB.L.filter(o => Date.now() - o.at < obDies(o) * 864e5); if (!L_.length) return []; const R = nvPunts(pl).filter((q, i) => i % 4 === 0); return L_.filter(o => R.some(q => hav(o.la, o.lo, q[0], q[1]) < 1000)).slice(0, 5); };
async function obVeu(o) {
  map.closePopup(); const el = document.createElement('div'); el.className = 'pp obp'; el.innerHTML = `<h3>${OBK[o.k][0]}</h3><p class="sub">${[obFa(o), obOn(o)].filter(Boolean).join(' · ')}</p>${o.tx ? `<p>${esc(o.tx)}</p>` : ''}<div class="obf"></div><div class="jb"><button type="button" class="btn primary" data-e>Envia</button><button type="button" class="btn perill" data-x>Esborra</button></div>`;
  const p = L.popup({minWidth: 220, maxWidth: 280, offset: [0, -8], closeButton: false, autoPanPaddingTopLeft: [12, 84], autoPanPaddingBottomRight: [12, 12]}).setLatLng([o.la, o.lo]).setContent(el), f = o.f ? await DB.get('obsf:' + o.id).catch(() => null) : null; if (f) el.querySelector('.obf').innerHTML = `<img src="${f}" alt="">`; p.openOn(map);
  el.querySelector('[data-e]').onclick = () => obEnvia(o, f); el.querySelector('[data-x]').onclick = () => { const v = OB.L; OB.L = v.filter(x => x !== o); obDesa(); map.closePopup(); const t = setTimeout(() => { if (o.f) DB.set('obsf:' + o.id, null).catch(() => {}); }, 7000); toastDesfes('Esborrat', () => { clearTimeout(t); OB.L = v; obDesa(); }); };
}
async function obEnvia(o, f) {
  const text = `${OBK[o.k][0]}${o.tx ? ': ' + o.tx : ''}\n${[obOn(o), fmtDate(ymd(new Date(o.at))) + ' ' + fmtHm(new Date(o.at))].filter(Boolean).join(' · ')}\nhttps://www.google.com/maps?q=${o.la.toFixed(5)},${o.lo.toFixed(5)}`;
  try {
    if (f && NATIVE) { const b = await (await fetch(f)).blob(), {uri} = await desaFitxer(b, `vist-${o.id}.jpg`); return await PLUG('Share').share({text, files: [uri]}); } if (NATIVE) return await PLUG('Share').share({text});
    const F = f ? [new File([await (await fetch(f)).blob()], 'vist.jpg', {type: 'image/jpeg'})] : null; if (F && navigator.canShare && navigator.canShare({files: F})) return await navigator.share({text, files: F}); if (navigator.share) return await navigator.share({text}); await navigator.clipboard.writeText(text); toast('Copiat', 2000);
  } catch (e) {}
}
// altitud, pendent i orientació del lloc, amb quatre punts al voltant
async function obTerreny(la, lo) { try { const a = 25 / 110540, b = 25 / (111320 * Math.cos(la * Math.PI / 180)), e = await ask2('ele', {pts: [[la, lo], [la + a, lo], [la - a, lo], [la, lo + b], [la, lo - b]]}); if (!e || !(e[0] > -100)) return {}; const n = (e[1] - e[2]) / 50, x = (e[3] - e[4]) / 50; return {el: Math.round(e[0]), sl: Math.round(Math.atan(Math.hypot(n, x)) * 180 / Math.PI), as: Math.round((Math.atan2(-x, -n) * 180 / Math.PI + 360) % 360)}; } catch (e) { return {}; } }
const obFoto = async f => { const b = await createImageBitmap(f, {imageOrientation: 'from-image'}), k = Math.min(1, 1400 / Math.max(b.width, b.height)), c = document.createElement('canvas'); c.width = Math.round(b.width * k); c.height = Math.round(b.height * k); c.getContext('2d').drawImage(b, 0, 0, c.width, c.height); b.close && b.close(); return c.toDataURL('image/jpeg', .78); };
function obObre(la, lo) {
  const e = $('#openAs'), k = $('#openAs .card'), o = {id: newId(), la: +la.toFixed(6), lo: +lo.toFixed(6), at: Date.now(), k: '', tx: ''}; let foto = null, K = null; k.onsubmit = null; map.closePopup();
  const neu = () => nvTemps() || o.el > 2700, pinta = () => { K = neu() ? OBN : OBE; k.querySelector('.obk').innerHTML = K.map(q => `<button type="button" class="btn ${OBK[q][1]}${o.k === q ? ' on' : ''}" data-k="${q}" aria-pressed="${o.k === q}">${OBK[q][0]}</button>`).join(''); k.querySelector('.obs').textContent = [obOn(o), fmtHm(new Date(o.at))].filter(Boolean).join(' · '); };
  k.innerHTML = `<b>Què has vist?</b><p class="obs"></p><div class="obk"></div><textarea rows="2" maxlength="300" placeholder="Una nota, si vols" aria-label="Nota"></textarea><div class="gnb"><label class="btn obft"><span>Foto</span><input type="file" accept="image/*" hidden></label><button type="button" class="btn primary" data-d>Desa</button></div><button type="button" class="btn ghost block" data-oa="no">Cancel·la</button>`; pinta(); e.hidden = false;
  obTerreny(la, lo).then(t => { Object.assign(o, t); if (!e.hidden && k.querySelector('.obk')) pinta(); });
  k.querySelector('.obk').onclick = ev => { ev.stopPropagation(); const b = ev.target.closest('[data-k]'); if (!b) return; tic(); o.k = b.dataset.k; pinta(); };
  k.querySelector('input').onchange = async ev => { const f = ev.target.files[0]; ev.target.value = ''; if (!f) return; try { foto = await obFoto(f); k.querySelector('.obft').classList.add('on'); k.querySelector('.obft span').textContent = 'Foto ✓'; } catch (x) { toast('No s\'ha pogut obrir la foto', 3000); } };
  k.querySelector('[data-d]').onclick = async ev => { ev.stopPropagation(); if (!o.k) return toast('Tria què has vist', 2000); o.tx = k.querySelector('textarea').value.trim(); if (foto) { o.f = 1; await DB.set('obsf:' + o.id, foto).catch(() => { o.f = 0; }); } OB.L.unshift(o); e.hidden = true; obDesa(); st.dirty.ajustos = true; toastB('Apuntat al mapa', 'Envia', () => obEnvia(o, foto), 5000); };
}
const obLlista = () => `<div class="sec"><p>${OB.L.length ? 'El que has apuntat a la muntanya. Al mapa hi surt dues setmanes; les fonts i els camins, un any.' : `Seguint una ruta, toca l'ull. També des del punt blau del mapa.`}</p></div>${OB.L.length ? `<ul class="list obl">${OB.L.map(o => `<li data-obv="${esc(o.id)}"><i class="o ${OBK[o.k][1]}">${UI.ull}</i><div><div class="nm">${OBK[o.k][0]}</div><div class="mt">${[obFa(o), obOn(o), o.f ? 'foto' : ''].filter(Boolean).join(' · ')}${o.tx ? '<br>' + esc(o.tx) : ''}</div></div></li>`).join('')}</ul>` : ''}`;
const obVes = id => { const o = OB.L.find(x => x.id === id); if (!o) return; if (!ample()) setSheet('peek'); map.setView([o.la, o.lo], Math.max(15, map.getZoom()), {animate: false}); obVeu(o); };
document.addEventListener('click', e => { const b = e.target.closest('[data-obv]'); if (b) { tic(); obVes(b.dataset.obv); } });
/* ---------- ritme del grup, i previst i real ----------
   pl.gr: quantes vegades el teu temps. Canvia la durada, l'hora de sortir, la de girar cua i el full de ruta. */
const grDe = p => p && p.gr > 1 ? p.gr : 1, grTx = g => g > 1 ? `+${Math.round((g - 1) * 100)}\u00a0%` : 'El meu', PV = () => ls.get('pvr', {});
const tempsPl = p => { const k = menaDe(p), g = grDe(p); return forquilla(hoursFor(p.km, p.up || 0, k) * g, quinR(p.km, p.up || 0, k)) + (g > 1 ? ` · grup ${grTx(g)}` : ''); };
const grHtml = p => { const u = ls.get('grUlt', 0), O = [...new Set([1, 1.15, 1.3, 1.5, ...(u > 1 ? [u] : []), grDe(p)])].sort((a, b) => a - b); return `<div class="gpr"><span>Ritme del grup</span><div class="gpc">${O.map(g => `<button type="button" data-gr="${g}" class="${g === grDe(p) ? 'on' : ''}" aria-pressed="${g === grDe(p)}">${grTx(g)}</button>`).join('')}</div>${u > 1 ? `<p class="hint">${grTx(u)}: com vau anar l'última vegada.</p>` : ''}</div>`; };
async function grPosa(p, g) { if (g > 1) p.gr = g; else delete p.gr; delete p._dia; await savePlans(); if (st.plan === p.id) renderPlan(p); }
// en acabar: el que deia l'app abans de sortir contra el que ha estat
function pvFes(F) {
  if (!F || F.lliure || !F.rec.length || !F.t.lat.length) return null; const n = F.t.lat.length - 1, D = F.t.d[n] || 0, up = F.up[n] || 0, dn = F.dn[n] || 0; if (!D || F.recKm < D * .7 || F.recKm > D * 1.6 || F.mou < 900) return null;
  const k = quinR(D, up, F.sub), g = F.gr || 1, h = hoursFor(D, up, F.sub, dn) * g, jo = hoursFor(F.recKm, F.recUp, F.sub, F.recDn), [a, b] = marge(k); return {d: today(), n: F.name.slice(0, 80), gr: g, h, t: h * parades(k), a, b, k, km: D, up: Math.round(up), rt: durF(F), rm: F.mou / 3600, rkm: F.recKm, rup: F.recUp, f: jo > .2 ? F.mou / 3600 / jo : 1};
}
function pvDesa(id, x) { const L = {...PV(), [id]: x}, K = Object.keys(L); for (const k of K.slice(0, Math.max(0, K.length - 300))) delete L[k]; ls.set('pvr', L); }
function pvObre(x) {
  const e = $('#openAs'), k = $('#openAs .card'), q = x.rt / x.t, fi = q < x.a - .02 ? `Un ${Math.round((1 - q) * 100)} % més ràpid que el previst.` : q > x.b + .02 ? `Un ${Math.round((q - 1) * 100)} % més lent que el previst.` : 'Dins del previst.', f = Math.min(2, Math.round(x.f * 20) / 20), T = [['Temps amb parades', forquilla(x.t, x.k), fmtDur(x.rt)], ['En moviment', forquilla(x.h, x.k), fmtDur(x.rm)], ['Distància', fmtN(x.km, 1) + ' km', fmtN(x.rkm, 1) + ' km'], ['Pujada', fmtN(x.up) + ' m', fmtN(x.rup) + ' m']];
  k.onsubmit = null; k.innerHTML = `<b>Previst i real</b><p>${fi}</p><table class="pvt"><tr><th></th><th>Previst</th><th>Real</th></tr>${T.map(([n, a, b]) => `<tr><th>${n}</th><td>${a}</td><td><b>${b}</b></td></tr>`).join('')}</table>${x.gr > 1 && f > 1 && f !== ls.get('grUlt', 0) ? `<p>El grup ha trigat un ${Math.round((f - 1) * 100)} % més que tu sol.</p><button type="button" class="btn block" data-pvg>Guarda'l per a la pròxima</button>` : x.gr > 1 ? '' : `<p class="hint">El teu ritme ja s'ajusta sol amb cada sortida.</p>`}<button type="button" class="btn primary block" data-oa="no">Fet</button>`;
  const b = k.querySelector('[data-pvg]'); if (b) b.onclick = ev => { ev.stopPropagation(); tic(); ls.set('grUlt', f); e.hidden = true; toast('Sortirà a «Ritme del grup»', 3000); }; e.hidden = false;
}
/* ---------- full de ruta ----------
   La ruta per trams: als teus punts clau, als cims i colls i al punt més alt. Rumbs respecte del nord geogràfic. */
function frTrams(p, t_) {
  const P = nvPunts(p), n = P.length - 1; if (n < 3) return null; let top = 0; for (let i = 1; i <= n; i++) if (P[i][2] > P[top][2]) top = i; const prop = (la, lo) => { let b = 0, m = 1e9; P.forEach((q, i) => { const d = hav(la, lo, q[0], q[1]); if (d < m) { m = d; b = i; } }); return b; }, akm = km => { let i = 0; while (i < n && P[i][3] / 1000 < km) i++; return i; };
  const C = [{i: 0, p: 9, n: 'Inici'}, {i: n, p: 9, n: hav(P[0][0], P[0][1], P[n][0], P[n][1]) < 400 ? 'Inici' : 'Final'}]; for (const x of p.pk || []) C.push({i: prop(x.la, x.lo), p: 8, n: x.n, k: 1});
  const T = t_ || (st.trek && st.trek.id === 'plan:' + p.id ? st.trek.t : null); for (const x of T ? T.peaks : []) { const q = st.pts.get(x.id); if (q && q.name && significant(q)) C.push({i: akm(x.km), p: q.k === 'p' ? 6 : 5, n: q.name}); } if (top > 0 && top < n) C.push({i: top, p: 4, n: 'Punt més alt'});
  const Q = []; for (const c of C.sort((a, b) => b.p - a.p)) if (!Q.some(q => Math.abs(P[q.i][3] - P[c.i][3]) < (c.p === 8 ? 60 : 300))) Q.push(c); Q.sort((a, b) => a.i - b.i);
  // els trams massa llargs es parteixen, amb l'altitud com a nom
  const R = [Q[0]]; for (let j = 1; j < Q.length; j++) { const a = Q[j - 1].i, b = Q[j].i, m = Math.min(6, Math.ceil(Math.max((P[b][3] - P[a][3]) / 3500, Math.abs(P[b][2] - P[a][2]) / 500))); for (let z = 1; z < m; z++) { const i = akm((P[a][3] + (P[b][3] - P[a][3]) * z / m) / 1000); if (i > a && i < b) R.push({i, n: '', p: 0}); } R.push(Q[j]); }
  const k = quinR(p.km, p.up || 0, menaDe(p)), X = (p._terr && p._terr.cruxes) || [], L = []; let s = 0;
  for (let j = 1; j < R.length; j++) { const a = R[j - 1].i, b = R[j].i; let up = 0, dn = 0, r = P[a][2]; for (let i = a + 1; i <= b; i++) { const e = P[i][2]; if (e - r > 5) { up += e - r; r = e; } else if (r - e > 5) { dn += r - e; r = e; } } const km = (P[b][3] - P[a][3]) / 1000, h = hoursFor(km, up, k, dn), g = rumbA(P[a][0], P[a][1], P[b][0], P[b][1]), rec = hav(P[a][0], P[a][1], P[b][0], P[b][1]) / 1000 / (km || 1); s += h;
    L.push({n: R[j].n, k: R[j].k, el: P[b][2], km, up, dn, h, g: Math.round(g / 5) * 5 % 360, torta: rec < .6, max: Math.max(0, ...X.filter(c => c.k0 >= P[a][3] / 1000 - .05 && c.k0 < P[b][3] / 1000).map(c => c.max)), i: b}); }
  // les mateixes hores que «El teu dia»: fins a dalt i, després, la baixada
  const d = diaDe(p), D = diaRuta(p), tot = D.h, dalt = L.findIndex(l => l.i >= top), su = L.slice(0, dalt + 1).reduce((a, l) => a + l.h, 0), par = D.cim && dalt >= 0 && dalt < L.length - 1 && Math.abs(P[L[dalt].i][3] - P[top][3]) < 400; let t = d ? d.s + d.c : 480; const t0 = t; L.forEach((l, i) => { l.m = !par ? l.h / (s || 1) * tot : i <= dalt ? l.h / (su || 1) * D.cim : l.h / (s - su || 1) * (tot - D.cim); t += l.m; l.t = d5(t); }); return {P, L, d, t0, tot, el0: P[0][2]};
}
const frRumb = l => `${l.torta ? '~' : ''}${ORN[Math.round(l.g / 45) % 8]} ${l.g}°`, frNom = l => l.n || `${fmtN(Math.round(l.el / 10) * 10)} m`, frMin = m => fmtDur(Math.max(5, d5(m)) / 60);
// el que cal saber aquell dia, en línies
function frDades(p, R) {
  const d = R.d, dia = d ? avDia(d.n) : avDia(0), O = [], a = menaDe(p) === 'bici' || !bpaHiHa() ? null : planAval(p), w = rxTres(p).find(x => x.d === dia), c = cxInici(p), reg = c && regionAt(c[0], c[1]), pais = reg ? String(reg.r.id).slice(0, 2) : '';
  if (d) O.push(['Hora de sortir', `${d.c ? `${dHm(d.s)} · comenceu a les ${dHm(d5(R.t0))}` : dHm(d.s)}`]); if (d && d.fo != null) { if (d.cim) O.push(['Girar cua', `per tornar amb llum, a les ${dHm(d5(d.fo - 60 - (d.h - d.cim), Math.floor))}`]); O.push(['Es fa fosc', dHm(d.fo)]); }
  if (a && a.v > 0 && AV.date) O.push([`Allaus ${avNom(AV.date)}`, `${AVN[a.v]}${a.b.probs.length ? ' · ' + ambI([...new Set(a.b.probs.map(x => x[0].toLowerCase()))].slice(0, 3)) : ''}`]);
  if (w) O.push([`Temps ${rxNom(w.d).toLowerCase()}`, [rxT(w), w.v != null && `${fmtN(w.v)} km/h`, w.mm >= .1 ? `${cauNeu(w) ? 'neva' : 'plou'}${plouA(w) ? ` a les ${plouA(w)} h` : ''}` : 'no plou'].filter(Boolean).join(' · ')]);
  if (c) O.push(['On comença', `${c[0].toFixed(5)}, ${c[1].toFixed(5)}`]); O.push(['Emergències', pais === 'AT' ? '112 · rescat de muntanya: 140' : pais === 'CH' ? '112 · Rega: 1414 (al Valais, 144)' : '112']); return {O, dia};
}
function frHtml(p) {
  const R = frTrams(p); if (!R) return ''; const {O, dia} = frDades(p, R), f = p.fr || {};
  return `<div class="rcap"><button class="back" type="button" data-frx aria-label="Torna a la ruta">‹</button><div class="rth"><h2>Full de ruta</h2><p>${esc(p.name)} · ${fmtDate(dia)}</p></div></div>
    <div class="row2 frb"><button type="button" class="btn primary" data-frpdf>${UI.gpx}Envia el PDF</button><button type="button" class="btn" data-frwa>${UI.comparteix}Missatge</button></div>
    <div class="grp frg"><ul class="frt"><li><div><b>Inici</b><small>${fmtN(Math.round(R.el0 / 10) * 10)} m</small></div><span>${dHm(d5(R.t0))}</span></li>${R.L.map(l => `<li><p>${[fmtN(l.km, 1) + ' km', l.up >= 10 && '↑ ' + fmtN(Math.round(l.up / 10) * 10), l.dn >= 10 && '↓ ' + fmtN(Math.round(l.dn / 10) * 10), frRumb(l), frMin(l.m)].filter(Boolean).join(' · ')}${l.max >= 35 ? ` · <span class="falta">${fmtN(l.max)}°</span>` : ''}</p><div><b>${l.k ? UI.band : ''}${esc(frNom(l))}</b>${l.n ? `<small>${fmtN(Math.round(l.el / 10) * 10)} m</small>` : ''}</div><span>${dHm(l.t)}</span></li>`).join('')}</ul></div>
    <div class="grp frg"><dl class="frd">${O.map(([a, b]) => `<dt>${a}</dt><dd>${esc(b)}</dd>`).join('')}</dl></div>
    <div class="grp frg">${grHtml(p)}<label class="frn"><span>Persones</span><input id="frN" type="number" inputmode="numeric" min="1" max="99" value="${f.n || ''}" placeholder="—"></label><label class="frl"><span>Notes per al full</span><textarea id="frT" rows="3" maxlength="600" placeholder="Telèfons, material, pla B…">${esc(f.tx || '')}</textarea></label></div>
    <p class="hint">Hores amb parades curtes. Rumbs en línia recta, respecte del nord geogràfic; amb «~», el camí fa molta volta.</p>`;
}
// A4 dibuixat al mòbil: no surt res cap a fora fins que l'envies
async function frPdf(p) {
  const R = frTrams(p), {O, dia} = frDades(p, R), f = p.fr || {}, W = 1240, H = 1754, M = 84, FT = (w, s, c) => `${w} ${s}px ${c ? '"Barlow Condensed"' : 'Barlow'}, system-ui, sans-serif`; await Promise.all([document.fonts.load(FT(700, 40, 1)), document.fonts.load(FT(600, 24)), document.fonts.load(FT(400, 24)), document.fonts.load(FT(700, 24))]).catch(() => {}); const full = []; let x, y;
  const nou = () => { const c = document.createElement('canvas'); c.width = W; c.height = H; x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, W, H); x.textBaseline = 'alphabetic'; full.push(c); y = M; }, t = (s, a, b, fo, col = '#11181e', al = 'left') => { x.font = fo; x.fillStyle = col; x.textAlign = al; x.fillText(s, a, b); }, parteix = (s, w, fo) => { x.font = fo; const O_ = []; for (const l of String(s).split('\n')) { let c = ''; for (const m of l.split(/\s+/)) { const q = c ? c + ' ' + m : m; if (c && x.measureText(q).width > w) { O_.push(c); c = m; } else c = q; } O_.push(c); } return O_; }, curt = (s, w, fo) => { x.font = fo; if (x.measureText(s).width <= w) return s; while (s.length > 1 && x.measureText(s + '…').width > w) s = s.slice(0, -1); return s + '…'; };
  nou(); y += 30; for (const l of parteix(p.name, W - 2 * M, FT(700, 62, 1)).slice(0, 2)) { t(l, M, y + 20, FT(700, 62, 1)); y += 64; } const G = grDe(p); t([new Date(dia + 'T12:00').toLocaleDateString(LLENGUA === 'ca' ? 'ca' : 'en-GB', {weekday: 'long', day: 'numeric', month: 'long', year: 'numeric'}), MENA[menaDe(p)].n, f.n ? (f.n > 1 ? `${f.n} persones` : '1 persona') : ''].filter(Boolean).join(' · '), M, y + 6, FT(400, 27), '#53606c'); y += 40; t(`${fmtN(p.km, 1)} km · ↑ ${fmtN(p.up || 0)} m · ${frMin(R.tot)} amb parades${G > 1 ? ` · ritme del grup ${grTx(G)}` : ''}`, M, y + 8, FT(600, 29)); y += 44;
  { // el perfil, amb els punts del full
    const P = R.P, D = P[P.length - 1][3], E = P.map(q => q[2]), a = Math.min(...E), b = Math.max(a + 50, ...E), h = 210, X = d => M + d / D * (W - 2 * M), Y = e => y + 34 + h - (e - a) / (b - a) * h; x.beginPath(); x.moveTo(X(0), y + 34 + h); for (const q of P) x.lineTo(X(q[3]), Y(q[2])); x.lineTo(X(D), y + 34 + h); x.closePath(); x.fillStyle = '#dbe7f3'; x.fill(); x.beginPath(); P.forEach((q, i) => i ? x.lineTo(X(q[3]), Y(q[2])) : x.moveTo(X(q[3]), Y(q[2]))); x.strokeStyle = '#1d5fa8'; x.lineWidth = 4; x.lineJoin = 'round'; x.stroke();
    R.L.slice(0, -1).forEach((l, i) => { const q = P[l.i], cx = X(q[3]), cy = Y(q[2]); x.beginPath(); x.arc(cx, cy, 15, 0, 7); x.fillStyle = l.k ? '#e0a800' : '#11181e'; x.fill(); t(String(i + 1), cx, cy + 7, FT(700, 20), '#fff', 'center'); }); t(`${fmtN(Math.round(b))} m`, W - M, y + 24, FT(400, 22), '#53606c', 'right'); y += h + 78; }
  const cols = [M, 470, 620, 740, 850, 960, W - M], cap = () => { ['', 'Km', '↑ m', '↓ m', 'Rumb', 'Durada', 'Hora'].forEach((s, i) => t(s, i === 0 ? M : i === 6 ? cols[6] : cols[i] + 70, y, FT(600, 22), '#53606c', i ? 'right' : 'left')); y += 14; x.fillStyle = '#11181e'; x.fillRect(M, y, W - 2 * M, 3); y += 40; };
  cap(); t('Inici', M, y, FT(700, 27)); t(`${fmtN(Math.round(R.el0 / 10) * 10)} m`, M + 90, y, FT(400, 24), '#53606c'); t(dHm(d5(R.t0)), cols[6], y, FT(700, 27), '#11181e', 'right'); y += 20;
  R.L.forEach((l, i) => { if (y > H - 200) { nou(); y += 20; cap(); } x.fillStyle = '#d5dce3'; x.fillRect(M, y, W - 2 * M, 1.5); y += 36; const n = `${i + 1}. ${frNom(l)}`, s = [l.n ? `${fmtN(Math.round(l.el / 10) * 10)} m` : '', l.max >= 35 ? `pendent de ${fmtN(l.max)}°` : ''].filter(Boolean).join(' · '); t(curt(n, 430, FT(l.k ? 700 : 600, 27)), M, y, FT(l.k ? 700 : 600, 27), l.k ? '#8a6500' : '#11181e'); if (s) t(s, M, y + 29, FT(400, 22), l.max >= 35 ? '#b3261e' : '#53606c');
    [fmtN(l.km, 1), l.up >= 10 ? fmtN(Math.round(l.up / 10) * 10) : '–', l.dn >= 10 ? fmtN(Math.round(l.dn / 10) * 10) : '–', frRumb(l), frMin(l.m)].forEach((v, j) => t(v, cols[j + 1] + 70, y, FT(400, 25), '#11181e', 'right')); t(dHm(l.t), cols[6], y, FT(700, 27), '#11181e', 'right'); y += s ? 46 : 20; });
  y += 30; const N = f.tx ? parteix(f.tx, W - 2 * M, FT(400, 25)) : [], cal = O.length * 38 + 60; if (y + cal > H - M && y > 500) { nou(); y += 20; } x.fillStyle = '#eef2f5'; x.fillRect(M, y, W - 2 * M, O.length * 38 + 34); y += 46; for (const [a, b] of O) { t(a, M + 22, y, FT(600, 25)); t(curt(b, W - 2 * M - 300, FT(400, 25)), M + 270, y, FT(400, 25)); y += 38; } y += 24;
  if (N.length) { t('Notes', M, y + 10, FT(700, 27)); y += 48; for (const l of N) { if (y > H - 110) { nou(); y += 20; } t(l, M, y, FT(400, 25)); y += 34; } }
  full.forEach((c, i) => { x = c.getContext('2d'); t('Hores amb parades curtes. Rumbs respecte del nord geogràfic. Fet amb Rutes i cims.', M, H - 56, FT(400, 20), '#53606c'); if (full.length > 1) t(`${i + 1}/${full.length}`, W - M, H - 56, FT(400, 20), '#53606c', 'right'); });
  return pdfDe(await Promise.all(full.map(c => new Promise(r => c.toBlob(b => b.arrayBuffer().then(r), 'image/jpeg', .9)))), W, H);
}
function pdfDe(J, W, H) {
  const E = new TextEncoder(), B = [], O = []; let n = 0; const p = q => { const b = typeof q === 'string' ? E.encode(q) : new Uint8Array(q); B.push(b); n += b.length; }, ob = (k, f) => { O[k] = n; p(`${k} 0 obj\n`); f(); p('\nendobj\n'); }; p('%PDF-1.4\n'); p(new Uint8Array([37, 226, 227, 207, 211, 10]));
  ob(1, () => p('<</Type/Catalog/Pages 2 0 R>>')); ob(2, () => p(`<</Type/Pages/Count ${J.length}/Kids[${J.map((_, i) => `${3 + i * 3} 0 R`).join(' ')}]>>`));
  J.forEach((j, i) => { const a = 3 + i * 3, c = 'q 595 0 0 842 0 0 cm /I Do Q'; ob(a, () => p(`<</Type/Page/Parent 2 0 R/MediaBox[0 0 595 842]/Resources<</XObject<</I ${a + 1} 0 R>>>>/Contents ${a + 2} 0 R>>`)); ob(a + 1, () => { p(`<</Type/XObject/Subtype/Image/Width ${W}/Height ${H}/ColorSpace/DeviceRGB/BitsPerComponent 8/Filter/DCTDecode/Length ${j.byteLength}>>\nstream\n`); p(j); p('\nendstream'); }); ob(a + 2, () => p(`<</Length ${c.length}>>\nstream\n${c}\nendstream`)); });
  const x0 = n, k = O.length; p(`xref\n0 ${k}\n0000000000 65535 f \n${O.slice(1).map(o => String(o).padStart(10, '0') + ' 00000 n \n').join('')}trailer\n<</Size ${k}/Root 1 0 R>>\nstartxref\n${x0}\n%%EOF`); return new Blob(B, {type: 'application/pdf'});
}
const obreFull = p => { st.full = p.id; renderPlan(p); body.scrollTop = 0; };
async function frEnvia(p) { try { const b = await frPdf(p); await shareFile(b, `Full de ruta ${p.name.normalize('NFC').replace(/[^\p{L}\p{N} ._-]/gu, ' ').replace(/ +/g, ' ').trim().slice(0, 60) || 'ruta'}.pdf`, 'Full de ruta: ' + p.name); } catch (e) { toast(`No s'ha pogut fer el PDF: ${e.message}`, 5000); } }
function frDesa(p) { const n = Math.max(0, Math.min(99, parseInt($('#frN')?.value) || 0)), tx = ($('#frT')?.value || '').trim(); if (n || tx) p.fr = {...(n ? {n} : {}), ...(tx ? {tx} : {})}; else delete p.fr; return savePlans(); }
$('#p-perfer').addEventListener('change', e => { if (e.target.id === 'frN' || e.target.id === 'frT') { const p = planById(st.plan); if (p) frDesa(p); } });
/* ---------- còpia automàtica ----------
   Un cop per setmana, a la carpeta de documents del mòbil: dos fitxers que s'alternen. Si el mòbil es perd, es perden amb ell: per això l'app també deixa enviar-la. */
async function copiaSola() {
  if (!NATIVE || st.follow || document.hidden || ls.get('noSola', false)) return; const u = ls.get('copiaSola', null); if (u && Date.now() - u.t < 7 * 864e5) return; if (!st.meta.size && !st.plans.length) return;
  try { const b = await fesCopia(), n = u && u.n === 1 ? 2 : 1, N = ls.get('copiaNoms', {}), nom = N[n] || `copia-automatica-${n}.json`, {on} = await desaFitxer(b, nom); PLUG('Filesystem').deleteFile({path: nom, directory: 'CACHE'}).catch(() => {}); if (on) { ls.set('copiaNoms', {...N, [n]: on}); ls.set('copiaSola', {t: Date.now(), n, f: on, b: b.size}); st.dirty.ajustos = true; } } catch (e) {}
}
setTimeout(copiaSola, 45000); document.addEventListener('visibilitychange', () => { if (!document.hidden) setTimeout(copiaSola, 20000); });
/* ---------- satèl·lit sense connexió ----------
   Els trossos de la foto preparada que toca la ruta, i uns 2 km més a cada costat. */
const satFix = () => ls.get('satFix', {});
function satHtml(p) {
  { const c = cxInici(p); if (c && FP.zona(c[0], c[1])) return '<div class="sato"><div><b>✓ Satèl·lit recent</b><small>El tens de tota la serralada</small></div></div>'; } const x = satFix()[p.id], B = ST.on === p.id; if (B) return `<div class="sato"><p>Baixant el satèl·lit… ${ST.n} de ${ST.m}</p></div>`; const n = FP.claus(p).length; if (!x && !n) return ''; const nova = x && FP.v() > x.v + 86400 && navigator.onLine;
  return `<div class="sato"><div><b>${x ? '✓ ' : ''}Satèl·lit recent</b><small>${x ? `Baixat el ${fmtDate(x.d)} · ${fmtMB(x.b)}` : `Uns ${fmtMB(n * 27000)}, per veure'l sense connexió`}</small></div>${x ? `<button type="button" class="btn ghost" data-satx>Esborra</button>` : ''}${!x || nova ? `<button type="button" class="btn" data-satb>${x ? 'Actualitza' : 'Baixa'}</button>` : ''}</div>`;
}
const ST = {on: null, n: 0, m: 0};
async function satBaixa(p, sol) {
  if (ST.on) return; if (!navigator.onLine) return sol ? null : toast('Ara no hi ha connexió', 3000); const K = FP.claus(p), v = FP.v(); Object.assign(ST, {on: p.id, n: 0, m: K.length}); const pinta = () => { const el = st.plan === p.id && $('#offBox'); if (el) el.innerHTML = offlineHtml(p); }; pinta(); let b = 0, mal = 0, i = 0, u = 0;
  // abans de baixar res, la llista queda guardada: així la neteja no n'esborra cap
  const run = async () => { while (i < K.length && mal < 8) { const s = await FP.desa(K[i++]).catch(() => -1); if (s < 0) mal++; else b += s; ST.n++; if (Date.now() - u > 400) { u = Date.now(); pinta(); } } }; const abans = satFix()[p.id]; ls.set('satFix', {...satFix(), [p.id]: {v, k: K, b: 0, d: today()}}); await Promise.all([run(), run(), run(), run()]); ST.on = null;
  const F = satFix(); if (mal && abans) F[p.id] = abans; else if (mal) delete F[p.id]; else F[p.id] = {v, k: K, b, d: today()}; ls.set('satFix', F); pinta(); if (sol) return; toast(mal ? `No s'ha pogut baixar tot el satèl·lit: torna-ho a provar` : `Satèl·lit desat (${fmtMB(b)})`, 4000);
}
/* ---------- la ruta, al mapa, amb el perfil a sota ----------
   Amb el panell tancat i una ruta al mapa, el perfil surt sol: desnivell, pendents, cims i colls, punts clau, dificultat del camí i a quina hora s'hi passa.
   Igual en tocar una ruta d'una carpeta. Es tanca amb la ✕ i, per a aquella ruta, no torna a sortir sol. */

async function rmObre(pl, cp) {
  if (!pl || st.follow || PL.on || VO.on) return; const s = ++RM.seq, gid = 'plan:' + pl.id, t = st.trek && st.trek.id === gid ? st.trek.t : await ask('trek', {gid, mode: pl.mode}); if (s !== RM.seq || !t || st.follow || (cp ? CP.sel !== pl.id : st.plan !== pl.id)) return;
  st.sel = null; selLayer.clearLayers(); prof.cursor = null; prof.dot = null; RM.ara = {id: pl.id, cp: !!cp};
  showProfile({name: pl.name, gain: pl.up, mode: pl.mode}, t); prof.trek = cp ? 'cp:' + pl.id : gid; prof.seg = pl._dif && pl._dif.t || null; $('#pExtra').innerHTML = [fmtN(pl.km, 1) + ' km', pl.up ? '↑ ' + fmtN(pl.up) + ' m' : '', tempsPl(pl)].filter(Boolean).join(' · ');
  rmPunts(pl, t); pintaTira(); if (cp) rmEnquadra(pl);
  // el que falta es calcula després, sense fer esperar
  if (pl.mode === 'bici') return; const viu = () => prof.rm && prof.rm.id === pl.id && prof.t === t;
  try { await analyseTerrain(pl); if (viu()) { rmPunts(pl, t); if (!prof.pk && !prof.sec) pintaTira(); drawProfile(); } } catch (e) {}
  try { if (!pl._dif || !pl._dif.t) pl._dif = await ask2('dific', {lat: Array.from(t.lat), lon: Array.from(t.lon), brk: Array.from(t.brk)}) || undefined; if (viu() && pl._dif) { prof.seg = pl._dif.t; drawProfile(); } } catch (e) {}
}
// per on passes i a quina hora: inici, cims, colls, refugis, els punts teus i els trams drets
function rmPunts(pl, t) {
  const R = t.hasEle ? frTrams(pl, t) : null, D = t.d[t.d.length - 1] || 0; if (!R) { prof.pas = []; prof.clau = []; return; } const k = R.P[R.P.length - 1][3] / 1000 / (D || 1) || 1, L = [{km: 0, n: 'Inici', el: R.el0, h: d5(R.t0)}];
  for (const l of R.L) if (l.n) L.push({km: R.P[l.i][3] / 1000 / k, n: l.n, el: l.el, h: l.t, u: l.k});
  const C = pkDe(pl).filter(x => !x.u).filter((x, i, A) => !A.some((y, j) => j < i && hav(x.la, x.lo, y.la, y.lo) < 80)).sort((a, b) => b.x.max - a.x.max).slice(0, 4).map(x => { const q = cruxAvis(x.x); return {km: x.km, n: `${fmtN(x.x.max)}°, cara ${caraDe(x.x)}`, el: x.x.el, c: q && q[1] === 'r' ? 'r' : 't'}; });
  for (const x of C) { const i = L.findIndex(y => y.km >= x.km); if (i > 0) x.h = d5(L[i - 1].h + (L[i].h - L[i - 1].h) * (x.km - L[i - 1].km) / (L[i].km - L[i - 1].km || 1)); }
  prof.pasA = null; $('#pTira')._de = null; prof.pas = [...L, ...C].sort((a, b) => a.km - b.km); prof.clau = prof.pas.filter(x => x.c || x.u);
}
// que la ruta triada es vegi sencera a sobre del perfil
function rmEnquadra(pl) { const P = cpLin(pl).flat(); if (!P.length) return; const b = L.latLngBounds(P), a = map.latLngToContainerPoint(b.getNorthWest()), z = map.latLngToContainerPoint(b.getSouthEast()), s = map.getSize(), h = $('#prof').offsetHeight + (ample() ? 20 : visibleSheet() + 20); if (a.x > 8 && z.x < s.x - 8 && a.y > 66 && z.y < s.y - h) return; const q = padding(); if (ape()) return enquadra(b); map.fitBounds(b, {...q, paddingBottomRight: [q.paddingBottomRight[0], Math.max(q.paddingBottomRight[1], h)]}); }
// tocar la ruta al mapa: el punt surt al perfil; si el perfil és tancat, s'obre
function rmToca(e) {
  if (st.follow || PL.on || VO.on || ID.sel) return false; const on = prof.rm && !$('#prof').hidden, t = on ? prof.t : st.plan && st.trek && st.trek.id === 'plan:' + st.plan ? st.trek.t : null; if (!t) return false; const c = e.containerPoint, z = map.containerPointToLatLng([c.x + 20, c.y]), g = Math.abs(z.lng - e.latlng.lng) * Math.cos(e.latlng.lat * Math.PI / 180), k = Math.cos(e.latlng.lat * Math.PI / 180); let b = -1, m = g * g;
  for (let i = 0; i < t.lat.length; i++) { const y = t.lat[i] - e.latlng.lat, x = (t.lon[i] - e.latlng.lng) * k, d = y * y + x * x; if (d < m) { m = d; b = i; } } if (b < 0) return false; tancaFitxa();
  if (!on) { if (ample()) return false; RM.no = null; rmMira(); return true; } if (t.hasEle) { const s = (prof.secs || []).find(s => t.d[b] >= s.k0 && t.d[b] <= s.k1) || null; marca(null, s, b, true); } return true;
}
// amb el panell tancat i una ruta oberta, surt sol
function rmMira() {
  const pl = st.plan && planById(st.plan); if (ample() || sheetState !== 'peek' || !pl || st.follow || PL.on || VO.on || ID.sel || pkTria.fi || RM.no === pl.id || prof.po || !$('#prof').hidden && prof.rm && prof.rm.id === pl.id) return; if (!st.trek || st.trek.id !== 'plan:' + pl.id) return; rmObre(pl);
}
function rmTanca() { const r = prof.rm; if (!r) return; RM.no = r.id; RM.seq++; if (r.cp && CP.sel === r.id) { CP.sel = null; carpPinta(); $$('#p-perfer .cps').forEach(e => e.classList.remove('cps')); } }
function rmObreRuta() { const r = prof.rm; if (!r) return; tic(); if (r.cp) { const x = CP.R.map(q => q.x).find(q => q.id === r.id); selectTrack(null); if (x) return carpObre(x); return openPlan(r.id); } if (tab !== 'perfer') setTab('perfer'); if (st.plan !== r.id) openPlan(r.id); else if (!ample()) setSheet('mig'); }
$('#pObre').textContent = 'Obre'; $('#pObre').onclick = () => prof.po ? poDesa() : rmObreRuta(); $('#pName').addEventListener('click', () => { if (prof.po) openPeak(prof.po.id); else if (prof.rm && !st.follow) rmObreRuta(); });
/* ---------- la neu al mòbil ----------
   Neu vista pel satèl·lit, gruix estimat i, de les rutes on l'has baixat, la foto recent. Amb wifi es posa al dia sola quan obres l'app;
   sense connexió surt l'última que hi hagi, amb la data. */
const CD = {on: false, n: 0}, wifi = () => { const c = navigator.connection; return navigator.onLine && !!c && (c.type === 'wifi' || c.type === 'ethernet') && !c.saveData; };
const cdSol = () => ls.get('capSol', NATIVE && PK.L.length > 0), cdQuan = () => ls.get('capAt', null);
// de quines serralades: les dels mapes que tens baixats i les de les teves rutes
function cdZones() {
  const P = [...PK.L.filter(p => p.bb).map(p => [(p.bb[1] + p.bb[3]) / 2, (p.bb[0] + p.bb[2]) / 2]), ...st.plans.filter(p => !p.fet && p.polys && p.polys.length).slice(0, 200).map(p => { const c = planBB(p).getCenter(); return [c.lat, c.lng]; })], pir = P.some(([a, b]) => a > 40 && a < 43.6 && b > -2.3 && b < 3.6), alps = P.some(([a, b]) => a > 43.5 && a < 48.4 && b > 5 && b < 16.8);
  return {neu: [...(pir ? ['pirineu-catalunya'] : []), ...(alps ? ['alps'] : [])], gx: [...(pir ? ['eu'] : []), ...(alps ? ['ch'] : [])]};
}
async function cdBaixa(ma) {
  if (CD.on) return; if (!navigator.onLine) { if (ma) toast('Ara no hi ha connexió', 3000); return; } const Z = cdZones(); if (!Z.gx.length) { if (ma) toast('Primer desa una ruta o baixa una zona', 4000); return; }
  CD.on = true; const pinta = () => { if (st.aj === 'mapes' && tab === 'ajustos') { const e = $('#cdB'); if (e) e.outerHTML = cdHtml(); } }; pinta(); let mal = 0, r = null; const v = cdQuan() || {};
  try { const g = await ask2('gxbaixa', {k: Z.gx}); if (!Object.keys(g).length) mal++; } catch (e) { mal++; } try { r = await ask2('neubaixa', {z: Z.neu}); } catch (e) { mal++; }
  if (mal < 2) { ls.set('capAt', {t: Date.now(), g: mal ? v.g || null : Date.now(), n: r && r.t || v.n || null, b: r ? r.b : v.b || 0}); if (NV.m) for (const x of Object.values(NV.m)) x.t = Math.min(x.t, Date.now() - 7 * 36e5); }
  // la foto recent de les rutes on l'has baixada
  await FP.estat(); if (ma || wifi()) for (const [id, x] of Object.entries(satFix())) { const p = planById(id); if (p && !p.fet && FP.v() > x.v + 36e3) await satBaixa(p, true); }
  CD.on = false; pinta(); if (ma) toast(mal ? `No s'ha pogut baixar tot: torna-ho a provar` : 'Neu al dia', 3000);
}
setTimeout(() => diaSol(), 25000); document.addEventListener('visibilitychange', () => { if (!document.hidden) setTimeout(diaSol, 8000); }); addEventListener('online', () => setTimeout(diaSol, 15000));
// una sola fila per a tot: mapa, neu i satèl·lit
const solHtmlA = () => `<div class="sec" id="cdS"><div class="fila tema cds"><span class="fi">${UI.sinc}</span><span class="ft"><b>Al dia, sols</b><small>Amb wifi, quan obres l'app</small></span><span class="seg"><button type="button" data-cds="1" class="${cdSol() ? 'on' : ''}">Sí</button><button type="button" data-cds="0" class="${cdSol() ? '' : 'on'}">No</button></span></div><p class="hint">Mapa i camins, cada mes. Relleu, quan millora. Neu, cada dia. Satèl·lit, cada quinze dies.</p></div>`;
function cdHtml() {
  const q = cdQuan(), n = Object.keys(satFix()).length; return `<div class="sec" id="cdB"><h3>Neu</h3><p>«Neu ara» i el gruix de tota la serralada${n ? `, i el satèl·lit de ${n === 1 ? `la ruta on l'has baixat` : `les ${n} rutes on l'has baixat`}` : ''}. Es veuen sense cobertura.</p>
    ${q ? `<p><b class="ja">✓ Baixada</b> ${avNomT(q.t)}${q.n ? '' : ' · només el gruix'}</p>` : ''}<button class="btn block" type="button" data-cdb${CD.on ? ' disabled' : ''}>${CD.on ? 'Baixant…' : q ? 'Actualitza-la ara' : 'Baixa-la ara'}</button></div>`;
}
const avNomT = t => { const d = ymd(new Date(t)); return `${d === avDia(-1) ? 'ahir' : avNom(d)} a les ${fmtHm(new Date(t))}`; };
document.addEventListener('click', e => { const b = e.target.closest('[data-cds]'); if (b) { tic(); ls.set('capSol', b.dataset.cds === '1'); $('#cdS').outerHTML = solHtmlA(); if (cdSol()) diaSol(); return; } if (e.target.closest('[data-cdb]')) { tic(); cdBaixa(true); } });
/* ---------- els mapes baixats, al dia ----------
   Cada mes es refan a GitHub amb les dades noves d'OpenStreetMap. Al mòbil només s'hi canvia el mapa i els camins.
   El relleu, quan Mapterhorn en publica un de millor: només els trossos que han canviat. */
const MO = {u: 'https://daniroes.github.io/rutes-i-cims-mapes/', p: null}, MODES0 = Date.UTC(2026, 11, 23) / 1000, moC = () => ls.get('moC', null);
async function moMira(ara) {
  if (!navigator.onLine || !ara && Date.now() - ls.get('moAt', 0) < 20 * 36e5) return moC(); if (MO.p) return MO.p;
  MO.p = (async () => { try { const r = await fetch(MO.u + 'mapes.json?' + Math.floor(Date.now() / 6e5), {cache: 'no-store'}); if (r.status === 404) ls.set('moC', null); else if (r.ok) { const j = await r.json(); if (j.L && j.tall === 6 << 20) ls.set('moC', {v: j.v, L: j.L, r: j.r}); } ls.set('moAt', Date.now()); } catch (e) {} MO.p = null; return moC(); })(); return MO.p;
}
// n'hi ha un de més nou que el que tens?
const moNou = p => { const c = moC(), x = p && c && c.L[p.id]; return x && x.v > (p.v || MODES0) + 3 * 86400 ? x : null; }, moZ = (p, x) => ({id: p.id + '.o', nom: p.nom, bytes: x.bytes, v: x.v, web: [MO.u + p.id + '/'], tall: 1e6, sol: true});
const moDia = d => /^\d{4}-\d\d-\d\d/.test(d) ? fmtDate(d.slice(0, 10)).replace(/ del? /g, ' ') : esc(d);
// i el relleu? El d'Internet ha de ser fet per al mateix relleu que portes a dins
const moRel = p => { const c = moC(), x = p && c && c.r && c.r.b === (p.hb || 1) && c.r.L[p.id]; return x && x.v > (p.h ? p.h.v : 0) ? x : null; }, moZr = (p, x) => ({id: p.id + '.h', nom: p.nom, bytes: x.bytes, v: x.v, web: [MO.u + p.id + '-h/'], tall: 1e6, sol: true, rel: true});
const moPen = p => [[moNou(p), moZ], [moRel(p), moZr]].filter(q => q[0]).map(([x, f]) => f(p, x)), moVer = z => { const c = moC(), i = z.id.slice(0, -2); return ((z.rel ? c && c.r && c.r.L : c && c.L) || {})[i]?.v; };
async function moBaixa(p, callat) { for (const z of moPen(p)) { if (PKB.on) return; await pkBaixa({...z, callat}); if (moPen(PK.L.find(q => q.id === p.id)).some(q => q.id === z.id)) return; } }
/* ---------- el satèl·lit recent d'una serralada sencera ----------
   Els mateixos trossos de sempre, tots. En actualitzar, només es baixen els quadres que han canviat. */
const SZ = {on: null, n: 0, m: 0, b: 0, stop: false}, SZN = {'pirineu-catalunya': 'Pirineu i Catalunya', alps: 'Alps'}, satZ = () => ls.get('satZ', {});
async function szBaixa(z, callat) {
  if (SZ.on) return; if (!navigator.onLine) return callat ? null : toast('Ara no hi ha connexió', 3000); await FP.estat(); const K = FP.clausZ(z), v = FP.v(); if (!K.length) return;
  const abans = satZ()[z], est = await navigator.storage?.estimate?.().catch(() => null), cal = FP.zb(z); if (!abans && est && est.quota - est.usage < cal * 1.1) return toast('No hi ha prou espai al mòbil', 5000); try { navigator.storage?.persist?.(); } catch (e) {}
  Object.assign(SZ, {on: z, n: 0, m: K.length, b: 0, stop: false}); szPinta(true); if (!callat) try { KA() && await KA().keepAwake(); } catch (e) {} let i = 0, mal = 0, u = 0;
  const run = async () => { while (i < K.length && !SZ.stop) { const k = K[i++]; let s = -1; for (let q = 0; q < 4 && s < 0 && !SZ.stop; q++) { if (q) await espera(1500 * q); s = await FP.desaZ(k).catch(() => -1); } if (s < 0) { if (++mal > 30) SZ.stop = true; } else SZ.b += s; SZ.n++; if (Date.now() - u > 400) { u = Date.now(); szPinta(); } } };
  await Promise.all(Array.from({length: 10}, run)); const fet = !SZ.stop && !mal, S = satZ(), t = SZ.b; S[z] = {t: fet ? Date.now() : abans && abans.t || 0, v: fet ? v : abans && abans.v || 0, b: fet ? t : Math.max(t, abans && abans.b || 0), fet: fet || !!(abans && abans.fet), p: fet ? 100 : Math.floor(100 * SZ.n / SZ.m)}; ls.set('satZ', S);
  const atur = SZ.stop && mal <= 30; SZ.on = null; if (!callat && !st.follow) try { KA() && KA().allowSleep(); } catch (e) {} szPinta(true); if (!callat) toast(fet ? 'Satèl·lit desat. Es veu també sense cobertura.' : atur ? 'Aturat. Pots continuar quan vulguis.' : `No s'ha pogut baixar tot: toca «Continua»`, 5000);
}
const szBar = () => `<div class="tr"><i style="width:${Math.floor(100 * SZ.n / (SZ.m || 1))}%"></i></div><div class="mt">${Math.floor(100 * SZ.n / (SZ.m || 1))} % · ${fmtMB(SZ.b)}</div>`;
function szPinta(tot) { if (st.aj !== 'mapes' || tab !== 'ajustos') return; const b = $('#szB [data-szbar]'); if (!tot && b) b.innerHTML = szBar(); else { const e = $('#szB'); if (e) e.outerHTML = szHtml(); } }
function szHtml() {
  const S = satZ(), Z = Object.keys(SZN).filter(z => FP.zb(z) || S[z]); if (!Z.length) return '<div id="szB"></div>';
  return `<div class="sec" id="szB"><h3>Satèl·lit recent</h3><p>La foto de fa pocs dies: neu, glaceres, roca i bosc. Serveix tot l'any.</p><ul class="list mpl">${Z.map(z => { const x = S[z], on = SZ.on === z, b = (at, t, c) => `<button class="btn ${c}" type="button" ${at}="${z}">${t}</button>`;
    return `<li><div><div class="nm">${SZN[z]}</div>${on ? `<div data-szbar>${szBar()}</div>` : x && x.fet ? `<div class="mt"><b class="ja">✓ Ja el tens</b> · ${fmtMB(x.b)} · ${avNomT(x.t)}</div>` : `<div class="mt">${x ? `A mitges, ${x.p} % · ` : ''}${fmtMB(FP.zb(z))}</div>`}</div><div class="rt mpb">${on ? b('data-szstop', 'Atura', 'ghost') : x && x.fet ? (FP.v() > x.v + 36e3 && navigator.onLine ? b('data-szbaixa', 'Actualitza', 'primary') : '') + b('data-szx', st.offSure === 'sz:' + z ? 'Segur?' : 'Esborra', st.offSure === 'sz:' + z ? 'danger' : 'ghost') : b('data-szbaixa', x ? 'Continua' : st.szSure === z ? 'Amb dades mòbils?' : 'Baixa', 'primary') + (x ? b('data-szx', 'Esborra', 'ghost') : '')}</div></li>`; }).join('')}</ul></div>`;
}
document.addEventListener('click', async e => {
  const q = s => e.target.closest(s); let b; if (q('[data-szstop]')) { SZ.stop = true; return; }
  if (b = q('[data-szbaixa]')) { const z = b.dataset.szbaixa; tic(); if (navigator.connection?.type === 'cellular' && st.szSure !== z) { st.szSure = z; return szPinta(true); } st.szSure = null; return szBaixa(z); }
  if (b = q('[data-szx]')) { const z = b.dataset.szx; if (st.offSure !== 'sz:' + z) { st.offSure = 'sz:' + z; return szPinta(true); } st.offSure = null; const S = satZ(); delete S[z]; ls.set('satZ', S); szPinta(true); await FP.treuZ(z); toast('Satèl·lit esborrat', 2500); }
});
/* ---------- tot al dia, sol ----------
   Amb wifi i l'app oberta: la neu, cada dia; el mapa, quan surt el del mes; el satèl·lit d'una serralada, cada quinze dies. D'un en un. */
const DS = {on: false}; async function diaSol() {
  const pot = () => cdSol() && !document.hidden && !st.follow && wifi(); if (DS.on || !pot()) return; DS.on = true;
  try {
    const q = cdQuan(); if (nvTemps() && !CD.on && (!q || Date.now() - q.t > 10 * 36e5)) await cdBaixa();
    await PK.carrega; await moMira(); for (const p of [...PK.L]) if (pot() && moPen(p).length) await moBaixa(p, true);
    for (const [z, x] of Object.entries(satZ())) if (pot() && x.fet && Date.now() - x.t > 14 * 864e5) await szBaixa(z, true);
  } catch (e) {} DS.on = false;
}
/* ---------- el full de ruta, en un missatge ---------- */
function frText(p) {
  const R = frTrams(p), {O, dia} = frDades(p, R), f = p.fr || {}, G = grDe(p), c = cxInici(p), D = new Date(dia + 'T12:00').toLocaleDateString(LLENGUA === 'ca' ? 'ca' : 'en-GB', {weekday: 'long', day: 'numeric', month: 'long'});
  return [`*${p.name}*`, `${D[0].toUpperCase() + D.slice(1)} · ${MENA[menaDe(p)].n}`, `${fmtN(p.km, 1)} km · ↑ ${fmtN(p.up || 0)} m · ${frMin(R.tot)} amb parades${G > 1 ? ` · ritme del grup ${grTx(G)}` : ''}`, '', ...O.slice(0, -2).map(([a, b]) => `*${a}*: ${b}`), '', `*Trams*`, `${dHm(d5(R.t0))} Inici (${fmtN(Math.round(R.el0 / 10) * 10)} m)`,
    ...R.L.map(l => `${dHm(l.t)} ${frNom(l)}${l.n ? ` (${fmtN(Math.round(l.el / 10) * 10)} m)` : ''} · ${[fmtN(l.km, 1) + ' km', l.up >= 10 && '↑ ' + fmtN(Math.round(l.up / 10) * 10), l.dn >= 10 && '↓ ' + fmtN(Math.round(l.dn / 10) * 10)].filter(Boolean).join(' ')}`), ...(f.tx ? ['', f.tx] : []), '', ...(c ? [`*On comença*: https://www.google.com/maps?q=${c[0].toFixed(5)},${c[1].toFixed(5)}`] : []), `*Emergències*: ${O[O.length - 1][1]}`].join('\n').replace(/\u00a0/g, ' ');
}
function frMissatge(p) {
  const e = $('#openAs'), k = $('#openAs .card'); k.onsubmit = null; k.innerHTML = `<b>Missatge per al grup</b><textarea id="frM" rows="13" aria-label="Missatge"></textarea><button type="button" class="btn primary block" data-w="wa">Obre WhatsApp</button><button type="button" class="btn block" data-w="al">Una altra app</button><button type="button" class="btn ghost block" data-oa="no">Cancel·la</button>`; const T = k.querySelector('#frM'); T.value = frText(p); e.hidden = false;
  k.querySelectorAll('[data-w]').forEach(b => { b.onclick = async ev => { ev.stopPropagation(); tic(); const text = T.value; e.hidden = true; if (b.dataset.w === 'wa') return obreNav('https://wa.me/?text=' + encodeURIComponent(text)); try { if (NATIVE) await PLUG('Share').share({text}); else if (navigator.share) await navigator.share({text}); else { await navigator.clipboard.writeText(text); toast('Copiat', 2000); } } catch (x) {} }; });
}
async function fillTerrain(pl) {
  const pinta = () => { const el = st.plan === pl.id && $('#terrBox'); if (el) el.innerHTML = terrainHtml(pl); return !!el; };
  pinta(); rxBaixa([pl]); if (nvVol(pl) || (NV.m && NV.m[pl.id]) || st.tl === 'neu' || obert('neu')) nvBaixa([pl]).then(() => { if (!NV.on.has(pl.id)) pinta(); }); if (pl.mode === 'bici') return;
  try { await loadAllaus(); } catch (e) {}
  if (!pinta()) return;
  try { await analyseTerrain(pl); pl._terrMal = false; } catch (e) { pl._terrMal = true; }
  if (!pinta()) return;
  if (pl._dif === undefined) { try { const t = await ask('trek', {gid: 'plan:' + pl.id, mode: pl.mode}); pl._dif = await ask2('dific', {lat: Array.from(t.lat), lon: Array.from(t.lon), brk: Array.from(t.brk)}); } catch (e) { pl._dif = undefined; } if (pl._dif) pinta(); else pl._dif = undefined; }
}

/* ---------- vista 3D (MapLibre GL, es carrega només quan l'obres) ---------- */
// (es declaren així perquè el primer mapa les demana abans que s'hagi llegit tot aquest fitxer)
var ml, m3, mlP;
function loadScript(src) { return new Promise((res, rej) => { const s = document.createElement('script'); s.src = src; s.onload = res; s.onerror = () => rej(new Error('no es pot carregar ' + src)); document.head.appendChild(s); }); }
function loadML() { return mlP || (mlP = loadML_().catch(e => { mlP = null; throw e; })); }
async function loadML_() {
  if (ml) return ml;
  const css = document.createElement('link'); css.rel = 'stylesheet'; css.href = 'vendor/maplibre-gl.css'; document.head.appendChild(css);
  await loadScript('vendor/maplibre-gl.js'); ml = window.maplibregl; ml.addProtocol('vt', VT.prot); const fils = (async () => { for (const f of ['trossos.js', 'vendor/pmtiles.js', 'paquets.js']) await ml.importScriptInWorkers(new URL(f, location.href).href); })().catch(() => {}); await Promise.race([fils, new Promise(f => setTimeout(f, 700))]);
  /* La llibreria mirava si cada nom queda tapat per una muntanya llegint un píxel de la targeta gràfica, i mentrestant ho aturava tot:
     un 38 % del temps en moure el 3D (mesurat en un Fairphone 6). A més, amb una nitidesa diferent de la pantalla, llegia un píxel que no era.
     Ara ho calculem nosaltres (tapats3d) i només quan el mapa s'atura. */
  ml.Marker.prototype._updateOpacity = () => {};
  // primer els trossos desats al mòbil (mapes baixats), si no, xarxa: així el 3D també va sense cobertura
  ml.addProtocol('pk', async p => { const [, k, z, x, y] = /pk:\/\/(\w+)\/(\d+)\/(\d+)\/(\d+)/.exec(p.url), q = () => ask2('tros', {k, z: +z, x: +x, y: +y}), d = await q().catch(() => espera(400).then(q)); if (!d) { if (k === 'h') throw new Error('sense relleu'); return {data: new ArrayBuffer(0)}; } return {data: d}; });
  ml.addProtocol('cn', async p => { const [z, x, y] = p.url.slice(5).split('/').map(Number); const lent = VT.lent(); if (lent) await VT.primer(); return {data: await ask2('corbes', {z, x, y, lent}).catch(() => { RFG.cn.add(z + '/' + x + '/' + y); return new ArrayBuffer(0); })}; });
  // lletres dels mapes: les de Europa occidental van dins de l'app (així hi ha noms sense connexió); la resta, de la xarxa
  ml.addProtocol('gl', async p => { const q = decodeURIComponent(p.url.slice(5)), r = /\/(0-255|256-511|512-767|7680-7935|8192-8447)\.pbf$/.test(q); try { const f = await fetch(r ? 'vendor/glyphs/' + encodeURI(q) : OFM + '/fonts/' + encodeURI(q)); if (f.ok) return {data: await f.arrayBuffer()}; } catch (e) {} return {data: new ArrayBuffer(0)}; });
  ml.addProtocol('foto', async p => { const [z, x, y] = p.url.slice(7).split('/').map(Number); return {data: await FP.webp(z, x, y).catch(() => null) || await ask2('foto', {z, x, y, fi: xarxaBona(), blob: 1})}; });
  ml.addProtocol('ric', async (p, ac) => {
    const url = p.url.slice(6), m = MEM3.get(url);
    if (m) return {data: m.slice(0)};
    try { if (self.caches) { const r = await (await caches.open(OFF.cache)).match(url); if (r) return {data: await r.arrayBuffer()}; } } catch (e) {}
    const r = await fetch(url, {signal: ac.signal}); if (!r.ok) throw new Error('HTTP ' + r.status);
    return {data: await r.arrayBuffer()};
  });
  return ml;
}
/* 3D: trossos precarregats al voltant del que veus (a la memòria, no ocupen espai al mòbil) */
const MEM3 = new Map(), PF3 = {busy: 0, q: []};
function memPut(url, buf) { MEM3.set(url, buf); if (MEM3.size > 700) MEM3.delete(MEM3.keys().next().value); }
function prefetch3d() {
  if (!m3 || MV.on || !navigator.onLine || navigator.connection?.saveData) return;
  const B = B3[v3.base] || B3.sat, z0 = Math.floor(m3.getZoom()), b = m3.getBounds(), urls = [];
  const tx = (lo, z) => Math.floor((lo + 180) / 360 * 2 ** z), ty = (la, z) => Math.floor((1 - Math.asinh(Math.tan(la * Math.PI / 180)) / Math.PI) / 2 * 2 ** z);
  const ring = (z, max, tpl) => { if (z < 1 || z > max) return; const x0 = tx(b.getWest(), z) - 2, x1 = tx(b.getEast(), z) + 2, y0 = ty(b.getNorth(), z) - 2, y1 = ty(b.getSouth(), z) + 2;
    if ((x1 - x0 + 1) * (y1 - y0 + 1) > 900) return;
    const cx = (x0 + x1) / 2, cy = (y0 + y1) / 2, all = [];
    for (let x = x0; x <= x1; x++) for (let y = y0; y <= y1; y++) all.push([x, y]);
    all.sort((a, c) => Math.hypot(a[0] - cx, a[1] - cy) - Math.hypot(c[0] - cx, c[1] - cy));
    for (const [x, y] of all) for (const u of tpl) { if (tpl.length > 1 && !toca(u, z, x, y)) continue; const url = u.replace('{z}', z).replace('{x}', x).replace('{y}', y); if (!MEM3.has(url)) urls.push(url); } };
  ring(Math.min(z0, 12), navigator.onLine ? 14 : 12, [DEMU]);
  if (!B.nopre) { ring(z0, B.max, B.urls); ring(z0 - 1, B.max, B.urls); }   // OpenStreetMap no permet baixar trossos que no es miren
  PF3.q = urls.slice(0, 160);
  const conc = v3.base === 'topo' ? 2 : 4;   // OpenTopoMap: a poc a poc
  const run = async () => { PF3.busy++; while (PF3.q.length && m3 && !$('#v3d').hidden) { const u = PF3.q.shift(); if (MEM3.has(u)) continue; try { const r = await fetch(u); if (r.ok) memPut(u, await r.arrayBuffer()); } catch (e) { break; } } PF3.busy--; };
  // un nombre fix de vegades: amb «while (busy < conc)», si no quedava res per baixar o es tancava el 3D, no s'acabava mai i l'app es penjava
  if ($('#v3d').hidden) return;
  for (let i = PF3.busy; i < conc && PF3.q.length; i++) run();
}
const B3 = {
  sat: {nom: 'Satèl·lit', urls: ['foto://{z}/{x}/{y}'], max: 14, min: 10, mida: 512, nopre: true, attr: 'Conté dades Copernicus Sentinel'},
  esri: {nom: 'Satèl·lit (Esri)', urls: ['https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}'], max: 18, attr: 'Imatges © Esri'},
  osm: {nom: 'OpenStreetMap', urls: ['https://tile.openstreetmap.org/{z}/{x}/{y}.png'], max: 19, nopre: true, attr: '© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'},
  topo: {nom: 'OpenTopo', urls: ['https://a.tile.opentopomap.org/{z}/{x}/{y}.png'], max: 17, attr: '© OpenTopoMap (CC-BY-SA) · © OpenStreetMap'},
};
const v3 = {base: B3[ls.get('b3', 'sat')] ? ls.get('b3', 'sat') : 'osm', exag: ls.get('exag', 1.3), fly: null, mk: new Map(), q: ls.get('v3q', 1), lent: 0};
function style3d(base) {
  const B = B3[base] || B3.sat, sources = {}, layers = [{id: 'bg', type: 'background', paint: {'background-color': '#c9d3cc'}}];
  if (base === 'sat') { sources.lluny = {type: 'raster', tiles: ['ric://' + B3.esri.urls[0]], tileSize: 256, maxzoom: 9}; layers.push({id: 'lluny', type: 'raster', source: 'lluny'}); }   // de lluny, i mentre arriba la foto
  B.urls.forEach((u, i) => { sources['b' + i] = {type: 'raster', tiles: [u.startsWith('foto:') ? u : 'ric://' + u], tileSize: B.mida || 256, minzoom: B.min || 0, maxzoom: B.max, attribution: i ? '' : B.attr}; layers.push({id: 'b' + i, type: 'raster', source: 'b' + i, paint: {'raster-fade-duration': 120}}); });
  const pv = v3.prova || {}, dem = {type: 'raster-dem', tiles: ['ric://' + DEMU], tileSize: 256, maxzoom: navigator.onLine ? 14 : 12, encoding: 'terrarium', attribution: 'Relleu: Terrain Tiles (AWS)'}; dem.tileSize = pv.dem || 512;   // la quarta part de trossos de relleu, i a la vista no es nota
  sources.dem = dem; sources.hs = {...dem, attribution: ''};
  if (!(pv.senseOmbra ?? base !== 'osm')) layers.push({id: 'hs', type: 'hillshade', source: 'hs', paint: {'hillshade-exaggeration': base === 'sat' || base === 'esri' ? .12 : .4, 'hillshade-shadow-color': '#1d2733', 'hillshade-highlight-color': '#ffffff'}});
  return {version: 8, sources, layers, sky: {'sky-color': '#6fa4dc', 'horizon-color': '#e3edf6', 'fog-color': '#d6e0ea', 'sky-horizon-blend': .6, 'horizon-fog-blend': .7, 'fog-ground-blend': .35, 'atmosphere-blend': ['interpolate', ['linear'], ['zoom'], 0, 1, 10, 1, 13, 0]}};
}
// la ruta que tinguis oberta: la que segueixes, una ruta per fer o travessa, o l'activitat seleccionada
function route3d() {
  const t = st.follow && !st.follow.lliure ? st.follow.t : st.trek ? st.trek.t : prof.t;
  if (!t || !t.lat || t.lat.length < 2) return null;
  const lines = []; let cur = [];
  for (let i = 0; i < t.lat.length; i++) { if (t.brk && t.brk[i] && cur.length) { lines.push(cur); cur = []; } cur.push([t.lon[i], t.lat[i]]); }
  if (cur.length > 1) lines.push(cur);
  return {t, geo: {type: 'Feature', geometry: {type: 'MultiLineString', coordinates: lines}, properties: {}}};
}
function overlays3d() {
  if (!m3) return;
  try { m3.setTerrain({source: 'dem', exaggeration: v3.exag}); } catch (e) {}
  const R = route3d();
  $('#v3fly').hidden = !R; flyTxt();
  if (R && !m3.getSource('route')) {
    m3.addSource('route', {type: 'geojson', data: R.geo});
    m3.addLayer({id: 'route-c', type: 'line', source: 'route', paint: {'line-color': '#0b0f13', 'line-width': 7, 'line-opacity': .55}, layout: {'line-join': 'round', 'line-cap': 'round'}});
    m3.addLayer({id: 'route', type: 'line', source: 'route', paint: {'line-color': '#ffd84d', 'line-width': 4}, layout: {'line-join': 'round', 'line-cap': 'round'}});
  } else if (R) m3.getSource('route').setData(R.geo);
  peaks3d();
}
// noms de cims i refugis (marcadors HTML: no cal baixar fonts, i van sense connexió)
function peaks3d() {
  if (!m3 || $('#v3d').hidden) return;
  const b = m3.getBounds(), z = m3.getZoom(), minE = z < 10.5 ? 2900 : z < 11.5 ? 2400 : z < 12.5 ? 1700 : 0;
  const want = (st.cand || []).filter(p => (p.k === 'p' && (p.ele || 0) >= minE || p.k === 'r' && z >= 12 || isGoal(p) || done(p).any && p.k !== 'c') && b.contains([p.lon, p.lat]))
    .sort((a, c) => (isGoal(c) - isGoal(a)) || (c.ele || 0) - (a.ele || 0)).slice(0, 200);
  // sense etiquetes trepitjades: es queden les més altes que hi caben
  const boxes = [], keepL = [];
  for (const p of want) {
    const q = m3.project([p.lon, p.lat]), w = (p.name || '').length * 7 + 14;
    const bx = [q.x - w / 2, q.y - 34, q.x + w / 2, q.y];
    if (bx[3] < 50 || bx[1] > m3.getCanvas().clientHeight) continue;
    if (boxes.some(o => bx[0] < o[2] && bx[2] > o[0] && bx[1] < o[3] && bx[3] > o[1])) continue;
    boxes.push(bx); keepL.push(p); if (keepL.length >= 28) break;
  }
  const keep = new Set(keepL.map(p => p.id));
  for (const [id, mk] of v3.mk) if (!keep.has(id)) { mk.remove(); v3.mk.delete(id); }
  for (const p of keepL) if (!v3.mk.has(p.id)) {
    const el = document.createElement('div'), d = done(p);
    el.className = 'pk3' + (d.any ? ' done' : '') + (isGoal(p) ? ' goal' : '') + (p.k === 'r' ? ' ref' : '');
    el.innerHTML = `<b>${esc(p.name || '')}</b>${p.ele ? `<i>${fmtN(p.ele)}</i>` : ''}`;
    el.onclick = () => { close3D(); openPeak(p.id); };
    v3.mk.set(p.id, new ml.Marker({element: el, anchor: 'bottom'}).setLngLat([p.lon, p.lat]).addTo(m3));
  }
  tapats3d();
}
// un nom queda tapat si el terreny passa per sobre de la línia que va de la càmera al cim
function tapats3d() {
  if (!m3 || !m3.terrain || $('#v3d').hidden) return;
  try {
    const cam = m3.transform.getCameraLngLat(), ca = m3.transform.getCameraAltitude(), el = (x, y) => m3.queryTerrainElevation([x, y]);
    for (const mk of v3.mk.values()) {
      const p = mk.getLngLat(), pa = el(p.lng, p.lat); let t = false;
      if (pa != null) for (let i = 1; i <= 30 && !t; i++) { const f = i / 31, h = el(cam.lng + (p.lng - cam.lng) * f, cam.lat + (p.lat - cam.lat) * f); if (h != null && h > ca + (pa + 40 - ca) * f) t = true; }
      mk.getElement().style.opacity = t ? '.55' : '';
    }
  } catch (e) {}
}
/* Nitidesa: sempre la mateixa, la màxima. Només si el mòbil va lent tres cops seguits (menys de 50 imatges per segon) baixa un graó
   fins que tanquis l'app, i sempre amb el mapa aturat: canviar-la a mig gest tallava el gest. */
const NIT = () => { const b = Math.min(devicePixelRatio || 1, 2); return [b, Math.max(1, b * .75), Math.max(1, b * .5)]; };
const MV = {on: false, t: 0, l: 0, d: [], sw: false};
/* Canviar la nitidesa esborra el llenç. No es pot fer mentre el mapa s'està dibuixant (els gestos arriben des de dins del dibuix):
   el redibuix fallava i el 3D es quedava en negre. Es fa just després, i només si encara cal. */
function nitidesa(r) {
  MV.vol = r; if (MV.pr) return;
  MV.pr = setTimeout(() => { MV.pr = 0; const M = m3, v = MV.vol; if (!M || Math.abs(M.getPixelRatio() - v) < .01) return;
    MV.sw = true; try { M.setPixelRatio(v); M.redraw(); } catch (e) { M.triggerRepaint(); } finally { MV.sw = false; } }, 350);
}
/* La imatge nítida es dibuixa un sol cop, amb el mapa quiet, i es posa a sobre del mapa ràpid. En tocar-lo desapareix:
   així el gest no espera mai cap canvi de mida del llenç. */
const FI = {t: 0, c: null, brut: true};
function treuFi() { clearTimeout(FI.t); if (FI.c && !FI.c.hidden) FI.c.hidden = true; }
function posaFi() {
  clearTimeout(FI.t); FI.t = setTimeout(() => {
    const M = m3; if (!M || MV.on || MV.sw || v3.fly || v3.mal || $('#v3d').hidden || document.hidden || !FI.brut || !M.loaded() || M.isMoving()) return;
    const ara = M.getPixelRatio(), bo = Math.min(3, devicePixelRatio || 1); if (bo <= ara + .1) return; const cv = M.getCanvas(); let c = FI.c;
    if (!c || !c.isConnected) { c = FI.c = document.createElement('canvas'); c.id = 'm3fi'; cv.after(c); }
    MV.sw = true; try { M.setPixelRatio(bo); M.redraw(); c.width = cv.width; c.height = cv.height; c.style.width = cv.style.width; c.style.height = cv.style.height; c.getContext('2d').drawImage(cv, 0, 0); c.hidden = false; FI.brut = false; } catch (e) { c.hidden = true; }
    try { M.setPixelRatio(ara); M.redraw(); } catch (e) { M.triggerRepaint(); } MV.sw = false;
  }, 450);
}
function mou3d() {
  if (MV.sw) return; FI.brut = true; treuFi();
  clearTimeout(MV.t);
  if (MV.on) return;
  MV.on = true; MV.d = []; MV.l = 0; clearTimeout(MV.pr); MV.pr = 0;
  const f = t => { if (!MV.on) return; if (MV.l) MV.d.push(t - MV.l); MV.l = t; requestAnimationFrame(f); }; requestAnimationFrame(f);
}
function atura3d() {
  if (MV.sw || !MV.on) return;
  clearTimeout(MV.t);
  MV.t = setTimeout(() => {
    MV.on = false; const d = MV.d.slice(3).sort((a, b) => a - b);
    if (d.length >= 8 && d.reduce((a, x) => a + x, 0) > 700) {
      v3.lent = d[d.length >> 1] > 20 || d[d.length * .92 | 0] > 38 ? v3.lent + 1 : 0;
      if (v3.lent >= 2 && v3.q < (d[d.length >> 1] > 20 ? 2 : 1) && NIT()[v3.q + 1] < NIT()[v3.q]) { v3.q++; ls.set('v3q', v3.q); v3.lent = 0; }
    }
    nitidesa(v3.mal > 1 ? 1 : NIT()[v3.q]); peaks3d();
  }, 250);
}
/* El 3D es quedava en negre: guardava fins a 1.500 trossos a la memòria gràfica i, quan el mòbil la reclamava, ja no es recuperava.
   Ara en guarda pocs (la resta queden comprimits a MEM3) i, si el mòbil la torna a reclamar, es refà al mateix lloc. */
function munta3d(cam) {
  const el = $('#m3'); el.innerHTML = '';
  m3 = new ml.Map({container: el, style: style3d(v3.base), ...cam, maxPitch: 80, fadeDuration: 120, attributionControl: {compact: true}, pixelRatio: v3.mal > 1 ? 1 : NIT()[v3.q], maxTileCacheSize: 80, dragRotate: true, touchPitch: true});
  const M = m3; M.once('load', () => { const a = $('#m3 .maplibregl-ctrl-attrib'); if (a) { a.classList.remove('maplibregl-compact-show'); a.removeAttribute('open'); } });
  M.addControl(new ml.NavigationControl({visualizePitch: true, showZoom: false}), 'bottom-right');
  M.on('style.load', overlays3d);
  M.on('movestart', mou3d); M.on('moveend', atura3d);
  M.on('render', () => { if (M === m3 && !MV.sw) { FI.brut = true; if (FI.c && !FI.c.hidden) treuFi(); } });
  M.on('idle', () => { if (M !== m3 || MV.sw) return; posaFi(); if (!MV.on) tapats3d(); clearTimeout(PF3.t); PF3.t = setTimeout(prefetch3d, 250); });
  // un dit mou el mapa; dos dits: amunt i avall inclina, obrir i tancar fa zoom, girar gira
  dosDits(M);
  for (const ev of ['dragstart', 'touchstart', 'wheel']) M.on(ev, () => stopFly());
  M.on('move', () => { const c = M.getCenter(); if (isFinite(c.lng) && isFinite(c.lat)) v3.cam = {center: [c.lng, c.lat], zoom: M.getZoom(), pitch: M.getPitch(), bearing: M.getBearing()}; });
  M.getCanvas().addEventListener('webglcontextlost', () => { if (M === m3) { v3.mal++; if (!$('#v3d').hidden && !document.hidden) setTimeout(refes3d, 400, M); else v3.mort = true; } });
}
function treu3d() { stopFly(); PF3.q = []; clearTimeout(PF3.t); MV.on = false; clearTimeout(MV.t); for (const mk of v3.mk.values()) mk.remove(); v3.mk.clear(); const M = m3; m3 = null; if (M) try { M.remove(); } catch (e) {} v3.mort = false; }
function refes3d(M) { if (M && M !== m3) return; const cam = v3.cam || {center: [map.getCenter().lng, map.getCenter().lat], zoom: map.getZoom() - 1, pitch: 60, bearing: -20}; treu3d(); munta3d(cam); }
document.addEventListener('visibilitychange', () => { if (!document.hidden && m3 && v3.mort) { if ($('#v3d').hidden) treu3d(); else refes3d(); } });
/* Inclinar amb dos dits. La llibreria només ho accepta si els dits estan de costat; amb el polze i l'índex solen anar en diagonal.
   Aquí es mira què fan: si tots dos van amunt o avall alhora, inclina; si se separen, s'acosten o giren, zoom i gir. */
function dosDits(M) {
  const h = M.touchPitch; if (!h || !h._start) return;
  h._start = pts => { h._lastPoints = pts; h._p0 = pts; };
  h.gestureBeginsVertically = (a, b, t) => {
    if (h._valid !== undefined) return h._valid;
    const q = h._cur, p = h._p0; if (!q || !p) return undefined;
    const u = q[0].sub(p[0]), v = q[1].sub(p[1]); if (Math.max(u.mag(), v.mag()) < 7) return undefined;
    if (Math.min(u.mag(), v.mag()) < 2.5) return undefined;
    const d0 = p[0].dist(p[1]), d1 = q[0].dist(q[1]);
    return Math.abs(u.y) > Math.abs(u.x) * 1.1 && Math.abs(v.y) > Math.abs(v.x) * 1.1 && u.y > 0 === v.y > 0 && Math.abs(d1 - d0) < Math.max(10, .6 * (u.mag() + v.mag()) / 2);
  };
  const mv = h._move.bind(h); h._move = (pts, c, e) => { h._cur = pts; return mv(pts, c, e); };
}
async function open3D() {
  try { if (!ml) toast('Carregant la vista 3D…', 0); await loadML(); $('#toast').hidden = true; } catch (e) { return toast('No s\'ha pogut obrir la vista 3D: ' + e.message, 5000); }
  $('#layers').hidden = true; $('#bpaMenu').hidden = true;
  const el = $('#v3d'); el.hidden = false; document.body.classList.add('in3d');
  const c = map.getCenter(), z = Math.max(9.5, map.getZoom() - 1);
  $$('#v3base button').forEach(b => b.classList.toggle('on', b.dataset.b === v3.base));
  clearTimeout(v3.fora);
  if (!m3) { v3.mal = 0; munta3d({center: [c.lng, c.lat], zoom: z, pitch: 60, bearing: -20});
  } else {
    m3.jumpTo({center: [c.lng, c.lat], zoom: z}); m3.resize(); overlays3d();
  }
  const R = route3d();
  if (R) { const bb = new ml.LngLatBounds(); R.geo.geometry.coordinates.flat().forEach(p => bb.extend(p)); m3.fitBounds(bb, {padding: 60, pitch: 60, bearing: -20, duration: 0, maxZoom: 14}); }
}
function close3D() {
  stopFly(); treuFi();
  if (m3) { const c = m3.getCenter(); map.setView([c.lat, c.lng], Math.min(17, m3.getZoom() + 1), {animate: false}); }
  $('#v3d').hidden = true; document.body.classList.remove('in3d');
  v3.fora = setTimeout(() => { if ($('#v3d').hidden) treu3d(); }, 45000);   // si no hi tornes aviat, allibera la memòria gràfica
}
/* sobrevol de la ruta. La càmera no segueix cada punt del GPS ni cada sot del terreny: abans hi anava enganxada i feia salts.
   El camí, el rumb i l'altitud es suavitzen abans de sortir, i si el mòbil perd una imatge la càmera no salta per recuperar-la. */
const flyNom = () => st.follow ? st.follow.name : $('#pName').textContent || 'la ruta';
const flyTxt = () => { const b = $('#v3fly'); if (!v3.fly) b.innerHTML = `<span>Recorre</span> <b>${esc(flyNom())}</b>`; };
function stopFly() { if (v3.fly) { cancelAnimationFrame(v3.fly.raf); v3.fly = null; if (m3) try { m3.setCenterClampedToGround(true); } catch (e) {} flyTxt(); } }
const suavitza = (a, r) => { const n = a.length; let x = Float64Array.from(a); for (let k = 0; k < 3; k++) { const y = new Float64Array(n), S = new Float64Array(n + 1); for (let i = 0; i < n; i++) S[i + 1] = S[i] + x[i]; for (let i = 0; i < n; i++) { const w = Math.min(r, i, n - 1 - i); y[i] = (S[i + w + 1] - S[i - w]) / (2 * w + 1); } x = y; } return x; };
async function startFly() {
  const R = route3d(); if (!R || !m3) return;
  const F = v3.fly = {raf: 0}, B = $('#v3fly'); B.innerHTML = '<b>Preparant…</b>';
  const t = R.t, n = t.lat.length, D = [0];
  for (let i = 1; i < n; i++) D.push(D[i - 1] + (t.brk && t.brk[i] ? 0 : RIC.hav([t.lat[i - 1], t.lon[i - 1]], [t.lat[i], t.lon[i]])));
  const tot = D[n - 1]; if (!(tot > 50)) return stopFly();
  // punts cada 40 m (o més, si la ruta és molt llarga)
  const pas = Math.max(40, tot / 4000), N = Math.max(3, Math.round(tot / pas) + 1), la = [], lo = [];
  for (let i = 0, k = 0; i < N; i++) { const d = Math.min(tot, i * tot / (N - 1)); while (k < n - 2 && D[k + 1] < d) k++; const f = D[k + 1] > D[k] ? (d - D[k]) / (D[k + 1] - D[k]) : 0; la.push(t.lat[k] + f * (t.lat[k + 1] - t.lat[k])); lo.push(t.lon[k] + f * (t.lon[k + 1] - t.lon[k])); }
  let el = null; try { const e = await ask2('ele', {pts: la.map((v, i) => [v, lo[i]])}); let u = 0; el = Array.from(e, v => u = isFinite(v) ? v : u); } catch (e) {}
  if (v3.fly !== F || !m3) return;
  const r = m => Math.max(1, Math.round(m / pas)), A = suavitza(la, r(180)), O = suavitza(lo, r(180)), Z = el ? suavitza(el, r(500)) : null;
  // rumb: cap on serà la ruta d'aquí a uns 700 m, sense salts de 360°
  const bx = [], cosl = Math.cos(la[0] * Math.PI / 180), W = r(700); let u = null;
  for (let i = 0; i < N; i++) { const a = Math.max(0, i - r(200)), b = Math.min(N - 1, i + W); let g = Math.atan2((O[b] - O[a]) * cosl, A[b] - A[a]) * 180 / Math.PI; if (Math.hypot(O[b] - O[a], A[b] - A[a]) < 1e-5) g = u ?? 0; if (u != null) g = u + ((g - u + 540) % 360 + 360) % 360 - 180; bx.push(u = g); }
  const G = suavitza(bx, r(450)), val = (X, p) => { const i = Math.min(N - 2, Math.floor(p)), f = p - i; return X[i] + f * (X[i + 1] - X[i]); };
  const cam = d => { const p = d / tot * (N - 1), c = {center: [val(O, p), val(A, p)], bearing: val(G, p), pitch: 58, zoom: 13}; if (Z) c.elevation = val(Z, p) * v3.exag; return c; };
  // primer s'hi acosta i després surt a poc a poc; uns 160 m per segon, entre 25 s i 4 minuts
  const vel = tot / Math.max(25, Math.min(240, tot / 160));
  try { m3.setCenterClampedToGround(!Z); } catch (e) {}
  const C0 = {c: m3.getCenter(), b: m3.getBearing(), p: m3.getPitch(), z: m3.getZoom(), e: m3.transform.elevation}, C1 = cam(0), db = ((C1.bearing - C0.b + 540) % 360 + 360) % 360 - 180;
  let d = 0, l = 0, k = 0, txt = 0;
  const step = ts => {
    if (v3.fly !== F || !m3) return;
    const dt = l ? Math.min(50, ts - l) / 1000 : 0; l = ts;
    if (k < 1) { k = Math.min(1, k + dt / 1.8); const s = k * k * (3 - 2 * k), c = {center: [C0.c.lng + s * (C1.center[0] - C0.c.lng), C0.c.lat + s * (C1.center[1] - C0.c.lat)], bearing: C0.b + s * db, pitch: C0.p + s * (58 - C0.p), zoom: C0.z + s * (13 - C0.z)}; if (Z) c.elevation = C0.e + s * (C1.elevation - C0.e); m3.jumpTo(c); }
    else { F.t = (F.t || 0) + dt; d = Math.min(tot, d + vel * dt * Math.min(1, .15 + F.t / 2, .1 + (tot - d) / (vel * 1.5))); m3.jumpTo(cam(d)); }
    if (ts - txt > 400) { txt = ts; B.innerHTML = `<span>Atura</span> <b>${esc(flyNom())}</b> <span>${fmtN(d / 1000, 1)} de ${fmtN(tot / 1000, 1)} km</span>`; }
    if (tot - d > 1) F.raf = requestAnimationFrame(step); else stopFly();
  };
  F.raf = requestAnimationFrame(step);
}
$('#b3d').onclick = open3D;
$('#v3close').onclick = close3D;
$('#v3fly').onclick = () => v3.fly ? stopFly() : startFly();
$('#v3base').addEventListener('click', e => {
  const b = e.target.closest('[data-b]'); if (!b || !m3) return;
  v3.base = b.dataset.b; ls.set('b3', v3.base);
  $$('#v3base button').forEach(x => x.classList.toggle('on', x === b));
  for (const mk of v3.mk.values()) mk.remove(); v3.mk.clear();
  m3.setStyle(style3d(v3.base));
});
$('#v3exag').setAttribute('aria-label', 'Exageració del relleu: ' + v3.exag);
$('#v3exag').onclick = () => { v3.exag = v3.exag > 1.4 ? 1 : v3.exag > 1.1 ? 1.6 : 1.3; ls.set('exag', v3.exag); toast('Relleu ×' + String(v3.exag).replace('.', ','), 1500); $('#v3exag').setAttribute('aria-label', 'Exageració del relleu: ' + v3.exag); try { m3 && m3.setTerrain({source: 'dem', exaggeration: v3.exag}); } catch (e) {} };

/* ---------- importar (tot es llegeix al fil de fons) ---------- */
$('#file').onchange = e => { const f = [...e.target.files]; e.target.value = ''; importFiles(f); };
let dragN = 0;
addEventListener('dragenter', e => { if ([...e.dataTransfer.types].includes('Files')) { dragN++; $('#drop').hidden = false; } });
addEventListener('dragleave', () => { if (--dragN <= 0) { dragN = 0; $('#drop').hidden = true; } });
addEventListener('dragover', e => e.preventDefault());
addEventListener('drop', e => { e.preventDefault(); dragN = 0; $('#drop').hidden = true; if (e.dataTransfer.files.length) importFiles([...e.dataTransfer.files]); });
async function importFiles(files, unir) {
  if (!files.length) return;
  toast('Llegint…', 0);
  const sigDone = () => { const o = new Set(); for (const id of new Set([...st.auto.keys(), ...Object.keys(st.marks)])) { const p = st.pts.get(id); if (p && significant(p) && done(p).any) o.add(id); } return o; };
  const before = sigDone();
  try {
    const r = await ask('import', {files, unir}); if (unir) r.imported = await uneixNoves(r.imported);
    r.nous = 0; for (const id of sigDone()) if (!before.has(id)) r.nous++;
    for (const id of r.imported) st.deleted.delete(id); saveKV();
    toast([r.ok && (r.ok === 1 ? '1 activitat nova' : `${fmtN(r.ok)} activitats noves`), r.dup && (r.dup === 1 ? 'Ja hi era' : `${fmtN(r.dup)} ja hi eren`), r.skip && `${fmtN(r.skip)} sense GPS`, r.bad && `${fmtN(r.bad)} no s'han pogut llegir`, r.nous && `${fmtN(r.nous)} cims o colls nous`].filter(Boolean).join(' · ') || 'Cap activitat nova', 7000);
    if (r.ok) { st.wantFit = !st.follow; tracksChanged(); }
    return r;
  } catch (err) { toast('Error llegint els fitxers: ' + err.message, 6000); }
}
async function fesCopia() {
  const trekgeo = {}, docs = await ask('export');
  for (const id of Object.keys(st.ugeo)) { const g = await DB.get('trekgeo:' + id).catch(() => null); if (g) trekgeo[id] = g; }
  const obsF = {}; for (const o of OB.L) if (o.f) { const f = await DB.get('obsf:' + o.id).catch(() => null); if (f) obsF[o.id] = f; }
  return new Blob([JSON.stringify({app: 'rutes-i-cims', v: 3, at: new Date().toISOString(), tracks: docs, marks: st.marks, custom: st.custom, deleted: [...st.deleted], goals: st.goals, plans: st.plans.map(senseTmp), ulists: st.ulists, listAdds: st.listAdds, actsDone: st.actDone, ordre: st.ordre, cxCor: ls.get('cxCor', []), gelNotes: ls.get('gelNotes', {}), gelEnl: ls.get('gelEnl', []), obs: OB.L, obsF, pvr: PV(), trekgeo})], {type: 'application/json'});
}
async function makeBackup() {
  toast('Preparant la còpia…', 0); let blob; try { blob = await fesCopia(); } catch (e) { return toast('No s\'ha pogut fer la còpia: ' + e.message, 8000); }
  $('#toast').hidden = true;
  if (await shareFile(blob, `rutes-i-cims-${today()}.json`, 'Còpia de Rutes i cims')) { ls.set('copiaAt', today()); invalidate('ajustos'); }
}

/* ---------- compartir una sortida com a imatge ----------
   Tot es dibuixa al mòbil: el relleu surt del model del terreny (paquet o xarxa), el traçat i els cims, de l'activitat. */
const COMP = {f: ls.get('compF', 'hist'), e: ls.get('compE', 'nit'), noms: true, perfil: true, foto: null, rel: new Map(), m: null, t: null, P: [], seq: 0};
const FORM = {hist: [1080, 1920, 250, 330], post: [1080, 1350, 64, 60]};   // ample, alt i el marge de dalt i de baix que Instagram tapa a les històries
const ESTIL = {nit: {txt: '#fff', sub: 'rgba(255,255,255,.8)', ruta: '#ffcf33', vora: 'rgba(8,12,17,.85)', vel: '8,12,17', cim: '#fff'}, dia: {txt: '#11181e', sub: 'rgba(17,24,30,.75)', ruta: '#e0301e', vora: 'rgba(255,255,255,.92)', vel: '246,243,236', cim: '#11181e'}};
ESTIL.foto = ESTIL.nit;
async function compRelleu(bb, W, H, e) {
  const k = bb.map(x => x.toFixed(4)).join() + W + e; if (COMP.rel.has(k)) return COMP.rel.get(k);
  const r = await ask2('relleu', {bb, w: W, h: H}), im = new ImageData(W, H), D = im.data, rg = Math.max(300, r.hi - r.lo);
  // de nit, blau pissarra; de dia, dels verds de la vall als blancs dels cims
  const R = [[0, [150, 171, 128]], [.3, [188, 192, 146]], [.55, [214, 199, 164]], [.8, [222, 213, 199]], [1, [250, 250, 248]]];
  for (let i = 0; i < r.O.length; i++) {
    const s = r.O[i] / 255, q = Math.max(0, Math.min(1, (r.E[i] - r.lo) / rg)), o = i * 4;
    if (e === 'dia') { let a = R[0], b = R[R.length - 1]; for (let j = 1; j < R.length; j++) if (q <= R[j][0]) { a = R[j - 1]; b = R[j]; break; } const u = (q - a[0]) / (b[0] - a[0] || 1), l = .42 + .72 * s; for (let c = 0; c < 3; c++) D[o + c] = Math.min(255, (a[1][c] + u * (b[1][c] - a[1][c])) * l); }
    else { const l = Math.pow(s, 1.25) * (.6 + .5 * q); D[o] = 9 + 150 * l; D[o + 1] = 14 + 168 * l; D[o + 2] = 21 + 186 * l; }
    D[o + 3] = 255;
  }
  const c = document.createElement('canvas'); c.width = W; c.height = H; c.getContext('2d').putImageData(im, 0, 0); if (COMP.rel.size > 5) COMP.rel.clear(); COMP.rel.set(k, c); return c;
}
const compLinies = (x, txt, w, max) => { const P = txt.split(/\s+/), L = []; let l = ''; for (const p of P) { const n = l ? l + ' ' + p : p; if (x.measureText(n).width <= w || !l) l = n; else { L.push(l); l = p; } } L.push(l); if (L.length > max) { L.length = max; while (x.measureText(L[max - 1] + '…').width > w) L[max - 1] = L[max - 1].slice(0, -1); L[max - 1] += '…'; } return L; };
async function compDibuixa(cv, op) {
  const {m, t, P} = op, [W, H, dalt, baix] = FORM[op.f], S = ESTIL[op.e], x = cv.getContext('2d'), F = n => `${n} "Barlow Condensed", Barlow, sans-serif`, foto = op.e === 'foto' && op.foto;
  await Promise.all(['700 100px "Barlow Condensed"', '600 100px "Barlow Condensed"', '500 30px Barlow', '600 30px Barlow'].map(f => document.fonts.load(f).catch(() => {})));
  if (cv.width !== W || cv.height !== H) { cv.width = W; cv.height = H; } const M = 72, n = t.lat.length;
  // títol: el nom i la data. Es calcula primer perquè diu on comença el mapa
  x.font = F('700 118px'); let mida = 118, noms = compLinies(x, m.name || 'Sortida', W - 2 * M, 2); if (noms.length > 1 || noms[0].endsWith('…')) { mida = 98; x.font = F('700 98px'); noms = compLinies(x, m.name || 'Sortida', W - 2 * M, 2); }
  const yT = dalt + (op.f === 'hist' ? 10 : 0), hT = 46 + noms.length * mida * .96, xf = [[fmtN((m.dist || 0) / 1000, 1), 'km'], m.gain && ['↑ ' + fmtN(m.gain), 'm']].filter(Boolean); if (m.mt) xf.push([fmtDur(m.mt / 3600), '']); else if (m.maxEle) xf.push(['▲ ' + fmtN(m.maxEle), 'm']);
  const perf = op.perfil && t.hasEle, yS = H - baix - 74, hPf = perf ? 190 : 0, yPf = yS - 118 - hPf, mapa = foto ? [W - M - 300, yPf - 340, 300, 300] : [M + 30, yT + hT + 60, W - 2 * M - 60, yPf - 70 - (yT + hT + 60)];
  const mxx = lo => (lo + 180) / 360, myy = la => { const s = Math.sin(la * Math.PI / 180); return .5 - Math.log((1 + s) / (1 - s)) / (4 * Math.PI); }, inv = y => Math.atan(Math.sinh(Math.PI * (1 - 2 * y))) * 180 / Math.PI;
  let x0 = 1, x1 = 0, y0 = 1, y1 = 0; for (let i = 0; i < n; i++) { const a = mxx(t.lon[i]), b = myy(t.lat[i]); x0 = Math.min(x0, a); x1 = Math.max(x1, a); y0 = Math.min(y0, b); y1 = Math.max(y1, b); }
  const esc_ = Math.min(mapa[2] / Math.max(1e-7, x1 - x0), mapa[3] / Math.max(1e-7, y1 - y0), foto ? Infinity : 1080 / (3500 / 40075016 / Math.cos(t.lat[0] * Math.PI / 180))), ox = mapa[0] + mapa[2] / 2 - (x0 + x1) / 2 * esc_, oy = mapa[1] + mapa[3] / 2 - (y0 + y1) / 2 * esc_, X = lo => mxx(lo) * esc_ + ox, Y = la => myy(la) * esc_ + oy;
  // fons
  x.globalAlpha = 1; x.fillStyle = `rgb(${S.vel})`; x.fillRect(0, 0, W, H);
  if (foto) { const k = Math.max(W / foto.width, H / foto.height), w = foto.width * k, h = foto.height * k; x.drawImage(foto, (W - w) / 2, (H - h) / 2, w, h); }
  else try { const c = await compRelleu([inv((H - oy) / esc_), -ox / esc_ * 360 - 180, inv(-oy / esc_), (W - ox) / esc_ * 360 - 180], W / 2, H / 2, op.e); x.imageSmoothingQuality = 'high'; x.drawImage(c, 0, 0, W, H); } catch (e) { op.senseRelleu = true; }
  const vel = (a, b, oa, ob) => { const g = x.createLinearGradient(0, a, 0, b); g.addColorStop(0, `rgba(${S.vel},${oa})`); g.addColorStop(1, `rgba(${S.vel},${ob})`); x.fillStyle = g; x.fillRect(0, Math.min(a, b), W, Math.abs(b - a)); };
  vel(0, yT + hT + 190, foto ? .55 : .86, 0); { const a = yPf - (foto ? 420 : 190), b = yPf + 40; vel(a, b, 0, .88); x.fillStyle = `rgba(${S.vel},.88)`; x.fillRect(0, b, W, H - b); }
  // el traçat
  x.lineJoin = x.lineCap = 'round'; const cam = () => { x.beginPath(); for (let i = 0; i < n; i++) t.brk && t.brk[i] ? x.moveTo(X(t.lon[i]), Y(t.lat[i])) : x.lineTo(X(t.lon[i]), Y(t.lat[i])); };
  const g = foto ? 7 : 11; cam(); x.strokeStyle = S.vora; x.lineWidth = g + 9; x.stroke(); cam(); x.strokeStyle = S.ruta; x.lineWidth = g; x.stroke();
  if (!foto) { x.beginPath(); x.arc(X(t.lon[0]), Y(t.lat[0]), 13, 0, 7); x.fillStyle = '#fff'; x.fill(); x.lineWidth = 6; x.strokeStyle = S.vora[5] === '8' || op.e === 'nit' ? '#0b1016' : S.ruta; x.stroke(); }
  // cims: triangle i nom, sense que es trepitgin
  const vist = new Set(), C = P.filter(q => q.p.k === 'p' && !vist.has(q.p.id) && vist.add(q.p.id)).sort((a, b) => (b.p.ele || 0) - (a.p.ele || 0)), cims = (C.length ? C : P.filter(q => q.p.k === 'c' && !vist.has(q.p.id) && vist.add(q.p.id))).slice(0, 6), ocup = [];
  if (!foto) for (const q of cims) ocup.push([X(q.p.lon) - 26, Y(q.p.lat) - 32, X(q.p.lon) + 26, Y(q.p.lat) + 20]);
  const trep = (l, u, w) => { let c = 0; for (let i = 0; i < n; i++) { const a = X(t.lon[i]), b = Y(t.lat[i]); if (a > l - 6 && a < l + w + 6 && b > u - 32 && b < u + 44) c++; } return c; };   // punts del traçat que taparia un nom
  if (!foto) for (const q of cims) {
    const a = X(q.p.lon), b = Y(q.p.lat); x.beginPath(); x.moveTo(a, b - 24); x.lineTo(a + 21, b + 13); x.lineTo(a - 21, b + 13); x.closePath(); x.lineWidth = 8; x.strokeStyle = op.e === 'dia' ? '#fff' : '#0b1016'; x.stroke(); x.fillStyle = S.ruta; x.fill();
    if (!op.noms) continue; x.font = '600 34px Barlow, sans-serif'; const w1 = x.measureText(q.p.name).width; x.font = '500 29px Barlow, sans-serif'; const al = q.p.ele ? fmtN(q.p.ele) + ' m' : '', w = Math.max(w1, x.measureText(al).width);
    const op_ = [[a + 34, b - 16], [a - 34 - w, b - 16], [a - w / 2, b - 78], [a - w / 2, b + 54], [a + 30, b - 70], [a - 30 - w, b - 70], [a + 30, b + 40], [a - 30 - w, b + 40]].map(([l, u]) => [Math.max(24, Math.min(W - 24 - w, l)), u]).map(q => [...q, trep(q[0], q[1], w)]).sort((p, q) => p[2] - q[2]), ll = op_.find(([l, u]) => u > yT + hT && u + 40 < yPf - 10 && !ocup.some(o => l < o[2] && l + w > o[0] && u - 32 < o[3] && u + 42 > o[1])); if (!ll) continue;
    ocup.push([ll[0] - 8, ll[1] - 34, ll[0] + w + 8, ll[1] + 46]); x.lineWidth = 9; x.strokeStyle = S.vora; const po = (f, tx, y) => { x.font = f; x.strokeText(tx, ll[0], y); x.fillStyle = S.cim; x.fillText(tx, ll[0], y); }; po('600 34px Barlow, sans-serif', q.p.name, ll[1] + 4); if (al) po('500 29px Barlow, sans-serif', al, ll[1] + 37);
  }
  // text de dalt
  x.fillStyle = S.sub; x.font = '500 34px Barlow, sans-serif'; x.textBaseline = 'alphabetic'; if (m.date) x.fillText(new Date(m.date + 'T12:00').toLocaleDateString('ca-ES', {day: 'numeric', month: 'long', year: 'numeric'}), M, yT + 30);
  x.fillStyle = S.txt; x.font = F(`700 ${mida}px`); noms.forEach((l, i) => x.fillText(l, M - 3, yT + 46 + mida * (.86 + i * .96)));
  // perfil
  if (perf) {
    const D = t.d[n - 1] || 1; let lo = Infinity, hi = -Infinity; for (const e of t.ele) { lo = Math.min(lo, e); hi = Math.max(hi, e); } if (hi - lo < 150) hi = lo + 150; const px = k => M + k / D * (W - 2 * M), py = e => yPf + hPf - 6 - (e - lo) / (hi - lo) * (hPf - 24), pas = Math.max(1, Math.floor(n / 900));
    const co = () => { x.beginPath(); for (let i = 0; i < n; i += pas) x.lineTo(px(t.d[i]), py(t.ele[i])); x.lineTo(px(D), py(t.ele[n - 1])); }; co(); x.lineTo(px(D), yPf + hPf); x.lineTo(px(0), yPf + hPf); x.closePath(); x.globalAlpha = .28; x.fillStyle = S.ruta; x.fill(); x.globalAlpha = 1; co(); x.lineWidth = 6; x.strokeStyle = S.ruta; x.stroke();
  }
  // xifres i signatura
  x.textBaseline = 'alphabetic'; const q = xf.map(([a, b]) => { x.font = F('700 96px'); const w1 = x.measureText(a).width; x.font = F('600 46px'); return [a, b, w1, w1 + (b ? 12 + x.measureText(b).width : 0)]; }), tot = q.reduce((s, z) => s + z[3], 0), gap = q.length > 1 ? Math.min(90, (W - 2 * M - tot) / (q.length - 1)) : 0; let a = M;
  for (const [n1, u, w1, w] of q) { x.fillStyle = S.txt; x.font = F('700 96px'); x.fillText(n1, a, yS - 6); x.fillStyle = S.sub; x.font = F('600 46px'); if (u) x.fillText(u, a + w1 + 12, yS - 6); a += w + gap; }
  if (!COMP.ico) COMP.ico = await new Promise(r => { const i = new Image(); i.onload = () => r(i); i.onerror = () => r(null); i.src = 'icons/icon-192.png'; });
  const yM = yS + 58; if (COMP.ico) { x.save(); x.beginPath(); x.roundRect(M, yM - 31, 42, 42, 10); x.clip(); x.drawImage(COMP.ico, M, yM - 31, 42, 42); x.restore(); } x.fillStyle = S.sub; x.font = '600 29px Barlow, sans-serif'; x.fillText('Rutes i cims', M + 56, yM);
  if (!foto) { x.font = '500 20px Barlow, sans-serif'; x.textAlign = 'right'; x.fillText('Cims © OpenStreetMap · Relleu Mapterhorn', W - M, yM); x.textAlign = 'left'; }
}
async function obreComp() {
  COMP.m = prof.m; COMP.t = prof.t; COMP.P = prof.peaks.slice(); if (COMP.e === 'foto' && !COMP.foto) COMP.e = 'nit';
  $('#comp').hidden = false; document.body.classList.add('incomp'); await compPinta();
}
async function compPinta() {
  const seq = ++COMP.seq, op = {...COMP}; $$('#comp [data-cf]').forEach(b => b.classList.toggle('on', b.dataset.cf === COMP.f)); $$('#comp [data-ce]').forEach(b => b.classList.toggle('on', b.dataset.ce === COMP.e)); $$('#comp [data-ct]').forEach(b => { b.classList.toggle('on', COMP[b.dataset.ct]); b.setAttribute('aria-pressed', COMP[b.dataset.ct]); });
  $('#comp').classList.add('fent'); const c = document.createElement('canvas'); try { await compDibuixa(c, op); } catch (e) { toast('No s\'ha pogut fer la imatge: ' + e.message, 5000); }
  if (seq !== COMP.seq) return; const v = $('#compCv'); v.width = c.width; v.height = c.height; v.getContext('2d').drawImage(c, 0, 0); $('#comp').classList.remove('fent'); if (op.senseRelleu) toast('Aquí no hi ha el relleu baixat i no tens connexió: la imatge surt sense muntanyes', 5000);
}
const compTanca = () => { $('#comp').hidden = true; document.body.classList.remove('incomp'); };
$('#comp').onclick = async e => {
  const q = s => e.target.closest(s); if (q('[data-cx]')) return compTanca();
  const f = q('[data-cf]'); if (f) { COMP.f = f.dataset.cf; ls.set('compF', COMP.f); return compPinta(); }
  const s = q('[data-ce]'); if (s) { if (s.dataset.ce === 'foto') return $('#compFoto').click(); COMP.e = s.dataset.ce; ls.set('compE', COMP.e); return compPinta(); }
  const t = q('[data-ct]'); if (t) { COMP[t.dataset.ct] = !COMP[t.dataset.ct]; return compPinta(); }
  if (q('[data-cg]') || q('[data-cd]')) {
    const b = await new Promise(r => $('#compCv').toBlob(r, 'image/jpeg', .93)), nom = slug(COMP.m.name || 'sortida') + (COMP.f === 'hist' ? '-historia' : '') + '.jpg';
    if (q('[data-cg]')) return comparteixImatge(b, nom, COMP.m.name);
    if (NATIVE) { try { const {on} = await desaFitxer(b, nom); toast(on ? `Desada a Documents › Rutes i cims › ${on}` : 'No s\'ha pogut desar', 6000); } catch (er) { toast('No s\'ha pogut desar: ' + (er.message || er), 6000); } }
    else { const a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = nom; a.click(); }
  }
};
$('#compFoto').onchange = async e => { const f = e.target.files[0]; e.target.value = ''; if (!f) return; try { COMP.foto = await createImageBitmap(f, {imageOrientation: 'from-image'}); COMP.e = 'foto'; compPinta(); } catch (er) { toast('No s\'ha pogut obrir la foto', 4000); } };
// al mòbil només se'n fa una còpia temporal per passar-la a l'altra app
async function comparteixImatge(b, nom, titol) {
  if (!NATIVE) return shareFile(b, nom, titol);
  try { const F = PLUG('Filesystem'), S = 3 << 19; let uri; for (let o = 0; o < b.size; o += S) { const data = await b64(b.slice(o, o + S)); if (!o) uri = (await F.writeFile({path: nom, data, directory: 'CACHE'})).uri; else await F.appendFile({path: nom, data, directory: 'CACHE'}); } await PLUG('Share').share({title: titol, files: [uri]}); } catch (e) { if (!/cancel/i.test(e.message || '')) toast('No s\'ha pogut compartir: ' + (e.message || e), 6000); }
}
/* ---------- rutes circulars ---------- */
const VOP = {peu: {nom: 'A peu', min: 4, max: 40, pas: 1, km: 12}, trail: {nom: 'Trail', min: 4, max: 40, pas: 1, km: 12}, asfalt: {nom: 'Asfalt', min: 3, max: 30, pas: 1, km: 10}, bici: {nom: 'Bici carretera', min: 20, max: 100, pas: 5, km: 50}, esqui: {nom: 'Esquí', min: 4, max: 24, pas: 1, km: 10}};
const voKm = p => ls.get('voKm_' + p, VOP[p].km), voProf0 = VOP[ls.get('voProf', 'peu')] ? ls.get('voProf', 'peu') : 'bici';
const VO = {on: false, km: voKm(voProf0), prof: voProf0, a: null, V: null, k: 0, ly: L.layerGroup(), seq: 0};
const voMode = p => p === 'trail' ? 'trail' : p === 'asfalt' ? 'corre' : PROFS[p].mode;
const VOC = ['#ffcf33', '#4cd3ff', '#ff8fb1'];
function obreVolta() {
  if (st.follow) return toast('Atura el seguiment per buscar una volta', 3000);
  tancaIdea(); VO.on = true; VO.P = null; $('#volta').classList.remove('ports'); $('#volta .ph b').textContent = 'Ruta circular'; VO.V = null; VO.a = null; VO.ly.clearLayers().addTo(map); map.closePopup(); tancaFitxa(); if (st.sel) selectTrack(null); $('#prof').hidden = true; lineLayer.clearLayers();
  document.body.classList.add('planning'); setTimeout(carpPinta, 0); $('#volta').hidden = false; if (!ample()) setSheet('peek'); pintaVolta();
}
function tancaVolta() { VO.on = false; VO.P = null; VO.seq++; VO.ly.remove(); $('#volta').hidden = true; document.body.classList.remove('planning'); setSheet(sheetState, true); $('#volta').classList.remove('idea'); if (VO.deId) { VO.deId = false; if (!ample() && curPanel() === 'sugg') setSheet('mig'); if (curPanel() === 'sugg' && ID.t === 'corre') { pintaIdees(); coEnquadra(); } } }
function pintaVolta(txt) {
  if (VO.P) return vpPinta(txt);
  { const o = VOP[VO.prof], i = $('#voKm'); i.min = o.min; i.max = o.max; i.step = o.pas; i.value = VO.km; } $('#voKmT').textContent = VO.km + ' km'; $$('#volta [data-vp]').forEach(b => b.classList.toggle('on', b.dataset.vp === VO.prof));
  const V = VO.V, h = txt ? `<p class="hint">${txt}</p>` : V ? `<div class="vols">${V.map((v, i) => `<button type="button" data-vk="${i}" class="${i === VO.k ? 'on' : ''}" style="--c:${VOC[i]}"><b>${fmtN(v.km, 1)} km</b><span>↑ ${fmtN(v.up)} m · ${tempsR(v.km, v.up, voMode(VO.prof))}</span><small>${esc(v.nom)}</small></button>`).join('')}</div>${VO.prof === 'esqui' ? '<p class="hint voav">Traçada només amb el pendent del terreny. Mira el butlletí i decideix-ho tu a lloc.</p>' : ''}` : '';
  $('#voRes').innerHTML = h; $('#voFes').hidden = !V || !!txt; $('#voCerca').hidden = !!V && !txt; $('#voCerca').disabled = !VO.a; $('#voCerca').textContent = VO.a ? 'Busca 3 voltes' : 'Toca el mapa'; $('#voAqui').hidden = !!V && !txt;
}
function pintaVoltes() {
  VO.ly.clearLayers(); if (VO.V) { const O = VO.V.map((v, i) => i).filter(i => i !== VO.k).concat(VO.k); for (const i of O) { const v = VO.V[i], ll = [...v.a.c, ...v.b.c.slice(1)].map(p => [p[0], p[1]]), s = i === VO.k; L.polyline(ll, {color: '#0b0f13', weight: s ? 8 : 5, opacity: s ? .6 : .3, interactive: false}).addTo(VO.ly); L.polyline(ll, {color: VOC[i], weight: s ? 4.5 : 3, opacity: s ? 1 : .6, interactive: false}).addTo(VO.ly); } }
  if (VO.a) L.circleMarker(VO.a, {radius: 8, color: '#0b0f13', weight: 2.5, fillColor: '#fff', fillOpacity: 1, interactive: false}).addTo(VO.ly);
}
function voltaPunt(ll) { VO.a = [ll.lat, ll.lng]; VO.V = null; VO.seq++; pintaVoltes(); pintaVolta(); }
// per on passa cada volta: cims, colls i refugis a menys de 60 m. Corrent, si no en toca cap, cap a on va
const rumbDe = (a, b) => { const y = b[0] - a[0], x = (b[1] - a[1]) * Math.cos(a[0] * Math.PI / 180); return (Math.atan2(x, y) * 180 / Math.PI + 360) % 360; };
async function voNoms(V, a, km, prof) {
    const bici = prof === 'bici', corre = prof === 'trail' || prof === 'asfalt';
    const R = await ask('entorn', {lat: a[0], lon: a[1], km: Math.min(bici ? 40 : 14, km * .55)}); for (const x of R) addPt(x);
    const Q = [...new Set(R.map(x => st.pts.get(String(x[0]))).concat([...st.pts.values()].filter(p => p.k === 'r')))].filter(p => p && p.name && significant(p) && (!bici || isRoadCol(p)));
    for (const v of V) { const L_ = [...v.a.c, ...v.b.c], T = []; for (const p of Q) { for (const c of L_) if (Math.abs(c[0] - p.lat) < .0006 && hav(c[0], c[1], p.lat, p.lon) < 60) { T.push(p); break; } } T.sort((a, b) => (b.k === 'p') - (a.k === 'p') || (b.ele || 0) - (a.ele || 0)); v.pas = T; const g = v.gir && st.pts.get(v.gir); if (g) { v.pas = [g, ...T.filter(p => p !== g)]; } v.nom = g ? g.name + ' · ' + (v.p30 ? `${fmtDist(v.p30 / 1000)} a 30° o més` : 'tot per sota de 30°') : bici ? [T.length ? T.slice(0, 2).map(p => p.name).join(' i ') : '', v.gran > .15 ? `${Math.round(v.gran * 100)} % per carretera principal` : T.length ? '' : 'Carreteres petites'].filter(Boolean).join(' · ') : T.length ? T.slice(0, 2).map(p => p.name).join(' i ') : [v.car > .5 ? 'Sobretot per pista' : 'Sobretot per corriol', v.rep > .08 ? 'repeteix un tros' : ''].filter(Boolean).join(', '); if (corre) { v.lloc = prof === 'trail' && T.length ? T.slice(0, 2).map(p => p.name).join(' i ') : 'Cap ' + RUMB[Math.round(rumbDe(a, v.lluny) / 45) % 8]; v.nota = prof === 'trail' ? [v.cor > .05 ? `${Math.round(v.cor * 100)} % corriol` : '', v.asf > .25 ? `${Math.round(v.asf * 100)} % asfalt` : v.cor > .05 ? '' : 'per pista'].filter(Boolean).join(', ') : v.gran > .12 ? `${Math.round(v.gran * 100)} % per carretera gran` : ''; v.nom = [v.lloc, v.nota].filter(Boolean).join(' · '); } if (!bici && v.dif > .02) v.nom += ' · té trossos T4 o més'; }
}
async function cercaVoltes() {
  const seq = ++VO.seq; pintaVolta('Buscant camins…'); $('#voCerca').disabled = true;
  try {
    const bici = VO.prof === 'bici', cc = VO.prof === 'esqui' ? (await ask('entorn', {lat: VO.a[0], lon: VO.a[1], km: Math.min(9, VO.km * .45)})).map(x => { addPt(x); return st.pts.get(String(x[0])); }).filter(p => p && p.k !== 'r' && p.name && !isRoadCol(p)).map(p => [p.lat, p.lon, p.name, p.k, p.id]) : null; if (seq !== VO.seq) return;
    const r = await ask2('voltes', {a: VO.a, km: VO.km, prof: VO.prof, cc}); if (seq !== VO.seq) return;
    if (!r.V || !r.V.length) { VO.V = null; pintaVoltes(); return pintaVolta({mapa: foraEu(VO.a[0], VO.a[1]) ? 'Fora d\'Europa encara no hi ha rutes circulars. Pots dibuixar-la.' : 'Cal tenir la zona baixada: Ajustos › Mapes sense connexió.', lluny: 'Massa lluny de cap camí. Toca\'n un més a prop.'}[r.no] || `No surt cap volta d'uns ${VO.km} km des d'aquí. Prova una altra distància o un altre punt.`); }
    await voNoms(r.V, VO.a, VO.km, VO.prof); if (seq !== VO.seq) return;
    VO.V = r.V; VO.k = 0; pintaVoltes(); pintaVolta(); const bb = L.latLngBounds(r.V.flatMap(v => [...v.a.c, ...v.b.c].map(p => [p[0], p[1]]))); requestAnimationFrame(() => map.fitBounds(bb, {...padPl('#volta'), maxZoom: 15}));
  } catch (e) { if (seq === VO.seq) pintaVolta('No s\'ha pogut buscar: ' + esc(e.message)); }
}
$('#voKm').oninput = e => { VO.km = +e.target.value; ls.set('voKm_' + VO.prof, VO.km); if (VO.V) { VO.V = null; VO.seq++; pintaVoltes(); } pintaVolta(); };
$('#voCerca').onclick = () => VO.P ? vpCerca() : cercaVoltes();
$('#voAqui').onclick = () => { toast('Buscant on ets…', 0); navigator.geolocation.getCurrentPosition(p => { $('#toast').hidden = true; if (!VO.on) return; const ll = L.latLng(p.coords.latitude, p.coords.longitude); map.setView(ll, Math.max(13, map.getZoom())); voltaPunt(ll); }, () => toast('No trobo on ets: toca el mapa', 3000), {enableHighAccuracy: true, timeout: 12000, maximumAge: 60000}); };
$('#volta').onclick = e => {
  const p = e.target.closest('[data-vp]'); if (p) { VO.prof = p.dataset.vp; ls.set('voProf', VO.prof); VO.km = voKm(VO.prof); VO.V = null; VO.seq++; pintaVoltes(); return pintaVolta(); }
  const k = e.target.closest('[data-vk]'); if (k) { VO.k = +k.dataset.vk; pintaVoltes(); return pintaVolta(); }
  if (e.target.closest('#voX')) return tancaVolta();
  const vx = e.target.closest('[data-vpx]'); if (vx) { VO.P.splice(+vx.dataset.vpx, 1); VO.V = null; VO.seq++; pintaVoltes(); return pintaVolta(); }
  if (VO.P && e.target.closest('[data-vfes]')) return vpFes();
  if (e.target.closest('[data-valtres]')) { VO.V = null; pintaVoltes(); return pintaVolta(); }
  if (e.target.closest('[data-vfes]')) {   // passa a l'eina de dibuixar, on es pot retocar i desar
    const v = VO.V[VO.k], corre = VO.prof === 'trail' || VO.prof === 'asfalt', prof = corre ? 'peu' : VO.prof; VO.deId = false; tancaVolta(); PL.prof = prof; openPlanner(); PL.sport = prof; if (prof === 'peu' && !!corre !== (PL.sub === 'corre')) { PL.sub = corre ? 'corre' : ''; plMira(); } PL.nom = v.pas.length && !(corre && VO.prof === 'asfalt') ? 'Volta: ' + v.pas.slice(0, 2).map(p => p.name).join(' i ') : corre ? `${VO.prof === 'trail' ? 'Trail' : 'Asfalt'} ${fmtN(v.km, 1)} km` : ''; const a = v.a.c[0], m = v.b.c[0], q = c => [c[0], c[1]];
    PL.pts = [q(a), q(m), q(a)]; PL.segs = [{c: v.a.c, diff: v.a.diff, prof, local: true}, {c: v.b.c, diff: v.b.diff, prof, local: true}]; drawPlanner(); map.fitBounds(L.latLngBounds([...v.a.c, ...v.b.c].map(q)), {...padPl('#planner'), maxZoom: 15}); toast('Mou-ne els punts si vols, i desa-la', 3500);
  }
};
/* ---------- quin cim és? ----------
   La càmera, i a sobre l'horitzó calculat amb el relleu i els noms dels cims que no queden tapats. La brúixola del mòbil pot fallar uns graus:
   l'app compara l'horitzó calculat amb el de la imatge i es corregeix sola; també es pot arrossegar amb el dit. Sense càmera es veu el panorama dibuixat. */
for (const k of ['camFov', 'camFovMa']) try { localStorage.removeItem('ric.' + k); } catch (e) {}
const CAM = {on: false, d: null, B: null, daz: 0, dp: 0, fov: 66, zoom: 1, lent: null, lab: '', opt: null, str: null, raf: 0, sens: false, az: 0, el: .03, q: null, P: [], hit: []};
const camFov = () => CAM.pan ? CAM.fovP : CAM.fov;
/* ---------- quant abasta la càmera ----------
   Si l'angle no és el de debò, els noms surten massa junts o massa separats i no hi ha manera de quadrar-los. Surt de l'òptica del mòbil i es comprova mesurant:
   entre dos moments amb el mòbil quiet, el giroscopi diu quant has girat i la imatge quant s'ha mogut. (Abans, un pessic o un quadrat dubtós el canviaven per sempre.) */
const camCal = () => ls.get('camCal', {})[CAM.lab || ''] || null, camDesa = o => { const D = ls.get('camCal', {}); if (o) D[CAM.lab || ''] = o; else delete D[CAM.lab || '']; ls.set('camCal', D); };
const tg = f => Math.tan(f / 2 * Math.PI / 180), atg = t => 2 * Math.atan(t) * 180 / Math.PI;
function posaFov(f) { f = Math.max(30, Math.min(100, f)); CAM.dp *= tg(CAM.fov) / tg(f); CAM.fov = f; }
// l'òptica de la càmera que s'està fent servir. Un mòbil amb unes quantes càmeres dona unes quantes distàncies focals: la bona és la que dona un angle normal
const fovsDe = c => (c.F || []).map(f => atg(c.w / (2 * f))).filter(a => a > 20 && a < 140).sort((a, b) => Math.abs(a - 71) - Math.abs(b - 71));
function camOptica() {
  const O = CAM.opt, id = (/camera2?\s*(\d+)/i.exec(CAM.lab || '') || [])[1]; if (CAM.pan) return; let f = null;
  if (O && O.cams && O.cams.length) { const c = O.cams.find(q => q.id === id) || O.cams[0]; f = fovsDe(c)[0]; if (CAM.str && id != null && f && (f > 95 || f < 45) && !CAM.canvi) { const m = O.cams.map(q => [q, fovsDe(q)[0]]).filter(q => q[1] >= 50 && q[1] <= 90).sort((a, b) => Math.abs(a[1] - 71) - Math.abs(b[1] - 71))[0]; if (m && m[0].id !== id) { CAM.canvi = true; return camCanvia(m[0].id); } } }
  else if (O && O.fov > 45 && O.fov < 95) f = O.fov;
  CAM.lent = f || null; const c = camCal(); posaFov(c ? c.fov : f || 66); CAM.mesurat = !!c;
}
async function camCanvia(id) { try { const D = (await navigator.mediaDevices.enumerateDevices()).find(d => d.kind === 'videoinput' && new RegExp('camera2?\\s*' + id + '\\b', 'i').test(d.label)); if (!D) return camOptica(); CAM.str.getTracks().forEach(t => t.stop()); await camVideo(D.deviceId); } catch (e) { camOptica(); } }
const MD = {K: [], E: [], t: 0};
function camQuiet() { const H = CAM.hist || [], u = H[H.length - 1]; if (!u || performance.now() - u.t > 200 || u.t - H[0].t < 200) return null; const d = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]); for (const h of H) if (u.t - h.t < 280 && (d(h.f, u.f) > .0065 || d(h.r, u.r) > .0065)) return null; return u; }
function camMida() {
  const v = $('#camV'), {W, H} = camMarc(), c0 = camCal(); if (!W || !v.videoWidth || CAM.pan || c0 && c0.ma) return; const q = camQuiet(); if (!q) return;
  const ang = (a, b) => Math.acos(Math.max(-1, Math.min(1, a.f[0] * b.f[0] + a.f[1] * b.f[1] + a.f[2] * b.f[2]))) * 57.2958; if (MD.K.length && ang(MD.K[MD.K.length - 1], q) < 2.5) return;
  const k = 220 / Math.max(W, H), w = Math.round(W * k), h = Math.round(H * k), cv = MD.cv = MD.cv || document.createElement('canvas'); if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; }
  const x = cv.getContext('2d', {willReadFrequently: true}), z = CAM.zoom; x.setTransform(k, 0, 0, k, 0, 0); CAM.zoom = 1; camVideoA(x, W, H); CAM.zoom = z; const I = x.getImageData(0, 0, w, h).data, g = new Float32Array(w * h), S = new Float64Array((w + 1) * (h + 1));
  for (let j = 0; j < h; j++) { let s = 0; for (let i = 0; i < w; i++) { const o = j * w + i, l = I[o * 4] * .3 + I[o * 4 + 1] * .59 + I[o * 4 + 2] * .11; g[o] = l; s += l; S[(j + 1) * (w + 1) + i + 1] = S[j * (w + 1) + i + 1] + s; } }
  const G = new Float32Array(w * h), R = 9; for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const a = Math.max(0, i - R), b = Math.min(w, i + R + 1), c = Math.max(0, j - R), d = Math.min(h, j + R + 1); G[j * w + i] = Math.max(-28, Math.min(28, g[j * w + i] - (S[d * (w + 1) + b] - S[c * (w + 1) + b] - S[d * (w + 1) + a] + S[c * (w + 1) + a]) / ((b - a) * (d - c)))); }
  const N = {G, w, h, k, r: q.r, u: q.u, f: q.f}; for (const a of MD.K) { if (a.w !== w || a.h !== h) continue; const d = ang(a, N); if (d < 3.5 || d > 24) continue; const e = mideix(a, N); if (e) MD.E.push(e); }
  MD.K.push(N); if (MD.K.length > 5) MD.K.shift(); if (MD.E.length > 15) MD.E.splice(0, MD.E.length - 15);
  if (MD.E.length < 3) return; const E = [...MD.E].sort((a, b) => a - b), m = E[E.length >> 1], prop = E.filter(e => Math.abs(e / m - 1) < .035); if (prop.length < 3 || prop.length < E.length * .55) return;
  const f = atg(prop.reduce((a, b) => a + b, 0) / prop.length); CAM.mesurat = true; if (Math.abs(f - CAM.fov) > .35) { posaFov(f); } if (!c0 || Math.abs(c0.fov - f) > .3) camDesa({fov: +f.toFixed(2)}); pintaCamB();
}
// prova angles fins que la primera imatge, girada el que diu el giroscopi, cau a sobre de la segona. Només es mira el que és lluny: de l'horitzó en amunt i una mica per sota
function mideix(a, b) {
  const {w, h} = a, M = [b.r, b.u, b.f].map(p => [a.r, a.u, a.f].map(q => p[0] * q[0] + p[1] * q[1] + p[2] * q[2])), base = Math.max(w, h) / 2, t0 = tg(CAM.lent || 66), P = [], lim = -.14;
  for (let j = 3; j < h - 3; j += 3) for (let i = 3; i < w - 3; i += 2) P.push(i, j);
  const nota = t => { const F = base / t; let n = 0, sa = 0, sb = 0, saa = 0, sbb = 0, sab = 0; for (let q = 0; q < P.length; q += 2) { const X = P[q] - w / 2, Y = h / 2 - P[q + 1], vz = a.r[2] * X + a.u[2] * Y + a.f[2] * F; if (vz < lim * F) continue; const z = M[2][0] * X + M[2][1] * Y + M[2][2] * F; if (z <= 0) continue; const x = F * (M[0][0] * X + M[0][1] * Y + M[0][2] * F) / z + w / 2, y = h / 2 - F * (M[1][0] * X + M[1][1] * Y + M[1][2] * F) / z; if (x < 1 || y < 1 || x > w - 2 || y > h - 2) continue;
    const i = x | 0, j = y | 0, u = x - i, v = y - j, o = j * w + i, A = a.G[P[q + 1] * w + P[q]], B = (b.G[o] * (1 - u) + b.G[o + 1] * u) * (1 - v) + (b.G[o + w] * (1 - u) + b.G[o + w + 1] * u) * v; n++; sa += A; sb += B; saa += A * A; sbb += B * B; sab += A * B; }
    if (n < 350) return 0; const va = saa / n - (sa / n) ** 2, vb = sbb / n - (sb / n) ** 2; return va < 4 || vb < 4 ? 0 : (sab / n - sa / n * sb / n) / Math.sqrt(va * vb); };
  const T = [], S = []; for (let e = .62; e <= (CAM.lent ? 1.1 : 1.4); e *= 1.015) { T.push(t0 * e); S.push(nota(t0 * e)); }
  let i = 0; S.forEach((s, j) => { if (s > S[i]) i = j; }); if (S[i] < .5 || i < 1 || i > S.length - 2) return null; const lluny = Math.max(0, ...S.filter((_, j) => Math.abs(j - i) >= 5)); if (S[i] - lluny < .06) return null;
  const d = S[i - 1] - 2 * S[i] + S[i + 1], o = d ? .5 * (S[i - 1] - S[i + 1]) / d : 0; return T[i] * 1.015 ** o;
}
// el zoom amplia el que veus sense tocar res del quadrat
function camZoom(z) { CAM.zoom = Math.max(1, Math.min(8, z)); if (CAM.zoom < 1.04) CAM.zoom = 1; $('#camV').style.transform = CAM.zoom > 1 ? `scale(${CAM.zoom})` : ''; const b = $('#camZ'); b.hidden = CAM.zoom === 1; b.textContent = `${fmtN(CAM.zoom, 1)}× ✕`; }
$('#camZ').onclick = () => { tic(); camZoom(1); };

const decl = lo => 1.2 + .27 * lo;   // declinació magnètica aproximada (2026) entre el Pirineu i els Alps, en graus
async function obreCam(ll) {
  PN.noSat = false; CAM.op = ''; $('#camOp').hidden = true; CAM.net = ls.get('camNet', false); CAM.pend = true; $('#cam').classList.remove('net'); $('#camObre').hidden = true; CAM.max = ls.get('camKm', 80); CAM.on = true; CAM.d = null; CAM.B = null; CAM.sens = false; CAM.daz = CAM.dp = 0; CAM.err = ''; CAM.pan = !!ll; CAM.gir = false; CAM.el = ll ? .055 : .03; CAM.fovP = 38; $('#cam').hidden = false; $('#camTxt').textContent = 'Buscant on ets…'; document.body.classList.add('incomp');
  camZoom(1); CAM.opt = null; CAM.lab = ''; CAM.canvi = false; CAM.hist = []; CAM.mesurat = false; MD.K = []; MD.E = []; camOptica(); CAM.auto = !ll; CAM.inc = CAM.tom = 0; CAM.tret = false; QK.pres = false; { const b = QK.bru; if (!ll) CAM.daz = b && Date.now() - b.t < 1500000 && Math.abs(b.daz) < 60 ? b.daz : 0; const m = !ll && quadraMob(); if (m) { CAM.inc = m.d; CAM.tom = m.t; } } quadraNet(); CAM.fix = false; CAM.phi = 0; CAM.uiW = 0; CAM.des = performance.now(); CAM.prec = null; $('#camAj').hidden = !!ll; $('#cam').classList.toggle('pano', !!ll); pintaCamB();
  if (!ll) { camSensor(); camVideo(); } cancelAnimationFrame(CAM.raf); camLoop();   // ll: el panorama des d'un lloc triat, sense càmera
  const pos = ll ? {la: ll.lat, lo: ll.lng, al: null, acc: 0} : await new Promise(r => { const F = st.follow && st.follow.fix; if (F) return r({la: F.la, lo: F.lo, al: null, acc: F.acc}); navigator.geolocation.getCurrentPosition(p => r({la: p.coords.latitude, lo: p.coords.longitude, al: p.coords.altitude, acc: p.coords.accuracy}), () => r(null), {enableHighAccuracy: true, timeout: 15000, maximumAge: 4000}); });
  if (!CAM.on) return; if (!pos) { $('#camTxt').textContent = 'No trobo on ets. Activa la ubicació del mòbil i torna-ho a provar'; return; }
  CAM.pos = pos; CAM.dec = null; if (RASTRE()) RASTRE().optica({lat: pos.la, lon: pos.lo, alt: pos.al || 0}).then(o => { if (o.decl != null) CAM.dec = o.decl; CAM.opt = o; camOptica(); }).catch(() => {});
  $('#camTxt').textContent = navigator.onLine ? 'Baixant el relleu i calculant què es veu…' : 'Calculant què es veu…';
  CAM.D = (CAM.max || 80) > 80 ? 200 : 80;
  try { await camTot(pos); CAM.pend = false; if (CAM.on && CAM.pos === pos) camPosaNet(); }
  catch (e) { $('#camTxt').textContent = /relleu/.test(e.message) ? 'Aquí no tens el relleu baixat i no hi ha connexió' : 'No s\'ha pogut calcular: ' + e.message; }
}
async function camTot(pos) {
    const R = await ask('entorn', {lat: pos.la, lon: pos.lo, km: CAM.D, cims: true}); let tpl = null; try { tpl = navigator.onLine ? await suauTiles() : ls.get('ofm', null); } catch (e) {}
    const pM = ask2('cims', {lat: pos.la, lon: pos.lo, tpl, km: CAM.D}).catch(() => ({L: [], falta: 1})); await camCalc(pos, R);   // de seguida, els que porta l'app; tot seguit, tots els del mapa
    const m = await pM; if (!CAM.on || CAM.pos !== pos) return; const G = new Map(), NM = new Map(); for (const x of R) { const k = Math.round(x[4] * 300) + '|' + Math.round(x[5] * 220); G.set(k, x); for (const n of String(x[1]).split(' / ')) { const q = nzs(n); NM.has(q) ? NM.get(q).push(x) : NM.set(q, [x]); } }
    const T = m.L.filter(([n, la, lo, e]) => { if ((NM.get(nzs(n)) || []).some(x => Math.abs(x[3] - e) < 15 && hav(x[4], x[5], la, lo) < 2000)) return false; const a = Math.round(la * 300), b = Math.round(lo * 220); for (let i = -1; i < 2; i++) for (let j = -1; j < 2; j++) { const x = G.get(a + i + '|' + (b + j)); if (x && (nzs(x[1]) === nzs(n) || hav(x[4], x[5], la, lo) < 90 || (Math.abs(x[3] - e) < 12 && hav(x[4], x[5], la, lo) < 220))) return false; } return true; }).map(([n, la, lo, e], i) => ['v' + i, n, 'p', e, la, lo]);
    if (T.length) await camCalc(pos, R.concat(T));
    if (m.falta > 3 && !T.length && R.length < 200) $('#camTxt').textContent += ' · sense connexió en falten';
}
async function camCalc(pos, R) {
  { const c = R.filter(x => x[3] > 0 && hav(pos.la, pos.lo, x[4], x[5]) < 45).sort((a, b) => b[3] - a[3])[0]; pos.al = c ? c[3] : null; }
  const h = await ask2('horitzo', {lat: pos.la, lon: pos.lo, alt: pos.al, km: CAM.D, P: R.map(x => [String(x[0]), x[4], x[5], x[3]])}); if (!CAM.on || CAM.pos !== pos) return;
  const N = new Map(R.map(x => [String(x[0]), x])); CAM.d = h; CAM.des = performance.now(); if (!CAM.pan && QK.S !== pos) ask2('silu', {lat: pos.la, lon: pos.lo, alt: pos.al, km: CAM.D > 80 ? 200 : 140}).then(() => { QK.S = pos; }).catch(() => {}); CAM.P = h.vis.map(([id, az, g, d, s]) => { const x = N.get(id); return {id, n: x[1], e: x[3], la: x[4], lo: x[5], az, g, d, w: Math.min(0, (s - .008) * 90) + g * 9 + (x[3] || 0) / 2500 - d / (CAM.D > 80 ? 110 : 45) + (st.inList.has(id) ? .8 : 0)}; });
  // un cim enganxat a un altre de més alt (una avantcima) només surt si hi ha lloc
  for (const p of CAM.P) if (CAM.P.some(q => q !== p && q.e > p.e && Math.abs(q.az - p.az) < 6 && Math.abs(q.d - p.d) < 1.5 && hav(q.la, q.lo, p.la, p.lo) < 1300)) p.w -= 3;
  { const net = n => String(n || '').split(' / ')[0].normalize('NFD').replace(/[^a-z0-9]/gi, '').toLowerCase(), V = new Map(); CAM.P.sort((a, b) => b.w - a.w); CAM.P = CAM.P.filter(p => { const k = net(p.n), L = V.get(k); if (!L) { V.set(k, [p]); return true; } if (L.some(q => Math.abs((q.e || 0) - (p.e || 0)) < 60 && hav(q.la, q.lo, p.la, p.lo) < 500)) return false; L.push(p); return true; }); }
  CAM.P = CAM.P.sort((a, b) => b.w - a.w).slice(0, 260); if (!CAM.sens && CAM.P.length && !CAM.gir) CAM.az = CAM.P[0].az;
  pintaCamB();
  for (const x of R) if (typeof x[0] !== 'string' || x[0][0] !== 'v') { if (CAM.P.some(p => p.id === String(x[0]))) addPt(x); }
}
async function camVideo(quina) {
  try { const s = await navigator.mediaDevices.getUserMedia({video: {...(quina ? {deviceId: {exact: quina}} : {facingMode: {ideal: 'environment'}}), width: {ideal: 1920}, height: {ideal: 1080}}, audio: false}); if (!CAM.on) return s.getTracks().forEach(t => t.stop()); CAM.str = s; CAM.lab = s.getVideoTracks()[0]?.label || ''; MD.K = []; MD.E = []; camOptica(); const v = $('#camV'); v.srcObject = s; await v.play().catch(() => {}); $('#cam').classList.add('viu'); }
  catch (e) { CAM.err = e.name; if (CAM.on && e.name === 'NotAllowedError') toast('Sense permís de càmera veus el panorama dibuixat.', 7000); }
}
function tancaCam() { CAM.on = false; pnBuida(); PN.k = ''; clearTimeout(CAM.tK); if (PN.osm) { PN.osm = ''; ask2('osmtex', {k: ''}).catch(() => {}); } cancelAnimationFrame(CAM.raf); removeEventListener('deviceorientationabsolute', camOri); removeEventListener('deviceorientation', camOriI); clearTimeout(CAM.tS); if (CAM.natiu && RASTRE()) RASTRE().girs({on: false}).catch(() => {}); CAM.natiu = false; if (CAM.str) CAM.str.getTracks().forEach(t => t.stop()); CAM.str = null; $('#camV').srcObject = null; $('#cam').classList.remove('viu'); $('#cam').hidden = true; document.body.classList.remove('incomp'); }
/* La orientació: al mòbil, del sensor d'Android (diu també com és de precisa la brúixola); si no respon, la del navegador */
function camSensor() {
  const R = RASTRE(); if (R && R.girs) { if (!CAM.esc) { CAM.esc = true; R.addListener('gir', o => { if (!CAM.on || CAM.pan) return; CAM.natiu = true; const m = o.r; if (o.p != null) CAM.prec = o.p; camEixos([m[0], m[3], m[6]], [m[1], m[4], m[7]], [-m[2], -m[5], -m[8]], o.g); }); } R.girs({on: true}).catch(() => {}); }
  if (IOS) { const D = self.DeviceOrientationEvent, va = () => CAM.on && addEventListener('deviceorientation', camOriI); CAM.ofI = null; if (D && D.requestPermission) D.requestPermission().then(x => x === 'granted' ? va() : toast('Sense permís de moviment, els noms no es poden col·locar', 5000)).catch(() => {}); else va(); return; }
  CAM.tS = setTimeout(() => { if (CAM.on && !CAM.natiu) addEventListener('deviceorientationabsolute', camOri); }, R && R.girs ? 1200 : 0);
}
// eixos de la pantalla (dreta, amunt, endavant) en coordenades est, nord, amunt
function camOriI(e) {
  const h = e.webkitCompassHeading; if (h == null || e.alpha == null) return; const o = (360 - h - e.alpha + 720) % 360;
  if (CAM.ofI == null) CAM.ofI = o; else if (Math.abs(e.beta) < 65) CAM.ofI = (CAM.ofI + .1 * (((o - CAM.ofI + 540) % 360) - 180) + 360) % 360;   // amb el mòbil dret, la brúixola balla: es manté l'última correcció
  camOri({alpha: (e.alpha + CAM.ofI) % 360, beta: e.beta, gamma: e.gamma});
}
function camOri(e) {
  if (e.alpha == null || CAM.natiu) return; const R = Math.PI / 180, a = e.alpha * R, b = e.beta * R, g = e.gamma * R, ca = Math.cos(a), sa = Math.sin(a), cb = Math.cos(b), sb = Math.sin(b), cg = Math.cos(g), sg = Math.sin(g);
  camEixos([ca * cg - sa * sb * sg, sa * cg + ca * sb * sg, -cb * sg], [-sa * cb, ca * cb, sb], [-(ca * sg + sa * sb * cg), -(sa * sg - ca * sb * cg), -(cb * cg)]);
}
function camEixos(r, u, f, g) {
  const R = Math.PI / 180;
  const o = (screen.orientation?.angle || 0) * R, co = Math.cos(o), so = Math.sin(o), r2 = r.map((x, i) => x * co + u[i] * so), u2 = u.map((x, i) => x * co - r[i] * so); r = r2; u = u2;
  { const c = Math.cos(g || 0), s = Math.sin(g || 0), G = g ? v => [c * v[0] + s * v[1], c * v[1] - s * v[0], v[2]] : v => v, H = CAM.hist = CAM.hist || []; H.push({r: G(r), u: G(u), f: G(f), g: g || 0, t: performance.now()}); while (H.length > 4 && H[H.length - 1].t - H[1].t > 340) H.shift(); }   // sense la correcció de la brúixola: per mesurar girs petits
  // es suavitza: el sensor tremola
  const q = CAM.q, k = q && CAM.sens ? .16 : 1, m = (p, n) => { const v = p.map((x, i) => x + k * (n[i] - x)), l = Math.hypot(...v) || 1; return v.map(x => x / l); }; if (q) CAM.mou = Math.hypot(...f.map((x, i) => x - q.f[i])); CAM.q = q ? {r: m(q.r, r), u: m(q.u, u), f: m(q.f, f)} : {r, u, f}; CAM.sens = true;
}
// la càmera i el sensor no miren mai exactament igual: d graus d'inclinació i t radiants de tombat
function camInclina({r, u, f}, d, t) {
  if (d) { const l = Math.hypot(f[0], f[1]) || 1, x = f[1] / l, y = -f[0] / l, k = -d * Math.PI / 180, C = Math.cos(k), S = Math.sin(k), T = v => { const p = (v[0] * x + v[1] * y) * (1 - C); return [v[0] * C + y * v[2] * S + x * p, v[1] * C - x * v[2] * S + y * p, v[2] * C + (x * v[1] - y * v[0]) * S]; }; r = T(r); u = T(u); f = T(f); }
  if (t) { const C = Math.cos(t), S = Math.sin(t), r2 = r.map((q, i) => q * C + u[i] * S); u = u.map((q, i) => q * C - r[i] * S); r = r2; } return {r, u, f};
}
function camVista() {   // cap on mira, amb la correcció feta amb el dit
  const R = Math.PI / 180; let r, u, f;
  if (CAM.sens) { const g = -(CAM.daz + (CAM.dec ?? decl(CAM.pos ? CAM.pos.lo : 2))) * R, c = Math.cos(g), s = Math.sin(g), G = v => [v[0] * c - v[1] * s, v[0] * s + v[1] * c, v[2]]; r = G(CAM.q.r); u = G(CAM.q.u); f = G(CAM.q.f); if (CAM.inc || CAM.tom) ({r, u, f} = camInclina({r, u, f}, CAM.inc, CAM.tom)); }
  else { const a = CAM.az * R, e = CAM.el; f = [Math.sin(a) * Math.cos(e), Math.cos(a) * Math.cos(e), Math.sin(e)]; r = [Math.cos(a), -Math.sin(a), 0]; u = [-Math.sin(a) * Math.sin(e), -Math.cos(a) * Math.sin(e), Math.cos(e)]; }
  return {r, u, f, az: (Math.atan2(f[0], f[1]) / R + 360) % 360};
}
function camLoop() { if (!CAM.on) return; CAM.raf = requestAnimationFrame(camLoop); const t = performance.now(); if (t - (CAM.ult || 0) < 40) return; CAM.ult = t; camDibuixa(); if (t - (CAM.tM || 0) > 140 && $('#cam').classList.contains('viu')) { CAM.tM = t; camMida(); } if (CAM.auto && t - (CAM.tA || 0) > 110) { CAM.tA = t; camQuadra(); } }
function camPr(V, W, H, dy) { const {co, si} = camMarc(), dx = -si * dy; dy *= co; const Fo = Math.max(W, H) / 2 / Math.tan(camFov() / 2 * Math.PI / 180) * CAM.zoom; const pr = (az, g) => { const a = az * Math.PI / 180, v = [Math.sin(a), Math.cos(a), g], z = v[0] * V.f[0] + v[1] * V.f[1] + v[2] * V.f[2]; if (z < .15) return null; return [W / 2 + Fo * (v[0] * V.r[0] + v[1] * V.r[1] + v[2] * V.r[2]) / z + dx, H / 2 - Fo * (v[0] * V.u[0] + v[1] * V.u[1] + v[2] * V.u[2]) / z + dy]; }; pr.Fo = Fo; return pr; }
/* OpenStreetMap a sobre del que es veu: es dibuixa el mapa de camins de l'app (també sense connexió) a cinc escales al voltant d'on ets,
   i el fil del terreny en va agafant el color de cada lloc. Primer l'escala mitjana, que ja ho cobreix gairebé tot, i es veu de seguida; després la resta.
   Sense lletres ni corbes: posades al terreny no es llegeixen i són el que més triga */
async function osmTex(pos, quan) {
  await PK.carrega; const M = await loadML(), s = await styleCamins(false, ambPaquet()), N = 1280, kp = pos.la + ',' + pos.lo; if (!CAM.on || CAM.pos !== pos) return false;
  const d = document.createElement('div'); d.style.cssText = `position:fixed;left:-9999px;top:0;width:${N}px;height:${N}px;visibility:hidden`; document.body.append(d);
  s.layers = s.layers.filter(l => l.type !== 'symbol' && l.source !== 'c'); delete s.sources.c; const Z = [11.6, 9.6, 13.6, 7.8, 15.4], g = new M.Map({container: d, style: s, interactive: false, attributionControl: false, fadeDuration: 0, pixelRatio: 1, center: [pos.lo, pos.la], zoom: Z[0]});
  const fi = () => { try { g.remove(); } catch (e) {} d.remove(); }, c = document.createElement('canvas'); c.width = c.height = N; const x = c.getContext('2d', {willReadFrequently: true});
  const quiet = async () => { for (let k = 0; k < 60 && CAM.on && CAM.pos === pos && performance.now() - (CAM.mog || 0) < 900; k++) await new Promise(r => setTimeout(r, 150)); };
  const una = async (z, i) => {
    if (i) await quiet();
    if (i) g.jumpTo({center: [pos.lo, pos.la], zoom: z}); await new Promise(r => { const t = setTimeout(r, 6000); g.once('idle', () => { clearTimeout(t); r(); }); }); if (!CAM.on || CAM.pos !== pos) return false;
    await new Promise(r => { g.once('render', () => { x.drawImage(g.getCanvas(), 0, 0, N, N); r(); }); g.triggerRepaint(); }); const m = 1 / (512 * 2 ** z), mxp = (pos.lo + 180) / 360, sn = Math.sin(pos.la * Math.PI / 180), my = .5 - Math.log((1 + sn) / (1 - sn)) / (4 * Math.PI);
    await ask2('osmtex', {k: kp, i, L: {x0: mxp - N / 2 * m, y0: my - N / 2 * m, m, N, z, b: x.getImageData(0, 0, N, N).data.buffer}}); return true;
  };
  let ok; try { ok = await una(Z[0], 0); } catch (e) { fi(); throw e; } if (!ok) { fi(); return false; }
  (async () => { try { for (let i = 1; i < Z.length; i++) { if (!await una(Z[i], i)) return; if (i === 2 || i === 4) quan(); } } catch (e) {} finally { fi(); } })(); return true;
}
/* ---------- el mapa a sobre del que es veu ----------
   Cada sector de 30° es calcula al fil del terreny i es dibuixa amb la targeta gràfica: en girar no s'ha de tornar a calcular res */
const PN = {gl: null, S: new Map(), k: '', cua: false}, PNN = {'': 'Mapa', sat: 'Satèl·lit', topo: 'Relleu', osm: 'OSM'};
const camMapa = () => { const v = ls.get(CAM.pan ? 'camMaP' : 'camMaC', CAM.pan ? 'sat' : ''); return v === 'sat' && PN.noSat ? 'topo' : v; };   // sense connexió, el topogràfic
function pnGL() {
  if (PN.gl) return PN.gl; const c = $('#camG'), g = c.getContext('webgl', {alpha: true, antialias: false, preserveDrawingBuffer: false}); if (!g) return null;
  const sh = (t, s) => { const o = g.createShader(t); g.shaderSource(o, s); g.compileShader(o); return o; }, P = g.createProgram();
  g.attachShader(P, sh(g.VERTEX_SHADER, 'attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}'));
  g.attachShader(P, sh(g.FRAGMENT_SHADER, `precision highp float;uniform sampler2D t;uniform vec3 r,u,f;uniform vec4 w;uniform vec4 s;uniform float o,z;
void main(){vec2 q=vec2(gl_FragCoord.x-w.x*.5-s.w,gl_FragCoord.y-w.y*.5+w.w)/w.z;vec3 v=f+r*q.x+u*q.y;float a=degrees(atan(v.x,v.y))-s.x;a=mod(a+540.,360.)-180.;float x=a/30.;if(x<0.||x>=1.)discard;
float g=v.z/length(v.xy),y=(s.z-g)/(s.z-s.y);if(y<0.)discard;y=min(y,.9995);vec4 c=texture2D(t,vec2((x*(z-1.)+.5)/z,y));gl_FragColor=c*o;}`));
  g.linkProgram(P); g.useProgram(P); const b = g.createBuffer(); g.bindBuffer(g.ARRAY_BUFFER, b); g.bufferData(g.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), g.STATIC_DRAW); const l = g.getAttribLocation(P, 'p'); g.enableVertexAttribArray(l); g.vertexAttribPointer(l, 2, g.FLOAT, false, 0, 0);
  g.enable(g.BLEND); g.blendFunc(g.ONE, g.ONE_MINUS_SRC_ALPHA); PN.U = Object.fromEntries(['r', 'u', 'f', 'w', 's', 'o', 'z'].map(k => [k, g.getUniformLocation(P, k)])); return PN.gl = g;
}
function pnBuida() { const g = PN.gl; for (const s of PN.S.values()) if (s.t && g) g.deleteTexture(s.t); PN.S.clear(); }
async function pnDemana(n, tipus) {
  const pos = CAM.pos, k = PN.k, S0 = PN.S.get(n) || {}, rapid = !S0.t && tipus === 'sat'; if (!S0.t) PN.S.set(n, {}); PN.cua = true; pintaCamB();
  try {
    const kp = pos.la + ',' + pos.lo; if (tipus === 'osm' && PN.osm !== kp) { if (!await osmTex(pos, () => { if (CAM.on && CAM.pos === pos) for (const s of PN.S.values()) if (s.t) s.rapid = true; })) return; PN.osm = kp; }
    const q = await ask2('panorama', {rapid, km: CAM.D || 80, lat: pos.la, lon: pos.lo, ull: CAM.d.ull, sector: n, tipus, g1: Math.min(2.5, Math.max(.2, Math.max(...CAM.d.H.map(A => Math.max(...A))) + .03))}), g = PN.gl; if (!CAM.on || PN.k !== k || !g) return;
    const t = g.createTexture(); g.bindTexture(g.TEXTURE_2D, t); g.pixelStorei(g.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true); g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, q.W, q.R, 0, g.RGBA, g.UNSIGNED_BYTE, new Uint8Array(q.b)); for (const [a, b] of [[g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE], [g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE], [g.TEXTURE_MIN_FILTER, g.LINEAR], [g.TEXTURE_MAG_FILTER, g.LINEAR]]) g.texParameteri(g.TEXTURE_2D, a, b);
    if (S0.t) g.deleteTexture(S0.t); PN.S.set(n, {t, g0: q.G0, g1: q.G1, w: q.W, rapid});
  } catch (e) { if (PN.k === k && tipus === 'sat' && /imatges/.test(e.message)) { PN.noSat = true; toast('Sense satèl·lit: es veu el relleu', 3500); } else if (PN.k === k) { PN.S.set(n, {mal: Date.now()}); if (!PN.avis) { PN.avis = true; toast('No s\'ha pogut posar el mapa a sobre', 4000); } } }
  finally { PN.cua = false; if (CAM.on) pintaCamB(); }
}
// torna cert si el mapa ja omple tot el que es mira
function pnDibuixa(V, W, H, Fo, dy, viu) {
  const m = camMapa(), c = $('#camG'); if (!m || !CAM.d || !CAM.pos || (!viu && !CAM.pan)) { c.hidden = true; return false; }
  const k = [m, CAM.pos.la, CAM.pos.lo, CAM.d.ull, CAM.D].join(); const g = pnGL(); if (!g) return false; if (PN.k !== k) { pnBuida(); PN.k = k; PN.avis = false; }
  c.hidden = false; const e = Math.min(2, devicePixelRatio || 1), w = Math.round(W * e), h = Math.round(H * e); if (c.width !== w || c.height !== h) { c.width = w; c.height = h; } g.viewport(0, 0, w, h); g.clearColor(0, 0, 0, 0); g.clear(g.COLOR_BUFFER_BIT);
  const mig = Math.atan(Math.max(W, camMarc().WF) / 2 / Fo) * 180 / Math.PI * 1.25 + 2, L_ = new Set(); for (let a = V.az - mig; a <= V.az + mig + 1; a += 3) L_.add(Math.floor(((a % 360) + 360) % 360 / 30)); let ple = true; const ce = Math.floor(V.az / 30), D = [...L_].sort((a, b) => Math.abs(a - ce) - Math.abs(b - ce));
  g.uniform3fv(PN.U.r, V.r); g.uniform3fv(PN.U.u, V.u); g.uniform3fv(PN.U.f, V.f); { const M = camMarc(); g.uniform4f(PN.U.w, w, h, Fo * e, dy * M.co * e); PN.dx = -dy * M.si * e; } g.uniform1f(PN.U.o, viu ? .72 : 1);
  for (const n of D) { const s = PN.S.get(n); if (!s || s.mal && Date.now() - s.mal > 20000) { ple = false; if (!PN.cua) pnDemana(n, m); continue; } if (!s.t) { ple = false; continue; } g.bindTexture(g.TEXTURE_2D, s.t); g.uniform1f(PN.U.z, s.w); g.uniform4f(PN.U.s, n * 30, s.g0, s.g1, PN.dx); g.drawArrays(g.TRIANGLES, 0, 3); }
  if (!PN.cua && ple && performance.now() - (CAM.mog || 0) > 350) { const n = D.find(n => PN.S.get(n).rapid); if (n != null) pnDemana(n, m); }   // quan ja es veu tot, s'afina
  return ple;
}
// fins on s'hi veu, mirant cap aquí: el cim visible més llunyà
function camFins(az) { let m = 0; for (const p of CAM.P) if (p.d > m && p.d <= (CAM.max || 80) && Math.abs((p.az - az + 540) % 360 - 180) < 16) m = p.d; return m < 1 ? 0 : Math.round(m); }
function camDibuixa(foto) {
  const c = $('#camC'), W = c.clientWidth, H = c.clientHeight; if (!W) return; let x; if (foto) x = foto; else { const k = Math.min(2, devicePixelRatio || 1); if (c.width !== Math.round(W * k) || c.height !== Math.round(H * k)) { c.width = Math.round(W * k); c.height = Math.round(H * k); } x = c.getContext('2d'); x.setTransform(k, 0, 0, k, 0, 0); x.clearRect(0, 0, W, H); }
  const V = camVista(); if (!foto) camGira(V); const viu = $('#cam').classList.contains('viu'), {WF, HF, F: aF} = camMarc(), ap = WF > HF, pr = camPr(V, W, H, CAM.sens ? CAM.dp * CAM.zoom : 0), Fo = pr.Fo;
  const ma = pnDibuixa(V, W, H, Fo, CAM.sens ? CAM.dp * CAM.zoom : 0, viu); $('#cam').classList.toggle('mapa', ma && !viu);
  if (foto && !$('#camG').hidden) { if (!viu) { const g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#5f8fb4'); g.addColorStop(.6, '#c3d6e0'); x.fillStyle = g; x.fillRect(0, 0, W, H); } x.drawImage($('#camG'), 0, 0, W, H); }
  if (!viu && !ma) { const g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#2b4a63'); g.addColorStop(.55, '#9db9c9'); g.addColorStop(1, '#d9dfdc'); x.fillStyle = g; x.fillRect(0, 0, W, H); }
  { const mx = camFins(V.az), t = `${['N', 'NE', 'E', 'SE', 'S', 'SO', 'O', 'NO'][Math.round(V.az / 45) % 8]} ${Math.round(V.az)}°${mx ? ` · fins a ${mx} km` : ''}`, e = $('#camAz'); if (e.textContent !== t) e.textContent = t; }
  const d = CAM.d; CAM.hit = []; if (!d) return;
  const vist = Math.ceil(Math.atan(Math.max(W, H) / 2 / Fo) * 180 / Math.PI) + 12, i0 = Math.round((V.az - vist) * 4), i1 = Math.round((V.az + vist) * 4), COL = ['#33443c', '#546a68', '#7b95a0', '#9fb6c3'];
  for (let q = 3; q >= 0; q--) {   // del pla més llunyà al més proper
    const A = d.H[q], L_ = []; for (let i = i0; i <= i1; i++) { const n = ((i % 1440) + 1440) % 1440; if (A[n] < -8) { L_.push(null); continue; } let tap = false; for (let j = 0; j < q; j++) if (d.H[j][n] > A[n]) tap = true; const p = pr(i / 4, A[n]); L_.push(p ? [p[0], p[1], tap] : null); }
    if (!viu && !ma) { x.beginPath(); let on = false; for (const p of L_) if (p) { on ? x.lineTo(p[0], p[1]) : x.moveTo(p[0], p[1]); on = true; } if (on) { x.lineTo(W + 400, H + 400); x.lineTo(-400, H + 400); x.closePath(); x.fillStyle = COL[q]; x.fill(); } }
    x.beginPath(); let v = false; for (const p of L_) { if (!p || (viu && p[2])) { v = false; continue; } v ? x.lineTo(p[0], p[1]) : x.moveTo(p[0], p[1]); v = true; }
    x.lineJoin = 'round'; if (viu && foto) continue; if (viu) { x.strokeStyle = 'rgba(8,12,17,.45)'; x.lineWidth = 4; x.stroke(); x.strokeStyle = 'rgba(255,207,51,.95)'; x.lineWidth = 1.8; x.stroke(); } else { if (ma) continue; x.strokeStyle = 'rgba(12,20,24,.35)'; x.lineWidth = 1; x.stroke(); }
  }
  // noms: primer els més importants; cada un, a la primera fila on hi cap
  x.save(); if (CAM.phi) { x.translate(W / 2, H / 2); x.rotate(CAM.phi * Math.PI / 180); x.translate(-WF / 2, -HF / 2); }   // d'aquí avall, en coordenades del dibuix dret
  const y0 = ap ? 14 : 72, m0 = ap ? 96 : 6, m1 = ap ? 66 : 6, fila = 38, files = Math.max(2, Math.floor((HF * (ap ? .5 : .42) - y0 + 2) / fila)), oc = Array.from({length: files}, () => []), T = []; let n = 0;
  for (const p of CAM.P) {
    if (n >= 12) break; if (p.d > (CAM.max || 80)) continue; const q0 = pr(p.az, p.g), q = q0 && aF(q0[0], q0[1]); if (!q || q[0] < 6 || q[0] > WF - 6 || q[1] < y0 + 18 || q[1] > HF - 60 || T.some(t => Math.abs(t[5] - q[0]) < 24 && Math.abs(t[0].d - p.d) < 2)) continue;
    x.font = '600 14.5px Barlow, sans-serif'; const t2 = `${fmtN(p.e)} m · ${fmtN(p.d, p.d < 10 ? 1 : 0)} km`, w1 = x.measureText(p.n).width; x.font = '500 12px Barlow, sans-serif'; const w = Math.max(w1, x.measureText(t2).width) + 14, l = Math.max(m0, Math.min(WF - w - m1, q[0] - 14)); if (q[0] < l || q[0] > l + w) continue;
    let f = -1; for (let j = files - 1; j >= 0; j--) { const y = y0 + j * fila; if (y + fila > q[1] - 12) continue; if (!oc[j].some(o => l < o[1] + 6 && l + w > o[0] - 6)) { f = j; break; } } if (f < 0) continue; oc[f].push([l, l + w]); n++;
    const y = y0 + f * fila; T.push([p, l, y, w, t2, q[0]]); x.strokeStyle = 'rgba(255,255,255,.85)'; x.lineWidth = 1.2; x.beginPath(); x.moveTo(q[0], q[1] - 3); x.lineTo(q[0], y + 33); x.stroke(); x.fillStyle = st.auto.has(p.id) || st.marks[p.id] ? '#ffcf33' : '#fff'; x.beginPath(); x.arc(q[0], q[1], 3.2, 0, 7); x.fill();
  }
  for (const [p, l, y, w, t2] of T) {   // les etiquetes, per sobre de totes les ratlles
    x.fillStyle = 'rgba(15,19,23,.92)'; x.beginPath(); x.roundRect(l, y, w, 34, 8); x.fill(); x.fillStyle = st.auto.has(p.id) || st.marks[p.id] ? '#ffcf33' : '#fff'; x.font = '600 14.5px Barlow, sans-serif'; x.fillText(p.n, l + 7, y + 15.5); x.fillStyle = '#b9c4cd'; x.font = '500 12px Barlow, sans-serif'; x.fillText(t2, l + 7, y + 29); CAM.hit.push([l, y, l + w, y + 34, p]);
  }
  x.restore();
}
{ // arrossegar corregeix la brúixola (o gira el panorama); amb dos dits, el zoom de la càmera
  const c = $('#camC'), T = new Map(); let mou = 0, d0 = 0, f0 = 0, z0 = 1;
  c.addEventListener('pointerdown', e => { T.set(e.pointerId, [e.clientX, e.clientY]); mou = 0; if (T.size === 2) { const [a, b] = [...T.values()]; d0 = Math.hypot(a[0] - b[0], a[1] - b[1]); f0 = camFov(); z0 = CAM.zoom; } c.setPointerCapture(e.pointerId); });
  c.addEventListener('pointermove', e => { const p = T.get(e.pointerId); if (!p) return; const dx = e.clientX - p[0], dy = e.clientY - p[1]; T.set(e.pointerId, [e.clientX, e.clientY]); mou += Math.abs(dx) + Math.abs(dy);
    if (T.size === 2) { const [a, b] = [...T.values()], d = Math.hypot(a[0] - b[0], a[1] - b[1]); if (CAM.pan) CAM.fovP = Math.max(15, Math.min(90, f0 * d0 / Math.max(20, d))); else camZoom(z0 * d / Math.max(20, d0)); return; }
    const g = 57.2958 * tg(camFov()) * 2 / Math.max(c.clientWidth, c.clientHeight) / CAM.zoom; if (CAM.sens) { const {co, si} = camMarc(); CAM.auto = false; pintaCamB(); CAM.mog = performance.now(); CAM.daz -= (dx * co + dy * si) * g / Math.max(.4, Math.hypot(CAM.q.f[0], CAM.q.f[1])); CAM.dp += (dy * co - dx * si) / CAM.zoom; CAM.ma = true; } else { CAM.mog = performance.now(); CAM.gir = true; CAM.az = (CAM.az - dx * g + 360) % 360; CAM.el = Math.max(-.6, Math.min(.8, CAM.el + dy * g * Math.PI / 180)); } });
  const fi = e => { T.delete(e.pointerId); if (CAM.ma) { CAM.ma = false; camFixa(); } if (mou < 9 && e.type === 'pointerup') { const r = c.getBoundingClientRect(), [x, y] = camMarc().F(e.clientX - r.left, e.clientY - r.top), h = CAM.hit.find(q => x >= q[0] && x <= q[2] && y >= q[1] && y <= q[3]); if (!h && CAM.d && !CAM.pend) { tic(); camNet(!CAM.net); } if (h) { const q = h[4]; tancaCam(); if (st.pts.has(q.id)) openPeak(q.id, true); else { if (!ample()) setSheet('peek'); map.setView([q.la, q.lo], Math.max(14, map.getZoom())); toast(`${q.n} · ${fmtN(q.e)} m, a ${fmtN(q.d, 1)} km`, 5000); } } } }; c.addEventListener('pointerup', fi); c.addEventListener('pointercancel', fi);
}
$('#camX').onclick = tancaCam;
document.addEventListener('visibilitychange', () => { CAM.fix = false; CAM.hist = []; MD.K = []; });   // en tornar, el giroscopi comença de nou

/* Quadrar-ho sol: es redueix la imatge i es prova l'horitzó calculat desplaçat fins a 25° a cada banda i 7° amunt i avall. Guanya la posició
   on la línia cau sobre el canvi de cel a muntanya. Només es fa cas del resultat si destaca clarament i surt igual dues vegades.
   El canvi es mira pel color, no només per la claror: amb neu, la muntanya és més clara que el cel. I la part de sobre ha de ser llisa, com el cel.
   L'angle de la càmera de debò varia (el vídeo retalla): mentre no quadra, cada vegada se'n prova un de diferent. */
/* ---------- quadrar el que es veu amb el terreny ----------
   Es van guardant imatges mentre mires, cadascuna amb el que deia el giroscopi, i el fil del terreny (quadra.js) busca l'única direcció que lliga amb totes.
   Només es dona per bo si n'hi ha una de clarament millor que la resta; si no, es demana girar-se una mica per tenir-ne més. */
const QK = {F: [], n: 0, busy: false, t: 0, S: null};
function quadraNet() { QK.F = []; QK.t = 0; QK.v = 0; QK.mal = 0; QK.u = null; QK.crec = 0; QK.daz = CAM.daz; CAM.ok = 0; CAM.des = performance.now(); }
// el gir que ara mateix hi ha entre el giroscopi sol i el que es dibuixa
const quadraBase = h => (CAM.ok ? CAM.daz : QK.daz) + (CAM.dec ?? decl(CAM.pos.lo)) - (h.g || 0) * 180 / Math.PI;
/* Cada mòbil té el sensor una mica tort respecte de la càmera, i sempre igual: un cop s'ha quadrat bé, es recorda i la pròxima vegada costa menys (amb boira, molt menys).
   La brúixola també s'equivoca de manera semblant durant una estona. */
const quadraMob = () => (ls.get('camSen', {})[CAM.lab || ''] || {})[CAM.phi || 0] || null;
function quadraApren(R) {
  QK.bru = {daz: CAM.daz, t: Date.now(), la: CAM.pos.la, lo: CAM.pos.lo}; if (R.segur < 3 || R.n < 2 || QK.pres) return; QK.pres = true;
  const T = ls.get('camSen', {}), L = T[CAM.lab || ''] = T[CAM.lab || ''] || {}, v = L[CAM.phi || 0], d = CAM.inc, t = CAM.tom; L[CAM.phi || 0] = v && Math.abs(v.d - d) < 1.2 ? {d: +(v.d * .6 + d * .4).toFixed(2), t: +(v.t * .6 + t * .4).toFixed(4), n: v.n + 1} : {d: +d.toFixed(2), t: +t.toFixed(4), n: 1}; ls.set('camSen', T);
}
function camQuadra() {
  const v = $('#camV'), t = performance.now(), H = CAM.hist || [], h = H[H.length - 1], c = $('#camC'), W = c.clientWidth, A = c.clientHeight; if (!W || !v.videoWidth || !CAM.d || !h || t - h.t > 200 || QK.S !== CAM.pos) return;
  const dif = (a, b) => Math.acos(Math.max(-1, Math.min(1, a.f[0] * b.f[0] + a.f[1] * b.f[1] + a.f[2] * b.f[2]))) * 57.2958, prou = CAM.ok ? 2500 : 0;
  // quiet, o gairebé: la imatge arriba una mica després que el sensor
  const p = H.find(q => h.t - q.t < 170) || h; if (p === h || dif(p, h) > (QK.F.length ? .8 : 1.2) * (h.t - p.t) / 170) { if (!CAM.ok && t - CAM.des > 2500 && !QK.F.length) pintaCamB(); return; }
  const a = QK.F.find(q => dif(q, h) < 4); if (a && t - a.t < (CAM.ok ? 2500 : 1100)) return; if (t - QK.t < prou || QK.busy) return;
  const F = 440, k = F * 2 * tg(CAM.fov) / Math.max(W, A), w = Math.round(W * k / 2) * 2, b = Math.round(A * k / 2) * 2, cv = QK.cv = QK.cv || document.createElement('canvas'); if (cv.width !== w || cv.height !== b) { cv.width = w; cv.height = b; }
  const x = cv.getContext('2d', {willReadFrequently: true}), z = CAM.zoom; CAM.zoom = 1; x.setTransform(w / W, 0, 0, b / A, 0, 0); try { camVideoA(x, W, A); } finally { CAM.zoom = z; } const I = x.getImageData(0, 0, w, b).data;
  const N = {id: ++QK.n, t, r: h.r, u: h.u, f: h.f, fov: CAM.fov}; QK.F = QK.F.filter(q => q !== a && t - q.t < 25000); QK.F.push(N); if (QK.F.length > 6) QK.F.shift();
  QK.busy = true; QK.t = t; const pos = CAM.pos, a0 = quadraBase(h), mb = quadraMob(), mob = mb && !CAM.ok && QK.v % 3 !== 2 ? mb : null, mes = CAM.mesurat, fov = CAM.fov, amp = CAM.ok ? 20 : QK.v > 3 && QK.v % 2 && QK.F.length > 2 ? 180 : CAM.tret ? 25 : CAM.prec > 15 || QK.v > 2 ? 75 : 45, q0 = tg(CAM.fov) / tg(CAM.lent || CAM.fov);
  ask2('quadra', {q: {id: N.id, I, w, h: b, r: N.r, u: N.u, f: N.f, F}, ids: QK.F.map(q => q.id), Fs: QK.F.map(q => F * tg(q.fov) / tg(CAM.fov)), o: {a0, amp, sigma: amp >= 180 ? 900 : CAM.ok ? 30 : 30, ...(mob ? {d0: mob.d, t0: mob.t, dM: 1.2} : {}), vistes: !CAM.ok && QK.v > 0, me: mes ? .025 : .035, esc: mes || CAM.ok ? [1] : CAM.lent ? [.98, 1.02, 1.06, 1.1, 1.14, 1.18].map(e => e * q0) : [.84, .9, .96, 1.02, 1.08, 1.14, 1.2]}}).then(R => {
    QK.busy = false; QK.R = R; if (!CAM.on || CAM.pos !== pos || !CAM.auto || !R || CAM.fov !== fov) return; R.amp = amp; quadraPosa(R, h, performance.now() - t);
  }).catch(() => { QK.busy = false; });
}
// segur: es dona per bo. Si amb dues mirades no ha quedat clar, o si es busca a tot el cercle, és més fàcil trobar una casualitat: s'exigeix més
function quadraSegur(R) { const u = QK.u; QK.u = R; const igual = R.igual = !!u && Math.abs((u.a - R.a + 540) % 360 - 180) < 1.5 && Math.abs(u.d - R.d) < 1; return R.amp >= 180 ? igual && R.segur > 3.2 && u.segur > 2 : R.segur > (R.n > 2 ? 2.4 : R.n > 1 ? igual ? 1.3 : 1.8 : 2.8); }
function quadraPosa(R, h, ms) {
  QK.v++; QK.ms = ms; const bo = quadraSegur(R);
  // no n'està segur, però ha sortit el mateix dues vegades i és més que probable: es posa, i es diu que s'ha de comprovar
  const crec = !bo && !CAM.ok && R.n > 1 && R.amp < 180 && R.igual && R.segur > .2 && QK.v > 2 && R.segur > QK.crec; if (!bo) QK.mal++; else QK.mal = 0; if (!bo && !crec) return pintaCamB();
  const H = CAM.hist, l = H[H.length - 1] || h, daz = R.a - (CAM.dec ?? decl(CAM.pos.lo)) + (l.g || 0) * 180 / Math.PI, dif = (daz - CAM.daz + 540) % 360 - 180, prim = !CAM.ok, k = prim || Math.abs(dif) > 3 ? 1 : .5;
  CAM.daz += k * dif; CAM.inc += k * (R.d - CAM.inc); CAM.tom += k * (R.t - CAM.tom); CAM.dp = 0; if (!CAM.mesurat && Math.abs(R.e - 1) > .004) { const L = tg(CAM.lent || 66), m = CAM.lent ? [.8, 1.03] : [.75, 1.3]; CAM.fov = atg(Math.max(L * m[0], Math.min(L * m[1], tg(CAM.fov) / R.e))); }
  if (crec) QK.crec = R.segur; else { CAM.ok = Math.min(3, CAM.ok + 1); quadraApren(R); } camFixa(); if (prim) tic(); pintaCamB();
}
// un cop quadrat (sol o a mà), es deixa de fer cas de la brúixola: el gir el porta el giroscopi, que no es desvia amb el metall
function camFixa() { if (CAM.natiu && !CAM.fix && RASTRE()) { CAM.fix = true; RASTRE().girs({on: true, fixa: true}).catch(() => {}); } }
/* El mòbil es pot girar sense que giri la pantalla: els noms, els botons i la foto es posen drets igualment.
   phi: quant s'ha de girar el dibuix perquè quedi dret (0, 90, -90 o 180). F passa de la pantalla al dibuix dret, i Q al revés */
function camGira(V) {
  let p = CAM.phi || 0; if (CAM.pan || !CAM.sens) p = 0; else if (Math.hypot(V.r[2], V.u[2]) > .4) { const a = Math.atan2(V.r[2], V.u[2]) * 180 / Math.PI; if (Math.abs((a - p + 540) % 360 - 180) > 55) p = (Math.round(a / 90) * 90 + 540) % 360 - 180; if (p === -180) p = 180; }
  if (p === CAM.phi && CAM.uiW === innerWidth) return; CAM.phi = p; CAM.uiW = innerWidth; const c = $('#camUI'), {W, H, WF, HF} = camMarc(); c.style.cssText = p ? `width:${WF}px;height:${HF}px;left:${(W - WF) / 2}px;top:${(H - HF) / 2}px;transform:rotate(${p}deg)` : ''; $('#cam').classList.toggle('ap', WF > HF); $('#cam').classList.toggle('girat', !!p);
}
function camMarc() {
  const c = $('#camC'), W = c.clientWidth, H = c.clientHeight, p = CAM.phi || 0, a = p * Math.PI / 180, co = Math.round(Math.cos(a)), si = Math.round(Math.sin(a)), WF = si ? H : W, HF = si ? W : H;
  return {W, H, WF, HF, co, si, F: (x, y) => { const dx = x - W / 2, dy = y - H / 2; return [dx * co + dy * si + WF / 2, dy * co - dx * si + HF / 2]; }};
}
// posa el llapis perquè el que es dibuixi amb coordenades de pantalla quedi dret
function camAlDret(x) { const {W, H, WF, HF} = camMarc(); x.translate(WF / 2, HF / 2); x.rotate(-(CAM.phi || 0) * Math.PI / 180); x.translate(-W / 2, -H / 2); }
// la part del vídeo que es veu (la imatge omple la pantalla i en sobra pels costats)
function camVideoA(x, w, h) { const v = $('#camV'), e = Math.max(w / v.videoWidth, h / v.videoHeight) * CAM.zoom, a = w / e, b = h / e; x.drawImage(v, (v.videoWidth - a) / 2, (v.videoHeight - b) / 2, a, b, 0, 0, w, h); }
function pintaCamB() {
  if (CAM.d) { const M = CAM.max || 80, n = CAM.d.vis.filter(v => v[3] <= M).length; $('#camTxt').textContent = CAM.d.vis.length ? `${fmtN(n)} ${n === 1 ? 'cim' : 'cims'} a la vista · ets a ${fmtN(CAM.d.ull)} m` : 'Des d\'aquí no es veu cap cim'; }
  const viu = !CAM.pan; $('#camMa').innerHTML = PN.cua ? '<i class="rod"></i>' + PNN[camMapa()] : PNN[camMapa()]; $('#camMa').classList.toggle('on', !!camMapa()); $('#camKm').textContent = `${CAM.max || 80} km`; $('#camMa').setAttribute('aria-expanded', CAM.op === 'ma'); $('#camKm').setAttribute('aria-expanded', CAM.op === 'km'); $('#camMi').setAttribute('aria-expanded', CAM.op === 'mi'); $('#camMi').hidden = CAM.pan || !!CAM.auto && CAM.op !== 'mi'; $$('#camOp [data-cm]').forEach(b => b.classList.toggle('on', b.dataset.cm === camMapa())); { const b = $('#camOp b'); if (b && CAM.op === 'km') b.textContent = `${CAM.max || 80} km`; } $('#camKm').setAttribute('aria-label', `Cims fins a ${CAM.max || 80} km`); $('#camAuto').hidden = !viu; $('#camAuto').classList.toggle('on', !!CAM.auto); $('#camAuto').textContent = CAM.auto ? (CAM.ok ? 'Quadrat ✓' : 'Quadrant…') : 'Quadra';
  $('#camAj').textContent = CAM.auto && CAM.ok ? 'L\'horitzó quadra amb la imatge' : CAM.auto && !CAM.d ? '' : CAM.auto && QK.crec ? 'Potser quadra: comprova-ho' : CAM.auto && performance.now() - CAM.des < 2200 ? 'Apunta a les muntanyes' : CAM.auto && performance.now() - CAM.des < 9000 ? 'Gira\'t una mica, a poc a poc' : CAM.auto ? 'No n\'estic segur: continua girant o arrossega la línia' : 'Si no quadra, arrossega la línia';
}
// el mapa a sobre i fins on es busquen cims: cada botó obre les seves opcions, i l'altre cop les tanca
const KMS = [2, 5, 10, 15, 20, 30, 40, 60, 80, 100, 130, 160, 200];
function camOpcio(k) { CAM.op = CAM.op === k ? '' : k; tic(); const e = $('#camOp'); e.hidden = !CAM.op;
  e.innerHTML = CAM.op === 'ma' ? `<div class="seg2">${[['', 'Sense'], ['sat', 'Satèl·lit'], ['osm', 'OSM'], ['topo', 'Relleu']].map(([v, n]) => `<button type="button" data-cm="${v}">${n}</button>`).join('')}</div>` : CAM.op === 'mi' ? `<input type="range" data-mi min="-35" max="35" step="1" value="${Math.round(((tg(CAM.lent || 66) / tg(CAM.fov)) - 1) * 100)}" aria-label="Mida de la línia"><button type="button" data-miau>Automàtica</button>` : CAM.op ? `<input type="range" min="0" max="${KMS.length - 1}" step="1" value="${Math.max(0, KMS.indexOf(CAM.max || 80))}" aria-label="Fins a quina distància"><b></b>` : ''; pintaCamB(); }
// sense panell: només les muntanyes i els noms. Es recorda per a la propera vegada, però fins que no està tot a punt es veu què fa
function camNet(on) { CAM.net = on; ls.set('camNet', on); camPosaNet(); }
function camPosaNet() { const on = !!CAM.net && !!CAM.d && !CAM.pend; $('#cam').classList.toggle('net', on); $('#camObre').hidden = !on; if (on && CAM.op) camOpcio(CAM.op); }
$('#camNet').onclick = () => { tic(); camNet(true); }; $('#camObre').onclick = () => { tic(); camNet(false); };
$('#camMa').onclick = () => camOpcio('ma'); $('#camKm').onclick = () => camOpcio('km');
$('#camMi').onclick = () => camOpcio('mi');
$('#camOp').onclick = e => { if (e.target.closest('[data-miau]')) { camDesa(null); MD.K = []; MD.E = []; camOptica(); tic(); camOpcio('mi'); return toast('Gira\'t a poc a poc i para: l\'app mesura la càmera', 4500); } const b = e.target.closest('[data-cm]'); if (!b) return; ls.set(CAM.pan ? 'camMaP' : 'camMaC', b.dataset.cm); PN.noSat = false; tic(); pintaCamB(); };
$('#camOp').oninput = e => { if (e.target.dataset.mi != null) { const f = atg(tg(CAM.lent || 66) / (1 + e.target.value / 100)); posaFov(f); camDesa({fov: f, ma: 1}); CAM.auto = false; CAM.mesurat = true; return pintaCamB(); } CAM.max = KMS[+e.target.value]; ls.set('camKm', CAM.max); tic(); pintaCamB(); clearTimeout(CAM.tK); if (CAM.max > (CAM.D || 80)) CAM.tK = setTimeout(() => camLluny(), 350); };
// més enllà de 80 km cal més relleu i més cims: només es calcula si ho demanes
async function camLluny() { const pos = CAM.pos; if (!CAM.on || !pos || CAM.D === 200) return; CAM.D = 200; $('#camTxt').textContent = 'Mirant més lluny…'; try { await camTot(pos); } catch (e) { CAM.D = 80; pintaCamB(); toast('No s\'ha pogut mirar més lluny', 3000); } }
$('#camAuto').onclick = () => { CAM.auto = !CAM.auto; CAM.tret = !!CAM.ma; quadraNet(); pintaCamB(); };
$('#camFo').onclick = async () => {
  const {W, H, WF, HF} = camMarc(), k = Math.max(1, 1440 / Math.max(W, H)) * (Math.max(W, H) < 1000 ? 1.35 : 1), c = document.createElement('canvas'); c.width = Math.round(WF * k); c.height = Math.round(HF * k); const x = c.getContext('2d'); x.scale(k, k); x.save(); camAlDret(x); if ($('#cam').classList.contains('viu')) camVideoA(x, W, H); camDibuixa(x); x.restore();
  x.font = '600 13px Barlow, sans-serif'; x.fillStyle = 'rgba(255,255,255,.9)'; x.shadowColor = '#000'; x.shadowBlur = 5; x.fillText('Rutes i cims', 14, HF - 14); const b = await new Promise(r => c.toBlob(r, 'image/jpeg', .92)); comparteixImatge(b, 'panorama.jpg', 'Què es veu');
};
$('#bCam').onclick = () => { if (PL.on || VO.on) return toast('Primer tanca el que estàs dibuixant', 2500); obreCam(); };
/* ---------- idees: esquí de muntanya, alpinisme, gel i via llarga ----------
   Camptocamp (CC BY-SA, en directe) i els itineraris d'esquí de swisstopo i el Club Alpí Suís (dades obertes, dins de l'app). */
const IDT = {
  peu: {nom: 'Caminar', act: 'hiking', graus: ['T1', 'T2', 'T3', 'T4', 'T5', 'T6'], gn: 'Fins a'},
  esqui: {nom: 'Esquí', act: 'skitouring', graus: ['F', 'PD', 'AD', 'D', 'TD'], gn: 'Fins a'},
  alp: {nom: 'Alpinisme', act: 'mountain_climbing,snow_ice_mixed', graus: ['F', 'PD', 'AD', 'D', 'TD', 'ED'], gn: 'Fins a'},
  gel: {nom: 'Gel', act: 'ice_climbing', graus: ['2', '3', '4', '5', '6'], gn: 'Fins a'},
  via: {nom: 'Via llarga', act: 'rock_climbing', extra: '&crtyp=multi', graus: ['4', '5', '6a', '6b', '6c', '7a'], gn: 'Fins a'}
};
const ID = {t: ls.get('idT', 'cims'), L: [], tot: 0, seq: 0, ly: L.layerGroup(), sel: null, lin: L.layerGroup(), ch: null, bb: null, est: ''};
const ORI = {N: 0, NE: 1, E: 2, SE: 3, S: 4, SW: 5, W: 6, NW: 7}, ORN = ['N', 'NE', 'E', 'SE', 'S', 'SO', 'O', 'NO'], CHB = L.latLngBounds([45.8, 5.9], [47.85, 10.55]);
const idGrau = t => ls.get('idG_' + t, '');
const mercX = lo => lo * 20037508.34 / 180, mercY = la => Math.log(Math.tan((90 + la) * Math.PI / 360)) / Math.PI * 20037508.34, invY = y => (2 * Math.atan(Math.exp(y / 20037508.34 * Math.PI)) - Math.PI / 2) * 180 / Math.PI;
// posició d'un grau dins de l'escala de l'activitat: «AD+» → 2, «6b+» → 3…
function rang(t, g) { if (!g) return -1; const G = IDT[t].graus, s = String(g); if (t === 'via') { const k = s[0] < '6' ? s[0] : s.slice(0, 2); return s[0] < '4' ? 0 : s > '7b' ? G.length : G.indexOf(k); } if (t === 'gel') return Math.max(0, Math.min(G.length - 1, +s.replace(/\D.*/, '') - 2)); const k = s.replace(/[+-].*/, ''); return k.startsWith('ED') || k === 'EX' || k === 'ABO' ? 5 : G.indexOf(k); }
function deC2c(d, t) {
  const l = ['ca', 'es', 'fr', 'en', 'it', 'de'].map(k => d.locales.find(x => x.lang === k)).find(Boolean) || d.locales[0], g = JSON.parse(d.geometry?.geom || 'null')?.coordinates; if (!l || !g) return null;
  const grau = t === 'peu' ? d.hiking_rating : t === 'gel' ? d.ice_rating : t === 'via' ? d.rock_free_rating : t === 'esqui' ? d.labande_global_rating || SKI[String(d.labande_ski_rating || '').replace(/[+-]/, '')] || SKI['S' + String(d.ski_rating || '').split('.')[0]] : d.global_rating;
  const tx = [t !== 'esqui' && t !== 'alp' && t !== 'peu' && d.global_rating, t === 'esqui' && (d.ski_rating || d.labande_ski_rating), t === 'esqui' && d.ski_exposition, t === 'gel' && d.ice_rating && 'gel ' + d.ice_rating, t === 'alp' && d.ice_rating && 'gel ' + d.ice_rating, t === 'alp' && d.rock_free_rating && 'roca ' + d.rock_free_rating, t === 'via' && d.rock_free_rating, t === 'via' && d.rock_required_rating && d.rock_required_rating !== d.rock_free_rating && 'obligat ' + d.rock_required_rating, d.equipment_rating && t === 'via' && 'equipament ' + d.equipment_rating].filter(Boolean);
  return {id: 'c' + d.document_id, cim: l.title_prefix || '', nom: l.title, grau, dib: d.global_rating && t === 'alp' ? d.global_rating : null, tx, la: invY(g[1]), lo: g[0] / 20037508.34 * 180, up: d.height_diff_up || (t !== 'esqui' && d.height_diff_difficulties) || null, llarg: d.height_diff_difficulties, alt: d.elevation_max, ori: (d.orientations || []).reduce((s, o) => s | 1 << ORI[o], 0), q: {great: 3, fine: 2, medium: 1}[d.quality] || 0, sum: l.summary || '', lin: !!d.geometry.has_geom_detail, url: `https://www.camptocamp.org/routes/${d.document_id}`, font: 'Camptocamp', t};
}
const SKI = {S1: 'F', S2: 'F', S3: 'PD', S4: 'AD', S5: 'D', S6: 'TD', S7: 'TD'};   // només per filtrar, quan no hi ha grau global
async function c2c(t, bb, qa, n) {
  const T = IDT[t], k = `${t}|${qa}|${bb.map(x => x.toFixed(2))}`, url = `https://api.camptocamp.org/routes?act=${T.act}${T.extra || ''}&qa=${qa}&limit=${n}&bbox=${[mercX(bb[1]), mercY(bb[0]), mercX(bb[3]), mercY(bb[2])].map(Math.round)}`;
  const desat = await DB.get('c2c').catch(() => null) || {}, h = desat[k]; if (h && Date.now() - h.t < 7 * 864e5) return h;
  try { const j = await viuGet(url).catch(() => new Promise(f => setTimeout(f, 2500)).then(() => viuGet(url))), r = {t: Date.now(), tot: j.total, L: j.documents.map(d => { try { return deC2c(d, t); } catch (e) { return null; } }).filter(Boolean)}; desat[k] = r; const K = Object.keys(desat); if (K.length > 40) for (const x of K.sort((a, b) => desat[a].t - desat[b].t).slice(0, K.length - 40)) delete desat[x]; DB.set('c2c', desat).catch(() => {}); return r; }
  catch (e) { if (h) return h; throw e; }
}
async function suis() { if (!ID.ch) { const j = await fetch('data/skisuis.json').then(r => r.json()); ID.ch = j.r.map(r => { const P = RIC.decode2(r[10]), u = P[P.length - 1]; return {id: 's' + r[0], cim: r[2], nom: r[4], grau: r[5], tx: [r[9] >= 27 && `pales de fins a ${r[9]}°`].filter(Boolean), la: u[0], lo: u[1], up: r[6] || null, min: r[7], alt: r[3], ori: r[8], q: 2.5, sum: '', lin: true, P, url: `https://www.sac-cas.ch/fr/cabanes-et-courses/portail-des-courses-du-cas/${r[1]}/randonnee-a-ski/${r[0]}`, font: 'Club Alpí Suís', t: 'esqui', calc: true}; }); } return ID.ch; }
// el requadre s'arrodoneix perquè moure una mica el mapa no torni a demanar res
function idCaixa() { const b = map.getBounds(), h = Math.max(b.getNorth() - b.getSouth(), .1), p = [.1, .2, .5, 1, 2].find(x => x >= h / 4) || 2; return [Math.floor(b.getSouth() / p) * p, Math.floor(b.getWest() / p) * p, Math.ceil(b.getNorth() / p) * p, Math.ceil(b.getEast() / p) * p]; }
/* ---------- idees per córrer ----------
   A Camptocamp no n'hi ha: es fan aquí, amb els camins del mapa baixat. Voltes de la distància que vols, per corriol o per asfalt, des d'on ets o des del mig del mapa. */
const CO = {k: '', V: null, est: '', a: null, seq: 0, on: false}, COK = {trail: [5, 8, 10, 12, 15, 20, 25, 30, 40], asfalt: [5, 8, 10, 12, 15, 21, 30]};
const coT = () => ls.get('coT', 'trail'), coKm = () => ls.get('coKm_' + coT(), 10), coMapa = () => ls.get('coO', 'aqui') === 'mapa';
// el mig del tros de mapa que es veu, sense comptar el panell
const coMig = () => { const g = padding(), s = map.getSize(), a = g.paddingTopLeft, b = g.paddingBottomRight, c = map.containerPointToLatLng([(a[0] + s.x - b[0]) / 2, (a[1] + s.y - b[1]) / 2]); return [c.lat, c.lng]; };
const coLluny = () => { if (!coMapa() || !CO.a) return false; const c = coMig(), o = CO.c0 || CO.a; return hav(c[0], c[1], o[0], o[1]) > Math.max(800, coKm() * 100); };
async function correIdees(força) {
  const t = coT(), km = coKm(), c = coMig(); if (!coMapa() && !LLOC.p) { CO.est = 'Buscant on ets…'; CO.V = null; pintaIdees(); await anemLloc(); if (ID.t !== 'corre') return; }
  const a = coMapa() || !LLOC.p ? (CO.a && CO.mp && !força ? CO.a : c) : LLOC.p, k = [t, km, coMapa(), a.map(x => x.toFixed(2))].join(); CO.senseLloc = !coMapa() && !LLOC.p; if (k === CO.k && !força) return pintaIdees();
  const seq = ++CO.seq; Object.assign(CO, {k, a: [...a], mp: coMapa(), V: null, c0: null, est: 'Buscant camins…'}); pintaIdees();
  try {
    const r = await ask2('voltes', {a: CO.a, km, prof: t, n: 6}); if (seq !== CO.seq) return;
    if (!r.V || !r.V.length) { CO.est = {mapa: foraEu(a[0], a[1]) ? 'Fora d\'Europa encara no n\'hi ha.' : 'Cal tenir la zona baixada: Ajustos › Mapes sense connexió.', lluny: t === 'asfalt' ? 'No hi ha cap carrer ni carretera petita a prop.' : 'Massa lluny de cap camí.'}[r.no] || `No surt cap volta d'uns ${km} km. Prova una altra distància.`; return pintaIdees(); }
    await voNoms(r.V, CO.a, km, t); if (seq !== CO.seq) return; CO.V = r.V; CO.est = ''; if (curPanel() === 'sugg' && !VO.on) { coEnquadra(); }
  } catch (e) { if (seq !== CO.seq) return; CO.k = ''; CO.est = 'No s\'ha pogut buscar: ' + esc(e.message); }
  pintaIdees();
}
const anemLloc = async () => { if (!await llocSap()) return; await new Promise(f => navigator.geolocation.getCurrentPosition(p => { desaLloc(p); f(); }, f, {maximumAge: 9e5, timeout: 9000})); };
function pintaCorre(el) {
  const V = CO.V, t = coT();
  el.innerHTML = `${coLluny() ? '<button type="button" class="btn block" data-cozona>Busca des d\'aquest punt del mapa</button>' : ''}<p class="hint idn">${CO.est || `${V ? V.length : 0} voltes d'uns ${coKm()} km, ${coMapa() || CO.senseLloc ? 'des del mig del mapa' : 'des d\'on ets'}.`}</p>
    ${V ? `<ul class="list idl">${V.map((v, i) => `<li data-co="${i}"><div><div class="nm"><span>${esc(v.lloc)}</span></div><div class="mt">${fmtN(v.km, 1)} km · ↑ ${fmtN(v.up)} m · ${tempsR(v.km, v.up, voMode(t))}${v.nota ? `<br>${v.nota}` : ''}</div></div><div class="rt"><i class="coc_" style="background:${COC[i]}"></i></div></li>`).join('')}</ul><p class="hint">${t === 'trail' ? V.every(v => v.asf > .5) ? 'Per aquí hi ha pocs camins. Mou el mapa a la muntanya i tria «Mig del mapa».' : 'Amb tan poc asfalt com es pot i fins a T3 si hi ha alternativa.' : 'Per carrers, carreteres petites i carrils bici. Pot haver-hi algun tros de terra.'}</p>` : ''}`;
  ID.ly.addTo(map); if (V) { V.forEach((v, i) => { const q = [...v.a.c, ...v.b.c.slice(1)].map(p => [p[0], p[1]]); L.polyline(q, {color: '#0b0f13', weight: 6, opacity: .45, interactive: false}).addTo(ID.ly); L.polyline(q, {color: COC[i], weight: 3.5, bubblingMouseEvents: false}).on('click', () => obreCorre(i)).addTo(ID.ly); }); }
  if (CO.a) L.circleMarker(CO.a, {radius: 7, color: '#0b0f13', weight: 2.5, fillColor: '#fff', fillOpacity: 1, interactive: false}).addTo(ID.ly);
}
const coEnquadra = () => { if (!CO.V) return; map.fitBounds(L.latLngBounds(CO.V.flatMap(v => [...v.a.c, ...v.b.c].map(p => [p[0], p[1]]))), {...padding(), maxZoom: 15, animate: false}); CO.c0 = coMig(); };
const COC = ['#ffcf33', '#4cd3ff', '#ff8fb1', '#7ee08a', '#c9a2ff', '#ff9f4a'];
function obreCorre(i) {
  const v = CO.V && CO.V[i]; if (!v) return; if (st.follow) return toast('Atura el seguiment per buscar una volta', 3000); tic(); const t = coT(); VO.prof = t; ls.set('voProf', t); VO.km = Math.max(VOP[t].min, Math.min(VOP[t].max, coKm())); ls.set('voKm_' + t, VO.km);
  obreVolta(); ID.ly.remove(); VO.deId = true; VO.a = [...CO.a]; VO.V = [v]; VO.k = 0; $('#volta').classList.add('idea'); pintaVoltes(); pintaVolta(); const bb = L.latLngBounds([...v.a.c, ...v.b.c].map(p => [p[0], p[1]])); requestAnimationFrame(() => map.fitBounds(bb, {...padPl('#volta'), maxZoom: 15}));
}
async function carregaIdees(força) {
  if (ID.t === 'corre') return correIdees(força);
  if (ID.t === 'cims' || ID.t === 'des') return pintaIdees(); const t = ID.t, bb = idCaixa(), k = t + bb; if (!força && ID.bb === k) return pintaIdees(); if (!força && ID.ped === k) return; ID.ped = k; const seq = ++ID.seq;
  if (bb[2] - bb[0] > 5) { ID.bb = k; ID.L = []; ID.est = 'Acosta el mapa a la zona on vols anar.'; return pintaIdees(); }
  ID.est = 'Buscant…'; if (!ID.bb || !ID.bb.startsWith(t)) ID.L = []; pintaIdees();
  const web = !pkNatiu() && location.port !== '8766'; const S = await Promise.allSettled(web ? [0, 0, t === 'esqui' && map.getBounds().intersects(CHB) ? suis() : []].map(x => Promise.resolve(x)) : [c2c(t, bb, 'fine,great', 100), c2c(t, bb, 'medium', 60), t === 'esqui' && map.getBounds().intersects(CHB) ? suis() : Promise.resolve([])]); if (seq !== ID.seq) return;
  const [a, b, c] = S.map(s => s.value), Z = new Set(); ID.L = [...(a?.L || []), ...(b?.L || []), ...(c || []).filter(x => x.la > bb[0] && x.la < bb[2] && x.lo > bb[1] && x.lo < bb[3])].filter(x => !Z.has(x.id) && Z.add(x.id));
  ID.ped = '';
  ID.tot = (a?.tot || 0) + (b?.tot || 0) + (ID.L.filter(x => x.id[0] === 's').length); ID.bb = a || b ? k : null; ID.est = a || b ? '' : web && navigator.onLine ? `<a href="https://www.camptocamp.org/routes?act=${IDT[t].act}&bbox=${[mercX(bb[1]), mercY(bb[0]), mercX(bb[3]), mercY(bb[2])].map(Math.round)}" target="_blank" rel="noopener">Mira les rutes d'aquesta zona a Camptocamp ↗</a>` : navigator.onLine ? 'Camptocamp no respon ara. <button type="button" class="linkb" data-idcop>Torna-ho a provar</button>' : 'Sense connexió: Camptocamp només es pot consultar amb internet' + (ID.L.length ? '. Surten les de Suïssa, que ja són al mòbil.' : '.'); pintaIdees();
}
/* El butlletí de la zona contra la ruta. No diu que una ruta sigui segura: només si passa per orientacions i altituds on el butlletí avisa */
function idBpa(x) {
  if (!AV.data || !AV.rings || x.t === 'via') return null; if (x._z === undefined) { const z = suggestRegion(x.la, x.lo); x._z = z && (z.inside || z.km < 3) ? z.x.r.id : null; } const b = x._z && AV.data[x._z]; if (!b || b.max < 1) return null;
  const af = new Set(); if (x.ori) for (const p of b.pr) { if (p.lo != null && x.alt && x.alt < p.lo) continue; const A = p.a.length ? p.a : [0, 1, 2, 3, 4, 5, 6, 7]; for (const o of A) if (x.ori >> o & 1) af.add(o); }
  return {v: b.max, af: [...af].sort((p, q) => p - q)};
}
const oriTxt = o => { const L = ORN.filter((n, i) => o >> i & 1); return L.length === 8 ? 'totes les orientacions' : L.join(' '); };
function idFiltra() {
  const t = ID.t, des = t === 'des', L0 = des ? ls.get('idDes', []) : ID.L, g = !des && idGrau(t), B = map.getBounds(), or = ls.get('idO', 'millor'), PF = ambPerill() ? idPerill() : '', am = PF === 'av', PM = +PF || 0, m = g ? IDT[t].graus.indexOf(g) : 99; let amagades = 0, sb = 0;
  const L = L0.filter(x => { if (!des && !B.contains([x.la, x.lo])) return false; if (g) { const r = rang(t, x.grau); if (r < 0 || r > m) return false; } if (PM && AV.data) { const b = idBpa(x); if (!b || b.v > PM) { amagades++; if (!b) sb++; return false; } } if (am) { const b = idBpa(x); if (b && b.v >= 2 && b.af.length) { amagades++; return false; } } return true; }).map(x => ({...x, km: kmDe({lat: x.la, lon: x.lo})}));
  L.sort(des ? (a, b) => 0 : or === 'prop' ? (a, b) => a.km - b.km : or === 'up' ? (a, b) => (a.up || 9e9) - (b.up || 9e9) : (a, b) => (b.q + (b.lin ? .4 : 0) + (b.up ? .3 : 0)) - (a.q + (a.lin ? .4 : 0) + (a.up ? .3 : 0)) || a.km - b.km); ID.amagades = amagades; ID.sb = sb; return L;
}
function pintaIdees() {
  if (DR.on || DR.pend) { DR.repI = true; return; }
  const t = ID.t, el = $('#idBox'); $('#idCims').hidden = t !== 'cims'; el.hidden = t === 'cims'; ID.ly.clearLayers(); if (t === 'cims') { ID.ly.remove(); return; } if (t === 'corre') return VO.on ? null : pintaCorre(el);
  onSoc(); const des = t === 'des', L_ = idFiltra(), n = Math.min(L_.length, ID.max || 60), G = !des && IDT[t].graus, hiv = !des && t !== 'via' && ambPerill();
  el.innerHTML = `<p class="hint idn">${des ? (L_.length ? 'Les que has desat.' : 'Encara no n\'has desat cap.') : ID.est ? ID.est : ID.tot > ID.L.length ? `${fmtN(L_.length)} aquí, de ${fmtN(ID.tot)}. Acosta el mapa per veure-les totes.` : `${fmtN(L_.length)} aquí.`}${!des && hiv && idPerill() && (L_.length || ID.amagades) ? `<br>${idPerill() === 'av' ? `${ID.amagades ? `${fmtN(ID.amagades)} ${ID.amagades === 1 ? 'amagada' : 'amagades'}: el butlletí avisa a la seva orientació i altitud. ${MOSTRA}` : ''}` : notaPerill(ID.amagades, ID.sb)}` : ''}</p>
    <ul class="list idl">${L_.slice(0, n).map(x => { const b = idBpa(x); return `<li data-idea="${esc(x.id)}"><div><div class="nm"><span>${esc([x.cim, x.nom].filter(Boolean).join(' · '))}</span></div><div class="mt">${[x.grau, x.up && '↑ ' + fmtN(x.up) + ' m', x.ori && oriTxt(x.ori), x.km < 200 && txtKm(x.km)].filter(Boolean).map(esc).join(' · ')}</div></div><div class="rt">${b ? nivQ(b.v) + (b.af.length ? `<small class="af">${b.af.map(o => ORN[o]).slice(0, 3).join(' ')}${b.af.length > 3 ? '…' : ''}</small>` : '') : ''}</div></li>`; }).join('')}</ul>
    ${L_.length > n ? `<button type="button" class="btn block" data-idmes>Mostra'n més (${fmtN(L_.length - n)})</button>` : ''}
    ${!des && !ID.est && !L_.length ? '<p class="hint">Res amb aquests filtres. Mou el mapa o canvia\'ls.</p>' : ''}${des ? '' : idWebs(t)}`;
  ID.ly.addTo(map); for (const x of L_.slice(0, 150)) L.circleMarker([x.la, x.lo], {radius: 6.5, color: '#0b0f13', weight: 2, fillColor: '#ffcf33', fillOpacity: 1, bubblingMouseEvents: false}).on('click', () => obreIdea(x)).addTo(ID.ly);
}
// webs que no deixen (o no tenen) les dades obertes, o que val la pena mirar a part: només s'hi enllaça, segons la zona
function idWebs(t) {
  const c = map.getCenter(), pir = c.lat < 43.6 && c.lng > -2.5 && c.lng < 3.5, cat = c.lat < 42.9 && c.lng > .1 && c.lng < 3.4, ch = CHB.contains(c), aut = c.lat > 46.3 && c.lat < 49.1 && c.lng > 9.5 && c.lng < 17.2, alps = c.lat > 43.6 && c.lat < 48.5 && c.lng > 4.5 && c.lng < 16.6, fr = c.lat > 41.3 && c.lat < 51.2 && c.lng > -5 && c.lng < 9.7;
  const W = [pir && t === 'alp' && ['Pako Crestes · corredors i alpina', 'Pirineu, per zones i parets', 'https://www.pakocrestas.com/escalada-alpina/'], pir && t === 'alp' && ['Pako Crestes · crestes', 'Pirineu i Catalunya', 'https://www.pakocrestas.com/crestas/'], pir && t === 'gel' && ['Pako Crestes · cascades', 'Pirineu, per zones', 'https://www.pakocrestas.com/escalada-alpina/'],
    cat && t === 'via' && ['paret.cat', 'Vies llargues de Catalunya, amb els blogs que en parlen', 'https://www.paret.cat/'], cat && t === 'via' && ['Pako Crestes · roca', 'Escalada en roca', 'https://www.pakocrestas.com/escalada-roca/'],
    ch && ['Club Alpí Suís · portal de rutes', 'Fitxes de cada itinerari (part de pagament)', 'https://www.sac-cas.ch/fr/cabanes-et-courses/portail-des-courses-du-cas/'], ch && ['Gipfelbuch', 'Condicions dels últims dies, a Suïssa', 'https://www.gipfelbuch.ch/'],
    aut && ['Alpenvereinaktiv', 'Rutes dels clubs alpins d\'Àustria, Alemanya i Tirol del Sud', 'https://www.alpenvereinaktiv.com/de/touren/'], alps && t === 'esqui' && ['Skitourenguru', 'Risc calculat cada dia per a milers de rutes d\'esquí', 'https://www.skitourenguru.com/'], t === 'esqui' && fr && ['Skitour.fr', 'Rutes i sortides recents, sobretot a França', 'https://skitour.fr/topos/']].filter(Boolean);
  return W.length ? `<h4 class="qh">Més idees en altres webs</h4><div class="grp">${W.map(([n, d, u]) => `<a class="fila" href="${u}" target="_blank" rel="noopener"><span class="ft"><b>${n}</b><small>${d}</small></span><span class="fv">↗</span></a>`).join('')}</div><p class="hint">Idees de Camptocamp (CC BY-SA)${t === 'esqui' && ch ? ' i de swisstopo i el Club Alpí Suís' : ''}.</p>` : '<p class="hint">Idees de Camptocamp (CC BY-SA).</p>';
}
const idTroba = id => ID.L.find(x => x.id === id) || ls.get('idDes', []).find(x => x.id === id);
async function obreIdea(x) {
  ID.sel = x; requestAnimationFrame(carpPinta); if (st.sel) selectTrack(null); tancaFitxa(); if (!st.follow) $('#prof').hidden = true; $('#ideaP').hidden = false; if (!ample()) setSheet('peek'); pintaIdea(); ID.lin.clearLayers().addTo(map);
  if (x.lin && !x.P) try { const d = await viuGet('https://api.camptocamp.org/routes/' + x.id.slice(1)), g = JSON.parse(d.geometry.geom_detail || 'null'); if (g) { const M = g.type === 'MultiLineString' ? g.coordinates : [g.coordinates]; x.P = M.sort((a, b) => b.length - a.length)[0].map(c => [invY(c[1]), c[0] / 20037508.34 * 180]); } } catch (e) {}
  if (ID.sel !== x) return; pintaIdea(); if (x.P) { L.polyline(x.P, {color: '#0b0f13', weight: 7, opacity: .55, interactive: false}).addTo(ID.lin); L.polyline(x.P, {color: '#ffcf33', weight: 4, interactive: false}).addTo(ID.lin); }
  L.circleMarker([x.la, x.lo], {radius: 9, color: '#0b0f13', weight: 2.5, fillColor: '#ffcf33', fillOpacity: 1, interactive: false}).addTo(ID.lin);
  const o = {...padPl('#ideaP'), maxZoom: 15}; map.fitBounds(L.latLngBounds(x.P || [[x.la, x.lo]]), {...o, ...(x.P ? {} : {maxZoom: Math.max(13, map.getZoom())})});
}
function tancaIdea() { ID.sel = null; requestAnimationFrame(carpPinta); $('#ideaP').hidden = true; ID.lin.remove(); }
function pintaIdea() {
  const x = ID.sel, b = idBpa(x), cA = carpAra(), des = ideaA(x.id), r = idTroba(x.id) || x, dl = AV.rings && x._z && AV.rings.find(z => z.r.id === x._z);
  $('#ideaP').innerHTML = `<div class="ph"><div class="pt"><b>${esc(x.cim || x.nom)}</b><span>${esc(x.cim ? x.nom : x.font)}</span></div><button type="button" data-idx aria-label="Tanca">✕</button></div>
    <div class="idf">${[x.grau && ['grau', x.grau], x.up && [x.t === 'via' || x.t === 'gel' ? 'm de via' : 'm de pujada', fmtN(x.t === 'via' || x.t === 'gel' ? x.llarg || x.up : x.up)], x.alt && ['m al punt més alt', fmtN(x.alt)], x.min && ['pujant', fmtDur(x.min / 60)]].filter(Boolean).slice(0, 4).map(([n, v]) => `<div><b>${esc(v)}</b><small>${n}</small></div>`).join('')}</div>
    <p class="idd">${[x.ori && `Orientació ${oriTxt(x.ori)}${x.calc ? ' (calculada amb el relleu)' : ''}`, ...x.tx].filter(Boolean).map(esc).join(' · ')}${x.sum ? `<br>${esc(x.sum.replace(/\[\[[^|\]]*\|?([^\]]*)\]\]|[*_#]/g, '$1').slice(0, 260))}` : ''}</p>
    ${b ? `<div class="idb">${nivQ(b.v)}<span>${b.af.length ? `El butlletí assenyala ${b.af.length === 1 ? 'l\'orientació' : 'les orientacions'} <b>${b.af.map(o => ORN[o]).join(', ')}</b>, i aquesta ruta hi passa.` : x.ori ? 'La ruta no coincideix amb les orientacions que assenyala el butlletí. Això no vol dir que sigui segura.' : 'No se sap l\'orientació de la ruta: llegeix el butlletí.'}${dl ? ` <small>${esc(dl.r.name)}</small>` : ''}</span></div>` : ''}
    ${x.t === 'alp' && /^c\d/.test(x.id) && !gelWeb() ? '<button type="button" class="fila idc" data-idva><span class="ft"><b>' + `Com està i quan s'hi va` + '</b></span><span class="fx2">' + UI.vesA + '</span></button>' : ''}<div class="vob idv"><button type="button" class="btn" data-idd>${des ? 'Desada ✓' : cA ? `Desa a «${esc(cA.nom)}»` : 'Desa'}</button><a class="btn primary" href="${esc(x.url)}" target="_blank" rel="noopener">Fitxa: ${esc(x.font)} ↗</a></div>${x.P ? '<div class="vob"><button type="button" class="btn block" data-idp style="grid-column:1/-1">' + (cA ? 'Posa-hi la ruta, amb el traçat' : 'Afegeix-la a «Per fer» amb el traçat') + '</button></div>' : x.lin ? '<p class="hint">Baixant el traçat…</p>' : ''}`;
}
// una idea és a les Desades o dins d'una carpeta
const ideaA = id => carps().find(l => ulHas(l, 'id', id)) || ls.get('idDes', []).some(d => d.id === id);
function posaIdea(x, l, treu) {
  const y = {...x, P: null, _z: undefined, km: undefined}; for (const c of carps()) if (ulHas(c, 'id', x.id)) c.items = c.items.filter(i => !(i.t === 'id' && i.id === x.id));
  const D = ls.get('idDes', []).filter(d => d.id !== x.id); if (!treu && !l) D.unshift(y); ls.set('idDes', D); if (l) { l.items.push({t: 'id', id: x.id, x: y}); l.us = Date.now(); } saveUL(); invalidate('perfer'); carpPinta();
}
$('#ideaP').onclick = async e => {
  if (e.target.closest('[data-idva]') && ID.sel) { tic(); return vaIdea(ID.sel); }
  const q = s => e.target.closest(s), x = ID.sel; if (!x) return; if (q('[data-idx]')) return tancaIdea();
  if (q('[data-idd]')) {
    const on = ideaA(x.id), l = on ? null : carpAra(); if (on) { posaIdea(x, null, true); pintaIdea(); pintaIdees(); return toast(on === true ? 'Treta de les desades' : 'Tret de la carpeta', 2500); }
    posaIdea(x, l); pintaIdea(); pintaIdees(); return desatA(l ? `Desada a «${l.nom}»` : 'Desada a Idees › Desades', l ? l.nom : '', c => { posaIdea(x, c); if (ID.sel) pintaIdea(); pintaIdees(); });
  }
  if (q('[data-idp]')) { const nom = [x.cim, x.nom].filter(Boolean).join(' · ').slice(0, 90), g = `<?xml version="1.0"?><gpx version="1.1" creator="Rutes i cims"><trk><name>${nom.replace(/[<&>]/g, c => ({'<': '&lt;', '&': '&amp;', '>': '&gt;'})[c])}</name><type>${x.t === 'esqui' ? 'backcountry_skiing' : 'hiking'}</type><trkseg>${await idAlt(x.P)}</trkseg></trk></gpx>`; tancaIdea(); await addPlanFiles([new File([g], 'idea.gpx')]); const p = st.plans[0]; if (p && p.name.startsWith(nom.slice(0, 20))) { p.src = x.font + ' · ' + x.url; savePlans(); const l = carpAra(); if (l && ulHas(l, 'id', x.id)) { l.items = l.items.filter(i => !(i.t === 'id' && i.id === x.id)); saveUL(); } } }
};
async function idAlt(P) { let E = []; try { E = await ask2('ele', {pts: P}) || []; } catch (e) {} return P.map((p, i) => `<trkpt lat="${p[0].toFixed(6)}" lon="${p[1].toFixed(6)}">${E[i] != null && E[i] > -100 ? `<ele>${Math.round(E[i])}</ele>` : ''}</trkpt>`).join(''); }
$('#p-sugg').addEventListener('click', e => {
  if (e.target.closest('[data-idcop]')) { tic(); return carregaIdees(true); }
  if (e.target.closest('[data-cozona]')) { tic(); CO.a = null; return correIdees(true); } { const c = e.target.closest('li[data-co]'); if (c) return obreCorre(+c.dataset.co); }
  if (e.target.closest('[data-idtot]')) { tic(); return canviaFiltre('fP', ''); }
  if (e.target.closest('[data-idmes]')) { ID.max = (ID.max || 60) + 100; return pintaIdees(); }
  const l = e.target.closest('li[data-idea]'); if (l) { const x = idTroba(l.dataset.idea); if (x) obreIdea(x); }
});
/* Una sola fila de filtres: què busques, com, on, i fins a quin perill d'allaus. Cada botó obre el seu desplegable a sota */
if (!ls.get('idP72', false)) { ls.set('idP', ''); ls.set('idP72', true); }
const idPerill = () => { let v = ls.get('idP', null); if (v == null) { v = ls.get('idBpa', false) ? 'av' : ''; ls.set('idP', v); } return ID.t === 'cims' && v === 'av' ? '' : v; };
const ambPerill = () => ambBpa() && bpaHiHa() && ID.t !== 'via' && ID.t !== 'des' && ID.t !== 'corre' && !(ID.t === 'cims' && st.sMode === 'bici');
function defFiltres() {
  const t = ID.t, P = idPerill(), F = [['fT', t, [['cims', 'Cims'], ['peu', 'Caminar'], ['corre', 'Córrer'], ['esqui', 'Esquí'], ['alp', 'Alpinisme'], ['gel', 'Gel'], ['via', 'Via llarga'], ['des', 'Desades']], 'Què busques', true]];
  if (ambPerill()) F.push(['fP', P, [['', 'Qualsevol perill'], ['1', 'Perill 1'], ['2', 'Fins a 2'], ['3', 'Fins a 3'], ['4', 'Fins a 4'], ...(t === 'cims' ? [] : [['av', 'Orientacions sense avís']])], 'Perill d\'allaus màxim', !!P, {'': 'Perill', 2: 'Perill ≤ 2', 3: 'Perill ≤ 3', 4: 'Perill ≤ 4', av: 'Orientacions'}]);
  if (t === 'cims') F.push(['fM', st.sMode, [['peu', 'A peu'], ['esqui', 'Esquís'], ['bici', 'Bici']], 'Com hi vas'], ['fS', st.sScope, [['prop', 'A prop meu'], ['reptes', 'Dels reptes'], ['zona', 'Aquesta zona']], 'On']);
  else if (t === 'corre') F.push(['coT', coT(), [['trail', 'Trail'], ['asfalt', 'Asfalt']], 'Per on'], ['coKm', String(coKm()), COK[coT()].map(k => [String(k), k + ' km']), 'Distància'], ['coO', coMapa() ? 'mapa' : 'aqui', [['aqui', 'Des d\'on soc'], ['mapa', 'Mig del mapa']], 'Sortida']);
  else if (t !== 'des') F.push(['idG', idGrau(t), [['', 'Qualsevol grau'], ...IDT[t].graus.map(g => [g, 'Fins a ' + g])], 'Dificultat màxima', !!idGrau(t), {'': 'Grau'}], ['idO', ls.get('idO', 'millor'), [['millor', 'Millor descrites'], ['prop', 'Més a prop'], ['up', 'Menys pujada']], 'Ordre']);
  return F;
}
function pintaFiltres() {
  const h = defFiltres().map(([id, v, O, nom, viu, curt]) => `<button type="button" id="${id}" class="fsel${viu ? ' on' : ''}" aria-haspopup="listbox" aria-expanded="false" aria-label="${nom}">${esc((curt && curt[v]) || (O.find(o => o[0] === v) || O[0])[1])}</button>`).join('');
  const el = $('#idF'); if (el._h !== h) { tancaMenu(); el._h = h; const x = el.scrollLeft; el.innerHTML = h; el.scrollLeft = x; }
}
function canviaFiltre(i, v) {
  ID.max = 0;
  if (i === 'fT') { ID.t = v; ls.set('idT', v); $('#idF').scrollLeft = 0; if (!AV.data && v !== 'via') loadAllaus().then(() => curPanel() === 'sugg' && renderSugg()).catch(() => {}); return renderSugg(); }
  if (i === 'fM' || i === 'fS') { st[i === 'fM' ? 'sMode' : 'sScope'] = v; pintaFiltres(); return requestSugg(true); }
  if (i === 'coT' || i === 'coKm' || i === 'coO') { if (i === 'coKm') ls.set('coKm_' + coT(), +v); else ls.set(i, v); if (i === 'coO') CO.a = null; pintaFiltres(); return correIdees(); }
  if (i === 'fP') ls.set('idP', v); else if (i === 'idG') ls.set('idG_' + ID.t, v); else if (i === 'idO') ls.set('idO', v);
  pintaFiltres(); ID.t === 'cims' ? renderSugg() : pintaIdees();
}
$('#idF').addEventListener('click', e => { const b = e.target.closest('.fsel'), d = b && defFiltres().find(x => x[0] === b.id); if (d) { tic(6); obreMenu(b, d[2], d[1], v => canviaFiltre(b.id, v)); } });
const MOSTRA = '<button type="button" class="linkb" data-idtot>Mostra-ho tot</button>';
const notaPerill = (am, sb) => `${am ? `${fmtN(am)} ${am === 1 ? 'amagada' : 'amagades'} pel perill${sb ? ` (${fmtN(sb)} sense butlletí)` : ''}. ${MOSTRA} ` : ''}Perill baix no vol dir ruta segura.`;
{ let tm; map.on('moveend', () => { clearTimeout(tm); if (curPanel() !== 'sugg' || ID.t === 'cims' || ID.t === 'des' || ID.sel) return; if (ID.t === 'corre') { const b = $('#idBox [data-cozona]'); if (!VO.on && !!b !== coLluny()) pintaIdees(); return; } tm = setTimeout(() => carregaIdees(), 500); }); }

/* ---------- Strava, directament des del mòbil ---------- */
const QUART = 9e5, DIA = 864e5, SV_MAX_QUART = 200, SV_MAX_DIA = 2000;   // lectures que permet Strava (ampliat a 10 persones)
const SV = {
  redirect: () => location.origin + location.pathname,
  until: 0,   // fins quan cal esperar, si s'ha arribat al límit
  // connexió compartida: si l'APK porta la app de Strava de qui l'ha preparat (strava-app.json), no cal fer res més
  builtin: null,
  async cfg() {
    const c = (await DB.get('strava')) || {};
    if (!c.client_id) {
      if (SV.builtin === null) SV.builtin = await fetch('strava-app.json').then(r => r.ok ? r.json() : false).catch(() => false);
      if (SV.builtin && SV.builtin.client_id) Object.assign(c, {client_id: String(SV.builtin.client_id), client_secret: SV.builtin.client_secret, shared: true});
    }
    return c;
  },
  async save(c) { await DB.set('strava', c); },
  async token(c) {
    if ((c.expires_at || 0) > Date.now() / 1000 + 120) return c.access_token;
    const r = await fetch('https://www.strava.com/oauth/token', {method: 'POST', body: new URLSearchParams({client_id: c.client_id, client_secret: c.client_secret, refresh_token: c.refresh_token, grant_type: 'refresh_token'})});
    if (!r.ok) throw new Error(r.status === 401 || r.status === 400 ? 'Strava ha retirat el permís. Torna a connectar.' : 'Strava no respon (' + r.status + ')');
    const j = await r.json(); Object.assign(c, {access_token: j.access_token, refresh_token: j.refresh_token, expires_at: j.expires_at}); await SV.save(c);
    return c.access_token;
  },
  async api(c, path) {
    // Strava compta per finestres fixes: el quart d'hora comença a :00, :15, :30 i :45, i el dia a mitjanit UTC
    const now = Date.now(), quart = now - now % QUART, dia = now - now % DIA;
    if (now < SV.until) throw new RateLimit(SV.until);
    const calls = ((await DB.get('calls')) || []).filter(t => t >= dia && t <= now);
    if (calls.length >= SV_MAX_DIA) throw new RateLimit(SV.until = dia + DIA);
    if (calls.filter(t => t >= quart).length >= SV_MAX_QUART) throw new RateLimit(SV.until = quart + QUART);
    const tok = await SV.token(c);
    calls.push(now); await DB.set('calls', calls);
    const r = await fetch('https://www.strava.com/api/v3' + path, {headers: {Authorization: 'Bearer ' + tok}});
    if (r.status === 429) throw new RateLimit(SV.until = quart + QUART);   // els amics comparteixen el mateix límit
    if (!r.ok) throw new Error('Strava ha respost ' + r.status);
    return r.json();
  },
};
class RateLimit extends Error { constructor(until) { super('límit de Strava'); this.until = until; } }
// quan s'obre la finestra següent, la baixada continua sola on era
let svTimer = 0;
const svResume = until => { clearTimeout(svTimer); svTimer = setTimeout(() => { if (document.visibilityState === 'visible') syncStrava(true); }, Math.max(0, until - Date.now()) + 3000); };
const svHora = until => new Date(until + 60000).toLocaleTimeString('ca-ES', {hour: '2-digit', minute: '2-digit'});
async function stravaCallback() {
  const q = new URLSearchParams(location.search);
  if (q.get('state') !== 'ric') return;
  history.replaceState(null, '', location.pathname + '#ajustos');
  if (q.get('error')) { toast('No s\'ha donat permís a Strava'); return; }
  const code = q.get('code'), c = await SV.cfg();
  if (!c.client_id || !c.client_secret) { st.pendingCode = code; setTab('ajustos'); invalidate('ajustos'); return; }
  await exchangeCode(code);
}
/* A l'APK, Strava s'obre al Chrome del mòbil (o a l'app de Strava si la tens), no dins l'app:
   així funcionen les contrasenyes desades a Google i l'inici de sessió amb Google. Torna amb cat.rutesicims.app://localhost/strava */
const CAP = window.Capacitor, NATIVE = !!(CAP && CAP.isNativePlatform && CAP.isNativePlatform());
const CapBrowser = self.capacitorBrowser?.Browser, CapApp = self.capacitorApp?.App, CapLaunch = self.capacitorAppLauncher?.AppLauncher;
/* invitacions: qui ja té Strava connectat passa la connexió als amics amb un missatge; l'amic només l'enganxa */
const INV = /RIC1:([A-Za-z0-9_-]{10,})/;
const b64u = s => btoa(unescape(encodeURIComponent(s))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const unb64u = s => decodeURIComponent(escape(atob(s.replace(/-/g, '+').replace(/_/g, '/'))));
async function makeInvite() {
  const c = await SV.cfg(); if (!c.client_id || !c.client_secret) return toast('Primer connecta Strava', 3000);
  const code = 'RIC1:' + b64u(JSON.stringify({i: c.client_id, s: c.client_secret, n: c.athlete || ''}));
  const text = `T'convido a Rutes i cims 🏔️\n1. Instal·la l'app que et passo.\n2. A Ajustos, toca «Tinc una invitació» (copia abans aquest missatge sencer).\n3. Toca «Connecta amb Strava» i accepta. Ja està!\n\n${code}`;
  if (navigator.share) { try { await navigator.share({text}); return; } catch (e) { if (e.name === 'AbortError') return; } }
  try { await navigator.clipboard.writeText(text); toast('Invitació copiada: enganxa-la a WhatsApp', 4000); } catch (e) { prompt('Copia aquesta invitació:', text); }
}
async function useInvite(txt) {
  const m = INV.exec(txt || ''); if (!m) return false;
  try {
    const j = JSON.parse(unb64u(m[1])); if (!/^\d+$/.test(j.i) || !j.s) return false;
    const c = (await DB.get('strava')) || {}; Object.assign(c, {client_id: String(j.i), client_secret: j.s, from: j.n || ''}); for (const k of ['access_token', 'refresh_token', 'expires_at', 'athlete']) delete c[k];
    await SV.save(c); st.editKeys = false; st.pasteInv = false; invalidate('ajustos');
    toast(`Invitació ${j.n ? 'de ' + j.n + ' ' : ''}desada. Ara toca «Connecta amb Strava».`, 5000); return true;
  } catch (e) { return false; }
}
async function pasteInvite() {
  let t = '';
  try { t = await navigator.clipboard.readText(); } catch (e) {}
  if (await useInvite(t)) { stravaLogin(); return; }
  st.pasteInv = true; renderAjustos();
}
const NATIVE_REDIRECT = 'cat.rutesicims.app://localhost/strava';
/* El primer cop: tres coses, totes opcionals, i a caminar */
function benvinguda() {
  const el = document.createElement('div'); el.id = 'benv'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-label', 'Benvinguda');
  const f = (k, ic, t, d, b) => `<div class="bf"><i>${ic}</i><div><b>${t}</b><small>${d}</small></div><button type="button" data-bv="${k}">${b}</button></div>`;
  el.innerHTML = `<h1>Rutes i cims</h1><div class="grp">${f('lloc', UI.nav, 'On ets', 'Per situar-te i seguir rutes', 'Permet')}${f('strava', UI.strava || UI.entra, 'Les teves sortides', 'Strava, Garmin, Suunto o Coros', 'Connecta')}${f('mapes', UI.mapa || UI.fitxer, 'Mapes sense connexió', 'Millor amb wifi', 'Tria')}</div><button type="button" class="btn primary block gros" data-bv="fi">Comença</button><p>Les rutes, el temps i el perill d'allaus són orientatius. A la muntanya, decideix sempre tu.</p>`;
  const fi = () => { ls.set('benv', true); el.remove(); }; document.body.append(el); setSheet('peek', true);
  el.onclick = e => { const b = e.target.closest('[data-bv]'); if (!b) return; tic(); const k = b.dataset.bv;
    if (k === 'lloc') navigator.geolocation.getCurrentPosition(p => { desaLloc(p); b.textContent = 'Fet ✓'; b.classList.add('fet'); map.setView([p.coords.latitude, p.coords.longitude], 11, {animate: false}); }, () => toast('Ho pots activar als permisos del mòbil', 4000), {timeout: 9000, maximumAge: 6e5});
    else { fi(); if (k === 'strava') { st.aj = null; setTab('ajustos'); setSheet(ample() ? 'mig' : 'ple'); } else if (k === 'mapes') obreMapes(); } };
}
async function stravaLogin() {
  const c = await SV.cfg(), q = {client_id: c.client_id, response_type: 'code', approval_prompt: 'auto', scope: 'read,activity:read_all', state: 'ric'};
  const B = CapBrowser;
  // amb l'app de Strava instal·lada s'obre l'app (autoritzar amb un toc); si no, el navegador del mòbil amb les contrasenyes de Google
  if (NATIVE && CapLaunch) {
    try { await CapLaunch.openUrl({url: 'https://www.strava.com/oauth/mobile/authorize?' + new URLSearchParams({...q, redirect_uri: NATIVE_REDIRECT})}); return; }
    catch (e) {}
  }
  if (NATIVE && B) {
    try { await B.open({url: 'https://www.strava.com/oauth/mobile/authorize?' + new URLSearchParams({...q, redirect_uri: NATIVE_REDIRECT}), presentationStyle: 'popover'}); return; }
    catch (e) { toast('No s\'ha pogut obrir el navegador: ' + e.message, 5000); }
  }
  location.href = 'https://www.strava.com/oauth/authorize?' + new URLSearchParams({...q, redirect_uri: SV.redirect()});
}
/* «Obre amb Rutes i cims» des del gestor de fitxers, el correu o el WhatsApp: GPX, FIT o TCX */
async function openedFile(u) {
  try {
    const r = await fetch(/^(content|file):/.test(u) ? CAP.convertFileSrc(u) : u); if (!r.ok) throw new Error(r.status);
    const blob = await r.blob(), raw = decodeURIComponent(u.split('/').pop() || ''), ext = /\.(gpx|fit|tcx|zip)$/i.exec(raw)?.[1]
      || (/^\s*<\?xml|<gpx/i.test(await blob.slice(0, 400).text()) ? ((await blob.slice(0, 2000).text()).includes('<TrainingCenterDatabase') ? 'tcx' : 'gpx') : (await blob.slice(0, 2).text()) === 'PK' ? 'zip' : 'fit');
    const name = /\.(gpx|fit|tcx|zip)$/i.test(raw) ? raw : 'ruta.' + ext;
    st.opened = new File([blob], name, {type: blob.type});
    showOpenedChoice();
  } catch (e) { toast('No he pogut obrir el fitxer: ' + e.message, 5000); }
}
// un GPX sense hores és una ruta: va a «Per fer». Només es pregunta si pot ser una activitat
async function showOpenedChoice() {
  const f = st.opened; if (!f) return; let feta = true; if (/\.zip$/i.test(f.name) && await ask('llegeixCarp', {f}).catch(() => null)) return desaObert('plan');
  if (/\.(gpx|tcx)$/i.test(f.name)) { const t = await f.slice(0, 2e5).text(); feta = /\.gpx$/i.test(f.name) ? /<trkpt[^>]*>(?:(?!<\/trkpt>)[\s\S])*<time>/.test(t) : !/<Courses>/.test(t); }
  if (!feta) return desaObert('plan');
  $('#openAs .card').innerHTML = `<b>Què és?</b><p>${esc(f.name)}</p><button type="button" class="btn primary block" data-oa="plan">Una ruta per fer</button><button type="button" class="btn block" data-oa="act">Una activitat feta</button><button type="button" class="btn ghost block" data-oa="no">Cancel·la</button>`;
  $('#openAs').hidden = false;
}
function desaObert(q) {
  const f = st.opened; $('#openAs').hidden = true; st.opened = null; if (!f || q === 'no') return;
  if (q !== 'plan') { setTab('rutes'); return importFiles([f]); }
  { st.plan = null; st.pfView = 'plans'; if (tab === 'perfer') renderPlans(); else setTab('perfer'); }
  addPlanFiles([f]);
}
$('#openAs').onclick = e => { const b = e.target.closest('[data-oa]'); if (b) desaObert(b.dataset.oa); };
if (NATIVE && CapApp) {
  CapApp.getLaunchUrl?.().then(r => { const u = String(r && r.url || ''); if (/^(content|file):/.test(u)) openedFile(u); else if (/:\/\/localhost\/text/.test(u)) { let t = ''; try { t = new URL(u.replace('cat.rutesicims.app://', 'https://')).searchParams.get('t') || ''; } catch (e) {} if (t.trim().slice(0, 200) !== ls.get('gmUlt', '')) textRebut(u); } }).catch(() => {});
  CapApp.addListener('appUrlOpen', ev => { const u = String(ev && ev.url || ''); if (/^(content|file):/.test(u)) openedFile(u); });
}
if (NATIVE && CapApp) CapApp.addListener('backButton', () => { if (!tornaEnrere()) CapApp.minimizeApp(); });
if (NATIVE && CapApp) CapApp.addListener('appUrlOpen', ev => {
  const u = String(ev && ev.url || ''); if (!u.startsWith('cat.rutesicims.app://')) return; if (/:\/\/localhost\/text/.test(u)) return textRebut(u);
  try { CapBrowser && CapBrowser.close().catch(() => {}); } catch (e) {}
  const q = new URL(u.replace('cat.rutesicims.app://', 'https://')).searchParams;
  if (q.get('error')) return toast('Has cancel·lat la connexió amb Strava', 4000);
  const code = q.get('code'); if (code) { setTab('ajustos'); exchangeCode(code); }
});
async function exchangeCode(code) {
  st.aj = null;
  const c = await SV.cfg();
  try {
    const r = await fetch('https://www.strava.com/oauth/token', {method: 'POST', body: new URLSearchParams({client_id: c.client_id, client_secret: c.client_secret, code: code.trim(), grant_type: 'authorization_code'})});
    if (!r.ok) throw new Error('el codi no és vàlid o ja s\'ha fet servir (' + r.status + ')');
    const j = await r.json(), a = j.athlete || {};
    Object.assign(c, {access_token: j.access_token, refresh_token: j.refresh_token, expires_at: j.expires_at, athlete: `${a.firstname || ''} ${a.lastname || ''}`.trim() || 'Connectat'});
    await SV.save(c); st.pendingCode = null; toast('Strava connectat. Baixant activitats…'); syncStrava(true);
  } catch (e) { toast('No s\'ha pogut connectar: ' + e.message, 7000); }
  invalidate('ajustos');
}
const stravaDoc = (a, pts) => { const kind = a.sport_type || a.type || ''; return {id: 's' + a.id, name: a.name || 'Activitat', time: a.start_date, date: (a.start_date_local || a.start_date).slice(0, 10), mode: RIC.modeOf(kind, a.distance, 0, a.total_elevation_gain), src: 'strava', lowres: true,
  dist: Math.round(a.distance || 0), gain: Math.round(a.total_elevation_gain || 0), maxEle: a.elev_high != null ? Math.round(a.elev_high) : null, ele: false, n: pts.length, poly: RIC.encode(pts), strava: a.id, kind, ...(a.moving_time ? {mt: a.moving_time, et: a.elapsed_time || 0} : {})}; };
const KINDCA = {Workout: 'Entrenament', WeightTraining: 'Pesos', Yoga: 'Ioga', Swim: 'Natació', Run: 'Córrer', Walk: 'Caminar', Hike: 'Excursió', Ride: 'Bici', MountainBikeRide: 'BTT', GravelRide: 'Gravel', RockClimbing: 'Escalada', Crossfit: 'Crossfit', Elliptical: 'El·líptica', StairStepper: 'Escales', Rowing: 'Rem', Pilates: 'Pilates', HighIntensityIntervalTraining: 'HIIT', BackcountrySki: 'Esquí de muntanya', AlpineSki: 'Esquí alpí', NordicSki: 'Esquí de fons', Snowshoe: 'Raquetes', IceSkate: 'Patinatge', Soccer: 'Futbol', Tennis: 'Tennis', Padel: 'Pàdel', Squash: 'Esquaix', Badminton: 'Bàdminton', Golf: 'Golf', Surfing: 'Surf', Kayaking: 'Caiac', StandUpPaddling: 'Pàdel surf', Sail: 'Vela', Skateboard: 'Skate', VirtualRide: 'Bici virtual', VirtualRun: 'Córrer virtual', EBikeRide: 'Bici elèctrica', TrailRun: 'Trail'};
/* ---------- la mateixa sortida, gravada dues vegades ----------
   No pots fer dues sortides alhora: si dues se sobreposen en el temps, són la mateixa (mòbil i rellotge, Garmin i Strava…). Se'n fa una de sola:
   es queda el traç més complet, amb el nom i l'enllaç de Strava. L'altra no es perd: es guarda a dins i «Separa» la torna. */
const durD = d => (d.et || d.mt || (d.dist || 0) / ({peu: 1.1, bici: 4.5, esqui: 1.2}[d.mode] || 1.5)) * 1000;
function mateixa(q) {   // q: {id, t0 (ms), dur (ms), dist (m), app}
  let b = null; if (!q.t0) return null; const no = ls.get('noUnir', []);
  for (const d of st.meta.values()) {
    if (d.id === q.id || no.includes([d.id, q.id].sort().join('|'))) continue; const t = Date.parse(d.time); if (!(Math.abs(t - q.t0) < 864e5)) continue;
    const l = durD(d), ov = Math.min(t + l, q.t0 + q.dur) - Math.max(t, q.t0), cu = Math.min(l, q.dur), ll = Math.max(l, q.dur), igual = Math.abs(t - q.t0) < 18e4 && Math.abs((d.dist || 0) - q.dist) < Math.max(500, q.dist * .1);
    const curtApp = l < q.dur ? d.app : q.app; if (!igual && !(ov > .7 * cu && (cu > .5 * ll || curtApp))) continue; if (!b || ov > b.ov) b = {d, ov, igual};
  }
  return b;
}
const deMeta = m => ({id: m.id, t0: Date.parse(m.time), dur: durD(m), dist: m.dist || 0, app: m.app});
// uneix una activitat acabada d'entrar amb la que ja hi era. Torna l'identificador que queda
async function uneix(nou, vell) { const r = await ask('uneix', {nou, vell}); if (!r) return nou; let c = false; for (const l of st.ulists) for (const i of l.items) if (i.t === 'tr' && i.id === r.fora) { i.id = r.id; c = true; } if (c) saveKV(); if (st.sel === r.fora) selectTrack(r.id); return r.id; }
async function uneixNoves(ids) { const O = []; for (const id of ids || []) { const m = st.meta.get(id), b = m && mateixa(deMeta(m)); O.push(b ? await uneix(id, b.d.id) : id); } return O; }
// la mateixa sortida, entrada des d'un altre fitxer (Garmin, GPX, gravada a l'app): mateixa hora d'inici (±3 min) i distància semblant
function sameAct() {
  const byTime = new Map();
  for (const d of st.meta.values()) { const m = Math.round(Date.parse(d.time) / 60000); if (!isNaN(m)) byTime.set(m, d); }
  return a => { const m = Math.round(Date.parse(a.start_date) / 60000);
    for (let k = -3; k <= 3; k++) { const x = byTime.get(m + k); if (x && Math.abs((x.dist || 0) - (a.distance || 0)) < Math.max(500, (a.distance || 0) * .1)) return true; }
    return false; };
}
/* Revisió completa: llegeix totes les activitats de Strava (200 per petició) i explica on és cadascuna.
   Les que haurien de ser a l'app i no hi són, les afegeix. */
async function stravaAudit(recoverDeleted) {
  const c = await SV.cfg();
  if (!c.refresh_token || st.sync.state === 'syncing') return;
  st.sync = {state: 'syncing', msg: 'Revisant totes les activitats de Strava…'}; invalidate('ajustos');
  const all = [];
  try {
    for (let page = 1; page < 60; page++) {
      const acts = await SV.api(c, `/athlete/activities?per_page=200&page=${page}`);
      if (!acts.length) break; all.push(...acts);
      st.sync.msg = `Revisant… ${fmtN(all.length)} activitats llegides`; invalidate('ajustos');
    }
  } catch (e) { st.sync = {state: e instanceof RateLimit ? 'idle' : 'error', msg: e instanceof RateLimit ? `S'ha arribat al límit de Strava. Torna-ho a provar a les ${svHora(e.until)}.` : e.message}; invalidate('ajustos'); return; }
  const same = sameAct();
  const A = {at: Date.now(), tot: all.length, app: 0, other: 0, nogps: {}, nogpsN: 0, virt: 0, del: [], added: 0};
  const docs = [];
  if (recoverDeleted) { for (const a of all) st.deleted.delete('s' + a.id); saveKV(); }
  for (const a of all) {
    const id = 's' + a.id, kind = a.sport_type || a.type || '', poly = a.map?.summary_polyline;
    if (st.meta.has(id)) { A.app++; continue; }
    if (same(a)) { A.other++; continue; }
    if (st.deleted.has(id)) { A.del.push(id); continue; }
    if (/^Virtual/.test(kind)) { A.virt++; continue; }
    const pts = poly ? RIC.decode2(poly) : [];
    if (pts.length < 2) { const k = KINDCA[kind] || kind || 'Altres'; A.nogps[k] = (A.nogps[k] || 0) + 1; A.nogpsN++; continue; }
    docs.push(stravaDoc(a, pts));
  }
  if (docs.length) { await ask('put', {docs}); A.added = docs.length; }
  A.del = A.del.length; st.audit = A; await DB.set('stravaAudit', A);
  st.sync = {state: 'idle', msg: docs.length ? `${fmtN(docs.length)} activitats que faltaven, afegides. Ara es baixarà el traç detallat.` : 'Revisió feta.'}; invalidate('ajustos');
  if (docs.length) { st.sync.state = 'idle'; setTimeout(() => syncStrava(true), 500); }
}
const svMsg = () => /failed to fetch|networkerror|load failed/i.test(st.sync.msg || '') ? 'No s\'ha pogut connectar amb Strava. Es tornarà a provar quan hi hagi connexió.' : st.sync.msg;
const auditHtml = A => {
  if (!A) return '';
  const ng = Object.entries(A.nogps).sort((a, b) => b[1] - a[1]).map(([k, n]) => `${esc(k)} ${n}`).join(' · ');
  return `<div class="audit"><p><b>A Strava tens ${fmtN(A.tot)} activitats</b> <span class="mt">(revisat ${new Date(A.at).toLocaleDateString('ca-ES')})</span></p><ul>
    <li><b>${fmtN(A.app + A.added)}</b> són a l'app des de Strava${A.added ? ` (${fmtN(A.added)} les he afegit ara, faltaven)` : ''}</li>
    ${A.other ? `<li><b>${fmtN(A.other)}</b> ja hi eren d'un altre fitxer (Garmin o l'exportació de Strava), no es dupliquen</li>` : ''}
    ${A.nogpsN ? `<li><b>${fmtN(A.nogpsN)}</b> no tenen GPS, no tenen ruta per dibuixar: ${ng}</li>` : ''}
    ${A.virt ? `<li><b>${fmtN(A.virt)}</b> virtuals (Zwift i similars): no són llocs reals</li>` : ''}
    ${A.del ? `<li><b>${fmtN(A.del)}</b> les havies esborrat de l'app <button class="linkb" id="svRecover" type="button">Recupera-les</button></li>` : ''}
  </ul></div>`;
};
// les activitats que ja hi eren no tenien el temps desat: es llegeix un cop de la llista de Strava (una petició cada 200)
async function posaTemps(c) {
  if (c.temps || ![...st.meta.values()].some(m => !m.mt)) return; const T_ = [];
  for (let page = 1; page < 60; page++) { const A = await SV.api(c, `/athlete/activities?per_page=200&page=${page}`); if (!A.length) break; for (const a of A) if (a.moving_time) T_.push([a.id, Date.parse(a.start_date), a.moving_time, a.elapsed_time || 0, a.distance || 0]); }
  await ask('temps', {L: T_}); c.temps = 1; await SV.save(c);
}
async function syncStrava(force) {
  const c = await SV.cfg();
  if (!c.refresh_token || st.sync.state === 'syncing') return;
  if (!force && c.last_sync && Date.now() / 1000 - c.last_sync < (force === 0 ? 45 : 120)) return;
  st.sync = {state: 'syncing', msg: 'Buscant activitats noves…'}; invalidate('ajustos');
  let nous = 0, det = 0, limited = 0, unides = 0;
  try {
    /* La data d'inici no es pot moure mentre es passen pàgines: fins a la v29 es movia i se saltava 200 activitats a cada pàgina.
       El primer cop després d'actualitzar es torna a llegir la llista sencera; després, amb 14 dies de marge per a les que es pugen tard. */
    const lligades = new Set([...st.meta.values()].flatMap(d => [...(d.unides || []), ...(d.strava ? ['s' + d.strava] : [])])), parella = [], after = c.relist ? Math.max(0, (c.after || 0) - 14 * 86400) : 0;
    for (let page = 1; ; page++) {
      const acts = await SV.api(c, `/athlete/activities?per_page=200&page=${page}&after=${after}`);
      if (!acts.length) { c.relist = 1; break; }
      const docs = []; parella.length = 0;
      for (const a of acts) {
        const ts = Math.floor(Date.parse(a.start_date) / 1000); if (ts > (c.after || 0)) c.after = ts - 1;
        const id = 's' + a.id, poly = a.map?.summary_polyline;
        const kind = a.sport_type || a.type || '';
        if (!poly || st.meta.has(id) || st.deleted.has(id) || /^Virtual/.test(kind) || lligades.has(id)) continue;
        const pts = RIC.decode2(poly); if (pts.length < 2) continue;
        const b = mateixa({id, t0: Date.parse(a.start_date), dur: (a.elapsed_time || a.moving_time || 0) * 1000, dist: a.distance || 0}); if (b) { if (b.d.strava) continue; parella.push([id, b.d.id]); }
        docs.push(stravaDoc(a, pts));
      }
      if (docs.length) { await ask('put', {docs}); nous += docs.length; for (const [n, v] of parella) { await uneix(n, v); unides++; } }
      await SV.save(c); if (acts.length < 200) { c.relist = 1; break; }
      st.sync.msg = `${fmtN(nous)} activitats noves…`; invalidate('ajustos');
    }
    await posaTemps(c);
    const todo = [...st.meta.values()].filter(d => d.lowres && d.strava).sort((a, b) => (b.time || '').localeCompare(a.time || ''));
    let batch = [];
    for (const d of todo) {
      st.sync.msg = `Baixant traços detallats… ${fmtN(det)} de ${fmtN(todo.length)}`; invalidate('ajustos');
      let s;
      try { s = await SV.api(c, `/activities/${d.strava}/streams?keys=latlng,altitude,time&key_by_type=true`); }
      catch (e) { if (e instanceof RateLimit) { limited = e.until; break; } continue; }
      const ll = s.latlng?.data || [], al = s.altitude?.data || [], tm = s.time?.data || [];
      if (ll.length < 2) continue;
      const doc = RIC.toDoc(d.id, d.name, d.time, d.mode, ll.map((p, i) => [p[0], p[1], al[i] ?? null, tm[i] ?? null]), 'strava', {strava: d.strava, kind: d.kind, ...(d.mt ? {mt: d.mt, et: d.et} : {}), ...(d.modeSet ? {modeSet: true} : {})});
      doc.date = d.date; batch.push(doc); det++;
      if (batch.length >= 10) { await ask('put', {docs: batch}); batch = []; }
    }
    if (batch.length) await ask('put', {docs: batch});
    c.last_sync = limited ? 0 : Math.floor(Date.now() / 1000); await SV.save(c);   // 0: si es tanca l'app a mitges, continua en obrir-la
    if (limited) svResume(limited);
    if (!limited && !(await DB.get('stravaAudit').catch(() => null))) setTimeout(() => stravaAudit(false), 1500);   // la primera vegada, revisió completa
    const left = [...st.meta.values()].filter(d => d.lowres && d.strava).length;
    st.sync = {state: 'idle', msg: [nous ? `${fmtN(nous)} activitats noves` : 'Cap activitat nova', det && `${fmtN(det)} traços detallats`, left && `${fmtN(left)} per detallar${limited ? ` (límit de Strava; continua sol a les ${svHora(limited)} si l'app és oberta)` : ''}`].filter(Boolean).join(' · ')};
  } catch (e) {
    if (e instanceof RateLimit) svResume(e.until);
    st.sync = {state: e instanceof RateLimit ? 'idle' : 'error', msg: e instanceof RateLimit ? `S'ha arribat al límit de Strava. Continua sol a les ${svHora(e.until)} si l'app és oberta.` : e.message};
  }
  invalidate('ajustos'); if (nous || force) { const m = st.sync.state === 'error' || !nous ? st.sync.msg : nous === 1 ? (unides ? 'Strava: unida amb la que ja tenies' : 'Strava: 1 activitat nova') : `Strava: ${fmtN(nous)} activitats noves${unides ? `, ${fmtN(unides)} unides amb les que ja tenies` : ''}`; if (m && curPanel() === 'rutes') toast(m, 3500); }
}

/* ---------- ajustos ---------- */
const IOS = /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
const STANDALONE = navigator.standalone || matchMedia('(display-mode: standalone)').matches || !!window.Capacitor?.isNativePlatform?.();
function obreMapes() { st.aj = 'mapes'; st.dirty.ajustos = true; setTab('ajustos'); setSheet(!ample() ? 'ple' : 'mig'); let n = 0; const t = setInterval(() => { const el = $('#mapesB'); if (el) { clearInterval(t); body.scrollTop = 0; } else if (++n > 30) clearInterval(t); }, 100); }
async function pkRefa() { PK.carrega = PK.obre(); await PK.carrega; await ask2('pkobre', {}); for (const l of [...baseLayers, ovLayers.camins]) if (l._gl && l._map && l._refes) l._refes(); for (const k of ['slope', 'aspect', 'risk']) if (map.hasLayer(ovLayers[k])) ovLayers[k].redraw(); applyOV(); }
/* Baixar un paquet amb un botó. Es demana a trossos de 3 MB amb el sistema (el navegador intern no pot llegir fitxers d'altres webs),
   s'escriu en ordre i, si es talla o es tanca l'app, continua per on anava. */
const PUB = 'https://daniroes.github.io/rutes-i-cims/';
// actualitzar des de l'app: mira si hi ha una versió nova, la baixa i obre l'instal·lador del sistema
const ACT = {k: null, mira: false, bo: u => /^https:\/\/github\.com\/daniroes\/rutes-i-cims\/releases\//.test(u || ''), nova: () => { const j = ls.get('verN', null); return j && +j.v > VERSIO && ACT.bo(j.apk) ? j : null; }};
const actTxt = () => { const n = ACT.nova(); return ACT.k != null ? [`Baixant la v${n ? n.v : ''}`, ACT.k + ' %'] : ACT.mira ? ['Actualitzacions', 'Mirant…'] : n ? [`Actualitza a la v${n.v}`, 'Es baixa i s\'instal·la des d\'aquí'] : ['Actualitzacions', Date.now() - ls.get('verT', 0) < 36e5 ? 'Tens l\'última versió' : 'Toca per mirar-ho']; };
const actPinta = () => { const e = $('#actB'); if (!e) return; const [a, b] = actTxt(); e.querySelector('b').textContent = a; e.querySelector('small').textContent = b; e.classList.toggle('nova', !!ACT.nova()); }, actPunt = () => document.body.classList.toggle('hiha', NATIVE && !!ACT.nova());
async function miraVersio(ara) {
  if (!NATIVE) return; const VA = ls.get('verAra', 0); if (VA !== VERSIO) { ls.set('verAra', VERSIO); if (VA && VA < VERSIO) toast(`Ja tens la v${VERSIO}`, 4000); }
  if (!navigator.onLine) { actPunt(); if (ara === true) toast('Ara no tens connexió', 3000); return; }
  actPunt(); const obre = ara === 'obre'; if (obre) ara = false; if (!ara && Date.now() - ls.get('verT', 0) < (obre ? 3e5 : 36e5) && !(ACT.nova() && Date.now() - ls.get('actuT', 0) < 6e5)) return;
  ACT.mira = !!ara; actPinta(); let be = false;
  for (const u of [PUB, 'https://raw.githubusercontent.com/daniroes/rutes-i-cims/gh-pages/']) { try { const r = await fetch(u + 'versio.json', {cache: 'no-store', signal: AbortSignal.timeout(9000)}); if (r.ok) { const j = await r.json(); be = true; ls.set('verT', Date.now()); ls.set('verN', {v: +j.v, apk: j.apk}); break; } } catch (e) {} }
  ACT.mira = false; actPinta(); actPunt(); if (ara && !be) return toast('No s\'ha pogut mirar. Torna-ho a provar.', 3500);
  const n = ACT.nova(); if (n && !ara && !obre && !st.follow) toastB(`Hi ha la v${n.v}`, 'Actualitza', actualitza, 15000);
}
async function actualitza() {
  const n = ACT.nova(), R = RASTRE(); if (!n || ACT.k != null) return; if (!R || !R.actualitza) return obreNav(n.apk);
  if (st.follow) return toast('Primer acaba la gravació', 3500); if (!navigator.onLine) return toast('Ara no tens connexió', 3000);
  if (!ACT.esc) { ACT.esc = true; R.addListener('baixaApp', o => { ACT.k = o.k; actPinta(); if (!$('#actB')) toast(`Baixant la v${n.v}: ${o.k} %`, 4000); }); }
  ls.set('actuT', Date.now()); ACT.k = 0; actPinta();
  try { await R.actualitza({url: n.apk, v: String(n.v)}); }
  catch (e) { const m = String(e && e.message || e); toast({permis: 'Cal permetre que l\'app instal·li versions noves', gravant: 'Primer acaba la gravació', encara: 'S\'està publicant. Prova-ho d\'aquí a uns minuts.'}[m] || 'No s\'ha pogut baixar. Torna-ho a provar.', 5000); }
  ACT.k = null; actPinta();
}
const PKB = {cat: null, on: null, S: 3 << 20, N: 3};
const pkCat = async () => PKB.cat || (PKB.cat = await fetch('data/paquets.json').then(r => r.json()).catch(() => ({base: '', L: []})));
setTimeout(pkCat, 0);
const pkNatiu = () => !!window.Capacitor?.isNativePlatform?.();
const pkFet = z => (PKB.on && PKB.on.id === z.id ? PKB.on.fet : PK.mig[PK.nomPart(z.id, z.bytes)] || 0);
const pkBarra = z => { const f = pkFet(z), k = Math.min(99, Math.floor(100 * f / z.bytes)); return `<div class="tr"><i style="width:${k}%"></i></div><div class="mt">${k} % · ${fmtMB(f)} de ${fmtMB(z.bytes)}${PKB.on?.id === z.id ? PKB.on.txt ? ' · ' + esc(PKB.on.txt) : '' : ' · aturat'}</div>`; };
const pkPinta = z => { for (const el of $$(`[data-pkb="${z.id}"]`)) el.innerHTML = pkBarra(z); };
const pkVista = async () => { if (!$('#layers').hidden) renderLayers(); if (tab === 'ajustos') await renderAjustos(); else st.dirty.ajustos = true; };
async function pkClic(e) {
  if (e.target.closest('[data-pkadd]')) { $('#pkFile').click(); return true; }
  if (e.target.closest('[data-pkstop]')) { if (PKB.on) { PKB.on.stop = true; PKB.on.txt = 'aturant'; } return true; }
  const pb = e.target.closest('button[data-pkbaixa]');
  if (pb) { const z = PKB.cat.L.find(q => q.id === pb.dataset.pkbaixa); if (!navigator.onLine) toast('Ara no tens connexió', 3000); else if (navigator.connection?.type === 'cellular' && st.pkSure !== z.id) { st.pkSure = z.id; await pkVista(); } else { st.pkSure = null; pkBaixa(z); } return true; }
  const mo = e.target.closest('[data-mob]'); if (mo) { const p = PK.L.find(q => q.id === mo.dataset.mob); if (p) { if (!navigator.onLine) toast('Ara no tens connexió', 3000); else moBaixa(p); } return true; }
  const pv = e.target.closest('[data-pkveu]');
  if (pv) { const p = PK.L.find(q => q.id === pv.dataset.pkveu); if (p) { $('#layers').hidden = true; setBase('camins'); applyOV(); setSheet('peek'); map.setView([(p.bb[1] + p.bb[3]) / 2, (p.bb[0] + p.bb[2]) / 2], 11); } return true; }
  const pd = e.target.closest('[data-pkdel]');
  if (pd) { const k = pd.dataset.pkdel; if (st.offSure !== 'pk:' + k) { st.offSure = 'pk:' + k; await renderAjustos(); return true; } st.offSure = null; await PK.esborra(k); await pkRefa(); toast('Paquet esborrat', 2500); await renderAjustos(); return true; }
  return false;
}
async function pkBaixa(z) {
  if (PKB.on) return toast('Ja se n\'està baixant un. Espera que acabi o atura\'l.', 3500);
  const web = !pkNatiu() || !!z.sol, S = web ? 6 << 20 : PKB.S, B = PKB.on = {id: z.id, fet: 0, txt: 'començant', stop: false}, H = web ? null : window.Capacitor.Plugins.CapacitorHttp, url0 = PKB.cat.base + encodeURIComponent(z.fitxer || ''); let url = url0, fi = null;
  const tros = async o => {
    const b = Math.min(o + S, z.bytes) - 1;
    for (let k = 0; ; k++) {
      if (B.stop) throw new Error('aturat');
      try {
        if (web) { const r = await fetch(`${Array.isArray(z.web) ? z.web[Math.floor(o / S / z.tall)] : `mapes/${z.id}/`}${String(o / S).padStart(3, '0')}.bin`, {cache: 'no-store'}); if (r.status === 404) { const e = new Error('el fitxer no és a Internet'); e.fatal = true; throw e; } if (!r.ok) throw new Error('el servidor respon ' + r.status); const d = await r.arrayBuffer(); if (d.byteLength !== b - o + 1) throw new Error('un tros ha arribat incomplet'); B.txt = ''; return d; }
        const r = await H.get({url, headers: {Range: `bytes=${o}-${b}`, 'Accept-Encoding': 'identity'}, responseType: 'arraybuffer', connectTimeout: 20000, readTimeout: 60000});
        if (r.status === 404) { const e = new Error('el fitxer no és a Internet'); e.fatal = true; throw e; }
        if (r.status !== 206) throw new Error('el servidor respon ' + r.status);
        const cr = Object.entries(r.headers || {}).find(([n]) => n.toLowerCase() === 'content-range')?.[1] || '', tot = +(/\/(\d+)/.exec(cr) || [])[1];
        if (tot && tot !== z.bytes) { const e = new Error('n\'hi ha una versió nova: actualitza l\'app'); e.fatal = true; throw e; }
        const d = await (await fetch('data:application/octet-stream;base64,' + r.data)).arrayBuffer(); if (d.byteLength !== b - o + 1) throw new Error('un tros ha arribat incomplet');
        if (r.url && /^https:/.test(r.url)) url = r.url; B.txt = ''; return d;   // l'adreça final ja val per als trossos següents
      } catch (e) {
        if (e.fatal || B.stop || k >= 40) throw e; url = url0; B.txt = navigator.onLine ? 'reintentant' : 'esperant connexió'; pkPinta(z); await new Promise(r => setTimeout(r, Math.min(15000, 1000 * 2 ** Math.min(k, 4))));
      }
    }
  };
  if (!z.callat) try { KA() && await KA().keepAwake(); } catch (e) {} try { navigator.storage?.persist?.(); } catch (e) {}
  try {
    B.fet = await ask2('pkcomenca', {pid: z.id, bytes: z.bytes}); B.txt = ''; await pkVista();
    const Q = []; let o = B.fet;
    while (B.fet < z.bytes) {
      while (o < z.bytes && Q.length < PKB.N) { const p = tros(o); p.catch(() => {}); Q.push([o, p]); o += S; }
      const [a, p] = Q.shift(), d = await p; B.fet = await ask2('pkescriu', {off: a, b: d}); pkPinta(z);
    }
    if (z.sol) { ls.set('moAt', 0); const c = await moMira(true); if (c && moVer(z) !== z.v) throw new Error(`n'ha sortit un de més nou`); }   // si mentrestant n'han publicat un altre, les peces no casarien
    fi = await ask2('pkacaba'); if (z.sol && !z.rel) await ask2('pkaprima', {pid: z.id.slice(0, -2)}).catch(() => {});
  } catch (e) { if (!B.stop && !z.callat) toast('S\'ha aturat: ' + e.message + '. El que ja has baixat es conserva.', 7000); B.stop = true; await ask2('pkatura').catch(() => {}); }
  PKB.on = null; if (!st.follow) try { KA() && KA().allowSleep(); } catch (e) {}
  await pkRefa(); invalidate('ajustos'); await pkVista(); if (fi && z.sol) toast(z.rel ? `Relleu «${fi.nom}» al dia` : `Mapa «${fi.nom}» al dia`, 4000); else if (fi) toast(`«${fi.nom}» ja és al mòbil. Es veu també sense cobertura.`, 6000);
}
// una fila per zona, amb el que ja tens marcat. Curt = al panell de capes
function pkFiles(curt) {
  const cat = PKB.cat?.L || [], base = PKB.cat?.base, altres = PK.L.filter(p => !cat.some(z => z.id === p.id));
  const te = (p, nou) => `<div class="rt mpb">${nou || ''}<button class="btn ghost" type="button" data-pkveu="${esc(p.id)}">Mostra</button>${curt ? '' : `<button class="btn${st.offSure === 'pk:' + p.id ? ' danger' : ' ghost'}" type="button" data-pkdel="${esc(p.id)}">${st.offSure === 'pk:' + p.id ? 'Segur?' : 'Esborra'}</button>`}</div>`;
  const tinc = p => `<div class="nm">${esc(p.nom)}</div><div class="mt"><b class="ja">✓ Ja el tens</b> · ${fmtMB(p.bytes)}${curt ? '' : ' · mapa del ' + moDia(p.data)}</div>`;
  const f = cat.map(z => {
    const p = PK.L.find(q => q.id === z.id), on = PKB.on?.id === z.id, mig = !on && pkFet(z) > 0;
    const b = t => !base ? `<button class="btn ghost" type="button" data-pkadd>Afegeix</button>` : pkNatiu() || z.web ? `<button class="btn primary" type="button" data-pkbaixa="${esc(z.id)}">${st.pkSure === z.id ? 'Amb dades mòbils?' : t}</button>` : `<a class="btn primary" href="${esc(base + encodeURIComponent(z.fitxer))}" target="_blank" rel="noopener">${t}</a>`;
    if (on || (mig && base)) return `<li><div><div class="nm">${esc(z.nom)}</div><div data-pkb="${esc(z.id)}">${pkBarra(z)}</div></div><div class="rt mpb">${on ? `<button class="btn ghost" type="button" data-pkstop>Atura</button>` : b('Continua')}</div></li>`;
    const mp = p ? moPen(p) : [], mo = mp.find(q => q.id === PKB.on?.id) || mp[0], mb = mo && PKB.on?.id === mo.id, mm = mo && !mb && pkFet(mo) > 0;
    if (p) return `<li><div>${tinc(p)}${mb || mm ? `<div data-pkb="${esc(mo.id)}">${pkBarra(mo)}</div>` : ''}</div>${te(p, mb ? '<button class="btn ghost" type="button" data-pkstop>Atura</button>' : mo ? `<button class="btn primary" type="button" data-mob="${esc(p.id)}">${mm ? 'Continua' : `Actualitza (${fmtMB(mp.reduce((a, q) => a + q.bytes, 0))})`}</button>` : base && p.orig !== z.bytes ? b('Actualitza') : '')}</li>`;
    return `<li><div><div class="nm">${esc(z.nom)}</div><div class="mt">${curt ? '' : esc(z.que) + ' · '}${fmtMB(z.bytes)}</div></div><div class="rt mpb">${b('Baixa')}</div></li>`;
  }).concat(altres.map(p => { const mp = moPen(p), mo = mp.find(q => q.id === PKB.on?.id) || mp[0], mb = mo && PKB.on?.id === mo.id, mm = mo && !mb && pkFet(mo) > 0; return `<li><div>${tinc(p)}${mb || mm ? `<div data-pkb="${esc(mo.id)}">${pkBarra(mo)}</div>` : ''}</div>${te(p, mb ? '<button class="btn ghost" type="button" data-pkstop>Atura</button>' : mo ? `<button class="btn primary" type="button" data-mob="${esc(p.id)}">${mm ? 'Continua' : `Actualitza (${fmtMB(mp.reduce((a, q) => a + q.bytes, 0))})`}</button>` : '')}</li>`; })).join('');
  const falta = cat.some(z => !PK.L.some(p => p.id === z.id)), nota = !falta ? '' : !base ? 'La baixada directa encara no està activada: de moment, tria el fitxer de la zona.' : pkNatiu() || cat.some(z => z.web) ? 'Millor amb wifi. No tanquis l\'app mentre baixa; si es talla, continua per on anava.' : 'Es baixa amb el navegador. Quan acabi, afegeix el fitxer des d\'Ajustos › Mapes sense connexió.';
  return `<ul class="list mpl">${f}</ul><p class="hint">Font: camins, dificultat, cims i refugis d'<a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap</a>; relleu i corbes de nivell de <a href="https://mapterhorn.com/attribution" target="_blank" rel="noopener">Mapterhorn</a>.</p>${nota ? `<p class="hint">${nota}</p>` : ''}`;
}
$('#pkFile').onchange = async e => {
  const F = [...e.target.files]; e.target.value = ''; let ok = null;
  try { await navigator.storage?.persist?.(); } catch (x) {}
  for (const f of F) { try { toast('Obrint el paquet…', 0); ok = await ask2('pkimporta', {f}); } catch (x) { toast('No s\'ha pogut afegir: ' + x.message, 7000); return; } }
  if (ok) { await pkRefa(); invalidate('ajustos'); await pkVista(); toast(`«${ok.nom}» ja és a l'app. Pots esborrar el fitxer de les baixades.`, 6000); }
};
// pàgines d'Ajustos: st.aj diu quina és oberta (res = el menú)
let ajSeq = 0;
function obreAj(p) { st.aj = p; body.scrollTop = 0; renderAjustos(); }
const zones = () => PK.L.length, regsOff = () => Object.entries(OFF.idx);
const mbZones = () => PK.L.reduce((a, p) => a + p.bytes, 0), mbRutes = () => regsOff().reduce((a, [, r]) => a + (r.bytes || 0), 0);
function mapesHtml() {
  const regs = regsOff(), name = id => OFF.idx[id]?.name || planById(id.split('@')[0])?.name || 'Ruta esborrada';
  moMira().then(c => { if (c && mapesHtml.v !== c.v) { mapesHtml.v = c.v; if (st.aj === 'mapes' && PK.L.some(p => moPen(p).length)) renderAjustos(); } }); FP.estat();
  return `${solHtmlA()}<div class="sec" id="mapesB"><h3>Zones senceres</h3>
    <p>Tot un massís sense cobertura: camins, relleu, cims i refugis. Als mapes «OpenStreetMap» i «Suau».</p>
    ${pkFiles()}
    <button class="btn block" type="button" data-pkadd>Afegeix un fitxer .ricmapa</button></div>
    ${szHtml()}${nvTemps() ? cdHtml() : ''}<div class="sec"><h3>Mapes de rutes i trossos</h3>
    ${regs.length ? `<p>${regs.length} ${regs.length === 1 ? 'mapa desat' : 'mapes desats'} · ${fmtMB(mbRutes())}</p><ul class="list mpl">${regs.map(([id, r]) => `<li><div><div class="nm">${esc(name(id))}</div><div class="mt">${esc((DL[regSrc(r)]?.nom || '').split(' (')[0])} · ${fmtMB(r.bytes || 0)}${r.done ? '' : ' · a mitges'}</div></div><div class="rt mpb"><button class="btn ghost" type="button" data-offveu2="${esc(id)}">Mostra</button><button class="btn${st.offSure === id ? ' danger' : ' ghost'}" type="button" data-offdel2="${esc(id)}">${st.offSure === id ? 'Segur?' : 'Esborra'}</button></div></li>`).join('')}</ul>` : '<p>Encara cap. Es baixen des d\'una ruta de «Per fer» o des de Capes.</p>'}</div>`;
}
const avisDades = per => IOS && !STANDALONE ? '<p class="err">A l\'iPhone, instal·la l\'app a la pantalla d\'inici (Compartir › Afegeix a la pantalla d\'inici). Des de Safari sense instal·lar, l\'iPhone pot esborrar les dades i els mapes si no l\'obres en uns dies.</p>' : per === false ? '<p>El mòbil encara no ha garantit que conservi les dades. Instal·lar l\'app ho soluciona.</p>' : '';
function espaiHtml(est, per) {
  const z = mbZones(), o = mbRutes(), t = est?.usage || 0, resta = Math.max(0, t - z - o), T = Math.max(1, z + o + resta), L = [['Zones senceres', z, 'var(--yel)'], ['Mapes de rutes', o, 'var(--cyan)'], ['Activitats, cims i mapes vistos', resta, 'var(--mint)']];
  return `<div class="sec"><div class="gran"><b>${fmtMB(z + o + resta)}</b><span>ocupats al mòbil</span></div><div class="barra">${L.filter(x => x[1]).map(([, b, c]) => `<i style="width:${Math.max(1.5, 100 * b / T).toFixed(1)}%;background:${c}"></i>`).join('')}</div>
      <ul class="lleg">${L.filter(x => x[1]).map(([n, b, c]) => `<li><i style="background:${c}"></i><span>${n}</span><b>${fmtMB(b)}</b></li>`).join('')}</ul>${avisDades(per)}</div>
    <div class="sec"><h3>Mapes que has anat mirant</h3><p>Fan que el mapa obri a l'instant. Tenen un límit i s'esborren sols. Buidar-los no toca les teves dades.</p>
      <button class="btn block" type="button" data-clrcache>Buida'ls ara</button></div>
    <div class="sec"><h3>Començar de zero</h3><p>Treu d'aquest mòbil les activitats, els cims marcats, els punts propis i la connexió amb Strava. No es pot desfer: fes abans una còpia de seguretat. Les llistes, les rutes per fer i els mapes es queden.</p>
      <button class="btn block perill" id="wipe" type="button">Esborra activitats i cims</button></div>`;
}
async function renderAjustos() {
  const seq = ++ajSeq;
  if (st.audit === undefined) st.audit = (await DB.get('stravaAudit').catch(() => null)) || null;
  const c = await SV.cfg(), busy = st.sync.state === 'syncing';
  let low = 0, nS = 0; for (const d of st.meta.values()) if (d.src === 'strava') { nS++; if (d.lowres) low++; }
  let sv;
  if (!c.client_id && !st.editKeys) sv = `<h3>Strava</h3><p>Connecta-ho una vegada i les activitats noves entraran soles cada cop que obris l'app.</p>
      <p>Demana una <b>invitació</b> a qui t'ha passat l'app (la té a Ajustos › Strava › «Convida amics»), copia el missatge i toca aquí:</p>
      <button class="btn strava block" id="svInv" type="button">Tinc una invitació</button>
      ${st.pasteInv ? `<form id="invForm" style="margin-top:10px"><textarea id="invTxt" rows="3" placeholder="Enganxa aquí el missatge de la invitació" style="width:100%;background:var(--bg);color:var(--ink);border:1px solid var(--line);border-radius:10px;padding:10px;font-size:15px"></textarea><button class="btn primary block" type="submit" style="margin-top:6px">Fes servir la invitació</button></form>` : ''}
      <p style="margin-top:12px"><button class="linkb" id="svKeys" type="button">No tinc invitació: crea la teva connexió (avançat)</button></p>`;
  else if (!c.client_id || st.editKeys) sv = `<h3>Strava</h3><p>Connecta-ho una vegada i les activitats noves entraran soles cada cop que obris l'app.</p>
      <ol><li>Obre <a href="https://www.strava.com/settings/api" target="_blank" rel="noopener">strava.com/settings/api</a> i crea una aplicació. Lloc web i <b>Authorization Callback Domain</b>: <code>${esc(location.hostname || 'localhost')}</code></li><li>Copia aquí el Client ID i el Client Secret.</li></ol>
      <form id="svForm"><div class="field"><label for="cid">Client ID</label><input id="cid" inputmode="numeric" autocomplete="off" value="${esc(c.client_id || '')}" required></div>
      <div class="field"><label for="csec">Client Secret</label><input id="csec" autocomplete="off" value="${esc(c.client_secret || '')}" required></div><button class="btn primary block" type="submit">Desa</button></form>`;
  else if (!c.refresh_token) sv = `<h3>Strava</h3><p>${c.from ? `Invitació de ${esc(c.from)}. ` : ''}Toca el botó i accepta a Strava${NATIVE ? ' (s\'obre l\'app de Strava si la tens)' : ''}. Tornaràs aquí connectat.</p>
      <button class="btn strava block" id="svGo" type="button">Connecta amb Strava</button>
      <details style="margin-top:12px"><summary>Problemes?</summary>
      <p>Si Strava diu «Limit of connected athletes exceeded», la connexió de qui t'ha convidat encara està en 1 persona: ell o ella ho pot pujar a 10 a strava.com/settings/api, sense esperar cap revisió.</p>
      <p>Si després de donar permís Strava t'ensenya un codi en lloc de tornar aquí, enganxa'l:</p>
      <form id="codeForm" class="btns"><input id="code" placeholder="Codi de Strava" value="${esc(st.pendingCode || '')}" style="flex:1;background:var(--bg);border:1px solid var(--line);border-radius:10px;padding:10px 12px;font-size:16px"><button class="btn" type="submit">Connecta</button></form>
      <p><button class="linkb" id="svKeys" type="button">Canvia les claus</button></p></details>`;
  else sv = `<h3>${esc(c.athlete || 'Connectat')}</h3><p>${fmtN(nS)} activitats de Strava${low ? ` · ${fmtN(low)} esperant el traç detallat` : ''}</p>
      <p>${c.last_sync ? 'Última sincronització: ' + new Date(c.last_sync * 1000).toLocaleString('ca-ES', {dateStyle: 'medium', timeStyle: 'short'}) : 'Encara no s\'ha sincronitzat.'}</p>
      ${st.sync.msg ? `<p class="${st.sync.state === 'error' ? 'err' : ''}">${busy ? 'Sincronitzant… ' : ''}${esc(svMsg())}</p>` : ''}
      <div class="btns"><button class="btn primary" id="svSync" type="button"${busy ? ' disabled' : ''}>Sincronitza ara</button><button class="btn" id="svAudit" type="button"${busy ? ' disabled' : ''}>En falten? Revisa-ho</button><button class="btn" id="svShare" type="button">Convida amics</button><button class="btn ghost" id="svOff" type="button">Desconnecta</button></div>
      ${auditHtml(st.audit)}
      <p class="hint">«Convida amics» envia un missatge perquè els teus amics es connectin amb un sol toc, sense crear res a Strava. Strava limita quantes persones es poden connectar a cada connexió: mira «Athlete Capacity» a <a href="https://www.strava.com/settings/api" target="_blank" rel="noopener">strava.com/settings/api</a>.</p>`;
  if (st.pendingCode && !c.client_id) sv += `<p class="err" style="margin-top:10px">Has tornat de Strava, però aquí no hi ha les claus. Si tens l'app instal·lada a la pantalla d'inici, obre-la i enganxa aquest codi a Ajustos: <code>${esc(st.pendingCode)}</code></p>`;
  await PK.carrega; await pkCat();
  let est = null, per = null; try { est = await navigator.storage?.estimate?.(); per = await navigator.storage?.persisted?.(); } catch {}
  if (seq !== ajSeq) return;   // n'ha començat un de més nou
  const PAG = {
    strava: ['Strava', () => `<div class="sec">${sv}</div>`],
    mapes: ['Mapes sense connexió', mapesHtml],
    espai: ['Espai i dades', () => espaiHtml(est, per)],
    ritme: ['El teu ritme', () => { const t = ritmeTxt(), on = ls.get('ritmeOn', true), f = RKS.filter(k => RITME['_' + k]); return `<div class="sec"><p>Surt de les teves sortides, en moviment. Veus una forquilla: entre els dos temps hi cauen la majoria. Seguint una ruta, s'hi sumen les parades i s'ajusta a com vas.</p>
      ${t ? `<ul class="ritme">${t}</ul>` : '<p><b>Encara no hi ha prou sortides amb el temps.</b> En calen 8 de cada esport.' + (c.refresh_token ? ' Sincronitza Strava i entraran soles.' : '') + '</p>'}${f.length ? `<p class="hint">${f.map(k => `${RNOM[k]}: només ${RITME['_' + k].n} de 8`).join(' · ')}. De moment, amb un ritme mitjà.</p>` : ''}</div>
      <div class="grp"><div class="fila tema"><span class="fi">${UI.rellotge}</span><span class="ft"><b>Fes servir</b><small>Mètode suís: 4 km/h i 400 m/h</small></span><span class="seg"><button type="button" data-ritme="1" class="${on ? 'on' : ''}">El meu</button><button type="button" data-ritme="0" class="${on ? '' : 'on'}">Suís</button></span></div></div>`; }],
    vist: ['Què has vist', obLlista], rellotges: ['Rellotges', rellHtml],
    cotxe: ['Temps en cotxe', ttHtml],
    historial: ['Importa l\'historial', () => `<div class="sec"><p>Demana un zip amb totes les teves sortides i tria'l aquí, sense descomprimir-lo. Les repetides no es dupliquen.</p>
      <button class="btn primary block" type="button" data-pick>Tria el zip o els fitxers</button></div>
      <div class="sec"><h3>On demanar-lo</h3><ul class="fonts"><li><b>Garmin</b> <a href="https://www.garmin.com/account/datamanagement/exportdata" target="_blank" rel="noopener">garmin.com</a> › Exporta les teves dades. T'arriba per correu.</li><li><b>Coros</b> des d'un ordinador, a <a href="https://t.coros.com" target="_blank" rel="noopener">Training Hub</a> › Activity List › Export Data, en FIT. T'arriba per correu.</li><li><b>Suunto</b> a la seva app: Configuració › Configuració del compte › Exporta les dades. T'arriba per correu.</li><li><b>Strava</b> al web: Configuració › El meu compte › Baixa o suprimeix el compte › Sol·licita l'arxiu.</li></ul></div>
      <div class="sec"><p>També llegeix fitxers GPX, FIT i TCX solts.</p></div>`],
    copia: ['Còpia de seguretat', () => `<div class="sec"><p>Les dades només són en aquest mòbil${NATIVE ? '' : ': fes-ne còpia de tant en tant'}. Els mapes no hi van.</p>${NATIVE ? `<p>Cada setmana se'n desa una sola a Documents › Rutes i cims${ls.get('copiaSola') ? `: l'última, <b>${fmtDate(ymd(new Date(ls.get('copiaSola').t)))}</b>` : ''}. Si perds el mòbil, es perd també: envia-te'n una de tant en tant.</p>` : ''}${ls.get('copiaAt') ? `<p>Última que has enviat: <b>${fmtDate(ls.get('copiaAt'))}</b></p>` : ''}
      <button class="btn primary block" id="bk" type="button">Exporta una còpia</button><button class="btn block" type="button" data-pick style="margin-top:8px">Recupera una còpia</button></div>`],
    sobre: ['Sobre l\'app', () => `<div class="sec"><div class="gran"><b>Rutes i cims</b><span>versió ${VERSIO}</span></div></div><div class="sec"><h3>D'on surten les dades</h3><ul class="fonts"><li><b>Cims i colls</b> © col·laboradors d'OpenStreetMap (ODbL)</li><li><b>100 Cims, tresmils i sostres comarcals</b> segons <a href="https://mirador.cat" target="_blank" rel="noopener">mirador.cat</a></li><li><b>Refugis de les travesses</b> segons les webs de cada travessa</li><li><b>Traçats de les travesses</b> relacions d'OpenStreetMap o, si no n'hi ha, calculats amb <a href="https://brouter.de" target="_blank" rel="noopener">BRouter</a>; altituds del model EU-DEM via OpenTopoData</li><li><b>Temps en cotxe</b> <a href="https://routing.openstreetmap.de/about.html" target="_blank" rel="noopener">OSRM · FOSSGIS</a>, amb carreteres d'OpenStreetMap (<a href="https://www.openstreetmap.org/fixthemap" target="_blank" rel="noopener">corregeix el mapa</a>)</li><li><b>Gruix de neu</b> MeteoSwiss ICON-CH1 i KNMI HARMONIE, via Open-Meteo (CC BY 4.0), corregits amb la neu que mesuren les estacions de: <a href="https://www.slf.ch" target="_blank" rel="noopener">WSL Institute for Snow and Avalanche Research SLF</a> (CC BY 4.0), Météo-France (Licence Ouverte 2.0), Meteocat, LWD Tirol, GeoSphere Austria (CC BY 4.0), Meteotrentino, ARPA Lombardia, ARSO i DWD (CC BY 4.0). Es llegeix amb om-file-format (GPL-2.0)</li><li><b>Neu</b> conté dades Copernicus Sentinel-2 (via Element 84 i AWS); boscos © <a href="https://esa-worldcover.org" target="_blank" rel="noopener">ESA WorldCover</a> 2021 (CC BY 4.0)</li><li><b>Obertura i places dels refugis</b> consultades quan obres la fitxa: hut-reservation.org, entrepyr.eu, refuges.info, camptocamp.org i OpenStreetMap</li><li><b>Fotos dels refugis</b> enllaços a refuges.info, camptocamp.org, escursionismo.it, capanneti.ch, Pyrénées Refuges i Refugis Lliures; l\'app no en desa cap</li><li><b>Refugis i cabanes</b> <a href="https://www.refuges.info" target="_blank" rel="noopener">refuges.info</a> (CC BY-SA 2.0)</li><li><b>Ports de bici</b> llista de l'<a href="https://www.altimetrias.net" target="_blank" rel="noopener">APM · Altimetrías</a> (noms i xifres de cada pujada, amb enllaç a la seva fitxa; no fem servir les seves imatges ni els seus traçats)</li><li><b>Pobles</b> <a href="https://www.geonames.org" target="_blank" rel="noopener">GeoNames</a> (CC BY 4.0)</li><li><b>Zones senceres</b> mapa d'OpenStreetMap; relleu de <a href="https://mapterhorn.com/attribution" target="_blank" rel="noopener">Mapterhorn</a></li></ul></div>`]};
  const con = !!c.refresh_token, el = $('#p-ajustos');
  if (st.aj && PAG[st.aj]) { const [nom, f] = PAG[st.aj]; el.innerHTML = `<button class="back" type="button" data-ajhome>‹ Ajustos</button><h2>${nom}</h2>${f()}`; return; }
  const nz = zones(), nr = regsOff().length, z = nz + nr, dia = c.last_sync ? new Date(c.last_sync * 1000) : null, avui = dia && dia.toDateString() === new Date().toDateString();
  const err = st.sync.msg && st.sync.state === 'error';
  el.innerHTML = `${IOS && !STANDALONE ? `<div class="sec">${avisDades()}</div>` : ''}
    <h2>Les teves sortides</h2><div class="grp">${fila('data-aj="strava"', UI.sinc, 'Strava', !con ? 'Connecta\'l i entraran soles' : busy ? 'Sincronitzant…' : `Connectat · ${fmtN(nS)} activitats`)}${err ? `<p class="svm err">${esc(svMsg())}</p>` : ''}${fila('data-aj="rellotges"', UI.rellotge, 'Rellotges', gmC && gmC.clau ? 'Garmin connectat' : 'Garmin, Suunto, Coros i Apple Watch')}${fila('data-aj="historial"', UI.entra, 'Importa l\'historial', 'Un zip amb tot el que has fet')}${fila('data-aj="vist"', UI.ull, 'Què has vist', OB.L.length ? OB.L.length === 1 ? '1 apunt' : `${OB.L.length} apunts` : 'Allaus, camins tallats, fonts…')}</div>
    <h2>En aquest mòbil</h2><div class="grp">${fila('data-aj="mapes"', UI.mapa, 'Mapes sense connexió', z ? [nz && `${nz} ${nz === 1 ? 'zona sencera' : 'zones senceres'}`, nr && `${nr} de rutes`].filter(Boolean).join(' · ') : 'Catalunya, Pirineus i Alps', z ? fmtMB(mbZones() + mbRutes()) : '')}${fila('data-aj="copia"', UI.copia, 'Còpia de seguretat', ls.get('copiaAt') ? `Última: ${fmtDate(ls.get('copiaAt'))}` : 'Exporta o recupera')}${fila('data-aj="espai"', UI.disc, 'Espai i dades', 'Què ocupa i esborrar-ho', est?.usage ? fmtMB(est.usage) : '')}</div>
    <h2>L'app</h2><div class="grp">${NATIVE ? fila('id="actB"', UI.sinc, ...actTxt(), 'v' + VERSIO, ACT.nova() ? 'nova' : '') : ''}${fila('data-aj="cotxe"', UI.cotxe, 'Temps en cotxe', ttK ? 'De TomTom' : 'Sense trànsit')}${fila('data-aj="ritme"', UI.rellotge, 'El teu ritme', RITME.peu ? `Amb ${fmtN(RITME.peu.n)} sortides caminant${RITME.corre ? ` i ${fmtN(RITME.corre.n)} corrent` : ''}` : 'Temps de les rutes a la teva mida')}<div class="fila tema"><span class="fi">${UI.sol}</span><span class="ft"><b>Aspecte</b><small>El clar es llegeix millor al sol</small></span><span class="seg"><button type="button" data-tema="0" class="${ls.get('clar', false) ? '' : 'on'}">Fosc</button><button type="button" data-tema="1" class="${ls.get('clar', false) ? 'on' : ''}">Clar</button></span></div><div class="fila tema"><span class="fi">${UI.web}</span><span class="ft"><b>Idioma</b></span><span class="seg"><button type="button" data-llengua="ca" class="${LLENGUA === 'ca' ? 'on' : ''}">Català</button><button type="button" data-llengua="en" class="${LLENGUA === 'en' ? 'on' : ''}">English</button></span></div>${fila('data-aj="sobre"', UI.info, 'Sobre l\'app', 'D\'on surten les dades', 'v' + VERSIO)}</div>`;
}
$('#p-ajustos').addEventListener('submit', async e => {
  e.preventDefault();
  if (e.target.id === 'ttForm') return ttDesa($('#ttC').value.trim());
  if (e.target.id === 'gmForm') { const k = $('#gmK').value.trim(); if (k.length < 10) return toast('Enganxa la clau sencera', 3000); GM.msg = 'Connectant…'; const c = {clau: k}; try { await gmTok(c); gmC = c; await DB.set('garmin', c); GM.msg = ''; pintaGm(); gmSync(true).then(async () => { gmC = await DB.get('garmin'); pintaGm(); }); } catch (er) { gmC = null; GM.msg = gmTxt(er); pintaGm(); } return; }
  if (e.target.id === 'svForm') {
    const id = $('#cid').value.trim(), sec = $('#csec').value.trim();
    if (!/^\d+$/.test(id) || sec.length < 20) { toast('Revisa el Client ID (només números) i el Client Secret', 5000); return; }
    const c = await SV.cfg(); Object.assign(c, {client_id: id, client_secret: sec}); await SV.save(c); st.editKeys = false;
    if (st.pendingCode) return exchangeCode(st.pendingCode);
    renderAjustos();
  }
  if (e.target.id === 'invForm') { if (!(await useInvite($('#invTxt').value))) toast('Aquest text no conté cap invitació', 4000); else stravaLogin(); return; }
  if (e.target.id === 'codeForm') { const v = $('#code').value.trim(); const m = v.match(/code=([^&\s]+)/); if (v) exchangeCode(m ? m[1] : v); }
});
$('#p-ajustos').addEventListener('click', async e => {
  const lg = e.target.closest('[data-llengua]'); if (lg) { if (lg.dataset.llengua !== LLENGUA) { if (st.follow && st.follow.est !== 'punt') return toast('Primer acaba la sortida', 3000); ls.set('llengua', lg.dataset.llengua); Promise.resolve(DB.set('allaus2', null)).catch(() => {}).then(() => location.reload()); } return; }
  const tm = e.target.closest('[data-tema]'); if (tm) return posaTema(tm.dataset.tema === '1', true);
  const rt = e.target.closest('[data-ritme]'); if (rt) { ls.set('ritmeOn', rt.dataset.ritme === '1'); invalidate('perfer'); return renderAjustos(); }
  if (e.target.closest('#actB')) return ACT.nova() ? actualitza() : miraVersio(true);
  const ajp = e.target.closest('[data-aj]'); if (ajp) return obreAj(ajp.dataset.aj);
  if (e.target.closest('[data-ajhome]')) return obreAj(null);
  if (e.target.closest('[data-clrcache]')) {
    let n = 0; try { if (self.caches) for (const k of await caches.keys()) if (k === 'ric-tiles' || k === VT.NOM) { await caches.delete(k); n++; } } catch (er) {}
    MEM3.clear();
    toast('Memòria de mapes buidada', 2500); invalidate('ajustos'); return;
  }
  if (await pkClic(e)) return;
  const gm = e.target.closest('[data-gm]')?.dataset.gm; if (gm) { if (gm === 'atura') { GM.stop = true; return; } if (gm === 'ara') { gmSync().then(async () => { gmC = await DB.get('garmin'); pintaGm(); }); return; } gmC = null; GM.msg = ''; await DB.set('garmin', {}); return pintaGm(); }
  const id = e.target.closest('button')?.id;
  if (e.target.closest('[data-pick]')) return $('#file').click();
  if (id === 'svGo') stravaLogin();
  if (id === 'svKeys') { st.editKeys = true; renderAjustos(); }
  if (id === 'svInv') pasteInvite();
  if (id === 'svShare') makeInvite();
  if (id === 'svSync') syncStrava(true);
  if (id === 'svAudit') stravaAudit(false);
  if (id === 'svRecover') stravaAudit(true);
  if (id === 'svOff') { const c = await SV.cfg(); for (const k of ['access_token', 'refresh_token', 'expires_at', 'athlete']) delete c[k]; await SV.save(c); renderAjustos(); }
  if (id === 'ttFora') { ttK = null; await DB.set('tomtom', null); st.dirty.perfer = true; return renderAjustos(); }
  if (id === 'bk') makeBackup();
  const od = e.target.closest('[data-offdel2]'); if (od) { const id = od.dataset.offdel2; if (st.offSure !== id) { st.offSure = id; return renderAjustos(); } st.offSure = null; await deleteOffline(id); toast('Mapa esborrat', 2500); return renderAjustos(); }
  const ov = e.target.closest('[data-offveu2]'); if (ov) { const r = OFF.idx[ov.dataset.offveu2]; if (!r || !r.keys.length) return; const z = Math.max(...r.keys.map(k => +k.split('/')[0])), T = r.keys.map(k => k.split('/').map(Number)).filter(k => k[0] === z), N = 2 ** z, la = y => Math.atan(Math.sinh(Math.PI * (1 - 2 * y / N))) * 180 / Math.PI, X = T.map(k => k[1]), Y = T.map(k => k[2]); let x0 = 1e9, x1 = -1, y0 = 1e9, y1 = -1; for (const v of X) { x0 = Math.min(x0, v); x1 = Math.max(x1, v); } for (const v of Y) { y0 = Math.min(y0, v); y1 = Math.max(y1, v); } setBase(regSrc(r)); setSheet('peek'); map.fitBounds([[la(y1 + 1), x0 / N * 360 - 180], [la(y0), (x1 + 1) / N * 360 - 180]]); return; }
  if (id === 'wipe') {
    if (e.target.dataset.sure !== '1') { e.target.dataset.sure = '1'; e.target.textContent = 'Segur? Toca un altre cop'; return; }
    st.marks = {}; st.custom = []; st.deleted = new Set(); await saveKV(); await DB.set('strava', {}); await DB.set('garmin', {}); gmC = null; await DB.set('autoCache', null);
    mergeCustom(); await ask('wipe'); ask('marks', {marks: {}}); ask('custom', {custom: []}); renderAjustos(); toast('Dades esborrades');
  }
});

/* ---------- Garmin ----------
   Cadascú es fa una clau personal al web de Garmin Connect (només de lectura, i només de les seves dades) i l'app baixa els FIT de les sortides.
   La clau es canvia per un permís de 24 h. No surt mai d'aquest mòbil ni a la còpia de seguretat. */
const GM = {B: 'https://personal.connectapi.garmin.com', on: false, msg: '', err: false, stop: false};
async function gmReq(path, {post, auth, bin} = {}) {
  const H = window.Capacitor?.isNativePlatform?.() && window.Capacitor.Plugins.CapacitorHttp, url = GM.B + path, headers = {Authorization: auth, Accept: '*/*'};
  let s, d; if (H) { const q = await H.request({url, method: post ? 'POST' : 'GET', headers, connectTimeout: 12000, readTimeout: 45000, responseType: bin ? 'arraybuffer' : 'text'}); s = q.status; d = q.data; if (s === 200 && bin) d = typeof d === 'string' ? Uint8Array.from(atob(d), c => c.charCodeAt(0)) : new Uint8Array(d); }
  else { const q = await fetch(url, {method: post ? 'POST' : 'GET', headers}); s = q.status; d = bin ? new Uint8Array(await q.arrayBuffer()) : await q.text(); }
  if (s !== 200) throw Object.assign(new Error('Garmin ' + s), {s}); return bin || typeof d === 'string' ? d : JSON.stringify(d);
}
async function gmTok(c) {
  if (c.tok && Date.now() < c.fins) return c.tok; let t = await gmReq('/personalapitoken-service/personal-api/personal-api-key/token', {post: true, auth: 'ApiKey ' + c.clau});
  if (typeof t !== 'string') t = JSON.stringify(t); if (t.trim()[0] === '{') { const j = JSON.parse(t); t = j.access_token || j.accessToken || j.token; } c.tok = String(t || '').trim().replace(/^"|"$/g, ''); c.fins = Date.now() + 23 * 36e5; await DB.set('garmin', c); return c.tok;
}
const gmTxt = e => e.s === 401 || e.s === 403 ? 'Garmin no accepta la clau. Potser ha caducat: fes-ne una de nova.' : e.s === 429 ? 'Garmin demana una pausa. El que falta entrarà la propera vegada.' : !navigator.onLine ? 'Sense connexió.' : e.s ? `Garmin ha respost ${e.s}. Torna-ho a provar més tard.` : NATIVE ? 'No s\'ha pogut arribar a Garmin.' : 'Garmin només es pot connectar des de l\'app d\'Android.';
async function gmSync(tot) {
  const c = await DB.get('garmin').catch(() => null); if (!c || !c.clau || GM.on) return; GM.on = true; GM.err = false; GM.stop = false; const di = m => { GM.msg = m; if (curPanel() === 'ajustos') pintaGm(); }; di('Mirant què hi ha de nou…'); let nous = 0, ja = 0;
  try {
    const auth = 'Bearer ' + await gmTok(c), fets = new Set(c.fets || []), per = new Map(); for (const t of st.meta.values()) { const m = Math.round(Date.parse(t.time) / 6e4); if (!isNaN(m)) per.set(m, t); }
    const hiEsG = a => { const t0 = Date.parse(String(a.startTimeGMT || '').replace(' ', 'T') + 'Z'), b = mateixa({id: '', t0, dur: (a.elapsedDuration || a.duration || 0) * 1000, dist: a.distance || 0}); return b && !b.d.app; }, hiEs = a => { const m = Math.round(Date.parse(String(a.startTimeGMT || '').replace(' ', 'T') + 'Z') / 6e4); for (let k = -3; k <= 3; k++) { const o = per.get(m + k); if (o && !o.app && Math.abs((o.dist || 0) - (a.distance || 0)) < Math.max(500, (a.distance || 0) * .1)) return true; } return false; };
    const L_ = []; for (let s = 0; s < 20000; s += 100) { const j = JSON.parse(await gmReq(`/activitylist-service/activities/search/activities?start=${s}&limit=100`, {auth})), A = Array.isArray(j) ? j : j.activities || j.activityList || []; let nou = 0; for (const a of A) { const id = String(a.activityId || ''); if (!id || fets.has(id)) continue; nou++; if (a.hasPolyline === false || !(a.distance > 200)) { fets.add(id); continue; } if (hiEsG(a) || hiEs(a)) { fets.add(id); ja++; continue; } L_.push(a); } if (A.length < 100 || (!nou && !tot) || GM.stop) break; di(`Mirant què hi ha de nou… ${fmtN(s + 100)}`); }
    let F = [], M = {}; const desa = async () => { if (!F.length) return; const r = await ask('import', {files: F.map(f => f[0]), metes: M, unir: true}); await uneixNoves(r.imported); nous += r.ok; ja += r.dup; for (const [, id] of F) fets.add(id); F = []; M = {}; c.fets = [...fets]; await DB.set('garmin', c); };
    for (const [i, a] of L_.entries()) {
      if (GM.stop) break; di(`Baixant ${fmtN(i + 1)} de ${fmtN(L_.length)}…`); const id = String(a.activityId);
      try { const b = await gmReq('/download-service/files/activity/' + id, {auth, bin: true}); F.push([new File([b], `g${id}.${b[0] === 0x50 && b[1] === 0x4b ? 'zip' : 'fit'}`), id]); M['g' + id] = {name: a.activityName || '', type: a.activityType?.typeKey || ''}; } catch (e) { if (e.s === 404 || e.s === 400) fets.add(id); else { await desa(); throw e; } }
      if (F.length >= 8) await desa(); await new Promise(q => setTimeout(q, 250));
    }
    await desa(); c.fets = [...fets]; c.ult = Date.now(); await DB.set('garmin', c); GM.msg = [nous ? `${fmtN(nous)} ${nous === 1 ? 'sortida nova' : 'sortides noves'}` : 'Tot al dia', ja ? `${fmtN(ja)} ja hi eren` : ''].filter(Boolean).join(' · ');
  } catch (e) { GM.err = true; GM.msg = (nous ? `${fmtN(nous)} sortides noves. ` : '') + gmTxt(e); }
  GM.on = false; if (nous) invalidate('rutes', 'ajustos'); if (curPanel() === 'ajustos') pintaGm();
}
let gmC = null; DB.get('garmin').then(c => { gmC = c; if (c && c.clau && NATIVE) setTimeout(() => { if (navigator.onLine && Date.now() - (c.ult || 0) > 36e5) gmSync().then(async () => { gmC = await DB.get('garmin'); }); }, 9000); }).catch(() => {});
function gmHtml() {
  if (IOS) return '<p>Connecta el rellotge a Strava i les sortides entraran soles. A l\'iPhone, Garmin no deixa connectar-hi directament.</p>'; const c = gmC; return c && c.clau ? `<p>${esc(GM.msg || (c.ult ? 'Última vegada: ' + new Date(c.ult).toLocaleString('ca-ES', {dateStyle: 'medium', timeStyle: 'short'}) : ''))}</p><div class="btns"><button class="btn primary" type="button" data-gm="${GM.on ? 'atura' : 'ara'}">${GM.on ? 'Atura' : 'Baixa les sortides'}</button><button class="btn ghost" type="button" data-gm="fora">Desconnecta</button></div>`
    : `<ol><li>Crea una clau a la <a href="https://connect.garmin.com/app/settings/personalApiToken" target="_blank" rel="noopener">web de Garmin</a>. A la seva app no es pot fer.</li><li>Enganxa-la aquí.</li></ol><form id="gmForm"><div class="field"><label for="gmK">Clau de Garmin</label><input id="gmK" type="password" autocomplete="off" required></div><button class="btn primary block" type="submit">Connecta</button></form>${GM.msg ? `<p class="err">${esc(GM.msg)}</p>` : ''}<p class="hint">És personal i només de lectura: cadascú, la seva. Es queda en aquest mòbil i caduca com a molt al cap d'un any.</p>`;
}
function pintaGm() { const e = $('#gmBox'); if (e) e.innerHTML = gmHtml(); }
const rellHtml = () => `<div class="sec"><h3>Garmin</h3><div id="gmBox">${gmHtml()}</div></div>
  <div class="sec"><h3>Suunto i Coros</h3><p>No deixen connectar-hi una app personal. Connecta el rellotge a Strava i les sortides entraran soles, o exporta-les en FIT i tria «Rutes i cims».</p></div>
  <div class="sec"><h3>Apple Watch</h3><p>Connecta'l a Strava i les sortides entraran soles.</p></div>
  <div class="sec"><h3>Tot el que ja has fet</h3><p>Un sol zip amb totes les sortides de Garmin, Suunto, Coros o Strava.</p><button class="btn block" type="button" data-aj="historial">Importa l'historial</button></div>
  <div class="sec"><h3>Enviar una ruta al rellotge</h3><p>Obre la ruta, toca «Envia» i tria l'app del rellotge.</p></div>`;
/* ---------- general ---------- */
let toastT;
function toast(msg, ms = 3500) { const t = $('#toast'); t.textContent = msg; t.hidden = false; clearTimeout(toastT); if (ms) toastT = setTimeout(() => { t.hidden = true; }, ms); }
addEventListener('keydown', e => { if (e.key === 'Escape') { st.adding = false; document.body.classList.remove('adding'); $('#layers').hidden = true; } });
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') { syncStrava(); setTimeout(miraVersio, 4000); } });
setInterval(() => syncStrava(), 15 * 60 * 1000);
$('.tabs [data-tab=rutes]').addEventListener('click', () => { syncStrava(0); SV.cfg().then(c => { $('[data-svara]').hidden = !c.refresh_token; }).catch(() => {}); });

(async () => {
  const mini = ls.get('mini', null); if (mini) $('#mini').innerHTML = mini;
  setSheet(!ample() && mini ? 'peek' : 'mig', true);
  try { navigator.storage?.persist?.(); } catch {}
  if ('serviceWorker' in navigator && location.protocol === 'https:' && location.hostname !== 'localhost') navigator.serviceWorker.register('sw.js').catch(() => {});
  try {
    const [L, mk, cu, de, cache, go, pl, off, RI] = await Promise.all([fetch('data/llistes.json').then(r => r.json()), DB.get('marks'), DB.get('custom'), DB.get('deleted'), DB.get('autoCache'), DB.get('goals'), DB.get('plans'), DB.get('offline'), fetch('data/refugis.json').then(r => r.json()).catch(() => null)]);
    st.marks = mk || {}; st.custom = cu || []; st.deleted = new Set(de || []); st.goals = go || {}; st.plans = pl || []; OFF.idx = off || {};
    st.huts = RI;
    for (const r of Object.values(OFF.idx)) for (const k of r.keys) OFF.set.add(regSrc(r) + '|' + k);
    if (OFF.set.size && DL[st.base]) setBase(st.base);
    mapaSenseConnexio();
    loadLists(L); buildTree(); mergeCustom(); await loadUserData(); setTimeout(carpPinta, 400); setTimeout(loadWx, 2500); DB.get('xpts').then(X => { if (X && X.pts) { xRows(X.pts); rebuildCand(); marks.redraw(); } }).catch(() => {}).then(() => { if (map.getZoom() >= 9 && !slowNet()) xFetch(xKeysFor(map.getBounds(), 4)); });
    // refugis i cabanes de refuges.info (els que ja eren a les llistes s'hi enganxen)
    if (st.huts) for (const r of st.huts.r) { const p = r.id ? st.pts.get(r.id) : addPt(['ri' + r.ri, r.n, 'r', r.e, r.la, r.lo, r.t]); if (p) p.ri = r; }
    if (cache && cache.entries) applyAuto(cache.entries, cache.pts, cache.may);
    rebuildCand(); renderTab(tab); marks.redraw();
    st.wantFit = !lastView; requestAnimationFrame(() => setTimeout(() => poCarrega().catch(() => {}), 60));
    const mesRefugis = async () => { const RM = await fetch('data/refugis-mes.json').then(r => r.json()).catch(() => null); if (RM) { const TI = {g: 'guardat', l: 'lliure', t: 'gite'}; for (const r of RM.o) { const p = addPt([r[0], r[1] || 'Cabana', 'r', r[3], r[4], r[5], TI[r[2]]]); if (r[6]) p.x = r[6]; if (!r[1]) p.anonim = true; } for (const r of RM.r) addPt(['ri' + r.ri, r.n, 'r', r.e, r.la, r.lo, r.t]).ri = r; } rebuildCand(); marks.redraw(); invalidate('reptes', 'perfer');
      fetch('data/webs.json').then(r => r.json()).then(w => { st.webs = w; }).catch(() => {}); };
    st.refugis = new Promise(q => requestAnimationFrame(() => setTimeout(() => mesRefugis().finally(q), 0)));
    // la pestanya Fetes es prepara quan el mòbil no fa res: així s'obre a l'instant
    const prepara = () => { if (tab !== 'rutes' && st.dirty.rutes && st.tracks.length) renderTab('rutes'); }; setTimeout(() => self.requestIdleCallback ? requestIdleCallback(prepara, {timeout: 6000}) : prepara(), 4000);
    ask('init', {marks: st.marks, custom: st.custom, cache}).then(() => { loadActPts();
      requestSugg(true); requestCovers(); applyOV(); if (!st.tracks.length && !lastView) fitTracks(false);
      const fid = ls.get('follow', null), fp = fid && planById(fid);
      if (fp) startFollow(fp, true).then(() => st.follow && toast('Continues seguint «' + fp.name + '»', 3500)); else if (fid === '*') startFollow(null, true).then(() => st.follow && toast('Continues gravant la sortida', 3500)); else if (fid) ls.set('follow', null);
    });
  } catch (e) { toast('No s\'han pogut carregar les dades: ' + e.message, 8000); }
  const h = location.hash.slice(1); if (['reptes', 'sugg', 'perfer', 'rutes', 'ajustos'].includes(h)) setTab(h);
  if (INV.test(decodeURIComponent(location.hash))) { useInvite(decodeURIComponent(location.hash)).then(ok => { if (ok) { history.replaceState(null, '', location.pathname); setTab('ajustos'); } }); }
  if (IOS && !STANDALONE && !ls.get('iosHint', false)) { ls.set('iosHint', true); setTimeout(() => toast('A l\'iPhone, instal·la l\'app: Compartir › «Afegeix a la pantalla d\'inici». Si no, Safari pot esborrar les teves dades.', 9000), 2500); }
  if (!lastView && !ls.get('benv', false)) benvinguda();
  await stravaCallback();
  setTimeout(() => syncStrava(), 1500); setTimeout(miraVersio, 8000);
})();
if (location.port === '8766' || NATIVE) self.__mesura = x => eval(x);   // només per a l'eina de mesurar (mesura2.mjs, per cable USB)
if (location.port === '8766') self.__ric = {st, map, setBase, marks, MEM3, setSheet, AV, WX, loadWx, loadAllaus, planAval, get m3() { return m3; }};   // només per a les proves
}
