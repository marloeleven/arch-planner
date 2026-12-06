// Planning layers drawn on top of the architectural plan: Structure, Electrical and Plumbing.
// Everything lives in floor.mep = [{ id, cat, kind, x, y, rot, w, d, a, b, label, circuit, h }].
'use strict';

const LAYER_DEFS = {
  struct: {
    label: 'Structure', color: '#d9822b',
    kinds: {
      post: { label: 'Post / column', mode: 'put', w: 0.25, d: 0.25 },
      footing: { label: 'Footing', mode: 'put', w: 1.2, d: 1.2 },
      beam: { label: 'Beam', mode: 'line', w: 0.25, d: 0.45 },
    },
  },
  elec: {
    label: 'Electrical', color: '#c2410c',
    kinds: {
      outlet: { label: 'Outlet', mode: 'put', wall: true, h: 0.3 },
      outlet_wet: { label: 'Outlet, GFCI (wet area)', mode: 'put', wall: true, h: 1.1 },
      switch: { label: 'Light switch', mode: 'put', wall: true, h: 1.2 },
      light: { label: 'Ceiling light', mode: 'put', h: 2.7 },
      fan: { label: 'Exhaust fan', mode: 'put', h: 2.4 },
      ac: { label: 'Aircon outlet', mode: 'put', wall: true, h: 2.2 },
      panel: { label: 'Panel board', mode: 'put', wall: true, h: 1.5 },
      meter: { label: 'Meter', mode: 'put', wall: true, h: 1.5 },
      circuit: { label: 'Circuit / conduit run', mode: 'line' },
    },
  },
  plumb: {
    label: 'Plumbing', color: '#1d6fa5',
    kinds: {
      stack: { label: 'Soil / waste stack (100)', mode: 'put' },
      drain_pt: { label: 'Fixture drain point', mode: 'put' },
      supply_pt: { label: 'Fixture water point', mode: 'put' },
      floor_drain: { label: 'Floor drain', mode: 'put' },
      cleanout: { label: 'Cleanout', mode: 'put' },
      hosebib: { label: 'Hose bib / faucet', mode: 'put' },
      heater: { label: 'Water heater', mode: 'put' },
      wmeter: { label: 'Water meter', mode: 'put' },
      wtank: { label: 'Water tank', mode: 'put', w: 1.0, d: 1.0 },
      septic: { label: 'Septic tank', mode: 'put', w: 2.7, d: 1.3 },
      pipe_supply: { label: 'Water supply pipe', mode: 'line', size: 'Ø20' },
      pipe_drain: { label: 'Drain pipe', mode: 'line', size: 'Ø100' },
      pipe_vent: { label: 'Vent pipe', mode: 'line', size: 'Ø50' },
    },
  },
};
const GANGS = { 1: 'Single (1 socket)', 2: 'Duplex (2 sockets)', 3: 'Triple (3 sockets)', 4: 'Quad (4 sockets)' };
const PLUMB_COLORS = { pipe_supply: '#1d6fa5', pipe_drain: '#8b5a2b', pipe_vent: '#7c8794' };
const FIXTURE_KINDS = { plumb: ['toilet', 'sink', 'shower', 'washer', 'counter'], elec: ['fridge', 'washer', 'tv', 'counter', 'nightstand', 'sink'] };

const Layers = (() => {
  const defs = () => LAYER_DEFS[App.layer];
  const all = () => F().mep || (F().mep = []);
  const mine = () => all().filter(e => e.cat === App.layer);
  const def = e => LAYER_DEFS[e.cat].kinds[e.kind];
  const isLine = e => !!e.a;
  const rectOf = e => e.w && e.d && !isLine(e) && (e.kind === 'footing' || e.kind === 'wtank' || e.kind === 'septic' || e.kind === 'post');
  const gangOf = e => e.gang || 2;
  const mk = (cat, kind, x, y, extra = {}) => {
    const d = LAYER_DEFS[cat].kinds[kind], e = { id: uid(), cat, kind, x: tidy(x), y: tidy(y), rot: 0, ...extra };
    if (d.w && !e.w) { e.w = d.w; e.d = d.d; }
    if (d.h !== undefined && e.h === undefined) e.h = d.h;
    if ((kind === 'outlet' || kind === 'outlet_wet') && !e.gang) e.gang = App.gang || 2;
    return e;
  };
  const mkLine = (cat, kind, a, b, extra = {}) => {
    const d = LAYER_DEFS[cat].kinds[kind], e = { id: uid(), cat, kind, a: { x: tidy(a.x), y: tidy(a.y) }, b: { x: tidy(b.x), y: tidy(b.y) }, ...extra };
    if (d.w) { e.w = d.w; e.d = d.d; }
    if (d.size && !e.size) e.size = d.size;
    return e;
  };

  // ----- snapping -----
  function snapPts() { return all().filter(e => e.cat === App.layer).flatMap(e => isLine(e) ? [e.a, e.b] : [{ x: e.x, y: e.y }]); }
  function wallSnap(p) {      // wall-mounted devices sit on the nearest wall face
    let best = null, bd = 0.45;
    for (const w of F().walls) {
      if (w.type === 'railing') continue;
      const d = distSeg(p, w.a, w.b) - w.t / 2;
      if (d < bd) { bd = d; best = w; }
    }
    if (!best) return null;
    const { L, u, n } = wallFrame(best);
    const t = Math.max(0.05, Math.min(L - 0.05, V.dot(V.sub(p, best.a), u)));
    const side = V.dot(V.sub(p, best.a), n) >= 0 ? 1 : -1;
    const q = V.add(V.add(best.a, V.mul(u, t)), V.mul(n, side * (best.t / 2 + 0.03)));
    return { x: tidy(round(q.x * 20) / 20 === q.x ? q.x : q.x), y: tidy(q.y), rot: Math.round(Math.atan2(side * n.y, side * n.x) * 180 / Math.PI) };
  }
  function place(kind, p) {
    const d = defs().kinds[kind];
    if (d.wall) { const w = wallSnap(p); if (w) return mk(App.layer, kind, w.x, w.y, { rot: w.rot }); }
    const q = align(snapPoint(p));
    return mk(App.layer, kind, q.x, q.y);
  }

  // ----- alignment ruler -----
  function targets(excl) {
    const T = [];
    for (const e of all()) if (e !== excl && e.cat === App.layer) (isLine(e) ? [e.a, e.b] : [e]).forEach(q => T.push({ x: q.x, y: q.y }));
    if (App.layer === 'struct' && App.floor > 0) for (const e of App.plan.floors[App.floor - 1].mep || []) if (e.cat === 'struct' && !isLine(e)) T.push({ x: e.x, y: e.y });
    for (const w of F().walls) if (w.type !== 'railing') T.push(w.a, w.b);
    return T;
  }
  function align(p, excl) {
    const T = targets(excl), tol = 0.1; let x = p.x, y = p.y, gx = null, gy = null, bx = tol, by = tol;
    for (const t of T) {
      if (Math.abs(t.x - p.x) < bx) { bx = Math.abs(t.x - p.x); x = t.x; gx = t; }
      if (Math.abs(t.y - p.y) < by) { by = Math.abs(t.y - p.y); y = t.y; gy = t; }
    }
    let near = null, nd = 4;
    for (const t of T) { const d = Math.hypot(t.x - x, t.y - y); if (d > 0.02 && d < nd) { nd = d; near = t; } }
    App.guide = { p: { x, y }, gx, gy, near };
    return { x: tidy(x), y: tidy(y) };
  }
  function drawGuide() {
    const g = App.guide; if (!g) return;
    const m = g.p, k = '#e11d8f';
    if (g.gx) line(m, g.gx, k, 1.2, [5, 4]);
    if (g.gy) line(m, g.gy, k, 1.2, [5, 4]);
    [m, g.gx, g.gy].filter(Boolean).forEach(q => { const s = toScreen(q); ctx.strokeStyle = k; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(s.x, s.y, 5, 0, 7); ctx.stroke(); });
    if (g.near) {          // ruler: horizontal and vertical distance to the nearest member
      const c = { x: g.near.x, y: m.y };
      if (Math.abs(g.near.x - m.x) > 0.02) { line(m, c, '#0f766e', 1.3); dimLabel(m, c, 12 / App.cam.s); }
      if (Math.abs(g.near.y - m.y) > 0.02) { line(c, g.near, '#0f766e', 1.3); dimLabel(c, g.near, 12 / App.cam.s); }
    }
  }

  // ----- hit testing -----
  function hit(p) {
    const tol = 10 / App.cam.s;
    let best = null, bd = 1e9;
    for (const e of mine()) {
      let d;
      if (isLine(e)) d = distSeg(p, e.a, e.b) - (e.w || 0.06) / 2;
      else if (rectOf(e) && inPoly(p, itemCorners({ x: e.x, y: e.y, w: e.w, d: e.d, rot: e.rot || 0 }))) d = -1;
      else d = V.len(V.sub({ x: e.x, y: e.y }, p)) - 0.1;
      if (d < tol && d < bd) { bd = d; best = e; }
    }
    return best;
  }
  const selectedEl = () => App.sel && App.sel.type === 'mep' ? all().find(e => e.id === App.sel.id) || null : null;

  // ----- input -----
  function down(p, ev, sp) {
    const t = App.tool;
    if (t === 'mput') {
      const e = place(App.kind, p); all().push(e); App.sel = { type: 'mep', id: e.id }; commit(); return true;
    }
    if (t === 'mline') {
      const q = align(snapPoint(p, App.draft[0], ev.shiftKey));
      if (!App.draft.length) App.draft = [q];
      else if (V.len(V.sub(q, App.draft[0])) > 0.05) {
        const e = mkLine(App.layer, App.kind, App.draft[0], q); all().push(e); App.draft = [q]; App.sel = { type: 'mep', id: e.id }; commit();
      }
      return true;
    }
    if (t !== 'select') return false;
    const cur = selectedEl(), tol = 9 / App.cam.s;
    if (cur && isLine(cur)) for (const end of ['a', 'b']) if (V.len(V.sub(cur[end], p)) < tol) { App.drag = { mode: 'mep', how: 'end', end, el: cur }; return true; }
    const e = hit(p);
    if (e) { App.sel = { type: 'mep', id: e.id }; App.drag = { mode: 'mep', how: 'move', start: p, orig: JSON.parse(JSON.stringify(e)), el: e, moved: false }; return true; }
    App.sel = null; App.drag = { mode: 'pan', sp, cam: { ...App.cam } }; return true;
  }
  function drag(d, p, ev) {
    const e = d.el;
    if (d.how === 'end') { const q = align(snapPoint(p, e[d.end === 'a' ? 'b' : 'a'], ev.shiftKey), e); e[d.end] = { x: q.x, y: q.y }; return; }
    const dx = tidy(round(p.x - d.start.x)), dy = tidy(round(p.y - d.start.y));
    if (!dx && !dy && !d.moved) return;
    d.moved = true;
    if (isLine(e)) {
      const A = { x: d.orig.a.x + dx, y: d.orig.a.y + dy }, B = { x: d.orig.b.x + dx, y: d.orig.b.y + dy };
      const qa = align(A, e), gA = App.guide, qb = align(B, e), gB = App.guide;
      const useA = Math.abs(qa.x - A.x) + Math.abs(qa.y - A.y) > 1e-6 || !(Math.abs(qb.x - B.x) + Math.abs(qb.y - B.y) > 1e-6);
      const cx = useA ? qa.x - d.orig.a.x : qb.x - d.orig.b.x, cy = useA ? qa.y - d.orig.a.y : qb.y - d.orig.b.y;
      e.a = { x: tidy(d.orig.a.x + cx), y: tidy(d.orig.a.y + cy) }; e.b = { x: tidy(d.orig.b.x + cx), y: tidy(d.orig.b.y + cy) };
      App.guide = useA ? gA : gB;
    } else { const q = align({ x: d.orig.x + dx, y: d.orig.y + dy }, e); e.x = q.x; e.y = q.y; }
  }

  // ----- drawing -----
  function sym(e, sel) {
    const s = toScreen(e), k = e.kind;
    const col = sel ? '#2f6fed' : LAYER_DEFS[e.cat].color;
    ctx.save(); ctx.translate(s.x, s.y);
    ctx.lineWidth = sel ? 2.4 : 1.6; ctx.strokeStyle = col; ctx.fillStyle = '#fff';
    const circle = (r, fill) => { ctx.beginPath(); ctx.arc(0, 0, r, 0, 7); if (fill) { ctx.fillStyle = fill; ctx.fill(); } ctx.stroke(); };
    const label = (str, size = 9, color = col) => { ctx.fillStyle = color; ctx.font = `600 ${size}px Segoe UI, sans-serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(str, 0, 0.5); };
    if (rectOf(e)) {
      ctx.restore();
      const c = itemCorners({ x: e.x, y: e.y, w: e.w, d: e.d, rot: e.rot || 0 });
      path(c);
      if (k === 'post') { ctx.fillStyle = sel ? '#2f6fed' : '#2b2f36'; ctx.fill(); ctx.strokeStyle = '#fff'; ctx.lineWidth = 1; ctx.stroke(); line(c[0], c[2], '#fff', 1); line(c[1], c[3], '#fff', 1); if (sel || App.cam.s > 60) text({ x: e.x, y: e.y - (e.d / 2 + 12 / App.cam.s) }, `${Math.round(e.w * 1000)}×${Math.round(e.d * 1000)}`, 10, '#8a4b10'); }
      else if (k === 'footing') { ctx.setLineDash([6, 4]); ctx.strokeStyle = sel ? '#2f6fed' : '#8a6f4a'; ctx.lineWidth = 1.6; ctx.stroke(); ctx.setLineDash([]); ctx.fillStyle = 'rgba(138,111,74,.08)'; ctx.fill(); text({ x: e.x, y: e.y }, `${Math.round(e.w * 1000)}×${Math.round(e.d * 1000)}`, 10, '#6b5230'); }
      else { ctx.fillStyle = e.cat === 'plumb' && k === 'septic' ? 'rgba(139,90,43,.22)' : 'rgba(29,111,165,.18)'; ctx.fill(); ctx.strokeStyle = sel ? '#2f6fed' : (k === 'septic' ? '#8b5a2b' : '#1d6fa5'); ctx.lineWidth = 2; ctx.stroke(); text({ x: e.x, y: e.y }, def(e).label + (e.label ? ' ' + e.label : ''), 10, '#33404d'); }
      return;
    }
    if (k === 'outlet' || k === 'outlet_wet') {           // plate with one circle per socket: 1 = single, 2 = duplex, 3 = triple
      const n = gangOf(e), pw = 6 + n * 9;
      ctx.save(); ctx.rotate(-(e.spin || 0) * Math.PI / 180);
      ctx.fillStyle = '#fff'; ctx.fillRect(-pw / 2, -8, pw, 16); ctx.strokeRect(-pw / 2, -8, pw, 16);
      for (let i = 0; i < n; i++) { ctx.beginPath(); ctx.arc(-pw / 2 + 3 + 4.5 + i * 9, 0, 3.2, 0, 7); ctx.stroke(); ctx.beginPath(); ctx.moveTo(-pw / 2 + 3 + 4.5 + i * 9, -1.2); ctx.lineTo(-pw / 2 + 3 + 4.5 + i * 9, 1.2); ctx.stroke(); }
      ctx.restore();
      ctx.fillStyle = col; ctx.font = '700 9px Segoe UI'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText('×' + n, 0, 15); if (k === 'outlet_wet') ctx.fillText('GFCI', 0, -14);
    }
    else if (k === 'switch') { circle(6, '#fff'); label('S', 9); }
    else if (k === 'light') { circle(8, '#fff'); ctx.beginPath(); ctx.moveTo(-5.5, -5.5); ctx.lineTo(5.5, 5.5); ctx.moveTo(5.5, -5.5); ctx.lineTo(-5.5, 5.5); ctx.stroke(); }
    else if (k === 'fan') { circle(8, '#fff'); label('F', 9); }
    else if (k === 'ac') { ctx.fillStyle = '#fff'; ctx.fillRect(-11, -6, 22, 12); ctx.strokeRect(-11, -6, 22, 12); label('AC', 8); }
    else if (k === 'panel') { ctx.fillStyle = sel ? '#2f6fed' : col; ctx.fillRect(-9, -7, 18, 14); label('P', 10, '#fff'); }
    else if (k === 'meter') { circle(9, '#fff'); label('M', 10); }
    else if (k === 'stack') { circle(9, '#f1e3d3'); circle(4.5, col === '#1d6fa5' ? '#8b5a2b' : col); }
    else if (k === 'drain_pt') { ctx.fillStyle = '#8b5a2b'; ctx.fillRect(-4, -4, 8, 8); }
    else if (k === 'supply_pt') { circle(4.5, '#1d6fa5'); }
    else if (k === 'floor_drain') { ctx.fillStyle = '#fff'; ctx.fillRect(-7, -7, 14, 14); ctx.strokeRect(-7, -7, 14, 14); ctx.beginPath(); ctx.moveTo(-5, -5); ctx.lineTo(5, 5); ctx.moveTo(5, -5); ctx.lineTo(-5, 5); ctx.stroke(); }
    else if (k === 'cleanout') { circle(7, '#fff'); label('CO', 7); }
    else if (k === 'hosebib') { circle(7, '#fff'); label('H', 9); }
    else if (k === 'heater') { circle(9, '#fff'); label('WH', 8); }
    else if (k === 'wmeter') { circle(9, '#fff'); label('WM', 8); }
    ctx.restore();
    if ((sel || App.cam.s > 70) && (e.label || e.circuit)) text({ x: e.x, y: e.y - 16 / App.cam.s }, [e.circuit, e.label].filter(Boolean).join(' '), 9, '#444');
  }
  function lineEl(e, sel) {
    const c = e.cat === 'plumb' ? PLUMB_COLORS[e.kind] : e.cat === 'struct' ? '#d9822b' : '#c2410c';
    if (e.kind === 'beam') {
      const { u, n } = wallFrame({ a: e.a, b: e.b }), h = (e.w || 0.25) / 2;
      path([V.add(e.a, V.mul(n, h)), V.add(e.b, V.mul(n, h)), V.add(e.b, V.mul(n, -h)), V.add(e.a, V.mul(n, -h))]);
      ctx.fillStyle = sel ? 'rgba(47,111,237,.35)' : 'rgba(217,130,43,.45)'; ctx.fill();
      ctx.strokeStyle = sel ? '#2f6fed' : '#b4631a'; ctx.lineWidth = sel ? 2 : 1.2; ctx.stroke();
      line(e.a, e.b, sel ? '#2f6fed' : '#b4631a', 1, [8, 5]);
      if (sel || App.cam.s > 45) {
        let ang = Math.atan2(-u.y, u.x); if (ang > Math.PI / 2 + 0.01) ang -= Math.PI; if (ang < -Math.PI / 2 + 0.01) ang += Math.PI;
        text(V.add(V.mul(V.add(e.a, e.b), 0.5), V.mul(n, 0.3)), `${Math.round(e.w * 1000)}×${Math.round(e.d * 1000)}${e.label ? ' ' + e.label : ''}`, 10, '#8a4b10', ang);
      }
    } else {
      line(e.a, e.b, sel ? '#2f6fed' : c, e.kind === 'pipe_drain' ? 3.5 : e.kind === 'circuit' ? 1.6 : 2.2, e.kind === 'circuit' ? [6, 4] : e.kind === 'pipe_vent' ? [3, 4] : []);
      if (sel || (App.cam.s > 55 && e.cat === 'plumb')) text(V.mul(V.add(e.a, e.b), 0.5), `${e.size || ''}${e.label ? ' ' + e.label : ''}`.trim() || def(e).label, 9, c);
    }
    if (sel) [e.a, e.b].forEach(p => { const s = toScreen(p); ctx.fillStyle = '#fff'; ctx.strokeStyle = '#2f6fed'; ctx.lineWidth = 2; ctx.fillRect(s.x - 5, s.y - 5, 10, 10); ctx.strokeRect(s.x - 5, s.y - 5, 10, 10); });
  }
  function drawFixtures() {
    const kinds = FIXTURE_KINDS[App.layer]; if (!kinds) return;
    const col = App.layer === 'plumb' ? '#1d6fa5' : '#c2410c';
    for (const it of F().items) if (kinds.includes(it.kind)) { path(itemCorners(it)); ctx.fillStyle = col + '22'; ctx.fill(); ctx.strokeStyle = col; ctx.lineWidth = 1.6; ctx.stroke(); text({ x: it.x, y: it.y }, ITEM_TYPES[it.kind].label.replace('Kitchen ', ''), 9, col); }
  }
  function drawBelow() {            // posts of the floor below: shows whether every upper post is carried
    if (App.layer !== 'struct' || App.floor < 1) return;
    const below = (App.plan.floors[App.floor - 1].mep || []).filter(e => e.cat === 'struct' && e.kind === 'post');
    for (const e of below) { path(itemCorners({ x: e.x, y: e.y, w: e.w, d: e.d, rot: 0 })); ctx.setLineDash([3, 3]); ctx.strokeStyle = '#b4532a'; ctx.lineWidth = 1.2; ctx.stroke(); ctx.setLineDash([]); }
  }
  function draw() {
    const sel = selectedEl();
    drawBelow();
    drawFixtures();
    const els = mine();
    els.filter(isLine).forEach(e => lineEl(e, sel && sel.id === e.id));
    els.filter(e => !isLine(e)).sort((a, b) => (rectOf(a) ? 0 : 1) - (rectOf(b) ? 0 : 1)).forEach(e => sym(e, sel && sel.id === e.id));
    if (App.tool !== 'mput' && App.tool !== 'mline') drawGuide();
    if (App.layer === 'struct') {                 // posts with nothing under them
      const below = App.floor > 0 ? (App.plan.floors[App.floor - 1].mep || []).filter(e => e.cat === 'struct' && e.kind === 'post') : null;
      if (below) els.filter(e => e.kind === 'post').forEach(e => {
        if (!below.some(b => Math.hypot(b.x - e.x, b.y - e.y) < 0.35)) { const s = toScreen(e); ctx.strokeStyle = '#d00'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(s.x, s.y, 14, 0, 7); ctx.stroke(); text({ x: e.x, y: e.y + 22 / App.cam.s }, 'no post below', 9, '#d00'); }
      });
    }
  }
  function draft() {
    const p = App.cursor; if (!p) return;
    if (App.tool !== 'mline' && App.tool !== 'mput' && !App.drag) App.guide = null;
    if (App.tool === 'mline' && App.draft.length) {
      const a = App.draft[0], b = align(snapPoint(p, a, p.shift));
      const d = defs().kinds[App.kind];
      line(a, b, '#2f9e68', App.kind === 'beam' ? Math.max(3, d.w * App.cam.s) : 3);
      dimLabel(a, b, 14 / App.cam.s);
    } else if (App.tool === 'mput') {
      ctx.globalAlpha = 0.6;
      const e = place(App.kind, p); sym(e, false);
      ctx.globalAlpha = 1;
    }
    drawGuide();
    if (App.tool === 'mline') { const s = toScreen(snapPoint(p, App.draft[0], p.shift)); ctx.strokeStyle = '#2f9e68'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(s.x, s.y, 5, 0, 7); ctx.stroke(); }
  }

  // ----- suggestions -----
  function dedupe(pts, tol) { const out = []; for (const p of pts) if (!out.some(q => Math.hypot(q.x - p.x, q.y - p.y) < tol)) out.push(p); return out; }
  function suggestStruct() {
    const lot = App.plan.lot; if (lot.length < 3) return false;
    const xs = lot.map(p => p.x), ys = lot.map(p => p.y), I = 0.125;
    const x0 = Math.min(...xs) + I, x1 = Math.max(...xs) - I, y0 = Math.min(...ys) + I, y1 = Math.max(...ys) - I;
    const walls = App.plan.floors.flatMap(f => f.walls.filter(w => w.type === 'wall'));
    const near = (a, b) => Math.abs(a - b) < 0.3;
    const onSide = p => ({ s: near(p.y, y0 - I) || near(p.y, y0), n: near(p.y, y1 + I) || near(p.y, y1), w: near(p.x, x0 - I) || near(p.x, x0), e: near(p.x, x1 + I) || near(p.x, x1) });
    const interior = walls.filter(w => {
      const a = onSide(w.a), b = onSide(w.b), L = V.len(V.sub(w.b, w.a));
      const same = (a.s && b.s) || (a.n && b.n) || (a.w && b.w) || (a.e && b.e);
      const axis = Math.abs(w.a.x - w.b.x) < 0.05 || Math.abs(w.a.y - w.b.y) < 0.05;
      return !same && axis && L >= 2.0;
    });
    const sub = (a, b, max) => { const L = Math.abs(b - a), n = Math.max(1, Math.ceil(L / max)); return Array.from({ length: n + 1 }, (_, i) => a + (b - a) * i / n); };
    const along = (lo, hi, junctions, max) => {
      const ks = dedupe([lo, ...junctions.filter(v => v > lo + 0.5 && v < hi - 0.5).sort((a, b) => a - b).map(v => ({ x: v, y: 0 })).map(p => p.x), hi].map(v => ({ x: v, y: 0 })), 0.5).map(p => p.x);
      const out = [];
      for (let i = 0; i < ks.length - 1; i++) sub(ks[i], ks[i + 1], max).forEach((v, j) => { if (!(i && !j)) out.push(v); });
      return out;
    };
    const touch = (axisKey, val, otherKey) => interior.flatMap(w => [w.a, w.b]).filter(p => near(p[axisKey], val) || near(p[axisKey], val + (axisKey === 'y' ? (val === y0 ? -I : I) : (val === x0 ? -I : I)))).map(p => p[otherKey]);
    const posts = [], beams = [];
    const ring = [];
    const Sx = along(x0, x1, touch('y', y0, 'x'), 3.8), Nx = along(x0, x1, touch('y', y1, 'x'), 3.8);
    const Wy = along(y0, y1, touch('x', x0, 'y'), 3.8), Ey = along(y0, y1, touch('x', x1, 'y'), 3.8);
    const line1 = (pts, kind) => { for (let i = 0; i < pts.length - 1; i++) beams.push({ a: pts[i], b: pts[i + 1], perimeter: kind }); };
    const S = Sx.map(x => ({ x, y: y0 })), N = Nx.map(x => ({ x, y: y1 })), Wp = Wy.map(y => ({ x: x0, y })), Ep = Ey.map(y => ({ x: x1, y }));
    [S, N, Wp, Ep].forEach(l => { posts.push(...l); line1(l, true); });
    for (const w of interior) {
      const horiz = Math.abs(w.a.y - w.b.y) < 0.05;
      const a = { x: tidy(w.a.x), y: tidy(w.a.y) }, b = { x: tidy(w.b.x), y: tidy(w.b.y) };
      const snapTo = p => posts.find(q => Math.hypot(q.x - p.x, q.y - p.y) < 0.7) || p;
      const A = snapTo(a), B = snapTo(b);
      const L = Math.hypot(B.x - A.x, B.y - A.y), n = Math.max(1, Math.ceil(L / 4.2));
      const pts = Array.from({ length: n + 1 }, (_, i) => i === 0 ? A : i === n ? B : { x: tidy(A.x + (B.x - A.x) * i / n), y: tidy(A.y + (B.y - A.y) * i / n) });
      pts.forEach(p => { if (!posts.some(q => Math.hypot(q.x - p.x, q.y - p.y) < 0.35)) posts.push(p); });
      line1(pts.map(p => posts.find(q => Math.hypot(q.x - p.x, q.y - p.y) < 0.35) || p), false);
      void horiz;
    }
    const uniqPosts = dedupe(posts, 0.35);
    const key = b => [b.a, b.b].map(p => p.x.toFixed(1) + ',' + p.y.toFixed(1)).sort().join('|');
    const seen = new Set(), uniqBeams = beams.filter(b => !seen.has(key(b)) && seen.add(key(b)));
    for (const f of App.plan.floors) {
      f.mep = (f.mep || []).filter(e => e.cat !== 'struct');
      uniqPosts.forEach(p => f.mep.push(mk('struct', 'post', p.x, p.y)));
      uniqBeams.forEach(b => {
        const L = Math.hypot(b.b.x - b.a.x, b.b.y - b.a.y);
        f.mep.push(mkLine('struct', 'beam', b.a, b.b, L > 4.5 ? { w: 0.3, d: 0.6 } : {}));
      });
    }
    return true;
  }
  function suggestElec() {
    const f = F(); f.mep = (f.mep || []).filter(e => e.cat !== 'elec');
    const add = (kind, x, y, extra) => f.mep.push(mk('elec', kind, x, y, extra));
    const rooms = f.rooms.filter(r => r.type === 'room');
    const roomAt = p => rooms.find(r => inPoly(p, r.pts));
    for (const r of rooms) {
      const c = centroid(r.pts), cr = /\bCR\b|T&B|toilet/i.test(r.name);
      add('light', c.x, c.y, { label: cr ? 'CR' : '' });
      if (cr) add('fan', c.x + 0.45, c.y);
      const edges = r.pts.map((a, i) => ({ a, b: r.pts[(i + 1) % r.pts.length] })).map(e => ({ ...e, L: V.len(V.sub(e.b, e.a)) })).filter(e => e.L >= 1.4).sort((p, q) => q.L - p.L);
      const inward = (e, k) => { const m = V.mul(V.add(e.a, e.b), 0.5), d = V.sub(e.b, e.a), n = { x: -d.y / e.L, y: d.x / e.L }; const t = V.add(m, V.mul(n, 0.12)); return inPoly(t, r.pts) ? n : { x: -n.x, y: -n.y }; };
      if (!cr) {
        edges.slice(0, 4).forEach(e => { const m = V.mul(V.add(e.a, e.b), 0.5), n = inward(e); add('outlet', m.x + n.x * 0.05, m.y + n.y * 0.05); });
        if (/bedroom|living/i.test(r.name) && edges[0]) { const e = edges[0], m = V.mul(V.add(e.a, e.b), 0.5), n = inward(e); add('ac', m.x + n.x * 0.05 + (e.b.x - e.a.x) / e.L * 0.8, m.y + n.y * 0.05 + (e.b.y - e.a.y) / e.L * 0.8); }
      }
    }
    for (const o of f.openings.filter(o => o.kind === 'door')) {
      const w = wallById(o.wallId); if (!w) continue;
      const { u, n } = wallFrame(w), c = V.add(w.a, V.mul(u, o.pos));
      for (const side of [1, -1]) {
        if (!roomAt(V.add(c, V.mul(n, side * (w.t / 2 + 0.4))))) continue;
        const q = V.add(V.add(c, V.mul(u, o.width / 2 + 0.15)), V.mul(n, side * (w.t / 2 + 0.03)));
        add('switch', q.x, q.y, { rot: Math.round(Math.atan2(side * n.y, side * n.x) * 180 / Math.PI) });
      }
    }
    for (const it of f.items) {
      const a = it.rot * Math.PI / 180, ax = Math.cos(a), ay = Math.sin(a);
      if (it.kind === 'fridge' || it.kind === 'tv' || it.kind === 'nightstand') add('outlet', it.x, it.y, { label: it.kind, gang: it.kind === 'fridge' ? 1 : 2 });
      else if (it.kind === 'washer') add('outlet_wet', it.x, it.y, { label: 'washer', gang: 1 });
      else if (it.kind === 'counter') { for (const s of [-1, 1]) add('outlet_wet', it.x + ax * s * (it.w / 2 - 0.25), it.y + ay * s * (it.w / 2 - 0.25), { label: 'counter' }); }
      else if (it.kind === 'sink') add('outlet_wet', it.x + 0.45, it.y, { label: 'lav' });
    }
  }
  function suggestPlumb() {
    const f = F(); f.mep = (f.mep || []).filter(e => e.cat !== 'plumb');
    const add = (kind, x, y, extra) => { const e = mk('plumb', kind, x, y, extra); f.mep.push(e); return e; };
    const rooms = f.rooms.filter(r => r.type === 'room' && /\bCR\b|T&B|toilet/i.test(r.name));
    const stacks = [];
    for (const r of rooms) {
      const wc = f.items.find(i => i.kind === 'toilet' && inPoly(i, r.pts)); if (!wc) continue;
      const c = centroid(r.pts), v = r.pts.slice().sort((p, q) => V.len(V.sub(p, wc)) - V.len(V.sub(q, wc)))[0];
      const dir = V.sub(c, v), L = V.len(dir) || 1;
      stacks.push(add('stack', v.x + dir.x / L * 0.18, v.y + dir.y / L * 0.18, { label: 'S' + (stacks.length + 1) }));
    }
    const drains = [];
    for (const it of f.items) {
      if (!['toilet', 'sink', 'shower', 'washer', 'counter'].includes(it.kind)) continue;
      drains.push({ it, e: add('drain_pt', it.x, it.y) });
      if (it.kind !== 'toilet') add('supply_pt', it.x + 0.2, it.y + 0.15);
      else add('supply_pt', it.x + 0.3, it.y + 0.1);
    }
    for (const { it, e } of drains) {
      const s = stacks.slice().sort((a, b) => V.len(V.sub(a, e)) - V.len(V.sub(b, e)))[0]; if (!s) continue;
      const size = it.kind === 'toilet' ? 'Ø100' : 'Ø50';
      const mid = { x: s.x, y: e.y };
      f.mep.push(mkLine('plumb', 'pipe_drain', { x: e.x, y: e.y }, mid, { size }), mkLine('plumb', 'pipe_drain', mid, { x: s.x, y: s.y }, { size }));
    }
  }

  // ----- panel -----
  function takeoff() {
    const root = el('div', '');
    const cnt = {}; let beamLen = 0, pipe = {}, beamVol = 0;
    for (const f of App.plan.floors) for (const e of f.mep || []) {
      if (e.cat !== App.layer) continue;
      if (isLine(e)) { const L = V.len(V.sub(e.b, e.a)); if (e.kind === 'beam') { beamLen += L; beamVol += L * e.w * e.d; } else pipe[e.kind] = (pipe[e.kind] || 0) + L; }
      else cnt[e.kind] = (cnt[e.kind] || 0) + 1;
    }
    root.append(el('h4', 'Takeoff (all floors)'));
    const sockets = { 1: 0, 2: 0, 3: 0, 4: 0 }; let boxes = 0;
    if (App.layer === 'elec') for (const f of App.plan.floors) for (const e of f.mep || []) if (e.cat === 'elec' && (e.kind === 'outlet' || e.kind === 'outlet_wet')) { sockets[gangOf(e)]++; boxes += gangOf(e); }
    Object.entries(cnt).forEach(([k, n]) => root.append(stat(defs().kinds[k].label, n)));
    if (boxes) { root.append(stat('Outlet boxes: single / duplex / triple', `${sockets[1]} / ${sockets[2]} / ${sockets[3] + sockets[4]}`), stat('Total sockets', boxes)); }
    if (beamLen) root.append(stat('Beam length', beamLen.toFixed(1) + ' m'), stat('Beam concrete', beamVol.toFixed(2) + ' m³'));
    Object.entries(pipe).forEach(([k, L]) => root.append(stat(defs().kinds[k].label, L.toFixed(1) + ' m')));
    if (!Object.keys(cnt).length && !beamLen && !Object.keys(pipe).length) root.append(el('small', 'Nothing placed yet.'));
    return root;
  }
  function panel(root) {
    const D = defs(), s = selectedEl();
    const apply = fn => v => { fn(v); commit(); refresh(); };
    root.append(el('h4', D.label + ' layer · ' + floorName(App.floor)));
    if (s) {
      const d = def(s);
      root.append(el('h4', d.label));
      if (s.kind === 'beam') {
        root.append(field('Width (mm)', s.w * 1000, apply(v => s.w = v / 1000), { min: 100, step: 25 }),
          field('Depth (mm)', s.d * 1000, apply(v => s.d = v / 1000), { min: 100, step: 25 }),
          stat('Length', V.len(V.sub(s.b, s.a)).toFixed(2) + ' m'));
      } else if (s.kind === 'post' || s.kind === 'footing') {
        root.append(field('Width (mm)', s.w * 1000, apply(v => s.w = v / 1000), { min: 100, step: 25 }), field('Depth (mm)', s.d * 1000, apply(v => s.d = v / 1000), { min: 100, step: 25 }));
      } else if (s.kind === 'wtank' || s.kind === 'septic') {
        root.append(field('Width (m)', s.w, apply(v => s.w = v), { min: 0.3 }), field('Depth (m)', s.d, apply(v => s.d = v), { min: 0.3 }), field('Rotation (°)', s.rot || 0, apply(v => s.rot = v), { step: 15 }));
      } else if (isLine(s)) {
        if (s.cat === 'plumb') root.append(field('Size', s.size || '', apply(v => s.size = v), { type: 'text' }));
        root.append(stat('Length', V.len(V.sub(s.b, s.a)).toFixed(2) + ' m'));
      } else if (d.h !== undefined) root.append(field('Height above floor (m)', s.h ?? d.h, apply(v => s.h = v), { min: 0, step: 0.1 }));
      if (s.kind === 'outlet' || s.kind === 'outlet_wet') root.append(field('Sockets in this box', gangOf(s), apply(v => s.gang = +v), { options: GANGS }), field('Rotation (°)', s.spin || 0, apply(v => s.spin = ((v % 360) + 360) % 360), { step: 15 }), buttons([['Rotate 90°', apply(() => { s.spin = ((s.spin || 0) + 90) % 360; })]]));
      if (s.cat === 'elec') root.append(field('Circuit', s.circuit || '', apply(v => s.circuit = v), { type: 'text' }));
      root.append(field('Note', s.label || '', apply(v => s.label = v), { type: 'text' }),
        buttons([['Duplicate', apply(() => { const c = JSON.parse(JSON.stringify(s)); c.id = uid(); if (c.a) { c.a.x += .3; c.b.x += .3; } else c.x += .3; all().push(c); App.sel = { type: 'mep', id: c.id }; })], ['Delete', deleteSelected, 'danger']]));
    } else {
      if (App.layer === 'elec' && (App.kind === 'outlet' || App.kind === 'outlet_wet')) root.append(field('New outlet has', App.gang || 2, v => { App.gang = +v; draw(); }, { options: GANGS }));
      root.append(el('small', { struct: 'Posts, beams and footings. Dashed red squares on the upper floors are the posts of the floor below; a red ring means a post with nothing under it.', elec: 'Wall devices snap to the nearest wall. Orange outlines are appliances that need power.', plumb: 'Blue outlines are the fixtures to connect. Draw pipes with the pipe tools; stacks and drains are brown.' }[App.layer]));
    }
    const sug = { struct: ['Suggest posts & beams (all floors)', async () => { if (!(await dialog('Suggest structure', [el('p', 'This replaces the posts and beams on all floors with a starting layout. Undo brings your own back.')], 'Suggest'))) return; suggestStruct(); commit(); refresh(); }],
      elec: ['Suggest outlets, switches & lights', async () => { if (!(await dialog('Suggest electrical layout', [el('p', 'This replaces the electrical points on this floor. Undo brings your own back.')], 'Suggest'))) return; suggestElec(); commit(); refresh(); }],
      plumb: ['Suggest stacks & drains', async () => { if (!(await dialog('Suggest plumbing', [el('p', 'This replaces the plumbing points and drain pipes on this floor. Undo brings your own back.')], 'Suggest'))) return; suggestPlumb(); commit(); refresh(); }] }[App.layer];
    root.append(buttons([sug, ['Clear this layer on this floor', async () => { if (!(await dialog('Clear layer', [el('p', `Remove every ${D.label.toLowerCase()} item on this floor?`)], 'Clear', true))) return; F().mep = all().filter(e => e.cat !== App.layer); App.sel = null; commit(); refresh(); }, 'danger']]));
    root.append(takeoff());
    root.append(el('small', 'Preliminary planning only. A licensed engineer must design and seal the actual structure, wiring and piping.'));
  }

  return { down, drag, draw, draft, panel, snapPts, selectedEl, hit };
})();

// ---------- tool buttons: icon + label + shortcut ----------
const LAYER_ICONS = { post: '■', footing: '▣', beam: '━', outlet: '🔌', outlet_wet: '💧', switch: '🎚', light: '💡', fan: '🌀', ac: '❄', panel: '🔲', meter: '⏲', circuit: '〰',
  stack: '⬇', drain_pt: '🟤', supply_pt: '🔵', floor_drain: '⊠', cleanout: '⊙', hosebib: '🚰', heater: '♨', wmeter: '⏱', wtank: '🛢', septic: '🕳', pipe_supply: '─', pipe_drain: '━', pipe_vent: '┄' };
function toolBtn(data, key, icon, label) {
  const b = document.createElement('button'); b.dataset.tool = data.tool; if (data.kind) b.dataset.kind = data.kind;
  b.dataset.key = key; b.dataset.icon = icon; b.textContent = label;
  b.onclick = () => { if (App.view === '3d') setView('2d'); setTool(b.dataset.tool, b.dataset.kind || null); };
  return b;
}
function decorateTools() {
  document.querySelectorAll('#tools button[data-key]').forEach(b => {
    if (b.querySelector('.lb')) return;
    const label = b.textContent;
    b.textContent = ''; b.title = `${label} (${b.dataset.key.toUpperCase()})`;
    const ic = el('span', b.dataset.icon || '', 'ic'), lb = el('span', label, 'lb'), kb = el('kbd', b.dataset.key.toUpperCase());
    b.append(ic, lb, kb);
  });
}
decorateTools();

// ---------- layer switching ----------
function setLayer(layer) {
  App.layer = layer; App.sel = null; App.draft = []; App.guide = null;
  App.show3d = { plan: layer === 'plan', roof: layer === 'plan', struct: false, elec: false, plumb: false }; App.show3d[layer] = true;
  if (window.View3D) View3D.syncChecks();
  document.querySelectorAll('#layerSeg button').forEach(b => b.classList.toggle('on', b.dataset.layer === layer));
  $('#planTools').hidden = layer !== 'plan';
  const box = $('#layerTools'); box.replaceChildren();
  if (layer !== 'plan') {
    const D = LAYER_DEFS[layer], keys = '1234567890-=[', icons = LAYER_ICONS;
    box.append(el('h4', D.label), toolBtn({ tool: 'select' }, 'V', '↖', 'Select / move'));
    Object.entries(D.kinds).forEach(([k, d], n) => box.append(toolBtn({ tool: d.mode === 'line' ? 'mline' : 'mput', kind: k }, keys[n], icons[k] || '•', d.label)));
  }
  decorateTools();
  setTool('select');
}
document.querySelectorAll('#layerSeg button').forEach(b => b.onclick = () => setLayer(b.dataset.layer));
