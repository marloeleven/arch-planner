// SVG export: one file per floor and per layer. The editor's own drawing code runs against a recorder
// that implements the small part of the canvas 2D API it uses and writes SVG instead of pixels.
'use strict';

class SvgCtx {
  constructor() {
    this.out = []; this.d = []; this.cur = null; this.stack = [];
    Object.assign(this, { fillStyle: '#000', strokeStyle: '#000', lineWidth: 1, font: '12px sans-serif', textAlign: 'start', textBaseline: 'alphabetic', globalAlpha: 1, dash: [], m: [1, 0, 0, 1, 0, 0] });
  }
  // --- state ---
  save() { this.stack.push({ fillStyle: this.fillStyle, strokeStyle: this.strokeStyle, lineWidth: this.lineWidth, font: this.font, textAlign: this.textAlign, textBaseline: this.textBaseline, globalAlpha: this.globalAlpha, dash: this.dash, m: this.m.slice() }); }
  restore() { const s = this.stack.pop(); if (s) Object.assign(this, s); }
  setTransform(a, b, c, d, e, f) { this.m = [a, b, c, d, e, f]; }
  translate(x, y) { this.m = this._mul(this.m, [1, 0, 0, 1, x, y]); }
  rotate(r) { const c = Math.cos(r), s = Math.sin(r); this.m = this._mul(this.m, [c, s, -s, c, 0, 0]); }
  setLineDash(a) { this.dash = a || []; }
  _mul([a, b, c, d, e, f], [a2, b2, c2, d2, e2, f2]) { return [a * a2 + c * b2, b * a2 + d * b2, a * c2 + c * d2, b * c2 + d * d2, a * e2 + c * f2 + e, b * e2 + d * f2 + f]; }
  _pt(x, y) { const [a, b, c, d, e, f] = this.m; return [a * x + c * y + e, b * x + d * y + f]; }
  _n(v) { return +v.toFixed(2); }
  // --- paths ---
  beginPath() { this.d = []; this.cur = null; }
  moveTo(x, y) { const [X, Y] = this._pt(x, y); this.d.push(`M${this._n(X)} ${this._n(Y)}`); this.cur = [X, Y]; }
  lineTo(x, y) { const [X, Y] = this._pt(x, y); this.d.push(`${this.cur ? 'L' : 'M'}${this._n(X)} ${this._n(Y)}`); this.cur = [X, Y]; }
  closePath() { this.d.push('Z'); }
  arc(x, y, r, a0, a1, ccw = false) {
    const pt = a => this._pt(x + r * Math.cos(a), y + r * Math.sin(a)), n = this._n;
    let span = ccw ? a0 - a1 : a1 - a0;
    const sweep = ccw ? 0 : 1;
    const [sx, sy] = pt(a0);
    this.d.push(`${this.cur ? 'L' : 'M'}${n(sx)} ${n(sy)}`);
    if (Math.abs(span) >= Math.PI * 2 - 1e-6) {
      const [mx, my] = pt(a0 + Math.PI), [ex, ey] = [sx, sy];
      this.d.push(`A${n(r)} ${n(r)} 0 1 ${sweep} ${n(mx)} ${n(my)}`, `A${n(r)} ${n(r)} 0 1 ${sweep} ${n(ex)} ${n(ey)}`); this.cur = [ex, ey]; return;
    }
    span = ((span % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2);
    const [ex, ey] = pt(a1);
    this.d.push(`A${n(r)} ${n(r)} 0 ${span > Math.PI ? 1 : 0} ${sweep} ${n(ex)} ${n(ey)}`); this.cur = [ex, ey];
  }
  // --- painting ---
  _col(c) {
    c = String(c).trim(); let m;
    if ((m = /^#([0-9a-f]{8})$/i.exec(c))) return [`#${m[1].slice(0, 6)}`, parseInt(m[1].slice(6), 16) / 255];
    if ((m = /^rgba?\(([^)]+)\)$/i.exec(c))) { const p = m[1].split(',').map(s => parseFloat(s)); const hx = v => Math.round(v).toString(16).padStart(2, '0'); return [`#${hx(p[0])}${hx(p[1])}${hx(p[2])}`, p.length > 3 ? p[3] : 1]; }
    return [c, 1];
  }
  _paint(kind) {
    if (!this.d.length) return;
    const [c, o] = this._col(kind === 'fill' ? this.fillStyle : this.strokeStyle), op = this._n(o * this.globalAlpha * 100) / 100;
    const attrs = kind === 'fill'
      ? `fill="${c}" fill-opacity="${op}" stroke="none"`
      : `fill="none" stroke="${c}" stroke-opacity="${op}" stroke-width="${this._n(this.lineWidth)}"${this.dash.length ? ` stroke-dasharray="${this.dash.join(' ')}"` : ''}`;
    this.out.push(`<path d="${this.d.join('')}" ${attrs}/>`);
  }
  fill() { this._paint('fill'); }
  stroke() { this._paint('stroke'); }
  _rect(x, y, w, h) { this.beginPath(); this.moveTo(x, y); this.lineTo(x + w, y); this.lineTo(x + w, y + h); this.lineTo(x, y + h); this.closePath(); }
  fillRect(x, y, w, h) { this._rect(x, y, w, h); this.fill(); }
  strokeRect(x, y, w, h) { this._rect(x, y, w, h); this.stroke(); }
  // --- text ---
  _text(str, kind, x = 0, y = 0) {
    const m = this._mul(this.m, [1, 0, 0, 1, x, y]);
    const fm = /(?:(\d{3}|bold)\s+)?([\d.]+)px\s+(.*)$/.exec(this.font) || [];
    const weight = fm[1] || 400, size = fm[2] || 12, fam = (fm[3] || 'sans-serif').replace(/"/g, "'");
    const anchor = { center: 'middle', right: 'end', end: 'end' }[this.textAlign] || 'start';
    const base = { middle: 'central', top: 'text-before-edge', hanging: 'text-before-edge', bottom: 'text-after-edge' }[this.textBaseline];
    const [c, o] = this._col(kind === 'fill' ? this.fillStyle : this.strokeStyle), op = this._n(o * this.globalAlpha * 100) / 100;
    const paint = kind === 'fill' ? `fill="${c}" fill-opacity="${op}"` : `fill="none" stroke="${c}" stroke-opacity="${op}" stroke-width="${this._n(this.lineWidth)}" stroke-linejoin="round"`;
    const esc = String(str).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
    this.out.push(`<text transform="matrix(${m.map(v => +v.toFixed(4)).join(' ')})" x="0" y="0" font-family="${fam}" font-size="${size}" font-weight="${weight}" text-anchor="${anchor}"${base ? ` dominant-baseline="${base}"` : ''} ${paint}>${esc}</text>`);
  }
  fillText(s, x, y) { this._text(s, 'fill', x, y); }
  strokeText(s, x, y) { this._text(s, 'stroke', x, y); }
}

const LAYER_NAMES = { plan: 'Plan', struct: 'Structure', elec: 'Electrical', plumb: 'Plumbing' };

function svgFor(floor, layer, opts) {
  const keep = { roofView: App.roofView, floor: App.floor, layer: App.layer, cam: App.cam, sel: App.sel, guide: App.guide, cursor: App.cursor, drag: App.drag, draft: App.draft, dims: App.opts.dims, ctx };
  const S = 100, M = 70, TOP = 40;         // px per metre, margin, extra room for the title
  try {
    const pts = [...App.plan.lot, ...App.plan.floors.flatMap(f => [...f.walls.flatMap(w => [w.a, w.b]), ...f.rooms.flatMap(r => r.pts), ...(f.mep || []).flatMap(e => e.a ? [e.a, e.b] : [{ x: e.x, y: e.y }])])];
    const xs = pts.map(p => p.x), ys = pts.map(p => p.y), x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys);
    const W = Math.round((x1 - x0) * S + 2 * M), H = Math.round((y1 - y0) * S + 2 * M + TOP);
    const roof = floor === 'roof' || floor === 'roofframe'; App.roofView = false;
    if (!roof) App.floor = floor; App.layer = roof ? 'plan' : layer; App.sel = null; App.guide = null; App.cursor = null; App.drag = null; App.draft = [];
    App.cam = { s: S, ox: M - x0 * S, oy: M + TOP + y1 * S };
    App.opts.dims = layer === 'plan' ? opts.dims : false;
    const g = ctx = new SvgCtx();
    g.fillStyle = '#ffffff'; g.fillRect(0, 0, W, H);
    if (roof) drawRoofScene(W, H, { print: true, mode: floor === 'roofframe' ? 'framing' : 'cover' }); else drawScene(W, H, { print: true, planAlpha: layer === 'plan' ? 1 : opts.underlay ? 0.28 : 0 });
    // title, scale bar and north arrow
    g.fillStyle = '#222'; g.font = '600 20px Segoe UI, sans-serif'; g.textAlign = 'left'; g.textBaseline = 'alphabetic';
    g.fillText(`${App.plan.name || 'House plan'} — ${floor === 'roof' ? 'Roof plan' : floor === 'roofframe' ? 'Roof framing' : floorName(floor) + ' — ' + LAYER_NAMES[layer]}`, M, 34);
    g.strokeStyle = '#222'; g.lineWidth = 2; g.beginPath(); g.moveTo(M, H - 28); g.lineTo(M + S, H - 28); g.moveTo(M, H - 33); g.lineTo(M, H - 23); g.moveTo(M + S, H - 33); g.lineTo(M + S, H - 23); g.stroke();
    g.font = '12px Segoe UI, sans-serif'; g.fillStyle = '#222'; g.fillText('1 m', M + S + 8, H - 24);
    g.strokeStyle = g.fillStyle = '#c0392b'; g.lineWidth = 2; g.beginPath(); g.moveTo(W - 30, 62); g.lineTo(W - 30, 36); g.stroke();
    g.beginPath(); g.moveTo(W - 30, 32); g.lineTo(W - 36, 46); g.lineTo(W - 24, 46); g.closePath(); g.fill();
    g.font = '600 13px Segoe UI, sans-serif'; g.textAlign = 'center'; g.fillText('N', W - 30, 24);
    return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">\n${g.out.join('\n')}\n</svg>\n`;
  } finally {
    ctx = keep.ctx; App.roofView = keep.roofView; App.floor = keep.floor; App.layer = keep.layer; App.cam = keep.cam; App.sel = keep.sel; App.guide = keep.guide; App.cursor = keep.cursor; App.drag = keep.drag; App.draft = keep.draft; App.opts.dims = keep.dims;
    draw();
  }
}

function svgToPng(svg, scale = 2) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => {
      const c = document.createElement('canvas'); c.width = img.width * scale; c.height = img.height * scale;
      const g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); g.scale(scale, scale); g.drawImage(img, 0, 0);
      c.toBlob(b => b ? resolve(b) : reject(new Error('png failed')), 'image/png');
    };
    img.onerror = () => reject(new Error('could not render the SVG'));
    img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
  });
}

// Minimal ZIP writer (stored, no compression: SVG/PNG gain little and this needs no library).
const CRC_TABLE = (() => { const t = new Uint32Array(256); for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0; } return t; })();
const crc32 = d => { let c = 0xFFFFFFFF; for (let i = 0; i < d.length; i++) c = CRC_TABLE[(c ^ d[i]) & 255] ^ (c >>> 8); return (c ^ 0xFFFFFFFF) >>> 0; };
function zipStore(files) {
  const enc = new TextEncoder(), now = new Date();
  const time = (now.getHours() << 11) | (now.getMinutes() << 5) | (now.getSeconds() >> 1), date = ((now.getFullYear() - 1980) << 9) | ((now.getMonth() + 1) << 5) | now.getDate();
  const parts = [], central = []; let offset = 0;
  for (const f of files) {
    const name = enc.encode(f.name), crc = crc32(f.data), size = f.data.length;
    const lh = new DataView(new ArrayBuffer(30));
    [[0, 0x04034b50, 4], [4, 20, 2], [6, 0x0800, 2], [8, 0, 2], [10, time, 2], [12, date, 2], [14, crc, 4], [18, size, 4], [22, size, 4], [26, name.length, 2], [28, 0, 2]].forEach(([o, v, n]) => n === 4 ? lh.setUint32(o, v, true) : lh.setUint16(o, v, true));
    parts.push(new Uint8Array(lh.buffer), name, f.data);
    const ch = new DataView(new ArrayBuffer(46));
    [[0, 0x02014b50, 4], [4, 20, 2], [6, 20, 2], [8, 0x0800, 2], [10, 0, 2], [12, time, 2], [14, date, 2], [16, crc, 4], [20, size, 4], [24, size, 4], [28, name.length, 2], [30, 0, 2], [32, 0, 2], [34, 0, 2], [36, 0, 2], [38, 0, 4], [42, offset, 4]].forEach(([o, v, n]) => n === 4 ? ch.setUint32(o, v, true) : ch.setUint16(o, v, true));
    central.push(new Uint8Array(ch.buffer), name);
    offset += 30 + name.length + size;
  }
  const cdSize = central.reduce((a, p) => a + p.length, 0), end = new DataView(new ArrayBuffer(22));
  [[0, 0x06054b50, 4], [4, 0, 2], [6, 0, 2], [8, files.length, 2], [10, files.length, 2], [12, cdSize, 4], [16, offset, 4], [20, 0, 2]].forEach(([o, v, n]) => n === 4 ? end.setUint32(o, v, true) : end.setUint16(o, v, true));
  return new Blob([...parts, ...central, new Uint8Array(end.buffer)]);
}

async function exportDialog() {
  const box = (label, checked) => { const l = document.createElement('label'); l.className = 'chk'; const c = document.createElement('input'); c.type = 'checkbox'; c.checked = checked; l.append(c, label); return { l, c }; };
  const grp = (boxes, cols = 1) => { const d = document.createElement('div'); d.className = 'grp'; d.style.gridTemplateColumns = `repeat(${cols}, 1fr)`; d.append(...boxes.map(b => b.l)); return d; };
  const floorIds = [...App.plan.floors.map((f, i) => i), ...(roofOf(App.plan).type !== 'none' ? ['roof'] : []), ...(['gable', 'hip', 'shed'].includes(roofOf(App.plan).type) ? ['roofframe'] : [])];
  const floors = floorIds.map(i => box(i === 'roof' ? 'Roof plan' : i === 'roofframe' ? 'Roof framing' : floorName(i), true)), layers = Object.keys(LAYER_NAMES).map(k => box(LAYER_NAMES[k], k === App.layer || k === 'plan'));
  const fSvg = box('SVG (vector, editable)', true), fPng = box('PNG (picture)', false), fJson = box('Project file (.json) - backup you can re-import', false), fShot = box('Screenshot of the current view (PNG)', false);
  const under = box('Faint plan underneath the other layers', true), dims = box('Dimensions on the plan layer', true);
  const nodes = [el('h4', 'Floors'), grp(floors, 2), el('h4', 'Layers'), grp(layers, 2), el('h4', 'Format'), grp([fSvg, fPng, fJson, fShot]), el('h4', 'Options'), grp([under, dims]),
    el('small', 'One file is saved for each floor, layer and format you tick. Several files are bundled into one .zip.', 'note')];
  if (!(await dialog('Export', nodes, 'Export'))) return;
  const fl = floorIds.filter((id, i) => floors[i].c.checked), ly = Object.keys(LAYER_NAMES).filter((k, i) => layers[i].c.checked);
  const drawings = fSvg.c.checked || fPng.c.checked;
  const needLayer = fl.some(f => typeof f === 'number');
  if (drawings && (!fl.length || (needLayer && !ly.length))) return alert('Tick at least one floor and one layer.');
  if (!drawings && !fJson.c.checked && !fShot.c.checked) return alert('Tick at least one format.');
  const slug = (App.plan.name || 'plan').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'plan';
  const files = [], enc = new TextEncoder();
  if (drawings) for (const f of fl) for (const l of (typeof f === 'string' ? ['plan'] : ly)) {
    const svg = svgFor(f, l, { underlay: under.c.checked, dims: dims.c.checked }), base = f === 'roof' ? `${slug}-roof` : f === 'roofframe' ? `${slug}-roof-framing` : `${slug}-${floorCode(f)}-${l}`;
    if (fSvg.c.checked) files.push({ name: base + '.svg', data: enc.encode(svg), type: 'image/svg+xml' });
    if (fPng.c.checked) { try { files.push({ name: base + '.png', data: new Uint8Array(await (await svgToPng(svg)).arrayBuffer()), type: 'image/png' }); } catch (e) { alert('PNG export failed for ' + base + ': ' + e.message); } }
  }
  if (fJson.c.checked) files.push({ name: `${slug}.json`, data: enc.encode(JSON.stringify(App.plan, null, 1)), type: 'application/json' });
  if (fShot.c.checked) {
    const url = App.view === '3d' ? View3D.snapshot() : canvas.toDataURL('image/png');
    if (url) files.push({ name: `${slug}-${App.view}-${floorCode(App.floor)}-screen.png`, data: Uint8Array.from(atob(url.split(',')[1]), c => c.charCodeAt(0)), type: 'image/png' });
  }
  if (!files.length) return;
  if (files.length === 1) download(files[0].name, URL.createObjectURL(new Blob([files[0].data], { type: files[0].type })));
  else download(`${slug}-export.zip`, URL.createObjectURL(new Blob([zipStore(files)], { type: 'application/zip' })));
}
$('#export').onclick = exportDialog;
