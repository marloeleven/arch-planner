// Plan data model, geometry helpers and templates. Units: metres. x = east, y = north.
'use strict';

const FLOOR_H = 3.0;
let idSeq = 1;
const uid = () => 'e' + Date.now().toString(36) + (idSeq++);

const WALL_TYPES = {
  wall:      { label: 'CHB wall 150 mm', t: 0.15, h: 3.0 },
  partition: { label: 'Partition 100 mm', t: 0.10, h: 3.0 },
  railing:   { label: 'Railing / grille', t: 0.06, h: 1.1 },
};
const DOOR_TYPES = { swing: 'Swing door', double: 'Double swing', sliding: 'Sliding door', gate: 'Sliding gate' };
const ITEM_TYPES = {
  column:  { label: 'Column', w: 0.25, d: 0.25, h: 3.0, color: '#555b66' },
  bed:     { label: 'Bed', w: 1.4, d: 1.9, h: 0.5, color: '#b9c6e4' },
  toilet:  { label: 'Toilet', w: 0.4, d: 0.65, h: 0.45, color: '#f4f6f8' },
  sofa:    { label: 'Sofa', w: 1.8, d: 0.85, h: 0.85, color: '#8fa3b8' },
  tv:      { label: 'TV + stand', w: 1.2, d: 0.4, h: 1.0, color: '#6b5a45' },
  chair:   { label: 'Dining chair', w: 0.45, d: 0.45, h: 0.9, color: '#b88a5a' },
  wac:     { label: 'Window aircon', w: 0.6, d: 0.5, h: 0.4, base: 1.6, color: '#e6eaee' },
  washer:  { label: 'Washing machine', w: 0.6, d: 0.6, h: 0.85, color: '#e9eef2' },
  fridge:  { label: 'Refrigerator', w: 0.6, d: 0.65, h: 1.7, color: '#e3e8ec' },
  nightstand: { label: 'Nightstand', w: 0.4, d: 0.4, h: 0.45, color: '#a98f72' },
  shower:  { label: 'Shower', w: 0.9, d: 0.9, h: 0.05, color: '#cfe3ee' },
  sink:    { label: 'Lavatory', w: 0.5, d: 0.4, h: 0.85, color: '#eef2f5' },
  counter: { label: 'Kitchen counter', w: 1.8, d: 0.6, h: 0.9, color: '#c9b08a' },
  table:   { label: 'Table', w: 1.0, d: 0.7, h: 0.75, color: '#b88a5a' },
  closet:  { label: 'Closet', w: 1.2, d: 0.55, h: 2.0, color: '#a98f72' },
  person:  { label: 'Person (1.7 m)', w: 0.5, d: 0.3, h: 1.7, color: '#e0a15c' },
  car:     { label: 'Sedan car', w: 1.8, d: 4.4, h: 1.4, color: '#8d99a8' },
  landing: { label: 'Stair landing', w: 1.0, d: 1.0, h: 0.1, color: '#c9ad82' },
  stair:   { label: 'Stairs', w: 1.0, d: 3.75, h: 3.0, color: '#d8bc90' },
};

const V = {
  sub: (a, b) => ({ x: a.x - b.x, y: a.y - b.y }),
  add: (a, b) => ({ x: a.x + b.x, y: a.y + b.y }),
  mul: (a, s) => ({ x: a.x * s, y: a.y * s }),
  len: a => Math.hypot(a.x, a.y),
  dot: (a, b) => a.x * b.x + a.y * b.y,
};

function wallFrame(w) {
  const d = V.sub(w.b, w.a), L = V.len(d) || 1e-6;
  const u = { x: d.x / L, y: d.y / L };
  return { L, u, n: { x: -u.y, y: u.x } };
}
function polyArea(p) {
  let s = 0;
  for (let i = 0; i < p.length; i++) { const a = p[i], b = p[(i + 1) % p.length]; s += a.x * b.y - b.x * a.y; }
  return Math.abs(s) / 2;
}
function centroid(p) {
  return { x: p.reduce((s, q) => s + q.x, 0) / p.length, y: p.reduce((s, q) => s + q.y, 0) / p.length };
}
function inPoly(pt, p) {
  let c = false;
  for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
    if ((p[i].y > pt.y) !== (p[j].y > pt.y) &&
        pt.x < (p[j].x - p[i].x) * (pt.y - p[i].y) / (p[j].y - p[i].y) + p[i].x) c = !c;
  }
  return c;
}
function distSeg(p, a, b) {
  const d = V.sub(b, a), l2 = V.dot(d, d) || 1e-9;
  const t = Math.max(0, Math.min(1, V.dot(V.sub(p, a), d) / l2));
  return V.len(V.sub(p, V.add(a, V.mul(d, t))));
}

// Door leaves at open fraction f (0 closed, 1 open). Used by both the 2D and 3D views.
function doorLeaves(w, o, f) {
  const { u, n } = wallFrame(w);
  const c = V.add(w.a, V.mul(u, o.pos));
  const e1 = V.add(c, V.mul(u, -o.width / 2)), e2 = V.add(c, V.mul(u, o.width / 2));
  const swing = (hinge, dir, len) => {
    const ang = f * Math.PI / 2;
    const v = V.add(V.mul(dir, Math.cos(ang)), V.mul(n, o.side * Math.sin(ang)));
    return { hinge, end: V.add(hinge, V.mul(v, len)), dir, len };
  };
  if (o.type === 'swing') {
    return o.hinge === 'start' ? [swing(e1, u, o.width)] : [swing(e2, V.mul(u, -1), o.width)];
  }
  if (o.type === 'double') return [swing(e1, u, o.width / 2), swing(e2, V.mul(u, -1), o.width / 2)];
  // sliding door / gate: the leaf slides along the wall toward the "hinge" end, just off the wall face
  const dir = o.hinge === 'start' ? -1 : 1;
  const off = V.mul(n, o.side * (w.t / 2 + 0.03));
  const shift = V.mul(u, dir * o.width * 0.92 * f);
  return [{ hinge: V.add(V.add(e1, shift), off), end: V.add(V.add(e2, shift), off), slide: dir }];
}

// Resting drawing: swing doors shown open (with their arc), sliding doors and gates shown closed.
const doorFraction = (o, f) => f === null ? (o.type === 'sliding' || o.type === 'gate' ? 0 : 1) : f;

function emptyPlan() {
  return { version: 1, lot: [], floors: [0, 1].map(() => ({ walls: [], openings: [], rooms: [], items: [], mep: [] })) };
}

const LOT = [{ x: 0, y: 0 }, { x: 7.5, y: 0 }, { x: 5.0, y: 9.6 }, { x: 0, y: 9.6 }];

// Rebuild of Option A / D from the drawn plans (wall centre lines).
function templatePlan(name) {
  const plan = emptyPlan();
  if (name === 'blank') return plan;
  plan.lot = LOT.map(p => ({ ...p }));
  if (name === 'lot') return plan;
  const fin = y => 7.42 - 0.26042 * y;   // east firewall centre line
  const sw = y => 6.27 - 0.26042 * y;    // stair wall centre line

  let f = plan.floors[0];
  const wall = (ax, ay, bx, by, type = 'wall', extra = {}) => {
    const w = { id: uid(), type, t: WALL_TYPES[type].t, h: WALL_TYPES[type].h, a: { x: ax, y: ay }, b: { x: bx, y: by }, ...extra };
    f.walls.push(w); return w;
  };
  const open = (w, kind, pos, width, extra = {}) => f.openings.push({
    id: uid(), wallId: w.id, kind, pos, width,
    ...(kind === 'door' ? { type: 'swing', hinge: 'start', side: 1, height: 2.1 } : { sill: 1.0, height: 1.2 }), ...extra,
  });
  const item = (kind, x, y, extra = {}) => {
    const t = ITEM_TYPES[kind];
    f.items.push({ id: uid(), kind, x, y, w: t.w, d: t.d, h: t.h, rot: 0, ...extra });
  };
  const room = (label, pts, type = 'room') => f.rooms.push({ id: uid(), name: label, type, pts: pts.map(p => ({ x: p[0], y: p[1] })) });
  const unitBack = () => {
    const part1 = wall(0.075, 6.975, 3.125, 6.975, 'partition');
    open(part1, 'door', 2.45, 0.7, { side: 1, hinge: 'end' });
    wall(3.125, 6.975, 3.125, 9.525);
    const part2 = wall(3.125, 8.075, fin(8.075), 8.075, 'partition');
    open(part2, 'door', 0.98, 0.7, { side: 1 });
    item('bed', 2.1, 8.75, { rot: 90 });
    item('closet', 0.75, 7.35, { h: 2.0 });
    item('toilet', 3.55, 9.1, { rot: 90 });
  };

  // ---- ground floor ----
  const west = wall(0.075, 1.8, 0.075, 9.525);
  const north = wall(0.075, 9.525, 4.95, 9.525);
  wall(fin(0), 0, fin(9.525), 9.525);
  const mid = wall(0.075, 3.525, fin(3.525), 3.525);
  open(mid, 'door', 4.72, 0.8, { side: 1 });
  wall(4.95, 1.175, sw(1.175), 1.175);
  wall(sw(1.175), 1.175, sw(3.45), 3.45);
  const gate = wall(0, 0.05, 5.1, 0.05, 'railing', { h: 2.2 });
  open(gate, 'door', 2.05, 4.1, { type: 'gate', side: 1, height: 2.2 });
  open(gate, 'door', 4.55, 0.9, { side: 1, hinge: 'end', height: 2.2 });
  const side = wall(0.05, 0, 0.05, 1.8, 'railing', { h: 2.2 });
  open(side, 'door', 0.9, 1.7, { type: 'gate', side: -1, height: 2.2, hinge: 'end' });
  open(west, 'window', 2.9, 0.8);      // kitchen
  open(west, 'window', 4.4, 1.2);      // living
  open(west, 'window', 6.9, 1.1);      // bedroom
  item('car', 2.65, 2.2, { rot: 90 });
  item('column', 0.125, 0.125); item('column', 5.05, 0.125); item('column', 7.2, 0.125);
  item('stair', 5.72, 0.6, { rot: -90, w: 1.0, d: 1.25, h: 0.88 });
  item('landing', 6.72, 0.6, { w: 0.85, base: 0.78 });
  item('stair', 6.23, 2.35, { rot: 14.6, w: 1.0, d: 2.59, h: 2.12, base: 0.88 });
  item('counter', 0.45, 4.5, { rot: 90 });
  unitBack();
  room('Carport', [[0.15, 0.1], [4.9, 0.1], [4.9, 1.1], [5.9, 1.25], [5.3, 3.45], [0.15, 3.45]]);
  room('Unit A', [[0.15, 3.6], [6.4, 3.6], [4.87, 9.45], [0.15, 9.45]]);

  // ---- 2nd floor ----
  f = plan.floors[1];
  const w2 = wall(0.075, 0.075, 0.075, 9.525);
  wall(0.075, 9.525, 4.95, 9.525);
  wall(fin(1.1), 1.1, fin(9.525), 9.525);
  const front = wall(0.075, 0.075, 5.025, 0.075);
  open(front, 'window', 1.27, 1.5);
  open(front, 'window', 3.85, 1.35);
  wall(5.025, 0.075, 5.025, 1.175);
  wall(5.025, 1.175, sw(1.175), 1.175);
  const stairWall = wall(sw(1.175), 1.175, sw(4.675), 4.675);
  open(stairWall, 'door', 2.95, 0.8, { side: 1 });
  const bc = wall(0.075, 4.675, fin(4.675), 4.675);
  open(bc, 'door', sw(4.75) + 0.45, 0.8, { side: 1 });
  const br = wall(0.075, 2.85, 3.075, 2.85, 'partition');
  const br2 = wall(3.075, 0.075, 3.075, 2.85, 'partition');
  open(br2, 'door', 2.22, 0.7, { side: 1, hinge: 'end' });
  const tb = wall(1.725, 2.85, 1.725, 4.675, 'partition');
  open(tb, 'door', 0.5, 0.7, { side: 1 });
  unitBack();
  item('bed', 1.3, 1.85);
  item('closet', 2.7, 0.75, { rot: 90 });
  item('toilet', 0.5, 3.35, { rot: -90 });
  item('counter', 2.65, 4.3);
  item('counter', 1.2, 5.05);
  room('Unit B', [[0.15, 0.15], [4.95, 0.15], [4.95, 1.25], [5.9, 1.25], [5.05, 4.6], [0.15, 4.6]]);
  room('Unit C', [[0.15, 4.75], [6.1, 4.75], [4.87, 9.45], [0.15, 9.45]]);
  room('Landing', [[5.45, 3.6], [6.4, 3.6], [6.1, 4.75], [5.15, 4.6]]);

  if (name === 'd') {
    const at = y => y - 0.075;           // position along the 2F west wall, which starts at y 0.075
    open(w2, 'door', at(1.6), 1.2, { type: 'sliding', side: 1 });
    open(w2, 'window', at(3.9), 0.6);
    open(w2, 'door', at(6.2), 1.2, { type: 'sliding', side: 1 });
    open(w2, 'window', at(8.7), 1.1);
    wall(-1.17, 0.6, -1.17, 9.45, 'railing');
    wall(-1.17, 0.6, 0, 0.6, 'railing');
    wall(-1.17, 9.45, 0, 9.45, 'railing');
    wall(-1.2, 4.675, 0, 4.675, 'partition', { h: 1.8 });
    room('Terrace B', [[-1.2, 0.6], [0, 0.6], [0, 4.6], [-1.2, 4.6]], 'terrace');
    room('Terrace C', [[-1.2, 4.75], [0, 4.75], [0, 9.45], [-1.2, 9.45]], 'terrace');
  } else {
    open(w2, 'window', 1.53, 1.0);
    open(w2, 'window', 3.83, 0.6);
    open(w2, 'window', 6.13, 1.2);
    open(w2, 'window', 8.63, 1.1);
  }
  return plan;
}
