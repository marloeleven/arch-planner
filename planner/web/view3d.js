// 3D view with three.js (loaded from the CDN only when the 3D tab is first opened).
'use strict';

window.View3D = (() => {
  let THREE, renderer, scene, camera, controls, model, loading, running = false, framed = false;
  let doors = [];
  let showFloors = 'all';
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
    [['all', 'Both floors'], ['0', 'Ground floor only'], ['1', '2nd floor only']].forEach(([v, t]) => pick.add(new Option(t, v)));
    pick.onchange = () => { showFloors = pick.value; rebuild(); };
    box.append(pick);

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
    } else if (it.kind === 'counter') {
      part(0, 0, 0, w, h - 0.05, d, color);
      part(0, h - 0.05, 0, w + 0.02, 0.05, d + 0.02, '#5d6169');
    } else part(0, 0, 0, w, h, d, color);
  }

  function rebuild() {
    if (!scene) return;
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
        if (i > 0) slab(r.pts, base, 0.12, mat(r.type === 'terrace' ? '#a9c79b' : '#cfc6b4'));
        else slab(r.pts, base + 0.012, 0.012, mat(r.type === 'terrace' ? '#a9c79b' : '#e4d9c3'));
      });
      fl.walls.forEach(w => buildWall(fl, w, base));
      fl.items.forEach(it => buildItem(it, base));
    });
    updateDoors();
    if (!framed) frame();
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

  function loop() {
    if (!running) return;
    controls.update();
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
  function hide() { running = false; }
  function snapshot() {
    if (!renderer) return null;
    renderer.render(scene, camera);
    return renderer.domElement.toDataURL('image/png');
  }
  return { show, hide, rebuild, updateDoors, snapshot };
})();
