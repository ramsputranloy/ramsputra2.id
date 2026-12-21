import * as THREE from 'three';

const THEMES = {
  copper: { primary: 0xe7a477, secondary: 0x8f5634, dust: 0xf3bd94, grid: 0x5c422c },
  cyber:  { primary: 0x6ce5ff, secondary: 0x8b5cf6, dust: 0xb5f4ff, grid: 0x374c6b },
  emerald:{ primary: 0x5ce0a8, secondary: 0x267a5c, dust: 0xa6f7d2, grid: 0x295443 },
};

export function mountSpatialBackground(canvas) {
  if (!canvas) return () => {};
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({
      canvas,
      alpha: true,
      antialias: true,
      powerPreference: 'low-power',
    });
  } catch {
    canvas.hidden = true;
    return () => {};
  }

  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 1.5));
  renderer.setClearColor(0x000000, 0);
  renderer.outputColorSpace = THREE.SRGBColorSpace;

  const scene = new THREE.Scene();
  scene.fog = new THREE.FogExp2(0x0e0e0d, 0.045);

  const camera = new THREE.PerspectiveCamera(48, 1, 0.1, 80);
  camera.position.set(0, 0.4, 13);

  const group = new THREE.Group();
  scene.add(group);

  // Core floating polyhedron cluster (right-biased so hero text stays legible)
  const coreGroup = new THREE.Group();
  coreGroup.position.set(3.4, 0.3, -2);
  group.add(coreGroup);

  const icoGeo = new THREE.IcosahedronGeometry(2.2, 1);
  const icoWire = new THREE.WireframeGeometry(icoGeo);
  const wireMat = new THREE.LineBasicMaterial({
    color: THEMES.copper.primary,
    transparent: true,
    opacity: 0.24,
  });
  const mainWire = new THREE.LineSegments(icoWire, wireMat);
  coreGroup.add(mainWire);

  const innerGeo = new THREE.OctahedronGeometry(1.15, 0);
  const innerMat = new THREE.MeshStandardMaterial({
    color: THEMES.copper.secondary,
    roughness: 0.25,
    metalness: 0.85,
    transparent: true,
    opacity: 0.22,
    flatShading: true,
  });
  const innerCore = new THREE.Mesh(innerGeo, innerMat);
  coreGroup.add(innerCore);

  const ringGeo1 = new THREE.TorusGeometry(3.15, 0.015, 8, 96);
  const ringMat = new THREE.MeshBasicMaterial({
    color: THEMES.copper.primary,
    transparent: true,
    opacity: 0.28,
  });
  const ring1 = new THREE.Mesh(ringGeo1, ringMat);
  ring1.rotation.set(1.1, 0.3, 0);
  coreGroup.add(ring1);

  const ringGeo2 = new THREE.TorusGeometry(3.85, 0.01, 8, 96);
  const ring2 = new THREE.Mesh(ringGeo2, ringMat);
  ring2.rotation.set(-0.6, 0.8, 0.2);
  coreGroup.add(ring2);

  // Secondary floating geometric shards across depth
  const shards = [];
  const shardGeo = new THREE.TetrahedronGeometry(0.24, 0);
  const shardMat = new THREE.MeshStandardMaterial({
    color: THEMES.copper.primary,
    roughness: 0.3,
    metalness: 0.75,
    transparent: true,
    opacity: 0.55,
  });
  for (let i = 0; i < 18; i++) {
    const m = new THREE.Mesh(shardGeo, shardMat);
    const angle = (i / 18) * Math.PI * 2;
    const radius = 5.2 + (i % 4) * 1.45;
    m.position.set(
      Math.cos(angle) * radius * 1.25,
      ((i % 5) - 2) * 1.9,
      -4 - (i % 6) * 2.1
    );
    m.userData = {
      baseY: m.position.y,
      speed: 0.4 + (i % 5) * 0.14,
      phase: i * 0.9,
    };
    group.add(m);
    shards.push(m);
  }

  // Subtle depth grid floor
  const grid = new THREE.GridHelper(48, 36, THEMES.copper.grid, THEMES.copper.grid);
  grid.position.set(0, -5.5, -6);
  grid.material.transparent = true;
  grid.material.opacity = 0.22;
  scene.add(grid);

  // 3D Particle Starfield / Dust
  const count = 320;
  const positions = new Float32Array(count * 3);
  for (let i = 0; i < count; i++) {
    positions[i * 3] = (Math.random() - 0.5) * 26;
    positions[i * 3 + 1] = (Math.random() - 0.5) * 18;
    positions[i * 3 + 2] = (Math.random() - 0.5) * 18 - 4;
  }
  const dustGeo = new THREE.BufferGeometry();
  dustGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  const dustMat = new THREE.PointsMaterial({
    color: THEMES.copper.dust,
    size: 0.055,
    transparent: true,
    opacity: 0.65,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  const dust = new THREE.Points(dustGeo, dustMat);
  scene.add(dust);

  // Lighting
  const ambient = new THREE.AmbientLight(0xffffff, 0.9);
  scene.add(ambient);
  const keyLight = new THREE.PointLight(THEMES.copper.primary, 22, 24);
  keyLight.position.set(5, 4, 6);
  scene.add(keyLight);
  const rimLight = new THREE.PointLight(THEMES.copper.secondary, 14, 22);
  rimLight.position.set(-6, -3, 3);
  scene.add(rimLight);

  const abort = new AbortController();
  const opt = { signal: abort.signal };

  let targetMx = 0;
  let targetMy = 0;
  let mx = 0;
  let my = 0;
  let scrollRatio = 0;
  let weatherBoost = 1;
  let currentTheme = 'copper';

  function applyTheme(name) {
    const t = THEMES[name] || THEMES.copper;
    currentTheme = name;
    wireMat.color.setHex(t.primary);
    innerMat.color.setHex(t.secondary);
    ringMat.color.setHex(t.primary);
    shardMat.color.setHex(t.primary);
    dustMat.color.setHex(t.dust);
    keyLight.color.setHex(t.primary);
    rimLight.color.setHex(t.secondary);
    if (Array.isArray(grid.material)) {
      grid.material.forEach(m => m.color.setHex(t.grid));
    } else {
      grid.material.color.setHex(t.grid);
    }
  }

  addEventListener('pointermove', e => {
    if (e.pointerType !== 'mouse') return;
    targetMx = (e.clientX / innerWidth - 0.5) * 2;
    targetMy = (e.clientY / innerHeight - 0.5) * 2;
  }, { ...opt, passive: true });

  addEventListener('scroll', () => {
    const max = Math.max(1, document.documentElement.scrollHeight - innerHeight);
    scrollRatio = Math.min(1, Math.max(0, scrollY / max));
  }, { ...opt, passive: true });

  addEventListener('studio:theme', e => {
    if (e.detail?.theme) applyTheme(e.detail.theme);
  }, opt);

  addEventListener('studio:weather', e => {
    const cond = e.detail?.condition;
    weatherBoost = cond === 'rain' ? 1.85 : cond === 'cloud' ? 1.25 : 1;
  }, opt);

  function resize() {
    const w = innerWidth;
    const h = innerHeight;
    if (!w || !h) return;
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h, false);
  }
  addEventListener('resize', resize, { ...opt, passive: true });
  resize();

  let frame = 0;
  let last = performance.now();

  function renderFrame(t) {
    const dt = Math.min((t - last) / 1000, 0.05);
    last = t;

    if (!document.hidden) {
      const motion = reduced.matches ? 0.15 : 1;
      mx += (targetMx - mx) * 0.06;
      my += (targetMy - my) * 0.06;

      const elapsed = t * 0.001 * motion * weatherBoost;

      // Shift core across screen as user scrolls through sections
      const targetCoreX = 3.2 - Math.sin(scrollRatio * Math.PI * 1.4) * 5.8;
      const targetCoreY = 0.4 - scrollRatio * 1.6;
      coreGroup.position.x += (targetCoreX - coreGroup.position.x) * 0.05;
      coreGroup.position.y += (targetCoreY - coreGroup.position.y) * 0.05;

      mainWire.rotation.y = elapsed * 0.22 + scrollRatio * 3.2;
      mainWire.rotation.x = elapsed * 0.13 + my * 0.3;

      innerCore.rotation.y = -elapsed * 0.36;
      innerCore.rotation.z = elapsed * 0.2;
      const pulse = 1 + Math.sin(elapsed * 1.6) * 0.06;
      innerCore.scale.setScalar(pulse);

      ring1.rotation.z = elapsed * 0.28;
      ring2.rotation.x = -0.6 + elapsed * 0.18;

      for (const s of shards) {
        s.rotation.x += dt * s.userData.speed * motion;
        s.rotation.y += dt * s.userData.speed * 0.8 * motion;
        s.position.y = s.userData.baseY + Math.sin(elapsed * 0.9 + s.userData.phase) * 0.35;
      }

      dust.rotation.y = elapsed * 0.025 + mx * 0.08;
      dust.rotation.x = -my * 0.05 + scrollRatio * 0.45;

      camera.position.x += (mx * 0.95 - camera.position.x) * 0.05;
      camera.position.y += (-my * 0.6 + 0.35 - scrollRatio * 1.1 - camera.position.y) * 0.05;
      camera.lookAt(0, -scrollRatio * 0.9, -2);

      renderer.render(scene, camera);
    }

    frame = requestAnimationFrame(renderFrame);
  }

  frame = requestAnimationFrame(renderFrame);

  return () => {
    cancelAnimationFrame(frame);
    abort.abort();
    icoGeo.dispose();
    icoWire.dispose();
    innerGeo.dispose();
    ringGeo1.dispose();
    ringGeo2.dispose();
    shardGeo.dispose();
    dustGeo.dispose();
    wireMat.dispose();
    innerMat.dispose();
    ringMat.dispose();
    shardMat.dispose();
    dustMat.dispose();
    grid.geometry?.dispose();
    if (Array.isArray(grid.material)) grid.material.forEach(m => m.dispose());
    else grid.material?.dispose();
    renderer.dispose();
  };
}
