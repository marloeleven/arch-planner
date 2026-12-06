// Roof design: geometry shared by the 2D roof plan, the panel and the 3D view. Stored in plan.roof.
'use strict';

const ROOF_TYPES = { none: 'No roof (open)', flat: 'Flat slab with parapet', shed: 'Shed (one slope)', gable: 'Gable (two slopes)', hip: 'Hip (four slopes)' };
const HIGH_SIDES = { n: 'North', s: 'South', e: 'East', w: 'West' };

const roofOf = plan => Object.assign({ type: 'none', pitch: 25, overhang: 0.4, ridge: 'x', high: 'n', parapet: 0.6, thick: 0.12, color: '#b5533c' }, plan.roof || {});
const topFloorIndex = () => App.plan.floors.length - 1;

// the walls of the top floor (railings excluded) give the roofed area; the lot is the fallback
function roofInner(plan) {
  const top = plan.floors[plan.floors.length - 1];
  const pts = top.walls.filter(w => w.type !== 'railing').flatMap(w => [w.a, w.b]);
  const src = pts.length ? pts : plan.lot;
  if (!src.length) return null;
  const xs = src.map(p => p.x), ys = src.map(p => p.y);
  return { x0: Math.min(...xs), x1: Math.max(...xs), y0: Math.min(...ys), y1: Math.max(...ys) };
}

// -> { inner, outer, faces:[{pts:[{x,y,z}], wall}], ridges:[[a,b]], hips:[[a,b]], rise, area } with z measured from the top of the top-floor walls
function roofGeom(plan) {
  const r = roofOf(plan), I = roofInner(plan);
  if (!I || r.type === 'none') return null;
  const o = r.overhang, s = Math.tan(r.pitch * Math.PI / 180);
  const O = { x0: I.x0 - o, x1: I.x1 + o, y0: I.y0 - o, y1: I.y1 + o };
  const g = { type: r.type, inner: I, outer: O, faces: [], ridges: [], hips: [], rise: 0, area: 0, slope: s };
  if (r.type === 'flat') { g.area = (O.x1 - O.x0) * (O.y1 - O.y0); g.rise = r.parapet; return g; }
  // work in (u along the ridge, v across it); P maps back to plan x, y
  const alongX = r.type === 'shed' ? (r.high === 'n' || r.high === 's') : r.ridge === 'x';
  const P = (u, v, z) => alongX ? { x: u, y: v, z } : { x: v, y: u, z };
  const [u0, u1, v0, v1] = alongX ? [I.x0, I.x1, I.y0, I.y1] : [I.y0, I.y1, I.x0, I.x1];
  const [Ou0, Ou1, Ov0, Ov1] = alongX ? [O.x0, O.x1, O.y0, O.y1] : [O.y0, O.y1, O.x0, O.x1];
  const span = v1 - v0, vm = (v0 + v1) / 2, ze = -s * o, f = (pts, wall = false) => g.faces.push({ pts, wall });
  g.m = { P, u0, u1, v0, v1, Ou0, Ou1, Ov0, Ov1, vm, ze, span, o, s };
  if (r.type === 'shed') {
    const highAtV1 = r.high === 'n' || r.high === 'e', vl = highAtV1 ? v0 : v1, vh = highAtV1 ? v1 : v0, dir = highAtV1 ? 1 : -1;
    const zh = s * span, zOuterHigh = s * (span + o);
    f([P(Ou0, vl - dir * o, ze), P(Ou1, vl - dir * o, ze), P(Ou1, vh + dir * o, zOuterHigh), P(Ou0, vh + dir * o, zOuterHigh)]);
    for (const u of [u0, u1]) f([P(u, vl, 0), P(u, vh, 0), P(u, vh, zh)], true);
    g.ridges.push([P(Ou0, vh + dir * o, 0), P(Ou1, vh + dir * o, 0)]);
    g.rise = zh; Object.assign(g.m, { vl, vh, dir, zh, zOuterHigh });
  } else if (r.type === 'gable') {
    const zr = s * span / 2;
    f([P(Ou0, Ov0, ze), P(Ou1, Ov0, ze), P(Ou1, vm, zr), P(Ou0, vm, zr)]);
    f([P(Ou0, Ov1, ze), P(Ou1, Ov1, ze), P(Ou1, vm, zr), P(Ou0, vm, zr)]);
    for (const u of [u0, u1]) f([P(u, v0, 0), P(u, v1, 0), P(u, vm, zr)], true);
    g.ridges.push([P(Ou0, vm, zr), P(Ou1, vm, zr)]);
    g.rise = zr; g.m.zr = zr;
  } else {                                   // hip
    const zr = s * span / 2, mid = (u0 + u1) / 2;
    let a = u0 + span / 2, b = u1 - span / 2; if (a > b) a = b = mid;
    f([P(Ou0, Ov0, ze), P(Ou1, Ov0, ze), P(b, vm, zr), P(a, vm, zr)]);
    f([P(Ou0, Ov1, ze), P(Ou1, Ov1, ze), P(b, vm, zr), P(a, vm, zr)]);
    f([P(Ou0, Ov0, ze), P(Ou0, Ov1, ze), P(a, vm, zr)]);
    f([P(Ou1, Ov0, ze), P(Ou1, Ov1, ze), P(b, vm, zr)]);
    g.ridges.push([P(a, vm, zr), P(b, vm, zr)]);
    g.hips.push([P(a, vm, zr), P(Ou0, Ov0, ze)], [P(a, vm, zr), P(Ou0, Ov1, ze)], [P(b, vm, zr), P(Ou1, Ov0, ze)], [P(b, vm, zr), P(Ou1, Ov1, ze)]);
    g.rise = zr; Object.assign(g.m, { zr, a, b });
  }
  // sloped surface area (gable-end triangles are wall, not roof)
  for (const fc of g.faces) {
    if (fc.wall) continue;
    let ax = 0, ay = 0, az = 0; const p0 = fc.pts[0];
    for (let i = 1; i < fc.pts.length - 1; i++) {
      const p = fc.pts[i], q = fc.pts[i + 1], u = [p.x - p0.x, p.y - p0.y, p.z - p0.z], v = [q.x - p0.x, q.y - p0.y, q.z - p0.z];
      ax += u[1] * v[2] - u[2] * v[1]; ay += u[2] * v[0] - u[0] * v[2]; az += u[0] * v[1] - u[1] * v[0];
    }
    g.area += Math.hypot(ax, ay, az) / 2;
  }
  return g;
}

// ---------- framing: trusses (or rafters), tie beams, purlins, ridge and hip rafters ----------
const frameOf = r => Object.assign({ show: true, truss: 1.2, purlin: 0.75, raft: [50, 100], pur: [50, 75] }, r.frame || {});
function roofFrame(plan) {
  const g = roofGeom(plan); if (!g || g.type === 'flat') return null;
  const r = roofOf(plan), fr = frameOf(r), m = g.m, P = m.P, mem = [];
  const rs = [fr.raft[0] / 1000, fr.raft[1] / 1000], ps = [fr.pur[0] / 1000, fr.pur[1] / 1000], rd = [rs[0], rs[1] * 1.5];
  const add = (kind, a, b, size) => mem.push({ kind, a, b, size });
  const spaced = (lo, hi, sp) => { const n = Math.max(1, Math.ceil((hi - lo) / sp - 1e-6)); return Array.from({ length: n + 1 }, (_, i) => lo + (hi - lo) * i / n); };
  if (g.type === 'gable') {
    for (const u of spaced(m.u0, m.u1, fr.truss)) {
      add('rafter', P(u, m.Ov0, m.ze), P(u, m.vm, m.zr), rs); add('rafter', P(u, m.Ov1, m.ze), P(u, m.vm, m.zr), rs);
      add('tie', P(u, m.v0, 0), P(u, m.v1, 0), rs); add('post', P(u, m.vm, 0), P(u, m.vm, m.zr), rs);
    }
    add('ridge', P(m.Ou0, m.vm, m.zr), P(m.Ou1, m.vm, m.zr), rd);
  } else if (g.type === 'hip') {
    const us = m.b - m.a > 0.01 ? spaced(m.a, m.b, fr.truss) : [m.a];
    for (const u of us) {
      add('rafter', P(u, m.Ov0, m.ze), P(u, m.vm, m.zr), rs); add('rafter', P(u, m.Ov1, m.ze), P(u, m.vm, m.zr), rs);
      add('tie', P(u, m.v0, 0), P(u, m.v1, 0), rs); add('post', P(u, m.vm, 0), P(u, m.vm, m.zr), rs);
    }
    g.hips.forEach(([a, b]) => add('hip', a, b, rd));
    add('ridge', g.ridges[0][0], g.ridges[0][1], rd);
  } else {                                           // shed: rafters across the slope, resting on the walls
    for (const u of spaced(m.u0, m.u1, fr.truss)) add('rafter', P(u, m.vl - m.dir * m.o, m.ze), P(u, m.vh + m.dir * m.o, m.zOuterHigh), rs);
  }
  // purlins: horizontal contours across each roof plane, one every `purlin` metres measured along the slope
  const dz = fr.purlin * Math.sin(r.pitch * Math.PI / 180);
  for (const fc of g.faces) {
    if (fc.wall) continue;
    const zs = fc.pts.map(p => p.z), top = Math.max(...zs);
    for (let z = m.ze + dz; z < top - 0.05; z += dz) {
      const hits = [];
      fc.pts.forEach((p, i) => { const q = fc.pts[(i + 1) % fc.pts.length]; if ((p.z - z) * (q.z - z) < 0) { const t = (z - p.z) / (q.z - p.z); hits.push({ x: p.x + (q.x - p.x) * t, y: p.y + (q.y - p.y) * t, z }); } });
      if (hits.length >= 2) add('purlin', hits[0], hits[1], ps);
    }
  }
  const len = x => Math.hypot(x.b.x - x.a.x, x.b.y - x.a.y, x.b.z - x.a.z), sum = {};
  mem.forEach(x => { const k = sum[x.kind] || (sum[x.kind] = { n: 0, len: 0, size: x.size }); k.n++; k.len += len(x); });
  return { members: mem, sum, fr };
}

// downhill direction in plan for a sloped face
function faceDownhill(fc) {
  const [p, q, r] = fc.pts, u = [q.x - p.x, q.y - p.y, q.z - p.z], v = [r.x - p.x, r.y - p.y, r.z - p.z];
  let n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
  if (n[2] < 0) n = n.map(x => -x);
  const d = { x: n[0] / n[2], y: n[1] / n[2] }, L = Math.hypot(d.x, d.y);
  return L < 1e-6 ? null : { x: d.x / L, y: d.y / L };
}

// ---------- 2D roof plan ----------
function drawRoofScene(W, H, o = {}) {
  const plan = App.plan, r = roofOf(plan), g = roofGeom(plan);
  const top = plan.floors[plan.floors.length - 1];
  if (plan.lot.length > 2) { path(plan.lot); ctx.fillStyle = 'rgba(214,196,150,.18)'; ctx.fill(); }
  top.walls.forEach(w => drawWall(w, false, true));
  if (plan.lot.length > 2) { ctx.setLineDash([10, 5]); ctx.strokeStyle = '#b4532a'; ctx.lineWidth = 1.5; path(plan.lot); ctx.stroke(); ctx.setLineDash([]); }
  if (!g) { text({ x: (roofInner(plan) || { x0: 0, x1: 0 }).x0 + 1, y: 1 }, 'No roof yet: pick a roof type in the panel', 14, '#7a828f'); return; }
  const O = g.outer, I = g.inner, rect = b => [{ x: b.x0, y: b.y0 }, { x: b.x1, y: b.y0 }, { x: b.x1, y: b.y1 }, { x: b.x0, y: b.y1 }];
  const col = r.color, mode = o.mode || 'both';          // 'cover' = roof plan only, 'framing' = faint roof + framing, 'both' = on screen
  path(rect(O)); ctx.fillStyle = col + (mode === 'framing' ? '1a' : '44'); ctx.fill();
  g.faces.filter(f => !f.wall).forEach(fc => {            // outlines of each roof plane, then the downhill arrow
    path(fc.pts); ctx.strokeStyle = col; ctx.lineWidth = 1.2; ctx.stroke();
    const c = fc.pts.reduce((a, p) => ({ x: a.x + p.x / fc.pts.length, y: a.y + p.y / fc.pts.length }), { x: 0, y: 0 }), d = faceDownhill(fc);
    if (d && mode !== 'framing') { const tip = { x: c.x + d.x * 0.45, y: c.y + d.y * 0.45 }; line({ x: c.x - d.x * 0.45, y: c.y - d.y * 0.45 }, tip, '#2f6fed', 2); arrowHead(tip, d, '#2f6fed'); }
  });
  const frame = roofFrame(plan);
  if (frame && (mode === 'framing' || (mode === 'both' && frame.fr.show))) {                       // framing in plan: rafters/trusses solid, purlins dashed
    frame.members.filter(x => x.kind === 'purlin').forEach(x => line(x.a, x.b, '#4b6a8a', 1, [5, 4]));
    frame.members.filter(x => x.kind === 'rafter').forEach(x => line(x.a, x.b, '#8a5a2b', 1.4));
  }
  g.ridges.forEach(([a, b]) => line(a, b, '#7a2a1a', 3.5));
  g.hips.forEach(([a, b]) => line(a, b, '#7a2a1a', 2.2));
  ctx.setLineDash([8, 4]); ctx.strokeStyle = '#4a515d'; ctx.lineWidth = 1.4; path(rect(I)); ctx.stroke(); path(rect(O)); ctx.stroke(); ctx.setLineDash([]);
  const c = { x: (O.x0 + O.x1) / 2, y: (O.y0 + O.y1) / 2 };
  text({ x: c.x, y: c.y + 0.35 }, `${ROOF_TYPES[r.type]} · ${r.pitch}°`, 13, '#7a2a1a', 0, true);
  if (frame && mode === 'framing') {                  // legend: member sizes and totals
    const sz = x => `${Math.round(x.size[0] * 1000)}×${Math.round(x.size[1] * 1000)}`, S = frame.sum, lines = [];
    if (S.rafter) lines.push(`Trusses / rafters ${sz(S.rafter)} · ${S.rafter.n} pcs · ${S.rafter.len.toFixed(1)} m`);
    if (S.tie) lines.push(`Tie beams ${sz(S.tie)} · ${S.tie.n} pcs · ${S.tie.len.toFixed(1)} m`);
    if (S.purlin) lines.push(`Purlins ${sz(S.purlin)} · ${S.purlin.len.toFixed(1)} m`);
    if (S.ridge) lines.push(`Ridge ${sz(S.ridge)} · ${S.ridge.len.toFixed(1)} m`);
    if (S.hip) lines.push(`Hip rafters ${sz(S.hip)} · ${S.hip.n} pcs · ${S.hip.len.toFixed(1)} m`);
    lines.forEach((t, i) => text({ x: c.x, y: O.y0 - 0.45 - i * 0.24 }, t, 11, '#5a4a3a'));  // legend sits below the roof outline
  }
  if (frame && (mode === 'framing' || (mode === 'both' && frame.fr.show))) text({ x: c.x, y: c.y - 0.4 }, `trusses @ ${frame.fr.truss.toFixed(2)} m · purlins @ ${frame.fr.purlin.toFixed(2)} m`, 11, '#4b6a8a');
  if (r.type !== 'flat') text({ x: c.x, y: c.y - 0.05 }, `ridge ${g.rise.toFixed(2)} m above the top floor`, 11, '#5a6270');
  dimLabel({ x: O.x0, y: O.y1 }, { x: O.x1, y: O.y1 }, 16 / App.cam.s); dimLabel({ x: O.x1, y: O.y0 }, { x: O.x1, y: O.y1 }, 16 / App.cam.s);
}
function drawRoofCanvas(W, H) {
  ctx.fillStyle = '#f4f5f7'; ctx.fillRect(0, 0, W, H); drawGrid(W, H);
  drawRoofScene(W, H);
  ctx.fillStyle = '#c0392b'; ctx.font = '600 13px Segoe UI'; ctx.textAlign = 'center'; ctx.strokeStyle = '#c0392b'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(W - 24, 54); ctx.lineTo(W - 24, 28); ctx.stroke(); ctx.fillText('N', W - 24, 20);
}

// ---------- panel ----------
function roofPanel(panel) {
  const r = roofOf(App.plan), g = roofGeom(App.plan), add = (...n) => panel.append(...n);
  const set = patch => { App.plan.roof = { ...roofOf(App.plan), ...patch }; commit(); refresh(); };
  add(el('h4', 'Roof'),
    field('Roof type', r.type, v => set({ type: v }), { options: ROOF_TYPES }));
  if (r.type === 'none') { add(el('small', 'Pick a roof type to design the roof. The roof covers the outline of the top floor walls.')); return; }
  if (r.type !== 'flat') add(field('Pitch (°)', r.pitch, v => set({ pitch: Math.max(3, Math.min(60, v)) }), { min: 3, step: 1 }));
  if (r.type === 'gable' || r.type === 'hip') add(field('Ridge runs', r.ridge, v => set({ ridge: v }), { options: { x: 'East - West', y: 'North - South' } }));
  if (r.type === 'shed') add(field('High side', r.high, v => set({ high: v }), { options: HIGH_SIDES }));
  add(field('Overhang (m)', r.overhang, v => set({ overhang: v }), { min: 0, step: 0.05 }));
  if (r.type === 'flat') add(field('Parapet height (m)', r.parapet, v => set({ parapet: v }), { min: 0.1, step: 0.05 }));
  add(field('Slab / sheet thickness (m)', r.thick, v => set({ thick: v }), { min: 0.02, step: 0.01 }),
    field('Colour', r.color, v => set({ color: v }), { type: 'color' }));
  if (r.type !== 'flat') {
    const fr = frameOf(r), setF = patch => set({ frame: { ...fr, ...patch } });
    add(el('h4', 'Framing'),
      field('Show framing', fr.show, v => setF({ show: v }), { type: 'checkbox' }),
      field('Truss spacing (m)', fr.truss, v => setF({ truss: v }), { min: 0.3, step: 0.05 }),
      field('Purlin spacing (m)', fr.purlin, v => setF({ purlin: v }), { min: 0.3, step: 0.05 }),
      field('Truss member width (mm)', fr.raft[0], v => setF({ raft: [v, fr.raft[1]] }), { min: 20, step: 5 }),
      field('Truss member depth (mm)', fr.raft[1], v => setF({ raft: [fr.raft[0], v] }), { min: 20, step: 5 }),
      field('Purlin width (mm)', fr.pur[0], v => setF({ pur: [v, fr.pur[1]] }), { min: 20, step: 5 }),
      field('Purlin depth (mm)', fr.pur[1], v => setF({ pur: [fr.pur[0], v] }), { min: 20, step: 5 }));
    const fm = roofFrame(App.plan);
    if (fm) {
      const names = { rafter: 'Rafters / top chords', tie: 'Tie beams / bottom chords', post: 'King posts', purlin: 'Purlins', ridge: 'Ridge beam', hip: 'Hip rafters' };
      add(el('h4', 'Framing takeoff'));
      Object.entries(fm.sum).forEach(([k, v]) => add(stat(`${names[k]} (${Math.round(v.size[0] * 1000)}×${Math.round(v.size[1] * 1000)})`, `${v.n} pcs · ${v.len.toFixed(1)} m`)));
    }
  }
  add(el('h4', 'Numbers'));
  if (g) {
    add(stat('Roofed area (plan)', ((g.outer.x1 - g.outer.x0) * (g.outer.y1 - g.outer.y0)).toFixed(1) + ' m²'));
    if (r.type !== 'flat') add(stat('Roof surface', g.area.toFixed(1) + ' m²'), stat('Ridge above top floor', g.rise.toFixed(2) + ' m'));
    else add(stat('Parapet', r.parapet.toFixed(2) + ' m'));
    add(stat('Overhang', r.overhang.toFixed(2) + ' m'));
  }
  add(el('small', r.type === 'hip' ? 'Hip roofs shed typhoon wind better than gables. ' : r.type === 'gable' ? 'Gable ends take more wind uplift in typhoons, so tie the roof down well. ' : r.type === 'flat' ? 'Flat roofs need a slope to drains (about 1:100) and waterproofing. ' : '')
    , el('small', 'Typical pre-painted GI sheet pitch is 15° to 30°. The truss, purlin and fastener design (NSCP 2015 wind loads, Sec. 207) must come from the structural engineer. This is a massing study only.'));
}
