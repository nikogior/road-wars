import { PLACES, REGIONS, CATS, QUESTS, CYPRUS, TOWNS, dist, regionOf, wikiInfo, wikiOne, osmTile, placesUpdated, rng, pick, shuffle } from './data.js';
import { Net, okId, rid } from './net.js';
import { Snd } from './sound.js';

/* ================= helpers ================= */
const $ = s => document.querySelector(s);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const str = (s, n) => typeof s === 'string' ? s.replace(/[\u0000-\u001f\u007f]/g, '').trim().slice(0, n) : '';
const num = (v, a, b, d = 0) => typeof v === 'number' && isFinite(v) ? Math.max(a, Math.min(b, v)) : d;
const col = c => typeof c === 'string' && /^#[0-9a-fA-F]{6}$/.test(c) ? c : '#999999';
const store = { get(k, d) { try { const v = localStorage.getItem('cq_' + k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } }, set(k, v) { try { localStorage.setItem('cq_' + k, JSON.stringify(v)); } catch (e) {} } };
const sleep = ms => new Promise(r => setTimeout(r, ms));
const vib = p => { try { navigator.vibrate && navigator.vibrate(p); } catch (e) {} };
const km = v => v < 10 ? v.toFixed(1) + ' km' : Math.round(v) + ' km';
const COLORS = ['#d8553a', '#ffc84a', '#0e7cc2', '#ff4f9a', '#8e5cf0', '#2fbf71', '#ffffff', '#1d2b36'];
const ordinal = n => n + (['th', 'st', 'nd', 'rd'][(n % 100 - 20) % 10] || ['th', 'st', 'nd', 'rd'][n % 100] || 'th');

function toast(text, c, actions, ms = 4800) {
  const el = document.createElement('div'); el.className = 'toast'; el.style.setProperty('--c', c || '#ffc84a');
  const sp = document.createElement('span'); sp.textContent = text; el.appendChild(sp);
  for (const a of actions || []) { const b = document.createElement('button'); b.textContent = a.label; b.onclick = () => { el.remove(); a.fn(); }; el.appendChild(b); }
  const box = $('#toasts'); box.prepend(el); while (box.children.length > 4) box.lastChild.remove();
  setTimeout(() => { el.classList.add('out'); setTimeout(() => el.remove(), 450); }, ms);
  return el;
}

/* ================= art ================= */
const carSVG = c => `<svg viewBox="0 0 64 40" aria-hidden="true"><ellipse cx="32" cy="37" rx="26" ry="3" fill="rgba(0,0,0,.25)"/><rect x="22" y="3" width="20" height="4" rx="2" fill="#7a4a2a" stroke="#111" stroke-width="1.5"/><path d="M7 27Q7 18 16 17L22 9Q24 7 28 7H42Q46 7 48 10L53 17Q61 18 61 27V29Q61 32 58 32H10Q7 32 7 29Z" fill="${c}" stroke="#111" stroke-width="2.2" stroke-linejoin="round"/><path d="M24 10H40Q43 10 44 12L48 17H20Z" fill="#d6f1ff" stroke="#111" stroke-width="1.6"/><path d="M33 10V17" stroke="#111" stroke-width="1.6"/><rect x="55" y="21" width="5" height="3.5" rx="1.2" fill="#fff3a6" stroke="#111"/><circle cx="19" cy="31.5" r="6" fill="#222"/><circle cx="19" cy="31.5" r="2.4" fill="#ddd"/><circle cx="49" cy="31.5" r="6" fill="#222"/><circle cx="49" cy="31.5" r="2.4" fill="#ddd"/></svg>`;
const glyph = c => `<svg viewBox="0 0 24 24" aria-hidden="true">${(CATS[c] || CATS.sight).g}</svg>`;
const GOAT = `<svg viewBox="0 0 120 96" aria-hidden="true"><ellipse cx="60" cy="90" rx="38" ry="5" fill="rgba(0,0,0,.22)"/><g stroke="#3b2f25" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"><path d="M28 44Q22 36 26 30" fill="none"/><rect x="34" y="58" width="8" height="28" rx="3" fill="#e9e2d2"/><rect x="47" y="58" width="8" height="28" rx="3" fill="#f6f1e6"/><rect x="70" y="58" width="8" height="28" rx="3" fill="#e9e2d2"/><rect x="82" y="58" width="8" height="28" rx="3" fill="#f6f1e6"/><path d="M28 46Q26 30 44 30H80Q92 30 92 44V54Q92 64 80 64H40Q28 64 28 54Z" fill="#f6f1e6"/><path d="M84 34Q88 14 102 16Q114 18 111 32Q108 42 96 42Z" fill="#f6f1e6"/><path d="M96 18Q92 4 82 6M102 17Q104 3 96 0" fill="none" stroke="#8a6d4d" stroke-width="4"/><path d="M110 34Q113 44 106 47" fill="none"/></g><circle cx="102" cy="26" r="3" fill="#3b2f25"/></svg>`;
const PLATE = `<svg viewBox="0 0 32 32" aria-hidden="true"><ellipse cx="16" cy="18" rx="14" ry="9" fill="#fff" stroke="#c9b99a" stroke-width="2"/><ellipse cx="16" cy="16" rx="8" ry="5" fill="#f0b45a"/><path d="M11 15q5-4 10 0" stroke="#c46a2a" stroke-width="2" fill="none"/></svg>`;
const MODEART = {
  guess: `<svg viewBox="0 0 64 64"><rect x="4" y="12" width="56" height="42" rx="10" fill="#0e7cc2"/><path d="M4 44l16-16 12 12 8-8 20 20v2H4z" fill="#5d8a2f"/><circle cx="46" cy="24" r="6" fill="#ffc84a"/><path d="M32 6c-6 0-10 4-10 9 0 7 10 15 10 15s10-8 10-15c0-5-4-9-10-9z" fill="#d8553a" stroke="#fff" stroke-width="2"/><circle cx="32" cy="15" r="3.5" fill="#fff"/></svg>`,
  race: `<svg viewBox="0 0 64 64"><circle cx="32" cy="32" r="30" fill="#ffc84a"/><path d="M6 44q14-12 26-2t26-6" stroke="#6d6258" stroke-width="9" fill="none" stroke-linecap="round"/><path d="M6 44q14-12 26-2t26-6" stroke="#fff" stroke-width="1.5" stroke-dasharray="4 5" fill="none"/><g transform="translate(18 18) scale(.5)">${carSVG('#d8553a').replace(/<\/?svg[^>]*>/g, '')}</g><path d="M50 10v18M50 10h10l-3 4 3 4H50" stroke="#13232e" stroke-width="2" fill="#fff"/></svg>`,
  room: `<svg viewBox="0 0 64 64"><circle cx="32" cy="32" r="30" fill="#8e5cf0"/><circle cx="22" cy="26" r="8" fill="#fff"/><circle cx="42" cy="26" r="8" fill="#ffc84a"/><path d="M8 52q14-18 28 0M28 52q14-18 28 0" fill="#fff" opacity=".9"/></svg>`,
  bot: `<svg viewBox="0 0 64 64"><circle cx="32" cy="32" r="30" fill="#5d8a2f"/><g transform="translate(6 12) scale(.44)">${GOAT.replace(/<\/?svg[^>]*>/g, '')}</g></svg>`,
};

function drawPoster() {
  const svg = $('#poster'), W = 800, H = 1400; let s = 11; const r = () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
  svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
  const ridge = (base, amp, seg, jag) => { let d = `M0 ${H} L0 ${base}`; for (let i = 0; i <= seg; i++) { const x = i * W / seg, y = base - amp * Math.sin(i / seg * Math.PI) - (r() - .5) * jag; d += ` L${x.toFixed(0)} ${y.toFixed(0)}`; } return d + ` L${W} ${H}Z`; };
  const pine = (x, y, h, c) => `<path d="M${x} ${y - h}L${(x + h * .3).toFixed(0)} ${y}H${(x - h * .3).toFixed(0)}Z" fill="${c}"/>`;
  let trees = ''; for (let i = 0; i < 120; i++) { const x = r() * W, y = 820 + r() * 200; trees += pine(+x.toFixed(0), +y.toFixed(0), 22 + r() * 34, r() < .5 ? '#2f6b4f' : '#3f7a5c'); }
  let olives = ''; for (let i = 0; i < 26; i++) { const x = r() * W, y = 1030 + r() * 60; olives += `<g><rect x="${(x - 2).toFixed(0)}" y="${y.toFixed(0)}" width="4" height="14" fill="#7a5a3a"/><ellipse cx="${x.toFixed(0)}" cy="${(y - 6).toFixed(0)}" rx="${(12 + r() * 8).toFixed(0)}" ry="10" fill="${r() < .5 ? '#8aa05a' : '#6f8a45'}"/></g>`; }
  const clouds = [[90, 230, 1], [540, 330, .8], [330, 130, .6]].map(([x, y, k], i) => `<g style="animation:drift ${80 + i * 25}s linear infinite;animation-delay:-${i * 22}s"><g transform="translate(${x} ${y}) scale(${k})"><ellipse rx="90" ry="32" fill="#fff"/><ellipse cx="-50" cy="12" rx="58" ry="24" fill="#fff"/><ellipse cx="52" cy="10" rx="68" ry="26" fill="#fff"/><ellipse cx="10" cy="-22" rx="48" ry="28" fill="#fff"/></g></g>`).join('');
  const road = 'M120 1400 C 260 1300, 620 1290, 520 1180 S 200 1090, 380 1010 S 640 930, 470 860';
  let waves = ''; for (let i = 0; i < 10; i++) waves += `<path d="M${(r() * W).toFixed(0)} ${(1250 + r() * 140).toFixed(0)}q12-8 24 0t24 0" stroke="#fff" stroke-width="3" fill="none" opacity=".7"/>`;
  svg.innerHTML = `<defs><linearGradient id="sk" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5ab6ea"/><stop offset=".6" stop-color="#bfe6f7"/><stop offset="1" stop-color="#fbe9c6"/></linearGradient><linearGradient id="se" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1aa3d9"/><stop offset="1" stop-color="#0b5f93"/></linearGradient></defs>
  <rect width="${W}" height="${H}" fill="url(#sk)"/><circle cx="640" cy="210" r="72" fill="#ffd761"/><circle cx="640" cy="210" r="110" fill="#ffd761" opacity=".22"/>${clouds}
  <path d="${ridge(760, 330, 10, 70)}" fill="#8fb3c2"/><path d="M290 520 L360 468 L420 440 L475 468 L535 520 L495 540 L455 515 L415 535 L375 515 L335 540Z" fill="#fff"/>
  <circle cx="410" cy="436" r="11" fill="#fff" stroke="#6b8794" stroke-width="3"/><circle cx="436" cy="440" r="9" fill="#fff" stroke="#6b8794" stroke-width="3"/>
  <path d="${ridge(860, 230, 12, 60)}" fill="#5e8f78"/>${trees}<path d="${ridge(1040, 120, 14, 40)}" fill="#a7b76a"/>${olives}
  <path d="M0 1400V1150q200-40 400-10t400-20V1400z" fill="#f3dca8"/><path d="M0 1400V1230q200-30 400-6t400-16V1400z" fill="url(#se)"/>${waves}
  <path d="${road}" fill="none" stroke="#6d6258" stroke-width="32" stroke-linecap="round"/><path id="pr" d="${road}" fill="none" stroke="#fff6d8" stroke-width="3" stroke-dasharray="16 18"/>
  <g transform="translate(600 1300)"><path d="M0 0h70l-12 16H10z" fill="#fff" stroke="#13232e" stroke-width="3"/><path d="M34 0V-44l26 36z" fill="#d8553a" stroke="#13232e" stroke-width="3"/></g>
  <g transform="translate(70 1080) scale(.8)">${GOAT.replace(/<\/?svg[^>]*>/g, '')}</g>
  ${['#d8553a', '#0e7cc2', '#ffc84a'].map((c, i) => `<g><g transform="translate(-32 -34)">${carSVG(c).replace(/<\/?svg[^>]*>/g, '')}</g><animateMotion dur="${15 + i * 3}s" repeatCount="indefinite" begin="-${i * 5}s"><mpath href="#pr"/></animateMotion></g>`).join('')}`;
}
(() => { let h = ''; [[14, 110, 0], [48, 140, -50], [76, 120, -90]].forEach(([top, dur, del], i) => { h += `<svg class="cloud" style="top:${top}%;animation-duration:${dur}s;animation-delay:${del}s;width:${200 + i * 60}px" viewBox="0 0 220 90"><g fill="#fff"><ellipse cx="110" cy="55" rx="90" ry="28"/><ellipse cx="70" cy="45" rx="45" ry="30"/><ellipse cx="130" cy="35" rx="50" ry="32"/><ellipse cx="170" cy="55" rx="40" ry="22"/></g></svg>`; }); h += `<div class="gull" style="top:36%"><svg width="40" height="16" viewBox="0 0 40 16"><path d="M2 10q8-10 16 0q8-10 16 0" stroke="#24423a" stroke-width="3" fill="none" stroke-linecap="round"/></svg></div><div class="gull" style="top:62%;animation-delay:-17s"><svg width="30" height="12" viewBox="0 0 40 16"><path d="M2 10q8-10 16 0q8-10 16 0" stroke="#24423a" stroke-width="3" fill="none" stroke-linecap="round"/></svg></div>`; $('#sky').innerHTML = h; })();

/* ================= player profile ================= */
const freshP = () => ({ pid: rid(10), n: '', cc: COLORS[0], xp: 0, lat: 35.1725, lng: 33.365, fuel: 100, fuelT: Date.now(), stamps: {}, seen: {}, bucket: [], badges: {}, st: { dw: 0, dl: 0, gb: 0, gp: 0, rw: 0, rp: 0, km: 0 } });
let P = Object.assign(freshP(), store.get('p', {}));
P.st = Object.assign(freshP().st, P.st || {}); if (!okId(P.pid)) P.pid = rid(10);
const saveP = () => store.set('p', P);
const lvlOf = xp => Math.floor(Math.sqrt(xp / 150)) + 1;
const lvlXp = l => (l - 1) ** 2 * 150;
function fuelNow() { const add = Math.floor((Date.now() - P.fuelT) / 20000); if (add > 0) { P.fuel = Math.min(100, P.fuel + add); P.fuelT += add * 20000; } if (P.fuel >= 100) P.fuelT = Date.now(); return P.fuel; }
function addXp(n, why) {
  const before = lvlOf(P.xp); P.xp += Math.round(n); saveP(); hud(); pushBoard();
  if (lvlOf(P.xp) > before) { toast(`Level up! You're now level ${lvlOf(P.xp)}`, '#ffc84a'); Snd.sfx('win'); vib([60, 40, 120]); }
}
function hud() {
  const l = lvlOf(P.xp), a = lvlXp(l), b = lvlXp(l + 1);
  $('#meCar').innerHTML = carSVG(P.cc); $('#meName').textContent = P.n || 'Explorer'; $('#meLvl').textContent = 'Lv ' + l; $('#meXp').style.width = ((P.xp - a) / (b - a) * 100) + '%';
  const f = fuelNow(); $('#fuelBar').style.width = f + '%'; $('#fuelTxt').textContent = f; $('#fuelBar').style.background = f < 20 ? '#d8553a' : '';
}
setInterval(hud, 10000);

/* ================= places registry ================= */
const placesById = new Map(); for (const p of PLACES) placesById.set(p.id, { ...p, cur: 1 });
const osmLoaded = new Set();
const allPlaces = () => [...placesById.values()];
let hidden = new Set(store.get('hide', []));

/* ================= map ================= */
const map = L.map('map', { zoomControl: false, minZoom: 8, maxBounds: [[34.0, 31.5], [36.2, 35.3]], maxBoundsViscosity: .7, worldCopyJump: false }).setView([P.lat, P.lng], 10);
const TILES = {
  street: L.tileLayer('https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png', { subdomains: 'abcd', maxZoom: 19, attribution: '© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors © CARTO' }),
  terrain: L.tileLayer('https://{s}.tile.opentopomap.org/{z}/{x}/{y}.png', { subdomains: 'abc', maxZoom: 17, attribution: '© OpenStreetMap contributors, SRTM · © OpenTopoMap (CC-BY-SA)' }),
};
let tileKey = store.get('tiles', 'street'); TILES[tileKey].addTo(map);
function setTiles(k) { if (k === tileKey) return; map.removeLayer(TILES[tileKey]); TILES[k].addTo(map); tileKey = k; store.set('tiles', k); }
const curLayer = L.layerGroup().addTo(map), osmLayer = L.layerGroup(), ghostLayer = L.layerGroup().addTo(map);
const markers = new Map();
function pinIcon(p) { const done = P.stamps[p.id]; return L.divIcon({ className: '', iconSize: [0, 0], html: p.cur ? `<div class="pin${done ? ' done' : ''}" style="--c:${(CATS[p.c] || CATS.sight).c}"><div class="b">${glyph(p.c)}</div><div class="l">${esc(p.n)}</div></div>` : `<div class="dot${done ? ' done' : ''}" style="--c:${(CATS[p.c] || CATS.sight).c}">${glyph(p.c)}</div>` }); }
function addMarker(p) {
  if (markers.has(p.id)) return; const m = L.marker([p.lat, p.lng], { icon: pinIcon(p), title: p.n, keyboard: true, riseOnHover: true });
  m.on('click', () => openCard(p.id)); markers.set(p.id, m);
  if (!hidden.has(p.c)) (p.cur ? curLayer : osmLayer).addLayer(m);
}
function refreshMarker(id) { const m = markers.get(id), p = placesById.get(id); if (m && p) m.setIcon(pinIcon(p)); }
function applyFilter() { for (const [id, m] of markers) { const p = placesById.get(id), lay = p.cur ? curLayer : osmLayer; if (hidden.has(p.c)) lay.removeLayer(m); else lay.addLayer(m); } }
for (const p of placesById.values()) addMarker(p);
const meMk = L.marker([P.lat, P.lng], { icon: L.divIcon({ className: '', iconSize: [0, 0], html: '' }), zIndexOffset: 2000, interactive: false }).addTo(map);
let meFlip = false;
function drawMe() { meMk.setIcon(L.divIcon({ className: '', iconSize: [0, 0], html: `<div class="car me${meFlip ? ' l' : ''}" style="--c:${P.cc}">${carSVG(P.cc)}<b>${esc(P.n || 'You')}</b></div>` })); }
function zoomUI() { const z = map.getZoom(); map.getContainer().classList.toggle('zl', z >= 11); if (z >= 13) { if (!map.hasLayer(osmLayer)) map.addLayer(osmLayer); loadView(); } else if (map.hasLayer(osmLayer)) map.removeLayer(osmLayer); }
map.on('zoomend', zoomUI); map.on('moveend', () => { if (map.getZoom() >= 13) loadView(); });

/* live OpenStreetMap places, one 0.1-degree tile at a time */
let loadQ = [], loading = false;
function tileOf(lat, lng) { return [Math.floor(lat * 10), Math.floor(lng * 10)]; }
function queueTile(ty, tx) { const k = ty + '_' + tx; if (osmLoaded.has(k) || loadQ.some(q => q.k === k)) return; if (ty < 344 || ty > 357 || tx < 321 || tx > 346) return; loadQ.push({ k, ty, tx }); pump(); }
async function pump() {
  if (loading) return; loading = true;
  while (loadQ.length) {
    const { k, ty, tx } = loadQ.shift(); if (osmLoaded.has(k)) continue;
    const list = await osmTile(ty, tx);
    if (list) { osmLoaded.add(k); for (const p of list) { if (placesById.has(p.id)) continue; if (PLACES.some(c => c.c === p.c && dist(c.lat, c.lng, p.lat, p.lng) < .4)) continue; p.r = regionOf(p.lat, p.lng); placesById.set(p.id, p); addMarker(p); } if (curTab === 'explore') renderSheet(); }
    else { toast('Live places are busy right now. Try moving the map again in a moment.', '#d8553a'); break; }
  }
  loading = false;
}
let lvTimer = null;
function loadView() { clearTimeout(lvTimer); lvTimer = setTimeout(() => { const b = map.getBounds(), c = map.getCenter(); const tiles = []; for (let y = Math.floor(b.getSouth() * 10); y <= Math.floor(b.getNorth() * 10); y++)for (let x = Math.floor(b.getWest() * 10); x <= Math.floor(b.getEast() * 10); x++)tiles.push([y, x]); tiles.sort((a, b2) => Math.hypot(a[0] / 10 - c.lat, a[1] / 10 - c.lng) - Math.hypot(b2[0] / 10 - c.lat, b2[1] / 10 - c.lng)); tiles.slice(0, 6).forEach(t => queueTile(t[0], t[1])); }, 500); }
function loadAround(lat, lng) { const [ty, tx] = tileOf(lat, lng); queueTile(ty, tx); }

/* ================= place card ================= */
let cardId = null;
async function openCard(id) {
  const p = placesById.get(id); if (!p) return; cardId = id; const c = CATS[p.c] || CATS.sight;
  const d = dist(P.lat, P.lng, p.lat, p.lng), here = d < .6, cost = Math.max(1, Math.ceil(d / 4)), st = P.stamps[p.id];
  const card = $('#card'); card.hidden = false;
  if (innerWidth < 900 && !driving) { const pt = map.latLngToContainerPoint([p.lat, p.lng]); if (pt.y > innerHeight * .3) map.panBy([0, pt.y - innerHeight * .25], { animate: true }); }
  const region = REGIONS.find(r => r.id === p.r);
  card.innerHTML = `<button class="x" id="cX" aria-label="Close"><svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg></button>
  <div id="cImgBox" class="cimg-ph" style="background:${c.c}">${glyph(p.c)}</div>
  <div class="cb"><h2>${esc(p.n)}</h2>${p.loc ? `<div class="note">${esc(p.loc)}</div>` : ''}
  <div class="tagrow"><span class="tag c" style="--c:${c.c}">${esc(c.l)}</span>${region ? `<span class="tag">${esc(region.n)}</span>` : ''}${st ? `<span class="tag" style="background:#e3f1d3">Stamped</span>` : ''}${p.cu ? `<span class="tag">${esc(p.cu)}</span>` : ''}${p.ele ? `<span class="tag">${esc(p.ele)} m</span>` : ''}</div>
  <p id="cTxt" class="note">${here ? "You're here." : `${km(d)} from your car.`}</p>
  ${p.oh ? `<p class="note">Opening hours: ${esc(p.oh)}</p>` : ''}
  <div class="acts">${here ? `<button class="btn hot" id="cIn">${st ? 'Check in again' : 'Check in'}</button>` : `<button class="btn hot" id="cGo">Drive here · ${cost} fuel</button>`}<button class="btn ghost" id="cBk">${P.bucket.includes(p.id) ? 'On your list' : 'Save to my list'}</button></div>
  <div class="src" id="cSrc">${p.cur ? '' : 'Live place data from <a href="https://www.openstreetmap.org/' + (p.id[1] === 'n' ? 'node' : p.id[1] === 'w' ? 'way' : 'relation') + '/' + p.id.slice(2) + '" target="_blank" rel="noopener">OpenStreetMap</a>.'}${p.web ? ` <a href="${esc(p.web)}" target="_blank" rel="noopener">Website</a>` : ''}</div></div>`;
  $('#cX').onclick = closeCard;
  if ($('#cGo')) $('#cGo').onclick = () => driveTo(p);
  if ($('#cIn')) $('#cIn').onclick = () => checkIn(p);
  $('#cBk').onclick = () => { if (!P.bucket.includes(p.id)) { P.bucket.unshift(p.id); P.bucket = P.bucket.slice(0, 40); saveP(); $('#cBk').textContent = 'On your list'; toast(`${p.n} saved to your list`, c.c); if (curTab === 'explore') renderSheet(); } };
  const title = p.t || p.wp; if (!title) return;
  const w = await wikiOne(title); if (cardId !== id || !w) return;
  if (w.img) { const img = new Image(); img.id = 'cardImg'; img.alt = p.n; img.src = w.img; img.onload = () => { const box = $('#cImgBox'); if (box) box.replaceWith(img); }; }
  if (w.ex) { const t = $('#cTxt'); if (t) { t.className = ''; t.textContent = w.ex + ' '; const s = document.createElement('span'); s.className = 'note'; s.textContent = here ? "You're here." : `${km(d)} from your car.`; t.appendChild(s); } }
  const src = $('#cSrc'); if (src && p.cur) src.innerHTML = `Photo and text from <a href="${esc(w.url)}" target="_blank" rel="noopener">Wikipedia</a>.`;
}
function closeCard() { $('#card').hidden = true; cardId = null; }
map.on('click', () => { if (!$('#card').hidden) closeCard(); });

/* ================= driving ================= */
let driving = false;
async function driveTo(p) {
  if (driving) return; const d = dist(P.lat, P.lng, p.lat, p.lng), cost = Math.max(1, Math.ceil(d / 4));
  if (fuelNow() < cost) { toast(`Not enough fuel: you need ${cost}. It refills by 3 a minute, or check in at a café for a top-up.`, '#d8553a'); return; }
  P.fuel -= cost; if (P.fuel < 100) P.fuelT = Date.now(); saveP(); hud(); closeCard(); driving = true; Snd.resume();
  const from = [P.lat, P.lng], to = [p.lat, p.lng], dur = Math.max(1400, Math.min(6000, d * 60)); meFlip = to[1] < from[1]; drawMe();
  map.flyToBounds(L.latLngBounds([from, to]).pad(.25), { maxZoom: 13, duration: .8 }); await sleep(850);
  const passed = new Set(); const t0 = performance.now();
  await new Promise(res => { const step = () => { const k = Math.min(1, (performance.now() - t0) / dur), e = k < .5 ? 2 * k * k : 1 - (-2 * k + 2) ** 2 / 2; const lat = from[0] + (to[0] - from[0]) * e, lng = from[1] + (to[1] - from[1]) * e; meMk.setLatLng([lat, lng]);
    if (Math.random() < .05) Snd.sfx('engine');
    for (const q of PLACES) { if (q.id === p.id || passed.has(q.id) || P.seen[q.id] || P.stamps[q.id]) continue; if (dist(lat, lng, q.lat, q.lng) < 2.5) { passed.add(q.id); P.seen[q.id] = 1; toast(`Passing ${q.n}. Tap to look`, CATS[q.c].c, [{ label: 'Look', fn: () => openCard(q.id) }]); } }
    if (k < 1) requestAnimationFrame(step); else res(); }; requestAnimationFrame(step); });
  P.lat = p.lat; P.lng = p.lng; P.st.km += d; saveP(); driving = false;
  map.setView(to, Math.max(map.getZoom(), 13), { animate: true }); presence(); loadAround(p.lat, p.lng); Snd.sfx('ding');
  openCard(p.id); if (curTab === 'explore') renderSheet();
}

/* ================= check-in mini games ================= */
const MG = $('#mg');
function stars(n) { return `<div class="stars">${'★'.repeat(n)}<i>${'★'.repeat(3 - n)}</i></div>`; }
function timingGame({ title, info, img, skin }) {
  return new Promise(res => {
    MG.hidden = false; $('#mgTitle').textContent = title; $('#mgInfo').textContent = info;
    const stage = $('#mgStage'); stage.innerHTML = '';
    if (img) { const im = new Image(); im.src = img; im.alt = ''; im.style.animation = 'none'; stage.appendChild(im); }
    else stage.innerHTML = skin === 'coffee' ? `<svg viewBox="0 0 200 200" style="position:absolute;inset:0;margin:auto;width:70%;height:70%"><path d="M50 70h90v50a45 45 0 0 1-45 45h0a45 45 0 0 1-45-45z" fill="#fff" stroke="#13232e" stroke-width="5"/><path d="M140 85h14a16 16 0 0 1 0 32h-14" fill="none" stroke="#13232e" stroke-width="5"/><rect id="foam" x="55" y="160" width="80" height="0" fill="#8d5524"/><path d="M80 55q-8-12 0-24M100 55q-8-12 0-24M120 55q-8-12 0-24" stroke="#fff" stroke-width="4" fill="none" opacity=".7"/></svg>` : skin === 'wave' ? `<svg viewBox="0 0 400 300" preserveAspectRatio="none" style="position:absolute;inset:0;width:100%;height:100%"><rect width="400" height="300" fill="#7fd0f2"/><path d="M0 190q50-40 100 0t100 0 100 0 100 0V300H0z" fill="#0e7cc2"/><path d="M0 220q50-30 100 0t100 0 100 0 100 0V300H0z" fill="#0b5f93"/><rect y="270" width="400" height="30" fill="#f3dca8"/></svg>` : `<div style="position:absolute;inset:0;display:grid;place-items:center;background:#0e7cc2">${glyph('sight').replace('<svg', '<svg style="width:40%;height:40%;fill:none;stroke:#fff;stroke-width:1.5"')}</div>`;
    if (img || skin === 'snap') stage.insertAdjacentHTML('beforeend', '<div class="vf"></div>');
    stage.insertAdjacentHTML('beforeend', '<div class="meter"><div class="z"></div><div class="n"></div></div>');
    const z = stage.querySelector('.z'), n = stage.querySelector('.n'), im = stage.querySelector('img'), foam = stage.querySelector('#foam');
    let tries = 0, hits = 0, zs = 0, zw = .24, t0 = performance.now(), speed = 1.4, running = true, lock = false;
    const setZone = () => { zw = [.24, .17, .12][tries] || .12; zs = .08 + Math.random() * (.84 - zw); z.style.left = zs * 100 + '%'; z.style.width = zw * 100 + '%'; };
    setZone(); let pos = 0;
    const loop = () => { if (!running) return; const t = (performance.now() - t0) / 1000; pos = (Math.sin(t * speed * Math.PI) + 1) / 2; n.style.left = pos * 100 + '%';
      if (im) im.style.transform = `scale(1.25) translate(${(pos - .5) * 14}%,${Math.sin(t * 1.7) * 3}%)`; if (foam) { foam.setAttribute('height', pos * 90); foam.setAttribute('y', 160 - pos * 90); }
      requestAnimationFrame(loop); };
    requestAnimationFrame(loop);
    const btn = $('#mgBtn'); btn.textContent = skin === 'coffee' ? 'POUR!' : skin === 'wave' ? 'RIDE!' : 'SNAP!'; btn.disabled = false;
    btn.onclick = async () => {
      if (lock) return; lock = true; const hit = pos >= zs && pos <= zs + zw; tries++; if (hit) hits++;
      Snd.sfx(hit ? (skin === 'snap' || img ? 'snap' : 'good') : 'bad'); vib(hit ? 30 : [20, 40, 20]);
      $('#mgInfo').innerHTML = (hit ? 'Perfect!' : 'Missed!') + ` ${tries} / 3`;
      if (tries >= 3) { running = false; btn.disabled = true; const sr = Math.max(1, hits); $('#mgInfo').innerHTML = stars(sr); await sleep(1300); MG.hidden = true; res(sr); return; }
      await sleep(450); speed += .45; setZone(); lock = false;
    };
  });
}
const DISHES = [['Halloumi', 'squeaky cheese you grill'], ['Souvla', 'big chunks of meat slow-roasted on a skewer'], ['Sheftalia', 'grilled sausage wrapped in caul fat'], ['Koupepia', 'stuffed vine leaves'], ['Kleftiko', 'lamb slow-cooked in a sealed clay oven'], ['Loukoumades', 'honey-soaked doughnut balls'], ['Afelia', 'pork in red wine and coriander seeds'], ['Kolokasi', 'taro root stew'], ['Pourgouri', 'cracked-wheat pilaf'], ['Flaounes', 'Easter cheese pastries with mint and raisins'], ['Lountza', 'smoked pork loin'], ['Pastelli', 'carob and sesame sweet'], ['Bourekia', 'pastries filled with anari cheese'], ['Tahini', 'sesame dip']];
const NOTCY = ['Sushi', 'Tacos', 'Bratwurst', 'Poutine', 'Ramen', 'Haggis', 'Pierogi', 'Fish and chips', 'Hot dog', 'Pad thai'];
function mezeRush() {
  return new Promise(res => {
    MG.hidden = false; $('#mgTitle').textContent = 'Meze rush'; $('#mgInfo').textContent = 'Tap the Cypriot dishes. Skip the rest!';
    const stage = $('#mgStage'); stage.innerHTML = '<div style="position:absolute;inset:0;background:repeating-linear-gradient(45deg,#f7ecd5 0 18px,#efe0c0 18px 36px)"></div>';
    const btn = $('#mgBtn'); btn.disabled = true; btn.textContent = '12';
    let score = 0, alive = true; const seen = new Set(); const items = []; const t0 = performance.now(), H = stage.clientHeight, Wd = stage.clientWidth;
    const spawn = () => { if (!alive) return; const good = Math.random() < .62, name = good ? DISHES[Math.floor(Math.random() * DISHES.length)][0] : NOTCY[Math.floor(Math.random() * NOTCY.length)];
      const el = document.createElement('button'); el.className = 'food'; el.innerHTML = PLATE; el.appendChild(document.createTextNode(name)); stage.appendChild(el);
      const it = { el, good, x: Math.random() * Math.max(10, Wd - 170), y: H + 10, v: 70 + Math.random() * 60, dead: false }; el.style.left = it.x + 'px'; items.push(it);
      el.onpointerdown = e => { e.preventDefault(); if (it.dead) return; it.dead = true; el.classList.add('gone'); if (good) { score++; seen.add(name); Snd.sfx('good'); } else { score--; Snd.sfx('bad'); vib(40); } $('#mgInfo').textContent = 'Score ' + score; setTimeout(() => el.remove(), 300); };
      setTimeout(spawn, 420 + Math.random() * 300); };
    spawn();
    let last = t0; const loop = now => { if (!alive) return; const dt = (now - last) / 1000; last = now; for (const it of items) { if (it.dead) continue; it.y -= it.v * dt; it.el.style.top = it.y + 'px'; if (it.y < -60) { it.dead = true; it.el.remove(); } }
      const left = Math.max(0, 12 - (now - t0) / 1000); btn.textContent = left.toFixed(0);
      if (left <= 0) { alive = false; finish(); return; } requestAnimationFrame(loop); };
    requestAnimationFrame(loop);
    async function finish() {
      const sr = score >= 9 ? 3 : score >= 5 ? 2 : 1; const learned = [...seen].slice(0, 3).map(n => DISHES.find(d => d[0] === n)).filter(Boolean);
      stage.innerHTML = `<div style="position:absolute;inset:0;background:#fffdf8;color:#13232e;padding:16px;text-align:left;overflow:auto"><div style="text-align:center">${stars(sr)}</div><b>Score ${score}</b>${learned.map(d => `<p style="margin:8px 0"><b>${esc(d[0])}</b>: ${esc(d[1])}</p>`).join('')}</div>`;
      btn.disabled = false; btn.textContent = 'Collect stamp'; btn.onclick = () => { MG.hidden = true; res(sr); };
    }
  });
}
async function checkIn(p) {
  const d = dist(P.lat, P.lng, p.lat, p.lng); if (d > .6) return; Snd.init(); Snd.resume();
  const today = new Date().toDateString(), st = P.stamps[p.id];
  if (st && st.day === today) { toast("You already checked in here today. Explore somewhere new!", '#0e7cc2'); return; }
  closeCard();
  let img = null; if (p.t || p.wp) { const w = await wikiOne(p.t || p.wp); img = w && w.img; }
  const s = p.c === 'taste' ? await mezeRush() : p.c === 'cafe' ? await timingGame({ title: 'Cypriot coffee', info: 'Stop when the coffee reaches the gold zone. 3 cups!', skin: 'coffee' }) : p.c === 'beach' && !img ? await timingGame({ title: 'Catch the wave', info: 'Tap when the marker is in the gold zone.', skin: 'wave' }) : await timingGame({ title: `Snap ${p.n}`, info: 'Tap when the marker is in the gold zone for the perfect photo.', img, skin: 'snap' });
  const base = st ? 10 : p.cur ? 100 : (p.c === 'taste' || p.c === 'cafe') ? 40 : 60;
  P.stamps[p.id] = { n: p.n, c: p.c, r: p.r || regionOf(p.lat, p.lng), lat: p.lat, lng: p.lng, s: Math.max(s, st ? st.s : 0), t: st ? st.t : Date.now(), day: today, v: (st ? st.v : 0) + 1 };
  P.bucket = P.bucket.filter(x => x !== p.id);
  if (p.c === 'cafe') { P.fuel = Math.min(100, fuelNow() + 25); toast('Coffee break: +25 fuel', '#8d5524'); }
  saveP(); Snd.sfx('stamp'); vib([40, 30, 80]);
  toast(st ? `Checked in again at ${p.n}: +${base + s * 5} XP` : `New stamp: ${p.n}! +${base + s * 20} XP`, (CATS[p.c] || CATS.sight).c);
  addXp(st ? base + s * 5 : base + s * 20); refreshMarker(p.id); checkQuests(); renderSheet(); openCard(p.id);
}
function questCount(q) { const ss = Object.entries(P.stamps).map(([id, s]) => ({ id, ...s })); if (q.region) return new Set(ss.map(s => s.r)).size; return ss.filter(q.f).length; }
function checkQuests() { for (const q of QUESTS) { if (P.badges[q.id]) continue; if (questCount(q) >= q.need) { P.badges[q.id] = Date.now(); saveP(); toast(`Quest complete: ${q.n}! +250 XP`, '#ffc84a'); Snd.sfx('win'); addXp(250); } } }

/* ================= panel (tabs) ================= */
let curTab = 'explore';
document.querySelectorAll('#tabs button').forEach(b => b.onclick = () => { curTab = b.dataset.tab; document.querySelectorAll('#tabs button').forEach(x => x.setAttribute('aria-selected', x === b)); $('#sheet').classList.remove('min'); closeCard(); renderSheet(); Snd.init(); });
$('#grab').onclick = () => $('#sheet').classList.toggle('min');
let searchQ = '';
function nearList() {
  const q = searchQ.toLowerCase(); let list = allPlaces().filter(p => !hidden.has(p.c));
  if (q) list = list.filter(p => p.n.toLowerCase().includes(q) || (p.loc || '').toLowerCase().includes(q) || (p.cu || '').toLowerCase().includes(q));
  return list.map(p => ({ p, d: dist(P.lat, P.lng, p.lat, p.lng) })).sort((a, b) => a.d - b.d).slice(0, q ? 30 : 12);
}
const liRow = (p, d) => `<button class="li" data-id="${esc(p.id)}"><span class="ic" style="--c:${(CATS[p.c] || CATS.sight).c}">${glyph(p.c)}</span><span><b>${esc(p.n)}</b><small>${esc((CATS[p.c] || CATS.sight).l)}${p.cu ? ' · ' + esc(p.cu) : ''}</small></span><span class="r${P.stamps[p.id] ? ' ok' : ''}">${P.stamps[p.id] ? 'Stamped' : km(d)}</span></button>`;
function renderSheet() {
  const b = $('#sheetBody'); const near = allPlaces().reduce((a, p) => { const d = dist(P.lat, P.lng, p.lat, p.lng); return d < a.d ? { p, d } : a; }, { p: null, d: 1e9 });
  const reg = REGIONS.find(r => r.id === regionOf(P.lat, P.lng));
  if (curTab === 'explore') {
    const list = nearList(); const bk = P.bucket.map(id => placesById.get(id)).filter(Boolean);
    b.innerHTML = `<div class="sh"><h2>${esc(reg ? reg.n : 'Cyprus')}</h2><p class="sub">${near.p ? (near.d < .6 ? `Parked at ${esc(near.p.n)}` : `Near ${esc(near.p.n)}`) : ''} · ${Object.keys(P.stamps).length} stamps · zoom in to load live restaurants, cafés and beaches</p>
    <div class="search"><input id="sQ" type="search" placeholder="Search places, food, beaches…" value="${esc(searchQ)}" aria-label="Search places"><button class="btn ghost" id="sMap" aria-label="Switch map style">${tileKey === 'street' ? 'Terrain' : 'Streets'}</button></div>
    <div class="cats">${Object.entries(CATS).map(([k, c]) => `<button data-c="${k}" class="${hidden.has(k) ? 'off' : ''}" aria-pressed="${!hidden.has(k)}"><i style="--c:${c.c}">${glyph(k)}</i>${esc(c.l.split(' ')[0])}</button>`).join('')}</div>
    ${bk.length ? `<div class="hd">Your list</div>${bk.slice(0, 6).map(p => liRow(p, dist(P.lat, P.lng, p.lat, p.lng))).join('')}` : ''}
    <div class="hd">${searchQ ? 'Results' : 'Nearby'}</div>${list.length ? list.map(x => liRow(x.p, x.d)).join('') : '<p class="note">Nothing found. Try another word, or zoom into a town to load live places.</p>'}
    <p class="note" style="margin-top:12px">Places from OpenStreetMap${updatedAt ? `, updated ${esc(new Date(updatedAt.replace('Z', ':00Z')).toLocaleDateString())}` : ''}. Photos and text from Wikipedia.</p></div>`;
    const qi = $('#sQ'); qi.oninput = () => { searchQ = qi.value; clearTimeout(qi._t); qi._t = setTimeout(() => { renderSheet(); const n = $('#sQ'); n.focus(); n.setSelectionRange(n.value.length, n.value.length); }, 250); };
    $('#sMap').onclick = () => { setTiles(tileKey === 'street' ? 'terrain' : 'street'); renderSheet(); };
    b.querySelectorAll('.cats button').forEach(x => x.onclick = () => { const k = x.dataset.c; hidden.has(k) ? hidden.delete(k) : hidden.add(k); store.set('hide', [...hidden]); applyFilter(); renderSheet(); });
  } else if (curTab === 'guess') {
    b.innerHTML = `<div class="sh"><h2>Guess the place</h2><p class="sub">A photo of a real place in Cyprus appears. Drop a pin where you think it is. 5 rounds, up to 1000 points each. Best: ${P.st.gb}</p>
    <div class="modes"><button class="mode" id="gSolo">${MODEART.guess}<span><b>Play solo</b><small>New photos every game</small></span></button><button class="mode" id="gRoom">${MODEART.room}<span><b>Play with friends</b><small>Same photos, live scores</small></span></button></div></div>`;
    $('#gSolo').onclick = () => startGuess({ seed: rid(8) }); $('#gRoom').onclick = () => openRoom('guess');
  } else if (curTab === 'race') {
    b.innerHTML = `<div class="sh"><h2>Road trip race</h2><p class="sub">Race across Cyprus between two towns. Tap GAS in rhythm, honk at goats, brake on hairpins, snap the sights you pass and throw goats at the leader. Wins: ${P.st.rw}</p>
    <div class="modes"><button class="mode" id="rSolo">${MODEART.race}<span><b>Race the locals</b><small>3 bots, a random route</small></span></button><button class="mode" id="rRoom">${MODEART.room}<span><b>Race your friends</b><small>Everyone in your room, live</small></span></button></div></div>`;
    $('#rSolo').onclick = () => startRace({ seed: rid(8), bots: true }); $('#rRoom').onclick = () => openRoom('race');
  } else if (curTab === 'duel') {
    const on = onlineList();
    b.innerHTML = `<div class="sh"><h2>Duels</h2><p class="sub">1 on 1, best of 3: pin a place on the map, the compass clash, then a tap duel. Record: ${P.st.dw} won, ${P.st.dl} lost</p>
    <div class="modes"><button class="mode" id="dBot">${MODEART.bot}<span><b>Practice vs Goat Bot</b><small>Always online, slightly stubborn</small></span></button></div>
    <div class="hd">Explorers online now (${on.length})</div>${net.live ? (on.length ? on.map(p => `<div class="pl">${carSVG(col(p.cc))}<span><b>${esc(p.n)}</b><small>Level ${num(p.lvl, 1, 999, 1)} · ${esc(p.reg)}${p.act ? ' · ' + esc(p.act) : ''}</small></span><button class="btn sun" data-ch="${esc(p.pid)}">Challenge</button></div>`).join('') : '<p class="note">Nobody else is online right now. Share the game with a friend, or practise against Goat Bot.</p>') : '<p class="note">Connecting to the live server…</p>'}</div>`;
    $('#dBot').onclick = () => startDuel({ bot: true, seed: rid(8) });
    b.querySelectorAll('[data-ch]').forEach(x => x.onclick = () => invite(x.dataset.ch));
  } else if (curTab === 'quests') {
    const regs = new Set(Object.values(P.stamps).map(s => s.r));
    b.innerHTML = `<div class="sh"><h2>Quests & passport</h2><p class="sub">${Object.keys(P.stamps).length} stamps · ${Object.keys(P.badges).length} of ${QUESTS.length} quests · ${Math.round(P.st.km)} km driven</p>
    <div class="regs">${REGIONS.map(r => `<div class="reg${regs.has(r.id) ? ' got' : ''}">${esc(r.n)}</div>`).join('')}</div>
    <div class="hd">Quests</div>${QUESTS.map(q => { const c = Math.min(q.need, questCount(q)); return `<div class="q${P.badges[q.id] ? ' done' : ''}"><div class="t"><span>${esc(q.n)}</span><span>${c} / ${q.need}</span></div><small>${esc(q.d)}</small><div class="pb"><i style="width:${c / q.need * 100}%"></i></div></div>`; }).join('')}
    <div class="hd">Stamps</div>${Object.keys(P.stamps).length ? `<div class="stamps">${Object.entries(P.stamps).sort((a, b) => b[1].t - a[1].t).map(([id, s]) => `<button class="stamp" data-id="${esc(id)}" style="--c:${(CATS[s.c] || CATS.sight).c}"><i>${glyph(s.c)}</i>${esc(s.n)}</button>`).join('')}</div>` : '<p class="note">No stamps yet. Drive to a place on the map and check in.</p>'}
    <div class="hd">You</div><div style="display:flex;gap:8px;flex-wrap:wrap"><button class="btn ghost" id="qEdit">Change name or car</button><button class="btn ghost" id="qBoard">Leaderboard</button></div></div>`;
    $('#qEdit').onclick = openOnboard; $('#qBoard').onclick = openBoard;
  }
  b.querySelectorAll('[data-id]').forEach(x => x.onclick = () => { const p = placesById.get(x.dataset.id); if (p) { map.setView([p.lat, p.lng], Math.max(map.getZoom(), 12), { animate: false }); openCard(p.id); } else if (P.stamps[x.dataset.id]) { const s = P.stamps[x.dataset.id]; map.setView([s.lat, s.lng], 14); } });
}

/* ================= networking: presence, leaderboard, rooms ================= */
const net = new Net(P.pid, new URLSearchParams(location.hash.slice(1)).get('s') === 'e' ? 'e' : 'h');
let act = 'exploring';
function presence() { if (!P.n) return; net.presence({ n: P.n, cc: P.cc, lvl: lvlOf(P.xp), xp: P.xp, lat: +P.lat.toFixed(4), lng: +P.lng.toFixed(4), act }); }
setInterval(presence, 15000);
let pbT = null; function pushBoard() { clearTimeout(pbT); pbT = setTimeout(() => { if (P.n) net.board({ n: P.n, cc: P.cc, xp: P.xp, lvl: lvlOf(P.xp), st: Object.keys(P.stamps).length, b: Object.keys(P.badges).length, dw: P.st.dw, gb: P.st.gb, rw: P.st.rw }); }, 3000); }
function onlineList() { const t = Date.now(); return [...net.online.values()].filter(p => t - p.seen < 45000 && str(p.n, 16)).map(p => ({ pid: p.pid, n: str(p.n, 16), cc: col(p.cc), lvl: num(p.lvl, 1, 999, 1), act: str(p.act, 20), lat: num(p.lat, 34, 36, null), lng: num(p.lng, 32, 35, null), reg: (REGIONS.find(r => r.id === regionOf(num(p.lat, 34, 36, 35), num(p.lng, 32, 35, 33))) || {}).n || '' })); }
const ghosts = new Map();
function drawGhosts() {
  const on = onlineList(), keep = new Set();
  for (const p of on) { if (p.lat == null) continue; keep.add(p.pid); let g = ghosts.get(p.pid); const html = `<div class="car ghost" style="--c:${p.cc}">${carSVG(p.cc)}<b>${esc(p.n)}</b></div>`;
    if (!g) { g = L.marker([p.lat, p.lng], { icon: L.divIcon({ className: '', iconSize: [0, 0], html }), zIndexOffset: 1500 }); g.on('click', () => toast(`${p.n} · level ${p.lvl}`, p.cc, [{ label: 'Challenge', fn: () => invite(p.pid) }])); ghostLayer.addLayer(g); ghosts.set(p.pid, g); g._h = html; }
    else { g.setLatLng([p.lat, p.lng]); if (g._h !== html) { g.setIcon(L.divIcon({ className: '', iconSize: [0, 0], html })); g._h = html; } } }
  for (const [pid, g] of ghosts) if (!keep.has(pid)) { ghostLayer.removeLayer(g); ghosts.delete(pid); }
  const n = on.length; $('#onlTxt').textContent = net.live ? `${n + 1} online` : net.status === 'conn' ? 'Connecting…' : 'Offline';
}
net.on('status', s => { $('#onl').classList.toggle('live', s === 'live'); drawGhosts(); });
net.on('connect', () => { presence(); pushBoard(); if (pendingRoom) { joinRoom(pendingRoom); pendingRoom = null; } });
net.on('online', () => { drawGhosts(); if (curTab === 'duel') renderSheet(); });
net.on('lb', () => { if (!$('#modal').hidden && modalKind === 'board') renderBoard(); });
setInterval(drawGhosts, 10000);

/* modal */
let modalKind = '';
function openModal(kind, html) { modalKind = kind; $('#mBody').innerHTML = html; $('#modal').hidden = false; }
function closeModal() { $('#modal').hidden = true; modalKind = ''; }
$('#mX').onclick = closeModal; $('#modal').onclick = e => { if (e.target.id === 'modal') closeModal(); };

/* leaderboard */
let boardTab = 'xp';
function openBoard() { openModal('board', ''); renderBoard(); }
function renderBoard() {
  const rows = [...net.lb.values()].filter(r => r.pid !== P.pid && str(r.n, 16)).map(r => ({ pid: r.pid, n: str(r.n, 16), cc: col(r.cc), xp: num(r.xp, 0, 1e8), lvl: num(r.lvl, 1, 999, 1), st: num(r.st, 0, 1e5), dw: num(r.dw, 0, 1e5), gb: num(r.gb, 0, 5000), rw: num(r.rw, 0, 1e5) }));
  rows.push({ pid: P.pid, n: P.n || 'You', cc: P.cc, xp: P.xp, lvl: lvlOf(P.xp), st: Object.keys(P.stamps).length, dw: P.st.dw, gb: P.st.gb, rw: P.st.rw, me: 1 });
  const T = { xp: ['XP', r => r.xp], st: ['Stamps', r => r.st], dw: ['Duel wins', r => r.dw], gb: ['Best guess', r => r.gb], rw: ['Race wins', r => r.rw] };
  const f = T[boardTab][1]; rows.sort((a, b) => f(b) - f(a));
  $('#mBody').innerHTML = `<h2>Leaderboard</h2><p class="lede">Every explorer who has played, saved on the live server.</p><div class="tabsm">${Object.entries(T).map(([k, v]) => `<button data-k="${k}" class="${k === boardTab ? 'sel' : ''}">${v[0]}</button>`).join('')}</div>
  ${rows.slice(0, 60).map((r, i) => `<div class="lbr${r.me ? ' me' : ''}"><span class="rk">${i + 1}</span>${carSVG(r.cc)}<span><b>${esc(r.n)}${r.me ? ' (you)' : ''}</b><small>Level ${r.lvl} · ${r.st} stamps</small></span><span class="v">${f(r)}</span></div>`).join('')}
  ${net.live ? '' : '<p class="note">Offline: showing only you. The full board loads when the connection is back.</p>'}`;
  $('#mBody').querySelectorAll('[data-k]').forEach(b => b.onclick = () => { boardTab = b.dataset.k; renderBoard(); });
}
$('#bBoard').onclick = openBoard;
$('#meChip').onclick = () => { curTab = 'quests'; document.querySelectorAll('#tabs button').forEach(x => x.setAttribute('aria-selected', x.dataset.tab === 'quests')); $('#sheet').classList.remove('min'); renderSheet(); };
function musicBtn() { $('#bMusic').classList.toggle('on', Snd.on); }
$('#bMusic').onclick = () => { Snd.toggle(); musicBtn(); };

/* friends rooms */
let roomWant = '', pendingRoom = null;
function roomCode() { return Array.from(crypto.getRandomValues(new Uint8Array(4)), b => 'abcdefghjkmnpqrstuvwxyz23456789'[b % 31]).join(''); }
function joinRoom(code) { code = code.toLowerCase().replace(/[^a-z0-9]/g, '').slice(0, 8); if (code.length < 4) return; if (!net.live) { pendingRoom = code; return; } net.joinRoom(code); roomBeat(); history.replaceState(null, '', '#room=' + code); }
function roomBeat() { if (net.room) net.roomState({ n: P.n, cc: P.cc, lvl: lvlOf(P.xp), ...(raceState || {}) }); }
setInterval(roomBeat, 5000);
function roomMembers() { const t = Date.now(); const m = [...net.roomPeers.values()].filter(p => t - p.seen < 20000 && str(p.n, 16)).map(p => ({ pid: p.pid, n: str(p.n, 16), cc: col(p.cc), lvl: num(p.lvl, 1, 999, 1) })); return [{ pid: P.pid, n: P.n, cc: P.cc, lvl: lvlOf(P.xp), me: 1 }, ...m.filter(p => p.pid !== P.pid)]; }
function openRoom(want) { roomWant = want || roomWant; if (!net.room) joinRoom(roomCode()); openModal('room', ''); renderRoom(); }
function renderRoom() {
  if (modalKind !== 'room') return; const ms = roomMembers();
  $('#mBody').innerHTML = `<h2>Play with friends</h2><p class="lede">Share this room code or link. Everyone in the room plays the same game at the same time.</p>
  <div class="code">${esc(net.room || pendingRoom || '…')}</div>
  <div style="display:flex;gap:8px;flex-wrap:wrap"><button class="btn ghost" id="rmShare" style="flex:1">Share invite link</button></div>
  <label for="rmJoin">Or join a friend's room</label><div style="display:flex;gap:8px"><input type="text" id="rmJoin" maxlength="8" placeholder="Room code" autocapitalize="none" style="flex:1"><button class="btn ghost" id="rmJoinB">Join</button></div>
  <div class="hd">In this room (${ms.length})</div>${ms.map(p => `<div class="pl">${carSVG(p.cc)}<span><b>${esc(p.n)}${p.me ? ' (you)' : ''}</b><small>Level ${p.lvl}</small></span><span></span></div>`).join('')}
  ${net.live ? '' : '<p class="note">Connecting to the live server…</p>'}
  <div style="display:grid;gap:8px;margin-top:14px"><button class="btn hot" id="rmGuess">Start Guess the place for everyone</button><button class="btn" id="rmRace">Start a road trip race for everyone</button><button class="btn ghost" id="rmLeave">Leave room</button></div>`;
  $('#rmShare').onclick = async () => { const url = location.origin + location.pathname + '#room=' + net.room; try { if (navigator.share) { await navigator.share({ title: 'Cyprus Quest', text: `Join my Cyprus Quest room: ${net.room}`, url }); return; } } catch (e) { if (e && e.name === 'AbortError') return; } try { await navigator.clipboard.writeText(url); toast('Invite link copied', '#ffc84a'); } catch (e) { toast('Room code: ' + net.room, '#ffc84a'); } };
  $('#rmJoinB').onclick = () => { const v = $('#rmJoin').value; if (v.trim().length >= 4) { joinRoom(v); renderRoom(); } };
  $('#rmGuess').onclick = () => { const m = net.roomEv({ t: 'gstart', gid: rid(8), seed: rid(8), by: P.n }); closeModal(); if (m) startGuess({ seed: m.seed, room: true, gid: m.gid }); };
  $('#rmRace').onclick = () => { const m = net.roomEv({ t: 'rstart', race: rid(8), seed: rid(8), by: P.n }); closeModal(); if (m) startRace({ seed: m.seed, room: true, race: m.race }); };
  $('#rmLeave').onclick = () => { net.leaveRoom(); history.replaceState(null, '', location.pathname); closeModal(); };
  if (roomWant === 'guess') $('#rmGuess').focus(); else if (roomWant === 'race') $('#rmRace').focus();
}
net.on('roompeers', () => renderRoom());
net.on('room', m => {
  const by = str(m.by, 16) || 'A friend';
  if (m.t === 'gstart' && okId(m.gid) && okId(m.seed)) { if (busy()) return toast(`${by} started Guess the place`, '#8e5cf0'); toast(`${by} started Guess the place!`, '#8e5cf0'); closeModal(); startGuess({ seed: m.seed, room: true, gid: m.gid }); }
  else if (m.t === 'rstart' && okId(m.race) && okId(m.seed)) { if (busy()) return toast(`${by} started a race`, '#8e5cf0'); toast(`${by} started a road trip race!`, '#8e5cf0'); closeModal(); startRace({ seed: m.seed, room: true, race: m.race }); }
  else if (m.t === 'gans') onGuessAns(m);
  else if (m.t === 'ratk') onRaceAtk(m);
});
const busy = () => !$('#guessOv').hidden || !$('#raceOv').hidden || !$('#duelOv').hidden;

/* ================= Guess the place ================= */
let G = null, gmap = null;
function ensureGmap() { if (gmap) { setTimeout(() => gmap.invalidateSize(), 50); return; } gmap = L.map('gMap', { zoomControl: false, attributionControl: true, minZoom: 7 }); L.tileLayer('https://{s}.basemaps.cartocdn.com/rastertiles/voyager_nolabels/{z}/{x}/{y}{r}.png', { subdomains: 'abcd', maxZoom: 16, attribution: '© OpenStreetMap contributors © CARTO' }).addTo(gmap); gmap.on('click', e => { if (G && G.open) setGuess(e.latlng); }); }
async function startGuess({ seed, room = false, gid = null }) {
  if (G) return; Snd.init(); act = 'guessing'; presence();
  const r = rng(seed); const pool = shuffle(r, PLACES.filter(p => !p.nophoto)).slice(0, 9);
  toast('Loading photos…', '#0e7cc2', null, 1500);
  const info = await wikiInfo(pool.map(p => p.t)); const rounds = pool.filter(p => info[p.t] && info[p.t].img).slice(0, 5);
  if (rounds.length < 3) { toast('Could not load the photos. Check your connection and try again.', '#d8553a'); act = 'exploring'; return; }
  G = { seed, room, gid, rounds, info, i: -1, total: 0, open: false, layer: null, scores: new Map(), guessMk: null };
  $('#guessOv').hidden = false; ensureGmap(); G.layer = L.layerGroup().addTo(gmap); nextGuess(); renderGScores();
}
function setGuess(ll) { if (!G.guessMk) G.guessMk = L.marker(ll, { icon: L.divIcon({ className: '', iconSize: [0, 0], html: `<div class="gpin" style="--c:${P.cc}"></div>` }) }).addTo(G.layer); else G.guessMk.setLatLng(ll); G.pick = ll; const b = $('#gGo'); b.disabled = false; b.textContent = 'Guess!'; Snd.sfx('tap'); }
let gTimer = null;
async function nextGuess() {
  G.i++; if (G.i >= G.rounds.length) return endGuess();
  const p = G.rounds[G.i]; G.layer.clearLayers(); G.guessMk = null; G.pick = null; G.open = true;
  gmap.invalidateSize(); gmap.fitBounds([[CYPRUS.s, CYPRUS.w], [CYPRUS.n, CYPRUS.e]]);
  $('#gImg').src = G.info[p.t].img; $('#gCap').textContent = 'Where in Cyprus is this?'; $('#gRound').textContent = `${G.i + 1} / ${G.rounds.length}`;
  const b = $('#gGo'); b.disabled = true; b.textContent = 'Drop a pin on the map'; b.onclick = submitGuess;
  let left = 30; $('#gTimer').textContent = left; clearInterval(gTimer);
  gTimer = setInterval(() => { left--; $('#gTimer').textContent = left; if (left <= 5 && left > 0) Snd.sfx('beep'); if (left <= 0) { clearInterval(gTimer); submitGuess(); } }, 1000);
}
function submitGuess() {
  if (!G || !G.open) return; G.open = false; clearInterval(gTimer); const p = G.rounds[G.i];
  const d = G.pick ? dist(G.pick.lat, G.pick.lng, p.lat, p.lng) : 999, pts = G.pick ? Math.round(1000 * Math.exp(-d / 30)) : 0; G.total += pts; $('#gScore').textContent = G.total;
  L.marker([p.lat, p.lng], { icon: L.divIcon({ className: '', iconSize: [0, 0], html: `<div class="gpin" style="--c:#2fbf71"></div>` }) }).addTo(G.layer);
  if (G.pick) { L.polyline([G.pick, [p.lat, p.lng]], { color: '#d8553a', weight: 3, dashArray: '6 8' }).addTo(G.layer); gmap.fitBounds(L.latLngBounds([G.pick, [p.lat, p.lng]]).pad(.4), { maxZoom: 11 }); } else gmap.setView([p.lat, p.lng], 10);
  Snd.sfx(pts > 700 ? 'win' : pts > 300 ? 'good' : 'bad');
  const ex = (G.info[p.t].ex || '').split('. ')[0];
  $('#gCap').innerHTML = `<b style="font-size:20px">${esc(p.n)}</b> · ${G.pick ? km(d) + ' away' : 'no guess'} · +${pts}<br><span style="font-weight:600">${esc(ex)}${ex ? '.' : ''}</span>`;
  if (G.room) { net.roomEv({ t: 'gans', gid: G.gid, r: G.i, pts, total: G.total, n: P.n, cc: P.cc, lat: G.pick ? +G.pick.lat.toFixed(3) : null, lng: G.pick ? +G.pick.lng.toFixed(3) : null }); G.scores.set(P.pid, { n: P.n, cc: P.cc, total: G.total, r: G.i }); renderGScores(); }
  for (const [pid, s] of G.scores) if (pid !== P.pid && s.r === G.i && s.lat != null) L.marker([s.lat, s.lng], { icon: L.divIcon({ className: '', iconSize: [0, 0], html: `<div class="gpin" style="--c:${s.cc}" title="${esc(s.n)}"></div>` }) }).addTo(G.layer);
  const b = $('#gGo'); b.disabled = false; b.textContent = G.i + 1 < G.rounds.length ? 'Next photo' : 'See results'; b.onclick = nextGuess;
}
function onGuessAns(m) { if (!G || !G.room || m.gid !== G.gid) return; const pid = okId(m.from); if (!pid) return; G.scores.set(pid, { n: str(m.n, 16) || 'Friend', cc: col(m.cc), total: num(m.total, 0, 5000), r: num(m.r, 0, 9), lat: num(m.lat, 34, 36, null), lng: num(m.lng, 32, 35, null) }); renderGScores(); }
function renderGScores() { const el = $('#gScores'); if (!G || !G.room) { el.innerHTML = ''; return; } const arr = [...G.scores.values()].sort((a, b) => b.total - a.total); el.innerHTML = arr.map((s, i) => `<span style="border-left:4px solid ${s.cc}">${i + 1}. ${esc(s.n)} ${s.total}</span>`).join(''); }
function endGuess() {
  const g = G; const isBest = g.total > P.st.gb; P.st.gb = Math.max(P.st.gb, g.total); P.st.gp++; saveP(); addXp(Math.round(g.total / 25));
  for (const p of g.rounds) P.seen[p.id] = 1; saveP();
  closeGuess();
  const arr = g.room ? [...g.scores.values()].sort((a, b) => b.total - a.total) : [];
  openModal('gres', `<h2>${g.total} points</h2><p class="lede">${isBest ? 'New personal best! ' : ''}+${Math.round(g.total / 25)} XP. Want to visit them for real in the game?</p>
  ${arr.length > 1 ? `<div class="hd">Room results</div>${arr.map((s, i) => `<div class="pl"><span class="rk">${i + 1}</span><span><b>${esc(s.n)}</b></span><span class="v" style="font-family:'Lilita One';color:var(--terra)">${s.total}</span></div>`).join('')}` : ''}
  <div class="hd">The places</div>${g.rounds.map(p => liRow(p, dist(P.lat, P.lng, p.lat, p.lng))).join('')}
  <button class="btn hot wide" id="grAgain" style="margin-top:12px">Play again</button>`);
  $('#mBody').querySelectorAll('[data-id]').forEach(x => x.onclick = () => { closeModal(); const p = placesById.get(x.dataset.id); map.setView([p.lat, p.lng], 12); openCard(p.id); });
  $('#grAgain').onclick = () => { closeModal(); if (g.room) openRoom('guess'); else startGuess({ seed: rid(8) }); };
}
function closeGuess() { clearInterval(gTimer); G = null; $('#guessOv').hidden = true; act = 'exploring'; presence(); }
$('#gX').onclick = closeGuess;

/* ================= Road trip race ================= */
let R = null, rmap = null, raceState = null;
function makeRoute(seed) {
  const r = rng(seed); const towns = PLACES.filter(p => p.c === 'town'); let a, b, n = 0;
  do { a = pick(r, towns); b = pick(r, towns); n++; } while (n < 80 && (a === b || dist(a.lat, a.lng, b.lat, b.lng) < 35 || dist(a.lat, a.lng, b.lat, b.lng) > 140));
  const wps = []; const used = new Set([a.id, b.id]);
  for (const f of [.25, .5, .75]) { const lat = a.lat + (b.lat - a.lat) * f, lng = a.lng + (b.lng - a.lng) * f; let best = null, bd = 22; for (const p of PLACES) { if (used.has(p.id) || p.c === 'town' || p.nophoto) continue; const d = dist(lat, lng, p.lat, p.lng); if (d < bd) { bd = d; best = p; } } if (best) { used.add(best.id); wps.push({ ...best, f }); } }
  const pts = [a, ...wps, b].map(p => [p.lat, p.lng]); const cum = [0]; for (let i = 1; i < pts.length; i++) cum.push(cum[i - 1] + dist(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1]));
  const L0 = cum[cum.length - 1]; const wpAt = wps.map((w, i) => cum[i + 1] / L0);
  return { a, b, wps, pts, cum, len: L0, wpAt };
}
function posAt(rt, s) { const d = Math.max(0, Math.min(1, s)) * rt.len; let i = 1; while (i < rt.cum.length - 1 && rt.cum[i] < d) i++; const k = (d - rt.cum[i - 1]) / ((rt.cum[i] - rt.cum[i - 1]) || 1); const A = rt.pts[i - 1], B = rt.pts[i]; return [A[0] + (B[0] - A[0]) * k, A[1] + (B[1] - A[1]) * k, B[1] < A[1]]; }
const BOTS = [['Grandma’s Lada', '#ff4f9a'], ['Halloumi Express', '#ffc84a'], ['Goat Taxi', '#8e5cf0']];
async function startRace({ seed, bots = false, room = false, race = null }) {
  if (R) return; Snd.init(); act = 'racing'; presence();
  const rt = makeRoute(seed); const info = await wikiInfo(rt.wps.map(w => w.t));
  R = { rt, info, room, race, prog: 0, heat: 0, stall: 0, block: null, fin: 0, t0: 0, started: false, done: false, items: { goat: 1, oil: 1 }, nextHaz: 0, snapped: new Set(), passedWp: new Set(), bots: bots ? BOTS.map(([n, c], i) => ({ id: 'bot' + i, n, cc: c, prog: 0, v: 1 / (58 + i * 5 + Math.random() * 6), slow: 0, fin: 0 })) : [], mk: new Map(), others: new Map() };
  raceState = room ? { race, p: 0, fin: 0 } : null;
  $('#raceOv').hidden = false; $('#rTitle').textContent = `${rt.a.n} → ${rt.b.n}`;
  if (!rmap) { rmap = L.map('rMapEl', { zoomControl: false, attributionControl: true }); L.tileLayer('https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png', { subdomains: 'abcd', maxZoom: 16, attribution: '© OpenStreetMap contributors © CARTO' }).addTo(rmap); }
  R.layer = L.layerGroup().addTo(rmap);
  L.polyline(rt.pts, { color: '#6d6258', weight: 12, opacity: .85, lineCap: 'round', lineJoin: 'round' }).addTo(R.layer);
  L.polyline(rt.pts, { color: '#fff6d8', weight: 2, dashArray: '8 10' }).addTo(R.layer);
  [rt.a, ...rt.wps, rt.b].forEach(p => L.marker([p.lat, p.lng], { icon: pinIcon({ ...p, cur: 1 }), interactive: false }).addTo(R.layer));
  rmap.getContainer().classList.add('zl'); rmap.invalidateSize(); rmap.fitBounds(L.latLngBounds(rt.pts).pad(.15)); setTimeout(() => { if (R) { rmap.invalidateSize(); rmap.fitBounds(L.latLngBounds(rt.pts).pad(.15)); } }, 120);
  renderItems(); $('#rGas').disabled = true; $('#rAlert').hidden = true; $('#rFog').hidden = true;
  const big = $('#rBig'); for (const s of ['3', '2', '1']) { big.textContent = s; Snd.sfx('beep'); await sleep(800); if (!R) return; }
  big.textContent = 'GO!'; Snd.sfx('go'); Snd.intense(true); setTimeout(() => { if (big.textContent === 'GO!') big.textContent = ''; }, 700);
  R.started = true; R.t0 = performance.now(); R.nextHaz = R.t0 + 6000 + Math.random() * 3000; R.last = R.t0; R.botAtk = R.t0 + 15000 + Math.random() * 10000; $('#rGas').disabled = false;
  requestAnimationFrame(raceLoop);
}
function racers() {
  const list = [{ id: P.pid, n: P.n || 'You', cc: P.cc, prog: R.prog, fin: R.fin, me: 1 }, ...R.bots.map(b => ({ id: b.id, n: b.n, cc: b.cc, prog: b.prog, fin: b.fin, bot: 1 }))];
  if (R.room) { const t = Date.now(); for (const p of net.roomPeers.values()) if (p.race === R.race && p.pid !== P.pid && t - p.seen < 15000) list.push({ id: p.pid, n: str(p.n, 16) || 'Friend', cc: col(p.cc), prog: num(p.p, 0, 1), fin: num(p.fin, 0, 1e6) }); }
  return list.sort((a, b) => (a.fin && b.fin) ? a.fin - b.fin : a.fin ? -1 : b.fin ? 1 : b.prog - a.prog);
}
function renderItems() { $('#rItems').innerHTML = `<button data-w="goat" ${R.items.goat ? '' : 'disabled'}>Goats ×${R.items.goat}</button><button data-w="oil" ${R.items.oil ? '' : 'disabled'}>Oil slick ×${R.items.oil}</button>`; $('#rItems').querySelectorAll('button').forEach(b => b.onclick = () => raceAttack(b.dataset.w)); }
function raceAttack(w) {
  if (!R || !R.started || R.done || !R.items[w]) return; const list = racers(); const myI = list.findIndex(x => x.me);
  const tgt = myI > 0 ? list[myI - 1] : list[1]; if (!tgt || tgt.fin) { toast('Nobody to hit right now', '#ffc84a'); return; }
  R.items[w]--; renderItems(); Snd.sfx(w === 'goat' ? 'baa' : 'whoosh');
  if (tgt.bot) { const b = R.bots.find(x => x.id === tgt.id); b.slow = performance.now() + (w === 'goat' ? 3500 : 2500); toast(`${w === 'goat' ? 'Goats' : 'Oil'} hit ${b.n}!`, P.cc); }
  else { net.roomEv({ t: 'ratk', race: R.race, to: tgt.id, w, n: P.n, cc: P.cc }); toast(`${w === 'goat' ? 'Goats' : 'Oil'} sent at ${tgt.n}!`, P.cc); }
}
function onRaceAtk(m) { if (!R || !R.room || m.race !== R.race || m.to !== P.pid || R.done) return; hitMe(m.w === 'oil' ? 'oil' : 'goat', str(m.n, 16) || 'A friend'); }
function hitMe(w, by) {
  if (!R || R.fin) return; vib([150, 60, 150]); Snd.sfx(w === 'goat' ? 'baa' : 'whoosh');
  if (w === 'goat') { R.block = { kind: 'goat', need: 3 }; showAlert(`<b>Goats on the road!</b>${GOAT.replace('<svg', '<svg style="width:120px;height:96px"')}<p>${esc(by)} sent goats. Honk 3 times!</p><button class="btn sun wide" id="raHonk">HONK! (3)</button>`); $('#raHonk').onclick = honk; }
  else { R.stall = performance.now() + 1800; $('#rMapEl').animate([{ transform: 'rotate(0)' }, { transform: 'rotate(8deg)' }, { transform: 'rotate(-8deg)' }, { transform: 'rotate(0)' }], { duration: 900 }); toast(`${by} hit you with an oil slick!`, '#d8553a'); }
}
function honk() { if (!R || !R.block) return; R.block.need--; Snd.sfx('horn'); vib(20); const b = $('#raHonk'); if (R.block.need <= 0) { R.block = null; $('#rAlert').hidden = true; Snd.sfx('baa'); } else if (b) b.textContent = `HONK! (${R.block.need})`; }
function showAlert(html) { const a = $('#rAlert'); a.innerHTML = html; a.hidden = false; }
function hairpin() {
  R.block = { kind: 'turn', t0: performance.now(), zs: .25 + Math.random() * .45 };
  showAlert(`<b>Hairpin bend!</b><p>Brake when the needle is in the gold zone.</p><div class="meter" style="position:relative;left:0;right:0;bottom:0;margin:10px 0;background:#e9e2d2"><div class="z" style="left:${R.block.zs * 100}%;width:20%"></div><div class="n" id="raN" style="background:#13232e"></div></div><button class="btn hot wide" id="raBrake">BRAKE!</button>`);
  $('#raBrake').onclick = () => { if (!R || !R.block || R.block.kind !== 'turn') return; const ok = R.block.pos >= R.block.zs && R.block.pos <= R.block.zs + .2; R.block = null; $('#rAlert').hidden = true; if (ok) { Snd.sfx('good'); R.prog += .012; toast('Perfect turn! Boost', '#2fbf71', null, 1500); } else { Snd.sfx('bad'); R.stall = performance.now() + 1200; R.prog = Math.max(0, R.prog - .01); toast('Spun out!', '#d8553a', null, 1500); } };
}
function snapPrompt(w) {
  const img = R.info[w.t] && R.info[w.t].img; R.block = { kind: 'snap', until: performance.now() + 2600, w };
  showAlert(`${img ? `<img src="${esc(img)}" alt="">` : ''}<b>${esc(w.n)}</b><p>Quick, snap it for a boost!</p><button class="btn sun wide" id="raSnap">SNAP!</button>`);
  $('#raSnap').onclick = () => { if (!R || !R.block || R.block.kind !== 'snap') return; R.block = null; $('#rAlert').hidden = true; Snd.sfx('snap'); R.prog += .03; P.seen[w.id] = 1; saveP(); addXp(10); const k = Math.random() < .5 ? 'goat' : 'oil'; R.items[k]++; renderItems(); toast(`Snapped ${w.n}! Boost and +1 ${k === 'goat' ? 'goats' : 'oil slick'}`, '#2fbf71', null, 2200); };
}
let lastPub = 0;
function raceLoop(now) {
  if (!R || R.done) return; const dt = Math.min(.1, (now - R.last) / 1000); R.last = now;
  R.heat = Math.max(0, R.heat - 32 * dt); $('#rHeat i').style.width = R.heat + '%';
  if (R.block && R.block.kind === 'turn') { const t = (now - R.block.t0) / 1000; R.block.pos = (Math.sin(t * 3.2) + 1) / 2; const n = $('#raN'); if (n) n.style.left = R.block.pos * 100 + '%'; if (t > 5) { R.block = null; $('#rAlert').hidden = true; R.stall = now + 1200; toast('Too slow on the bend!', '#d8553a', null, 1500); } }
  if (R.block && R.block.kind === 'snap' && now > R.block.until) { R.block = null; $('#rAlert').hidden = true; }
  if (!R.block && now > R.nextHaz && !R.fin) { R.nextHaz = now + 8000 + Math.random() * 5000; Math.random() < .55 ? hairpin() : hitMe('goat', 'A wild herd'); }
  R.rt.wpAt.forEach((f, i) => { if (R.prog >= f && !R.passedWp.has(i) && !R.fin) { R.passedWp.add(i); if (!R.block) snapPrompt(R.rt.wps[i]); } });
  for (const b of R.bots) { if (b.fin) continue; const slow = now < b.slow ? .15 : 1; b.prog = Math.min(1, b.prog + b.v * slow * dt * (.85 + Math.random() * .3)); if (b.prog >= 1) b.fin = now - R.t0 + Math.random(); }
  if (R.bots.length && now > R.botAtk && !R.fin) { R.botAtk = now + 18000 + Math.random() * 12000; const b = pick(Math.random, R.bots); if (!R.block) { hitMe(Math.random() < .6 ? 'goat' : 'oil', b.n); } }
  const list = racers();
  for (const x of list) { const [lat, lng, l] = posAt(R.rt, x.prog); let o = R.mk.get(x.id); const html = `<div class="car${l ? ' l' : ''}${x.me ? ' me' : ''}" style="--c:${x.cc}">${carSVG(x.cc)}<b>${esc(x.n)}</b></div>`; if (!o) { o = L.marker([lat, lng], { icon: L.divIcon({ className: '', iconSize: [0, 0], html }), zIndexOffset: x.me ? 1000 : 500, interactive: false }).addTo(R.layer); o._h = html; R.mk.set(x.id, o); } else { o.setLatLng([lat, lng]); if (o._h !== html) { o.setIcon(L.divIcon({ className: '', iconSize: [0, 0], html })); o._h = html; } } }
  const myI = list.findIndex(x => x.me); $('#rPos').textContent = `${ordinal(myI + 1)} of ${list.length}`;
  $('#rStand').innerHTML = list.map((x, i) => `<div><i style="background:${x.cc}"></i>${i + 1}. ${esc(x.n)} ${x.fin ? 'finished' : Math.round(x.prog * 100) + '%'}</div>`).join('');
  $('#rGas').disabled = !!R.block || now < R.stall || !!R.fin;
  $('#rInfo').textContent = now < R.stall ? 'Engine stalled! Wait a moment…' : R.heat > 90 ? 'Too hot! Ease off' : R.heat > 60 ? 'Turbo zone!' : `${Math.round(R.prog * R.rt.len)} of ${Math.round(R.rt.len)} km`;
  if (R.room && now - lastPub > 250) { lastPub = now; raceState = { race: R.race, p: +R.prog.toFixed(4), fin: R.fin ? Math.round(R.fin) : 0 }; roomBeat(); }
  if (R.prog >= 1 && !R.fin) { R.fin = now - R.t0; raceState = R.room ? { race: R.race, p: 1, fin: Math.round(R.fin) } : null; roomBeat(); Snd.sfx('win'); $('#rBig').textContent = 'FINISH!'; }
  if (R.fin && (list.every(x => x.fin) || now - R.t0 > R.fin + (R.room ? 20000 : 6000))) return endRace(list);
  requestAnimationFrame(raceLoop);
}
$('#rGas').addEventListener('pointerdown', e => { e.preventDefault(); if (!R || !R.started || R.done || R.block || R.fin || performance.now() < R.stall) return; R.heat += 9; let k = 1 / 160; if (R.heat > 60 && R.heat <= 90) k *= 1.6; if (R.heat > 100) { R.heat = 50; R.stall = performance.now() + 1800; Snd.sfx('bad'); vib(80); toast('Overheated!', '#d8553a', null, 1400); return; } R.prog = Math.min(1, R.prog + k); Snd.sfx('engine'); const b = $('#rGas'); b.classList.add('pop'); setTimeout(() => b.classList.remove('pop'), 60); });
function endRace(list) {
  const rr = R; rr.done = true; Snd.intense(false); const pos = list.findIndex(x => x.me) + 1; const xp = [0, 150, 90, 60, 40][pos] || 30;
  P.st.rp++; if (pos === 1) P.st.rw++; saveP(); addXp(xp); closeRace();
  openModal('rres', `<h2>${pos === 1 ? 'You won!' : `You came ${ordinal(pos)}`}</h2><p class="lede">${esc(rr.rt.a.n)} to ${esc(rr.rt.b.n)} · ${Math.round(rr.rt.len)} km · +${xp} XP</p>
  ${list.map((x, i) => `<div class="pl"><span class="rk">${i + 1}</span><span><b>${esc(x.n)}${x.me ? ' (you)' : ''}</b><small>${x.fin ? (x.fin / 1000).toFixed(1) + ' s' : 'still driving'}</small></span><span></span></div>`).join('')}
  <div class="hd">Sights on the way</div>${rr.rt.wps.map(p => liRow(p, dist(P.lat, P.lng, p.lat, p.lng))).join('')}
  <button class="btn hot wide" id="rrAgain" style="margin-top:12px">Race again</button>`);
  $('#mBody').querySelectorAll('[data-id]').forEach(x => x.onclick = () => { closeModal(); const p = placesById.get(x.dataset.id); map.setView([p.lat, p.lng], 12); openCard(p.id); });
  $('#rrAgain').onclick = () => { closeModal(); if (rr.room) openRoom('race'); else startRace({ seed: rid(8), bots: true }); };
}
function closeRace() { if (R) { R.done = true; if (rmap && R.layer) rmap.removeLayer(R.layer); } R = null; raceState = null; $('#raceOv').hidden = true; $('#rBig').textContent = ''; Snd.intense(false); act = 'exploring'; presence(); }
$('#rX').onclick = closeRace;

/* ================= Duels ================= */
let D = null, dmap = null;
const invites = new Map();
function invite(pid) {
  if (!net.live) return toast('Not connected yet', '#d8553a'); if (busy()) return;
  const p = onlineList().find(x => x.pid === pid); if (!p) return toast('That explorer just went offline', '#d8553a');
  const did = rid(8); invites.set(did, { pid, n: p.n, cc: p.cc, t: Date.now() }); net.dm(pid, { t: 'inv', did, n: P.n, cc: P.cc, lvl: lvlOf(P.xp) });
  toast(`Challenge sent to ${p.n}. Waiting…`, p.cc, null, 6000);
  setTimeout(() => { if (invites.has(did)) { invites.delete(did); toast(`${p.n} didn't answer`, '#5b6b75'); } }, 25000);
}
net.on('dm', m => {
  const from = okId(m.from); if (!from) return; const n = str(m.n, 16) || 'An explorer', cc = col(m.cc), did = okId(m.did); if (!did) return;
  if (m.t === 'inv') {
    if (busy()) { net.dm(from, { t: 'busy', did }); return; } Snd.sfx('horn'); vib([100, 50, 100]);
    toast(`${n} (level ${num(m.lvl, 1, 999, 1)}) challenges you to a duel!`, cc, [{ label: 'Accept', fn: () => { net.dm(from, { t: 'acc', did, n: P.n, cc: P.cc }); D_wait = { did, from, n, cc, t: Date.now() }; toast('Accepted! Starting…', cc, null, 2000); } }, { label: 'No thanks', fn: () => net.dm(from, { t: 'dec', did }) }], 15000);
  } else if (m.t === 'acc' && invites.has(did)) { const iv = invites.get(did); invites.delete(did); const seed = rid(8); net.dm(from, { t: 'dstart', did, seed, n: P.n, cc: P.cc }); startDuel({ did, seed, opp: { pid: from, n: iv.n, cc: iv.cc } }); }
  else if (m.t === 'dec' && invites.has(did)) { invites.delete(did); toast(`${n} declined this time`, '#5b6b75'); }
  else if (m.t === 'busy' && invites.has(did)) { invites.delete(did); toast('They are busy in another game right now', '#5b6b75'); }
  else if (m.t === 'dstart' && D_wait && D_wait.did === did) { const w = D_wait; D_wait = null; if (okId(m.seed)) startDuel({ did, seed: m.seed, opp: { pid: from, n: w.n, cc: w.cc } }); }
  else if (m.t === 'dans' && D && D.did === did) { D.oppAns[num(m.r, 0, 2)] = { v: num(m.v, -1, 1e6), ms: num(m.ms, 0, 1e6) }; }
  else if (m.t === 'dquit' && D && D.did === did) { toast(`${D.opp.n} left the duel. +20 XP for showing up`, '#5b6b75'); D.oppQuit = true; closeDuel(false); addXp(20); }
});
let D_wait = null;
async function startDuel({ bot = false, seed, did = null, opp = null }) {
  if (D) return; Snd.init(); act = 'in a duel'; presence();
  const r = rng(seed); const pinP = pick(r, PLACES); let A, B, n = 0; do { A = pick(r, PLACES); B = pick(r, PLACES); n++; } while (n < 50 && (A === B || dist(A.lat, A.lng, B.lat, B.lng) < 20)); const dir = pick(r, ['north', 'south', 'east', 'west']);
  D = { bot, did, seed, opp: opp || { n: 'Goat Bot', cc: '#5d8a2f' }, r: 0, me: 0, op: 0, myAns: [], oppAns: [], pinP, A, B, dir };
  $('#duelOv').hidden = false; $('#dMeCar').innerHTML = carSVG(P.cc); $('#dMeN').textContent = P.n || 'You'; $('#dOpCar').innerHTML = carSVG(D.opp.cc); $('#dOpN').textContent = D.opp.n; $('#dMeS').textContent = 0; $('#dOpS').textContent = 0; $('#dTitle').textContent = bot ? 'Practice duel' : 'Duel';
  for (let i = 0; i < 3; i++) { if (!D) return; D.r = i; $('#dRound').textContent = `Round ${i + 1} / 3`; const mine = await [roundPin, roundCompass, roundTap][i](); if (!D) return;
    D.myAns[i] = mine; if (!bot) net.dm(D.opp.pid, { t: 'dans', did, r: i, v: mine.v, ms: mine.ms });
    const op = await oppAnswer(i); if (!D) return; const better = i === 0 ? (mine.v < op.v ? 1 : mine.v > op.v ? -1 : 0) : i === 1 ? (mine.v !== op.v ? (mine.v > op.v ? 1 : -1) : mine.v ? (mine.ms < op.ms ? 1 : -1) : 0) : (mine.v > op.v ? 1 : mine.v < op.v ? -1 : 0);
    if (better > 0) D.me++; else if (better < 0) D.op++; $('#dMeS').textContent = D.me; $('#dOpS').textContent = D.op;
    const desc = i === 0 ? `You: ${km(mine.v)} off · ${D.opp.n}: ${op.v >= 999 ? 'no pin' : km(op.v) + ' off'}` : i === 1 ? `You: ${mine.v ? 'right' : 'wrong'} · ${D.opp.n}: ${op.v ? 'right' : 'wrong'}` : `You: ${mine.v} taps · ${D.opp.n}: ${op.v} taps`;
    $('#dMsg').textContent = (better > 0 ? 'You win the round! ' : better < 0 ? `${D.opp.n} wins the round. ` : 'Draw. ') + desc; Snd.sfx(better > 0 ? 'good' : better < 0 ? 'bad' : 'beep'); await sleep(2600); }
  if (!D) return; const won = D.me > D.op, draw = D.me === D.op; const o = D.opp.n;
  if (!bot) { if (won) P.st.dw++; else if (!draw) P.st.dl++; } saveP(); addXp(won ? (bot ? 60 : 120) : draw ? 40 : 25);
  closeDuel(false); Snd.sfx(won ? 'win' : 'lose');
  openModal('dres', `<h2>${won ? 'You won the duel!' : draw ? "It's a draw" : `${esc(o)} wins`}</h2><p class="lede">${D_last.me} : ${D_last.op} against ${esc(o)} · +${won ? (bot ? 60 : 120) : draw ? 40 : 25} XP</p><p>${esc(D_last.pinP.n)}, ${esc(D_last.A.n)} and ${esc(D_last.B.n)} were in this duel. Tap one to look it up.</p>${[D_last.pinP, D_last.A, D_last.B].map(p => liRow(p, dist(P.lat, P.lng, p.lat, p.lng))).join('')}`);
  $('#mBody').querySelectorAll('[data-id]').forEach(x => x.onclick = () => { closeModal(); const p = placesById.get(x.dataset.id); map.setView([p.lat, p.lng], 12); openCard(p.id); });
}
let D_last = null;
async function oppAnswer(i) {
  if (D.bot) { await sleep(400 + Math.random() * 900); return i === 0 ? { v: 4 + Math.random() * 45 } : i === 1 ? { v: Math.random() < .7 ? 1 : 0, ms: 1500 + Math.random() * 3500 } : { v: 32 + Math.floor(Math.random() * 30) }; }
  const t0 = Date.now(); while (D && !D.oppAns[i] && !D.oppQuit && Date.now() - t0 < 30000) { $('#dMsg').textContent = `Waiting for ${D.opp.n}…`; await sleep(250); }
  return D && D.oppAns[i] ? D.oppAns[i] : { v: i === 0 ? 999 : 0, ms: 99999 };
}
function dTimer(sec, onEnd) { let left = sec; $('#dTimer').textContent = left + 's'; const iv = setInterval(() => { left--; $('#dTimer').textContent = Math.max(0, left) + 's'; if (left <= 3 && left > 0) Snd.sfx('beep'); if (left <= 0) { clearInterval(iv); onEnd(); } }, 1000); return () => clearInterval(iv); }
function roundPin() {
  return new Promise(res => {
    const p = D.pinP; const st = $('#dStage'); st.innerHTML = `<div id="dQ">Pin <span style="color:var(--sun)">${esc(p.n)}</span> on the map</div><div id="dMap"></div>`; $('#dMsg').textContent = 'Tap the map, then lock it in.';
    $('#dFoot').innerHTML = '<span id="dMsg" style="flex:1">Tap the map, then lock it in.</span><button class="btn hot" id="dLock" disabled>Lock in</button>';
    if (dmap) { dmap.remove(); dmap = null; } dmap = L.map('dMap', { zoomControl: false, attributionControl: true, minZoom: 7 }); L.tileLayer('https://{s}.basemaps.cartocdn.com/rastertiles/voyager_nolabels/{z}/{x}/{y}{r}.png', { subdomains: 'abcd', maxZoom: 15, attribution: '© OpenStreetMap contributors © CARTO' }).addTo(dmap); dmap.fitBounds([[CYPRUS.s, CYPRUS.w], [CYPRUS.n, CYPRUS.e]]);
    let mk = null, pickLL = null, done = false; const t0 = Date.now();
    dmap.on('click', e => { if (done) return; pickLL = e.latlng; if (!mk) mk = L.marker(pickLL, { icon: L.divIcon({ className: '', iconSize: [0, 0], html: `<div class="gpin" style="--c:${P.cc}"></div>` }) }).addTo(dmap); else mk.setLatLng(pickLL); $('#dLock').disabled = false; Snd.sfx('tap'); });
    const fin = () => { if (done) return; done = true; stop(); const d = pickLL ? dist(pickLL.lat, pickLL.lng, p.lat, p.lng) : 999; L.marker([p.lat, p.lng], { icon: L.divIcon({ className: '', iconSize: [0, 0], html: '<div class="gpin" style="--c:#2fbf71"></div>' }) }).addTo(dmap); if (pickLL) L.polyline([pickLL, [p.lat, p.lng]], { color: '#d8553a', dashArray: '6 8' }).addTo(dmap); $('#dFoot').innerHTML = '<span id="dMsg" style="flex:1"></span>'; res({ v: +d.toFixed(2), ms: Date.now() - t0 }); };
    const stop = dTimer(20, fin); $('#dLock').onclick = fin;
  });
}
function roundCompass() {
  return new Promise(res => {
    const { A, B, dir } = D; const correct = dir === 'north' ? (A.lat > B.lat ? 0 : 1) : dir === 'south' ? (A.lat < B.lat ? 0 : 1) : dir === 'east' ? (A.lng > B.lng ? 0 : 1) : (A.lng < B.lng ? 0 : 1);
    $('#dStage').innerHTML = `<div id="dQ">Compass clash: which is further <span style="color:var(--sun)">${dir}</span>?</div><div id="dOpts"><button data-i="0">${esc(A.n)}</button><button data-i="1">${esc(B.n)}</button></div>`;
    $('#dFoot').innerHTML = '<span id="dMsg">Fastest right answer wins.</span>'; const t0 = Date.now(); let done = false;
    const fin = i => { if (done) return; done = true; stop(); const btns = $('#dStage').querySelectorAll('[data-i]'); btns[correct].classList.add('ok'); if (i != null && i !== correct) btns[i].classList.add('no'); res({ v: i === correct ? 1 : 0, ms: Date.now() - t0 }); };
    $('#dStage').querySelectorAll('[data-i]').forEach(b => b.onclick = () => fin(+b.dataset.i)); const stop = dTimer(10, () => fin(null));
  });
}
function roundTap() {
  return new Promise(async res => {
    $('#dStage').innerHTML = `<div id="dQ">Tap duel! Mash the button</div><div style="flex:1;display:grid;place-items:center"><button id="dTap" disabled>3</button></div>`; $('#dFoot').innerHTML = '<span id="dMsg">Get ready…</span>';
    const b = $('#dTap'); for (const s of ['3', '2', '1']) { b.textContent = s; Snd.sfx('beep'); await sleep(700); if (!D) return res({ v: 0 }); }
    let taps = 0; b.textContent = 'TAP!'; b.disabled = false; Snd.sfx('go');
    b.onpointerdown = e => { e.preventDefault(); taps++; Snd.sfx('tap'); b.classList.add('pop'); setTimeout(() => b.classList.remove('pop'), 50); $('#dMsg').textContent = taps + ' taps'; };
    dTimer(8, () => { b.disabled = true; b.onpointerdown = null; res({ v: taps, ms: 0 }); });
  });
}
function closeDuel(quit = true) { if (D && quit && !D.bot && D.opp.pid) net.dm(D.opp.pid, { t: 'dquit', did: D.did }); D_last = D; D = null; $('#duelOv').hidden = true; if (dmap) { dmap.remove(); dmap = null; } act = 'exploring'; presence(); }
$('#dX').onclick = () => closeDuel(true);

/* ================= onboarding ================= */
let obCol = P.cc, obTown = 'nicosia';
function openOnboard() {
  drawPoster(); $('#onboard').hidden = false; $('#obName').value = P.n; obCol = P.cc;
  const renderOb = () => { $('#obSw').innerHTML = COLORS.map(c => `<button data-c="${c}" class="${c === obCol ? 'sel' : ''}" style="background:${c}" aria-label="Car colour ${c}"></button>`).join(''); $('#obTown').innerHTML = (P.n ? [] : TOWNS).map(t => `<button data-t="${t.id}" class="${t.id === obTown ? 'sel' : ''}">${esc(t.n)}</button>`).join('') || '<p class="note">You keep your current spot on the map.</p>'; $('#obGo').disabled = !$('#obName').value.trim(); $('#obGo').textContent = P.n ? 'Save' : 'Start exploring'; };
  renderOb(); $('#obName').oninput = renderOb;
  $('#obSw').onclick = e => { const b = e.target.closest('button'); if (b) { obCol = b.dataset.c; renderOb(); } };
  $('#obTown').onclick = e => { const b = e.target.closest('button'); if (b) { obTown = b.dataset.t; renderOb(); } };
  $('#obGo').onclick = () => {
    const first = !P.n; P.n = str($('#obName').value, 16); P.cc = obCol; if (first) { const t = placesById.get(obTown); P.lat = t.lat; P.lng = t.lng; P.stamps = {}; }
    saveP(); $('#onboard').hidden = true; Snd.init(); musicBtn(); hud(); drawMe(); meMk.setLatLng([P.lat, P.lng]); map.setView([P.lat, P.lng], first ? 12 : map.getZoom()); presence(); pushBoard(); renderSheet();
    if (first) { toast(`Welcome to Cyprus, ${P.n}! Tap a pin on the map, drive there and check in.`, P.cc, null, 7000); loadAround(P.lat, P.lng); }
    if (pendingRoom || net.room) openRoom();
  };
}

/* ================= start ================= */
let updatedAt = null; placesUpdated().then(d => { updatedAt = d; if (curTab === 'explore') renderSheet(); });
hud(); drawMe(); zoomUI(); renderSheet(); musicBtn();
const hashRoom = new URLSearchParams(location.hash.slice(1)).get('room'); if (hashRoom) pendingRoom = hashRoom.toLowerCase().replace(/[^a-z0-9]/g, '').slice(0, 8);
net.connect();
if (!P.n) openOnboard(); else { loadAround(P.lat, P.lng); if (pendingRoom) setTimeout(() => openRoom(), 800); }
addEventListener('hashchange', () => { const r = new URLSearchParams(location.hash.slice(1)).get('room'); if (r && P.n && r !== net.room) { joinRoom(r); openRoom(); } });
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') { Snd.resume(); presence(); hud(); } });
window.__cq = { P, placesById, net, map };
