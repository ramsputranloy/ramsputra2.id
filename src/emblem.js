import * as THREE from 'three';

const THEME_ACCENTS = {
  copper: 0xe7a477,
  cyber: 0x6ce5ff,
  emerald: 0x5ce0a8,
};

// A beveled, physical version of the RP studio mark with interactive materials and inertia.
export function mountEmblem(surface, onMotionChange) {
  const canvas = surface.querySelector('canvas');
  const fallback = surface.querySelector('.emblem-fallback');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let playing = !reduced.matches;
  let dragging = null;
  let frame = 0;
  let last = 0;
  let visible = true;
  let materialMode = 'copper';
  let velX = 0;
  let velY = 0;
  let targetZoom = 5.6;

  const rotation = new THREE.Euler(0.18, -0.48, -0.06);
  const abort = new AbortController();
  const options = { signal: abort.signal };

  let renderer = null;
  try {
    renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: 'low-power' });
    renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 1.8));
    renderer.setClearColor(0x000000, 0);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
  } catch {
    canvas.hidden = true;
    fallback.hidden = false;
  }

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(35, 1, 0.1, 30);
  camera.position.z = targetZoom;

  const group = new THREE.Group();
  scene.add(group);

  // Brushed copper highlights stay visible without an external environment map.
  const finish = document.createElement('canvas');
  finish.width = finish.height = 256;
  const brush = finish.getContext('2d');
  const gradient = brush.createLinearGradient(0, 0, 256, 256);
  for (const [at, color] of [
    [0, '#895032'], [0.22, '#c87d4d'], [0.36, '#f1b581'],
    [0.48, '#ad633b'], [0.59, '#e3a16a'], [0.78, '#a65c34'], [1, '#754125'],
  ]) {
    gradient.addColorStop(at, color);
  }
  brush.fillStyle = gradient;
  brush.fillRect(0, 0, 256, 256);
  for (let y = 0; y < 256; y += 2) {
    brush.fillStyle = y % 4 ? '#fff0d518' : '#48230e16';
    brush.fillRect(0, y, 256, 1);
  }
  const finishMap = new THREE.CanvasTexture(finish);
  finishMap.colorSpace = THREE.SRGBColorSpace;
  finishMap.repeat.set(0.45, 0.58);
  finishMap.offset.set(0.5, 0.5);

  const copperFace = new THREE.MeshStandardMaterial({ color: 0xffffff, map: finishMap, metalness: 0.44, roughness: 0.26 });
  const copperEdge = new THREE.MeshStandardMaterial({ color: 0x754322, metalness: 0.58, roughness: 0.32 });

  const obsidianFace = new THREE.MeshStandardMaterial({ color: 0x1c1e24, metalness: 0.92, roughness: 0.14 });
  const obsidianEdge = new THREE.MeshStandardMaterial({ color: 0xe7a477, metalness: 0.78, roughness: 0.22, emissive: 0x452613, emissiveIntensity: 0.5 });

  const holoFace = new THREE.MeshBasicMaterial({ color: 0xe7a477, wireframe: true, transparent: true, opacity: 0.85 });
  const holoEdge = new THREE.MeshBasicMaterial({ color: 0xf3bd94, wireframe: true, transparent: true, opacity: 0.45 });

  const trim = new THREE.MeshStandardMaterial({ color: 0xd99058, metalness: 0.55, roughness: 0.26 });
  const trimAlt = new THREE.MeshStandardMaterial({ color: 0xf3bd94, metalness: 0.7, roughness: 0.2, emissive: 0x6b3f20, emissiveIntensity: 0.35 });

  const shape = (points, holes = []) => {
    const s = new THREE.Shape();
    points.forEach(([x, y], i) => (i ? s.lineTo(x, y) : s.moveTo(x, y)));
    s.closePath();
    for (const coords of holes) {
      const p = new THREE.Path();
      coords.forEach(([x, y], i) => (i ? p.lineTo(x, y) : p.moveTo(x, y)));
      p.closePath();
      s.holes.push(p);
    }
    return s;
  };

  const letters = [
    shape(
      [[-0.94, -0.8], [-0.94, 0.8], [-0.28, 0.8], [0.03, 0.64], [0.1, 0.35], [-0.01, 0.08], [-0.25, -0.04], [0.16, -0.8], [-0.2, -0.8], [-0.58, -0.11], [-0.61, -0.11], [-0.61, -0.8]],
      [[[-0.61, 0.18], [-0.32, 0.18], [-0.22, 0.27], [-0.22, 0.47], [-0.32, 0.55], [-0.61, 0.55]]]
    ),
    shape(
      [[0.2, -0.8], [0.2, 0.8], [0.69, 0.8], [0.98, 0.63], [1.04, 0.3], [0.93, 0.05], [0.68, -0.08], [0.51, -0.08], [0.51, -0.8]],
      [[[0.51, 0.18], [0.68, 0.18], [0.77, 0.27], [0.77, 0.46], [0.68, 0.55], [0.51, 0.55]]]
    ),
  ];

  const geometries = [];
  const letterMeshes = [];
  for (const s of letters) {
    const g = new THREE.ExtrudeGeometry(s, {
      depth: 0.22,
      bevelEnabled: true,
      bevelThickness: 0.045,
      bevelSize: 0.04,
      bevelSegments: 4,
      curveSegments: 12,
    });
    g.translate(0, 0, -0.11);
    geometries.push(g);
    const m = new THREE.Mesh(g, [copperFace, copperEdge]);
    letterMeshes.push(m);
    group.add(m);
  }

  // Dual gyro rings and orbiting nodes
  const ringGeometry = new THREE.TorusGeometry(1.34, 0.013, 8, 120);
  const outerRingGeo = new THREE.TorusGeometry(1.54, 0.008, 8, 120);
  geometries.push(ringGeometry, outerRingGeo);

  const ring = new THREE.Mesh(ringGeometry, trim);
  ring.rotation.set(0.48, -0.2, -0.22);
  group.add(ring);

  const outerRing = new THREE.Mesh(outerRingGeo, trimAlt);
  outerRing.rotation.set(-0.55, 0.45, 0.28);
  group.add(outerRing);

  const dotGeometry = new THREE.SphereGeometry(0.052, 12, 8);
  const nodeGeo = new THREE.OctahedronGeometry(0.055, 0);
  geometries.push(dotGeometry, nodeGeo);

  const dot = new THREE.Mesh(dotGeometry, copperFace);
  dot.position.set(1.25, 0.25, 0.22);
  group.add(dot);

  const sat = new THREE.Mesh(nodeGeo, trimAlt);
  sat.position.set(-1.35, -0.35, 0.18);
  group.add(sat);

  scene.add(new THREE.AmbientLight(0xffdec0, 1.6));
  const key = new THREE.DirectionalLight(0xffe1b9, 3.2);
  key.position.set(-3, 4, 5);
  scene.add(key);
  const rim = new THREE.DirectionalLight(0xff9d54, 2.3);
  rim.position.set(3, -2, -3);
  scene.add(rim);

  function setMaterial(mode) {
    materialMode = mode;
    const pair = mode === 'obsidian'
      ? [obsidianFace, obsidianEdge]
      : mode === 'holo'
        ? [holoFace, holoEdge]
        : [copperFace, copperEdge];
    for (const m of letterMeshes) m.material = pair;
    dot.material = pair[0];
    draw();
  }

  function applyTheme(theme) {
    const hex = THEME_ACCENTS[theme] || THEME_ACCENTS.copper;
    holoFace.color.setHex(hex);
    holoEdge.color.setHex(hex);
    obsidianEdge.color.setHex(hex);
    trim.color.setHex(hex);
    trimAlt.color.setHex(hex);
    rim.color.setHex(hex);
    draw();
  }

  function draw() {
    group.rotation.copy(rotation);
    camera.position.z += (targetZoom - camera.position.z) * 0.2;
    if (renderer) renderer.render(scene, camera);
    else fallback.style.transform = `perspective(350px) rotateX(${rotation.x}rad) rotateY(${rotation.y}rad) rotateZ(${rotation.z}rad)`;
  }

  function resize() {
    const { width, height } = surface.getBoundingClientRect();
    if (!width || !height) return;
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
    renderer?.setSize(width, height, false);
    draw();
  }

  function updateMotion() { onMotionChange(playing); }
  function toggle() { playing = !playing; updateMotion(); draw(); }
  function reset() {
    rotation.set(0.18, -0.48, -0.06);
    velX = 0;
    velY = 0;
    targetZoom = 5.6;
    draw();
  }

  surface.addEventListener('pointerdown', e => {
    if (e.button !== 0) return;
    dragging = { x: e.clientX, y: e.clientY };
    velX = 0;
    velY = 0;
    surface.setPointerCapture(e.pointerId);
  }, options);

  surface.addEventListener('pointermove', e => {
    if (!dragging) return;
    const dx = e.clientX - dragging.x;
    const dy = e.clientY - dragging.y;
    velY = dx * 0.012;
    velX = dy * 0.012;
    rotation.y += velY;
    rotation.x += velX;
    dragging = { x: e.clientX, y: e.clientY };
    draw();
  }, options);

  for (const name of ['pointerup', 'pointercancel', 'lostpointercapture']) {
    surface.addEventListener(name, () => { dragging = null; }, options);
  }

  surface.addEventListener('dblclick', reset, options);

  surface.addEventListener('wheel', e => {
    if (!surface.closest('.emblem-expanded')) return;
    e.preventDefault();
    targetZoom = THREE.MathUtils.clamp(targetZoom + e.deltaY * 0.004, 3.6, 8.2);
  }, { ...options, passive: false });

  surface.addEventListener('keydown', e => {
    if (!['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Home'].includes(e.key)) return;
    e.preventDefault();
    if (e.key === 'Home') reset();
    else {
      if (e.key === 'ArrowLeft') rotation.y -= 0.18;
      if (e.key === 'ArrowRight') rotation.y += 0.18;
      if (e.key === 'ArrowUp') rotation.x -= 0.18;
      if (e.key === 'ArrowDown') rotation.x += 0.18;
      draw();
    }
  }, options);

  addEventListener('studio:theme', e => {
    if (e.detail?.theme) applyTheme(e.detail.theme);
  }, options);

  const observer = new ResizeObserver(resize);
  observer.observe(surface);
  const intersection = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; });
  intersection.observe(surface);
  reduced.addEventListener('change', () => { if (reduced.matches && playing) toggle(); }, options);

  function tick(t) {
    const dt = Math.min(t - last, 50);
    last = t;
    if (visible && !document.hidden) {
      if (!dragging) {
        if (Math.abs(velX) > 0.0002 || Math.abs(velY) > 0.0002) {
          rotation.y += velY;
          rotation.x += velX;
          velX *= 0.92;
          velY *= 0.92;
        }
        if (playing) {
          rotation.y += dt * 0.00028;
          ring.rotation.z += dt * 0.00045;
          outerRing.rotation.x -= dt * 0.00032;
          const a = t * 0.0012;
          dot.position.set(Math.cos(a) * 1.32, Math.sin(a) * 0.55, Math.sin(a) * 0.42);
          sat.position.set(Math.cos(-a * 0.8 + 2) * 1.48, Math.sin(-a * 0.8 + 2) * 0.72, Math.cos(-a * 0.8) * 0.35);
          sat.rotation.y += dt * 0.002;
        }
      }
      draw();
    }
    frame = requestAnimationFrame(tick);
  }

  updateMotion();
  resize();
  frame = requestAnimationFrame(tick);

  return {
    toggle,
    reset,
    setMaterial,
    getMaterial: () => materialMode,
    dispose() {
      cancelAnimationFrame(frame);
      abort.abort();
      observer.disconnect();
      intersection.disconnect();
      geometries.forEach(g => g.dispose());
      finishMap.dispose();
      [copperFace, copperEdge, obsidianFace, obsidianEdge, holoFace, holoEdge, trim, trimAlt].forEach(m => m.dispose());
      renderer?.dispose();
    },
  };
}
