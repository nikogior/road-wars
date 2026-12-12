import { PLACES, REGIONS, CATS, QUESTS, GROUPS, groupOf, CYPRUS, TOWNS, dist, regionOf, wikiInfo, wikiOne, wikiThumbs, osmTile, placesUpdated, rng, pick, shuffle } from './data.js';
import { Net, okId, rid } from './net.js';
import { Snd } from './sound.js';
import { t, lang, setLang, nm, lbl, fact, word, DISHES, NOT_CY } from './i18n.js';

/* ================= helpers ================= */
const $ = s => document.querySelector(s);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const str = (s, n) => typeof s === 'string' ? s.replace(/[\u0000-\u001f\u007f]/g, '').trim().slice(0, n) : '';
const num = (v, a, b, d = 0) => typeof v === 'number' && isFinite(v) ? Math.max(a, Math.min(b, v)) : d;
const col = c => typeof c === 'string' && /^#[0-9a-fA-F]{6}$/.test(c) ? c : '#999999';
const store = { get(k, d) { try { const v = localStorage.getItem('cq_' + k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } }, set(k, v) { try { localStorage.setItem('cq_' + k, JSON.stringify(v)); } catch (e) {} } };
const sleep = ms => new Promise(r => setTimeout(r, ms));
const vib = p => { try { navigator.vibrate && navigator.vibrate(p); } catch (e) {} };
const km = v => (v < 10 ? v.toFixed(1) : Math.round(v)) + (lang === 'el' ? ' χλμ.' : ' km');
const COLORS = ['#d8553a', '#ffc84a', '#0e7cc2', '#ff4f9a', '#8e5cf0', '#2fbf71', '#ffffff', '#1d2b36'];
const ordinal = n => lang === 'el' ? n + 'ος' : n + (['th', 'st', 'nd', 'rd'][(n % 100 - 20) % 10] || ['th', 'st', 'nd', 'rd'][n % 100] || 'th');
const cat = c => CATS[c] || CATS.sight;
const brg = (a, b) => { const r = Math.PI / 180, y = Math.sin((b[0] - a[0]) * r) * Math.cos(b[1] * r), x = Math.cos(a[1] * r) * Math.sin(b[1] * r) - Math.sin(a[1] * r) * Math.cos(b[1] * r) * Math.cos((b[0] - a[0]) * r); return (Math.atan2(y, x) / r + 360) % 360; };
const angLerp = (a, b, k) => a + ((((b - a) % 360) + 540) % 360 - 180) * k;
document.head.insertAdjacentHTML('beforeend', `<style>body.onb .hl,body.onb .flatcar,body.onb .ctag{visibility:hidden}.flatcar.me::before{content:'';position:absolute;left:50%;top:50%;width:76px;height:76px;margin:-38px;border-radius:50%;background:rgba(42,140,255,.28);animation:ping 1.8s ease-out infinite}@keyframes ping{from{transform:scale(.4);opacity:1}to{transform:scale(1.3);opacity:0}}body.racing #top,body.racing #fab,body.racing #sheet,body.racing #tabs,body.racing #card,body.racing #drive{display:none!important}</style>`);

function toast(text, c, actions, ms = 4600) {
  const el = document.createElement('div'); el.className = 'toast'; el.style.setProperty('--c', c || '#ffc84a');
  const sp = document.createElement('span'); sp.textContent = text; el.appendChild(sp);
  for (const a of actions || []) { const b = document.createElement('button'); b.textContent = a.label; b.onclick = () => { el.remove(); a.fn(); }; el.appendChild(b); }
  const box = $('#toasts'); box.prepend(el); while (box.children.length > 3) box.lastChild.remove();
  setTimeout(() => { el.classList.add('out'); setTimeout(() => el.remove(), 450); }, ms);
}

/* ================= art ================= */
const carSVG = c => `<svg viewBox="0 0 64 40" aria-hidden="true"><ellipse cx="32" cy="37" rx="26" ry="3" fill="rgba(0,0,0,.25)"/><path d="M7 27Q7 18 16 17L22 9Q24 7 28 7H42Q46 7 48 10L53 17Q61 18 61 27V29Q61 32 58 32H10Q7 32 7 29Z" fill="${c}" stroke="#111" stroke-width="2.2" stroke-linejoin="round"/><path d="M10 20Q34 14 58 20" stroke="rgba(255,255,255,.45)" stroke-width="2" fill="none"/><path d="M24 10H40Q43 10 44 12L48 17H20Z" fill="#cfe9f7" stroke="#111" stroke-width="1.6"/><path d="M33 10V17" stroke="#111" stroke-width="1.6"/><rect x="55" y="21" width="5" height="3.5" rx="1.2" fill="#fff3a6" stroke="#111"/><circle cx="19" cy="31.5" r="6" fill="#222"/><circle cx="19" cy="31.5" r="2.6" fill="#cfcfcf"/><circle cx="49" cy="31.5" r="6" fill="#222"/><circle cx="49" cy="31.5" r="2.6" fill="#cfcfcf"/></svg>`;
let gradN = 0;
const flatCar = c => { const id = 'cg' + (++gradN); return `<svg viewBox="0 0 40 72" aria-hidden="true"><defs><linearGradient id="${id}" x1="0" x2="1"><stop offset="0" stop-color="#000" stop-opacity=".3"/><stop offset=".28" stop-color="#fff" stop-opacity=".22"/><stop offset=".55" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".32"/></linearGradient></defs><rect x="2" y="12" width="5" height="10" rx="2" fill="#111"/><rect x="33" y="12" width="5" height="10" rx="2" fill="#111"/><rect x="2" y="50" width="5" height="11" rx="2" fill="#111"/><rect x="33" y="50" width="5" height="11" rx="2" fill="#111"/><rect x="4" y="3" width="32" height="66" rx="13" fill="${c}" stroke="#151515" stroke-width="1.4"/><rect x="4" y="3" width="32" height="66" rx="13" fill="url(#${id})"/><path d="M9 23Q20 17 31 23L29 32Q20 29 11 32Z" fill="#203a4d"/><path d="M10.5 33Q20 31 29.5 33V49Q20 51 10.5 49Z" fill="rgba(0,0,0,.1)" stroke="rgba(0,0,0,.25)" stroke-width=".8"/><path d="M11 51Q20 54 29 51L30 58Q20 61 10 58Z" fill="#203a4d"/><rect x="8" y="5" width="7" height="3" rx="1.5" fill="#fff8c8"/><rect x="25" y="5" width="7" height="3" rx="1.5" fill="#fff8c8"/><rect x="8" y="65" width="7" height="2.5" rx="1.2" fill="#e8382f"/><rect x="25" y="65" width="7" height="2.5" rx="1.2" fill="#e8382f"/><rect x="1" y="25" width="4" height="3" rx="1" fill="${c}" stroke="#151515" stroke-width=".8"/><rect x="35" y="25" width="4" height="3" rx="1" fill="${c}" stroke="#151515" stroke-width=".8"/></svg>`; };
const glyph = c => `<svg viewBox="0 0 24 24" aria-hidden="true">${cat(c).g}</svg>`;
const GOAT = `<svg viewBox="0 0 120 96" aria-hidden="true"><ellipse cx="60" cy="90" rx="38" ry="5" fill="rgba(0,0,0,.22)"/><g stroke="#3b2f25" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"><rect x="34" y="58" width="8" height="28" rx="3" fill="#e9e2d2"/><rect x="47" y="58" width="8" height="28" rx="3" fill="#f6f1e6"/><rect x="70" y="58" width="8" height="28" rx="3" fill="#e9e2d2"/><rect x="82" y="58" width="8" height="28" rx="3" fill="#f6f1e6"/><path d="M28 46Q26 30 44 30H80Q92 30 92 44V54Q92 64 80 64H40Q28 64 28 54Z" fill="#f6f1e6"/><path d="M84 34Q88 14 102 16Q114 18 111 32Q108 42 96 42Z" fill="#f6f1e6"/><path d="M96 18Q92 4 82 6M102 17Q104 3 96 0" fill="none" stroke="#8a6d4d" stroke-width="4"/></g><circle cx="102" cy="26" r="3" fill="#3b2f25"/></svg>`;
const FUEL = '<svg class="fi" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 21V5a2 2 0 0 1 2-2h7a2 2 0 0 1 2 2v16M3 21h13M15 9h2a2 2 0 0 1 2 2v6a1.5 1.5 0 0 0 3 0V8l-3-3"/></svg>';
const shortText = (s, max = 300) => { let x = String(s || ''); for (let i = 0; i < 3; i++) x = x.replace(/\s*[(（][^()（）]*[)）]/g, ''); x = x.replace(/\s+([,.;])/g, '$1').replace(/\s{2,}/g, ' ').trim(); const parts = x.split(/(?<=[.!;])\s+/); let out = ''; for (const p of parts) { if ((out + ' ' + p).length > max && out) break; out += (out ? ' ' : '') + p; if (out.length > 140) break; } return out.trim(); };
const MODE_ICON = { guess: '<path d="M4 7h3l2-3h6l2 3h3v13H4z"/><circle cx="12" cy="13" r="4"/>', race: '<path d="M5 21V4M5 4h12l-2 4 2 4H5"/>', duel: '<path d="M14.5 17.5L3 6V3h3l11.5 11.5M13 19l6-6M16 16l4 4M9.5 17.5L21 6V3h-3L6.5 14.5M11 19l-6-6M8 16l-4 4"/>' };

/* ================= player profile ================= */
const freshP = () => ({ pid: rid(10), n: '', cc: COLORS[0], xp: 0, lat: 35.1725, lng: 33.365, b: 0, fuel: 100, fuelT: Date.now(), stamps: {}, seen: {}, bucket: [], badges: {}, st: { dw: 0, dl: 0, gb: 0, gp: 0, rw: 0, rp: 0, km: 0 } });
let P = Object.assign(freshP(), store.get('p', {}));
P.st = Object.assign(freshP().st, P.st || {}); if (!okId(P.pid)) P.pid = rid(10);
const saveP = () => store.set('p', P);
const lvlOf = xp => Math.floor(Math.sqrt(xp / 150)) + 1;
const lvlXp = l => (l - 1) ** 2 * 150;
function fuelNow() { const add = Math.floor((Date.now() - P.fuelT) / 20000); if (add > 0) { P.fuel = Math.min(100, P.fuel + add); P.fuelT += add * 20000; } if (P.fuel >= 100) P.fuelT = Date.now(); return P.fuel; }
function addXp(n) { const a = lvlOf(P.xp); P.xp += Math.round(n); saveP(); hud(); pushBoard(); return lvlOf(P.xp) > a; }
function hud() {
  const l = lvlOf(P.xp), a = lvlXp(l), b = lvlXp(l + 1);
  $('#meCar').innerHTML = carSVG(P.cc); $('#meName').textContent = P.n || 'Explorer'; $('#meLvl').textContent = l;
  $('#xpRing').setAttribute('stroke-dashoffset', 125.7 * (1 - (P.xp - a) / (b - a)));
  const f = fuelNow(); $('#fuelBar').style.width = f + '%'; $('#fuelTxt').textContent = f; $('#fuelBar').style.background = f < 20 ? '#d8553a' : '';
}
setInterval(hud, 10000);
function applyStatic() { document.querySelectorAll('[data-t]').forEach(e => { e.textContent = t(e.dataset.t); }); $('#obName').placeholder = t('namePh'); }

/* ================= places ================= */
const placesById = new Map(); for (const p of PLACES) placesById.set(p.id, { ...p, cur: 1 });
const osmLoaded = new Set();
let thumbs = {};
let hiddenG = new Set(store.get('hideg', []));

/* ================= 3D map ================= */
const ESRI = 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}';
const DEM = 'https://s3.amazonaws.com/elevation-tiles-prod/terrarium/{z}/{x}/{y}.png';
let mstyle = store.get('mstyle', 'real');
async function baseStyle() { try { const r = await fetch('https://tiles.openfreemap.org/styles/liberty'); if (r.ok) return await r.json(); } catch (e) {} return null; }
function buildStyle(base) {
  const s = base ? JSON.parse(JSON.stringify(base)) : { version: 8, glyphs: 'https://tiles.openfreemap.org/fonts/{fontstack}/{range}.pbf', sources: {}, layers: [{ id: 'background', type: 'background', paint: { 'background-color': '#b9d7a6' } }] };
  s.layers = s.layers.filter(l => l['source-layer'] !== 'poi' && !/^poi/.test(l.id));
  const dem = { type: 'raster-dem', tiles: [DEM], tileSize: 256, maxzoom: 14, encoding: 'terrarium', attribution: 'Terrain: <a href="https://registry.opendata.aws/terrain-tiles/">Terrain Tiles</a>' };
  s.sources.sat = { type: 'raster', tiles: [ESRI], tileSize: 256, maxzoom: 18, attribution: 'Imagery © Esri, Maxar, Earthstar Geographics' };
  s.sources.dem = dem; s.sources.demh = { ...dem };
  const bg = s.layers.findIndex(l => l.type === 'background');
  s.layers.splice(bg + 1, 0, { id: 'sat', type: 'raster', source: 'sat', paint: { 'raster-saturation': .12, 'raster-contrast': .08, 'raster-brightness-max': .96 } });
  let firstLine = s.layers.findIndex(l => l.type === 'line'); if (firstLine < 0) firstLine = s.layers.length;
  s.layers.splice(firstLine, 0, { id: 'hill', type: 'hillshade', source: 'demh', paint: { 'hillshade-exaggeration': .3, 'hillshade-shadow-color': '#3b2a18', 'hillshade-highlight-color': '#fff7e3', 'hillshade-accent-color': '#5b4a33' } });
  for (const l of s.layers) if (l.type === 'fill-extrusion') { l.paint = { ...l.paint, 'fill-extrusion-color': ['interpolate', ['linear'], ['coalesce', ['get', 'render_height'], 5], 0, '#d9c7a7', 30, '#e8dccb'], 'fill-extrusion-opacity': .72, 'fill-extrusion-vertical-gradient': true }; }
  s.terrain = { source: 'dem', exaggeration: 1.5 };
  s.sky = { 'sky-color': '#5fa8e0', 'sky-horizon-blend': .6, 'horizon-color': '#d8ecf6', 'horizon-fog-blend': .7, 'fog-color': '#e3eef3', 'fog-ground-blend': .35 };
  s.light = { anchor: 'map', color: '#ffffff', intensity: .35, position: [1.2, 210, 35] };
  return s;
}
function applyMapStyle() {
  if (!map || !map.getStyle()) return; const real = mstyle === 'real';
  for (const l of map.getStyle().layers) {
    if (l.id === 'sat') map.setLayoutProperty('sat', 'visibility', real ? 'visible' : 'none');
    else if (l.type === 'fill' || (l.type === 'raster' && l.id !== 'sat')) map.setLayoutProperty(l.id, 'visibility', real ? 'none' : 'visible');
    else if (l.id === 'hill') map.setPaintProperty('hill', 'hillshade-exaggeration', real ? .12 : .35);
    else if (l.type === 'line' && /water|river|stream/.test(l.id)) map.setLayoutProperty(l.id, 'visibility', real ? 'none' : 'visible');
  }
}
const base = await baseStyle();
const isNew = !P.n;
const map = new maplibregl.Map({ container: 'map', style: buildStyle(base), center: isNew ? [33.15, 35.0] : [P.lng, P.lat], zoom: isNew ? 8.4 : 11.5, pitch: isNew ? 50 : 58, bearing: isNew ? -10 : P.b || -15, maxPitch: 78, minZoom: 7, maxBounds: [[31.0, 33.6], [35.9, 36.4]], attributionControl: { compact: true }, fadeDuration: 150, pixelRatio: Math.min(2, devicePixelRatio || 1) });
let mapReady = false;
function hideBoot() { const b = $('#boot'); if (b && !b.classList.contains('out')) { b.classList.add('out'); setTimeout(() => b.remove(), 700); } }
setTimeout(hideBoot, 9000);
map.on('load', () => {
  mapReady = true; applyMapStyle(); hideBoot();
  map.addSource('places', { type: 'geojson', data: { type: 'FeatureCollection', features: [] } });
  map.addSource('route', { type: 'geojson', data: { type: 'FeatureCollection', features: [] } });
  map.addLayer({ id: 'route-casing', type: 'line', source: 'route', layout: { 'line-cap': 'round', 'line-join': 'round' }, paint: { 'line-color': '#5a4e44', 'line-width': ['interpolate', ['linear'], ['zoom'], 8, 4, 14, 14], 'line-opacity': .9 } });
  map.addLayer({ id: 'route-line', type: 'line', source: 'route', layout: { 'line-cap': 'round' }, paint: { 'line-color': '#fff6d8', 'line-width': ['interpolate', ['linear'], ['zoom'], 8, 1, 14, 3], 'line-dasharray': [2, 3] } });
  map.addLayer({ id: 'places-dot', type: 'circle', source: 'places', minzoom: 12.3, paint: { 'circle-radius': ['interpolate', ['linear'], ['zoom'], 12.3, 3, 15, 6.5, 18, 10], 'circle-opacity': ['interpolate', ['linear'], ['zoom'], 12.3, 0, 12.8, 1], 'circle-stroke-opacity': ['interpolate', ['linear'], ['zoom'], 12.3, 0, 12.8, 1], 'circle-color': ['get', 'col'], 'circle-stroke-color': ['case', ['==', ['get', 'done'], 1], '#9be06a', '#ffffff'], 'circle-stroke-width': ['case', ['==', ['get', 'done'], 1], 3, 1.5], 'circle-pitch-alignment': 'viewport' } });
  map.addLayer({ id: 'places-label', type: 'symbol', source: 'places', minzoom: 16.2, layout: { 'text-field': ['get', 'n'], 'text-font': ['Noto Sans Bold'], 'text-size': 11, 'text-offset': [0, 1.1], 'text-anchor': 'top', 'text-max-width': 9, 'text-optional': true }, paint: { 'text-color': '#13232e', 'text-halo-color': '#ffffff', 'text-halo-width': 1.6 } });
  map.on('click', 'places-dot', e => { const f = e.features && e.features[0]; if (f) openCard(f.properties.id); });
  map.on('mouseenter', 'places-dot', () => { map.getCanvas().style.cursor = 'pointer'; });
  map.on('mouseleave', 'places-dot', () => { map.getCanvas().style.cursor = ''; });
  applyFilter(); refreshPlaces(); zoomUI();
});
map.on('error', () => {});
function setMapStyle(k) { mstyle = k; store.set('mstyle', k); applyMapStyle(); }

/* highlight pins (DOM, with real photos) */
const hlMk = new Map();
function hlHtml(p) { const th = thumbs[p.t]; return `<div class="ph${th ? ' img' : ''}" style="${th ? `background-image:url('${esc(th)}')` : ''}">${glyph(p.c)}</div><div class="stem"></div><div class="lb">${esc(nm(p))}</div>`; }
function buildHighlights() {
  for (const p of PLACES) { const q = placesById.get(p.id); let m = hlMk.get(p.id);
    if (!m) { const el = document.createElement('div'); el.className = 'hl'; el.setAttribute('role', 'button'); el.tabIndex = 0; el.addEventListener('click', e => { e.stopPropagation(); openCard(p.id); }); el.addEventListener('keydown', e => { if (e.key === 'Enter') openCard(p.id); }); m = new maplibregl.Marker({ element: el, anchor: 'bottom' }).setLngLat([p.lng, p.lat]).addTo(map); hlMk.set(p.id, m); }
    const el = m.getElement(); el.style.setProperty('--c', cat(q.c).c); el.classList.toggle('done', !!P.stamps[p.id]); el.setAttribute('aria-label', nm(q)); el.innerHTML = hlHtml(q); el.hidden = hiddenG.has(groupOf(q.c)); }
}
function refreshHl(id) { const m = hlMk.get(id), p = placesById.get(id); if (m && p) { const el = m.getElement(); el.classList.toggle('done', !!P.stamps[id]); el.innerHTML = hlHtml(p); } }
/* OSM places as a GPU layer */
let rpT = null;
function refreshPlaces() { clearTimeout(rpT); rpT = setTimeout(() => { if (!mapReady) return; const f = []; for (const p of placesById.values()) { if (p.cur) continue; f.push({ type: 'Feature', geometry: { type: 'Point', coordinates: [p.lng, p.lat] }, properties: { id: p.id, g: groupOf(p.c), col: cat(p.c).c, n: nm(p), done: P.stamps[p.id] ? 1 : 0 } }); } map.getSource('places').setData({ type: 'FeatureCollection', features: f }); }, 120); }
function applyFilter() { const vis = Object.keys(GROUPS).filter(g => !hiddenG.has(g)); if (mapReady) { map.setFilter('places-dot', ['in', ['get', 'g'], ['literal', vis]]); map.setFilter('places-label', ['in', ['get', 'g'], ['literal', vis]]); } for (const [id, m] of hlMk) m.getElement().hidden = hiddenG.has(groupOf(placesById.get(id).c)); }
/* my car and other players */
const meEl = document.createElement('div'); meEl.className = 'flatcar me'; meEl.style.zIndex = '4';
const meMk = new maplibregl.Marker({ element: meEl, rotationAlignment: 'map', pitchAlignment: 'map' }).setLngLat([P.lng, P.lat]).addTo(map);
function drawMe() { meEl.innerHTML = flatCar(P.cc); meMk.setRotation(P.b || 0); }
function tagMarker(n, c, me) { const el = document.createElement('div'); el.className = 'ctag' + (me ? ' me' : ''); el.style.setProperty('--c', c); el.textContent = n; return new maplibregl.Marker({ element: el, anchor: 'bottom' }); }
function zoomUI() { const z = map.getZoom(); map.getContainer().classList.toggle('zl', z >= 10.3); map.getContainer().classList.toggle('zs', z < 9.6); if (z >= 12) loadView(); }
map.on('zoomend', zoomUI); map.on('zoom', () => { const z = map.getZoom(), c = map.getContainer().classList; if ((z < 9.6) !== c.contains('zs')) c.toggle('zs', z < 9.6); }); map.on('moveend', () => { if (map.getZoom() >= 12) loadView(); });
$('#b3d').onclick = () => { Snd.sfx('click'); const flat = map.getPitch() < 10; map.easeTo({ pitch: flat ? 58 : 0, bearing: flat ? map.getBearing() : 0, duration: 900 }); $('#b3d').classList.toggle('on', flat); };
$('#bMe').onclick = () => { Snd.sfx('click'); map.flyTo({ center: [P.lng, P.lat], zoom: 14.5, pitch: 60, duration: 1400, essential: true }); };
map.on('pitchend', () => $('#b3d').classList.toggle('on', map.getPitch() >= 10));
map.on('click', () => { if (!$('#card').hidden) closeCard(); });

/* live OpenStreetMap places (daily snapshot), one 0.1-degree tile at a time */
let loadQ = [], loading = false;
function queueTile(ty, tx) { const k = ty + '_' + tx; if (osmLoaded.has(k) || loadQ.some(q => q.k === k)) return; if (ty < 344 || ty > 357 || tx < 321 || tx > 346) return; loadQ.push({ k, ty, tx }); pump(); }
async function pump() {
  if (loading) return; loading = true;
  while (loadQ.length) {
    const { k, ty, tx } = loadQ.shift(); if (osmLoaded.has(k)) continue;
    const list = await osmTile(ty, tx);
    if (list) { osmLoaded.add(k); for (const p of list) { if (placesById.has(p.id)) continue; if (PLACES.some(c => c.c === p.c && dist(c.lat, c.lng, p.lat, p.lng) < .4)) continue; p.r = regionOf(p.lat, p.lng); placesById.set(p.id, p); } refreshPlaces(); if (curTab === 'explore') renderSheetSoon(); }
    else { toast(t('placesBusy'), '#d8553a'); break; }
  }
  loading = false;
}
let lvT = null;
function loadView() { clearTimeout(lvT); lvT = setTimeout(() => { const c = map.getCenter(), cy = Math.floor(c.lat * 10), cx = Math.floor(c.lng * 10); const tiles = []; for (let y = -1; y <= 1; y++) for (let x = -1; x <= 1; x++) tiles.push([cy + y, cx + x]); tiles.sort((a, b) => Math.abs(a[0] - cy) + Math.abs(a[1] - cx) - Math.abs(b[0] - cy) - Math.abs(b[1] - cx)); tiles.forEach(tt => queueTile(tt[0], tt[1])); }, 350); }
function loadAround(lat, lng) { const cy = Math.floor(lat * 10), cx = Math.floor(lng * 10); for (let y = -1; y <= 1; y++) for (let x = -1; x <= 1; x++) queueTile(cy + y, cx + x); }

/* ================= ambient sound ================= */
const COAST = new Set(['limassol', 'larnaca', 'paphos', 'famagusta', 'kyrenia', 'ayianapa', 'protaras', 'polis', 'latchi', 'pissouri', 'nissi', 'figtree', 'goldenbeach', 'petra', 'capegreco', 'kourion', 'amathus', 'tombs', 'neapaphos', 'paphoscastle', 'limassolcastle', 'kyreniacastle', 'othello', 'salamis', 'kition', 'lazarus', 'zenobia', 'capeandreas', 'akamas', 'apostolos', 'lapithos', 'kiti', 'saltlake', 'halasultan']);
function nearestCur(lat, lng) { let b = null, bd = 1e9; for (const p of PLACES) { const d = dist(lat, lng, p.lat, p.lng); if (d < bd) { bd = d; b = p; } } return { p: b, d: bd }; }
function updateAmbient() { const n = nearestCur(P.lat, P.lng); let k; if (n.d < 5 && COAST.has(n.p.id)) k = 'sea'; else if ([...placesById.values()].some(p => p.c === 'beach' && dist(P.lat, P.lng, p.lat, p.lng) < 1.5)) k = 'sea'; else if (regionOf(P.lat, P.lng) === 'troodos') k = 'wind'; else { const m = new Date().getMonth(); k = m >= 4 && m <= 8 ? 'cicadas' : 'birds'; } Snd.ambient(k); }

/* ================= place card ================= */
let cardId = null;
async function openCard(id) {
  const p = placesById.get(id); if (!p || driving || R) return; cardId = id; const c = cat(p.c);
  const d = dist(P.lat, P.lng, p.lat, p.lng), here = d < .6, cost = Math.max(1, Math.ceil(d / 4)), st = P.stamps[p.id];
  const card = $('#card'); card.hidden = false; Snd.sfx('open');
  if (innerWidth < 900) { const pt = map.project([p.lng, p.lat]); if (pt.y > innerHeight * .3) map.easeTo({ center: map.unproject([innerWidth / 2, innerHeight / 2 + pt.y - innerHeight * .24]), duration: 500 }); }
  const region = REGIONS.find(r => r.id === p.r), other = lang === 'el' ? (nm(p) !== p.n ? p.n : '') : (p.el && p.el !== p.n ? p.el : p.loc || '');
  const th = p.t ? thumbs[p.t] : null;
  card.innerHTML = `<button class="x" id="cX" aria-label="Close"><svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg></button>
  ${th ? `<img class="chero" id="cImg" src="${esc(th)}" alt="${esc(nm(p))}">` : `<div class="cimg-ph" id="cImg" style="background:${c.c}">${glyph(p.c)}</div>`}
  <div class="cb"><h2>${esc(nm(p))}</h2>${other ? `<div class="note" lang="${lang === 'el' ? 'en' : 'el'}">${esc(other)}</div>` : ''}
  <div class="tagrow"><span class="tag c" style="--c:${c.c}">${esc(lbl(c))}</span>${region ? `<span class="tag">${esc(lbl(region))}</span>` : ''}${st ? `<span class="tag" style="background:#e3f1d3">${esc(t('stamped'))}</span>` : ''}${p.cu ? `<span class="tag">${esc(p.cu)}</span>` : ''}${p.ele ? `<span class="tag">${esc(p.ele)} m</span>` : ''}</div>
  <p id="cTxt" class="note">${esc(here ? t('youreHere') : t('fromCar', { d: km(d) }))}</p>
  ${p.oh ? `<p class="note">${esc(t('openingHours'))}: ${esc(p.oh)}</p>` : ''}
  <div class="acts">${here ? `<button class="btn hot" id="cIn">${esc(st ? t('checkInAgain') : t('checkIn'))}</button>` : `<button class="btn hot" id="cGo">${esc(t('driveHere'))} <span class="cost">${FUEL}${cost}</span></button>`}<button class="btn ghost" id="cBk">${esc(P.bucket.includes(p.id) ? t('onList') : t('saveList'))}</button></div>
  <div class="src" id="cSrc">${p.cur ? '' : `<a href="https://www.openstreetmap.org/${p.id[1] === 'n' ? 'node' : p.id[1] === 'w' ? 'way' : 'relation'}/${esc(p.id.slice(2))}" target="_blank" rel="noopener">OpenStreetMap</a>`}${p.web ? ` · <a href="${esc(p.web)}" target="_blank" rel="noopener">Website</a>` : ''}</div></div>`;
  $('#cX').onclick = closeCard;
  if ($('#cGo')) $('#cGo').onclick = () => driveTo(p);
  if ($('#cIn')) $('#cIn').onclick = () => checkIn(p);
  $('#cBk').onclick = () => { if (!P.bucket.includes(p.id)) { P.bucket.unshift(p.id); P.bucket = P.bucket.slice(0, 40); saveP(); $('#cBk').textContent = t('onList'); Snd.sfx('good'); } };
  const title = p.t || p.wp; if (!title) return;
  const w = await wikiOne(title, lang); if (cardId !== id || !w) return;
  if (w.img) { const img = new Image(); img.className = 'chero'; img.alt = nm(p); img.src = w.img; img.onload = () => { const box = $('#cImg'); if (box && cardId === id) { img.id = 'cImg'; box.replaceWith(img); } }; }
  if (w.ex) { const tx = $('#cTxt'); if (tx) { tx.className = ''; tx.textContent = shortText(w.ex) + ' '; const s = document.createElement('span'); s.className = 'note'; s.textContent = here ? t('youreHere') : t('fromCar', { d: km(d) }); tx.appendChild(s); } }
  const src = $('#cSrc'); if (src && p.cur) src.innerHTML = `<a href="${esc(w.url)}" target="_blank" rel="noopener">Wikipedia</a>`;
}
function closeCard() { if ($('#card').hidden) return; $('#card').hidden = true; cardId = null; Snd.sfx('close'); }

/* ================= driving (cinematic 3D) ================= */
let driving = false;
async function driveTo(p) {
  if (driving) return; const d = dist(P.lat, P.lng, p.lat, p.lng), cost = Math.max(1, Math.ceil(d / 4));
  if (fuelNow() < cost) { toast(t('notEnoughFuel', { n: cost }), '#d8553a'); Snd.sfx('bad'); return; }
  P.fuel -= cost; if (P.fuel < 100) P.fuelT = Date.now(); saveP(); hud(); closeCard(); driving = true; Snd.init(); Snd.resume(); Snd.sfx('start');
  const from = [P.lng, P.lat], to = [p.lng, p.lat], b = brg(from, to); P.b = b; meMk.setRotation(b);
  const dur = Math.max(2200, Math.min(8000, d * 90)), zoom = d > 40 ? 10.6 : d > 12 ? 11.8 : d > 3 ? 13.2 : 14.6;
  if (mapReady) map.getSource('route').setData({ type: 'Feature', geometry: { type: 'LineString', coordinates: [from, to] } });
  $('#drive').hidden = false; $('#drTo').textContent = '→ ' + nm(p); $('#drBar').style.width = '0%'; $('#drFact').innerHTML = `<em>${esc(t('didYouKnow'))}</em> ${esc(fact())}`; $('#sheet').hidden = true;
  map.flyTo({ center: from, zoom, pitch: 64, bearing: b, duration: 1300, essential: true }); await sleep(1350);
  const passed = new Set(); const t0 = performance.now(); let lastEng = 0;
  await new Promise(res => { const step = now => { const k = Math.min(1, (now - t0) / dur), e = k < .5 ? 2 * k * k : 1 - (-2 * k + 2) ** 2 / 2; const lng = from[0] + (to[0] - from[0]) * e, lat = from[1] + (to[1] - from[1]) * e; meMk.setLngLat([lng, lat]); map.jumpTo({ center: [lng, lat] }); $('#drBar').style.width = k * 100 + '%';
    if (now - lastEng > 420) { lastEng = now; Snd.sfx('engine'); }
    if (!passed.size && k > .15 && k < .85) for (const q of PLACES) { if (q.id === p.id || passed.has(q.id) || P.seen[q.id] || P.stamps[q.id]) continue; if (dist(lat, lng, q.lat, q.lng) < 2.5) { passed.add(q.id); P.seen[q.id] = 1; toast(t('passing', { n: nm(q) }), cat(q.c).c, [{ label: t('look'), fn: () => openCard(q.id) }]); Snd.sfx('ding'); break; } }
    if (k < 1) requestAnimationFrame(step); else res(); }; requestAnimationFrame(step); });
  P.lat = p.lat; P.lng = p.lng; P.st.km += d; saveP(); driving = false; $('#drive').hidden = true; $('#sheet').hidden = false;
  if (mapReady) map.getSource('route').setData({ type: 'FeatureCollection', features: [] });
  Snd.sfx('arrive'); map.easeTo({ center: to, zoom: 15.2, pitch: 62, bearing: b + 35, duration: 2200 });
  presence(); loadAround(p.lat, p.lng); updateAmbient(); renderSheet();
  await sleep(700); openCard(p.id);
}

/* ================= check-in mini games ================= */
const MG = $('#mg');
const starsHtml = n => `<div class="stars">${'★'.repeat(n)}<i>${'★'.repeat(3 - n)}</i></div>`;
function timingGame({ title, info, img, skin }) {
  return new Promise(res => {
    MG.hidden = false; $('#mgTitle').textContent = title; $('#mgInfo').textContent = info;
    const stage = $('#mgStage'); stage.innerHTML = '';
    if (img) { const im = new Image(); im.src = img; im.alt = ''; im.className = 'bg'; stage.appendChild(im); }
    else if (skin === 'coffee') stage.innerHTML = `<svg viewBox="0 0 200 200" style="position:absolute;inset:0;margin:auto;width:74%;height:74%"><defs><linearGradient id="cup" x1="0" x2="1"><stop offset="0" stop-color="#e9e4da"/><stop offset=".4" stop-color="#fff"/><stop offset="1" stop-color="#d6cfc2"/></linearGradient><linearGradient id="cof" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#c79a62"/><stop offset=".15" stop-color="#5a3517"/><stop offset="1" stop-color="#2b170a"/></linearGradient><clipPath id="cc"><path d="M52 72h96v50a48 48 0 0 1-96 0z"/></clipPath></defs><ellipse cx="100" cy="176" rx="74" ry="10" fill="rgba(0,0,0,.3)"/><path d="M48 70h104v52a52 52 0 0 1-104 0z" fill="url(#cup)" stroke="#8b8174" stroke-width="3"/><path d="M152 84h12a18 18 0 0 1 0 36h-12" fill="none" stroke="#d6cfc2" stroke-width="8"/><rect id="foam" clip-path="url(#cc)" x="48" y="170" width="104" height="0" fill="url(#cof)"/><ellipse cx="100" cy="70" rx="52" ry="7" fill="none" stroke="#8b8174" stroke-width="3"/><path d="M82 54q-8-12 0-24M100 54q-8-12 0-24M118 54q-8-12 0-24" stroke="#fff" stroke-width="4" fill="none" opacity=".6"/></svg>`;
    else if (skin !== 'wave') stage.innerHTML = `<div style="position:absolute;inset:0;display:grid;place-items:center;background:radial-gradient(circle,#2a6f9a,#0a2f47)">${glyph('sight').replace('<svg', '<svg style="width:40%;height:40%;fill:none;stroke:#fff;stroke-width:1.4"')}</div>`;
    else stage.innerHTML = `<svg viewBox="0 0 400 300" preserveAspectRatio="none" style="position:absolute;inset:0;width:100%;height:100%"><defs><linearGradient id="sk2" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5fb4e6"/><stop offset="1" stop-color="#cfeaf7"/></linearGradient></defs><rect width="400" height="300" fill="url(#sk2)"/><path d="M0 170q50-40 100 0t100 0 100 0 100 0V300H0z" fill="#1497d4"/><path d="M0 205q50-30 100 0t100 0 100 0 100 0V300H0z" fill="#0b6fa6"/><path d="M0 240q60-20 120 0t140 0 140 0V300H0z" fill="#e8d3a0"/></svg>`;
    if (img || skin === 'snap') stage.insertAdjacentHTML('beforeend', '<div class="vf"></div>');
    stage.insertAdjacentHTML('beforeend', '<div class="meter"><div class="z"></div><div class="n"></div></div>');
    const z = stage.querySelector('.z'), n = stage.querySelector('.n'), im = stage.querySelector('img'), foam = stage.querySelector('#foam');
    let tries = 0, hits = 0, zs = 0, zw = .24, t0 = performance.now(), speed = 1.3, running = true, lock = false, pos = 0;
    const setZone = () => { zw = [.24, .18, .13][tries] || .13; zs = .08 + Math.random() * (.84 - zw); z.style.left = zs * 100 + '%'; z.style.width = zw * 100 + '%'; };
    setZone();
    const loop = () => { if (!running) return; const tt = (performance.now() - t0) / 1000; pos = (Math.sin(tt * speed * Math.PI) + 1) / 2; n.style.left = pos * 100 + '%';
      if (im) im.style.transform = `scale(1.25) translate(${(pos - .5) * 14}%,${Math.sin(tt * 1.7) * 3}%)`; if (foam) { foam.setAttribute('height', pos * 100); foam.setAttribute('y', 170 - pos * 100); }
      requestAnimationFrame(loop); };
    requestAnimationFrame(loop);
    const btn = $('#mgBtn'); btn.textContent = skin === 'coffee' ? t('btnPour') : skin === 'wave' ? t('btnRide') : t('btnSnap'); btn.disabled = false;
    btn.onclick = async () => {
      if (lock) return; lock = true; const hit = pos >= zs && pos <= zs + zw; tries++; if (hit) hits++;
      Snd.sfx(skin === 'coffee' ? 'pour' : skin === 'wave' ? 'splash' : 'snap'); setTimeout(() => Snd.sfx(hit ? 'good' : 'bad'), 120); vib(hit ? 30 : [20, 40, 20]);
      $('#mgInfo').textContent = (hit ? t('perfect') : t('missed')) + ` ${tries} / 3`;
      if (tries >= 3) { running = false; btn.disabled = true; const sr = Math.max(1, hits); $('#mgInfo').innerHTML = starsHtml(sr); await sleep(1100); MG.hidden = true; res(sr); return; }
      await sleep(450); speed += .4; setZone(); lock = false;
    };
  });
}
async function mezeRush() {
  const ph = await wikiThumbs([...DISHES.map(d => d[4]), ...NOT_CY.map(d => d[2])], 200);
  return new Promise(res => {
    MG.hidden = false; $('#mgTitle').textContent = t('mezeTitle'); $('#mgInfo').textContent = t('mezeInfo');
    const stage = $('#mgStage'); stage.innerHTML = '<div style="position:absolute;inset:0;background:radial-gradient(circle at 50% 40%,#7a5233,#3b2414)"></div>';
    const btn = $('#mgBtn'); btn.disabled = true; btn.textContent = '12'; Snd.sfx('sizzle');
    let score = 0, alive = true; const seen = new Set(), items = [], t0 = performance.now(), H = stage.clientHeight, Wd = stage.clientWidth;
    const spawn = () => { if (!alive) return; const good = Math.random() < .62, d = good ? DISHES[Math.floor(Math.random() * DISHES.length)] : NOT_CY[Math.floor(Math.random() * NOT_CY.length)];
      const name = lang === 'el' ? d[1] : d[0], photo = ph[good ? d[4] : d[2]] || '';
      const el = document.createElement('button'); el.className = 'food ' + (good ? 'good' : 'bad'); el.innerHTML = `<span class="plate" style="${photo ? `background-image:url('${esc(photo)}')` : ''}"></span>`; el.appendChild(document.createTextNode(name)); el.setAttribute('aria-label', name); stage.appendChild(el);
      const it = { el, good, x: Math.random() * Math.max(10, Wd - 100), y: H + 10, v: 75 + Math.random() * 55, dead: false }; el.style.left = it.x + 'px'; items.push(it);
      el.onpointerdown = e => { e.preventDefault(); if (it.dead) return; it.dead = true; el.classList.add('gone'); if (good) { score++; seen.add(d[0]); Snd.sfx('coin'); } else { score--; Snd.sfx('bad'); vib(40); } $('#mgInfo').textContent = t('score') + ' ' + score; setTimeout(() => el.remove(), 300); };
      setTimeout(spawn, 520 + Math.random() * 320); };
    spawn();
    let last = t0; const loop = now => { if (!alive) return; const dt = (now - last) / 1000; last = now; for (const it of items) { if (it.dead) continue; it.y -= it.v * dt; it.el.style.top = it.y + 'px'; if (it.y < -130) { it.dead = true; it.el.remove(); } }
      const left = Math.max(0, 12 - (now - t0) / 1000); btn.textContent = left.toFixed(0); if (left <= 0) { alive = false; finish(); return; } requestAnimationFrame(loop); };
    requestAnimationFrame(loop);
    function finish() {
      const sr = score >= 9 ? 3 : score >= 5 ? 2 : 1; const learned = [...seen].slice(0, 3).map(n => DISHES.find(d => d[0] === n)).filter(Boolean);
      stage.innerHTML = `<div style="position:absolute;inset:0;background:#fffdf8;color:#13232e;padding:16px;text-align:left;overflow:auto"><div style="text-align:center">${starsHtml(sr)}</div><b>${esc(t('score'))} ${score}</b>${learned.map(d => `<p style="margin:8px 0;display:flex;gap:10px;align-items:center"><span style="flex:none;width:48px;height:48px;border-radius:50%;background:#ddd center/cover;background-image:url('${esc(ph[d[4]] || '')}')"></span><span><b>${esc(lang === 'el' ? d[1] : d[0])}</b>: ${esc(lang === 'el' ? d[3] : d[2])}</span></p>`).join('')}</div>`;
      btn.disabled = false; btn.textContent = t('collect'); btn.onclick = () => { MG.hidden = true; res(sr); };
    }
  });
}
async function checkIn(p) {
  const d = dist(P.lat, P.lng, p.lat, p.lng); if (d > .6) return; Snd.init(); Snd.resume();
  const today = new Date().toDateString(), st = P.stamps[p.id];
  if (st && st.day === today) { toast(t('alreadyToday'), '#0e7cc2'); return; }
  closeCard(); if (p.c === 'faith') Snd.sfx('bell'); if (p.c === 'beach') Snd.sfx('splash');
  let img = null; if (p.t || p.wp) { const w = await wikiOne(p.t || p.wp, lang); img = w && w.img; }
  Snd.duck(true);
  const s = p.c === 'taste' ? await mezeRush() : p.c === 'cafe' ? await timingGame({ title: t('coffeeTitle'), info: t('coffeeInfo'), skin: 'coffee' }) : p.c === 'beach' && !img ? await timingGame({ title: t('waveTitle'), info: t('waveInfo'), skin: 'wave' }) : await timingGame({ title: t('snapTitle', { n: nm(p) }), info: t('snapInfo'), img, skin: 'snap' });
  Snd.duck(false);
  const base = st ? 10 : p.cur ? 100 : (p.c === 'taste' || p.c === 'cafe') ? 40 : 60, gain = st ? base + s * 5 : base + s * 20;
  const before = QUESTS.map(q => ({ q, c: questCount(q) }));
  P.stamps[p.id] = { n: p.n, el: p.el || (p.loc && /[Ͱ-Ͽ]/.test(p.loc) ? p.loc : ''), c: p.c, r: p.r || regionOf(p.lat, p.lng), lat: p.lat, lng: p.lng, s: Math.max(s, st ? st.s : 0), t: st ? st.t : Date.now(), day: today, v: (st ? st.v : 0) + 1 };
  P.bucket = P.bucket.filter(x => x !== p.id);
  if (p.c === 'cafe') { P.fuel = Math.min(100, fuelNow() + 25); }
  saveP(); refreshHl(p.id); refreshPlaces();
  const moved = before.map(b => ({ ...b, n: questCount(b.q) })).filter(b => b.n > b.c && !P.badges[b.q.id]);
  let bonus = 0; const done = [];
  for (const b of moved) if (b.n >= b.q.need) { P.badges[b.q.id] = Date.now(); bonus += 250; done.push(b.q); }
  saveP();
  const leveled = addXp(gain + bonus);
  await reward({ p, s, gain, again: !!st, moved, done, bonus, cafe: p.c === 'cafe' });
  if (leveled) await levelUp();
  renderSheet(); openCard(p.id);
}
function questCount(q) { const ss = Object.entries(P.stamps).map(([id, s]) => ({ id, ...s })); if (q.region) return new Set(ss.map(s => s.r)).size; return ss.filter(q.f).length; }

/* ================= rewards ================= */
function confetti(n = 140) {
  const cv = $('#confetti'); cv.hidden = false; const dpr = Math.min(2, devicePixelRatio || 1); cv.width = innerWidth * dpr; cv.height = innerHeight * dpr; const x = cv.getContext('2d'); x.setTransform(dpr, 0, 0, dpr, 0, 0);
  const cols = ['#ffc84a', '#d8553a', '#0e7cc2', '#5d8a2f', '#ff4f9a', '#ffffff']; const ps = Array.from({ length: n }, () => ({ x: innerWidth / 2 + (Math.random() - .5) * 120, y: innerHeight * .35, vx: (Math.random() - .5) * 13, vy: -Math.random() * 13 - 4, r: Math.random() * Math.PI, vr: (Math.random() - .5) * .3, w: 6 + Math.random() * 6, h: 4 + Math.random() * 6, c: cols[Math.floor(Math.random() * cols.length)] }));
  const t0 = performance.now(); Snd.sfx('confetti');
  const loop = now => { x.clearRect(0, 0, innerWidth, innerHeight); for (const p of ps) { p.vy += .32; p.vx *= .99; p.x += p.vx; p.y += p.vy; p.r += p.vr; x.save(); x.translate(p.x, p.y); x.rotate(p.r); x.fillStyle = p.c; x.fillRect(-p.w / 2, -p.h / 2, p.w, p.h); x.restore(); } if (now - t0 < 2600) requestAnimationFrame(loop); else { x.clearRect(0, 0, innerWidth, innerHeight); cv.hidden = true; } };
  requestAnimationFrame(loop);
}
function reward({ p, s, gain, again, moved, done, bonus, cafe }) {
  return new Promise(res => {
    const c = cat(p.c), th = p.t ? thumbs[p.t] : null, w = lang === 'en' ? word() : null, q = moved[0];
    $('#rwBox').innerHTML = `<div class="slam${th ? ' img' : ''}" style="--c:${c.c};${th ? `background-image:url('${esc(th)}')` : ''}">${glyph(p.c)}</div>
    <h2>${esc(again ? t('rewardAgain') : t('reward'))}</h2><p class="lede" style="margin:4px 0">${esc(nm(p))}</p>${starsHtml(s)}
    <div class="xpline">+<span id="rwXp">0</span> XP</div>${cafe ? `<p class="note">${esc(t('coffeeBreak'))}</p>` : ''}
    ${q ? `<div class="q${done.includes(q.q) ? ' done' : ''}" style="text-align:left"><div class="tt"><span>${esc(lang === 'el' ? q.q.nel : q.q.n)}</span><span id="rwQn">${Math.min(q.c, q.q.need)} / ${q.q.need}</span></div><div class="pb"><i id="rwQb" style="width:${Math.min(1, q.c / q.q.need) * 100}%"></i></div>${done.length ? `<small style="color:var(--olive)">${esc(t('questDone'))} +${bonus} XP</small>` : ''}</div>` : ''}
    <div class="fact"><b>${esc(t('didYouKnow'))}</b>${esc(fact())}</div>
    ${w ? `<div class="word">${esc(t('sayGreek'))}: <strong lang="el">${esc(w[0])}</strong> (${esc(w[1])}) · ${esc(w[2])}</div>` : ''}
    <button class="btn hot wide" id="rwGo" style="margin-top:14px">${esc(t('continue'))}</button>`;
    $('#reward').hidden = false; Snd.sfx('stamp'); vib([40, 30, 80]); if (!again) setTimeout(() => confetti(), 250);
    const total = gain + bonus; let shown = 0; const t0 = performance.now() + 500;
    const tick = now => { if ($('#reward').hidden) return; const k = Math.max(0, Math.min(1, (now - t0) / 1100)); const v = Math.round(total * k); if (v !== shown) { if (Math.floor(v / Math.max(1, total / 12)) !== Math.floor(shown / Math.max(1, total / 12))) Snd.sfx('coin'); shown = v; $('#rwXp').textContent = v; } if (k < 1) requestAnimationFrame(tick); else if (q) { $('#rwQb').style.width = Math.min(1, q.n / q.q.need) * 100 + '%'; $('#rwQn').textContent = `${Math.min(q.n, q.q.need)} / ${q.q.need}`; if (done.length) { Snd.sfx('levelup'); confetti(90); } } };
    requestAnimationFrame(tick);
    $('#rwGo').onclick = () => { $('#reward').hidden = true; Snd.sfx('click'); res(); };
  });
}
function levelUp() {
  return new Promise(res => {
    $('#rwBox').innerHTML = `<div class="slam" style="--c:#ffc84a;font-family:var(--disp);font-weight:var(--dw);font-size:64px;color:#13232e">${lvlOf(P.xp)}</div><h2>${esc(t('levelUp'))}</h2><p class="lede">${esc(t('levelNow', { n: lvlOf(P.xp) }))}</p><button class="btn hot wide" id="rwGo">${esc(t('continue'))}</button>`;
    $('#reward').hidden = false; Snd.sfx('levelup'); setTimeout(() => Snd.sfx('cheer'), 500); confetti(200); vib([60, 40, 120]);
    $('#rwGo').onclick = () => { $('#reward').hidden = true; res(); };
  });
}

/* ================= panel ================= */
let curTab = 'explore', sugSkip = 0, showAllQ = false;
document.querySelectorAll('#tabs button').forEach(b => b.onclick = () => { if (curTab === b.dataset.tab) { $('#sheet').classList.toggle('peek'); return; } curTab = b.dataset.tab; document.querySelectorAll('#tabs button').forEach(x => x.setAttribute('aria-selected', x === b)); $('#sheet').classList.toggle('peek', curTab === 'explore'); closeCard(); Snd.init(); Snd.sfx('flip'); renderSheet(); });
$('#grab').onclick = () => { $('#sheet').classList.toggle('peek'); Snd.sfx('click'); };
let searchQ = '';
function suggestion() {
  const f = fuelNow();
  if (f < 10) { const cafes = [...placesById.values()].filter(p => p.c === 'cafe').map(p => ({ p, d: dist(P.lat, P.lng, p.lat, p.lng) })).filter(x => Math.ceil(x.d / 4) <= f).sort((a, b) => a.d - b.d); if (cafes.length) return { ...cafes[0], why: 'fuel' }; }
  const list = PLACES.filter(p => !P.stamps[p.id] && !hiddenG.has(groupOf(p.c))).map(p => ({ p: placesById.get(p.id), d: dist(P.lat, P.lng, p.lat, p.lng) })).filter(x => x.d > .6).sort((a, b) => a.d - b.d);
  const reach = list.filter(x => Math.ceil(x.d / 4) <= f), pool = (reach.length ? reach : list).slice(0, 6);
  return pool.length ? pool[sugSkip % pool.length] : null;
}
const icon = p => { const th = p.t ? thumbs[p.t] : null; return `<span class="ic${th ? ' img' : ''}" style="--c:${cat(p.c).c};${th ? `background-image:url('${esc(th)}')` : ''}">${glyph(p.c)}</span>`; };
const liRow = (p, d) => `<button class="li" data-id="${esc(p.id)}">${icon(p)}<span><b>${esc(nm(p))}</b><small>${esc(lbl(cat(p.c)))}${p.cu ? ' · ' + esc(p.cu) : ''}</small></span><span class="r${P.stamps[p.id] ? ' ok' : ''}">${P.stamps[p.id] ? esc(t('stamped')) : km(d)}</span></button>`;
let rsT = null; const renderSheetSoon = () => { clearTimeout(rsT); rsT = setTimeout(renderSheet, 300); };
function renderSheet() {
  const b = $('#sheetBody'); const reg = REGIONS.find(r => r.id === regionOf(P.lat, P.lng));
  if (curTab === 'explore') {
    const here = [...placesById.values()].map(p => ({ p, d: dist(P.lat, P.lng, p.lat, p.lng) })).filter(x => x.d < .6).sort((a, b2) => a.d - b2.d)[0];
    const canStamp = here && !(P.stamps[here.p.id] && P.stamps[here.p.id].day === new Date().toDateString());
    const sg = suggestion(); const sp = sg && sg.p; const th = sp && sp.t ? thumbs[sp.t] : null;
    const list = (() => { const q = searchQ.toLowerCase(); let l = [...placesById.values()].filter(p => !hiddenG.has(groupOf(p.c))); if (q) l = l.filter(p => [p.n, p.el, p.loc, p.cu].some(v => (v || '').toLowerCase().includes(q))); return l.map(p => ({ p, d: dist(P.lat, P.lng, p.lat, p.lng) })).sort((a, b2) => a.d - b2.d).slice(0, q ? 30 : 10); })();
    const bk = P.bucket.map(id => placesById.get(id)).filter(Boolean);
    b.innerHTML = `<div class="sh">
    ${canStamp ? `<div class="next" style="border-color:var(--terra)">${icon(here.p).replace('class="ic', 'class="im')}<div><small>${esc(t('youreHere'))}</small><b>${esc(nm(here.p))}</b><span class="m">${esc(lbl(cat(here.p.c)))}</span></div></div><div class="nextacts"><button class="btn hot" id="nIn">${esc(t('checkIn'))}</button><button class="btn ghost" id="nLook">${esc(t('look'))}</button></div>`
    : sp ? `<div class="next"><span class="im${th ? ' img' : ''}" style="--c:${cat(sp.c).c};${th ? `background-image:url('${esc(th)}')` : ''}">${glyph(sp.c)}</span><div><small>${esc(sg.why === 'fuel' ? t('coffeeBreak') : t('nextStop'))}</small><b>${esc(nm(sp))}</b><span class="m">${esc(lbl(cat(sp.c)))} · ${km(sg.d)} · ${Math.max(1, Math.ceil(sg.d / 4))} ${esc(t('fuel'))}</span></div></div><div class="nextacts"><button class="btn hot" id="nGo">${esc(t('drive'))}</button><button class="btn ghost" id="nSkip" aria-label="${esc(t('another'))}">↻</button></div>` : ''}
    <div class="more"><div class="search"><input id="sQ" type="search" placeholder="${esc(t('search'))}" value="${esc(searchQ)}" aria-label="${esc(t('search'))}"></div>
    <div class="chips">${Object.entries(GROUPS).map(([k, g]) => `<button data-g="${k}" class="${hiddenG.has(k) ? 'off' : ''}" aria-pressed="${!hiddenG.has(k)}"><i style="--c:${g.c}"></i>${esc(lbl(g))}</button>`).join('')}</div>
    ${bk.length && !searchQ ? `<div class="hd">${esc(t('yourList'))}</div>${bk.slice(0, 5).map(p => liRow(p, dist(P.lat, P.lng, p.lat, p.lng))).join('')}` : ''}
    <div class="hd">${esc(searchQ ? t('results') : t('nearby'))} · ${esc(reg ? lbl(reg) : '')}</div>${list.length ? list.map(x => liRow(x.p, x.d)).join('') : `<p class="note">${esc(t('nothing'))}</p>`}
    <p class="note" style="margin-top:12px">${esc(t('zoomHint'))} ${esc(t('placesFrom', { u: updatedAt ? t('updated', { d: new Date(updatedAt.replace('Z', ':00Z')).toLocaleDateString(lang === 'el' ? 'el-GR' : undefined) }) : '' }))}</p></div></div>`;
    if ($('#nIn')) { $('#nIn').onclick = () => checkIn(here.p); $('#nLook').onclick = () => openCard(here.p.id); }
    if ($('#nGo')) { $('#nGo').onclick = () => driveTo(sp); $('#nSkip').onclick = () => { sugSkip++; Snd.sfx('flip'); renderSheet(); const s2 = suggestion(); if (s2) map.easeTo({ center: [s2.p.lng, s2.p.lat], zoom: Math.min(map.getZoom(), 12), duration: 900 }); }; }
    const qi = $('#sQ'); qi.oninput = () => { searchQ = qi.value; clearTimeout(qi._t); qi._t = setTimeout(() => { renderSheet(); const n = $('#sQ'); n.focus(); n.setSelectionRange(n.value.length, n.value.length); }, 250); };
    b.querySelectorAll('.chips button').forEach(x => x.onclick = () => { const k = x.dataset.g; hiddenG.has(k) ? hiddenG.delete(k) : hiddenG.add(k); store.set('hideg', [...hiddenG]); applyFilter(); Snd.sfx('click'); renderSheet(); });
  } else if (curTab === 'play') {
    const on = onlineList(); const pics = PLACES.filter(p => thumbs[p.t]);
    const art = (k, c, img) => `<span class="art" style="--c:${c};${img ? `background-image:linear-gradient(rgba(0,0,0,.25),rgba(0,0,0,.25)),url('${esc(img)}')` : ''}"><svg viewBox="0 0 24 24">${MODE_ICON[k]}</svg></span>`;
    b.innerHTML = `<div class="sh"><h2>${esc(t('playTitle'))}</h2><p class="sub">${esc(t('playSub'))}</p>
    <div class="mode">${art('guess', '#0e7cc2', pics[3] && thumbs[pics[3].t])}<div><b>${esc(t('guessT'))}</b><small>${esc(t('guessD'))} ${esc(t('best', { n: P.st.gb }))}</small><div class="row"><button class="btn hot" id="gSolo">${esc(t('solo'))}</button><button class="btn ghost" id="gRoom">${esc(t('friends'))}</button></div></div></div>
    <div class="mode">${art('race', '#d8553a', pics[9] && thumbs[pics[9].t])}<div><b>${esc(t('raceT'))}</b><small>${esc(t('raceD'))} ${esc(t('wins', { n: P.st.rw }))}</small><div class="row"><button class="btn hot" id="rSolo">${esc(t('vsBots'))}</button><button class="btn ghost" id="rRoom">${esc(t('friends'))}</button></div></div></div>
    <div class="mode">${art('duel', '#8e5cf0', pics[20] && thumbs[pics[20].t])}<div><b>${esc(t('duelT'))}</b><small>${esc(t('duelD'))} ${esc(t('wins', { n: P.st.dw }))}</small><div class="row"><button class="btn hot" id="dBot">${esc(t('vsBot'))}</button></div></div></div>
    <div class="hd">${esc(t('online', { n: on.length }))}</div>${on.length ? on.map(p => `<div class="pl">${carSVG(p.cc)}<span><b>${esc(p.n)}</b><small>${esc(t('level'))} ${p.lvl}${p.reg ? ' · ' + esc(p.reg) : ''}</small></span><button class="btn sun" data-ch="${esc(p.pid)}">${esc(t('challenge'))}</button></div>`).join('') : `<p class="note">${esc(t('nobodyOnline'))}</p>`}</div>`;
    $('#gSolo').onclick = () => startGuess({ seed: rid(8) }); $('#gRoom').onclick = () => openRoom('guess');
    $('#rSolo').onclick = () => startRace({ seed: rid(8), bots: true }); $('#rRoom').onclick = () => openRoom('race');
    $('#dBot').onclick = () => startDuel({ bot: true, seed: rid(8) });
    b.querySelectorAll('[data-ch]').forEach(x => x.onclick = () => invite(x.dataset.ch));
  } else {
    const regs = new Set(Object.values(P.stamps).map(s => s.r)); const l = lvlOf(P.xp), a = lvlXp(l), bb = lvlXp(l + 1);
    const qs = QUESTS.map(q => ({ q, c: Math.min(q.need, questCount(q)) })); const open = qs.filter(x => !P.badges[x.q.id]).sort((x, y) => y.c / y.q.need - x.c / x.q.need);
    const shownQ = showAllQ ? qs : open.slice(0, 3);
    b.innerHTML = `<div class="sh"><div style="display:flex;gap:12px;align-items:center"><span style="width:72px">${carSVG(P.cc)}</span><div style="flex:1"><h2>${esc(P.n || 'Explorer')}</h2><span class="note">${esc(t('level'))} ${l} · ${P.xp} XP</span><div class="pb"><i style="width:${(P.xp - a) / (bb - a) * 100}%"></i></div></div></div>
    <div class="stats3"><div><b>${Object.keys(P.stamps).length}</b>${esc(t('stamps'))}</div><div><b>${Object.keys(P.badges).length}/${QUESTS.length}</b>${esc(t('quests'))}</div><div><b>${Math.round(P.st.km)}</b>${esc(t('kmDriven'))}</div></div>
    <div class="hd">${esc(t('regions'))}</div><div class="regs">${REGIONS.map(r => `<div class="reg${regs.has(r.id) ? ' got' : ''}">${esc(lbl(r))}</div>`).join('')}</div>
    <div class="hd">${esc(t('quests'))}</div>${shownQ.map(({ q, c }) => `<div class="q${P.badges[q.id] ? ' done' : ''}"><div class="tt"><span>${esc(lang === 'el' ? q.nel : q.n)}</span><span>${c} / ${q.need}</span></div><small>${esc(lang === 'el' ? q.del : q.d)}</small><div class="pb"><i style="width:${c / q.need * 100}%"></i></div></div>`).join('')}
    <button class="btn ghost wide" id="qAll" style="min-height:42px">${esc(showAllQ ? '−' : t('allQuests'))}</button>
    <div class="hd">${esc(t('passportT'))}</div>${Object.keys(P.stamps).length ? `<div class="stamps">${Object.entries(P.stamps).sort((x, y) => y[1].t - x[1].t).slice(0, 30).map(([id, s]) => `<button class="stamp" data-id="${esc(id)}" style="--c:${cat(s.c).c}"><i>${glyph(s.c)}</i>${esc(lang === 'el' && s.el ? s.el : s.n)}</button>`).join('')}</div>` : `<p class="note">${esc(t('noStamps'))}</p>`}
    <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:12px"><button class="btn ghost" id="qBoard">${esc(t('leaderboard'))}</button><button class="btn ghost" id="qEdit">${esc(t('editMe'))}</button></div></div>`;
    $('#qAll').onclick = () => { showAllQ = !showAllQ; renderSheet(); }; $('#qBoard').onclick = openBoard; $('#qEdit').onclick = openOnboard;
  }
  b.querySelectorAll('[data-id]').forEach(x => x.onclick = () => { const p = placesById.get(x.dataset.id); if (p) { map.flyTo({ center: [p.lng, p.lat], zoom: Math.max(map.getZoom(), 13.5), pitch: 60, duration: 1200, essential: true }); setTimeout(() => openCard(p.id), 600); } else if (P.stamps[x.dataset.id]) { const s = P.stamps[x.dataset.id]; map.flyTo({ center: [s.lng, s.lat], zoom: 15, duration: 1200 }); } });
}

/* ================= menu ================= */
let modalKind = '';
function openModal(kind, html) { modalKind = kind; $('#mBody').innerHTML = html; $('#modal').hidden = false; Snd.sfx('open'); }
function closeModal() { $('#modal').hidden = true; modalKind = ''; }
$('#mX').onclick = closeModal; $('#modal').onclick = e => { if (e.target.id === 'modal') closeModal(); };
function openMenu() {
  const seg = (id, opts, cur) => `<div class="seg" id="${id}">${opts.map(([v, l]) => `<button data-v="${v}" class="${v === cur ? 'sel' : ''}">${esc(l)}</button>`).join('')}</div>`;
  openModal('menu', `<h2>${esc(t('menu'))}</h2>
  <div class="mrow"><span>${esc(t('language'))}</span>${seg('mLang', [['en', 'English'], ['el', 'Ελληνικά']], lang)}</div>
  <div class="mrow"><span>${esc(t('music'))}</span>${seg('mMusic', [['1', t('on')], ['0', t('off')]], Snd.on ? '1' : '0')}</div>
  <div class="mrow"><span>${esc(t('sounds'))}</span>${seg('mFx', [['1', t('on')], ['0', t('off')]], Snd.fx ? '1' : '0')}</div>
  <div class="mrow"><span>${esc(t('mapStyle'))}</span>${seg('mStyle', [['real', t('realistic')], ['map', t('mapView')]], mstyle)}</div>
  <div style="display:grid;gap:8px;margin-top:14px"><button class="btn ghost" id="mBoard">${esc(t('leaderboard'))}</button><button class="btn ghost" id="mEdit">${esc(t('editMe'))}</button></div>`);
  $('#mLang').onclick = e => { const v = e.target.closest('button')?.dataset.v; if (v && v !== lang) { changeLang(v); openMenu(); } };
  $('#mMusic').onclick = e => { const v = e.target.closest('button')?.dataset.v; if (v && (v === '1') !== Snd.on) { Snd.toggle(); openMenu(); } };
  $('#mFx').onclick = e => { const v = e.target.closest('button')?.dataset.v; if (v && (v === '1') !== Snd.fx) { Snd.toggleFx(); openMenu(); } };
  $('#mStyle').onclick = e => { const v = e.target.closest('button')?.dataset.v; if (v && v !== mstyle) { setMapStyle(v); openMenu(); } };
  $('#mBoard').onclick = openBoard; $('#mEdit').onclick = () => { closeModal(); openOnboard(); };
}
$('#bMenu').onclick = () => { Snd.init(); openMenu(); };
function changeLang(l) { setLang(l); applyStatic(); hud(); buildHighlights(); refreshPlaces(); closeCard(); renderSheet(); drawGhosts(); }
$('#meChip').onclick = () => { curTab = 'passport'; document.querySelectorAll('#tabs button').forEach(x => x.setAttribute('aria-selected', x.dataset.tab === 'passport')); $('#sheet').classList.remove('peek'); Snd.sfx('flip'); renderSheet(); };

/* ================= networking ================= */
const net = new Net(P.pid, new URLSearchParams(location.hash.slice(1)).get('s') === 'e' ? 'e' : 'h');
let act = 'exploring';
function presence() { if (!P.n) return; net.presence({ n: P.n, cc: P.cc, lvl: lvlOf(P.xp), xp: P.xp, lat: +P.lat.toFixed(4), lng: +P.lng.toFixed(4), b: Math.round(P.b || 0), act }); }
setInterval(presence, 15000);
let pbT = null; function pushBoard() { clearTimeout(pbT); pbT = setTimeout(() => { if (P.n) net.board({ n: P.n, cc: P.cc, xp: P.xp, lvl: lvlOf(P.xp), st: Object.keys(P.stamps).length, b: Object.keys(P.badges).length, dw: P.st.dw, gb: P.st.gb, rw: P.st.rw }); }, 3000); }
function onlineList() { const tt = Date.now(); return [...net.online.values()].filter(p => tt - p.seen < 45000 && str(p.n, 16)).map(p => ({ pid: p.pid, n: str(p.n, 16), cc: col(p.cc), lvl: num(p.lvl, 1, 999, 1), lat: num(p.lat, 34, 36, null), lng: num(p.lng, 32, 35, null), b: num(p.b, 0, 360, 0), reg: lbl(REGIONS.find(r => r.id === regionOf(num(p.lat, 34, 36, 35), num(p.lng, 32, 35, 33))) || { n: '' }) })); }
const ghosts = new Map();
function drawGhosts() {
  const on = onlineList(), keep = new Set();
  for (const p of on) { if (p.lat == null || R) continue; keep.add(p.pid); let g = ghosts.get(p.pid);
    if (!g) { const el = document.createElement('div'); el.className = 'flatcar'; el.innerHTML = flatCar(p.cc); const car = new maplibregl.Marker({ element: el, rotationAlignment: 'map', pitchAlignment: 'map' }).setLngLat([p.lng, p.lat]).addTo(map); const tag = tagMarker(p.n, p.cc).setLngLat([p.lng, p.lat]).addTo(map); tag.getElement().style.pointerEvents = 'auto'; tag.getElement().onclick = () => toast(`${p.n} · ${t('level')} ${p.lvl}`, p.cc, [{ label: t('challenge'), fn: () => invite(p.pid) }]); g = { car, tag }; ghosts.set(p.pid, g); }
    g.car.setLngLat([p.lng, p.lat]).setRotation(p.b); g.tag.setLngLat([p.lng, p.lat]); }
  if (!R) for (const [pid, g] of ghosts) if (!keep.has(pid)) { g.car.remove(); g.tag.remove(); ghosts.delete(pid); }
  $('#onlTxt').textContent = net.live ? t('online', { n: on.length + 1 }) : net.status === 'conn' ? t('connecting') : t('offline');
}
net.on('status', s => { $('#onl').classList.toggle('live', s === 'live'); drawGhosts(); });
net.on('connect', () => { presence(); pushBoard(); if (pendingRoom) { joinRoom(pendingRoom); pendingRoom = null; } });
net.on('online', () => { drawGhosts(); if (curTab === 'play') renderSheetSoon(); });
net.on('lb', () => { if (modalKind === 'board') renderBoard(); });
setInterval(drawGhosts, 10000);

/* leaderboard */
let boardTab = 'xp';
function openBoard() { openModal('board', ''); renderBoard(); }
function renderBoard() {
  const rows = [...net.lb.values()].filter(r => r.pid !== P.pid && str(r.n, 16)).map(r => ({ pid: r.pid, n: str(r.n, 16), cc: col(r.cc), xp: num(r.xp, 0, 1e8), lvl: num(r.lvl, 1, 999, 1), st: num(r.st, 0, 1e5), dw: num(r.dw, 0, 1e5), gb: num(r.gb, 0, 5000), rw: num(r.rw, 0, 1e5) }));
  rows.push({ pid: P.pid, n: P.n || 'You', cc: P.cc, xp: P.xp, lvl: lvlOf(P.xp), st: Object.keys(P.stamps).length, dw: P.st.dw, gb: P.st.gb, rw: P.st.rw, me: 1 });
  const T = { xp: [t('xp'), r => r.xp], st: [t('stamps'), r => r.st], dw: [t('duelWins'), r => r.dw], gb: [t('bestGuess'), r => r.gb], rw: [t('raceWins'), r => r.rw] };
  const f = T[boardTab][1]; rows.sort((a, b) => f(b) - f(a));
  $('#mBody').innerHTML = `<h2>${esc(t('lbT'))}</h2><p class="lede">${esc(t('lbD'))}</p><div class="tabsm">${Object.entries(T).map(([k, v]) => `<button data-k="${k}" class="${k === boardTab ? 'sel' : ''}">${esc(v[0])}</button>`).join('')}</div>
  ${rows.slice(0, 60).map((r, i) => `<div class="lbr${r.me ? ' me' : ''}"><span class="rk">${i + 1}</span>${carSVG(r.cc)}<span><b>${esc(r.n)}${r.me ? ` (${esc(t('you'))})` : ''}</b><small>${esc(t('level'))} ${r.lvl} · ${r.st} ${esc(t('stamps'))}</small></span><span class="v">${f(r)}</span></div>`).join('')}
  ${net.live ? '' : `<p class="note">${esc(t('offlineBoard'))}</p>`}`;
  $('#mBody').querySelectorAll('[data-k]').forEach(b => b.onclick = () => { boardTab = b.dataset.k; Snd.sfx('click'); renderBoard(); });
}

/* friends rooms */
let roomWant = '', pendingRoom = null;
const roomCode = () => Array.from(crypto.getRandomValues(new Uint8Array(4)), b => 'abcdefghjkmnpqrstuvwxyz23456789'[b % 31]).join('');
function joinRoom(code) { code = code.toLowerCase().replace(/[^a-z0-9]/g, '').slice(0, 8); if (code.length < 4) return; if (!net.live) { pendingRoom = code; return; } net.joinRoom(code); roomBeat(); history.replaceState(null, '', '#room=' + code); }
function roomBeat() { if (net.room) net.roomState({ n: P.n, cc: P.cc, lvl: lvlOf(P.xp), ...(raceState || {}) }); }
setInterval(roomBeat, 5000);
function roomMembers() { const tt = Date.now(); const m = [...net.roomPeers.values()].filter(p => tt - p.seen < 20000 && str(p.n, 16)).map(p => ({ pid: p.pid, n: str(p.n, 16), cc: col(p.cc), lvl: num(p.lvl, 1, 999, 1) })); return [{ pid: P.pid, n: P.n, cc: P.cc, lvl: lvlOf(P.xp), me: 1 }, ...m.filter(p => p.pid !== P.pid)]; }
function openRoom(want) { roomWant = want || roomWant; if (!net.room) joinRoom(roomCode()); openModal('room', ''); renderRoom(); }
function renderRoom() {
  if (modalKind !== 'room') return; const ms = roomMembers();
  $('#mBody').innerHTML = `<h2>${esc(t('friendsT'))}</h2><p class="lede">${esc(t('friendsD'))}</p><div class="code">${esc(net.room || pendingRoom || '…')}</div>
  <button class="btn ghost wide" id="rmShare">${esc(t('share'))}</button>
  <label for="rmJoin">${esc(t('joinFriend'))}</label><div style="display:flex;gap:8px"><input type="text" id="rmJoin" maxlength="8" autocapitalize="none" style="flex:1"><button class="btn ghost" id="rmJoinB">${esc(t('join'))}</button></div>
  <div class="hd">${esc(t('inRoom', { n: ms.length }))}</div>${ms.map(p => `<div class="pl">${carSVG(p.cc)}<span><b>${esc(p.n)}${p.me ? ` (${esc(t('you'))})` : ''}</b><small>${esc(t('level'))} ${p.lvl}</small></span><span></span></div>`).join('')}
  ${net.live ? '' : `<p class="note">${esc(t('connecting'))}</p>`}
  <div style="display:grid;gap:8px;margin-top:14px"><button class="btn hot" id="rmGuess">${esc(t('startGuessAll'))}</button><button class="btn" id="rmRace">${esc(t('startRaceAll'))}</button><button class="btn ghost" id="rmLeave">${esc(t('leaveRoom'))}</button></div>`;
  $('#rmShare').onclick = async () => { const url = location.origin + location.pathname + '#room=' + net.room; try { if (navigator.share) { await navigator.share({ title: 'Cyprus Quest', text: 'Cyprus Quest: ' + net.room, url }); return; } } catch (e) { if (e && e.name === 'AbortError') return; } try { await navigator.clipboard.writeText(url); toast(t('linkCopied'), '#ffc84a'); } catch (e) { toast(net.room, '#ffc84a'); } };
  $('#rmJoinB').onclick = () => { const v = $('#rmJoin').value; if (v.trim().length >= 4) { joinRoom(v); renderRoom(); } };
  $('#rmGuess').onclick = () => { const m = net.roomEv({ t: 'gstart', gid: rid(8), seed: rid(8), by: P.n }); closeModal(); if (m) startGuess({ seed: m.seed, room: true, gid: m.gid }); };
  $('#rmRace').onclick = () => { const m = net.roomEv({ t: 'rstart', race: rid(8), seed: rid(8), by: P.n }); closeModal(); if (m) startRace({ seed: m.seed, room: true, race: m.race }); };
  $('#rmLeave').onclick = () => { net.leaveRoom(); history.replaceState(null, '', location.pathname); closeModal(); };
}
net.on('roompeers', () => renderRoom());
net.on('room', m => {
  const by = str(m.by, 16) || '…';
  if (m.t === 'gstart' && okId(m.gid) && okId(m.seed)) { toast(t('started', { n: by }), '#8e5cf0'); if (busy()) return; closeModal(); startGuess({ seed: m.seed, room: true, gid: m.gid }); }
  else if (m.t === 'rstart' && okId(m.race) && okId(m.seed)) { toast(t('started', { n: by }), '#8e5cf0'); if (busy()) return; closeModal(); startRace({ seed: m.seed, room: true, race: m.race }); }
  else if (m.t === 'gans') onGuessAns(m);
  else if (m.t === 'ratk') onRaceAtk(m);
});
const busy = () => !$('#guessOv').hidden || !!R || !$('#duelOv').hidden || driving;

/* ================= Guess the place (satellite, no labels) ================= */
const SAT = o => L.tileLayer(ESRI, { maxZoom: 18, attribution: 'Imagery © Esri, Maxar, Earthstar Geographics', ...o });
let G = null, gmap = null, gTimer = null;
function ensureGmap() { if (gmap) { setTimeout(() => gmap.invalidateSize(), 50); return; } gmap = L.map('gMap', { zoomControl: false, attributionControl: true, minZoom: 7 }); SAT({ maxZoom: 16 }).addTo(gmap); gmap.on('click', e => { if (G && G.open) setGuess(e.latlng); }); }
async function startGuess({ seed, room = false, gid = null }) {
  if (G) return; Snd.init(); act = 'guessing'; presence(); applyStatic();
  const r = rng(seed); const pool = shuffle(r, PLACES.filter(p => !p.nophoto)).slice(0, 9);
  toast(t('loadingPhotos'), '#0e7cc2', null, 1500);
  const info = await wikiInfo(pool.map(p => p.t), lang); const rounds = pool.filter(p => info[p.t] && info[p.t].img).slice(0, 5);
  if (rounds.length < 3) { toast(t('photoFail'), '#d8553a'); act = 'exploring'; return; }
  G = { seed, room, gid, rounds, info, i: -1, total: 0, open: false, layer: null, scores: new Map(), guessMk: null };
  $('#guessOv').hidden = false; Snd.sfx('open'); ensureGmap(); G.layer = L.layerGroup().addTo(gmap); nextGuess(); renderGScores();
}
function setGuess(ll) { if (!G.guessMk) G.guessMk = L.marker(ll, { icon: L.divIcon({ className: '', iconSize: [0, 0], html: `<div class="gpin" style="--c:${P.cc}"></div>` }) }).addTo(G.layer); else G.guessMk.setLatLng(ll); G.pick = ll; const b = $('#gGo'); b.disabled = false; b.textContent = t('guessBtn'); Snd.sfx('tap'); }
function nextGuess() {
  G.i++; if (G.i >= G.rounds.length) return endGuess();
  const p = G.rounds[G.i]; G.layer.clearLayers(); G.guessMk = null; G.pick = null; G.open = true; Snd.sfx('flip');
  gmap.invalidateSize(); gmap.fitBounds([[CYPRUS.s, CYPRUS.w], [CYPRUS.n, CYPRUS.e]]);
  $('#gImg').src = G.info[p.t].img; $('#gCap').textContent = t('whereIs'); $('#gRound').textContent = `${G.i + 1} / ${G.rounds.length}`;
  const b = $('#gGo'); b.disabled = true; b.textContent = t('dropPin'); b.onclick = submitGuess;
  let left = 25; $('#gTimer').textContent = left; clearInterval(gTimer);
  gTimer = setInterval(() => { left--; $('#gTimer').textContent = left; if (left <= 5 && left > 0) Snd.sfx('beep'); if (left <= 0) { clearInterval(gTimer); submitGuess(); } }, 1000);
}
function submitGuess() {
  if (!G || !G.open) return; G.open = false; clearInterval(gTimer); const p = G.rounds[G.i];
  const d = G.pick ? dist(G.pick.lat, G.pick.lng, p.lat, p.lng) : 999, pts = G.pick ? Math.round(1000 * Math.exp(-d / 30)) : 0; G.total += pts; $('#gScore').textContent = G.total;
  L.marker([p.lat, p.lng], { icon: L.divIcon({ className: '', iconSize: [0, 0], html: `<div class="gpin" style="--c:#2fbf71"></div>` }) }).addTo(G.layer);
  if (G.pick) { L.polyline([G.pick, [p.lat, p.lng]], { color: '#ffc84a', weight: 3, dashArray: '6 8' }).addTo(G.layer); gmap.fitBounds(L.latLngBounds([G.pick, [p.lat, p.lng]]).pad(.4), { maxZoom: 11 }); } else gmap.setView([p.lat, p.lng], 10);
  Snd.sfx(pts > 700 ? 'win' : pts > 300 ? 'good' : 'bad'); if (pts > 850) confetti(60);
  const ex = (G.info[p.t].ex || '').split('. ')[0];
  $('#gCap').innerHTML = `<b style="font-size:20px">${esc(nm(placesById.get(p.id)))}</b> · ${esc(G.pick ? t('away', { d: km(d) }) : t('noGuess'))} · +${pts}<br><span style="font-weight:600">${esc(ex)}${ex && !/[.!?]$/.test(ex) ? '.' : ''}</span>`;
  if (G.room) { net.roomEv({ t: 'gans', gid: G.gid, r: G.i, pts, total: G.total, n: P.n, cc: P.cc, lat: G.pick ? +G.pick.lat.toFixed(3) : null, lng: G.pick ? +G.pick.lng.toFixed(3) : null }); G.scores.set(P.pid, { n: P.n, cc: P.cc, total: G.total, r: G.i }); renderGScores(); }
  for (const [pid, s] of G.scores) if (pid !== P.pid && s.r === G.i && s.lat != null) L.marker([s.lat, s.lng], { icon: L.divIcon({ className: '', iconSize: [0, 0], html: `<div class="gpin" style="--c:${s.cc}"></div>` }) }).addTo(G.layer);
  const b = $('#gGo'); b.disabled = false; b.textContent = G.i + 1 < G.rounds.length ? t('nextPhoto') : t('seeResults'); b.onclick = nextGuess;
}
function onGuessAns(m) { if (!G || !G.room || m.gid !== G.gid) return; const pid = okId(m.from); if (!pid) return; G.scores.set(pid, { n: str(m.n, 16) || '…', cc: col(m.cc), total: num(m.total, 0, 5000), r: num(m.r, 0, 9), lat: num(m.lat, 34, 36, null), lng: num(m.lng, 32, 35, null) }); renderGScores(); }
function renderGScores() { const el = $('#gScores'); if (!G || !G.room) { el.innerHTML = ''; return; } el.innerHTML = [...G.scores.values()].sort((a, b) => b.total - a.total).map((s, i) => `<span style="border-left:4px solid ${s.cc}">${i + 1}. ${esc(s.n)} ${s.total}</span>`).join(''); }
function endGuess() {
  const g = G, isBest = g.total > P.st.gb, xp = Math.round(g.total / 25); P.st.gb = Math.max(P.st.gb, g.total); P.st.gp++; for (const p of g.rounds) P.seen[p.id] = 1; saveP(); const leveled = addXp(xp);
  closeGuess(); Snd.sfx(isBest ? 'cheer' : 'win'); if (isBest) confetti();
  const arr = g.room ? [...g.scores.values()].sort((a, b) => b.total - a.total) : [];
  openModal('gres', `<h2>${esc(t('points', { n: g.total }))}</h2><p class="lede">${isBest ? esc(t('newBest')) + ' ' : ''}+${xp} XP</p>
  ${arr.length > 1 ? `<div class="hd">${esc(t('roomResults'))}</div>${arr.map((s, i) => `<div class="pl"><span class="rk">${i + 1}</span><span><b>${esc(s.n)}</b></span><span style="font-family:var(--disp);color:var(--terra);font-size:20px">${s.total}</span></div>`).join('')}` : ''}
  <div class="hd">${esc(t('thePlaces'))}</div>${g.rounds.map(p => liRow(placesById.get(p.id), dist(P.lat, P.lng, p.lat, p.lng))).join('')}
  <button class="btn hot wide" id="grAgain" style="margin-top:12px">${esc(t('playAgain'))}</button>`);
  $('#mBody').querySelectorAll('[data-id]').forEach(x => x.onclick = () => { closeModal(); const p = placesById.get(x.dataset.id); map.flyTo({ center: [p.lng, p.lat], zoom: 13.5, pitch: 60, essential: true }); setTimeout(() => openCard(p.id), 700); });
  $('#grAgain').onclick = () => { closeModal(); if (g.room) openRoom('guess'); else startGuess({ seed: rid(8) }); };
  if (leveled) setTimeout(levelUp, 900);
}
function closeGuess() { clearInterval(gTimer); G = null; $('#guessOv').hidden = true; act = 'exploring'; presence(); }
$('#gX').onclick = closeGuess;

/* ================= Road trip race, on the 3D map ================= */
let R = null, raceState = null;
function makeRoute(seed) {
  const r = rng(seed); const towns = PLACES.filter(p => p.c === 'town'); let a, b, n = 0;
  do { a = pick(r, towns); b = pick(r, towns); n++; } while (n < 80 && (a === b || dist(a.lat, a.lng, b.lat, b.lng) < 35 || dist(a.lat, a.lng, b.lat, b.lng) > 140));
  const wps = []; const used = new Set([a.id, b.id]);
  for (const f of [.25, .5, .75]) { const lat = a.lat + (b.lat - a.lat) * f, lng = a.lng + (b.lng - a.lng) * f; let best = null, bd = 22; for (const p of PLACES) { if (used.has(p.id) || p.c === 'town' || p.nophoto) continue; const d = dist(lat, lng, p.lat, p.lng); if (d < bd) { bd = d; best = p; } } if (best) { used.add(best.id); wps.push(best); } }
  const pts = [a, ...wps, b].map(p => [p.lng, p.lat]); const cum = [0]; for (let i = 1; i < pts.length; i++) cum.push(cum[i - 1] + dist(pts[i - 1][1], pts[i - 1][0], pts[i][1], pts[i][0]));
  const len = cum[cum.length - 1]; return { a, b, wps, pts, cum, len, wpAt: wps.map((w, i) => cum[i + 1] / len) };
}
function posAt(rt, s) { const d = Math.max(0, Math.min(1, s)) * rt.len; let i = 1; while (i < rt.cum.length - 1 && rt.cum[i] < d) i++; const k = (d - rt.cum[i - 1]) / ((rt.cum[i] - rt.cum[i - 1]) || 1); const A = rt.pts[i - 1], B = rt.pts[i]; return { lng: A[0] + (B[0] - A[0]) * k, lat: A[1] + (B[1] - A[1]) * k, b: brg(A, B) }; }
const BOTS = [['Grandma’s Lada', 'Η Λάντα της γιαγιάς', '#ff4f9a'], ['Halloumi Express', 'Χαλλούμι Εξπρές', '#ffc84a'], ['Goat Taxi', 'Κατσικο-Ταξί', '#8e5cf0']];
function raceMode(on) {
  document.body.classList.toggle('racing', on); closeCard();
  for (const m of hlMk.values()) m.getElement().style.display = on ? 'none' : '';
  meEl.style.display = on ? 'none' : ''; for (const g of ghosts.values()) { g.car.getElement().style.display = on ? 'none' : ''; g.tag.getElement().style.display = on ? 'none' : ''; }
  if (mapReady) { map.setLayoutProperty('places-dot', 'visibility', on ? 'none' : 'visible'); map.setLayoutProperty('places-label', 'visibility', on ? 'none' : 'visible'); }
  for (const h of ['dragPan', 'scrollZoom', 'touchZoomRotate', 'dragRotate', 'doubleClickZoom', 'keyboard']) if (map[h]) on ? map[h].disable() : map[h].enable();
}
async function startRace({ seed, bots = false, room = false, race = null }) {
  if (R || driving) return; Snd.init(); act = 'racing'; presence();
  const rt = makeRoute(seed); const info = await wikiInfo(rt.wps.map(w => w.t), lang);
  R = { rt, info, room, race, prog: 0, heat: 0, stall: 0, block: null, fin: 0, t0: 0, started: false, done: false, goats: 1, nextHaz: 0, passedWp: new Set(), cb: 0, extra: [], bots: bots ? BOTS.map(([n, ne, c], i) => ({ id: 'bot' + i, n: lang === 'el' ? ne : n, cc: c, prog: 0, v: 1 / (30 + i * 4 + Math.random() * 6), slow: 0, fin: 0 })) : [], mk: new Map(), lane: new Map() };
  raceState = room ? { race, p: 0, fin: 0 } : null;
  raceMode(true); $('#raceHud').hidden = false; $('#rTitle').textContent = `${nm(rt.a)} → ${nm(rt.b)}`; $('#rInfo').textContent = t('raceHelp');
  if (mapReady) map.getSource('route').setData({ type: 'Feature', geometry: { type: 'LineString', coordinates: rt.pts } });
  for (const w of [rt.a, ...rt.wps, rt.b]) { const el = document.createElement('div'); el.className = 'hl'; el.style.setProperty('--c', cat(w.c).c); el.innerHTML = hlHtml(placesById.get(w.id)); el.querySelector('.lb').style.display = 'block'; R.extra.push(new maplibregl.Marker({ element: el, anchor: 'bottom' }).setLngLat([w.lng, w.lat]).addTo(map)); }
  renderItems(); $('#rGas').disabled = true; $('#rAlert').hidden = true;
  const b0 = brg(rt.pts[0], rt.pts[1]); R.cb = b0;
  map.fitBounds([[Math.min(...rt.pts.map(p => p[0])), Math.min(...rt.pts.map(p => p[1]))], [Math.max(...rt.pts.map(p => p[0])), Math.max(...rt.pts.map(p => p[1]))]], { padding: 70, pitch: 45, bearing: b0, duration: 1600 });
  await sleep(1800); if (!R) return;
  map.flyTo({ center: rt.pts[0], zoom: 12.6, pitch: 64, bearing: b0, duration: 1500, essential: true });
  const big = $('#rBig'); for (const s of ['3', '2', '1']) { big.textContent = s; Snd.sfx('beep'); await sleep(700); if (!R) return; }
  big.textContent = t('go'); Snd.sfx('go'); Snd.sfx('start'); Snd.intense(true); setTimeout(() => { if (big.textContent === t('go')) big.textContent = ''; }, 700);
  document.querySelector('.maplibregl-ctrl-attrib')?.classList.remove('maplibregl-compact-show');
  R.started = true; R.t0 = performance.now(); R.nextHaz = R.t0 + 6000 + Math.random() * 3000; R.last = R.t0; R.botAtk = R.t0 + 15000 + Math.random() * 10000; $('#rGas').disabled = false; $('#rInfo').textContent = t('raceHelp');
  requestAnimationFrame(raceLoop);
}
function racers() {
  const list = [{ id: P.pid, n: P.n || 'You', cc: P.cc, prog: R.prog, fin: R.fin, me: 1 }, ...R.bots.map(b => ({ id: b.id, n: b.n, cc: b.cc, prog: b.prog, fin: b.fin, bot: 1 }))];
  if (R.room) { const tt = Date.now(); for (const p of net.roomPeers.values()) if (p.race === R.race && p.pid !== P.pid && tt - p.seen < 15000) list.push({ id: p.pid, n: str(p.n, 16) || '…', cc: col(p.cc), prog: num(p.p, 0, 1), fin: num(p.fin, 0, 1e6) }); }
  return list.sort((a, b) => (a.fin && b.fin) ? a.fin - b.fin : a.fin ? -1 : b.fin ? 1 : b.prog - a.prog);
}
function renderItems() { $('#rItems').innerHTML = `<button id="rGoat" ${R.goats ? '' : 'disabled'}>${esc(t('throwGoats', { n: R.goats }))}</button>`; $('#rGoat').onclick = raceAttack; }
function raceAttack() {
  if (!R || !R.started || R.done || !R.goats) return; const list = racers(); const myI = list.findIndex(x => x.me);
  const tgt = myI > 0 ? list[myI - 1] : list[1]; if (!tgt || tgt.fin) { toast(t('nobodyHit'), '#ffc84a'); return; }
  R.goats--; renderItems(); Snd.sfx('baa');
  if (tgt.bot) { const b = R.bots.find(x => x.id === tgt.id); b.slow = performance.now() + 3500; toast(t('goatsHit', { n: b.n }), P.cc, null, 2000); }
  else { net.roomEv({ t: 'ratk', race: R.race, to: tgt.id, w: 'goat', n: P.n, cc: P.cc }); toast(t('goatsHit', { n: tgt.n }), P.cc, null, 2000); }
}
function onRaceAtk(m) { if (!R || !R.room || m.race !== R.race || m.to !== P.pid || R.done) return; goatsAhead(str(m.n, 16) || '…'); }
function goatsAhead(by) { if (!R || R.fin) return; vib([150, 60, 150]); Snd.sfx('baa'); R.block = { kind: 'goat', need: 3 }; showAlert(`<b>${esc(t('goatsRoad'))}</b>${GOAT.replace('<svg', '<svg style="width:120px;height:96px"')}<p>${by ? esc(by) + ' · ' : ''}${esc(t('honk3'))}</p><button class="btn sun wide" id="raHonk">${esc(t('honk'))} (3)</button>`); $('#raHonk').onclick = honk; }
function honk() { if (!R || !R.block) return; R.block.need--; Snd.sfx('horn'); vib(20); const b = $('#raHonk'); if (R.block.need <= 0) { R.block = null; $('#rAlert').hidden = true; Snd.sfx('baa'); } else if (b) b.textContent = `${t('honk')} (${R.block.need})`; }
function showAlert(html) { const a = $('#rAlert'); a.innerHTML = html; a.hidden = false; }
function hairpin() {
  R.block = { kind: 'turn', t0: performance.now(), zs: .25 + Math.random() * .45 };
  showAlert(`<b>${esc(t('hairpin'))}</b><p>${esc(t('brakeZone'))}</p><div class="meter"><div class="z" style="left:${R.block.zs * 100}%;width:20%"></div><div class="n" id="raN" style="background:#13232e"></div></div><button class="btn hot wide" id="raBrake">${esc(t('brake'))}</button>`);
  $('#raBrake').onclick = () => { if (!R || !R.block || R.block.kind !== 'turn') return; const ok = R.block.pos >= R.block.zs && R.block.pos <= R.block.zs + .2; R.block = null; $('#rAlert').hidden = true; if (ok) { Snd.sfx('good'); R.prog += .012; toast(t('perfectTurn'), '#2fbf71', null, 1400); } else { Snd.sfx('bad'); R.stall = performance.now() + 1200; R.prog = Math.max(0, R.prog - .01); toast(t('spunOut'), '#d8553a', null, 1400); } };
}
function snapPrompt(w) {
  const img = R.info[w.t] && R.info[w.t].img; R.block = { kind: 'snap', until: performance.now() + 2600, w };
  showAlert(`${img ? `<img src="${esc(img)}" alt="">` : ''}<b>${esc(nm(placesById.get(w.id)))}</b><p>${esc(t('snapQuick'))}</p><button class="btn sun wide" id="raSnap">${esc(t('btnSnap'))}</button>`);
  $('#raSnap').onclick = () => { if (!R || !R.block || R.block.kind !== 'snap') return; R.block = null; $('#rAlert').hidden = true; Snd.sfx('snap'); R.prog += .03; P.seen[w.id] = 1; saveP(); R.goats++; renderItems(); toast(t('throwGoats', { n: R.goats }), '#2fbf71', null, 1500); };
}
let lastPub = 0;
function raceLoop(now) {
  if (!R || R.done) return; const dt = Math.min(.1, (now - R.last) / 1000); R.last = now;
  R.heat = Math.max(0, R.heat - 38 * dt); $('#rHeat i').style.width = R.heat + '%';
  if (R.block && R.block.kind === 'turn') { const tt = (now - R.block.t0) / 1000; R.block.pos = (Math.sin(tt * 3.2) + 1) / 2; const n = $('#raN'); if (n) n.style.left = R.block.pos * 100 + '%'; if (tt > 5) { R.block = null; $('#rAlert').hidden = true; R.stall = now + 1200; toast(t('tooSlowBend'), '#d8553a', null, 1400); } }
  if (R.block && R.block.kind === 'snap' && now > R.block.until) { R.block = null; $('#rAlert').hidden = true; }
  if (!R.block && now > R.nextHaz && !R.fin) { R.nextHaz = now + 8000 + Math.random() * 5000; Math.random() < .55 ? hairpin() : goatsAhead(''); }
  R.rt.wpAt.forEach((f, i) => { if (R.prog >= f && !R.passedWp.has(i) && !R.fin) { R.passedWp.add(i); if (!R.block) snapPrompt(R.rt.wps[i]); } });
  for (const b of R.bots) { if (b.fin) continue; const slow = now < b.slow ? .15 : 1; b.prog = Math.min(1, b.prog + b.v * slow * dt * (.85 + Math.random() * .3)); if (b.prog >= 1) b.fin = now - R.t0 + Math.random(); }
  if (R.bots.length && now > R.botAtk && !R.fin) { R.botAtk = now + 18000 + Math.random() * 12000; if (!R.block) goatsAhead(pick(Math.random, R.bots).n); }
  const list = racers();
  for (const x of list) { const p = posAt(R.rt, x.prog); if (!R.lane.has(x.id)) R.lane.set(x.id, R.lane.size); const ln = R.lane.get(x.id), off = ((ln % 4) - 1.5) * .45 * (1 - Math.min(1, x.prog * 6) * .6), pr = (p.b + 90) * Math.PI / 180; p.lat += off * Math.cos(pr) / 111; p.lng += off * Math.sin(pr) / (111 * Math.cos(p.lat * Math.PI / 180)); let o = R.mk.get(x.id); if (!o) { const el = document.createElement('div'); el.className = 'flatcar' + (x.me ? ' me' : ''); el.innerHTML = flatCar(x.cc); o = { car: new maplibregl.Marker({ element: el, rotationAlignment: 'map', pitchAlignment: 'map' }).setLngLat([p.lng, p.lat]).addTo(map), tag: tagMarker(x.n, x.cc, x.me).setLngLat([p.lng, p.lat]).addTo(map) }; R.mk.set(x.id, o); } o.car.setLngLat([p.lng, p.lat]).setRotation(p.b); o.tag.setLngLat([p.lng, p.lat]);
    if (x.me) { R.cb = angLerp(R.cb, p.b, .05); map.jumpTo({ center: [p.lng, p.lat], bearing: R.cb, pitch: 64, zoom: 12.6 }); } }
  const myI = list.findIndex(x => x.me); if (now - (R.lastStand || 0) > 250) { R.lastStand = now; $('#rPos').textContent = `${ordinal(myI + 1)} / ${list.length}`;
  $('#rStand').innerHTML = list.map((x, i) => `<div><i style="background:${x.cc}"></i>${i + 1}. ${esc(x.n)} ${x.fin ? '✓' : Math.round(x.prog * 100) + '%'}</div>`).join(''); }
  $('#rGas').disabled = !!R.block || now < R.stall || !!R.fin;
  if (!R.fin) $('#rInfo').textContent = now < R.stall ? t('stalled') : R.heat > 90 ? t('tooHot') : R.heat > 60 ? t('turbo') : `${km(R.prog * R.rt.len)} / ${km(R.rt.len)}`;
  if (R.room && now - lastPub > 250) { lastPub = now; raceState = { race: R.race, p: +R.prog.toFixed(4), fin: R.fin ? Math.round(R.fin) : 0 }; roomBeat(); }
  if (R.prog >= 1 && !R.fin) { R.fin = now - R.t0; raceState = R.room ? { race: R.race, p: 1, fin: Math.round(R.fin) } : null; roomBeat(); Snd.sfx('cheer'); $('#rBig').textContent = t('finish'); }
  if (R.fin && (list.every(x => x.fin) || now - R.t0 > R.fin + (R.room ? 20000 : 6000))) return endRace(list);
  const others = list.filter(x => !x.me);
  if (!R.fin && others.length && others.every(x => x.fin)) { if (!R.allIn) { R.allIn = now; toast(t('lastCall'), '#d8553a', null, 3000); } else if (now - R.allIn > (R.room ? 20000 : 12000)) return endRace(list); }
  requestAnimationFrame(raceLoop);
}
$('#rGas').addEventListener('pointerdown', e => { e.preventDefault(); if (!R || !R.started || R.done || R.block || R.fin || performance.now() < R.stall) return; R.heat += 7; let k = 1 / 210; if (R.heat > 60 && R.heat <= 90) k *= 1.6; if (R.heat > 100) { R.heat = 50; R.stall = performance.now() + 1800; Snd.sfx('bad'); vib(80); toast(t('overheated'), '#d8553a', null, 1400); return; } R.prog = Math.min(1, R.prog + k); Snd.sfx('engine'); const b = $('#rGas'); b.classList.add('pop'); setTimeout(() => b.classList.remove('pop'), 60); });
function endRace(list) {
  const rr = R; const pos = list.findIndex(x => x.me) + 1; const xp = [0, 150, 90, 60, 40][pos] || 30;
  P.st.rp++; if (pos === 1) P.st.rw++; saveP(); const leveled = addXp(xp); closeRace();
  if (pos === 1) { Snd.sfx('cheer'); confetti(); } else Snd.sfx('lose');
  openModal('rres', `<h2>${esc(pos === 1 ? t('youWon') : t('youCame', { n: ordinal(pos) }))}</h2><p class="lede">${esc(nm(rr.rt.a))} → ${esc(nm(rr.rt.b))} · ${km(rr.rt.len)} · +${xp} XP</p>
  ${list.map((x, i) => `<div class="pl"><span class="rk">${i + 1}</span><span><b>${esc(x.n)}${x.me ? ` (${esc(t('you'))})` : ''}</b><small>${x.fin ? (x.fin / 1000).toFixed(1) + ' s' : esc(t('stillDriving'))}</small></span><span></span></div>`).join('')}
  <div class="hd">${esc(t('sightsOnWay'))}</div>${rr.rt.wps.map(p => liRow(placesById.get(p.id), dist(P.lat, P.lng, p.lat, p.lng))).join('')}
  <button class="btn hot wide" id="rrAgain" style="margin-top:12px">${esc(t('raceAgain'))}</button>`);
  $('#mBody').querySelectorAll('[data-id]').forEach(x => x.onclick = () => { closeModal(); const p = placesById.get(x.dataset.id); map.flyTo({ center: [p.lng, p.lat], zoom: 13.5, pitch: 60, essential: true }); setTimeout(() => openCard(p.id), 700); });
  $('#rrAgain').onclick = () => { closeModal(); if (rr.room) openRoom('race'); else startRace({ seed: rid(8), bots: true }); };
  if (leveled) setTimeout(levelUp, 900);
}
function closeRace() {
  if (!R) return; R.done = true; for (const o of R.mk.values()) { o.car.remove(); o.tag.remove(); } for (const m of R.extra) m.remove();
  if (mapReady) map.getSource('route').setData({ type: 'FeatureCollection', features: [] });
  R = null; raceState = null; $('#raceHud').hidden = true; $('#rBig').textContent = ''; Snd.intense(false); raceMode(false); act = 'exploring'; presence(); drawGhosts();
  map.flyTo({ center: [P.lng, P.lat], zoom: 13, pitch: 58, bearing: P.b || 0, duration: 1500, essential: true });
}
$('#rX').onclick = closeRace;

/* ================= Duels ================= */
let D = null, D_last = null, D_wait = null, dmap = null;
const invites = new Map();
function invite(pid) {
  if (!net.live) return toast(t('connecting'), '#d8553a'); if (busy()) return;
  const p = onlineList().find(x => x.pid === pid); if (!p) return;
  const did = rid(8); invites.set(did, { pid, n: p.n, cc: p.cc }); net.dm(pid, { t: 'inv', did, n: P.n, cc: P.cc, lvl: lvlOf(P.xp) });
  toast(t('challengeSent', { n: p.n }), p.cc, null, 6000);
  setTimeout(() => { if (invites.has(did)) { invites.delete(did); toast(t('noAnswer', { n: p.n }), '#5b6b75'); } }, 25000);
}
net.on('dm', m => {
  const from = okId(m.from); if (!from) return; const n = str(m.n, 16) || '…', cc = col(m.cc), did = okId(m.did); if (!did) return;
  if (m.t === 'inv') {
    if (busy()) { net.dm(from, { t: 'busy', did }); return; } Snd.sfx('horn'); vib([100, 50, 100]);
    toast(t('challengesYou', { n }), cc, [{ label: t('accept'), fn: () => { net.dm(from, { t: 'acc', did, n: P.n, cc: P.cc }); D_wait = { did, from, n, cc }; } }, { label: t('noThanks'), fn: () => net.dm(from, { t: 'dec', did }) }], 15000);
  } else if (m.t === 'acc' && invites.has(did)) { const iv = invites.get(did); invites.delete(did); const seed = rid(8); net.dm(from, { t: 'dstart', did, seed, n: P.n, cc: P.cc }); startDuel({ did, seed, opp: { pid: from, n: iv.n, cc: iv.cc } }); }
  else if (m.t === 'dec' && invites.has(did)) { invites.delete(did); toast(t('declined', { n }), '#5b6b75'); }
  else if (m.t === 'busy' && invites.has(did)) { invites.delete(did); toast(t('busy'), '#5b6b75'); }
  else if (m.t === 'dstart' && D_wait && D_wait.did === did) { const w = D_wait; D_wait = null; if (okId(m.seed)) startDuel({ did, seed: m.seed, opp: { pid: from, n: w.n, cc: w.cc } }); }
  else if (m.t === 'dans' && D && D.did === did) { D.oppAns[num(m.r, 0, 2)] = { v: num(m.v, -1, 1e6), ms: num(m.ms, 0, 1e6) }; }
  else if (m.t === 'dquit' && D && D.did === did) { toast(t('leftDuel', { n: D.opp.n }), '#5b6b75'); closeDuel(false); addXp(20); }
});
async function startDuel({ bot = false, seed, did = null, opp = null }) {
  if (D || driving || R) return; Snd.init(); act = 'duel'; presence();
  const r = rng(seed); const pinP = pick(r, PLACES); let A, B, n = 0; do { A = pick(r, PLACES); B = pick(r, PLACES); n++; } while (n < 50 && (A === B || dist(A.lat, A.lng, B.lat, B.lng) < 20)); const dir = pick(r, ['north', 'south', 'east', 'west']);
  D = { bot, did, seed, opp: opp || { n: t('vsBot'), cc: '#5d8a2f' }, me: 0, op: 0, oppAns: [], pinP, A, B, dir };
  $('#duelOv').hidden = false; Snd.sfx('open'); $('#dMeCar').innerHTML = carSVG(P.cc); $('#dMeN').textContent = P.n || 'You'; $('#dOpCar').innerHTML = carSVG(D.opp.cc); $('#dOpN').textContent = D.opp.n; $('#dMeS').textContent = 0; $('#dOpS').textContent = 0; $('#dTitle').textContent = t('duelT');
  for (let i = 0; i < 3; i++) { if (!D) return; $('#dRound').textContent = t('roundOf', { a: i + 1 }); const mine = await [roundPin, roundCompass, roundTap][i](); if (!D) return;
    if (!bot) net.dm(D.opp.pid, { t: 'dans', did, r: i, v: mine.v, ms: mine.ms });
    const op = await oppAnswer(i); if (!D) return;
    const better = i === 0 ? Math.sign(op.v - mine.v) : i === 1 ? (mine.v !== op.v ? (mine.v > op.v ? 1 : -1) : mine.v ? (mine.ms < op.ms ? 1 : -1) : 0) : Math.sign(mine.v - op.v);
    if (better > 0) D.me++; else if (better < 0) D.op++; $('#dMeS').textContent = D.me; $('#dOpS').textContent = D.op;
    const desc = i === 0 ? `${km(mine.v)} · ${D.opp.n}: ${op.v >= 999 ? '—' : km(op.v)}` : i === 1 ? `${t(mine.v ? 'right' : 'wrong')} · ${D.opp.n}: ${t(op.v ? 'right' : 'wrong')}` : `${t('taps', { n: mine.v })} · ${D.opp.n}: ${op.v}`;
    $('#dMsg').textContent = (better > 0 ? t('youRound') : better < 0 ? t('theyRound', { n: D.opp.n }) : t('draw')) + ' ' + desc; Snd.sfx(better > 0 ? 'good' : better < 0 ? 'bad' : 'beep'); await sleep(2600); }
  if (!D) return; const won = D.me > D.op, draw = D.me === D.op, o = D.opp.n, xp = won ? (bot ? 60 : 120) : draw ? 40 : 25;
  if (!bot) { if (won) P.st.dw++; else if (!draw) P.st.dl++; } saveP(); const leveled = addXp(xp);
  closeDuel(false); if (won) { Snd.sfx('cheer'); confetti(); } else Snd.sfx('lose');
  openModal('dres', `<h2>${esc(won ? t('duelWon') : draw ? t('duelDraw') : t('duelLost', { n: o }))}</h2><p class="lede">${D_last.me} : ${D_last.op} · ${esc(o)} · +${xp} XP</p>${[D_last.pinP, D_last.A, D_last.B].map(p => liRow(placesById.get(p.id), dist(P.lat, P.lng, p.lat, p.lng))).join('')}`);
  $('#mBody').querySelectorAll('[data-id]').forEach(x => x.onclick = () => { closeModal(); const p = placesById.get(x.dataset.id); map.flyTo({ center: [p.lng, p.lat], zoom: 13.5, pitch: 60, essential: true }); setTimeout(() => openCard(p.id), 700); });
  if (leveled) setTimeout(levelUp, 900);
}
async function oppAnswer(i) {
  if (D.bot) { await sleep(400 + Math.random() * 900); return i === 0 ? { v: 4 + Math.random() * 45 } : i === 1 ? { v: Math.random() < .7 ? 1 : 0, ms: 1500 + Math.random() * 3500 } : { v: 32 + Math.floor(Math.random() * 30) }; }
  const t0 = Date.now(); while (D && !D.oppAns[i] && Date.now() - t0 < 30000) { $('#dMsg').textContent = t('waitingFor', { n: D.opp.n }); await sleep(250); }
  return D && D.oppAns[i] ? D.oppAns[i] : { v: i === 0 ? 999 : 0, ms: 99999 };
}
function dTimer(sec, onEnd) { let left = sec; $('#dTimer').textContent = left + 's'; const iv = setInterval(() => { left--; $('#dTimer').textContent = Math.max(0, left) + 's'; if (left <= 3 && left > 0) Snd.sfx('beep'); if (left <= 0) { clearInterval(iv); onEnd(); } }, 1000); return () => clearInterval(iv); }
function roundPin() {
  return new Promise(res => {
    const p = D.pinP; $('#dStage').innerHTML = `<div id="dQ">${esc(t('pinIt', { n: nm(placesById.get(p.id)) }))}</div><div id="dMap"></div>`;
    $('#dFoot').innerHTML = `<span id="dMsg" style="flex:1">${esc(t('tapMap'))}</span><button class="btn hot" id="dLock" disabled>${esc(t('lockIn'))}</button>`;
    if (dmap) { dmap.remove(); dmap = null; } dmap = L.map('dMap', { zoomControl: false, attributionControl: true, minZoom: 7 }); SAT({ maxZoom: 15 }).addTo(dmap); dmap.fitBounds([[CYPRUS.s, CYPRUS.w], [CYPRUS.n, CYPRUS.e]]);
    let mk = null, pk = null, done = false; const t0 = Date.now();
    dmap.on('click', e => { if (done) return; pk = e.latlng; if (!mk) mk = L.marker(pk, { icon: L.divIcon({ className: '', iconSize: [0, 0], html: `<div class="gpin" style="--c:${P.cc}"></div>` }) }).addTo(dmap); else mk.setLatLng(pk); $('#dLock').disabled = false; Snd.sfx('tap'); });
    const fin = () => { if (done) return; done = true; stop(); const d = pk ? dist(pk.lat, pk.lng, p.lat, p.lng) : 999; L.marker([p.lat, p.lng], { icon: L.divIcon({ className: '', iconSize: [0, 0], html: '<div class="gpin" style="--c:#2fbf71"></div>' }) }).addTo(dmap); if (pk) L.polyline([pk, [p.lat, p.lng]], { color: '#ffc84a', dashArray: '6 8' }).addTo(dmap); $('#dFoot').innerHTML = '<span id="dMsg" style="flex:1"></span>'; res({ v: +d.toFixed(2), ms: Date.now() - t0 }); };
    const stop = dTimer(20, fin); $('#dLock').onclick = fin;
  });
}
function roundCompass() {
  return new Promise(res => {
    const { A, B, dir } = D; const correct = dir === 'north' ? (A.lat > B.lat ? 0 : 1) : dir === 'south' ? (A.lat < B.lat ? 0 : 1) : dir === 'east' ? (A.lng > B.lng ? 0 : 1) : (A.lng < B.lng ? 0 : 1);
    $('#dStage').innerHTML = `<div id="dQ">${esc(t('compassQ', { d: t(dir) }))}</div><div id="dOpts"><button data-i="0">${esc(nm(placesById.get(A.id)))}</button><button data-i="1">${esc(nm(placesById.get(B.id)))}</button></div>`;
    $('#dFoot').innerHTML = `<span id="dMsg">${esc(t('fastestRight'))}</span>`; const t0 = Date.now(); let done = false;
    const fin = i => { if (done) return; done = true; stop(); const btns = $('#dStage').querySelectorAll('[data-i]'); btns[correct].classList.add('ok'); if (i != null && i !== correct) btns[i].classList.add('no'); Snd.sfx(i === correct ? 'good' : 'bad'); res({ v: i === correct ? 1 : 0, ms: Date.now() - t0 }); };
    $('#dStage').querySelectorAll('[data-i]').forEach(b => b.onclick = () => fin(+b.dataset.i)); const stop = dTimer(10, () => fin(null));
  });
}
function roundTap() {
  return new Promise(async res => {
    $('#dStage').innerHTML = `<div id="dQ">${esc(t('tapDuel'))}</div><div style="flex:1;display:grid;place-items:center"><button id="dTap" disabled>3</button></div>`; $('#dFoot').innerHTML = `<span id="dMsg">${esc(t('getReady'))}</span>`;
    const b = $('#dTap'); for (const s of ['3', '2', '1']) { b.textContent = s; Snd.sfx('beep'); await sleep(700); if (!D) return res({ v: 0 }); }
    let taps = 0; b.textContent = 'TAP!'; b.disabled = false; Snd.sfx('go');
    b.onpointerdown = e => { e.preventDefault(); taps++; Snd.sfx('tap'); b.classList.add('pop'); setTimeout(() => b.classList.remove('pop'), 50); $('#dMsg').textContent = t('taps', { n: taps }); };
    dTimer(8, () => { b.disabled = true; b.onpointerdown = null; res({ v: taps, ms: 0 }); });
  });
}
function closeDuel(quit = true) { if (D && quit && !D.bot && D.opp.pid) net.dm(D.opp.pid, { t: 'dquit', did: D.did }); D_last = D; D = null; $('#duelOv').hidden = true; if (dmap) { dmap.remove(); dmap = null; } act = 'exploring'; presence(); }
$('#dX').onclick = () => closeDuel(true);

/* ================= onboarding (over a slowly orbiting 3D island) ================= */
let obCol = P.cc, obTown = 'nicosia', orbit = false;
function orbitLoop() { if (!orbit) return; map.setBearing(map.getBearing() + .04); requestAnimationFrame(orbitLoop); }
function openOnboard() {
  $('#onboard').hidden = false; $('#obName').value = P.n; obCol = P.cc; applyStatic(); Snd.sfx('open');
  if (!P.n) { orbit = true; document.body.classList.add('onb'); const bt = ($('#onboard .box') || $('#onboard')).getBoundingClientRect().top; if (innerWidth < 900 && bt > 150) map.easeTo({ padding: { top: 64, bottom: Math.round(innerHeight - bt + 6), left: 0, right: 0 }, zoom: bt < 300 ? 7.35 : 7.9, duration: 0 }); requestAnimationFrame(orbitLoop); }
  const renderOb = () => {
    document.querySelectorAll('#obLang button').forEach(b => b.classList.toggle('sel', b.dataset.l === lang));
    $('#obSw').innerHTML = COLORS.map(c => `<button data-c="${c}" class="${c === obCol ? 'sel' : ''}" style="background:${c}" aria-label="${c}"></button>`).join('');
    $('#obTownL').hidden = !!P.n; $('#obTown').innerHTML = P.n ? `<p class="note">${esc(t('keepSpot'))}</p>` : TOWNS.map(tw => `<button data-t="${tw.id}" class="${tw.id === obTown ? 'sel' : ''}">${esc(nm(tw))}</button>`).join('');
    $('#obGo').disabled = !$('#obName').value.trim(); $('#obGo').textContent = P.n ? t('save') : t('start');
  };
  renderOb(); $('#obName').oninput = renderOb;
  $('#obLang').onclick = e => { const b = e.target.closest('button'); if (b) { changeLang(b.dataset.l); renderOb(); } };
  $('#obSw').onclick = e => { const b = e.target.closest('button'); if (b) { obCol = b.dataset.c; Snd.sfx('click'); renderOb(); } };
  $('#obTown').onclick = e => { const b = e.target.closest('button'); if (b) { obTown = b.dataset.t; Snd.sfx('click'); renderOb(); const tw = placesById.get(obTown); map.easeTo({ center: [tw.lng, tw.lat], zoom: innerWidth < 900 ? 9 : 9.5, duration: 1200 }); } };
  $('#obGo').onclick = async () => {
    const first = !P.n; P.n = str($('#obName').value, 16); P.cc = obCol; if (first) { const tw = placesById.get(obTown); P.lat = tw.lat; P.lng = tw.lng; P.stamps = {}; }
    saveP(); $('#onboard').hidden = true; orbit = false; document.body.classList.remove('onb'); Snd.init(); Snd.resume(); hud(); drawMe(); meMk.setLngLat([P.lng, P.lat]); presence(); pushBoard(); updateAmbient();
    if (first) { Snd.sfx('start'); map.flyTo({ center: [P.lng, P.lat], zoom: 13.8, pitch: 62, bearing: -20, duration: 4200, essential: true, curve: 1.6, padding: { top: 0, bottom: 0, left: 0, right: 0 } }); loadAround(P.lat, P.lng); setTimeout(() => toast(t('welcome', { n: P.n }), P.cc, null, 6000), 3000); }
    renderSheet(); if (pendingRoom || net.room) openRoom();
  };
}

/* ================= start ================= */
let updatedAt = null; placesUpdated().then(d => { updatedAt = d; if (curTab === 'explore') renderSheetSoon(); });
applyStatic(); hud(); drawMe(); renderSheet();
wikiThumbs(PLACES.map(p => p.t), 160).then(th => { thumbs = th; buildHighlights(); renderSheet(); });
buildHighlights();
const hashRoom = new URLSearchParams(location.hash.slice(1)).get('room'); if (hashRoom) pendingRoom = hashRoom.toLowerCase().replace(/[^a-z0-9]/g, '').slice(0, 8);
net.connect();
if (isNew) openOnboard(); else { loadAround(P.lat, P.lng); if (pendingRoom) setTimeout(() => openRoom(), 800); }
const firstGesture = () => { Snd.init(); Snd.resume(); if (P.n) updateAmbient(); removeEventListener('pointerdown', firstGesture); }; addEventListener('pointerdown', firstGesture);
addEventListener('hashchange', () => { const r = new URLSearchParams(location.hash.slice(1)).get('room'); if (r && P.n && r !== net.room) { joinRoom(r); openRoom(); } });
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') { Snd.resume(); presence(); hud(); } });
window.__cq = { P, placesById, net, map };
