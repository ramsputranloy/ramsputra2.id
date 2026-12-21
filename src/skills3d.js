import * as THREE from 'three';

const THEME_COLORS = {
  copper:  { accent: 0xe7a477, glow: 0xf3bd94, core: 0x5c3921 },
  cyber:   { accent: 0x6ce5ff, glow: 0xa78bfa, core: 0x1e2c4a },
  emerald: { accent: 0x5ce0a8, glow: 0xa7f3d0, core: 0x1b4536 },
};

export function mountSkills3D(container, onSelectSkill) {
  if (!container) return { setItems: () => {}, highlight: () => {}, dispose: () => {} };
  const canvas = container.querySelector('canvas');
  const labelEl = container.querySelector('.skills-3d-readout strong');
  const subEl = container.querySelector('.skills-3d-readout span');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');

  let renderer = null;
  try {
    renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: 'low-power' });
    renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 1.5));
    renderer.setClearColor(0x000000, 0);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
  } catch {
    canvas.hidden = true;
    return { setItems: () => {}, highlight: () => {}, dispose: () => {} };
  }

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(40, 1, 0.1, 40);
  camera.position.set(0, 0.35, 6.4);

  const root = new THREE.Group();
  scene.add(root);

  // Central glass/metal core
  const coreGeo = new THREE.IcosahedronGeometry(0.88, 0);
  const coreMat = new THREE.MeshStandardMaterial({
    color: THEME_COLORS.copper.core,
    metalness: 0.78,
    roughness: 0.22,
    flatShading: true,
  });
  const core = new THREE.Mesh(coreGeo, coreMat);
  root.add(core);

  const cageGeo = new THREE.IcosahedronGeometry(1.16, 1);
  const cageWire = new THREE.WireframeGeometry(cageGeo);
  const cageMat = new THREE.LineBasicMaterial({ color: THEME_COLORS.copper.accent, transparent: true, opacity: 0.42 });
  const cage = new THREE.LineSegments(cageWire, cageMat);
  root.add(cage);

  const orbitGeo = new THREE.TorusGeometry(1.95, 0.012, 8, 96);
  const orbitMat = new THREE.MeshBasicMaterial({ color: THEME_COLORS.copper.glow, transparent: true, opacity: 0.35 });
  const orbit1 = new THREE.Mesh(orbitGeo, orbitMat);
  orbit1.rotation.set(1.2, 0.25, 0);
  root.add(orbit1);

  const orbit2 = new THREE.Mesh(orbitGeo, orbitMat);
  orbit2.rotation.set(-0.7, 0.9, 0.3);
  orbit2.scale.setScalar(1.14);
  root.add(orbit2);

  // Node pool
  const nodesGroup = new THREE.Group();
  root.add(nodesGroup);
  const nodeGeo = new THREE.OctahedronGeometry(0.16, 0);
  const ringSelectGeo = new THREE.TorusGeometry(0.25, 0.014, 8, 32);
  let nodeMeshes = [];
  let items = [];
  let activeIndex = 0;

  const baseNodeMat = new THREE.MeshStandardMaterial({
    color: THEME_COLORS.copper.accent,
    roughness: 0.28,
    metalness: 0.65,
  });
  const activeNodeMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    emissive: THEME_COLORS.copper.glow,
    emissiveIntensity: 1.35,
    roughness: 0.15,
    metalness: 0.4,
  });
  const haloMat = new THREE.MeshBasicMaterial({ color: THEME_COLORS.copper.glow, transparent: true, opacity: 0.85 });
  const halo = new THREE.Mesh(ringSelectGeo, haloMat);
  halo.visible = false;
  nodesGroup.add(halo);

  // Lighting
  scene.add(new THREE.AmbientLight(0xffffff, 1.1));
  const key = new THREE.DirectionalLight(0xffe1b9, 2.8);
  key.position.set(3, 5, 5);
  scene.add(key);
  const rim = new THREE.PointLight(THEME_COLORS.copper.accent, 14, 15);
  rim.position.set(-3, -2, 3);
  scene.add(rim);

  function setItems(nextItems) {
    for (const m of nodeMeshes) nodesGroup.remove(m);
    nodeMeshes = [];
    items = nextItems || [];
    const n = Math.max(1, items.length);
    // Fibonacci sphere placement
    const golden = Math.PI * (3 - Math.sqrt(5));
    for (let i = 0; i < items.length; i++) {
      const y = 1 - (i / Math.max(1, n - 1)) * 2;
      const r = Math.sqrt(Math.max(0, 1 - y * y));
      const theta = golden * i;
      const radius = 2.05;
      const mesh = new THREE.Mesh(nodeGeo, i === 0 ? activeNodeMat : baseNodeMat);
      mesh.position.set(
        Math.cos(theta) * r * radius,
        n === 1 ? 0 : y * radius * 0.78,
        Math.sin(theta) * r * radius
      );
      mesh.userData.index = i;
      mesh.userData.label = items[i];
      nodesGroup.add(mesh);
      nodeMeshes.push(mesh);
    }
    highlight(0);
  }

  function highlight(index) {
    if (!nodeMeshes.length) return;
    activeIndex = Math.max(0, Math.min(index, nodeMeshes.length - 1));
    nodeMeshes.forEach((m, i) => {
      m.material = i === activeIndex ? activeNodeMat : baseNodeMat;
      m.scale.setScalar(i === activeIndex ? 1.42 : 1);
    });
    const active = nodeMeshes[activeIndex];
    halo.visible = true;
    halo.position.copy(active.position);
    if (labelEl) labelEl.textContent = items[activeIndex] || 'Discipline';
    if (subEl) subEl.textContent = `NODE ${String(activeIndex + 1).padStart(2, '0')} / ${String(items.length).padStart(2, '0')}`;
  }

  let rotX = 0.22;
  let rotY = 0.35;
  let velX = 0;
  let velY = 0;
  let dragging = null;
  let visible = true;
  let frame = 0;
  let last = performance.now();

  const ray = new THREE.Raycaster();
  const pointer = new THREE.Vector2();
  const abort = new AbortController();
  const opt = { signal: abort.signal };

  canvas.addEventListener('pointerdown', e => {
    dragging = { x: e.clientX, y: e.clientY, startX: e.clientX, startY: e.clientY };
    velX = 0;
    velY = 0;
    canvas.setPointerCapture(e.pointerId);
  }, opt);

  canvas.addEventListener('pointermove', e => {
    if (!dragging) return;
    const dx = e.clientX - dragging.x;
    const dy = e.clientY - dragging.y;
    velY = dx * 0.011;
    velX = dy * 0.011;
    rotY += velY;
    rotX = THREE.MathUtils.clamp(rotX + velX, -1.2, 1.2);
    dragging.x = e.clientX;
    dragging.y = e.clientY;
  }, opt);

  canvas.addEventListener('pointerup', e => {
    if (dragging && Math.hypot(e.clientX - dragging.startX, e.clientY - dragging.startY) < 6) {
      const rect = canvas.getBoundingClientRect();
      pointer.set(((e.clientX - rect.left) / rect.width) * 2 - 1, -((e.clientY - rect.top) / rect.height) * 2 + 1);
      ray.setFromCamera(pointer, camera);
      const hit = ray.intersectObjects(nodeMeshes, false)[0];
      if (hit) {
        highlight(hit.object.userData.index);
        onSelectSkill?.(hit.object.userData.index);
      }
    }
    dragging = null;
  }, opt);

  for (const ev of ['pointercancel', 'lostpointercapture']) {
    canvas.addEventListener(ev, () => { dragging = null; }, opt);
  }

  addEventListener('studio:theme', e => {
    const t = THEME_COLORS[e.detail?.theme] || THEME_COLORS.copper;
    coreMat.color.setHex(t.core);
    cageMat.color.setHex(t.accent);
    orbitMat.color.setHex(t.glow);
    baseNodeMat.color.setHex(t.accent);
    activeNodeMat.emissive.setHex(t.glow);
    haloMat.color.setHex(t.glow);
    rim.color.setHex(t.accent);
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
        rotY += velY + dt * 0.28 * motion;
        rotX += velX;
        velX *= 0.92;
        velY *= 0.92;
      }
      root.rotation.y = rotY;
      root.rotation.x = rotX;
      core.rotation.y -= dt * 0.55 * motion;
      cage.rotation.z += dt * 0.22 * motion;
      orbit1.rotation.z += dt * 0.45 * motion;
      orbit2.rotation.x -= dt * 0.35 * motion;
      halo.lookAt(camera.position);
      for (const m of nodeMeshes) {
        m.rotation.y += dt * 0.8 * motion;
      }
      renderer.render(scene, camera);
    }
    frame = requestAnimationFrame(tick);
  }
  frame = requestAnimationFrame(tick);

  return {
    setItems,
    highlight,
    dispose() {
      cancelAnimationFrame(frame);
      abort.abort();
      ro.disconnect();
      io.disconnect();
      [coreGeo, cageGeo, cageWire, orbitGeo, nodeGeo, ringSelectGeo].forEach(g => g.dispose());
      [coreMat, cageMat, orbitMat, baseNodeMat, activeNodeMat, haloMat].forEach(m => m.dispose());
      renderer.dispose();
    },
  };
}
