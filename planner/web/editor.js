// 2D editor: drawing, tools, selection, properties panel, undo and files.
'use strict';

const $ = s => document.querySelector(s);
const canvas = $('#plan');
let ctx = canvas.getContext('2d');       // swapped for an SVG recorder while exporting
const STORE = 'house-planner-v1';

const App = {
  plan: null, floor: 0, tool: 'select', layer: 'plan', show3d: { plan: true, roof: true, struct: false, elec: false, plumb: false }, guide: null, kind: null, sel: null, view: '2d',
  doorFrac: null,
  cam: { s: 60, ox: 200, oy: 600 },
  draft: [], cursor: null, drag: null,
  opts: { snap: 0.05, dims: true, ghost: true, swing: true, facing: true, sizes: true },
  newWall: 'wall', newDoor: 'swing',
  history: [], future: [],
};
const F = () => App.plan.floors[App.floor];
const ordinal = n => n + (n % 100 >= 11 && n % 100 <= 13 ? 'th' : ({ 1: 'st', 2: 'nd', 3: 'rd' })[n % 10] || 'th');
const floorName = i => i === 0 ? 'Ground floor' : ordinal(i + 1) + ' floor';
const floorCode = i => i === 0 ? 'gf' : (i + 1) + 'f';
const wallById = (id, fl = F()) => fl.walls.find(w => w.id === id);

// ---------- history & storage ----------
let lastSaved = '';
function commit() {
  const s = JSON.stringify(App.plan);
  if (s === lastSaved) return;
  App.history.push(lastSaved);
  if (App.history.length > 100) App.history.shift();
  App.future = [];
  lastSaved = s;
  persist();
}
function persist() {
  markDirty();
}

// Projects and saving. With the planner server each project is a file in data/projects; without it (GitHub Pages, or any static host)
// projects live in this browser's IndexedDB, which has room for very large plans.
let savedJson = null, savedAt = null, saveFailed = false, saveTimer = 0;
const AUTOSAVE_KEY = 'house-planner-autosave', LS_PROJECTS = 'house-planner-projects', LS_CUR = 'house-planner-current';
const JSON_HEADERS = { 'Content-Type': 'application/json' };
App.server = false; App.pid = null; App.projects = [];
App.opts.autosave = (() => { try { return localStorage.getItem(AUTOSAVE_KEY) !== 'off'; } catch (e) { return true; } })();
const localDb = () => { try { return JSON.parse(localStorage.getItem(LS_PROJECTS)) || {}; } catch (e) { return {}; } };
const localWrite = db => { try { localStorage.setItem(LS_PROJECTS, JSON.stringify(db)); } catch (e) { /* private window */ } };
const byName = (a, b) => a.name.localeCompare(b.name);
const isJson = r => (r.headers.get('content-type') || '').includes('json');

// IndexedDB: one record per project {id, name, updated, plan}. Falls back to localStorage when IndexedDB is unavailable.
const IDB = (() => {
  let dbp = null;
  const open = () => dbp || (dbp = new Promise((res, rej) => {
    if (!window.indexedDB) return rej(new Error('IndexedDB is not available'));
    const r = indexedDB.open('house-planner', 1);
    r.onupgradeneeded = () => r.result.createObjectStore('projects', { keyPath: 'id' });
    r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error);
  }));
  const tx = async (mode, fn) => {
    const db = await open();
    return new Promise((res, rej) => { const t = db.transaction('projects', mode), rq = fn(t.objectStore('projects')); t.oncomplete = () => res(rq && rq.result); t.onerror = t.onabort = () => rej(t.error); });
  };
  return {
    all: () => tx('readonly', s => s.getAll()),
    get: id => tx('readonly', s => s.get(id)),
    put: (id, plan) => tx('readwrite', s => s.put({ id, name: plan.name || 'Untitled', updated: Date.now(), plan })),
    del: id => tx('readwrite', s => s.delete(id)),
  };
})();
const LocalDb = {
  all: async () => Object.entries(localDb()).map(([id, plan]) => ({ id, plan })),
  get: async id => { const p = localDb()[id]; return p ? { id, plan: p } : undefined; },
  put: async (id, plan) => { const db = localDb(); db[id] = plan; localWrite(db); },
  del: async id => { const db = localDb(); delete db[id]; localWrite(db); },
};
let DB = IDB;
async function initDb() {
  try {
    const rows = await IDB.all(); DB = IDB;
    if (!rows.length) {                                      // projects an earlier version kept in localStorage move to IndexedDB once
      for (const [id, plan] of Object.entries(localDb())) await IDB.put(id, plan);
    }
  } catch (e) { DB = LocalDb; }
  try { if (navigator.storage && navigator.storage.persist) navigator.storage.persist(); } catch (e) { /* best effort: ask the browser not to evict the data */ }
}
async function loadDefaultPlan() {          // the apartment project that ships with the site
  try { const r = await fetch('default-project.json', { cache: 'no-store' }); if (!r.ok) return null; const p = await r.json(); return isPlan(p) ? p : null; } catch (e) { return null; }
}
const Store = {
  async list() {
    if (App.server) return (await fetch('api/projects', { cache: 'no-store' })).json();
    return (await DB.all()).map(r => ({ id: r.id, name: r.plan.name || 'Untitled' })).sort(byName);
  },
  async get(id) {
    if (!App.server) { const r = await DB.get(id); return r && r.plan; }
    const r = await fetch('api/projects/' + id, { cache: 'no-store' });
    if (!r.ok) throw new Error('HTTP ' + r.status);
    return r.json();
  },
  async create(plan) {
    if (!App.server) { const id = 'p' + Date.now().toString(36) + Math.random().toString(36).slice(2, 5); await DB.put(id, plan); return id; }
    const r = await fetch('api/projects', { method: 'POST', headers: JSON_HEADERS, body: JSON.stringify(plan) });
    if (!r.ok) throw new Error('HTTP ' + r.status);
    return (await r.json()).id;
  },
  async remove(id) {
    if (App.server) { const r = await fetch('api/projects/' + id, { method: 'DELETE' }); if (!r.ok) throw new Error('HTTP ' + r.status); }
    else await DB.del(id);
  },
};
function updateStatus() {
  const s = $('#status'); if (!s) return;
  const dirty = lastSaved !== savedJson;
  s.className = '';
  const where = App.server ? 'to disk' : 'in this browser';
  if (saveFailed) { s.textContent = '⚠ Could not save ' + where; s.className = 'bad'; }
  else if (dirty) { s.textContent = '● Unsaved changes'; s.className = 'dirty'; }
  else s.textContent = '✓ Saved ' + (App.server ? '' : 'in this browser ') + (savedAt ? savedAt.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : '');
}
function markDirty() {
  updateStatus();
  if (App.opts.autosave) { clearTimeout(saveTimer); saveTimer = setTimeout(savePlan, App.server ? 1200 : 600); }
}
async function savePlan() {
  clearTimeout(saveTimer);
  const body = lastSaved, pid = App.pid;
  if (!pid) return true;
  try {
    if (App.server) {
      const r = await fetch('api/projects/' + pid, { method: 'PUT', headers: JSON_HEADERS, body });
      if (!r.ok) throw new Error('HTTP ' + r.status);
    } else await DB.put(pid, JSON.parse(body));
    if (pid === App.pid) { savedJson = body; savedAt = new Date(); saveFailed = false; }
  } catch (e) { saveFailed = true; }
  updateStatus();
  return !saveFailed;
}
async function detectServer() {
  try { const r = await fetch('api/projects', { cache: 'no-store' }); App.server = r.ok && isJson(r); } catch (e) { App.server = false; }
}

function renderProjects() {
  const sel = $('#project'); sel.replaceChildren();
  App.projects.forEach(p => sel.add(new Option(p.name, p.id)));
  sel.value = App.pid;
}
async function refreshProjects() { App.projects = await Store.list(); renderProjects(); }
async function openProject(id) {
  if (App.pid && App.pid !== id && lastSaved !== savedJson && !(await savePlan())) {
    renderProjects(); alert('The current project could not be saved, so it stays open.'); return;
  }
  let plan;
  try { plan = await Store.get(id); } catch (e) { plan = null; }
  if (!isPlan(plan)) { renderProjects(); alert('That project could not be opened.'); return; }
  App.pid = id; App.history = []; App.future = [];
  try { localStorage.setItem(LS_CUR, id); } catch (e) { /* ignore */ }
  setPlan(plan, false);
  setTool('select');
  savedJson = lastSaved; savedAt = new Date(); saveFailed = false;
  renderProjects(); updateStatus(); fit();
}

// small modal dialog; resolves true when OK is pressed
function dialog(title, nodes, okLabel = 'OK', danger = false) {
  return new Promise(resolve => {
    const back = el('div', '', 'modal-back'), box = el('div', '', 'modal');
    const row = el('div', '', 'row end'), ok = el('button', okLabel, danger ? 'danger' : 'primary'), cancel = el('button', 'Cancel');
    const close = v => { back.remove(); resolve(v); };
    ok.onclick = () => close(true); cancel.onclick = () => close(false);
    back.onmousedown = e => { if (e.target === back) close(false); };
    back.onkeydown = e => {
      e.stopPropagation();
      if (e.key === 'Escape') close(false);
      else if (e.key === 'Enter' && e.target.tagName !== 'SELECT' && e.target.tagName !== 'BUTTON') { e.preventDefault(); close(true); }
    };
    row.append(cancel, ok); box.append(el('h3', title), ...nodes, row); back.append(box); document.body.append(back);
    const first = box.querySelector('input, select'); (first || ok).focus(); if (first && first.select) first.select();
  });
}
const labeled = (text, control) => { const l = document.createElement('label'); l.append(text, control); return l; };
const askName = (value) => { const i = document.createElement('input'); i.type = 'text'; i.value = value; i.maxLength = 60; return i; };

async function newProject() {
  const name = askName('Project ' + (App.projects.length + 1));
  const from = document.createElement('select');
  [['default', 'Apartment (default project)'], ['blank', 'Empty (no lot)'], ['lot', 'Our lot only'], ['a', 'Our lot + Option A'], ['d', 'Our lot + Option D'], ['copy', 'Copy of "' + (App.plan.name || 'current project') + '"']]
    .forEach(([v, t]) => from.add(new Option(t, v)));
  from.value = 'lot';
  if (!(await dialog('New project', [labeled('Name', name), labeled('Start from', from)], 'Create project'))) return;
  const plan = from.value === 'copy' ? JSON.parse(lastSaved) : from.value === 'default' ? await loadDefaultPlan() : templatePlan(from.value);
  if (!plan) return alert('The default project could not be loaded.');
  plan.name = name.value.trim() || 'Untitled';
  await addProject(plan);
}
async function addProject(plan) {
  try {
    if (App.pid && lastSaved !== savedJson) await savePlan();
    const id = await Store.create(plan);
    await refreshProjects(); await openProject(id);
  } catch (e) { alert('Could not create the project: ' + e.message); }
}
async function renameProject() {
  const name = askName(App.plan.name || '');
  if (!(await dialog('Rename project', [labeled('Name', name)], 'Rename'))) return;
  const v = name.value.trim(); if (!v || v === App.plan.name) return;
  App.plan.name = v; commit();
  const p = App.projects.find(x => x.id === App.pid); if (p) p.name = v;
  App.projects.sort(byName); renderProjects();
}
async function deleteProject() {
  const msg = App.server ? 'It is moved to the "trash" folder inside data, so it can be recovered.' : 'This cannot be undone. Use Export first if you want a copy. The default apartment project can be brought back from New project.';
  if (!(await dialog('Delete project', [el('p', `Delete "${App.plan.name || 'this project'}"? ${msg}`)], 'Delete', true))) return;
  try {
    clearTimeout(saveTimer);
    await Store.remove(App.pid);
    App.pid = null;
    let list = await Store.list();
    if (!list.length) { const p = (await loadDefaultPlan()) || templatePlan('lot'); if (!p.name) p.name = 'My house'; await Store.create(p); list = await Store.list(); }
    App.projects = list; await openProject(list[0].id);
  } catch (e) { alert('Could not delete the project: ' + e.message); }
}
function setPlan(plan, record = true) {
  App.plan = plan; App.floor = Math.min(App.floor, plan.floors.length - 1); plan.floors.forEach(f => f.mep = f.mep || []); App.sel = null; App.draft = [];
  if (record) commit(); else lastSaved = JSON.stringify(plan);
  refresh();
}
function undo(from, to) {
  if (!from.length) return;
  to.push(lastSaved);
  lastSaved = from.pop();
  App.plan = JSON.parse(lastSaved); App.plan.floors.forEach(f => f.mep = f.mep || []); App.floor = Math.min(App.floor, App.plan.floors.length - 1); App.sel = null; App.draft = [];
  persist(); refresh();
}

// ---------- coordinates & snapping ----------
const toScreen = p => ({ x: App.cam.ox + p.x * App.cam.s, y: App.cam.oy - p.y * App.cam.s });
const toWorld = p => ({ x: (p.x - App.cam.ox) / App.cam.s, y: (App.cam.oy - p.y) / App.cam.s });
const round = v => Math.round(v / App.opts.snap) * App.opts.snap;
const tidy = v => Math.round(v * 1000) / 1000;

function snapPoint(p, from, free) {
  const tol = 10 / App.cam.s;
  const cands = [...App.plan.lot, ...F().walls.flatMap(w => [w.a, w.b]), ...App.draft];
  for (const c of cands) if (V.len(V.sub(c, p)) < tol) return { x: c.x, y: c.y, snapped: true };
  const q = { x: tidy(round(p.x)), y: tidy(round(p.y)) };
  if (from && !free) {           // lock to horizontal / vertical when close
    const dx = Math.abs(p.x - from.x), dy = Math.abs(p.y - from.y);
    if (dy < dx * 0.12) q.y = from.y;
    else if (dx < dy * 0.12) q.x = from.x;
  }
  return q;
}
function nearestWall(p) {
  let best = null, bd = 14 / App.cam.s;
  for (const w of F().walls) {
    const d = distSeg(p, w.a, w.b) - w.t / 2;
    if (d < bd) { bd = d; best = w; }
  }
  return best;
}
function openingAt(w, p, kind, width) {
  const { L, u, n } = wallFrame(w);
  const wd = Math.min(width, L);
  let pos = tidy(round(V.dot(V.sub(p, w.a), u)));
  pos = Math.max(wd / 2, Math.min(L - wd / 2, pos));
  const side = V.dot(V.sub(p, w.a), n) >= 0 ? 1 : -1;
  if (kind === 'window') return { id: uid(), wallId: w.id, kind, pos, width: wd, sill: 1.0, height: 1.2 };
  return { id: uid(), wallId: w.id, kind, pos, width: wd, type: App.newDoor, hinge: 'start', side, height: 2.1 };
}
const defaultWidth = kind => kind === 'window' ? 1.2 : ({ swing: 0.8, double: 1.4, sliding: 1.2, gate: 3.0 })[App.newDoor];
// A window aircon sits in the wall: centred on the wall line, front (-y) toward the side the cursor is on,
// back (+y) outside. About 0.08 m of the casing shows inside the room, the rest hangs out.
function mountWac(it, p) {
  let best = null, bd = 0.9;
  for (const w of F().walls) { if (w.type === 'railing') continue; const d = distSeg(p, w.a, w.b); if (d < bd) { bd = d; best = w; } }
  if (!best) return false;
  const { L, u, n } = wallFrame(best);
  const t = Math.max(it.w / 2 + 0.05, Math.min(L - it.w / 2 - 0.05, V.dot(V.sub(p, best.a), u)));
  const side = V.dot(V.sub(p, best.a), n) >= 0 ? 1 : -1, out = V.mul(n, -side);
  const c = V.add(V.add(best.a, V.mul(u, t)), V.mul(out, it.d / 2 - (best.t / 2 + 0.08)));
  it.x = tidy(c.x); it.y = tidy(c.y); it.rot = Math.round(Math.atan2(-out.x, out.y) * 180 / Math.PI * 10) / 10;
  return true;
}
function newItem(kind, p) {
  const t = ITEM_TYPES[kind];
  const it = { id: uid(), kind, x: p.x, y: p.y, w: t.w, d: t.d, h: t.h, rot: 0 };
  if (t.base) it.base = t.base;
  if (kind === 'wac') mountWac(it, App.cursor || p);
  return it;
}

function itemCorners(it) {
  const a = it.rot * Math.PI / 180, c = Math.cos(a), s = Math.sin(a);
  return [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([i, j]) => {
    const x = i * it.w / 2, y = j * it.d / 2;
    return { x: it.x + x * c - y * s, y: it.y + x * s + y * c };
  });
}

// ---------- hit testing ----------
function pick(p) {
  const f = F();
  for (const o of f.openings) {
    const w = wallById(o.wallId); const { u } = wallFrame(w);
    const c = V.add(w.a, V.mul(u, o.pos));
    if (distSeg(p, V.add(c, V.mul(u, -o.width / 2)), V.add(c, V.mul(u, o.width / 2))) < w.t / 2 + 6 / App.cam.s) return { type: 'opening', id: o.id };
  }
  for (let i = f.items.length - 1; i >= 0; i--) if (inPoly(p, itemCorners(f.items[i]))) return { type: 'item', id: f.items[i].id };
  const w = nearestWall(p);
  if (w) return { type: 'wall', id: w.id };
  for (let i = f.rooms.length - 1; i >= 0; i--) if (inPoly(p, f.rooms[i].pts)) return { type: 'room', id: f.rooms[i].id };
  return null;
}
function selected() {
  if (!App.sel || App.sel.type === 'mep') return null;
  const key = { wall: 'walls', opening: 'openings', item: 'items', room: 'rooms' }[App.sel.type];
  return F()[key].find(e => e.id === App.sel.id) || null;
}
function deleteSelected() {
  if (App.layer !== 'plan') { if (App.sel && App.sel.type === 'mep') { F().mep = F().mep.filter(x => x.id !== App.sel.id); App.sel = null; commit(); refresh(); } return; }
  const e = selected(); if (!e) return;
  const f = F();
  if (App.sel.type === 'wall') {
    f.walls = f.walls.filter(w => w !== e);
    f.openings = f.openings.filter(o => o.wallId !== e.id);
  } else {
    const key = { opening: 'openings', item: 'items', room: 'rooms' }[App.sel.type];
    f[key] = f[key].filter(x => x !== e);
  }
  App.sel = null; commit(); refresh();
}
function clampOpenings(w) {
  const { L } = wallFrame(w);
  for (const o of F().openings.filter(o => o.wallId === w.id)) {
    o.width = Math.min(o.width, L);
    o.pos = Math.max(o.width / 2, Math.min(L - o.width / 2, o.pos));
  }
}

// ---------- drawing ----------
function path(pts, close = true) {
  ctx.beginPath();
  pts.forEach((p, i) => { const s = toScreen(p); i ? ctx.lineTo(s.x, s.y) : ctx.moveTo(s.x, s.y); });
  if (close) ctx.closePath();
}
function line(a, b, color, width, dash = []) {
  ctx.setLineDash(dash); ctx.strokeStyle = color; ctx.lineWidth = width;
  path([a, b], false); ctx.stroke(); ctx.setLineDash([]);
}
function text(p, str, size = 12, color = '#333', angle = 0, bold = false) {
  const s = toScreen(p);
  ctx.save(); ctx.translate(s.x, s.y); ctx.rotate(angle);
  ctx.font = `${bold ? '600 ' : ''}${size}px Segoe UI, sans-serif`;
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.lineWidth = 3; ctx.strokeStyle = 'rgba(255,255,255,.85)'; ctx.strokeText(str, 0, 0);
  ctx.fillStyle = color; ctx.fillText(str, 0, 0);
  ctx.restore();
}
function dimLabel(a, b, offset) {
  const d = V.sub(b, a), L = V.len(d); if (L < 0.2) return;
  const n = { x: -d.y / L, y: d.x / L };
  let ang = Math.atan2(-d.y, d.x);
  if (ang > Math.PI / 2 + 0.01) ang -= Math.PI;
  if (ang < -Math.PI / 2 + 0.01) ang += Math.PI;
  const mid = V.add(V.mul(V.add(a, b), 0.5), V.mul(n, offset));
  text(mid, L.toFixed(2) + ' m', 11, '#5a6270', ang);
}
function arrowHead(tip, dir, color) {
  const s = toScreen(tip), a = Math.atan2(-dir.y, dir.x);
  ctx.fillStyle = color; ctx.beginPath(); ctx.moveTo(s.x, s.y);
  ctx.lineTo(s.x - 8 * Math.cos(a - 0.4), s.y - 8 * Math.sin(a - 0.4));
  ctx.lineTo(s.x - 8 * Math.cos(a + 0.4), s.y - 8 * Math.sin(a + 0.4));
  ctx.fill();
}

function drawGrid(W, H) {
  const a = toWorld({ x: 0, y: H }), b = toWorld({ x: W, y: 0 });
  const step = App.cam.s > 35 ? 0.5 : 1;
  for (let x = Math.floor(a.x / step) * step; x <= b.x; x += step)
    line({ x, y: a.y }, { x, y: b.y }, Math.abs(x % 1) < 1e-6 ? '#dfe2e8' : '#eaecf0', 1);
  for (let y = Math.floor(a.y / step) * step; y <= b.y; y += step)
    line({ x: a.x, y }, { x: b.x, y }, Math.abs(y % 1) < 1e-6 ? '#dfe2e8' : '#eaecf0', 1);
}

function drawRoom(r, sel) {
  path(r.pts);
  ctx.fillStyle = r.type === 'terrace' ? 'rgba(120,180,100,.22)' : r.type === 'common' ? 'rgba(222,208,180,.55)' : 'rgba(255,255,255,.9)';
  ctx.fill();
  ctx.strokeStyle = sel ? '#2f6fed' : '#c6ccd6'; ctx.lineWidth = sel ? 2.5 : 1; ctx.stroke();
}
function drawRoomLabel(r) {
  const c = centroid(r.pts);
  text(c, r.name, 13, '#2b3240', 0, true);
  text({ x: c.x, y: c.y - 16 / App.cam.s }, polyArea(r.pts).toFixed(1) + ' m²', 11, '#6a7280');
}

const FACING = new Set(['bed', 'toilet', 'sink', 'shower', 'sofa', 'tv', 'chair', 'washer', 'fridge', 'nightstand', 'wac', 'closet', 'counter', 'person']);
// width along the back edge, depth along the right-hand edge (both outside the object); the height shows when it is selected
function drawItemSize(it, sel) {
  if (it.kind === 'person' || it.kind === 'chair' || it.kind === 'landing') return;
  const c = itemCorners(it), off = 11 / App.cam.s;
  dimLabel(c[3], c[2], off); dimLabel(c[2], c[1], off);
  if (sel) text({ x: it.x, y: it.y - 14 / App.cam.s }, `H ${it.h.toFixed(2)} m${it.base ? ' · at ' + it.base.toFixed(2) : ''}`, 10, '#2f6fed');
}
function drawItem(it, sel) {
  const t = ITEM_TYPES[it.kind], c = itemCorners(it);
  path(c);
  ctx.fillStyle = it.kind === 'column' ? t.color : t.color + '88';
  ctx.fill();
  ctx.strokeStyle = sel ? '#2f6fed' : '#6f7682'; ctx.lineWidth = sel ? 2.5 : 1; ctx.stroke();
  const a = it.rot * Math.PI / 180;
  const local = (x, y) => ({ x: it.x + x * Math.cos(a) - y * Math.sin(a), y: it.y + x * Math.sin(a) + y * Math.cos(a) });
  if (it.kind === 'stair') {
    const n = Math.max(2, Math.round(it.d / 0.25));
    for (let i = 1; i < n; i++) { const y = -it.d / 2 + i * it.d / n; line(local(-it.w / 2, y), local(it.w / 2, y), '#9c7f52', 1); }
    const tip = local(0, it.d / 2 - 0.15);
    line(local(0, -it.d / 2 + 0.15), tip, '#7a5a2e', 1.5);
    arrowHead(tip, V.sub(tip, local(0, 0)), '#7a5a2e');
    text(local(0, -it.d / 2 + 0.35), 'UP', 10, '#7a5a2e', 0, true);
  } else if (it.kind === 'sofa' || it.kind === 'chair') {
    const b = it.kind === 'sofa' ? 0.2 : 0.1;                               // backrest on the +y side
    path([local(-it.w / 2, it.d / 2 - b), local(it.w / 2, it.d / 2 - b), local(it.w / 2, it.d / 2), local(-it.w / 2, it.d / 2)]);
    ctx.fillStyle = '#6f7f94'; ctx.fill(); ctx.stroke();
  } else if (it.kind === 'tv') {
    path([local(-it.w * 0.45, -0.03), local(it.w * 0.45, -0.03), local(it.w * 0.45, 0.03), local(-it.w * 0.45, 0.03)]);
    ctx.fillStyle = '#222'; ctx.fill();
  } else if (it.kind === 'counter') {            // sink bowl on the left, four-burner hob on the right (local x)
    const sw = Math.min(0.5, it.w * 0.3), sd = Math.min(0.38, it.d * 0.65), sg = it.swap ? -1 : 1, sx = -it.w * 0.25 * sg, cx = it.w * 0.25 * sg;
    const rect = (x, y, w, d) => [local(x - w / 2, y - d / 2), local(x + w / 2, y - d / 2), local(x + w / 2, y + d / 2), local(x - w / 2, y + d / 2)];
    path(rect(sx, 0, sw, sd)); ctx.fillStyle = '#cfe3f0'; ctx.fill(); ctx.strokeStyle = '#6b8aa0'; ctx.lineWidth = 1.2; ctx.stroke();
    const dr = []; for (let k = 0; k < 12; k++) dr.push(local(sx + 0.025 * Math.cos(k * Math.PI / 6), -sd * 0.25 + 0.025 * Math.sin(k * Math.PI / 6)));
    path(dr); ctx.fillStyle = '#6b8aa0'; ctx.fill();
    line(local(sx, sd / 2), local(sx, sd / 2 + 0.07), '#6f7682', 2);           // tap
    const hw = Math.min(0.58, it.w * 0.32), hd = Math.min(0.46, it.d * 0.78);
    path(rect(cx, 0, hw, hd)); ctx.fillStyle = '#2b2f37'; ctx.fill();
    for (const [i, j] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) {
      const b = []; for (let k = 0; k < 16; k++) b.push(local(cx + i * hw * 0.24 + 0.06 * Math.cos(k * Math.PI / 8), j * hd * 0.22 + 0.06 * Math.sin(k * Math.PI / 8)));
      path(b); ctx.strokeStyle = '#e8b04a'; ctx.lineWidth = 1.4; ctx.stroke();
    }
    ctx.strokeStyle = '#6f7682'; ctx.lineWidth = 1;
  } else if (it.kind === 'wac') {            // through-the-wall unit: slim indoor face, bulky outdoor condenser
    const cut = -it.d / 2 + 0.16, R = (y0, y1) => [local(-it.w / 2, y0), local(it.w / 2, y0), local(it.w / 2, y1), local(-it.w / 2, y1)];
    path(R(-it.d / 2, cut)); ctx.fillStyle = '#ffffff'; ctx.fill(); ctx.strokeStyle = sel ? '#2f6fed' : '#4a515d'; ctx.lineWidth = 1.4; ctx.stroke();
    for (let k = 1; k <= 3; k++) line(local(-it.w * 0.38, -it.d / 2 + k * 0.035), local(it.w * 0.38, -it.d / 2 + k * 0.035), '#8b95a1', 1);
    path(R(cut, it.d / 2)); ctx.fillStyle = '#aab4bf'; ctx.fill(); ctx.stroke();
    const fy = (cut + it.d / 2) / 2, fan = []; for (let k = 0; k < 20; k++) fan.push(local(0.15 * Math.cos(k * Math.PI / 10), fy + 0.15 * Math.sin(k * Math.PI / 10)));
    path(fan); ctx.fillStyle = '#e4e9ee'; ctx.fill(); ctx.stroke();
    line(local(-0.15, fy), local(0.15, fy), '#6f7682', 1); line(local(0, fy - 0.15), local(0, fy + 0.15), '#6f7682', 1);
    line(local(-it.w / 2 - 0.05, cut), local(it.w / 2 + 0.05, cut), '#d9534f', 1.2, [3, 3]);   // where the wall face is
  } else if (it.kind === 'washer') {
    const dr = []; for (let k = 0; k < 20; k++) dr.push(local(0.2 * Math.cos(k * Math.PI / 10), 0.2 * Math.sin(k * Math.PI / 10)));
    path(dr); ctx.fillStyle = '#d3e2ee'; ctx.fill(); ctx.stroke();
  } else if (it.kind === 'shower') {
    line(local(-it.w / 2, -it.d / 2), local(it.w / 2, it.d / 2), '#7fa6bd', 1); line(local(-it.w / 2, it.d / 2), local(it.w / 2, -it.d / 2), '#7fa6bd', 1);
    const dr = []; for (let k = 0; k < 12; k++) dr.push(local(0.05 * Math.cos(k * Math.PI / 6), 0.05 * Math.sin(k * Math.PI / 6)));
    path(dr); ctx.fillStyle = '#7fa6bd'; ctx.fill();
  } else if (it.kind === 'sink') {
    const bowl = []; for (let k = 0; k < 16; k++) bowl.push(local(0.19 * Math.cos(k * Math.PI / 8), 0.11 * Math.sin(k * Math.PI / 8)));
    path(bowl); ctx.fillStyle = '#fff'; ctx.fill(); ctx.stroke();
  } else if (it.kind === 'toilet') {
    const bowl = []; for (let k = 0; k < 16; k++) bowl.push(local(0.16 * Math.cos(k * Math.PI / 8), -0.06 + 0.2 * Math.sin(k * Math.PI / 8)));
    path(bowl); ctx.fillStyle = '#fff'; ctx.fill(); ctx.stroke();
  } else if (it.kind === 'person') {
    const head = []; for (let k = 0; k < 16; k++) head.push(local(0.11 * Math.cos(k * Math.PI / 8), 0.11 * Math.sin(k * Math.PI / 8)));
    path(head); ctx.fillStyle = '#f2d2b0'; ctx.fill(); ctx.stroke();
  } else if (it.kind === 'bed') {
    path([local(-it.w / 2, it.d / 2 - 0.4), local(it.w / 2, it.d / 2 - 0.4), local(it.w / 2, it.d / 2), local(-it.w / 2, it.d / 2)]);
    ctx.fillStyle = '#fff'; ctx.fill(); ctx.stroke();
  }
  if (App.opts.facing && FACING.has(it.kind)) {           // arrow out of the front face (local -y): where you stand to use it
    const f0 = local(0, -it.d / 2), f1 = local(0, -it.d / 2 - 0.28), col = sel ? '#2f6fed' : '#d9534f';
    line(f0, f1, col, 2); arrowHead(f1, V.sub(f1, f0), col);
  }
  if (it.kind !== 'column' && it.kind !== 'person' && it.kind !== 'chair' && it.kind !== 'nightstand' && it.kind !== 'stair' && it.kind !== 'landing' && App.cam.s > 40) text({ x: it.x, y: it.y }, t.label.replace('Kitchen ', ''), 10, '#4a515d');
}

function drawWall(w, sel, ghost) {
  const { u, n } = wallFrame(w), h = w.t / 2;
  const ext = V.mul(u, h);
  const a = V.sub(w.a, ext), b = V.add(w.b, ext);
  const quad = [V.add(a, V.mul(n, h)), V.add(b, V.mul(n, h)), V.add(b, V.mul(n, -h)), V.add(a, V.mul(n, -h))];
  if (ghost) { path(quad); ctx.fillStyle = 'rgba(120,130,150,.18)'; ctx.fill(); return; }
  if (w.type === 'railing') {
    line(w.a, w.b, sel ? '#2f6fed' : '#4a515d', 4);
    line(w.a, w.b, '#fff', 1.5, [3, 5]);
    return;
  }
  path(quad);
  ctx.fillStyle = sel ? '#2f6fed' : (w.type === 'partition' ? '#6b7280' : '#2b2f37');
  ctx.fill();
}

function drawOpening(w, o, sel, preview) {
  const { u, n } = wallFrame(w), h = w.t / 2 + 0.005;
  const c = V.add(w.a, V.mul(u, o.pos));
  const e1 = V.add(c, V.mul(u, -o.width / 2)), e2 = V.add(c, V.mul(u, o.width / 2));
  const gap = [V.add(e1, V.mul(n, h)), V.add(e2, V.mul(n, h)), V.add(e2, V.mul(n, -h)), V.add(e1, V.mul(n, -h))];
  path(gap); ctx.fillStyle = '#fff'; ctx.fill();
  const col = sel ? '#2f6fed' : preview ? '#2f9e68' : '#3b414c';
  line(gap[0], gap[3], col, 1.5); line(gap[1], gap[2], col, 1.5);
  if (o.kind === 'window') {
    const wc = sel ? '#2f6fed' : '#3f86b5';
    for (const k of [-0.8, 0, 0.8]) line(V.add(e1, V.mul(n, k * h)), V.add(e2, V.mul(n, k * h)), wc, k ? 1.5 : 1);
    if (sel || preview) text(V.add(c, V.mul(n, 0.28)), `window ${o.width.toFixed(2)}`, 10, wc);
    return;
  }
  const accent = o.type === 'gate' ? '#4a55d6' : '#c2410c';
  const closed = doorLeaves(w, o, 0), now = doorLeaves(w, o, doorFraction(o, App.doorFrac));
  now.forEach((leaf, i) => {
    line(leaf.hinge, leaf.end, sel ? '#2f6fed' : col, o.type === 'gate' ? 4 : 3);
    if (!App.opts.swing) return;
    const full = doorLeaves(w, o, 1)[i];
    if (leaf.slide === undefined) {
      // swing annotation: closed position, travel arc and arrows for the opening and closing motion
      const pts = [];
      for (let k = 0; k <= 16; k++) pts.push(doorLeaves(w, o, k / 16)[i].end);
      ctx.setLineDash([4, 3]); ctx.strokeStyle = accent; ctx.lineWidth = 1.2; path(pts, false); ctx.stroke(); ctx.setLineDash([]);
      line(leaf.hinge, closed[i].end, accent, 1, [2, 3]);
      arrowHead(pts[16], V.sub(pts[16], pts[15]), accent);
      arrowHead(pts[0], V.sub(pts[0], pts[1]), accent);
      const s = toScreen(leaf.hinge); ctx.fillStyle = accent; ctx.beginPath(); ctx.arc(s.x, s.y, 2.5, 0, 7); ctx.fill();
    } else {
      const off = V.mul(n, o.side * (w.t / 2 + 0.16));
      const from = V.add(c, off), to = V.add(from, V.mul(u, leaf.slide * Math.min(o.width * 0.45, 1.2)));
      const back = V.add(from, V.mul(u, -leaf.slide * Math.min(o.width * 0.15, 0.4)));
      line(back, to, accent, 1.4);
      arrowHead(to, V.sub(to, from), accent); arrowHead(back, V.sub(back, from), accent);
      line(full.hinge, full.end, accent, 1, [4, 4]);
    }
  });
  if (App.opts.swing && (App.cam.s > 40 || sel || preview)) {
    const verb = o.type === 'sliding' || o.type === 'gate' ? 'slide open / close' : 'open / close';
    let ang = Math.atan2(-u.y, u.x);
    if (ang > Math.PI / 2 + 0.01) ang -= Math.PI;
    if (ang < -Math.PI / 2 + 0.01) ang += Math.PI;
    const lp = V.add(c, V.mul(n, -o.side * (w.t / 2 + 11 / App.cam.s)));
    text(lp, sel || preview ? `${o.width.toFixed(2)} m · ${verb}` : o.width.toFixed(2), 10, accent, ang);
  }
}

function draw() {
  const W = canvas.clientWidth, H = canvas.clientHeight, dpr = window.devicePixelRatio || 1;
  if (canvas.width !== Math.round(W * dpr) || canvas.height !== Math.round(H * dpr)) { canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr); }
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  if (App.roofView) return drawRoofCanvas(W, H);
  drawScene(W, H, {});
}
// o.planAlpha: 0 hides the architectural plan, 0..1 fades it (used by the SVG export); o.print skips grid, cursor and handles.
function drawScene(W, H, o) {
  if (!o.print) { ctx.fillStyle = '#f4f5f7'; ctx.fillRect(0, 0, W, H); drawGrid(W, H); }
  const f = F(), isSel = e => App.sel && App.sel.id === e.id;
  const lot = App.plan.lot, pa = o.planAlpha === undefined ? 1 : o.planAlpha;
  if (pa > 0) {
  ctx.globalAlpha = pa;
  if (lot.length > 2) { path(lot); ctx.fillStyle = 'rgba(214,196,150,.18)'; ctx.fill(); }
  f.rooms.forEach(r => drawRoom(r, isSel(r)));
  if (App.opts.ghost && App.floor > 0) App.plan.floors[App.floor - 1].walls.forEach(w => drawWall(w, false, true));
  f.items.filter(i => i.kind !== 'column' && i.kind !== 'wac').forEach(i => drawItem(i, isSel(i)));
  f.walls.forEach(w => drawWall(w, isSel(w)));
  f.items.filter(i => i.kind === 'column' || i.kind === 'wac').forEach(i => drawItem(i, isSel(i)));
  f.openings.forEach(o => drawOpening(wallById(o.wallId), o, isSel(o)));
  f.items.forEach(i => { if ((App.opts.sizes && App.cam.s > 28) || isSel(i)) drawItemSize(i, isSel(i)); });
  if (lot.length > 2) {
    ctx.setLineDash([10, 5]); ctx.strokeStyle = '#b4532a'; ctx.lineWidth = 1.5; path(lot); ctx.stroke(); ctx.setLineDash([]);
  }
  if (App.opts.dims) {
    const ccw = lot.reduce((s, a, i) => { const b = lot[(i + 1) % lot.length]; return s + a.x * b.y - b.x * a.y; }, 0) > 0;
    lot.forEach((a, i) => dimLabel(a, lot[(i + 1) % lot.length], (ccw ? -1 : 1) * 30 / App.cam.s));
    f.walls.forEach(w => { if (isSel(w) || (wallFrame(w).L >= 1 && w.type !== 'railing')) dimLabel(w.a, w.b, w.t / 2 + 9 / App.cam.s); });
  }
  f.rooms.forEach(drawRoomLabel);
  ctx.globalAlpha = 1;
  }
  if (App.layer !== 'plan') Layers.draw();
  if (o.print) return;
  drawDraft();
  const sel = App.layer === 'plan' ? selected() : null;
  if (sel && App.tool === 'select') {
    const handles = App.sel.type === 'wall' ? [sel.a, sel.b] : App.sel.type === 'room' ? sel.pts : [];
    handles.forEach(p => { const s = toScreen(p); ctx.fillStyle = '#fff'; ctx.strokeStyle = '#2f6fed'; ctx.lineWidth = 2; ctx.fillRect(s.x - 5, s.y - 5, 10, 10); ctx.strokeRect(s.x - 5, s.y - 5, 10, 10); });
  }
  // north arrow
  ctx.strokeStyle = ctx.fillStyle = '#c0392b'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(W - 24, 54); ctx.lineTo(W - 24, 28); ctx.stroke();
  ctx.font = '600 13px Segoe UI'; ctx.textAlign = 'center'; ctx.fillText('N', W - 24, 20);
}

function drawDraft() {
  const p = App.cursor; if (!p) return;
  if (App.layer !== 'plan') return Layers.draft();
  if (App.tool === 'wall' && App.draft.length) {
    const a = App.draft[0], b = snapPoint(p, a, p.shift);
    line(a, b, '#2f9e68', Math.max(2, WALL_TYPES[App.newWall].t * App.cam.s));
    dimLabel(a, b, 16 / App.cam.s);
  } else if ((App.tool === 'room' || App.tool === 'lot') && App.draft.length) {
    const b = snapPoint(p, App.draft[App.draft.length - 1], p.shift);
    const pts = [...App.draft, b];
    path(pts, false); ctx.strokeStyle = '#2f9e68'; ctx.lineWidth = 2; ctx.stroke();
    for (let i = 1; i < pts.length; i++) dimLabel(pts[i - 1], pts[i], 12 / App.cam.s);
    if (pts.length > 2) text(centroid(pts), polyArea(pts).toFixed(1) + ' m²', 13, '#1f7a4d', 0, true);
  } else if (App.tool === 'door' || App.tool === 'window') {
    const w = nearestWall(p);
    if (w) drawOpening(w, openingAt(w, p, App.tool, defaultWidth(App.tool)), false, true);
  } else if (App.tool === 'item' || App.tool === 'stair') {
    ctx.globalAlpha = 0.6;
    drawItem(newItem(App.tool === 'stair' ? 'stair' : App.kind, snapPoint(p)), false);
    ctx.globalAlpha = 1;
  }
  if (['wall', 'room', 'lot'].includes(App.tool)) {
    const s = toScreen(snapPoint(p, App.draft[App.draft.length - 1], p.shift));
    ctx.strokeStyle = '#2f9e68'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(s.x, s.y, 5, 0, 7); ctx.stroke();
  }
}

// ---------- tools ----------
const HINTS = {
  select: 'Click to select, drag to move. Drag empty space to pan, wheel to zoom. Del removes, Q/E rotates, F flips a door.',
  lot: 'Click each corner of the lot. Click the first corner (or press Enter) to close it.',
  room: 'Click each corner of the room. Click the first corner (or press Enter) to close it. The area is computed for you.',
  wall: 'Click to start a wall, click again to place it; the next wall continues from there. Esc to stop. Shift = free angle.',
  door: 'Move over a wall and click. The door swings toward the side your mouse is on. F flips the hinge after placing.',
  window: 'Move over a wall and click to place a window.',
  stair: 'Click to place stairs, then set width, length and rotation on the right.',
  item: 'Click to place. Switch to Select (V) to move or resize it.',
  mput: 'Click to place. Wall devices snap to the nearest wall. Esc to stop.',
  mline: 'Click the start, then click each next point. Esc to finish. Shift = free angle.',
};
function setTool(tool, kind = null) {
  App.roofView = false; App.tool = tool; App.kind = kind; App.draft = [];
  if (tool !== 'select') App.sel = null;
  document.querySelectorAll('#tools button').forEach(b => b.classList.toggle('on', b.dataset.tool === tool && (!['item', 'mput', 'mline'].includes(tool) || b.dataset.kind === kind)));
  refresh();
}
function finishPolygon() {
  if (App.draft.length >= 3) {
    const pts = App.draft.map(p => ({ x: p.x, y: p.y }));
    if (App.tool === 'lot') App.plan.lot = pts;
    else {
      const r = { id: uid(), name: 'Room ' + (F().rooms.length + 1), type: 'room', pts };
      F().rooms.push(r);
    }
    commit();
  }
  App.draft = []; refresh();
}

const evPoint = e => { const r = canvas.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; };

canvas.addEventListener('pointerdown', e => {
  const sp = evPoint(e), p = toWorld(sp);
  try { canvas.setPointerCapture(e.pointerId); } catch (err) { /* synthetic events have no capturable pointer */ }
  if (e.button === 1 || e.button === 2) {
    if (e.button === 2 && App.draft.length) { App.draft = []; draw(); return; }
    App.drag = { mode: 'pan', sp, cam: { ...App.cam } }; return;
  }
  if (App.roofView && e.button === 0) { App.drag = { mode: 'pan', sp, cam: { ...App.cam } }; return; }
  if (App.space && e.button === 0) { App.drag = { mode: 'pan', sp, cam: { ...App.cam } }; canvas.style.cursor = 'grabbing'; return; }
  const t = App.tool;
  if (App.layer !== 'plan') { Layers.down(p, e, sp); return refresh(); }
  if (t === 'wall') {
    const q = snapPoint(p, App.draft[0], e.shiftKey);
    if (!App.draft.length) App.draft = [q];
    else if (V.len(V.sub(q, App.draft[0])) > 0.05) {
      const ty = WALL_TYPES[App.newWall];
      F().walls.push({ id: uid(), type: App.newWall, t: ty.t, h: ty.h, a: { x: App.draft[0].x, y: App.draft[0].y }, b: { x: q.x, y: q.y } });
      App.draft = [q]; commit();
    }
  } else if (t === 'room' || t === 'lot') {
    const q = snapPoint(p, App.draft[App.draft.length - 1], e.shiftKey);
    if (App.draft.length >= 3 && V.len(V.sub(q, App.draft[0])) < 12 / App.cam.s) return finishPolygon();
    const last = App.draft[App.draft.length - 1];
    if (!last || V.len(V.sub(q, last)) > 0.04) App.draft.push(q);
  } else if (t === 'door' || t === 'window') {
    const w = nearestWall(p);
    if (w) {
      const o = openingAt(w, p, t, defaultWidth(t));
      F().openings.push(o); commit(); setTool('select'); App.sel = { type: 'opening', id: o.id };
    }
  } else if (t === 'item' || t === 'stair') {
    const it = newItem(t === 'stair' ? 'stair' : App.kind, snapPoint(p));
    F().items.push(it); commit(); setTool('select'); App.sel = { type: 'item', id: it.id };
  } else {
    // select tool: handles first, then objects, otherwise pan
    const cur = selected(), tol = 9 / App.cam.s;
    if (cur && App.sel.type === 'wall') {
      for (const end of ['a', 'b']) if (V.len(V.sub(cur[end], p)) < tol) {
        const old = { ...cur[end] };
        const joined = [];
        for (const w of F().walls) for (const k of ['a', 'b']) if (V.len(V.sub(w[k], old)) < 0.01) joined.push({ w, k });
        App.drag = { mode: 'end', joined, other: cur[end === 'a' ? 'b' : 'a'] }; return;
      }
    }
    if (cur && App.sel.type === 'room') {
      const i = cur.pts.findIndex(q => V.len(V.sub(q, p)) < tol);
      if (i >= 0) { App.drag = { mode: 'vertex', pts: cur.pts, i }; return; }
    }
    App.sel = pick(p);
    const el = selected();
    if (el) App.drag = { mode: 'move', start: p, orig: JSON.parse(JSON.stringify(el)), moved: false };
    else App.drag = { mode: 'pan', sp, cam: { ...App.cam } };
  }
  refresh();
});

canvas.addEventListener('pointermove', e => {
  const sp = evPoint(e), p = toWorld(sp);
  App.cursor = { x: p.x, y: p.y, shift: e.shiftKey };
  const d = App.drag;
  if (d) {
    if (d.mode === 'mep') Layers.drag(d, p, e);
    else if (d.mode === 'pan') { App.cam.ox = d.cam.ox + sp.x - d.sp.x; App.cam.oy = d.cam.oy + sp.y - d.sp.y; }
    else if (d.mode === 'end') {
      const q = { x: tidy(round(p.x)), y: tidy(round(p.y)) };
      if (!e.shiftKey) {
        if (Math.abs(p.x - d.other.x) < 0.1) q.x = d.other.x;
        if (Math.abs(p.y - d.other.y) < 0.1) q.y = d.other.y;
      }
      d.joined.forEach(({ w, k }) => { w[k] = { ...q }; clampOpenings(w); });
    } else if (d.mode === 'vertex') d.pts[d.i] = { x: tidy(round(p.x)), y: tidy(round(p.y)) };
    else {
      const el = selected(), dx = tidy(round(p.x - d.start.x)), dy = tidy(round(p.y - d.start.y));
      if (!dx && !dy && !d.moved) return;
      d.moved = true;
      const mv = q => ({ x: tidy(q.x + dx), y: tidy(q.y + dy) });
      if (App.sel.type === 'wall') { el.a = mv(d.orig.a); el.b = mv(d.orig.b); }
      else if (App.sel.type === 'item') { if (!(el.kind === 'wac' && mountWac(el, p))) { el.x = tidy(d.orig.x + dx); el.y = tidy(d.orig.y + dy); } }
      else if (App.sel.type === 'room') el.pts = d.orig.pts.map(mv);
      else {
        // openings slide along walls and can jump to another wall
        const w = nearestWall(p) || wallById(el.wallId);
        const o = openingAt(w, p, el.kind, el.width);
        el.wallId = w.id; el.pos = o.pos;
      }
    }
  }
  draw();
});

canvas.addEventListener('pointerup', () => {
  App.guide = null; if (App.space) canvas.style.cursor = 'grab';
  if (App.drag && App.drag.mode !== 'pan') { commit(); renderPanel(); }
  App.drag = null; if (App.plan) draw();
});
canvas.addEventListener('pointerleave', () => { App.cursor = null; draw(); });
canvas.addEventListener('dblclick', () => { if (App.tool === 'room' || App.tool === 'lot') finishPolygon(); });
canvas.addEventListener('contextmenu', e => e.preventDefault());
canvas.addEventListener('wheel', e => {
  e.preventDefault();
  const sp = evPoint(e), before = toWorld(sp);
  App.cam.s = Math.max(15, Math.min(300, App.cam.s * (e.deltaY < 0 ? 1.12 : 1 / 1.12)));
  App.cam.ox = sp.x - before.x * App.cam.s;
  App.cam.oy = sp.y + before.y * App.cam.s;
  draw();
}, { passive: false });

function fit() {
  const pts = [...App.plan.lot, ...F().walls.flatMap(w => [w.a, w.b])];
  const W = canvas.clientWidth, H = canvas.clientHeight;
  if (!pts.length) { App.cam = { s: 60, ox: W / 4, oy: H * 0.8 }; return draw(); }
  const xs = pts.map(p => p.x), ys = pts.map(p => p.y);
  const minX = Math.min(...xs), maxX = Math.max(...xs), minY = Math.min(...ys), maxY = Math.max(...ys);
  const s = Math.max(15, Math.min((W - 120) / (maxX - minX || 1), (H - 120) / (maxY - minY || 1)));
  App.cam = { s, ox: W / 2 - (minX + maxX) / 2 * s, oy: H / 2 + (minY + maxY) / 2 * s };
  draw();
}

// ---------- properties panel ----------
function field(label, value, onChange, opts = {}) {
  const l = document.createElement('label');
  l.append(label);
  let el;
  if (opts.options) {
    el = document.createElement('select');
    for (const [v, t] of Object.entries(opts.options)) el.add(new Option(t, v));
    el.value = value;
  } else {
    el = document.createElement('input');
    el.type = opts.type || 'number';
    if (el.type === 'number') { el.step = opts.step || 0.05; el.value = +(+value).toFixed(3); }
    else if (el.type === 'checkbox') { el.checked = value; el.style.width = 'auto'; }
    else el.value = value;
  }
  el.onchange = () => {
    let v = el.type === 'checkbox' ? el.checked : el.value;
    if (el.type === 'number') { v = parseFloat(v); if (!isFinite(v) || (opts.min !== undefined && v < opts.min)) return renderPanel(); }
    onChange(v);
  };
  l.append(el);
  return l;
}
function buttons(list) {
  const d = document.createElement('div'); d.className = 'row';
  for (const [label, fn, cls] of list) {
    const b = document.createElement('button'); b.textContent = label; b.onclick = fn; if (cls) b.className = cls;
    d.append(b);
  }
  return d;
}
const el = (tag, str, cls) => { const e = document.createElement(tag); e.textContent = str; if (cls) e.className = cls; return e; };
function stat(label, value) { const d = el('div', '', 'stat'); d.append(el('span', label), el('b', value)); return d; }

function renderPanel() {
  const panel = $('#panel'); panel.replaceChildren();
  if (App.roofView) return roofPanel(panel);
  const add = (...n) => panel.append(...n);
  const apply = fn => v => { fn(v); commit(); refresh(); };
  if (App.layer !== 'plan') return Layers.panel(panel);
  const s = selected();
  if (s && App.sel.type === 'wall') {
    const { L, u } = wallFrame(s);
    add(el('h4', 'Wall'),
      field('Type', s.type, apply(v => { s.type = v; s.t = WALL_TYPES[v].t; s.h = WALL_TYPES[v].h; }), { options: Object.fromEntries(Object.entries(WALL_TYPES).map(([k, t]) => [k, t.label])) }),
      field('Length (m)', L, apply(v => {
        const old = { ...s.b }, nb = { x: tidy(s.a.x + u.x * v), y: tidy(s.a.y + u.y * v) };
        F().walls.forEach(w => ['a', 'b'].forEach(k => { if (V.len(V.sub(w[k], old)) < 0.01) { w[k] = { ...nb }; clampOpenings(w); } }));
      }), { min: 0.1 }),
      field('Thickness (m)', s.t, apply(v => s.t = v), { min: 0.03, step: 0.01 }),
      field('Height (m)', s.h, apply(v => s.h = v), { min: 0.1, step: 0.1 }),
      buttons([['Delete', deleteSelected, 'danger']]));
  } else if (s && App.sel.type === 'opening') {
    const w = wallById(s.wallId), { L } = wallFrame(w);
    add(el('h4', s.kind === 'door' ? 'Door / gate' : 'Window'));
    if (s.kind === 'door') add(field('Type', s.type, apply(v => s.type = v), { options: DOOR_TYPES }));
    add(field('Width (m)', s.width, apply(v => { s.width = v; clampOpenings(w); }), { min: 0.3 }),
      field('Height (m)', s.height, apply(v => s.height = v), { min: 0.3, step: 0.1 }));
    if (s.kind === 'window') add(field('Sill height (m)', s.sill, apply(v => s.sill = v), { min: 0, step: 0.1 }));
    add(field('From wall start (m)', s.pos - s.width / 2, apply(v => { s.pos = v + s.width / 2; clampOpenings(w); }), { min: 0 }));
    add(stat('Wall length', L.toFixed(2) + ' m'));
    const btns = [];
    if (s.kind === 'door') btns.push(
      [s.type === 'swing' ? 'Flip hinge (F)' : 'Flip slide side (F)', apply(() => s.hinge = s.hinge === 'start' ? 'end' : 'start')],
      ['Flip in / out', apply(() => s.side *= -1)]);
    btns.push(['Delete', deleteSelected, 'danger']);
    add(buttons(btns));
  } else if (s && App.sel.type === 'item') {
    add(el('h4', ITEM_TYPES[s.kind].label),
      field('Width (m)', s.w, apply(v => s.w = v), { min: 0.1 }),
      field(s.kind === 'stair' ? 'Run length (m)' : 'Depth (m)', s.d, apply(v => s.d = v), { min: 0.1 }),
      field(s.kind === 'stair' ? 'Total rise (m)' : 'Height (m)', s.h, apply(v => s.h = v), { min: 0.1, step: 0.1 }),
      field('Rotation (°)', s.rot, apply(v => s.rot = v), { step: 15 }));
    if (s.kind === 'counter') add(buttons([['Swap sink ⇄ cooking', apply(() => { s.swap = !s.swap; })]]), el('small', 'Sink is on the ' + (s.swap ? 'right' : 'left') + ' and the hob on the ' + (s.swap ? 'left' : 'right') + ' when you face the counter.'));
    if (s.kind === 'landing') add(field('Starts at height (m)', s.base || 0, apply(v => s.base = v), { min: 0, step: 0.1 }));
    if (s.kind === 'stair') {
      add(field('Starts at height (m)', s.base || 0, apply(v => s.base = v), { min: 0, step: 0.1 }));
      const n = Math.max(2, Math.round(s.d / 0.25));
      add(stat('Steps', n), stat('Riser', (s.h / n * 1000).toFixed(0) + ' mm'), stat('Tread', (s.d / n * 1000).toFixed(0) + ' mm'));
      if (s.h / n > 0.2 || s.d / n < 0.25) add(el('small', '⚠ Steeper than the usual limit (riser max 200 mm, tread min 250 mm). Make the run longer.'));
    }
    add(buttons([['Rotate 90°', apply(() => s.rot = (s.rot + 90) % 360)],
      ['Duplicate', apply(() => { const c = { ...s, id: uid(), x: s.x + 0.3, y: s.y - 0.3 }; F().items.push(c); App.sel = { type: 'item', id: c.id }; })],
      ['Delete', deleteSelected, 'danger']]));
  } else if (s && App.sel.type === 'room') {
    add(el('h4', 'Room area'),
      field('Name', s.name, apply(v => s.name = v), { type: 'text' }),
      field('Type', s.type, apply(v => s.type = v), { options: { room: 'Room / unit', terrace: 'Terrace / balcony', common: 'Common (landing, hall)' } }),
      stat('Area', polyArea(s.pts).toFixed(2) + ' m²'),
      buttons([['Delete', deleteSelected, 'danger']]));
  } else {
    if (App.tool === 'wall') add(el('h4', 'New wall'), field('Type', App.newWall, v => { App.newWall = v; renderPanel(); }, { options: Object.fromEntries(Object.entries(WALL_TYPES).map(([k, t]) => [k, t.label])) }));
    if (App.tool === 'door') add(el('h4', 'New door'), field('Type', App.newDoor, v => { App.newDoor = v; renderPanel(); draw(); }, { options: DOOR_TYPES }));
    add(el('h4', 'Lot area'));
    const lot = App.plan.lot;
    add(stat('Lot', lot.length > 2 ? polyArea(lot).toFixed(1) + ' m²' : 'not set'));
    const xs = lot.map(p => p.x), ys = lot.map(p => p.y);
    const dims = {
      front: lot.length === 4 ? Math.abs(lot[1].x - lot[0].x) : 7.5,
      back: lot.length === 4 ? Math.abs(lot[2].x - lot[3].x) : 5,
      depth: lot.length > 2 ? Math.max(...ys) - Math.min(...ys) : 9.6,
    };
    add(field('Front width', dims.front, v => dims.front = v, { min: 1 }),
      field('Back width', dims.back, v => dims.back = v, { min: 1 }),
      field('Depth', dims.depth, v => dims.depth = v, { min: 1 }),
      buttons([['Set lot to these', () => {
        const x0 = xs.length ? Math.min(...xs) : 0, y0 = ys.length ? Math.min(...ys) : 0;
        App.plan.lot = [{ x: x0, y: y0 }, { x: x0 + dims.front, y: y0 }, { x: x0 + dims.back, y: y0 + dims.depth }, { x: x0, y: y0 + dims.depth }];
        commit(); refresh(); fit();
      }]]));
    add(el('h4', floorName(App.floor) + ' areas'));
    const rooms = F().rooms;
    if (!rooms.length) add(el('small', 'No rooms yet. Use Room area (R).'));
    rooms.forEach(r => add(stat(r.name, polyArea(r.pts).toFixed(1) + ' m²')));
    add(el('h4', 'View'),
      field('Snap (m)', App.opts.snap, v => { App.opts.snap = +v; }, { options: { 0.01: '0.01', 0.05: '0.05', 0.1: '0.10', 0.25: '0.25' } }),
      field('Object sizes (W × D)', App.opts.sizes, v => { App.opts.sizes = v; draw(); }, { type: 'checkbox' }),
      field('Dimensions', App.opts.dims, v => { App.opts.dims = v; draw(); }, { type: 'checkbox' }),
      field('Facing arrows on objects', App.opts.facing, v => { App.opts.facing = v; draw(); }, { type: 'checkbox' }),
      field('Door motion marks', App.opts.swing, v => { App.opts.swing = v; draw(); }, { type: 'checkbox' }),
      field('Show floor below', App.opts.ghost, v => { App.opts.ghost = v; draw(); }, { type: 'checkbox' }),
      ...([field(App.server ? 'Auto-save to disk' : 'Auto-save in this browser', App.opts.autosave, v => {
        App.opts.autosave = v;
        try { localStorage.setItem(AUTOSAVE_KEY, v ? 'on' : 'off'); } catch (e) { /* ignore */ }
        if (v) markDirty();
      }, { type: 'checkbox' })]),
      buttons([['Zoom to fit', fit]]),
      el('small', 'Changes are saved automatically. Export downloads a copy you can keep or share. Areas are as drawn, for planning only.'));
  }
}

function refresh() {
  renderFloorSeg();
  renderPanel();
  $('#hint').textContent = App.view === '3d' ? 'Drag to rotate, right-drag to pan, wheel to zoom.' : HINTS[App.tool];
  $('#undo').disabled = !App.history.length;
  $('#redo').disabled = !App.future.length;
  draw();
  if (App.view === '3d' && window.View3D) View3D.rebuild();
}

// Arrow keys move the selection by one screen pixel (5 with Ctrl); the step is 1/zoom metres.
let nudgeTimer = 0;
function nudge(sx, sy, px) {
  const d = px / App.cam.s, dx = tidy(sx * d), dy = tidy(sy * d), mv = q => ({ x: tidy(q.x + dx), y: tidy(q.y + dy) });
  const t = App.sel.type;
  if (t === 'mep') {
    const m = Layers.selectedEl(); if (!m) return false;
    if (m.a) { m.a = mv(m.a); m.b = mv(m.b); } else { m.x = tidy(m.x + dx); m.y = tidy(m.y + dy); }
  } else {
    const el = selected(); if (!el) return false;
    if (t === 'wall') { el.a = mv(el.a); el.b = mv(el.b); }
    else if (t === 'item') { el.x = tidy(el.x + dx); el.y = tidy(el.y + dy); }
    else if (t === 'room') el.pts = el.pts.map(mv);
    else { const w = wallById(el.wallId), { u, L } = wallFrame(w); el.pos = tidy(Math.max(el.width / 2, Math.min(L - el.width / 2, el.pos + dx * u.x + dy * u.y))); }
  }
  draw(); clearTimeout(nudgeTimer); nudgeTimer = setTimeout(() => { commit(); renderPanel(); }, 350);
  return true;
}

// ---------- top bar & keyboard ----------
document.querySelectorAll('#tools button').forEach(b => b.onclick = () => { if (App.view === '3d') setView('2d'); setTool(b.dataset.tool, b.dataset.kind || null); });
function renderFloorSeg() {
  if (!App.plan) return;
  const seg = $('#floorSeg'); seg.replaceChildren();
  App.plan.floors.forEach((f, i) => {
    const b = el('button', floorName(i)); b.dataset.floor = i; b.classList.toggle('on', !App.roofView && i === App.floor);
    b.onclick = () => { App.floor = i; App.roofView = false; App.sel = null; App.draft = []; refresh(); };
    seg.append(b);
  });
  const r = el('button', 'Roof'); r.classList.toggle('on', !!App.roofView); r.title = 'Design the roof';
  r.onclick = () => { if (App.view === '3d') setView('2d'); App.roofView = true; App.sel = null; App.draft = []; refresh(); };
  seg.append(r);
  $('#delFloor').disabled = App.plan.floors.length < 2 || !!App.roofView;
}
const newFloorId = () => uid();
function copyFloor(src) {
  const wm = new Map(), c = JSON.parse(JSON.stringify(src));
  c.walls.forEach(w => { const id = newFloorId(); wm.set(w.id, id); w.id = id; });
  c.openings.forEach(o => { o.id = newFloorId(); o.wallId = wm.get(o.wallId); });
  c.rooms.forEach(r => r.id = newFloorId()); c.items.forEach(i => i.id = newFloorId()); (c.mep || []).forEach(m => m.id = newFloorId());
  c.mep = c.mep || [];
  return c;
}
$('#addFloor').onclick = async () => {
  const n = App.plan.floors.length;
  if (n >= 12) return alert('That is the most floors this planner handles (12).');
  const from = document.createElement('select');
  from.add(new Option('Empty floor', 'empty'));
  App.plan.floors.forEach((f, i) => from.add(new Option('Copy of ' + floorName(i).toLowerCase(), String(i))));
  from.value = String(n - 1);
  if (!(await dialog('Add a floor', [el('p', `This becomes the ${floorName(n).toLowerCase()}, on top of the building.`), labeled('Start from', from)], 'Add floor'))) return;
  const fl = from.value === 'empty' ? { walls: [], openings: [], rooms: [], items: [], mep: [] } : copyFloor(App.plan.floors[+from.value]);
  if (from.value !== 'empty') { fl.items = fl.items.filter(i => !['car', 'stair', 'landing'].includes(i.kind)); }   // cars, stairs and landings are drawn again where they belong
  App.plan.floors.push(fl); App.floor = n; App.roofView = false; App.sel = null; commit(); refresh(); fit();
};
$('#delFloor').onclick = async () => {
  if (App.plan.floors.length < 2) return;
  if (!(await dialog('Remove floor', [el('p', `Remove the ${floorName(App.floor).toLowerCase()} and everything on it? Floors above it move down. Undo brings it back.`)], 'Remove floor', true))) return;
  App.plan.floors.splice(App.floor, 1); App.floor = Math.min(App.floor, App.plan.floors.length - 1); App.sel = null; commit(); refresh(); fit();
};
function setView(v) {
  App.view = v; App.draft = [];
  document.querySelectorAll('#viewSeg button').forEach(x => x.classList.toggle('on', x.dataset.view === v));
  canvas.hidden = v !== '2d'; $('#three').hidden = v !== '3d';
  if (v === '3d') View3D.show(); else View3D.hide();
  refresh();
}
document.querySelectorAll('#viewSeg button').forEach(b => b.onclick = () => setView(b.dataset.view));
$('#project').onchange = e => openProject(e.target.value);
$('#newProj').onclick = newProject;
$('#renameProj').onclick = renameProject;
$('#delProj').onclick = deleteProject;
$('#undo').onclick = () => undo(App.history, App.future);
$('#redo').onclick = () => undo(App.future, App.history);

let raf = 0;
$('#play').onclick = () => {
  // first press: everything starts closed and opens; after that it alternates
  if (App.doorFrac === null) App.doorFrac = 0;
  const target = App.doorTarget === 1 ? 0 : 1;
  App.doorTarget = target;
  cancelAnimationFrame(raf);
  let last = performance.now();
  const step = now => {
    const d = (now - last) / 900; last = now;
    App.doorFrac = target ? Math.min(1, App.doorFrac + d) : Math.max(0, App.doorFrac - d);
    draw();
    if (window.View3D) View3D.updateDoors();
    if (App.doorFrac !== target) raf = requestAnimationFrame(step);
  };
  raf = requestAnimationFrame(step);
};

function download(name, url) { const a = document.createElement('a'); a.download = name; a.href = url; a.click(); }
function exportFile() { download('house-plan.json', URL.createObjectURL(new Blob([JSON.stringify(App.plan, null, 1)], { type: 'application/json' }))); }
$('#export').onclick = exportFile;
$('#saveBtn').onclick = savePlan;
window.addEventListener('beforeunload', e => { if (lastSaved !== savedJson) { e.preventDefault(); e.returnValue = ''; } });
$('#load').onclick = () => $('#file').click();
$('#file').onchange = async e => {
  const file = e.target.files[0]; e.target.value = '';
  if (!file) return;
  try {
    const plan = JSON.parse(await file.text());
    if (!isPlan(plan)) throw new Error('not a plan');
    plan.name = plan.name || file.name.replace(/\.json$/i, '');
    await addProject(plan);
  } catch (err) { alert('That file is not a House Planner plan.'); }
};
const isPlan = p => p && Array.isArray(p.lot) && Array.isArray(p.floors) && p.floors.length >= 1;
function screenPng() {
  const url = App.view === '3d' ? View3D.snapshot() : canvas.toDataURL('image/png');
  if (url) download(`plan-${App.view}-${floorCode(App.floor)}.png`, url);
}

window.addEventListener('keydown', e => {
  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 's') { e.preventDefault(); return savePlan(); }
  if (e.target.matches('input, select, textarea')) return;
  const k = e.key.toLowerCase();
  if (e.code === 'Space') { e.preventDefault(); if (document.activeElement && document.activeElement.blur) document.activeElement.blur(); if (!App.space) { App.space = true; canvas.style.cursor = 'grab'; } return; }
  if (k.startsWith('arrow') && App.view === '2d') {
    e.preventDefault();
    const dir = { arrowleft: [-1, 0], arrowright: [1, 0], arrowup: [0, 1], arrowdown: [0, -1] }[k]; if (!dir) return;
    if (App.sel && nudge(dir[0], dir[1], e.ctrlKey || e.metaKey ? 5 : 1)) return;
    const st = e.shiftKey ? 240 : 80;
    App.cam.ox -= dir[0] * st; App.cam.oy += dir[1] * st; return draw();
  }
  if ((e.ctrlKey || e.metaKey) && k === 'z') { e.preventDefault(); return undo(App.history, App.future); }
  if ((e.ctrlKey || e.metaKey) && k === 'y') { e.preventDefault(); return undo(App.future, App.history); }
  if (!e.ctrlKey && !e.metaKey && !e.altKey && (k === '[' || k === ']' || k === '\\')) { e.preventDefault(); return togglePane(k === '[' ? 'tools' : k === ']' ? 'panel' : 'focus'); }
  if (e.ctrlKey || e.metaKey || e.altKey || App.view === '3d') return;
  const s = selected();
  const keyBtn = [...document.querySelectorAll(App.layer === 'plan' ? '#planTools button[data-key]' : '#layerTools button[data-key]')].find(b => b.dataset.key.toLowerCase() === k);
  if (keyBtn) keyBtn.click();
  else if (k === 'escape') { if (App.draft.length) { App.draft = []; draw(); } else { App.sel = null; setTool('select'); } }
  else if (k === 'enter') finishPolygon();
  else if (k === 'delete' || k === 'backspace') { e.preventDefault(); deleteSelected(); }
  else if (App.layer !== 'plan') {
    const m = Layers.selectedEl();
    if ((k === 'q' || k === 'e') && m && (m.kind === 'outlet' || m.kind === 'outlet_wet')) { m.spin = (((m.spin || 0) + (k === 'q' ? 15 : -15)) % 360 + 360) % 360; commit(); refresh(); }
    return;
  }
  else if (k === 'f' && s && s.kind === 'door') { s.hinge = s.hinge === 'start' ? 'end' : 'start'; commit(); refresh(); }
  else if ((k === 'q' || k === 'e') && s && App.sel.type === 'item') { s.rot = (s.rot + (k === 'q' ? 15 : -15) + 360) % 360; commit(); refresh(); }
});
window.addEventListener('keyup', e => { if (e.code === 'Space') { e.preventDefault(); App.space = false; canvas.style.cursor = ''; } });
window.addEventListener('blur', () => { App.space = false; canvas.style.cursor = ''; });
window.addEventListener('resize', draw);

// Hide / show the side panels and top bar for a bigger drawing area. Remembered per browser.
const PANES = (() => { try { return JSON.parse(localStorage.getItem('planner-panes')) || {}; } catch (e) { return {}; } })();
function applyPanes() {
  const focus = !!PANES.focus;
  document.body.classList.toggle('hide-tools', focus || !!PANES.tools);
  document.body.classList.toggle('hide-panel', focus || !!PANES.panel);
  document.body.classList.toggle('hide-head', focus);
  $('#tgTools').classList.toggle('on', focus || !!PANES.tools);
  $('#tgPanel').classList.toggle('on', focus || !!PANES.panel);
  $('#tgFocus').classList.toggle('on', focus);
  try { localStorage.setItem('planner-panes', JSON.stringify(PANES)); } catch (e) {}
  requestAnimationFrame(() => { if (App.plan) draw(); });
}
function togglePane(which) {
  if (which !== 'focus' && PANES.focus) { PANES.focus = false; PANES.tools = PANES.panel = true; }
  PANES[which] = !PANES[which];
  applyPanes();
}
$('#tgTools').onclick = () => togglePane('tools');
$('#tgPanel').onclick = () => togglePane('panel');
$('#tgFocus').onclick = () => togglePane('focus');
applyPanes();

(async function start() {
  await detectServer();
  if (!App.server) await initDb();
  let list = await Store.list();
  if (!App.server && !list.length) {              // plan saved by the first version, in this browser
    try { const raw = localStorage.getItem(STORE); if (raw) { const p = JSON.parse(raw); if (isPlan(p)) { p.name = p.name || 'My house'; await Store.create(p); list = await Store.list(); } } } catch (e) { /* ignore a broken save */ }
  }
  if (!list.length) {                                // first visit: the apartment project that ships with the site
    const p = (await loadDefaultPlan()) || templatePlan('d'); if (!p.name) p.name = 'My apartment';
    await Store.create(p); list = await Store.list();
  }
  App.projects = list;
  let want = null; try { want = localStorage.getItem(LS_CUR); } catch (e) { /* ignore */ }
  await openProject(list.some(p => p.id === want) ? want : list[0].id);
})();
