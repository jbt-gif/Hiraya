/* ═══════════════════════════════════════════════════
   HIRAYA — Three.js Particle System v2
   Ball → Explosion → AI Flow → Build → Converge
   Circular soft dust particles (canvas sprite texture)
═══════════════════════════════════════════════════ */

(function () {
  'use strict';

  if (typeof THREE === 'undefined') {
    console.warn('Hiraya Particles: Three.js not loaded.');
    return;
  }

  /* Skip entirely for reduced-motion preference */
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  const isMobile = window.innerWidth < 768 || /Mobi|Android|iPhone|iPad/i.test(navigator.userAgent);
  const N   = isMobile ? 800 : 3200;
  let   W   = window.innerWidth;
  let   H   = window.innerHeight;
  const DPR = isMobile ? 1 : Math.min(window.devicePixelRatio, 2);

  const canvas   = document.getElementById('particle-canvas');
  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: false });
  renderer.setSize(W, H);
  renderer.setPixelRatio(DPR);

  const scene  = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(70, W / H, 0.1, 100);
  camera.position.z = 5.5;

  /* ── Soft circular dust sprite ───────────────── */
  function makeSprite() {
    const sz  = 64;
    const c   = document.createElement('canvas');
    c.width   = c.height = sz;
    const ctx = c.getContext('2d');
    const g   = ctx.createRadialGradient(sz/2, sz/2, 0, sz/2, sz/2, sz/2);
    g.addColorStop(0,    'rgba(255,255,255,1)');
    g.addColorStop(0.20, 'rgba(255,255,255,0.95)');
    g.addColorStop(0.50, 'rgba(255,255,255,0.4)');
    g.addColorStop(0.80, 'rgba(255,255,255,0.08)');
    g.addColorStop(1,    'rgba(255,255,255,0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, sz, sz);
    return new THREE.CanvasTexture(c);
  }

  /* ── Geometry + Material ────────────────────── */
  const geometry  = new THREE.BufferGeometry();
  const posBuffer = new Float32Array(N * 3);
  const colBuffer = new Float32Array(N * 3);

  for (let i = 0; i < N; i++) {
    const t = i / N;
    colBuffer[i * 3]     = 0.18 + t * 0.22;  // R: 0.18–0.40
    colBuffer[i * 3 + 1] = 0.58 + t * 0.28;  // G: 0.58–0.86
    colBuffer[i * 3 + 2] = 1.0;               // B: full
  }

  const posAttr = new THREE.BufferAttribute(posBuffer, 3);
  posAttr.setUsage(THREE.DynamicDrawUsage);
  geometry.setAttribute('position', posAttr);
  geometry.setAttribute('color', new THREE.BufferAttribute(colBuffer, 3));

  const material = new THREE.PointsMaterial({
    size:            0.06,
    map:             makeSprite(),
    vertexColors:    true,
    blending:        THREE.AdditiveBlending,
    transparent:     true,
    opacity:         0.88,
    depthWrite:      false,
    sizeAttenuation: true,
  });

  const points = new THREE.Points(geometry, material);
  scene.add(points);

  /* ── State Generators ───────────────────────── */

  /* STATE 0 — BALL: tight compressed sphere */
  function genBall(n) {
    const p = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) {
      const r     = Math.pow(Math.random(), 0.5) * 0.55;
      const theta = Math.random() * Math.PI * 2;
      const phi   = Math.acos(2 * Math.random() - 1);
      p[i * 3]     = r * Math.sin(phi) * Math.cos(theta);
      p[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta);
      p[i * 3 + 2] = r * Math.cos(phi);
    }
    return p;
  }

  /* STATE 1 — EXPLODE: particles scattered far from center */
  function genExplode(n) {
    const p = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) {
      const r     = 4.5 + Math.random() * 5.5;
      const theta = Math.random() * Math.PI * 2;
      const phi   = Math.acos(2 * Math.random() - 1);
      p[i * 3]     = r * Math.sin(phi) * Math.cos(theta);
      p[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta) * 0.65;
      p[i * 3 + 2] = r * Math.cos(phi) * 0.35;
    }
    return p;
  }

  /* STATE 2 — AI FLOW: neural network topology (base positions for drift) */
  function genAIFlow(n) {
    const p     = new Float32Array(n * 3);
    const nodes = [];
    for (let j = 0; j < 55; j++) {
      const phi   = Math.acos(-1 + (2 * j) / 55);
      const theta = Math.sqrt(55 * Math.PI) * phi;
      nodes.push([
        2.6 * Math.cos(theta) * Math.sin(phi),
        2.6 * Math.sin(theta) * Math.sin(phi) * 0.58,
        2.6 * Math.cos(phi)   * 0.32,
      ]);
    }
    for (let i = 0; i < n; i++) {
      const frac = i / n;
      if (frac < 0.14) {
        const nd     = nodes[i % 55];
        p[i * 3]     = nd[0] + (Math.random() - 0.5) * 0.16;
        p[i * 3 + 1] = nd[1] + (Math.random() - 0.5) * 0.16;
        p[i * 3 + 2] = nd[2] + (Math.random() - 0.5) * 0.1;
      } else if (frac < 0.78) {
        const a = nodes[Math.floor(Math.random() * 55)];
        const b = nodes[Math.floor(Math.random() * 55)];
        const t = Math.random();
        p[i * 3]     = a[0] + (b[0] - a[0]) * t;
        p[i * 3 + 1] = a[1] + (b[1] - a[1]) * t;
        p[i * 3 + 2] = a[2] + (b[2] - a[2]) * t;
      } else {
        p[i * 3]     = (Math.random() - 0.5) * 7;
        p[i * 3 + 1] = (Math.random() - 0.5) * 5;
        p[i * 3 + 2] = (Math.random() - 0.5) * 2.2;
      }
    }
    return p;
  }

  /* STATE 3 — BUILD: 3-D lattice */
  function genBuild(n) {
    const p = new Float32Array(n * 3);
    const G = 10;
    for (let i = 0; i < n; i++) {
      if (i < G * G * G) {
        const ix = i % G;
        const iy = Math.floor(i / G)       % G;
        const iz = Math.floor(i / (G * G)) % G;
        p[i * 3]     = (ix / (G - 1) - 0.5) * 6;
        p[i * 3 + 1] = (iy / (G - 1) - 0.5) * 4.5;
        p[i * 3 + 2] = (iz / (G - 1) - 0.5) * 2.2;
      } else {
        p[i * 3]     = (Math.random() - 0.5) * 8;
        p[i * 3 + 1] = (Math.random() - 0.5) * 6;
        p[i * 3 + 2] = (Math.random() - 0.5) * 3;
      }
    }
    return p;
  }

  /* STATE 4 — CONVERGE: collapse to center */
  function genConverge(n) {
    const p = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) {
      const r     = Math.random() * 0.3;
      const theta = Math.random() * Math.PI * 2;
      const phi   = Math.random() * Math.PI;
      p[i * 3]     = r * Math.sin(phi) * Math.cos(theta);
      p[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta);
      p[i * 3 + 2] = r * Math.cos(phi);
    }
    return p;
  }

  /* ── Pre-compute all states ─────────────────── */
  const AI_BASE = genAIFlow(N);  // keep reference for drift calculation
  const STATES  = [
    genBall(N),     // 0
    genExplode(N),  // 1
    AI_BASE,        // 2
    genBuild(N),    // 3
    genConverge(N), // 4
  ];

  /* Per-particle drift seeds for organic AI motion */
  const drift = new Float32Array(N * 3);
  for (let i = 0; i < N; i++) {
    drift[i * 3]     = 0.3 + Math.random() * 0.7;   // x freq
    drift[i * 3 + 1] = 0.2 + Math.random() * 0.6;   // y freq
    drift[i * 3 + 2] = Math.random() * Math.PI * 2;  // phase offset
  }

  /* Set initial positions */
  posBuffer.set(STATES[0]);
  geometry.attributes.position.needsUpdate = true;

  /* ── Easing ─────────────────────────────────── */
  function easeInOutCubic(t) {
    return t < 0.5
      ? 4 * t * t * t
      : 1 - Math.pow(-2 * t + 2, 3) / 2;
  }

  function lerpStates(fromIdx, toIdx, rawT) {
    const t   = easeInOutCubic(Math.max(0, Math.min(1, rawT)));
    const src = STATES[fromIdx];
    const dst = STATES[toIdx];
    const arr = geometry.attributes.position.array;
    for (let i = 0; i < N * 3; i++) {
      arr[i] = src[i] + (dst[i] - src[i]) * t;
    }
    geometry.attributes.position.needsUpdate = true;
  }

  /* ── Render loop ────────────────────────────── */
  let time     = 0;
  let lastProg = -1;

  function tick() {
    requestAnimationFrame(tick);
    time += 0.006;

    const prog = window.particleProgress || 0;
    const raw  = prog * 4;
    const seg  = Math.min(Math.floor(raw), 3);
    const segT = raw - seg;

    if (Math.abs(prog - lastProg) > 0.0003 || seg === 2) {
      lastProg = prog;

      if (seg === 2) {
        /* AI FLOW: lerp toward next state AND apply slow organic drift */
        const t   = easeInOutCubic(Math.max(0, Math.min(1, segT)));
        const src = STATES[2];
        const dst = STATES[3];
        const arr = geometry.attributes.position.array;
        const driftAmt = (1 - t) * 0.14;  // drift fades as we move to next state

        for (let i = 0; i < N; i++) {
          const bx = src[i * 3]     + (dst[i * 3]     - src[i * 3])     * t;
          const by = src[i * 3 + 1] + (dst[i * 3 + 1] - src[i * 3 + 1]) * t;
          const bz = src[i * 3 + 2] + (dst[i * 3 + 2] - src[i * 3 + 2]) * t;

          arr[i * 3]     = bx + Math.sin(time * drift[i * 3]     + drift[i * 3 + 2]) * driftAmt;
          arr[i * 3 + 1] = by + Math.cos(time * drift[i * 3 + 1] + drift[i * 3 + 2]) * driftAmt * 0.75;
          arr[i * 3 + 2] = bz;
        }
        geometry.attributes.position.needsUpdate = true;

      } else {
        lerpStates(Math.min(seg, 3), Math.min(seg + 1, 4), segT);
      }
    }

    /* Slow rotation — less in AI state so drift is visible */
    if (seg === 2) {
      points.rotation.y = time * 0.006;
      points.rotation.x = Math.sin(time * 0.12) * 0.004;
    } else {
      points.rotation.y = time * 0.018;
      points.rotation.x = Math.sin(time * 0.18) * 0.01;
    }

    renderer.render(scene, camera);
  }

  tick();

  /* ── Resize ─────────────────────────────────── */
  window.addEventListener('resize', () => {
    W = window.innerWidth;
    H = window.innerHeight;
    camera.aspect = W / H;
    camera.updateProjectionMatrix();
    renderer.setSize(W, H);
  }, { passive: true });

  window.particlesReady = true;

}());
