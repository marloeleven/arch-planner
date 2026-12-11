// 3D view with three.js (loaded from the CDN only when the 3D tab is first opened).
'use strict';

window.View3D = (() => {
  let THREE, renderer, scene, camera, controls, model, loading, running = false, framed = false;
  let doors = [];
  let showFloors = 'all', floorPick = null;
  const box = document.querySelector('#three');

  async function init() {
    THREE = await import('three');
    const { OrbitControls } = await import('three/addons/controls/OrbitControls.js');
    renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
    renderer.setPixelRatio(window.devicePixelRatio || 1);
    renderer.shadowMap.enabled = true;
    box.replaceChildren(renderer.domElement);
    const pick = document.createElement('select');
    pick.style.cssText = 'position:absolute;top:10px;left:10px';
    floorPick = pick;
    pick.onchange = () => { showFloors = pick.value; rebuild(); };
    box.append(pick);
    const lay = document.createElement('div');
    lay.style.cssText = 'position:absolute;top:10px;left:150px;max-width:calc(100% - 270px);flex-wrap:wrap;display:flex;gap:4px 10px;background:#fffc;padding:5px 10px;border-radius:6px;font:13px Segoe UI,sans-serif';
    [['plan', 'Plan'], ['roof', 'Roof'], ['struct', 'Structure'], ['elec', 'Electrical'], ['plumb', 'Plumbing']].forEach(([k, t]) => {
      const l = document.createElement('label'), c = document.createElement('input');
      c.type = 'checkbox'; c.dataset.k = k; c.checked = App.show3d[k]; c.style.marginRight = '4px';
      c.onchange = () => { App.show3d[k] = c.checked; rebuild(); };
      l.append(c, t); l.style.cursor = 'pointer'; lay.append(l);
    });
    lay.id = 'layerChecks'; box.append(lay);
    const wb = document.createElement('button');
    wb.id = 'walkBtn'; wb.textContent = '🚶 Walk through';
    wb.title = 'Walk inside the house at eye level (K)';
    wb.style.cssText = 'position:absolute;top:44px;right:8px;font-size:13px;padding:6px 10px;background:#fff;box-shadow:0 1px 3px rgba(0,0,0,.15)';
    wb.onclick = () => (walk.state ? stopWalk() : startWalk());
    box.append(wb);
    const hud = document.createElement('div');
    hud.id = 'walkHud'; hud.hidden = true;
    hud.style.cssText = 'position:absolute;left:50%;bottom:12px;transform:translateX(-50%);background:rgba(30,34,42,.85);color:#fff;padding:7px 12px;border-radius:6px;font:13px Segoe UI,sans-serif;pointer-events:none;text-align:center';
    box.append(hud);
    const cross = document.createElement('div');
    cross.id = 'walkCross'; cross.hidden = true; cross.textContent = '+';
    cross.style.cssText = 'position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);color:#fff;font:20px monospace;text-shadow:0 0 3px #000;pointer-events:none';
    box.append(cross);
    walkEvents();
    buildPad();
    buildSens();

    scene = new THREE.Scene();
    scene.background = new THREE.Color('#dfe9f3');
    camera = new THREE.PerspectiveCamera(45, 1, 0.1, 500);
    controls = new OrbitControls(camera, renderer.domElement);
    controls.maxPolarAngle = Math.PI / 2 - 0.02;
    scene.add(new THREE.HemisphereLight('#ffffff', '#8a8578', 1.6));
    const sun = new THREE.DirectionalLight('#fff3df', 1.8);
    sun.position.set(-8, 14, 10);
    sun.castShadow = true;
    sun.shadow.mapSize.set(2048, 2048);
    Object.assign(sun.shadow.camera, { left: -20, right: 20, top: 20, bottom: -20 });
    scene.add(sun);
    const ground = new THREE.Mesh(new THREE.PlaneGeometry(80, 80), new THREE.MeshLambertMaterial({ color: '#b9bfae' }));
    ground.rotation.x = -Math.PI / 2; ground.position.y = -0.12; ground.receiveShadow = true;
    scene.add(ground);
    new ResizeObserver(resize).observe(box);
  }

  function resize() {
    if (!renderer || !box.clientWidth || !box.clientHeight) return;
    renderer.setSize(box.clientWidth, box.clientHeight);
    camera.aspect = box.clientWidth / box.clientHeight;
    camera.updateProjectionMatrix();
  }

  const mats = new Map();
  function mat(color, opacity = 1) {
    const key = color + opacity;
    if (!mats.has(key)) mats.set(key, new THREE.MeshLambertMaterial({ color, transparent: opacity < 1, opacity }));
    return mats.get(key);
  }
  function mesh(geo, material, parent = model) {
    const m = new THREE.Mesh(geo, material);
    m.castShadow = !material.transparent; m.receiveShadow = true;
    parent.add(m); return m;
  }
  // Plan (x east, y north) maps to three (x, up, -y).
  function beam(a, b, z0, z1, t, material) {
    const d = V.sub(b, a), L = V.len(d);
    if (L < 0.005 || z1 - z0 < 0.005) return null;
    const m = mesh(new THREE.BoxGeometry(L, z1 - z0, t), material);
    m.position.set((a.x + b.x) / 2, (z0 + z1) / 2, -(a.y + b.y) / 2);
    m.rotation.y = Math.atan2(d.y, d.x);
    return m;
  }
  function slab(pts, z, thick, material) {
    const shape = new THREE.Shape(pts.map(p => new THREE.Vector2(p.x, p.y)));
    const geo = new THREE.ExtrudeGeometry(shape, { depth: thick, bevelEnabled: false });
    const m = mesh(geo, material);
    m.rotation.x = -Math.PI / 2; m.position.y = z - thick;
    return m;
  }

  function wallColor(w) { return w.type === 'partition' ? '#e9e4da' : '#f3efe6'; }

  function buildWall(fl, w, base) {
    const { u, L } = wallFrame(w);
    const at = s => V.add(w.a, V.mul(u, s));
    const rail = w.type === 'railing';
    const material = rail ? mat('#3d434d') : mat(wallColor(w));
    const solid = (s0, s1, z0, z1) => {
      if (s1 - s0 < 0.005) return;
      if (!rail) return beam(at(s0), at(s1), base + z0, base + z1, w.t, material);
      // railing: top rail, bottom rail and balusters
      if (z1 - z0 < 0.2) return;
      beam(at(s0), at(s1), base + z1 - 0.05, base + z1, 0.05, material);
      beam(at(s0), at(s1), base + z0 + 0.08, base + z0 + 0.12, 0.03, material);
      const n = Math.max(1, Math.round((s1 - s0) / 0.12));
      for (let i = 0; i <= n; i++) {
        const s = s0 + (s1 - s0) * i / n;
        beam(at(s - 0.01), at(s + 0.01), base + z0, base + z1, 0.02, material);
      }
    };
    const ops = fl.openings.filter(o => o.wallId === w.id).sort((a, b) => a.pos - b.pos);
    const ext = rail ? 0 : w.t / 2;          // fill the corners
    let from = -ext;
    for (const o of ops) {
      const s0 = o.pos - o.width / 2, s1 = o.pos + o.width / 2;
      solid(from, s0, 0, w.h);
      if (o.kind === 'window') {
        const top = Math.min(w.h, o.sill + o.height);
        solid(s0, s1, 0, Math.min(o.sill, w.h));
        solid(s0, s1, top, w.h);
        beam(at(s0), at(s1), base + o.sill, base + top, 0.02, mat('#8fc4e6', 0.45));
        for (const [z0, z1] of [[o.sill, o.sill + 0.05], [top - 0.05, top]]) beam(at(s0), at(s1), base + z0, base + z1, 0.07, mat('#55606e'));
        for (const s of [s0, o.pos, s1]) beam(at(s - 0.025), at(s + 0.025), base + o.sill, base + top, 0.07, mat('#55606e'));
      } else {
        if (o.type !== 'gate') solid(s0, s1, o.height, w.h);
        buildDoor(w, o, base);
      }
      from = Math.max(from, s1);
    }
    solid(from, L + ext, 0, w.h);
  }

  function buildDoor(w, o, base) {
    const group = new THREE.Group(); model.add(group);
    const gate = o.type === 'gate';
    const material = gate ? mat('#3949ab') : o.type === 'sliding' ? mat('#8fc4e6', 0.55) : mat('#9a6b3f');
    const leaves = doorLeaves(w, o, 0).map(() => {
      const leaf = new THREE.Group(); group.add(leaf);
      const len = (o.type === 'double' ? o.width / 2 : o.width) - 0.02;
      const add = (x, y, sx, sy, sz, m) => { const p = mesh(new THREE.BoxGeometry(sx, sy, sz), m, leaf); p.position.set(x, y, 0); };
      if (gate) {
        add(0, o.height - 0.03, len, 0.06, 0.05, material);
        add(0, 0.08, len, 0.06, 0.05, material);
        const n = Math.max(2, Math.round(len / 0.14));
        for (let i = 0; i <= n; i++) add(-len / 2 + len * i / n, o.height / 2, 0.025, o.height - 0.05, 0.03, material);
      } else {
        add(0, o.height / 2, len, o.height - 0.02, 0.04, material);
        add(len / 2 - 0.08, 1.0, 0.03, 0.12, 0.09, mat('#d9d9d9'));
      }
      return leaf;
    });
    doors.push({ w, o, base, leaves });
  }

  function updateDoors() {
    if (!model) return;
    for (const { w, o, base, leaves } of doors) {
      doorLeaves(w, o, doorFraction(o, App.doorFrac)).forEach((l, i) => {
        const d = V.sub(l.end, l.hinge);
        leaves[i].position.set((l.hinge.x + l.end.x) / 2, base, -(l.hinge.y + l.end.y) / 2);
        leaves[i].rotation.y = Math.atan2(d.y, d.x);
      });
    }
  }

  function buildItem(it, base) {
    const g = new THREE.Group(); model.add(g);
    g.position.set(it.x, base + (it.base || 0), -it.y);
    g.rotation.y = it.rot * Math.PI / 180;
    const color = ITEM_TYPES[it.kind].color;
    // local x = width, local y (plan depth) = -z
    const part = (x, z, y, w, h, d, c) => { const m = mesh(new THREE.BoxGeometry(w, h, d), mat(c), g); m.position.set(x, z + h / 2, -y); };
    const { w, d, h } = it;
    if (it.kind === 'stair') {
      const n = Math.max(2, Math.round(d / 0.25)), r = h / n, t = d / n;
      for (let i = 0; i < n; i++) part(0, i * r + r - Math.min(0.18, r), -d / 2 + (i + 0.5) * t, w, Math.min(0.18, r), t, color);
    } else if (it.kind === 'bed') {
      part(0, 0, 0, w, h * 0.55, d, '#8b6a4a');
      part(0, h * 0.55, 0, w - 0.06, h * 0.4, d - 0.06, color);
      part(0, h * 0.95, d / 2 - 0.25, w * 0.7, 0.1, 0.35, '#ffffff');
    } else if (it.kind === 'table') {
      part(0, h - 0.05, 0, w, 0.05, d, color);
      for (const i of [-1, 1]) for (const j of [-1, 1]) part(i * (w / 2 - 0.05), 0, j * (d / 2 - 0.05), 0.05, h - 0.05, 0.05, color);
    } else if (it.kind === 'toilet') {
      part(0, 0, -d * 0.1, w * 0.8, h, d * 0.65, color);
      part(0, 0, d / 2 - 0.1, w, h + 0.35, 0.18, color);
    } else if (it.kind === 'car') {
      part(0, 0.3, 0, w, h * 0.4, d, color);
      part(0, 0.3 + h * 0.4, -d * 0.05, w * 0.9, h * 0.38, d * 0.5, '#aebbca');
      for (const i of [-1, 1]) for (const j of [-1, 1]) part(i * (w / 2 - 0.08), 0, j * d * 0.32, 0.2, 0.6, 0.6, '#23262b');
    } else if (it.kind === 'sofa') {
      part(0, 0, 0, w, 0.42, d, color);
      part(0, 0.42, d / 2 - 0.1, w, 0.43, 0.18, color);                       // backrest
      for (const i of [-1, 1]) part(i * (w / 2 - 0.08), 0.42, -0.05, 0.16, 0.2, d - 0.1, '#7a8ca1');   // arms
    } else if (it.kind === 'tv') {
      part(0, 0, 0, w, 0.45, d, color);                                       // stand
      part(0, 0.45, d / 2 - 0.1, w * 0.9, 0.55, 0.05, '#15181c');              // screen, facing the front (-y)
    } else if (it.kind === 'chair') {
      part(0, 0.42, 0, w, 0.05, d, color);
      part(0, 0.47, d / 2 - 0.03, w, 0.43, 0.05, color);
      for (const i of [-1, 1]) for (const j of [-1, 1]) part(i * (w / 2 - 0.03), 0, j * (d / 2 - 0.03), 0.04, 0.42, 0.04, color);
    } else if (it.kind === 'wac') {
      part(0, 0, 0, w, h, d, color);                                          // casing; the back (+y) half sticks out of the window
      part(0, h * 0.15, -d / 2 - 0.01, w * 0.8, h * 0.5, 0.02, '#9aa5b1');   // front grille
      part(w * 0.3, h * 0.75, -d / 2 - 0.01, 0.06, 0.03, 0.02, '#4caf50');
      for (const k of [0.2, 0.4, 0.6, 0.8]) part(0, h * k, d / 2 + 0.005, w * 0.8, 0.012, 0.01, '#8a94a0');   // outdoor louvres
      for (const i of [-1, 1]) part(i * w * 0.32, -0.12, d / 2 - 0.2, 0.04, 0.12, 0.2, '#6b7280');            // bracket under the unit
    } else if (it.kind === 'washer') {
      part(0, 0, 0, w, h, d, color);
      const dr = mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.03, 20), mat('#8fb0c8'), g);
      dr.rotation.x = Math.PI / 2; dr.position.set(0, h * 0.5, d / 2 + 0.01);   // round door on the front (-y) face
    } else if (it.kind === 'fridge') {
      part(0, 0, 0, w, h, d, color);
      part(w / 2 - 0.08, 0.9, d / 2 + 0.01, 0.03, 0.5, 0.03, '#9aa3ad');
    } else if (it.kind === 'shower') {
      part(0, 0, 0, w, 0.08, d, '#dbe9f1');                              // tray
      part(w / 2 - 0.06, 0, -d / 2 + 0.06, 0.03, 2.0, 0.03, '#9aa3ad');   // riser pipe in the back corner
      part(w / 2 - 0.2, 1.95, -d / 2 + 0.1, 0.22, 0.03, 0.14, '#9aa3ad');  // shower head
    } else if (it.kind === 'sink') {
      part(0, 0, d / 2 - 0.08, 0.12, 0.65, 0.12, color);                 // pedestal
      part(0, 0.65, 0, w, 0.2, d, color);                               // basin
    } else if (it.kind === 'person') {
      part(0, 0, 0, w, h - 0.28, d, '#3f5f8f');                    // body: 0.5 x 0.3 m, 1.7 m overall
      const hd = mesh(new THREE.SphereGeometry(0.115, 14, 10), mat('#f2d2b0'), g); hd.position.set(0, h - 0.14, 0);
    } else if (it.kind === 'counter') {
      part(0, 0, 0, w, h - 0.05, d, color);
      part(0, h - 0.05, 0, w + 0.02, 0.05, d + 0.02, '#5d6169');
      const sw = Math.min(0.5, w * 0.3), sd = Math.min(0.38, d * 0.65), sg = it.swap ? -1 : 1, sx = -w * 0.25 * sg, cx = w * 0.25 * sg;
      part(sx, h, 0, sw, 0.012, sd, '#aebfcc');                                    // sink bowl
      part(sx, h, d / 2 - 0.07, 0.03, 0.22, 0.03, '#9aa3ad'); part(sx, h + 0.19, d / 2 - 0.15, 0.03, 0.03, 0.17, '#9aa3ad');   // tap
      const hw = Math.min(0.58, w * 0.32), hd = Math.min(0.46, d * 0.78);
      part(cx, h, 0, hw, 0.015, hd, '#1b1d21');                                   // hob
      for (const i of [-1, 1]) for (const j of [-1, 1]) { const b = mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.012, 16), mat('#e8b04a'), g); b.position.set(cx + i * hw * 0.24, h + 0.02, -j * hd * 0.22); }
    } else part(0, 0, 0, w, h, d, color);
  }

  function syncFloorOptions() {
    const n = App.plan.floors.length, want = ['all', ...App.plan.floors.map((f, i) => String(i))];
    if (floorPick.options.length === want.length && want.includes(showFloors)) return;
    floorPick.replaceChildren(); floorPick.add(new Option(n > 1 ? 'All floors' : 'The floor', 'all'));
    App.plan.floors.forEach((f, i) => floorPick.add(new Option(floorName(i) + ' only', String(i))));
    if (!want.includes(showFloors)) showFloors = 'all';
    floorPick.value = showFloors;
  }
  function buildRoof() {
    const n = App.plan.floors.length;
    if (!App.show3d.roof || !(showFloors === 'all' || +showFloors === n - 1)) return;
    const g = roofGeom(App.plan), r = roofOf(App.plan); if (!g) return;
    const z0 = (showFloors === 'all' ? n : 1) * FLOOR_H, P = p => new THREE.Vector3(p.x, z0 + p.z, -p.y);
    if (g.type === 'flat') {
      const w = g.outer.x1 - g.outer.x0, d = g.outer.y1 - g.outer.y0, c = { x: (g.outer.x0 + g.outer.x1) / 2, y: (g.outer.y0 + g.outer.y1) / 2 };
      const slabM = mesh(new THREE.BoxGeometry(w, r.thick, d), mat(r.color)); slabM.position.set(c.x, z0 + r.thick / 2, -c.y);
      const I = g.inner, pt = 0.15, h = r.parapet;
      [[I.x0, I.y0, I.x1, I.y0], [I.x0, I.y1, I.x1, I.y1], [I.x0, I.y0, I.x0, I.y1], [I.x1, I.y0, I.x1, I.y1]].forEach(([ax, ay, bx, by]) => beam({ x: ax, y: ay }, { x: bx, y: by }, z0 + r.thick, z0 + r.thick + h, pt, mat('#e9e4da')));
      return;
    }
    const frame = roofFrame(App.plan), showFrame = !!(frame && frame.fr.show);
    for (const fc of g.faces) {
      const v = fc.pts.map(P), pos = [];
      for (let i = 1; i < v.length - 1; i++) pos.push(v[0].x, v[0].y, v[0].z, v[i].x, v[i].y, v[i].z, v[i + 1].x, v[i + 1].y, v[i + 1].z);
      const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.computeVertexNormals();
      const m = new THREE.Mesh(geo, new THREE.MeshLambertMaterial({ color: fc.wall ? '#f3efe6' : r.color, side: THREE.DoubleSide, transparent: showFrame && !fc.wall, opacity: showFrame && !fc.wall ? 0.3 : 1 }));
      m.castShadow = true; m.receiveShadow = true; model.add(m);
      if (!fc.wall && !showFrame) { const e = new THREE.LineSegments(new THREE.EdgesGeometry(geo, 20), new THREE.LineBasicMaterial({ color: '#5a2418' })); model.add(e); }
    }
    if (showFrame) buildFraming(frame, z0);
  }

  function buildFraming(frame, z0) {
    const colors = { rafter: '#c8975a', tie: '#c8975a', post: '#c8975a', ridge: '#a8733a', hip: '#a8733a', purlin: '#7f9db8' };
    const X = new THREE.Vector3(1, 0, 0);
    for (const x of frame.members) {
      const a = new THREE.Vector3(x.a.x, z0 + x.a.z, -x.a.y), b = new THREE.Vector3(x.b.x, z0 + x.b.z, -x.b.y), d = b.clone().sub(a), L = d.length();
      if (L < 0.02) continue;
      const m = new THREE.Mesh(new THREE.BoxGeometry(L, x.size[1], x.size[0]), mat(colors[x.kind] || '#c8975a'));
      m.position.copy(a.clone().add(b).multiplyScalar(0.5)); m.quaternion.setFromUnitVectors(X, d.normalize());
      m.castShadow = true; model.add(m);
    }
  }
  function rebuild() {
    if (!scene) return;
    syncFloorOptions();
    if (model) {
      scene.remove(model);
      model.traverse(o => { if (o.geometry) o.geometry.dispose(); });
    }
    model = new THREE.Group(); scene.add(model); doors = [];
    const lot = App.plan.lot;
    if (lot.length > 2) slab(lot, 0, 0.1, mat('#d8d3c8'));
    App.plan.floors.forEach((fl, i) => {
      if (showFloors !== 'all' && +showFloors !== i) return;
      const base = showFloors === 'all' ? i * FLOOR_H : 0;
      fl.rooms.forEach(r => {
        // upper floors only have slabs where a room or terrace is drawn, so stair openings stay open
        const tone = { terrace: ['#a9c79b', '#a9c79b'], common: ['#d9cfbd', '#d9cfbd'] }[r.type] || ['#cfc6b4', '#e4d9c3'];
        if (i > 0) slab(r.pts, base, 0.12, mat(tone[0]));
        else slab(r.pts, base + 0.012, 0.012, mat(tone[1]));
      });
      const sh = App.show3d, ghost = !sh.plan;
      if (sh.plan) { fl.walls.forEach(w => buildWall(fl, w, base)); fl.items.forEach(it => buildItem(it, base)); }
      else if (sh.struct || sh.elec || sh.plumb) fl.walls.forEach(w => { if (w.type !== 'railing') beam(w.a, w.b, base, base + w.h, w.t, mat('#cfd3d8', 0.22)); });
      (fl.mep || []).forEach(e => buildMep(e, base, i, sh));
    });
    buildRoof();
    updateDoors();
    if (!framed) frame();
  }

  function buildMep(e, base, i, sh) {
    if (!sh[e.cat]) return;
    const at = (x, y, z) => ({ x, y: z, z: -y });
    const put = (geo, color, x, y, z) => { const m = mesh(geo, mat(color)); m.position.set(x, z, -y); return m; };
    if (e.cat === 'struct') {
      if (e.kind === 'post') put(new THREE.BoxGeometry(e.w, FLOOR_H, e.d), '#d9822b', e.x, e.y, base + FLOOR_H / 2);
      else if (e.kind === 'footing' && i === 0) put(new THREE.BoxGeometry(e.w, 0.4, e.d), '#8a6f4a', e.x, e.y, -0.2);
      else if (e.kind === 'beam') beam(e.a, e.b, base + FLOOR_H - e.d, base + FLOOR_H, e.w, mat('#b4631a'));
    } else if (e.cat === 'elec') {
      if (e.a) { beam(e.a, e.b, base + 2.65, base + 2.7, 0.03, mat('#c2410c')); return; }
      const z = base + (e.h ?? 1);
      if (e.kind === 'light') put(new THREE.CylinderGeometry(0.12, 0.12, 0.04, 16), '#fde047', e.x, e.y, base + 2.95);
      else if (e.kind === 'fan') put(new THREE.CylinderGeometry(0.13, 0.13, 0.05, 16), '#9ca3af', e.x, e.y, base + 2.4);
      else if (e.kind === 'panel') put(new THREE.BoxGeometry(0.35, 0.5, 0.1), '#374151', e.x, e.y, z);
      else if (e.kind === 'meter') put(new THREE.BoxGeometry(0.25, 0.3, 0.12), '#4b5563', e.x, e.y, z);
      else if (e.kind === 'ac') put(new THREE.BoxGeometry(0.3, 0.15, 0.1), '#60a5fa', e.x, e.y, z);
      else put(new THREE.BoxGeometry(e.kind === 'switch' ? 0.09 : 0.03 + 0.06 * (e.gang || 2), 0.12, 0.04), e.kind === 'switch' ? '#16a34a' : e.kind === 'outlet_wet' ? '#2563eb' : '#c2410c', e.x, e.y, z);
    } else if (e.cat === 'plumb') {
      const col = { pipe_supply: '#1d6fa5', pipe_drain: '#8b5a2b', pipe_vent: '#9ca3af' };
      if (e.a) {
        const z = e.kind === 'pipe_drain' ? base - (i === 0 ? 0.25 : 0.12) : e.kind === 'pipe_supply' ? base + 2.3 : base + 2.75;
        const t = e.kind === 'pipe_drain' ? 0.1 : 0.04; beam(e.a, e.b, z, z + t, t, mat(col[e.kind])); return;
      }
      if (e.kind === 'stack') put(new THREE.CylinderGeometry(0.06, 0.06, FLOOR_H + 0.4, 12), '#8b5a2b', e.x, e.y, base + FLOOR_H / 2 - 0.1);
      else if (e.kind === 'septic') { const m = put(new THREE.BoxGeometry(e.w, 1.2, e.d), '#8b5a2b', e.x, e.y, -0.7); m.rotation.y = -(e.rot || 0) * Math.PI / 180; m.material = mat('#8b5a2b', 0.6); }
      else if (e.kind === 'wtank') put(new THREE.CylinderGeometry(0.5, 0.5, 1.2, 20), '#38bdf8', e.x, e.y, base + 0.6);
      else if (e.kind === 'heater') put(new THREE.CylinderGeometry(0.17, 0.17, 0.5, 14), '#e5e7eb', e.x, e.y, base + 1.6);
      else put(new THREE.SphereGeometry(e.kind === 'drain_pt' || e.kind === 'floor_drain' ? 0.05 : 0.04, 8, 8), e.kind === 'supply_pt' || e.kind === 'hosebib' ? '#1d6fa5' : '#8b5a2b', e.x, e.y, base + (e.kind === 'drain_pt' || e.kind === 'floor_drain' || e.kind === 'cleanout' ? 0.02 : 0.5));
    }
  }

  function frame() {
    const pts = [...App.plan.lot, ...App.plan.floors.flatMap(f => f.walls.flatMap(w => [w.a, w.b]))];
    const c = pts.length ? centroid(pts) : { x: 0, y: 0 };
    const r = Math.max(6, ...pts.map(p => V.len(V.sub(p, c))));
    controls.target.set(c.x, 2, -c.y);
    camera.position.set(c.x - r * 1.9, r * 1.7, -c.y + r * 2.1);   // from the south-west: road and alley
    controls.update();
    framed = true;
  }

  // ---- Walk-through (first person) ----
  const EYE = 1.6, STEP = 0.35, RADIUS = 0.25;
  const walk = { cyaw: 0, cpitch: 0, mouse: null, sens: +(localStorage.getItem('planner-looksens') || 3), state: null, yaw: 0, pitch: 0, keys: new Set(), feet: 0, vy: 0, last: 0, drag: null, saved: null };
  const ray = () => walk.rc || (walk.rc = new THREE.Raycaster());
  const hud = t => { const h = document.querySelector('#walkHud'); h.hidden = !t; h.innerHTML = t || ''; };
  function startWalk() {
    walk.state = 'place';
    walk.saved = { pos: camera.position.clone(), target: controls.target.clone(), fov: camera.fov };
    controls.enabled = false;
    document.querySelector('#walkBtn').textContent = '✕ Exit walk';
    document.querySelector('#hint').style.visibility = 'hidden';
    hud('Click a spot on the floor where you want to start &nbsp;·&nbsp; Esc to cancel');
  }
  function stopWalk() {
    if (document.pointerLockElement) document.exitPointerLock();
    walk.state = null; walk.keys.clear(); walk.mouse = null; walk.drag = null; renderer.domElement.style.cursor = '';
    if (walk.saved) { camera.position.copy(walk.saved.pos); controls.target.copy(walk.saved.target); camera.fov = walk.saved.fov; camera.updateProjectionMatrix(); camera.up.set(0, 1, 0); camera.lookAt(controls.target); }
    controls.enabled = true; syncPad();
    document.querySelector('#walkBtn').textContent = '🚶 Walk through';
    document.querySelector('#walkCross').hidden = true;
    hud(''); document.querySelector('#hint').style.visibility = '';
  }
  function placeAt(ev) {
    const r = renderer.domElement.getBoundingClientRect();
    const v = new THREE.Vector2(((ev.clientX - r.left) / r.width) * 2 - 1, -((ev.clientY - r.top) / r.height) * 2 + 1);
    const rc = ray(); rc.far = 500; rc.setFromCamera(v, camera);
    const hit = rc.intersectObjects(scene.children, true).find(h => h.object.isMesh && h.object.material.opacity > 0.6);
    if (!hit) return;
    walk.feet = hit.point.y; walk.vy = 0;
    camera.position.set(hit.point.x, walk.feet + EYE, hit.point.z);
    // face toward the middle of the building
    const t = walk.saved.target;
    walk.yaw = Math.atan2(-(t.x - hit.point.x), -(t.z - hit.point.z)); walk.pitch = 0;
    camera.fov = 70; camera.updateProjectionMatrix();
    walk.state = 'on'; walk.last = performance.now();
    document.querySelector('#walkCross').hidden = false;
    if (matchMedia('(pointer: coarse)').matches) { hud('Use the arrows to move, drag the view to look · 🎮 hides the controls'); clearTimeout(walk.hudT); walk.hudT = setTimeout(() => { if (walk.state === 'on') hud(''); }, 4000); }
    else walkHud();
    syncPad();
    walk.cyaw = walk.yaw; walk.cpitch = walk.pitch;
  }
  // Height of the floor under (x, z), searching from just above the feet so slabs overhead are ignored.
  function groundAt(x, z, from) {
    const rc = ray(); rc.far = 40;
    rc.set(new THREE.Vector3(x, from, z), new THREE.Vector3(0, -1, 0));
    const hit = rc.intersectObjects(scene.children, true).find(h => h.object.isMesh && h.object.material.opacity > 0.6);
    return hit ? hit.point.y : -0.12;
  }
  function blocked(x, z, dx, dz) {
    const len = Math.hypot(dx, dz); if (!len) return false;
    const dir = new THREE.Vector3(dx / len, 0, dz / len), rc = ray(); rc.far = len + RADIUS;
    for (const h of [STEP + 0.05, 1.0, 1.5]) {
      rc.set(new THREE.Vector3(x, walk.feet + h, z), dir);
      if (rc.intersectObjects(scene.children, true).some(i => i.object.isMesh)) return true;
    }
    return false;
  }
  function walkStep(dt) {
    const k = walk.keys, f = (k.has('w') || k.has('arrowup')) - (k.has('s') || k.has('arrowdown')), sd = (k.has('d') || k.has('arrowright')) - (k.has('a') || k.has('arrowleft'));
    if (k.has('q')) walk.yaw += 1.8 * dt; if (k.has('e')) walk.yaw -= 1.8 * dt;
    if (k.has('lookup')) walk.pitch = Math.min(1.4, walk.pitch + 1.2 * dt); if (k.has('lookdown')) walk.pitch = Math.max(-1.4, walk.pitch - 1.2 * dt);
    const sp = (k.has('shift') || walk.run ? 3.2 : 1.4) * dt, p = camera.position;
    if (f || sd) {
      const n = Math.hypot(f, sd), sy = Math.sin(walk.yaw), cy = Math.cos(walk.yaw);
      const dx = (-sy * f + cy * sd) / n * sp, dz = (-cy * f - sy * sd) / n * sp;
      if (!blocked(p.x, p.z, dx, 0)) p.x += dx;
      if (!blocked(p.x, p.z, 0, dz)) p.z += dz;
    }
    const g = groundAt(p.x, p.z, walk.feet + STEP + 0.05);
    if (g >= walk.feet - 0.02) { walk.feet = g; walk.vy = 0; }             // step up (stairs)
    else { walk.vy -= 9.8 * dt; walk.feet = Math.max(g, walk.feet + walk.vy * dt); if (walk.feet === g) walk.vy = 0; }
    p.y = walk.feet + EYE;
    // Edge turn: with the mouse near the left/right (or top/bottom) edge of the view, keep turning slowly.
    // Works while hovering or dragging, so the cursor can never get stuck against the side of the screen.
    const m = walk.mouse;
    if (m && document.pointerLockElement !== renderer.domElement) {
      const band = (v, from) => Math.sign(v) * Math.min(1, Math.max(0, (Math.abs(v) - from) / (1 - from)));
      const ex = band(m.x, 0.72), ey = walk.drag ? band(m.y, 0.8) : 0, rate = 0.22 * walk.sens;   // look speed 3 ≈ 0.66 rad/s at the very edge
      walk.yaw -= ex * ex * Math.sign(ex) * rate * dt;
      walk.pitch = Math.max(-1.4, Math.min(1.4, walk.pitch - ey * ey * Math.sign(ey) * rate * 0.6 * dt));
      renderer.domElement.style.cursor = ex < 0 ? 'w-resize' : ex > 0 ? 'e-resize' : ey ? (ey < 0 ? 'n-resize' : 's-resize') : walk.drag ? 'grabbing' : 'grab';
    }
    // Smooth the view toward the target angles so mouse moves glide instead of jump.
    const a = 1 - Math.exp(-dt * 14);
    walk.cyaw += (walk.yaw - walk.cyaw) * a; walk.cpitch += (walk.pitch - walk.cpitch) * a;
    camera.rotation.set(walk.cpitch, walk.cyaw, 0, 'YXZ');
  }
  // On-screen controls for touch screens. Hold a button to keep moving.
  const padPref = () => { const v = localStorage.getItem('planner-walkpad'); return v === null ? matchMedia('(pointer: coarse)').matches : v === '1'; };
  function buildPad() {
    const pad = document.createElement('div');
    pad.id = 'walkPad'; pad.hidden = true;
    const btn = (key, label, title, area) => {
      const b = document.createElement('button');
      b.textContent = label; b.title = title; b.style.gridArea = area;
      const on = e => { e.preventDefault(); b.setPointerCapture?.(e.pointerId); walk.keys.add(key); b.classList.add('on'); };
      const off = () => { walk.keys.delete(key); b.classList.remove('on'); };
      b.addEventListener('pointerdown', on);
      ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(t => b.addEventListener(t, off));
      b.addEventListener('contextmenu', e => e.preventDefault());
      return b;
    };
    const move = document.createElement('div'); move.className = 'pad-move';
    move.append(btn('w', '▲', 'Forward', 'u'), btn('a', '◀', 'Step left', 'l'), btn('d', '▶', 'Step right', 'r'), btn('s', '▼', 'Back', 'd'));
    const turn = document.createElement('div'); turn.className = 'pad-turn';
    turn.append(btn('q', '⟲', 'Turn left', 'l'), btn('e', '⟳', 'Turn right', 'r'), btn('lookup', '⌃', 'Look up', 'u'), btn('lookdown', '⌄', 'Look down', 'd'));
    const extra = document.createElement('div'); extra.className = 'pad-extra';
    const run = document.createElement('button'); run.textContent = '🏃 Run'; run.title = 'Run on / off';
    run.onclick = () => { walk.run = !walk.run; run.classList.toggle('on', walk.run); };
    const doors = document.createElement('button'); doors.textContent = '🚪 Doors'; doors.title = 'Open / close doors';
    doors.onclick = () => document.querySelector('#play')?.click();
    extra.append(run, doors);
    const right = document.createElement('div'); right.className = 'pad-right';
    right.append(extra, turn);
    pad.append(move, right);
    box.append(pad);
    const tg = document.createElement('button');
    tg.id = 'padToggle'; tg.textContent = '🎮'; tg.title = 'Show / hide the on-screen walk controls';
    tg.hidden = true;
    tg.onclick = () => { localStorage.setItem('planner-walkpad', padPref() ? '0' : '1'); syncPad(); };
    box.append(tg);
  }
  function syncPad() {
    const on = walk.state === 'on', show = on && padPref();
    document.querySelector('#walkPad').hidden = !show;
    document.querySelector('#walkSens').hidden = !on;
    const tg = document.querySelector('#padToggle'); tg.hidden = !on; tg.classList.toggle('on', show);
    if (!show) { walk.keys.clear(); document.querySelectorAll('#walkPad .pad-move .on, #walkPad .pad-turn .on').forEach(b => b.classList.remove('on')); }
  }

  // Hides the cursor and keeps the mouse inside the view, so it can't run off the edge.
  function lockMouse() {
    const el = renderer.domElement;
    if (!el.requestPointerLock || document.pointerLockElement === el) return;
    try {
      const p = el.requestPointerLock({ unadjustedMovement: true });   // raw movement: no OS acceleration jumps
      if (p && p.catch) p.catch(() => { try { const q = el.requestPointerLock(); q && q.catch && q.catch(() => {}); } catch (e) {} });
    } catch (e) { try { el.requestPointerLock(); } catch (e2) {} }
  }
  function toggleLock() {
    if (walk.state !== 'on') return;
    if (document.pointerLockElement) document.exitPointerLock(); else lockMouse();
  }
  function syncLockBtn() {
    const b = document.querySelector('#lockBtn'); if (!b) return;
    const on = !!document.pointerLockElement;
    b.textContent = on ? '🔓 Unlock (Esc)' : '🔒 Lock mouse'; b.classList.toggle('on', on);
  }
  function walkHud() {
    if (matchMedia('(pointer: coarse)').matches) return;
    if (document.pointerLockElement === renderer.domElement) hud('<b>W A S D</b> / arrows move &nbsp;·&nbsp; mouse to look &nbsp;·&nbsp; <b>Shift</b> run &nbsp;·&nbsp; <b>O</b> doors &nbsp;·&nbsp; <b>Esc</b> frees the mouse');
    else hud('<b>Drag</b> to look, or rest the mouse near an edge to turn slowly &nbsp;·&nbsp; <b>W A S D</b> move &nbsp;·&nbsp; <b>L</b> lock mouse &nbsp;·&nbsp; <b>Esc</b> exit');
  }
  function buildSens() {
    const d = document.createElement('label');
    d.id = 'walkSens'; d.hidden = true; d.title = 'How fast the view turns when you move the mouse or drag';
    const r = document.createElement('input');
    r.type = 'range'; r.min = 1; r.max = 10; r.step = 0.5; r.value = walk.sens;
    const v = document.createElement('b'); v.textContent = walk.sens;
    r.oninput = () => { walk.sens = +r.value; v.textContent = r.value; localStorage.setItem('planner-looksens', r.value); };
    r.onchange = () => r.blur();   // give the keys back to walking
    r.addEventListener('pointerup', () => setTimeout(() => r.blur(), 0));
    r.addEventListener('keydown', e => e.stopPropagation());
    const lk = document.createElement('button');
    lk.id = 'lockBtn'; lk.type = 'button'; lk.textContent = '🔒 Lock mouse';
    lk.title = 'Hide the cursor and look with the mouse like a game (L). Esc unlocks.';
    lk.onclick = e => { e.preventDefault(); toggleLock(); };
    d.append('Look speed', r, v, lk);
    box.append(d);
  }

  function walkEvents() {
    const el = renderer.domElement;
    // Look speed: 1 (slow) … 10 (fast). Spikes (e.g. the first event after locking) are ignored.
    const look = (mx, my) => {
      if (Math.abs(mx) > 150 || Math.abs(my) > 150) return;
      const k = 0.0005 * walk.sens;
      walk.yaw -= mx * k; walk.pitch = Math.max(-1.4, Math.min(1.4, walk.pitch - my * k));
    };
    const track = e => {
      if (e.pointerType !== 'mouse') return;
      const r = el.getBoundingClientRect();
      walk.mouse = { x: ((e.clientX - r.left) / r.width) * 2 - 1, y: ((e.clientY - r.top) / r.height) * 2 - 1 };
    };
    el.addEventListener('pointerdown', e => {
      if (walk.state === 'place') return placeAt(e);
      if (walk.state !== 'on' || document.pointerLockElement === el) return;
      walk.drag = { x: e.clientX, y: e.clientY }; el.setPointerCapture(e.pointerId);
    });
    el.addEventListener('pointermove', e => {
      if (walk.state !== 'on') return;
      if (document.pointerLockElement === el) return look(e.movementX, e.movementY);
      track(e);
      if (walk.drag) { look(e.clientX - walk.drag.x, e.clientY - walk.drag.y); walk.drag = { x: e.clientX, y: e.clientY }; }
    });
    el.addEventListener('pointerup', () => { walk.drag = null; });
    el.addEventListener('pointerleave', () => { if (!walk.drag) { walk.mouse = null; el.style.cursor = ''; } });
    el.addEventListener('lostpointercapture', e => { walk.drag = null; if (!el.matches(':hover')) walk.mouse = null; });
    document.addEventListener('pointerlockchange', () => { walk.drag = null; walk.mouse = null; if (walk.state === 'on') walkHud(); syncLockBtn(); });
    const active = () => App.view === '3d' && running && !document.activeElement?.matches?.('input, select, textarea');
    document.addEventListener('keydown', e => {
      // Esc always leaves walk mode (first Esc only frees a locked mouse — the browser handles that one)
      if (e.key === 'Escape' && walk.state && App.view === '3d' && !document.pointerLockElement) { e.preventDefault(); document.activeElement?.blur?.(); return stopWalk(); }
      if (!active()) return;
      const k = e.key.toLowerCase();
      if (k === 'k' && !e.ctrlKey && !e.metaKey) { e.preventDefault(); return walk.state ? stopWalk() : startWalk(); }
      if (!walk.state) return;
      if (k === 'escape') { if (!document.pointerLockElement) stopWalk(); return; }
      if (k === 'o') { document.querySelector('#play')?.click(); return; }
      if (k === 'l') { toggleLock(); return; }
      if (/^(w|a|s|d|q|e|shift|arrow\w+)$/.test(k)) { e.preventDefault(); e.stopPropagation(); walk.keys.add(k); }
    }, true);
    document.addEventListener('keyup', e => walk.keys.delete(e.key.toLowerCase()), true);
    window.addEventListener('blur', () => walk.keys.clear());
  }

  function loop() {
    if (!running) return;
    if (walk.state === 'on') { const now = performance.now(); walkStep(Math.min(0.1, (now - walk.last) / 1000)); walk.last = now; } else if (!walk.state) controls.update();
    renderer.render(scene, camera);
    requestAnimationFrame(loop);
  }

  async function show() {
    try {
      if (!loading) { box.textContent = 'Loading 3D…'; loading = init(); }
      await loading;
    } catch (e) {
      loading = null;
      const p = document.createElement('p');
      p.textContent = 'The 3D view could not load. It needs an internet connection the first time (three.js comes from a CDN) and WebGL. ' + e.message;
      box.replaceChildren(p);
      return;
    }
    if (App.view !== '3d') return;
    resize();
    framed = false;
    rebuild();
    if (!running) { running = true; loop(); }
  }
  function hide() { if (walk.state) stopWalk(); running = false; }
  function snapshot() {
    if (!renderer) return null;
    renderer.render(scene, camera);
    return renderer.domElement.toDataURL('image/png');
  }
  function syncChecks() { document.querySelectorAll('#layerChecks input').forEach(c => { c.checked = App.show3d[c.dataset.k]; }); }
  const walkInfo = () => ({ state: walk.state, x: camera.position.x, y: -camera.position.z, feet: walk.feet, yaw: walk.yaw });
  // test helper: hold keys for `sec` seconds of simulated time
  function walkSim(keys, sec) { keys.forEach(k => walk.keys.add(k)); for (let t = 0; t < sec; t += 0.02) walkStep(0.02); walk.keys.clear(); return walkInfo(); }
  function walkTo(x, y, yaw, feet = 0.2) { walk.feet = feet; camera.position.set(x, 3, -y); walk.yaw = yaw ?? walk.yaw; walk.cyaw = walk.yaw; }
  // Render one still from a given eye point / look-at point (plan coords x,y and height z) at a set size.
  function renderShot({ eye, look, fov = 60, w = 1920, h = 1080 }) {
    if (!renderer) return null;
    const W0 = box.clientWidth, H0 = box.clientHeight, f0 = camera.fov, p0 = camera.position.clone(), q0 = camera.quaternion.clone(), pr = renderer.getPixelRatio();
    renderer.setPixelRatio(1); renderer.setSize(w, h, false);
    camera.aspect = w / h; camera.fov = fov; camera.updateProjectionMatrix();
    camera.position.set(eye.x, eye.z, -eye.y); camera.up.set(0, 1, 0); camera.lookAt(look.x, look.z, -look.y);
    renderer.render(scene, camera);
    const url = renderer.domElement.toDataURL('image/png');
    camera.position.copy(p0); camera.quaternion.copy(q0); camera.fov = f0;
    renderer.setPixelRatio(pr); renderer.setSize(W0, H0); camera.aspect = W0 / H0; camera.updateProjectionMatrix();
    return url;
  }
  return { show, hide, rebuild, syncChecks, updateDoors, snapshot, walkInfo, walkTo, walkSim, renderShot };
})();
