/* FS AI showcase scene (lazy chunk). Restyled 2026-12-17 in the
   spirit of a cinematic neon 3D room (owner reference): one
   cozy evening studio/library, brightened 2026-12-17 after owner
   verdict the room was too dark to see on a phone, the eight divisions as labeled neon
   shelf zones, glowing round window over a night city, warm lamp,
   camera glides zone to zone with scroll progress. Original
   procedural scene — no copied assets. Pauses offscreen / hidden. */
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
  renderer.toneMappingExposure = 1.55;
  try {
    var dbg = renderer.getContext().getExtension('WEBGL_debug_renderer_info');
    var gpu = dbg ? String(renderer.getContext().getParameter(dbg.UNMASKED_RENDERER_WEBGL)) : '';
    if (/swiftshader|software|llvmpipe|basic render/i.test(gpu)) { renderer.setPixelRatio(1); renderer.shadowMap.enabled = false; }
  } catch (e) {}

  var DIVISIONS = [
    ['01', 'AUTOMOTIVE', '#38b6ff'], ['02', 'AI + TECH', '#2ee6a8'],
    ['03', 'GADGETS', '#ffb02e'], ['04', 'FINANCE', '#19d3c5'],
    ['05', 'TRAVEL', '#ff7a59'], ['06', 'TOOLS', '#b78bff'],
    ['07', 'HEALTH', '#ff5d8f'], ['08', 'LEARNING', '#ffd166']
  ];
  var scene = new THREE.Scene();
  scene.background = new THREE.Color(0x16233d);
  scene.fog = new THREE.Fog(0x16233d, 24, 55);
  var camera = new THREE.PerspectiveCamera(52, 1, 0.1, 120);

  /* ---- lights: bright evening mood, warm lamp, neon spill ---- */
  scene.add(new THREE.HemisphereLight(0x8fb4e8, 0x6b4a2e, 1.35));
  scene.add(new THREE.AmbientLight(0xffe0b8, 0.35));
  var moon = new THREE.DirectionalLight(0xbdd8ff, 1.5);
  moon.position.set(6, 8, -9); moon.castShadow = true;
  moon.shadow.mapSize.set(1024, 1024);
  moon.shadow.camera.left = -9; moon.shadow.camera.right = 9;
  moon.shadow.camera.top = 9; moon.shadow.camera.bottom = -9;
  scene.add(moon);
  var lampLight = new THREE.PointLight(0xffb45e, 55, 16, 1.9);
  lampLight.position.set(2.9, 2.15, -1.9); scene.add(lampLight);
  var neonLight = new THREE.PointLight(0xff4d9d, 30, 13, 2);
  neonLight.position.set(3.4, 3.5, -3.2); scene.add(neonLight);
  var cyanLight = new THREE.PointLight(0x2fd4ff, 20, 12, 2);
  cyanLight.position.set(-4.6, 2.6, 1.8); scene.add(cyanLight);

  var cache = {};
  function mat(color, rough) {
    var k = color + '|' + (rough == null ? 0.9 : rough);
    if (!cache[k]) cache[k] = new THREE.MeshStandardMaterial({ color: color, roughness: rough == null ? 0.9 : rough, metalness: 0 });
    return cache[k];
  }
  function box(parent, w, h, d, color, x, y, z) {
    var m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat(color));
    m.position.set(x, y, z); m.castShadow = true; m.receiveShadow = true; parent.add(m); return m;
  }
  /* Soft radial halo sprite — cheap neon bloom. */
  var haloTex = (function () {
    var c = document.createElement('canvas'); c.width = c.height = 128;
    var g = c.getContext('2d');
    var grad = g.createRadialGradient(64, 64, 2, 64, 64, 64);
    grad.addColorStop(0, 'rgba(255,255,255,.85)');
    grad.addColorStop(0.35, 'rgba(255,255,255,.28)');
    grad.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = grad; g.fillRect(0, 0, 128, 128);
    return new THREE.CanvasTexture(c);
  })();
  function halo(parent, color, size, x, y, z, opacity) {
    var s = new THREE.Sprite(new THREE.SpriteMaterial({
      map: haloTex, color: color, transparent: true,
      opacity: opacity == null ? 0.5 : opacity,
      blending: THREE.AdditiveBlending, depthWrite: false
    }));
    s.scale.set(size, size, 1); s.position.set(x, y, z); parent.add(s); return s;
  }
  function labelTexture(lines, color, w, h) {
    var c = document.createElement('canvas'); c.width = w || 512; c.height = h || 128;
    var g = c.getContext('2d');
    g.fillStyle = 'rgba(16,26,48,.94)'; g.fillRect(0, 0, c.width, c.height);
    g.strokeStyle = color; g.lineWidth = 6; g.strokeRect(6, 6, c.width - 12, c.height - 12);
    g.textAlign = 'center'; g.shadowColor = color; g.shadowBlur = 26;
    g.fillStyle = color;
    if (lines.length === 1) {
      g.font = '700 54px Arial, sans-serif';
      g.fillText(lines[0], c.width / 2, c.height / 2 + 19);
    } else {
      g.font = '700 30px Arial, sans-serif';
      g.fillText(lines[0], c.width / 2, 48);
      g.font = '700 46px Arial, sans-serif';
      g.fillText(lines[1], c.width / 2, 102);
    }
    var t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
  }

  var room = new THREE.Group(); scene.add(room);
  /* ---- shell: warm walls, wood floor ---- */
  var floor = box(room, 13, 0.14, 9, 0x8a6238, 0, -0.07, 0); floor.castShadow = false;
  for (var fx = -6; fx <= 6; fx += 1.3) box(room, 0.05, 0.02, 9, 0x6e4c2a, fx, 0.005, 0).castShadow = false;
  box(room, 13, 5, 0.18, 0x3d5578, 0, 2.5, -4.55).castShadow = false;   /* back */
  box(room, 0.18, 5, 9, 0x364e70, -6.55, 2.5, 0).castShadow = false;   /* left */
  box(room, 13, 0.16, 9, 0x2c3f5e, 0, 5.02, 0).castShadow = false;     /* ceiling */
  var rug = box(room, 5.6, 0.04, 3.6, 0x46639c, 0.4, 0.02, 0.7); rug.castShadow = false;
  box(room, 5.0, 0.045, 3.0, 0x5578b4, 0.4, 0.025, 0.7).castShadow = false;

  /* ---- night city texture (shared by windows) ---- */
  function cityTexture() {
    var c = document.createElement('canvas'); c.width = 640; c.height = 480;
    var g = c.getContext('2d');
    var grad = g.createLinearGradient(0, 0, 0, 480);
    grad.addColorStop(0, '#16294d'); grad.addColorStop(0.7, '#24406e'); grad.addColorStop(1, '#33548a');
    g.fillStyle = grad; g.fillRect(0, 0, 640, 480);
    g.fillStyle = '#f4ecd2'; g.beginPath(); g.arc(520, 84, 34, 0, 7); g.fill();
    halo2(g, 520, 84, 150, 'rgba(244,236,210,.55)');
    for (var s = 0; s < 130; s++) {
      g.fillStyle = 'rgba(255,255,255,' + (0.25 + Math.random() * 0.7) + ')';
      g.fillRect(Math.random() * 640, Math.random() * 240, 2, 2);
    }
    var bx = -10;
    while (bx < 650) {
      var bw = 46 + Math.random() * 70, bh = 130 + Math.random() * 230;
      g.fillStyle = '#1a2c4a'; g.fillRect(bx, 480 - bh, bw, bh);
      for (var wy = 480 - bh + 14; wy < 462; wy += 22) {
        for (var wx = bx + 8; wx < bx + bw - 10; wx += 18) {
          if (Math.random() < 0.78) {
            g.fillStyle = Math.random() < 0.8 ? 'rgba(255,214,140,1)' : 'rgba(170,230,255,1)';
            g.fillRect(wx, wy, 8, 11);
          }
        }
      }
      bx += bw + 6;
    }
    var t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
  }
  function halo2(g, x, y, r, color) {
    var grad = g.createRadialGradient(x, y, 2, x, y, r);
    grad.addColorStop(0, color); grad.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = grad; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill();
  }
  var city = cityTexture();

  /* Round glowing window on the back wall (reference motif). */
  var roundWin = new THREE.Mesh(new THREE.CircleGeometry(1.18, 40),
    new THREE.MeshBasicMaterial({ map: city }));
  roundWin.position.set(4.35, 2.95, -4.44); room.add(roundWin);
  var ring = new THREE.Mesh(new THREE.TorusGeometry(1.2, 0.055, 12, 48), mat(0xc98a2d, 0.55));
  ring.position.copy(roundWin.position); room.add(ring);
  box(room, 0.06, 2.36, 0.05, 0xc98a2d, 4.35, 2.95, -4.42);
  box(room, 2.36, 0.06, 0.05, 0xc98a2d, 4.35, 2.95, -4.42);
  halo(room, 0x7fb8ff, 5.4, 4.35, 2.95, -4.1, 0.5);
  /* Rectangular city window on the left wall. */
  var rectWin = new THREE.Mesh(new THREE.PlaneGeometry(2.5, 1.9),
    new THREE.MeshBasicMaterial({ map: city }));
  rectWin.rotation.y = Math.PI / 2; rectWin.position.set(-6.44, 3.0, 3.1); room.add(rectWin);
  box(room, 0.07, 2.06, 2.66, 0xc98a2d, -6.46, 3.0, 3.1);
  rectWin.position.x = -6.41;
  halo(room, 0x7fb8ff, 4.4, -6.0, 3.0, 3.1, 0.42);

  /* ---- eight division zones: neon-labeled shelf bays ---- */
  var BOOK_COLORS = [0xd8544a, 0x3d9bc4, 0xe8a83d, 0x4fae6b, 0x9570c4, 0xd8c49a, 0x4d6f9e, 0xd07c4d, 0x9a8a6e, 0xc24a6e];
  var seed = 7;
  function rnd() { seed = (seed * 16807) % 2147483647; return seed / 2147483647; }
  function shelfBay(div) {
    var bay = new THREE.Group();
    var W = 1.42, H = 3.3, D = 0.42;
    box(bay, W, H, 0.06, 0x5a4230, 0, H / 2, -D / 2).castShadow = false;
    box(bay, 0.07, H, D, 0x9a6c3c, -W / 2, H / 2, 0);
    box(bay, 0.07, H, D, 0x9a6c3c, W / 2, H / 2, 0);
    box(bay, W + 0.1, 0.09, D + 0.06, 0x9a6c3c, 0, H + 0.02, 0);
    box(bay, W + 0.1, 0.14, D + 0.06, 0x9a6c3c, 0, 0.07, 0);
    for (var lvl = 0; lvl < 4; lvl++) {
      var sy = 0.32 + lvl * 0.72;
      box(bay, W, 0.06, D, 0xac7c46, 0, sy, 0);
      var bx2 = -W / 2 + 0.12;
      while (bx2 < W / 2 - 0.16) {
        var bw2 = 0.07 + rnd() * 0.07, bh2 = 0.4 + rnd() * 0.2;
        if (rnd() < 0.12) { bx2 += 0.16; continue; }
        var book = box(bay, bw2, bh2, 0.3, BOOK_COLORS[Math.floor(rnd() * BOOK_COLORS.length)],
          bx2 + bw2 / 2, sy + 0.03 + bh2 / 2, 0.01);
        book.castShadow = false;
        bx2 += bw2 + 0.015;
      }
    }
    /* Neon zone sign above the bay. */
    var sign = new THREE.Mesh(new THREE.PlaneGeometry(1.34, 0.34),
      new THREE.MeshBasicMaterial({ map: labelTexture(['ZONE ' + div[0], div[1]], div[2]), transparent: false }));
    sign.position.set(0, H + 0.34, 0.05); bay.add(sign);
    halo(bay, new THREE.Color(div[2]).getHex(), 2.6, 0, H + 0.34, 0.22, 0.55);
    /* Small glowing cube in the division color on the top shelf. */
    var cube = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.2, 0.2),
      new THREE.MeshBasicMaterial({ color: div[2] }));
    cube.position.set(W / 2 - 0.24, 0.32 + 3 * 0.72 + 0.16, 0.05); bay.add(cube);
    bay.userData.cube = cube;
    return bay;
  }
  var bays = [];
  DIVISIONS.forEach(function (div, i) {
    var bay = shelfBay(div);
    if (i < 4) { /* back wall, left to right */
      bay.position.set(-5.15 + i * 1.56, 0, -4.18);
    } else {     /* left wall, front to back */
      bay.rotation.y = Math.PI / 2;
      bay.position.set(-6.18, 0, 1.55 - (i - 4) * 1.56);
    }
    room.add(bay); bays.push(bay);
  });
  /* Generous invisible tap targets over each bay (sign + shelves)
     for zone click raycasting — bigger than the visible bay so
     thumbs land easily. */
  var hitBoxes = [];
  bays.forEach(function (bay, i) {
    var hit = new THREE.Mesh(new THREE.BoxGeometry(1.7, 4.1, 1.1),
      new THREE.MeshBasicMaterial({ visible: false }));
    hit.position.set(0, 1.95, 0.25);
    hit.userData.zone = i;
    bay.add(hit); hitBoxes.push(hit);
  });
  /* Camera view per zone (close-up flight target). */
  var ZONE_VIEWS = DIVISIONS.map(function (div, i) {
    if (i < 4) { var x = -5.15 + i * 1.56; return { p: [x + 0.55, 2.25, 0.7], l: [x, 1.95, -4.2] }; }
    var z = 1.55 - (i - 4) * 1.56; return { p: [-2.5, 2.25, z + 0.75], l: [-6.2, 1.95, z] };
  });

  /* ---- desk, monitor glow, lamp, chair ---- */
  var desk = new THREE.Group(); desk.position.set(2.7, 0, -2.7); room.add(desk);
  box(desk, 3.1, 0.12, 1.25, 0xac7c46, 0, 0.98, 0);
  [[-1.42, -0.48], [1.42, -0.48], [-1.42, 0.48], [1.42, 0.48]].forEach(function (p) {
    box(desk, 0.1, 0.98, 0.1, 0x4a5264, p[0], 0.49, p[1]);
  });
  box(desk, 1.35, 0.82, 0.06, 0x2c3444, -0.55, 1.55, -0.3);
  var screen = new THREE.Mesh(new THREE.PlaneGeometry(1.24, 0.72),
    new THREE.MeshBasicMaterial({ map: labelTexture(['FS AI'], '#2fd4ff', 512, 300) }));
  screen.position.set(-0.55, 1.55, -0.26); desk.add(screen);
  halo(desk, 0x2fd4ff, 2.6, -0.55, 1.55, -0.05, 0.45);
  box(desk, 0.85, 0.05, 0.34, 0x4a5264, -0.5, 1.07, 0.22);       /* keyboard */
  box(desk, 0.55, 0.06, 0.4, 0xf3ead2, 0.62, 1.07, 0.18);        /* notebook */
  var arm = box(desk, 0.07, 0.95, 0.07, 0xc98a2d, 1.32, 1.5, -0.32); arm.rotation.z = -0.32;
  var shade = new THREE.Mesh(new THREE.ConeGeometry(0.27, 0.34, 20), mat(0xc98a2d, 0.5));
  shade.position.set(1.08, 2.02, -0.32); shade.castShadow = true; desk.add(shade);
  var bulb = new THREE.Mesh(new THREE.SphereGeometry(0.1, 14, 12),
    new THREE.MeshBasicMaterial({ color: 0xffd9a0 }));
  bulb.position.set(1.08, 1.9, -0.32); desk.add(bulb);
  halo(desk, 0xffb45e, 3.2, 1.08, 1.9, -0.1, 0.65);
  box(desk, 0.62, 0.09, 0.58, 0x46639c, -0.5, 0.58, 0.95);       /* chair seat */
  box(desk, 0.62, 0.85, 0.09, 0x46639c, -0.5, 1.05, 1.22);
  box(desk, 0.09, 0.58, 0.09, 0x4a5264, -0.5, 0.29, 0.95);

  /* Neon FS AI sign above the desk (original wording = site name). */
  var neon = new THREE.Mesh(new THREE.PlaneGeometry(2.5, 0.62),
    new THREE.MeshBasicMaterial({ map: labelTexture(['FS AI'], '#ff4d9d', 640, 160), transparent: true }));
  neon.position.set(2.55, 3.95, -4.42); room.add(neon);
  var neonHalo = halo(room, 0xff4d9d, 5.2, 2.55, 3.95, -4.05, 0.55);

  /* ---- sofa bed, cushions, bonsai, floor lamp, string lights ---- */
  var sofa = new THREE.Group(); sofa.position.set(3.6, 0, 1.9); sofa.rotation.y = -0.5; room.add(sofa);
  box(sofa, 2.7, 0.5, 1.15, 0x5d7fb8, 0, 0.32, 0);
  box(sofa, 2.7, 0.85, 0.24, 0x5d7fb8, 0, 0.85, 0.5);
  box(sofa, 0.28, 0.72, 1.15, 0x4f6fa8, -1.35, 0.6, 0);
  box(sofa, 0.28, 0.72, 1.15, 0x4f6fa8, 1.35, 0.6, 0);
  box(sofa, 0.55, 0.55, 0.16, 0xc98a2d, -0.85, 0.78, 0.32).rotation.x = -0.25;
  box(sofa, 0.55, 0.55, 0.16, 0x2ee6a8, 0.75, 0.78, 0.32).rotation.x = -0.25;
  box(sofa, 1.5, 0.1, 0.95, 0xc24a6e, 0.45, 0.6, -0.05);          /* throw */
  var bonsai = new THREE.Group(); bonsai.position.set(5.5, 0, -0.6); room.add(bonsai);
  box(bonsai, 0.7, 0.85, 0.7, 0x9a6c3c, 0, 0.42, 0);
  var pot = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.26, 0.26, 14), mat(0xb86a48));
  pot.position.y = 0.98; pot.castShadow = true; bonsai.add(pot);
  var trunk = box(bonsai, 0.11, 0.55, 0.11, 0x8a6238, 0, 1.32, 0); trunk.rotation.z = 0.22;
  [[0, 1.78, 0, 0.52], [-0.34, 1.6, 0.1, 0.38], [0.36, 1.66, -0.08, 0.42]].forEach(function (p) {
    var blob = new THREE.Mesh(new THREE.SphereGeometry(p[3], 14, 12), mat(0x3f9e68, 1));
    blob.position.set(p[0], p[1], p[2]); blob.scale.y = 0.72; blob.castShadow = true; bonsai.add(blob);
  });
  var flamp = new THREE.Group(); flamp.position.set(5.7, 0, 2.9); room.add(flamp);
  box(flamp, 0.07, 1.85, 0.07, 0x4a5264, 0, 0.92, 0);
  var fshade = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.38, 0.5, 18, 1, true),
    new THREE.MeshBasicMaterial({ color: 0xffc978, side: THREE.DoubleSide }));
  fshade.position.y = 1.95; flamp.add(fshade);
  halo(flamp, 0xffb45e, 3.0, 0, 1.95, 0, 0.65);
  var floorLight = new THREE.PointLight(0xffc978, 24, 11, 2);
  floorLight.position.set(5.7, 1.95, 2.9); scene.add(floorLight);
  /* String lights along the back wall. */
  var bulbGeo = new THREE.SphereGeometry(0.06, 8, 8);
  var stringMat = new THREE.MeshBasicMaterial({ color: 0xffd9a0 });
  for (var si = 0; si <= 22; si++) {
    var sx = -5.8 + si * 0.53;
    var sy = 4.55 - Math.abs(Math.sin(si * 0.9)) * 0.28;
    var sb = new THREE.Mesh(bulbGeo, stringMat);
    sb.position.set(sx, sy, -4.3); room.add(sb);
    if (si % 3 === 0) halo(room, 0xffc978, 0.8, sx, sy, -4.15, 0.5);
  }

  /* ---- camera tour: one stop per card ---- */
  var STOPS = [
    { p: [7.0, 3.5, 8.8], l: [-0.7, 1.7, -1.6] },   /* overview */
    { p: [-1.5, 2.3, 3.2], l: [-4.6, 2.0, -4.2] },  /* zones 01-02 */
    { p: [1.9, 2.3, 3.0], l: [-1.7, 2.0, -4.2] },   /* zones 03-04 */
    { p: [2.0, 2.4, 2.2], l: [-6.2, 2.0, 0.9] },    /* zones 05-06 */
    { p: [2.4, 2.4, -0.4], l: [-6.2, 2.0, -2.2] },  /* zones 07-08 */
    { p: [7.9, 4.1, 9.8], l: [-0.5, 1.5, -1.3] }    /* night wide */
  ];
  function smooth(a, b, t) { t = t * t * (3 - 2 * t); return a + (b - a) * t; }

  /* ---- interaction: drag orbit + zone click + pinch/ctrl zoom ----
     Priority: user interaction > scroll > auto tour (idle resume).
     touch-action pan-y keeps vertical page scroll on mobile;
     horizontal drag orbits. */
  var S = window.__fsaiShowcase || (window.__fsaiShowcase = { progress: 0, stop: 0, mode: 'auto', zone: -1, lastInteract: 0, focusAt: 0 });
  var CENTER = new THREE.Vector3(-0.7, 1.7, -1.6);
  var orbit = { yaw: 0, pitch: 0, radius: 1, active: false };
  var pointers = {};
  var downAt = 0, downX = 0, downY = 0, moved = 0, pinchD = 0;
  canvas.style.touchAction = 'pan-y';
  function interact(mode) {
    S.mode = mode;
    S.lastInteract = performance.now();
  }
  canvas.addEventListener('pointerdown', function (e) {
    pointers[e.pointerId] = { x: e.clientX, y: e.clientY };
    if (Object.keys(pointers).length === 1) {
      downAt = performance.now(); downX = e.clientX; downY = e.clientY; moved = 0;
      orbit.active = true;
      /* Orbit from wherever the camera is now — no jump. */
      orbit.baseOff = curP.clone().sub(CENTER);
      orbit.baseLook = curL.clone();
      orbit.yaw = 0; orbit.pitch = 0; orbit.radius = 1;
      interact('orbit');
    } else if (Object.keys(pointers).length === 2) {
      var pts = Object.values(pointers);
      pinchD = Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y);
      moved = 99; /* pinch is never a tap */
    }
  });
  window.addEventListener('pointermove', function (e) {
    var prev = pointers[e.pointerId];
    if (!prev) return;
    var dx = e.clientX - prev.x, dy = e.clientY - prev.y;
    pointers[e.pointerId] = { x: e.clientX, y: e.clientY };
    moved += Math.abs(dx) + Math.abs(dy);
    if (Object.keys(pointers).length === 2) {
      var pts = Object.values(pointers);
      var d = Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y);
      if (pinchD > 0) orbit.radius = Math.max(0.62, Math.min(1.35, orbit.radius * pinchD / d));
      pinchD = d;
      interact('orbit');
      return;
    }
    if (!orbit.active) return;
    /* Orbit limits: never under the floor or through the walls. */
    orbit.yaw = Math.max(-0.85, Math.min(0.85, orbit.yaw - dx * 0.005));
    orbit.pitch = Math.max(-0.32, Math.min(0.42, orbit.pitch + dy * 0.0035));
    if (moved > 6) interact('orbit');
  }, { passive: true });
  function endPointer(e) {
    var wasDown = !!pointers[e.pointerId];
    delete pointers[e.pointerId];
    if (Object.keys(pointers).length === 0) orbit.active = false;
    if (!wasDown) return;
    /* Tap (short, near-still) = zone click via raycast. */
    if (moved < 8 && performance.now() - downAt < 450 && e.target === canvas) {
      var rect = canvas.getBoundingClientRect();
      var ndc = new THREE.Vector2(
        ((e.clientX - rect.left) / rect.width) * 2 - 1,
        -((e.clientY - rect.top) / rect.height) * 2 + 1);
      var ray = new THREE.Raycaster();
      ray.setFromCamera(ndc, camera);
      var hits = ray.intersectObjects(hitBoxes, false);
      if (hits.length && S.setZone) S.setZone(hits[0].object.userData.zone);
    }
    S.lastInteract = performance.now();
  }
  window.addEventListener('pointerup', endPointer);
  window.addEventListener('pointercancel', endPointer);
  /* Wheel zoom only with ctrl (plain wheel keeps scrolling the page). */
  canvas.addEventListener('wheel', function (e) {
    if (!e.ctrlKey) return;
    e.preventDefault();
    orbit.radius = Math.max(0.62, Math.min(1.35, orbit.radius * (e.deltaY > 0 ? 1.07 : 0.93)));
    interact('orbit');
  }, { passive: false });

  function resize() {
    var w = canvas.clientWidth || window.innerWidth, h = canvas.clientHeight || window.innerHeight;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.fov = camera.aspect < 0.8 ? 66 : camera.aspect < 1.2 ? 58 : 52;
    camera.updateProjectionMatrix();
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
  var curP = new THREE.Vector3().fromArray(STOPS[0].p);
  var curL = new THREE.Vector3().fromArray(STOPS[0].l);
  /* Auto tour: slow ping-pong through the stops (~7s per stop).
     Resumes after IDLE_MS without interaction; phase re-syncs to
     wherever scroll/focus/orbit left the camera so it never jumps. */
  var IDLE_MS = 5000, FOCUS_IDLE_MS = 9000;
  var autoPhase = 0, autoDir = 1, lastNow = performance.now();
  function stopView(p) {
    var seg = Math.min(STOPS.length - 2, Math.floor(p * (STOPS.length - 1)));
    var local = Math.min(1, Math.max(0, p * (STOPS.length - 1) - seg));
    var a = STOPS[seg], b = STOPS[seg + 1];
    return {
      p: [smooth(a.p[0], b.p[0], local), smooth(a.p[1], b.p[1], local), smooth(a.p[2], b.p[2], local)],
      l: [smooth(a.l[0], b.l[0], local), smooth(a.l[1], b.l[1], local), smooth(a.l[2], b.l[2], local)],
      stop: Math.min(STOPS.length - 1, Math.round(p * (STOPS.length - 1)))
    };
  }
  function frame(now) {
    requestAnimationFrame(frame);
    var dt = Math.min(0.25, (now - lastNow) / 1000);
    lastNow = now;
    if (!visible || document.hidden) return;
    var t = (now - start) / 1000;
    var p = S.progress || 0;
    /* Idle resume: any mode falls back to the auto tour. */
    if (S.mode !== 'auto' && !orbit.active &&
        now - S.lastInteract > (S.mode === 'focus' ? FOCUS_IDLE_MS : IDLE_MS)) {
      S.mode = 'auto';
      autoPhase = S.zone >= 0
        ? (S.zone < 2 ? 0.2 : S.zone < 4 ? 0.4 : S.zone < 6 ? 0.6 : 0.8)
        : p;
      autoDir = autoPhase > 0.85 ? -1 : 1;
      orbit.yaw = 0; orbit.pitch = 0; orbit.radius = 1;
    }
    var view, ease = 0.055;
    if (S.mode === 'focus' && S.zone >= 0) {
      view = ZONE_VIEWS[S.zone];
      ease = 0.045; /* smooth flight, then hold */
    } else if (S.mode === 'orbit' && orbit.baseOff) {
      /* Orbit around the room centre from the grab point. */
      var off = orbit.baseOff.clone();
      off.applyAxisAngle(new THREE.Vector3(0, 1, 0), orbit.yaw);
      var right = new THREE.Vector3().crossVectors(off, new THREE.Vector3(0, 1, 0)).normalize();
      off.applyAxisAngle(right, orbit.pitch);
      off.multiplyScalar(orbit.radius);
      /* Hard room bounds: camera never enters a wall or the floor. */
      view = {
        p: [
          Math.max(-5.4, Math.min(6.3, CENTER.x + off.x)),
          Math.max(0.7, Math.min(4.4, CENTER.y + off.y)),
          Math.max(-3.4, Math.min(9.8, CENTER.z + off.z))
        ],
        l: [orbit.baseLook.x, orbit.baseLook.y, orbit.baseLook.z]
      };
      ease = 0.16; /* responsive while dragging */
    } else if (S.mode === 'scroll') {
      view = stopView(p);
    } else {
      /* Auto tour glide; card follows the nearest stop. */
      autoPhase += autoDir * dt / 36;
      if (autoPhase >= 1) { autoPhase = 1; autoDir = -1; }
      if (autoPhase <= 0) { autoPhase = 0; autoDir = 1; }
      view = stopView(autoPhase);
      if (S.setStop && view.stop !== S.stop) S.setStop(view.stop);
      ease = 0.035;
    }
    var pull = camera.aspect < 0.8 ? 1.32 : camera.aspect < 1.2 ? 1.14 : 1;
    var tx = view.p[0] * (S.mode === 'focus' ? 1 : pull);
    var ty = view.p[1];
    var tz = view.p[2] * (S.mode === 'focus' ? 1 : pull);
    var lx = view.l[0], ly = view.l[1], lz = view.l[2];
    /* Gentle idle sway outside direct manipulation. */
    if (S.mode === 'auto' || S.mode === 'scroll') {
      tx += Math.sin(t * 0.24) * 0.16;
      ty += Math.sin(t * 0.18) * 0.08;
    }
    /* Frame-rate independent easing (slow phones keep real time). */
    var k = 1 - Math.pow(1 - ease, Math.max(0.2, dt * 60));
    curP.x += (tx - curP.x) * k;
    curP.y += (ty - curP.y) * k;
    curP.z += (tz - curP.z) * k;
    curL.x += (lx - curL.x) * k;
    curL.y += (ly - curL.y) * k;
    curL.z += (lz - curL.z) * k;
    camera.position.copy(curP);
    camera.lookAt(curL);
    /* Living light: neon breathes, lamp warms up toward the end. */
    var pulse = 0.92 + Math.sin(t * 2.1) * 0.08;
    neonLight.intensity = 30 * pulse;
    neonHalo.material.opacity = 0.55 * pulse;
    lampLight.intensity = 48 + p * 20 + Math.sin(t * 7.3) * 0.7;
    bays.forEach(function (bay, i) {
      var cube = bay.userData.cube;
      cube.rotation.y = t * 0.7 + i;
      cube.position.y = 0.32 + 3 * 0.72 + 0.16 + Math.sin(t * 1.5 + i * 1.3) * 0.035;
    });
    renderer.render(scene, camera);
    if (!shown) { shown = true; root.classList.add('is-3d'); }
  }
  requestAnimationFrame(frame);
})();
