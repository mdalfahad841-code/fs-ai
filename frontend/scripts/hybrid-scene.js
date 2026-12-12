/* FS AI hybrid showcase scene (lazy chunk, 2026-12-12). Condensed
   adaptation of the fs-ai-3d-showcase-2 ink plan fold-up studio:
   floor plan -> walls fold up -> desk, lamp, shelves and eight
   division blocks, lit morning -> night by scroll progress.
   Pauses offscreen / when the tab is hidden. */
(function () {
  'use strict';
  var root = document.getElementById('showcase');
  var canvas = document.getElementById('showcaseScene');
  if (!root || !canvas || !window.THREE) return;
  var THREE = window.THREE;
  var renderer = null;
  try { renderer = new THREE.WebGLRenderer({ canvas: canvas, antialias: true }); } catch (e) { return; }
  if (!renderer) return;
  var isMobile = Math.min(window.innerWidth, window.innerHeight) < 640;
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, isMobile ? 1.5 : 1.75));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.08;
  try {
    var dbg = renderer.getContext().getExtension('WEBGL_debug_renderer_info');
    var gpu = dbg ? String(renderer.getContext().getParameter(dbg.UNMASKED_RENDERER_WEBGL)) : '';
    if (/swiftshader|software|llvmpipe|basic render/i.test(gpu)) { renderer.setPixelRatio(1); renderer.shadowMap.enabled = false; }
  } catch (e) {}

  var INK = 0x16283f, AMBER = 0xc98a2d, CREAM = 0xfdf6e3;
  var DIV_COLORS = [0x2878ff, 0x19c37d, 0xf5a623, 0x12a594, 0xe85d3d, 0x9d6bc4, 0xd64570, 0xa9805b];
  var scene = new THREE.Scene();
  var dayBg = new THREE.Color(0xe9e0cb), nightBg = new THREE.Color(0x0a1424);
  scene.background = dayBg.clone();
  scene.fog = new THREE.Fog(0xe9e0cb, 30, 70);
  var camera = new THREE.PerspectiveCamera(50, 1, 0.1, 160);
  var hemi = new THREE.HemisphereLight(0xcfe4f5, 0x8a7a5f, 0.9); scene.add(hemi);
  var sun = new THREE.DirectionalLight(0xfff1d6, 2.4);
  sun.position.set(-7, 9, -6); sun.castShadow = true;
  sun.shadow.mapSize.set(1024, 1024); scene.add(sun);
  var lamp = new THREE.PointLight(0xffb45e, 0, 12, 1.6); lamp.position.set(1.6, 2.1, -1.4); scene.add(lamp);

  var cache = {};
  function mat(color, rough) {
    var k = color + '|' + (rough == null ? 0.85 : rough);
    if (!cache[k]) cache[k] = new THREE.MeshStandardMaterial({ color: color, roughness: rough == null ? 0.85 : rough, metalness: 0 });
    return cache[k];
  }
  function box(parent, w, h, d, color, x, y, z) {
    var m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat(color));
    m.position.set(x, y, z); m.castShadow = true; m.receiveShadow = true; parent.add(m); return m;
  }

  var room = new THREE.Group(); room.position.set(1.9, -0.4, 0); scene.add(room);
  /* Ink floor plan (canvas texture) that the room folds up from. */
  var pc = document.createElement('canvas'); pc.width = 640; pc.height = 448;
  var g = pc.getContext('2d');
  g.fillStyle = '#f3ead2'; g.fillRect(0, 0, 640, 448);
  g.strokeStyle = 'rgba(22,40,63,.35)'; g.lineWidth = 1;
  for (var x = 0; x <= 640; x += 32) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, 448); g.stroke(); }
  for (var y = 0; y <= 448; y += 32) { g.beginPath(); g.moveTo(0, y); g.lineTo(640, y); g.stroke(); }
  g.strokeStyle = '#16283f'; g.lineWidth = 5; g.strokeRect(24, 24, 592, 400);
  g.lineWidth = 3; g.strokeRect(400, 48, 180, 150); g.strokeRect(60, 290, 260, 90);
  g.fillStyle = '#16283f'; g.font = '700 26px Georgia'; g.fillText('FS AI STUDIO', 48, 70);
  g.fillStyle = '#c98a2d'; g.beginPath(); g.arc(540, 340, 26, 0, 7); g.fill();
  var planTex = new THREE.CanvasTexture(pc); planTex.colorSpace = THREE.SRGBColorSpace;
  var planMat = new THREE.MeshStandardMaterial({ map: planTex, roughness: 0.95, transparent: true });
  var plan = new THREE.Mesh(new THREE.PlaneGeometry(10, 7), planMat);
  plan.rotation.x = -Math.PI / 2; plan.receiveShadow = true; room.add(plan);
  var floor = box(room, 10, 0.12, 7, 0xc9a877, 0, -0.07, 0); floor.castShadow = false;

  /* Folding walls: pivots at the floor edges, rotate up with progress. */
  function wall(w, h, px, pz, axis) {
    var pivot = new THREE.Group(); pivot.position.set(px, 0, pz); room.add(pivot);
    var inner = new THREE.Group(); pivot.add(inner);
    var m = box(inner, axis === 'x' ? w : 0.14, h, axis === 'x' ? 0.14 : w, 0xf7ecd2, 0, h / 2, 0);
    m.material = mat(0xf7ecd2, 0.95);
    return { pivot: pivot, inner: inner, axis: axis };
  }
  var backWall = wall(10, 3.6, 0, -3.5, 'x');
  var leftWall = wall(7, 3.6, -5, 0, 'z');
  /* Window with sky on the back wall. */
  var skyMat = new THREE.MeshBasicMaterial({ color: 0xbfe0f2 });
  var sky = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 1.8), skyMat);
  sky.position.set(2.7, 2.1, 0.09); backWall.inner.add(sky);
  box(backWall.inner, 2.8, 0.1, 0.06, INK, 2.7, 3.05, 0.1);
  box(backWall.inner, 2.8, 0.1, 0.06, INK, 2.7, 1.15, 0.1);
  box(backWall.inner, 0.1, 2.0, 0.06, INK, 2.7, 2.1, 0.1);
  /* FS AI sign. */
  var sc = document.createElement('canvas'); sc.width = 512; sc.height = 160;
  var sg = sc.getContext('2d');
  sg.fillStyle = '#16283f'; sg.fillRect(0, 0, 512, 160);
  sg.fillStyle = '#fdf6e3'; sg.font = '700 74px Georgia'; sg.textAlign = 'center';
  sg.fillText('FS AI', 256, 88);
  sg.fillStyle = '#c98a2d'; sg.font = '700 25px Georgia';
  sg.fillText('ONE PLATFORM · MULTIPLE POSSIBILITIES', 256, 130);
  var signTex = new THREE.CanvasTexture(sc); signTex.colorSpace = THREE.SRGBColorSpace;
  var sign = new THREE.Mesh(new THREE.PlaneGeometry(3.4, 1.06), new THREE.MeshStandardMaterial({ map: signTex, roughness: 0.8 }));
  sign.position.set(-2.4, 2.5, 0.09); backWall.inner.add(sign);

  /* Furniture + eight division blocks on shelves. */
  var desk = new THREE.Group(); desk.position.set(1.4, 0, -1.6); room.add(desk);
  box(desk, 3.0, 0.12, 1.2, 0x8a5a1d, 0, 0.95, 0);
  [[-1.35, -0.45], [1.35, -0.45], [-1.35, 0.45], [1.35, 0.45]].forEach(function (p) { box(desk, 0.1, 0.95, 0.1, INK, p[0], 0.47, p[1]); });
  box(desk, 1.1, 0.7, 0.06, INK, -0.4, 1.45, -0.25);           /* monitor */
  box(desk, 1.0, 0.6, 0.02, 0xbfe0f2, -0.4, 1.45, -0.21);
  box(desk, 0.5, 0.05, 0.35, CREAM, 0.75, 1.04, 0.1);          /* notebook */
  var lampArm = box(desk, 0.07, 0.85, 0.07, AMBER, 1.25, 1.45, -0.3);
  lampArm.rotation.z = -0.35;
  var shade = new THREE.Mesh(new THREE.ConeGeometry(0.24, 0.3, 20), mat(AMBER, 0.6));
  shade.position.set(1.05, 1.92, -0.3); shade.castShadow = true; desk.add(shade);
  var bulbMat = new THREE.MeshBasicMaterial({ color: 0xffe2b0 });
  var bulb = new THREE.Mesh(new THREE.SphereGeometry(0.09, 14, 12), bulbMat);
  bulb.position.set(1.05, 1.8, -0.3); desk.add(bulb);

  var shelf = new THREE.Group(); shelf.position.set(-3.9, 0, -2.9); room.add(shelf);
  for (var lvl = 0; lvl < 3; lvl++) box(shelf, 2.6, 0.09, 0.55, 0x8a5a1d, 0, 0.5 + lvl * 0.85, 0);
  box(shelf, 0.09, 2.4, 0.55, 0x8a5a1d, -1.3, 1.2, 0);
  box(shelf, 0.09, 2.4, 0.55, 0x8a5a1d, 1.3, 1.2, 0);
  var blocks = [];
  DIV_COLORS.forEach(function (c, i) {
    var lvl2 = Math.floor(i / 4), col = i % 4;
    var b = box(shelf, 0.44, 0.62, 0.4, c, -0.9 + col * 0.6, 0.86 + lvl2 * 0.85, 0);
    blocks.push(b);
  });
  box(room, 2.2, 0.5, 0.9, 0x1e3a5c, -2.6, 0.25, 1.9);          /* sofa */
  box(room, 2.2, 0.7, 0.22, 0x1e3a5c, -2.6, 0.75, 2.3);
  box(room, 0.55, 0.55, 0.55, AMBER, -3.3, 0.62, 1.85);         /* cushion */
  var plant = new THREE.Group(); plant.position.set(4.2, 0, 2.4); room.add(plant);
  var pot = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.24, 0.5, 16), mat(0xe85d3d));
  pot.position.y = 0.25; pot.castShadow = true; plant.add(pot);
  for (var i2 = 0; i2 < 6; i2++) {
    var leaf = box(plant, 0.09, 0.9, 0.28, 0x2e7d4f, 0, 0.95, 0);
    leaf.rotation.z = (i2 - 2.5) * 0.28; leaf.rotation.y = i2 * 1.05;
  }

  function resize() {
    var w = canvas.clientWidth || window.innerWidth, h = canvas.clientHeight || window.innerHeight;
    renderer.setSize(w, h, false);
    camera.aspect = w / h; camera.updateProjectionMatrix();
  }
  window.addEventListener('resize', resize); resize();

  var visible = true;
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(function (es) { visible = es[0].isIntersecting; }).observe(root);
  }
  canvas.addEventListener('webglcontextlost', function (e) {
    e.preventDefault(); root.classList.remove('is-3d');
  });

  var start = performance.now(), shown = false;
  var sunDay = new THREE.Color(0xfff1d6), sunDusk = new THREE.Color(0xff9a4d);
  var skyDay = new THREE.Color(0xbfe0f2), skyNight = new THREE.Color(0x1b2c47);
  function frame(now) {
    requestAnimationFrame(frame);
    if (!visible || document.hidden) return;
    var t = (now - start) / 1000;
    var p = (window.__fsaiShowcase && window.__fsaiShowcase.progress) || 0;
    var fold = Math.min(1, Math.max(0, p * 3.2));               /* walls up early */
    var e = 1 - Math.pow(1 - fold, 3);
    backWall.pivot.rotation.x = (1 - e) * Math.PI / 2 * 0.96; backWall.pivot.visible = e > 0.03;
    leftWall.pivot.rotation.z = -(1 - e) * Math.PI / 2 * 0.96; leftWall.pivot.visible = e > 0.03;
    planMat.opacity = 1 - e * 0.85;
    blocks.forEach(function (b, i3) { b.position.y += Math.sin(t * 1.6 + i3) * 0.0006; });
    /* Morning -> night across the whole tour. */
    scene.background.copy(dayBg).lerp(nightBg, p);
    scene.fog.color.copy(scene.background);
    sun.intensity = 2.4 - p * 2.05;
    sun.color.copy(sunDay).lerp(sunDusk, Math.min(1, p * 1.4));
    sun.position.set(-7 + p * 13, 9 - p * 5.5, -6);
    hemi.intensity = 0.9 - p * 0.5;
    lamp.intensity = Math.max(0, p - 0.55) * 26;
    bulbMat.color.setHex(p > 0.6 ? 0xffc978 : 0xffe2b0);
    skyMat.color.copy(skyDay).lerp(skyNight, p);
    /* Slow dolly + gentle orbit; wider on desktop, tighter on phone. */
    var dist = isMobile ? 17.5 : 15.5 - p * 2.2;
    var ang = -0.32 + p * 0.55 + Math.sin(t * 0.12) * 0.03;
    camera.position.set(Math.sin(ang) * dist + 1.2, 6.4 - p * 1.6, Math.cos(ang) * dist);
    camera.lookAt(1.4, 0.9, -0.4);
    renderer.render(scene, camera);
    if (!shown) { shown = true; root.classList.add('is-3d'); }
  }
  requestAnimationFrame(frame);
})();
