import * as THREE from 'three';

const THEME_ACCENTS = {
  copper:  0xff9f5a,
  cyber:   0x6ce5ff,
  emerald: 0x5ce0a8,
};

export function mountRoomPreview(container) {
  if (!container) return () => {};
  const canvas = container.querySelector('canvas');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let renderer = null;
  try {
    renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: 'low-power' });
    renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 1.5));
    renderer.setClearColor(0x000000, 0);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
  } catch {
    canvas.hidden = true;
    return () => {};
  }

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(36, 1, 0.1, 40);
  camera.position.set(4.5, 3.6, 5.2);
  camera.lookAt(0, 0.35, 0);

  const diorama = new THREE.Group();
  scene.add(diorama);

  const disposables = { geo: [], mat: [] };
  const addGeo = g => { disposables.geo.push(g); return g; };
  const addMat = m => { disposables.mat.push(m); return m; };

  const baseMat = addMat(new THREE.MeshStandardMaterial({ color: 0x26211c, roughness: 0.75 }));
  const wallMat = addMat(new THREE.MeshStandardMaterial({ color: 0x3b332b, roughness: 0.8 }));
  const woodMat = addMat(new THREE.MeshStandardMaterial({ color: 0x85583b, roughness: 0.6 }));
  const darkMat = addMat(new THREE.MeshStandardMaterial({ color: 0x191b1f, roughness: 0.4, metalness: 0.5 }));
  const bedMat = addMat(new THREE.MeshStandardMaterial({ color: 0x9b8e80, roughness: 0.85 }));
  const accentMat = addMat(new THREE.MeshStandardMaterial({
    color: 0xffb16b,
    emissive: 0xff8738,
    emissiveIntensity: 1.6,
    roughness: 0.3,
  }));
  const screenMat = addMat(new THREE.MeshBasicMaterial({ color: 0x4f8d9c }));
  const holoMat = addMat(new THREE.MeshBasicMaterial({ color: 0xe7a477, wireframe: true, transparent: true, opacity: 0.7 }));

  function box(w, h, d, m, x, y, z) {
    const mesh = new THREE.Mesh(addGeo(new THREE.BoxGeometry(w, h, d)), m);
    mesh.position.set(x, y, z);
    diorama.add(mesh);
    return mesh;
  }

  // Cutaway floor & walls
  box(3.2, 0.14, 2.6, baseMat, 0, -0.07, 0);
  box(3.2, 1.6, 0.1, wallMat, 0, 0.8, -1.25);
  box(0.1, 1.6, 2.6, wallMat, -1.55, 0.8, 0);
  // LED strip
  box(3.05, 0.03, 0.04, accentMat, 0, 1.5, -1.19);
  box(0.04, 0.03, 2.45, accentMat, -1.49, 1.5, 0);

  // Mini Desk + Monitor + Lamp
  box(1.4, 0.06, 0.62, woodMat, 0.45, 0.52, -0.82);
  box(0.05, 0.5, 0.05, darkMat, -0.18, 0.25, -1.06);
  box(0.05, 0.5, 0.05, darkMat, 1.08, 0.25, -1.06);
  box(0.05, 0.5, 0.05, darkMat, -0.18, 0.25, -0.58);
  box(0.05, 0.5, 0.05, darkMat, 1.08, 0.25, -0.58);

  box(0.76, 0.44, 0.05, darkMat, 0.45, 0.88, -0.96);
  box(0.68, 0.36, 0.02, screenMat, 0.45, 0.88, -0.93);
  box(0.06, 0.16, 0.06, darkMat, 0.45, 0.62, -0.96);

  // Lamp
  const lampHead = new THREE.Mesh(addGeo(new THREE.ConeGeometry(0.11, 0.13, 16)), accentMat);
  lampHead.position.set(-0.1, 0.92, -0.9);
  lampHead.rotation.z = Math.PI;
  diorama.add(lampHead);
  box(0.03, 0.34, 0.03, darkMat, -0.1, 0.72, -0.92);

  // Mini Bed
  box(1.0, 0.18, 1.55, woodMat, -0.9, 0.09, 0.32);
  box(0.92, 0.14, 1.46, bedMat, -0.9, 0.23, 0.32);
  box(0.98, 0.46, 0.08, woodMat, -0.9, 0.28, -0.44);

  // Floating Holo Cube above the room center
  const holoCube = new THREE.Mesh(addGeo(new THREE.IcosahedronGeometry(0.28, 0)), holoMat);
  holoCube.position.set(0.38, 1.38, 0.25);
  diorama.add(holoCube);

  scene.add(new THREE.HemisphereLight(0xffe6cc, 0x26211c, 1.2));
  const key = new THREE.DirectionalLight(0xffdec2, 2.1);
  key.position.set(3, 5, 4);
  scene.add(key);
  const glowLight = new THREE.PointLight(0xff9f5a, 3.5, 6);
  glowLight.position.set(0.3, 1.2, -0.5);
  scene.add(glowLight);

  let rotY = -0.35;
  let velY = 0;
  let dragging = null;
  let visible = true;
  let frame = 0;
  let last = performance.now();

  const abort = new AbortController();
  const opt = { signal: abort.signal };

  canvas.addEventListener('pointerdown', e => {
    dragging = { x: e.clientX };
    velY = 0;
    canvas.setPointerCapture(e.pointerId);
  }, opt);

  canvas.addEventListener('pointermove', e => {
    if (!dragging) return;
    const dx = e.clientX - dragging.x;
    velY = dx * 0.01;
    rotY += velY;
    dragging.x = e.clientX;
  }, opt);

  for (const ev of ['pointerup', 'pointercancel', 'lostpointercapture']) {
    canvas.addEventListener(ev, () => { dragging = null; }, opt);
  }

  addEventListener('studio:theme', e => {
    const hex = THEME_ACCENTS[e.detail?.theme] || THEME_ACCENTS.copper;
    accentMat.color.setHex(hex);
    accentMat.emissive.setHex(hex);
    holoMat.color.setHex(hex);
    glowLight.color.setHex(hex);
  }, opt);

  function resize() {
    const { width, height } = container.getBoundingClientRect();
    if (!width || !height) return;
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
    renderer.setSize(width, height, false);
  }

  const ro = new ResizeObserver(resize);
  ro.observe(container);
  const io = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; });
  io.observe(container);
  resize();

  function tick(t) {
    const dt = Math.min((t - last) / 1000, 0.05);
    last = t;
    if (visible && !document.hidden) {
      const motion = reduced.matches ? 0 : 1;
      if (!dragging) {
        rotY += velY + Math.sin(t * 0.0007) * 0.0018 * motion;
        velY *= 0.92;
      }
      diorama.rotation.y = rotY;
      holoCube.rotation.y += dt * 0.9 * motion;
      holoCube.rotation.x += dt * 0.5 * motion;
      holoCube.position.y = 1.38 + Math.sin(t * 0.0022) * 0.08 * motion;
      renderer.render(scene, camera);
    }
    frame = requestAnimationFrame(tick);
  }
  frame = requestAnimationFrame(tick);

  return () => {
    cancelAnimationFrame(frame);
    abort.abort();
    ro.disconnect();
    io.disconnect();
    disposables.geo.forEach(g => g.dispose());
    disposables.mat.forEach(m => m.dispose());
    renderer.dispose();
  };
}
