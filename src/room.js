import * as THREE from 'three';
import { icon } from './icons.js';

const SCREEN_MODES = ['Code IDE', '3D Wireframe', 'Audio Synth'];
const LIGHTING_MOODS = {
  warm:     { bg: 0x17191e, strip: 0xffb16b, stripEmissive: 0xff8738, fill: 0xffb979, lamp: 0xffaa61, sun: 0xffe5cb },
  cyber:    { bg: 0x0e111b, strip: 0x6ce5ff, stripEmissive: 0x38bdf8, fill: 0x8b5cf6, lamp: 0x7dd3fc, sun: 0xc4b5fd },
  midnight: { bg: 0x0c0d10, strip: 0x5ce0a8, stripEmissive: 0x10b981, fill: 0x34d399, lamp: 0xfde68a, sun: 0x93c5fd },
};

export function mountRoom(root) {
  root.innerHTML = `<div class="room-view"><canvas class="room-canvas" tabindex="0" aria-label="3D bedroom. Drag to look around and use W A S D to move in first person."></canvas>
    <div class="room-toolbar">
      <div class="room-toolbar-group">
        <div class="room-modes"><button data-view="third" aria-pressed="true">Third person</button><button data-view="first" aria-pressed="false">First person</button></div>
        <div class="room-moods" role="group" aria-label="Room lighting mood">
          <button data-mood="warm" aria-pressed="true">Warm</button>
          <button data-mood="cyber" aria-pressed="false">Cyber</button>
          <button data-mood="midnight" aria-pressed="false">Emerald</button>
        </div>
      </div>
      <div class="room-toolbar-group">
        <div class="room-presets" role="group" aria-label="Camera focus presets">
          <button data-preset="overview">Overview</button>
          <button data-preset="desk">Desk</button>
          <button data-preset="camera">Gear</button>
          <button data-preset="bed">Bed</button>
          <button data-preset="window">Window</button>
        </div>
        <button class="room-reset" title="Reset camera">${icon('rotate', 17)} Reset</button>
      </div>
    </div>
    <div class="room-info"><span class="micro">OBJECT INSPECTION</span><strong>Select an object</strong><p>Click the desk, monitor, lamp, camera rig, chair, bed, shelf, or window to interact with it.</p><button class="object-action" hidden></button></div>
    <div class="room-hint">Drag to look · Click objects to interact · W A S D to move · Scroll to zoom</div>
    <div class="room-pad" aria-label="Movement controls"><button data-move="w" aria-label="Move forward">↑</button><button data-move="a" aria-label="Move left">←</button><button data-move="s" aria-label="Move backward">↓</button><button data-move="d" aria-label="Move right">→</button></div>
  </div>`;

  const canvas = root.querySelector('canvas');
  const view = root.querySelector('.room-view');
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: false });
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 1.5));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(LIGHTING_MOODS.warm.bg);
  const camera = new THREE.PerspectiveCamera(44, 1, 0.05, 80);
  const materials = new Map();
  const objects = [];

  function mat(color, options = {}) {
    const key = color + JSON.stringify(options);
    if (!materials.has(key)) materials.set(key, new THREE.MeshStandardMaterial({ color, roughness: 0.72, ...options }));
    return materials.get(key);
  }
  function mesh(geometry, material, x, y, z, parent = scene) {
    const m = new THREE.Mesh(geometry, material);
    m.position.set(x, y, z);
    m.castShadow = true;
    m.receiveShadow = true;
    parent.add(m);
    return m;
  }
  function box(x, y, z, a, b, c, material, parent = scene) {
    return mesh(new THREE.BoxGeometry(a, b, c), material, x, y, z, parent);
  }
  function softBox(x, y, z, w, h, d, r, material, parent = scene) {
    const b = Math.min(r / 3, h / 4), a = w / 2 - b, c = d / 2 - b, q = Math.min(r, a, c);
    const s = new THREE.Shape();
    s.moveTo(-a + q, -c); s.lineTo(a - q, -c); s.quadraticCurveTo(a, -c, a, -c + q);
    s.lineTo(a, c - q); s.quadraticCurveTo(a, c, a - q, c); s.lineTo(-a + q, c);
    s.quadraticCurveTo(-a, c, -a, c - q); s.lineTo(-a, -c + q); s.quadraticCurveTo(-a, -c, -a + q, -c);
    const g = new THREE.ExtrudeGeometry(s, { depth: h - 2 * b, bevelEnabled: true, bevelThickness: b, bevelSize: b, bevelSegments: 3, curveSegments: 5 });
    g.translate(0, 0, -(h - 2 * b) / 2);
    g.rotateX(-Math.PI / 2);
    return mesh(g, material, x, y, z, parent);
  }
  function group(name, description, actionLabel = '', actionHandler = null) {
    const g = new THREE.Group();
    g.userData.inspect = { name, description, actionLabel, actionHandler };
    scene.add(g);
    objects.push(g);
    return g;
  }

  const wall = mat(0x71675c);
  const side = mat(0x625b53);
  const floor = mat(0x44372c);
  const wood = mat(0x85583b);
  const woodDark = mat(0x503723);
  const metal = mat(0x25282a, { metalness: 0.55, roughness: 0.36 });
  const fabric = mat(0x82786c);
  const linen = mat(0xb3a799);
  const black = mat(0x191b1d);
  const stripMat = new THREE.MeshStandardMaterial({ color: 0xffb16b, emissive: 0xff8738, emissiveIntensity: 2.1, roughness: 0.3 });
  const lampShadeMat = new THREE.MeshStandardMaterial({ color: 0xffb16b, emissive: 0xff8738, emissiveIntensity: 2.0, roughness: 0.3 });

  // Procedural wood grain
  const grain = document.createElement('canvas');
  grain.width = grain.height = 256;
  const gc = grain.getContext('2d');
  gc.fillStyle = '#e4ded5';
  gc.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 180; i++) {
    gc.strokeStyle = i % 3 ? '#b9a48e42' : '#fff4df68';
    gc.lineWidth = 0.5 + (i % 4) * 0.23;
    gc.beginPath();
    gc.moveTo(i * 1.5 - 8, 0);
    gc.bezierCurveTo(i * 1.5 + Math.sin(i) * 7, 80, i * 1.5 - Math.cos(i) * 6, 180, i * 1.5 - 8, 256);
    gc.stroke();
  }
  const grainMap = new THREE.CanvasTexture(grain);
  grainMap.colorSpace = THREE.SRGBColorSpace;
  wood.map = grainMap;
  woodDark.map = grainMap;

  const planks = [0x514034, 0x4a392e, 0x554235, 0x4c3c30].map(c => {
    const m = mat(c);
    m.map = grainMap;
    return m;
  });
  box(0, -0.12, 0, 8.2, 0.24, 6.5, floor);
  for (let i = 0; i < 22; i++) {
    const x = -3.82 + i * 0.364;
    box(x, 0.005, 0, 0.354, 0.018, 6.35, planks[i % 4]);
  }
  box(0, 1.7, -3.25, 8.2, 3.4, 0.16, wall);
  box(-4.05, 1.7, 0, 0.16, 3.4, 6.5, side);
  const rightWall = box(4.05, 1.7, 0, 0.16, 3.4, 6.5, side);
  box(0, 0.12, -3.13, 8, 0.2, 0.08, woodDark);
  box(-3.94, 0.12, 0, 0.08, 0.2, 6.3, woodDark);
  box(0, 3.3, -3.12, 8, 0.04, 0.045, stripMat);
  box(-3.94, 3.3, 0, 0.04, 0.04, 6.3, stripMat);

  // Window with animated rain mode
  let rainActive = false;
  const win = group('Window', 'A wide window framing the night skyline beyond the room.', 'Toggle rain outside', () => {
    rainActive = !rainActive;
    rainGroup.visible = rainActive;
    return rainActive ? 'Clear night sky' : 'Toggle rain outside';
  });
  box(-2.65, 2.24, -3.13, 2.15, 1.62, 0.1, metal, win);
  box(-2.65, 2.24, -3.06, 1.99, 1.46, 0.025, mat(0x202e3c, { emissive: 0x182531, emissiveIntensity: 0.55 }), win);
  for (let i = 0; i < 13; i++) {
    const h = 0.16 + ((i * 37) % 11) / 11 * 0.64;
    const x = -3.57 + i * 0.15;
    box(x, 1.53 + h / 2, -3.035, 0.12, h, 0.015, mat(0x29323b), win);
    for (let j = 0; j < 3; j++) if ((i + j) % 3 !== 0) box(x, 1.65 + j * 0.14, -3.022, 0.035, 0.025, 0.012, stripMat, win);
  }
  box(-2.65, 2.24, -3.0, 0.035, 1.48, 0.04, metal, win);
  box(-2.65, 1.43, -3.03, 2.28, 0.08, 0.22, wood, win);

  const rainGroup = new THREE.Group();
  rainGroup.visible = false;
  win.add(rainGroup);
  const rainDrops = [];
  const rainMat = new THREE.MeshBasicMaterial({ color: 0x9bd7ff, transparent: true, opacity: 0.6 });
  const rainGeo = new THREE.BoxGeometry(0.012, 0.13, 0.01);
  for (let i = 0; i < 28; i++) {
    const drop = new THREE.Mesh(rainGeo, rainMat);
    drop.position.set(-3.55 + (i % 14) * 0.135, 1.6 + ((i * 0.37) % 1.3), -3.01);
    rainGroup.add(drop);
    rainDrops.push(drop);
  }

  // Workstation + Live animated CanvasTexture monitor
  let screenMode = 0;
  const desk = group('Workstation', 'A desk with a live interactive monitor, keyboard, and glowing PC rig.', () => `Switch screen (${SCREEN_MODES[(screenMode + 1) % SCREEN_MODES.length]})`, () => {
    screenMode = (screenMode + 1) % SCREEN_MODES.length;
    drawMonitor(performance.now());
    return `Switch screen (${SCREEN_MODES[(screenMode + 1) % SCREEN_MODES.length]})`;
  });
  box(0.8, 0.88, -2.45, 2.7, 0.12, 1.08, wood, desk);
  for (const x of [-0.38, 1.98]) for (const z of [-2.85, -2.04]) box(x, 0.43, z, 0.09, 0.86, 0.09, metal, desk);
  box(0.7, 0.99, -2.72, 0.5, 0.06, 0.32, metal, desk);
  box(0.7, 1.22, -2.72, 0.08, 0.43, 0.08, metal, desk);
  box(0.7, 1.65, -2.72, 1.33, 0.79, 0.1, black, desk);

  const screen = document.createElement('canvas');
  screen.width = 512;
  screen.height = 288;
  const sc = screen.getContext('2d');
  const screenTex = new THREE.CanvasTexture(screen);
  screenTex.colorSpace = THREE.SRGBColorSpace;
  const screenMat = new THREE.MeshBasicMaterial({ map: screenTex, toneMapped: false });
  box(0.7, 1.65, -2.66, 1.21, 0.67, 0.012, screenMat, desk);

  function drawMonitor(t) {
    sc.fillStyle = '#151c20';
    sc.fillRect(0, 0, 512, 288);
    sc.fillStyle = '#2b363b';
    sc.fillRect(0, 0, 512, 26);
    sc.fillStyle = '#e7a477';
    sc.fillRect(14, 9, 8, 8);
    sc.fillStyle = '#a7a198';
    sc.font = 'bold 12px monospace';
    sc.fillText(`RAMA STUDIO — ${SCREEN_MODES[screenMode].toUpperCase()}`, 34, 17);

    if (screenMode === 0) {
      sc.fillStyle = '#222b30';
      sc.fillRect(0, 26, 74, 262);
      const pulseLine = Math.floor((t * 0.004) % 13);
      for (let i = 0; i < 13; i++) {
        sc.fillStyle = i === pulseLine ? '#f3bd94' : i % 4 === 0 ? '#d69768' : '#69817f';
        sc.fillRect(94 + (i % 3) * 14, 46 + i * 17, 55 + ((i * 53) % 240), 5);
      }
    } else if (screenMode === 1) {
      const cx = 256, cy = 156, r = 68;
      sc.strokeStyle = '#6ce5ff';
      sc.lineWidth = 2;
      sc.beginPath();
      const angle = t * 0.0018;
      for (let i = 0; i < 6; i++) {
        const a = angle + (i * Math.PI) / 3;
        const x = cx + Math.cos(a) * r;
        const y = cy + Math.sin(a) * r * 0.65;
        if (i === 0) sc.moveTo(x, y);
        else sc.lineTo(x, y);
      }
      sc.closePath();
      sc.stroke();
      sc.strokeStyle = '#e7a477';
      sc.strokeRect(cx - 42, cy - 42, 84, 84);
    } else {
      for (let i = 0; i < 24; i++) {
        const h = 24 + Math.abs(Math.sin(t * 0.006 + i * 0.45)) * 130;
        sc.fillStyle = i % 2 ? '#e7a477' : '#6ce5ff';
        sc.fillRect(46 + i * 18, 240 - h, 10, h);
      }
    }
    screenTex.needsUpdate = true;
  }
  drawMonitor(0);

  box(0.63, 0.96, -2.1, 0.86, 0.055, 0.29, black, desk);
  for (let r = 0; r < 3; r++) for (let k = 0; k < 11; k++) box(0.25 + k * 0.072, 1.0, -2.19 + r * 0.076, 0.055, 0.016, 0.049, mat(0x555451), desk);
  const mouse = mesh(new THREE.SphereGeometry(0.105, 14, 10), black, 1.28, 0.99, -2.1, desk);
  mouse.scale.set(0.7, 0.36, 1.1);

  // PC Tower with glowing fan rings
  box(1.85, 1.26, -2.55, 0.36, 0.65, 0.62, metal, desk);
  const pcGlow = box(1.85, 1.26, -2.225, 0.24, 0.48, 0.01, stripMat, desk);
  const pcFan1 = mesh(new THREE.TorusGeometry(0.085, 0.012, 8, 20), stripMat, 1.85, 1.38, -2.215, desk);
  const pcFan2 = mesh(new THREE.TorusGeometry(0.085, 0.012, 8, 20), stripMat, 1.85, 1.15, -2.215, desk);

  // Floating holographic RP polyhedron on the desk
  const deskHoloMat = new THREE.MeshBasicMaterial({ color: 0xe7a477, wireframe: true, transparent: true, opacity: 0.78 });
  const deskHolo = mesh(new THREE.IcosahedronGeometry(0.13, 0), deskHoloMat, 0.05, 1.22, -2.52, desk);
  mesh(new THREE.CylinderGeometry(0.12, 0.14, 0.04, 18), metal, 0.05, 0.96, -2.52, desk);

  // Desk Lamp
  let lampOn = true;
  const lamp = group('Desk lamp', 'A warm adjustable light for the workstation.', 'Turn lamp off', () => {
    lampOn = !lampOn;
    lampLight.intensity = lampOn ? 9 : 0;
    shade.material = lampOn ? lampShadeMat : metal;
    return lampOn ? 'Turn lamp off' : 'Turn lamp on';
  });
  mesh(new THREE.CylinderGeometry(0.19, 0.22, 0.045, 20), metal, -0.28, 0.98, -2.65, lamp);
  const stem = box(-0.28, 1.31, -2.65, 0.045, 0.65, 0.045, metal, lamp);
  stem.rotation.z = -0.12;
  const shade = mesh(new THREE.ConeGeometry(0.2, 0.23, 24, 1, true), lampShadeMat, -0.24, 1.66, -2.65, lamp);
  shade.rotation.z = Math.PI;
  const lampLight = new THREE.PointLight(0xffaa61, 9, 4.5, 2);
  lampLight.position.set(-0.24, 1.55, -2.5);
  scene.add(lampLight);

  // Bed
  const bed = group('Bed', 'A low bed with layered linen and a folded throw.');
  box(-2.75, 0.23, 0.12, 1.8, 0.32, 2.9, woodDark, bed);
  softBox(-2.75, 0.48, 0.12, 1.72, 0.25, 2.78, 0.1, linen, bed);
  box(-2.75, 0.7, -1.32, 1.85, 1.05, 0.13, wood, bed);
  for (const x of [-3.17, -2.34]) softBox(x, 0.69, -0.91, 0.72, 0.2, 0.48, 0.13, fabric, bed);
  softBox(-2.75, 0.64, 0.5, 1.74, 0.12, 1.73, 0.06, mat(0x69665c), bed);
  softBox(-2.75, 0.73, 0.94, 1.75, 0.08, 0.56, 0.05, mat(0x9a7152), bed);

  // Shelf
  const shelf = group('Shelf', 'Open shelving holds books, studio archives, and camera gear.');
  box(3.63, 1.16, -0.55, 0.15, 2.3, 2, woodDark, shelf);
  for (const z of [-1.5, 0.4]) box(3.4, 1.16, z, 0.65, 2.3, 0.08, wood, shelf);
  for (const y of [0.16, 0.8, 1.45, 2.16]) box(3.4, y, -0.55, 0.65, 0.07, 2, wood, shelf);
  for (let i = 0; i < 9; i++) box(3.36, 1.02, -1.35 + i * 0.17, 0.42, 0.34 + (i % 3) * 0.06, 0.13, mat([0x9b7656, 0x73665a, 0x524a42][i % 3]), shelf);

  // DSLR Camera & Tripod Rig (nod to Rama's visual documentation)
  let flashTimer = 0;
  const flashLight = new THREE.PointLight(0xffffff, 0, 5);
  flashLight.position.set(2.4, 1.55, 0.8);
  scene.add(flashLight);

  const cameraRig = group('Camera & Tripod Rig', 'A DSLR camera mounted on a studio tripod for visual documentation.', 'Trigger shutter flash', () => {
    flashTimer = 0.35;
    return 'Trigger shutter flash';
  });
  // Tripod legs
  for (let i = 0; i < 3; i++) {
    const a = (i * Math.PI * 2) / 3;
    const leg = box(2.55 + Math.cos(a) * 0.16, 0.56, 0.95 + Math.sin(a) * 0.16, 0.04, 1.15, 0.04, metal, cameraRig);
    leg.rotation.z = -Math.cos(a) * 0.24;
    leg.rotation.x = Math.sin(a) * 0.24;
  }
  mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.24, 12), metal, 2.55, 1.18, 0.95, cameraRig);
  // Camera body + lens
  box(2.55, 1.36, 0.95, 0.28, 0.18, 0.16, black, cameraRig);
  const lens = mesh(new THREE.CylinderGeometry(0.075, 0.08, 0.2, 18), metal, 2.41, 1.35, 0.82, cameraRig);
  lens.rotation.x = Math.PI / 2;
  lens.rotation.z = 0.4;
  mesh(new THREE.SphereGeometry(0.05, 12, 10), stripMat, 2.35, 1.35, 0.72, cameraRig);

  // Rug & Spinnable Chair
  box(0.25, 0.035, -0.1, 2.8, 0.025, 2.25, mat(0x665849));
  let chairSpinVel = 0;
  const chair = group('Chair', 'A compact desk chair with a padded seat.', 'Spin chair', () => {
    chairSpinVel = 0.35;
    return 'Spin chair';
  });
  const chairPivot = new THREE.Group();
  chairPivot.position.set(0.65, 0, -1.32);
  chair.add(chairPivot);
  softBox(0, 0.53, 0, 0.65, 0.13, 0.62, 0.08, fabric, chairPivot);
  softBox(0, 0.88, 0.29, 0.63, 0.68, 0.11, 0.06, fabric, chairPivot);
  mesh(new THREE.CylinderGeometry(0.055, 0.055, 0.43, 12), metal, 0, 0.28, 0, chairPivot);
  box(0, 0.09, 0, 0.7, 0.06, 0.08, metal, chairPivot);
  box(0, 0.09, 0, 0.08, 0.06, 0.7, metal, chairPivot);

  // Plant
  mesh(new THREE.CylinderGeometry(0.19, 0.14, 0.3, 16), wood, 2.95, 0.16, 1.8);
  for (let i = 0; i < 9; i++) {
    const a = i * 2.4;
    const leaf = mesh(new THREE.SphereGeometry(0.16, 10, 8), mat(0x52614b), 2.95 + Math.cos(a) * 0.2, 0.5 + (i % 4) * 0.1, 1.8 + Math.sin(a) * 0.2);
    leaf.scale.set(0.48, 2.1, 0.65);
    leaf.rotation.z = Math.cos(a) * 0.65;
  }

  // Wall art & floating shelf
  box(0.85, 2.65, -3.12, 1.1, 0.72, 0.07, woodDark);
  box(0.85, 2.65, -3.075, 0.98, 0.6, 0.02, mat(0xa08b70));
  for (let i = 0; i < 5; i++) {
    const stripe = box(0.52 + i * 0.16, 2.65, -3.055, 0.035, 0.42, 0.012, mat(0x675744));
    stripe.rotation.z = -0.42;
  }
  box(2.45, 2.32, -2.94, 1.1, 0.065, 0.37, wood);
  for (let i = 0; i < 4; i++) box(2.12 + i * 0.15, 2.55, -2.94, 0.11, 0.4 + (i % 2) * 0.07, 0.23, mat([0x74604e, 0x514d43][i % 2]));
  mesh(new THREE.CylinderGeometry(0.075, 0.064, 0.16, 20), mat(0x9a7c60), 1.5, 1.04, -2.11, desk);
  box(0.7, 1.23, -2.79, 1.5, 0.025, 0.035, stripMat, desk);

  // Floating dust motes inside the studio
  const moteCount = 60;
  const motePos = new Float32Array(moteCount * 3);
  for (let i = 0; i < moteCount; i++) {
    motePos[i * 3] = (Math.random() - 0.5) * 7.2;
    motePos[i * 3 + 1] = 0.4 + Math.random() * 2.5;
    motePos[i * 3 + 2] = (Math.random() - 0.5) * 5.2;
  }
  const moteGeo = new THREE.BufferGeometry();
  moteGeo.setAttribute('position', new THREE.BufferAttribute(motePos, 3));
  const moteMat = new THREE.PointsMaterial({ color: 0xffd7ae, size: 0.035, transparent: true, opacity: 0.55 });
  const motes = new THREE.Points(moteGeo, moteMat);
  scene.add(motes);

  // Avatar
  const avatar = new THREE.Group();
  scene.add(avatar);
  const avatarMat = mat(0xbba78f);
  mesh(new THREE.SphereGeometry(0.17, 16, 12), avatarMat, 0, 1.56, 0, avatar);
  mesh(new THREE.CapsuleGeometry(0.2, 0.43, 6, 12), mat(0x6d6258), 0, 1.05, 0, avatar);
  for (const x of [-0.11, 0.11]) box(x, 0.43, 0, 0.16, 0.72, 0.18, metal, avatar);
  for (const x of [-0.26, 0.26]) box(x, 1.03, 0, 0.13, 0.52, 0.15, mat(0x6d6258), avatar);

  scene.add(new THREE.HemisphereLight(0xffe4d1, 0x4d4340, 1.1));
  const sun = new THREE.DirectionalLight(0xffe5cb, 1.5);
  sun.position.set(-2, 7, 4);
  sun.castShadow = true;
  sun.shadow.mapSize.set(1024, 1024);
  sun.shadow.camera.left = -7;
  sun.shadow.camera.right = 7;
  sun.shadow.camera.top = 7;
  sun.shadow.camera.bottom = -7;
  sun.shadow.bias = -0.0004;
  scene.add(sun);
  const fill = new THREE.PointLight(0xffb979, 12, 12, 2);
  fill.position.set(0, 2.8, -2.6);
  scene.add(fill);

  let mode = 'third';
  let yaw = 0;
  let pitch = -0.05;
  let orbit = 0.7;
  let elevation = 0.43;
  let distance = 11.1;
  let dragging = null;
  let frame = 0;
  let last = 0;
  let selectedGroup = null;
  let lastMonitorDraw = 0;

  const player = new THREE.Vector3(0, 1.62, 1.75);
  const focus = new THREE.Vector3(0, 1.15, 0);
  const targetFocus = new THREE.Vector3(0, 1.15, 0);
  const desired = new THREE.Vector3();
  const target = new THREE.Vector3();
  const look = new THREE.Vector3(0, 1.15, 0);
  camera.position.set(6, 5, 8);
  camera.lookAt(look);

  const keys = new Set();
  const abort = new AbortController();
  const opt = { signal: abort.signal };
  const ray = new THREE.Raycaster();
  const pointer = new THREE.Vector2();
  const info = root.querySelector('.room-info');
  const action = root.querySelector('.object-action');

  function updateActionLabel(obj) {
    const label = obj.userData.inspect.actionLabel;
    const resolved = typeof label === 'function' ? label() : label;
    action.hidden = !resolved;
    if (resolved) action.textContent = resolved;
  }

  function inspect(event) {
    const rect = canvas.getBoundingClientRect();
    pointer.set(((event.clientX - rect.left) / rect.width) * 2 - 1, -((event.clientY - rect.top) / rect.height) * 2 + 1);
    ray.setFromCamera(pointer, camera);
    const hit = ray.intersectObjects(objects, true)[0];
    if (!hit) return;
    let o = hit.object;
    while (o && !o.userData.inspect) o = o.parent;
    if (!o) return;
    selectedGroup = o;
    info.querySelector('strong').textContent = o.userData.inspect.name;
    info.querySelector('p').textContent = o.userData.inspect.description;
    updateActionLabel(o);
  }

  function setMood(moodName) {
    const m = LIGHTING_MOODS[moodName] || LIGHTING_MOODS.warm;
    scene.background.setHex(m.bg);
    stripMat.color.setHex(m.strip);
    stripMat.emissive.setHex(m.stripEmissive);
    fill.color.setHex(m.fill);
    lampLight.color.setHex(m.lamp);
    lampShadeMat.color.setHex(m.lamp);
    lampShadeMat.emissive.setHex(m.lamp);
    sun.color.setHex(m.sun);
    deskHoloMat.color.setHex(m.strip);
    moteMat.color.setHex(m.strip);
    root.querySelectorAll('[data-mood]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.mood === moodName)));
  }

  const PRESETS = {
    overview: { focus: [0, 1.15, 0], orbit: 0.7, elevation: 0.43, distance: 11.1 },
    desk:     { focus: [0.7, 1.35, -2.35], orbit: 0.25, elevation: 0.28, distance: 4.6 },
    camera:   { focus: [2.45, 1.25, 0.85], orbit: 0.95, elevation: 0.34, distance: 4.4 },
    bed:      { focus: [-2.55, 0.65, 0.1], orbit: 0.88, elevation: 0.38, distance: 5.5 },
    window:   { focus: [-2.55, 2.0, -2.85], orbit: 0.12, elevation: 0.18, distance: 5.0 },
  };

  function applyPreset(name) {
    const p = PRESETS[name];
    if (!p) return;
    if (mode !== 'third') setMode('third');
    targetFocus.set(...p.focus);
    orbit = p.orbit;
    elevation = p.elevation;
    distance = p.distance;
  }

  function setMode(next) {
    mode = next;
    root.querySelectorAll('[data-view]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.view === mode)));
    keys.clear();
    canvas.focus({ preventScroll: true });
  }

  root.querySelectorAll('[data-view]').forEach(b => b.addEventListener('click', () => setMode(b.dataset.view), opt));
  root.querySelectorAll('[data-mood]').forEach(b => b.addEventListener('click', () => setMood(b.dataset.mood), opt));
  root.querySelectorAll('[data-preset]').forEach(b => b.addEventListener('click', () => applyPreset(b.dataset.preset), opt));
  root.querySelector('.room-reset').addEventListener('click', () => {
    player.set(0, 1.62, 1.75);
    yaw = 0;
    pitch = -0.05;
    targetFocus.set(0, 1.15, 0);
    orbit = 0.7;
    elevation = 0.43;
    distance = 11.1;
  }, opt);

  action.addEventListener('click', () => {
    if (!selectedGroup?.userData.inspect?.actionHandler) return;
    const nextLabel = selectedGroup.userData.inspect.actionHandler();
    if (nextLabel) action.textContent = nextLabel;
  }, opt);

  canvas.addEventListener('pointerdown', e => {
    dragging = { x: e.clientX, y: e.clientY, startX: e.clientX, startY: e.clientY };
    canvas.setPointerCapture(e.pointerId);
  }, opt);

  canvas.addEventListener('pointermove', e => {
    if (!dragging) {
      // Hover cursor feedback over interactive objects
      const rect = canvas.getBoundingClientRect();
      pointer.set(((e.clientX - rect.left) / rect.width) * 2 - 1, -((e.clientY - rect.top) / rect.height) * 2 + 1);
      ray.setFromCamera(pointer, camera);
      const hit = ray.intersectObjects(objects, true)[0];
      canvas.style.cursor = hit ? 'pointer' : 'grab';
      return;
    }
    const dx = e.clientX - dragging.x;
    const dy = e.clientY - dragging.y;
    if (mode === 'first') {
      yaw -= dx * 0.004;
      pitch = THREE.MathUtils.clamp(pitch - dy * 0.004, -1.3, 1.3);
    } else {
      orbit = THREE.MathUtils.clamp(orbit - dx * 0.006, 0, 1.35);
      elevation = THREE.MathUtils.clamp(elevation + dy * 0.005, 0.12, 1.25);
    }
    dragging.x = e.clientX;
    dragging.y = e.clientY;
  }, opt);

  canvas.addEventListener('pointerup', e => {
    if (dragging && Math.hypot(e.clientX - dragging.startX, e.clientY - dragging.startY) < 6) inspect(e);
    dragging = null;
  }, opt);

  for (const ev of ['pointercancel', 'lostpointercapture']) canvas.addEventListener(ev, () => { dragging = null; }, opt);
  canvas.addEventListener('wheel', e => {
    if (mode === 'third') {
      e.preventDefault();
      distance = THREE.MathUtils.clamp(distance + e.deltaY * 0.008, 3.6, 17);
    }
  }, { ...opt, passive: false });

  const keyMap = { ArrowUp: 'w', ArrowDown: 's', ArrowLeft: 'a', ArrowRight: 'd' };
  addEventListener('keydown', e => {
    const k = keyMap[e.key] || e.key.toLowerCase();
    if (mode === 'first' && ['w', 'a', 's', 'd'].includes(k) && !['BUTTON', 'INPUT'].includes(e.target.tagName)) {
      e.preventDefault();
      keys.add(k);
    }
  }, opt);
  addEventListener('keyup', e => keys.delete(keyMap[e.key] || e.key.toLowerCase()), opt);
  addEventListener('blur', () => keys.clear(), opt);

  root.querySelectorAll('[data-move]').forEach(b => {
    b.addEventListener('pointerdown', e => { e.preventDefault(); b.setPointerCapture(e.pointerId); if (mode === 'first') keys.add(b.dataset.move); }, opt);
    for (const ev of ['pointerup', 'pointercancel', 'lostpointercapture']) b.addEventListener(ev, () => keys.delete(b.dataset.move), opt);
  });

  function resize() {
    const { width, height } = view.getBoundingClientRect();
    if (!width || !height) return;
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
  }
  const observer = new ResizeObserver(resize);
  observer.observe(view);
  resize();

  const obstacles = [[-2.75, 0.12, 0.95, 1.5], [0.8, -2.45, 1.4, 0.6], [3.4, -0.55, 0.4, 1.1], [0.65, -1.32, 0.4, 0.4]];
  const blocked = (x, z) => obstacles.some(([cx, cz, rx, rz]) => Math.abs(x - cx) < rx + 0.18 && Math.abs(z - cz) < rz + 0.18);

  function tick(t) {
    const dt = Math.min((t - last) / 1000, 0.05);
    last = t;

    // Live interactive animations
    deskHolo.rotation.y += dt * 1.1;
    deskHolo.rotation.x += dt * 0.6;
    deskHolo.position.y = 1.22 + Math.sin(t * 0.003) * 0.03;

    pcFan1.rotation.z += dt * 4;
    pcFan2.rotation.z -= dt * 4;
    pcGlow.material.emissiveIntensity = 1.7 + Math.sin(t * 0.004) * 0.45;

    if (Math.abs(chairSpinVel) > 0.002) {
      chairPivot.rotation.y += chairSpinVel;
      chairSpinVel *= 0.94;
    }

    if (flashTimer > 0) {
      flashTimer = Math.max(0, flashTimer - dt);
      flashLight.intensity = flashTimer > 0.25 ? 24 : 0;
    }

    if (rainActive) {
      for (const drop of rainDrops) {
        drop.position.y -= dt * 2.4;
        if (drop.position.y < 1.55) drop.position.y = 2.9;
      }
    }

    motes.rotation.y = t * 0.00005;

    if (t - lastMonitorDraw > 120) {
      drawMonitor(t);
      lastMonitorDraw = t;
    }

    if (mode === 'first') {
      const forward = (keys.has('w') ? 1 : 0) - (keys.has('s') ? 1 : 0);
      const strafe = (keys.has('d') ? 1 : 0) - (keys.has('a') ? 1 : 0);
      const x = THREE.MathUtils.clamp(player.x + (-Math.sin(yaw) * forward + Math.cos(yaw) * strafe) * dt * 2.1, -3.65, 3.65);
      const z = THREE.MathUtils.clamp(player.z + (-Math.cos(yaw) * forward - Math.sin(yaw) * strafe) * dt * 2.1, -2.95, 2.95);
      if (!blocked(x, player.z)) player.x = x;
      if (!blocked(player.x, z)) player.z = z;
      desired.copy(player);
      target.set(player.x - Math.sin(yaw) * 3, player.y + Math.sin(pitch) * 3, player.z - Math.cos(yaw) * 3);
      rightWall.visible = true;
      avatar.visible = false;
    } else {
      focus.lerp(targetFocus, 1 - Math.exp(-dt * 7));
      desired.set(
        focus.x + Math.sin(orbit) * Math.cos(elevation) * distance,
        focus.y + Math.sin(elevation) * distance,
        focus.z + Math.cos(orbit) * Math.cos(elevation) * distance
      );
      target.copy(focus);
      rightWall.visible = false;
      avatar.visible = true;
      avatar.position.set(player.x, 0, player.z);
      avatar.rotation.y = yaw;
    }
    camera.position.lerp(desired, 1 - Math.exp(-dt * 9));
    look.lerp(target, 1 - Math.exp(-dt * 9));
    camera.lookAt(look);
    renderer.render(scene, camera);
    frame = requestAnimationFrame(tick);
  }
  frame = requestAnimationFrame(tick);

  return () => {
    cancelAnimationFrame(frame);
    abort.abort();
    observer.disconnect();
    scene.traverse(o => {
      o.geometry?.dispose();
      if (o.material) {
        const ms = Array.isArray(o.material) ? o.material : [o.material];
        ms.forEach(m => { m.map?.dispose(); m.dispose(); });
      }
    });
    renderer.dispose();
  };
}
