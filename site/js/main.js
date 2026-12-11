// Portfolio site: decorative motion on top of a page that works without JavaScript.
// Loaded with defer, after js/vendor/three.min.js (Three.js r128, MIT, also deferred), so the DOM and THREE are ready.
document.documentElement.classList.add('js');
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---------- Background: grid + drifting QA glyphs + sweeping "test run" line ---------- */
(() => {
  const c = document.getElementById('qa-bg');
  if (!c) return;
  const x = c.getContext('2d');
  const GLYPHS = ['✓', '✓', '✓', '✕', '{ }', 'expect()', '200 OK', 'assert', 'PASS', 'toBeVisible()', '#bug', '◇', '</>', '✓ 92%', 'retry'];
  let W, H, dpr, items = [], t = 0;
  function size() {
    dpr = Math.min(devicePixelRatio || 1, 2);
    W = c.width = innerWidth * dpr; H = c.height = innerHeight * dpr;
    const n = Math.round(innerWidth * innerHeight / 38000);
    items = Array.from({ length: n }, () => ({
      x: Math.random() * W, y: Math.random() * H,
      s: (Math.random() * 0.25 + 0.1) * dpr, g: GLYPHS[Math.random() * GLYPHS.length | 0],
      a: Math.random() * 0.12 + 0.04, f: (11 + Math.random() * 6) * dpr, ph: Math.random() * 6.28,
    }));
  }
  function draw() {
    x.clearRect(0, 0, W, H);
    // grid
    const step = 56 * dpr, oy = (scrollY * 0.15 * dpr) % step;
    x.strokeStyle = 'rgba(77,141,255,0.045)'; x.lineWidth = 1;
    x.beginPath();
    for (let i = 0; i < W; i += step) { x.moveTo(i, 0); x.lineTo(i, H); }
    for (let j = -oy; j < H; j += step) { x.moveTo(0, j); x.lineTo(W, j); }
    x.stroke();
    // grid nodes: "test points"
    for (let i = 0; i < W; i += step) for (let j = -oy; j < H; j += step) {
      const k = Math.sin(i * 0.013 + j * 0.007 + t * 0.02);
      if (k > 0.96) { x.fillStyle = `rgba(77,141,255,${(k - 0.96) * 6})`; x.fillRect(i - 1.5 * dpr, j - 1.5 * dpr, 3 * dpr, 3 * dpr); }
    }
    // sweeping scan line
    const sy = ((t * 1.2 * dpr) % (H + 400 * dpr)) - 200 * dpr;
    const gr = x.createLinearGradient(0, sy - 120 * dpr, 0, sy);
    gr.addColorStop(0, 'rgba(77,141,255,0)'); gr.addColorStop(1, 'rgba(77,141,255,0.05)');
    x.fillStyle = gr; x.fillRect(0, sy - 120 * dpr, W, 120 * dpr);
    // glyphs
    x.textAlign = 'center';
    for (const p of items) {
      const near = Math.abs(p.y - sy) < 60 * dpr;
      const isX = p.g === '✕';
      x.font = `600 ${p.f}px ui-monospace, Consolas, monospace`;
      x.fillStyle = isX && near ? `rgba(255,107,107,${p.a + 0.25})`
        : near ? `rgba(120,170,255,${p.a + 0.2})`
        : `rgba(163,176,196,${p.a})`;
      x.fillText(p.g, p.x, p.y + Math.sin(t * 0.01 + p.ph) * 6 * dpr);
      if (!reduce) { p.y -= p.s; if (p.y < -20 * dpr) { p.y = H + 20 * dpr; p.x = Math.random() * W; } }
    }
    t++;
    if (!reduce) requestAnimationFrame(draw);
  }
  size(); addEventListener('resize', size); draw();
  if (reduce) addEventListener('scroll', draw, { passive: true });
})();

/* ---------- Scroll reveal + stats counters + card glow ---------- */
(() => {
  const io = new IntersectionObserver((es) => es.forEach((e) => {
    if (!e.isIntersecting) return;
    e.target.classList.add('in'); io.unobserve(e.target);
    if (e.target.classList.contains('stats') && !reduce) {
      e.target.querySelectorAll('[data-count]').forEach((el) => {
        // The markup holds the final text ("1,600+" in EN, "1600+" in UK): keep its grouping and restore it at the end.
        const end = +el.dataset.count, suf = el.dataset.suffix || '', final = el.textContent, t0 = performance.now();
        const fmt = final.includes(',') ? (v) => v.toLocaleString('en-US') : String;
        (function tick(now) {
          const k = Math.min((now - t0) / 1400, 1), v = Math.round(end * (1 - Math.pow(1 - k, 3)));
          el.textContent = k < 1 ? fmt(v) + suf : final;
          if (k < 1) requestAnimationFrame(tick);
        })(t0);
      });
    }
  }), { threshold: 0.15 });
  document.querySelectorAll('.reveal, .stats').forEach((el) => io.observe(el));
  document.querySelectorAll('.card').forEach((card) => card.addEventListener('pointermove', (e) => {
    const r = card.getBoundingClientRect();
    card.style.setProperty('--mx', `${e.clientX - r.left}px`);
    card.style.setProperty('--my', `${e.clientY - r.top}px`);
  }));
})();

/* ---------- 3D hero: "system under test" ----------
   A wireframe core covered by test points. A scanning ring sweeps it: points go blue (passed);
   some flash red (bug) and then turn blue (fixed and verified). Skipped without WebGL or THREE. */
(() => {
  const host = document.getElementById('hero-3d');
  if (!window.THREE || !host) return;
  try {
    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
    host.appendChild(renderer.domElement);
    const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(40, 1, 0.1, 100);
    cam.position.set(0, 0, 9.5);
    const root = new THREE.Group(); scene.add(root);
    const BLUE = new THREE.Color('#4d8dff'), DEEP = new THREE.Color('#2f6fe4'), IDLE = new THREE.Color('#2a3a5c'), RED = new THREE.Color('#ff5c6c'), WHITE = new THREE.Color('#ffffff');

    // core: wireframe icosahedron + inner faceted shell
    const core = new THREE.Mesh(new THREE.IcosahedronGeometry(2, 1), new THREE.MeshBasicMaterial({ color: BLUE, wireframe: true, transparent: true, opacity: 0.55 }));
    const shell = new THREE.Mesh(new THREE.IcosahedronGeometry(1.95, 1), new THREE.MeshBasicMaterial({ color: '#0b2a5e', transparent: true, opacity: 0.55 }));
    const inner = new THREE.Mesh(new THREE.OctahedronGeometry(0.75, 0), new THREE.MeshBasicMaterial({ color: DEEP, wireframe: true }));
    root.add(shell, core, inner);

    // outer cage: the "coverage" lattice
    const cage = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.IcosahedronGeometry(3.1, 2)), new THREE.LineBasicMaterial({ color: '#1f2b44', transparent: true, opacity: 0.7 }));
    root.add(cage);

    // test points on a sphere (Fibonacci distribution)
    const N = 140, pos = new Float32Array(N * 3), col = new Float32Array(N * 3), state = [];
    for (let i = 0; i < N; i++) {
      const y = 1 - (i / (N - 1)) * 2, r = Math.sqrt(1 - y * y), th = i * 2.39996;
      const R = 3.1; pos.set([Math.cos(th) * r * R, y * R, Math.sin(th) * r * R], i * 3);
      IDLE.toArray(col, i * 3);
      state.push({ bug: Math.random() < 0.12, hit: -1 });
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    g.setAttribute('color', new THREE.BufferAttribute(col, 3));
    // round soft sprite
    const sc = document.createElement('canvas'); sc.width = sc.height = 64;
    const sx = sc.getContext('2d'), rg = sx.createRadialGradient(32, 32, 0, 32, 32, 32);
    rg.addColorStop(0, 'rgba(255,255,255,1)'); rg.addColorStop(0.35, 'rgba(255,255,255,.9)'); rg.addColorStop(1, 'rgba(255,255,255,0)');
    sx.fillStyle = rg; sx.fillRect(0, 0, 64, 64);
    const pts = new THREE.Points(g, new THREE.PointsMaterial({ size: 0.22, vertexColors: true, map: new THREE.CanvasTexture(sc), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
    root.add(pts);

    // scanning ring: the test run
    const ring = new THREE.Mesh(new THREE.TorusGeometry(3.35, 0.018, 8, 160), new THREE.MeshBasicMaterial({ color: BLUE, transparent: true, opacity: 0.9 }));
    ring.rotation.x = Math.PI / 2; scene.add(ring);
    const halo = new THREE.Mesh(new THREE.RingGeometry(3.1, 3.6, 96), new THREE.MeshBasicMaterial({ color: BLUE, transparent: true, opacity: 0.08, side: THREE.DoubleSide }));
    halo.rotation.x = Math.PI / 2; scene.add(halo);

    // orbiting satellites
    const sats = [0, 1, 2].map((i) => {
      const m = new THREE.Mesh(new THREE.OctahedronGeometry(0.12), new THREE.MeshBasicMaterial({ color: i === 1 ? '#ffffff' : BLUE }));
      scene.add(m); return m;
    });

    function resize() {
      const w = host.clientWidth, h = host.clientHeight;
      renderer.setSize(w, h); cam.aspect = w / h; cam.updateProjectionMatrix();
    }
    resize(); addEventListener('resize', resize);

    let mx = 0, my = 0;
    addEventListener('pointermove', (e) => { mx = e.clientX / innerWidth - 0.5; my = e.clientY / innerHeight - 0.5; });

    let visible = true;
    new IntersectionObserver(([e]) => { visible = e.isIntersecting; }).observe(host);

    const tmp = new THREE.Vector3(), cTmp = new THREE.Color();
    const t0 = performance.now();
    let cycle = 0;
    function frame(now) {
      const t = (now - t0) / 1000;
      const k = (t % 6) / 6; // one "test run" = 6 s
      if (Math.floor(t / 6) !== cycle) { cycle = Math.floor(t / 6); state.forEach((s) => { s.hit = -1; s.bug = Math.random() < 0.12; }); }
      const ringY = 3.4 - k * 6.8;
      ring.position.y = halo.position.y = ringY;
      const rr = Math.sqrt(Math.max(0, 3.4 * 3.4 - ringY * ringY)) / 3.35 + 0.02;
      ring.scale.set(rr, rr, 1); halo.scale.set(rr, rr, 1);
      ring.material.opacity = 0.9 * Math.sin(k * Math.PI);

      root.rotation.y = t * 0.18 + mx * 0.6;
      root.rotation.x = Math.sin(t * 0.3) * 0.12 + my * 0.4;
      root.updateMatrixWorld();
      inner.rotation.x = t * 0.9; inner.rotation.z = t * 0.6;
      cage.rotation.y = -t * 0.05;

      for (let i = 0; i < N; i++) {
        tmp.fromArray(pos, i * 3).applyMatrix4(root.matrixWorld);
        const s = state[i];
        if (s.hit < 0 && tmp.y > ringY) s.hit = t;
        if (s.hit < 0) cTmp.copy(IDLE);
        else {
          const dt = t - s.hit;
          if (s.bug && dt < 1.1) cTmp.copy(RED).multiplyScalar(dt % 0.35 < 0.2 ? 1.4 : 0.8); // bug found, blinking
          else cTmp.copy(BLUE).lerp(WHITE, Math.max(0, 0.6 - dt)); // passed / fixed and verified
        }
        cTmp.toArray(col, i * 3);
      }
      g.attributes.color.needsUpdate = true;

      sats.forEach((m, i) => {
        const a = t * (0.6 + i * 0.25) + i * 2.1, R = 3.9 + i * 0.35;
        m.position.set(Math.cos(a) * R, Math.sin(a * 1.3 + i) * 1.4, Math.sin(a) * R);
        m.rotation.y = t * 2;
      });
      core.material.opacity = 0.45 + Math.sin(t * 2) * 0.1;
      renderer.render(scene, cam);
    }
    function loop(now) { if (visible) frame(now); requestAnimationFrame(loop); }
    if (reduce) frame(performance.now() + 2500); else requestAnimationFrame(loop);
    host.classList.add('ready');
  } catch {
    /* no WebGL: the page works without the 3D layer */
  }
})();
