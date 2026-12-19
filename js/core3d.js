/* Skills: the 3D heart of the tree, rendered with Three.js into one small canvas over the nucleus.
   A rose-quartz glass sphere holds a glass lab flask half full of burgundy-pink liquid. The sphere refracts what is
   inside it and reflects a soft studio room. It turns slowly on its vertical axis with a slight secondary sway.
   Thin glass rings orbit on different axes, each carrying a point of light, and translucent spherical wavefronts
   swell out of the core, thin out and dissolve, one after another. tree.js wakes it when the section scrolls in
   and asks for an extra pulse when a skill is pointed at. Only the core is WebGL; the labels stay HTML. */
import * as THREE from './vendor/three.module.min.js';
import { RoomEnvironment } from './vendor/RoomEnvironment.js';

const canvas = document.querySelector('.core3d');
const tree = document.querySelector('.tree');
const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;

function boot() {
  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: 'high-performance' });
  } catch (e) { return; }   // no WebGL: the drawn nucleus in the SVG stays
  tree.classList.add('has3d');
  const small = () => canvas.clientWidth < 200;
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, small() ? 2 : 1.75));
  renderer.toneMapping = THREE.NeutralToneMapping;
  renderer.toneMappingExposure = 1.0;
  renderer.outputColorSpace = THREE.SRGBColorSpace;

  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 50);
  camera.position.set(0, 0.18, 6.2);
  camera.lookAt(0, 0, 0);

  const key = new THREE.DirectionalLight(0xfff1f4, 1.6); key.position.set(-2.5, 3, 4); scene.add(key);
  const rim = new THREE.DirectionalLight(0xffc4d6, 1.1); rim.position.set(3, -1.5, -2); scene.add(rim);

  const core = new THREE.Group(); scene.add(core);
  // a soft rim: transparent where the surface faces you, tinted where it turns away
  function fresnel(color, alpha, power, side) {
    return new THREE.ShaderMaterial({
      transparent: true, depthWrite: false, side,
      uniforms: { uColor: { value: new THREE.Color(color) }, uAlpha: { value: alpha }, uPow: { value: power } },
      vertexShader: 'varying vec3 vN; varying vec3 vV; void main(){ vec4 mv = modelViewMatrix * vec4(position,1.0); vN = normalize(normalMatrix*normal); vV = normalize(-mv.xyz); gl_Position = projectionMatrix*mv; }',
      fragmentShader: 'uniform vec3 uColor; uniform float uAlpha; uniform float uPow; varying vec3 vN; varying vec3 vV; void main(){ float f = pow(1.0 - abs(dot(vN, vV)), uPow); gl_FragColor = vec4(uColor, f * uAlpha); }'
    });
  }

  // ---- the flask: an Erlenmeyer profile turned on a lathe ----
  const P = (x, y) => new THREE.Vector2(x, y);
  const outer = [P(0, -0.56), P(0.36, -0.56), P(0.43, -0.54), P(0.46, -0.49), P(0.45, -0.43), P(0.13, 0.15),
    P(0.115, 0.2), P(0.115, 0.44), P(0.15, 0.47), P(0.15, 0.51), P(0.1, 0.52)];
  const flaskGlass = new THREE.MeshPhysicalMaterial({
    color: 0xfff4f7, metalness: 0, roughness: 0.03, transparent: true, opacity: 0.42, side: THREE.DoubleSide,
    clearcoat: 1, clearcoatRoughness: 0.03, envMapIntensity: 2.4, depthWrite: false, specularIntensity: 1
  });
  const flaskGeo = new THREE.LatheGeometry(outer, 96);
  const flask = new THREE.Mesh(flaskGeo, flaskGlass);
  flask.renderOrder = 3;
  // the glass edge, where it is seen side-on, reads a little darker
  const flaskEdge = new THREE.Mesh(flaskGeo, fresnel(0xb24a72, 0.55, 1.6, THREE.FrontSide));
  flaskEdge.renderOrder = 3;
  const LEVEL = -0.16;
  // the liquid fills the flask up to LEVEL; work out the flask's radius there for the surface
  const rAt = (y) => { for (let i = 1; i < outer.length; i++) { const a = outer[i - 1], b = outer[i]; if (y >= a.y && y <= b.y) return a.x + (b.x - a.x) * (y - a.y) / (b.y - a.y); } return 0.1; };
  const inner = [P(0, -0.53), P(0.34, -0.53), P(0.41, -0.51), P(0.43, -0.47), P(0.425, -0.43), P(rAt(LEVEL) - 0.025, LEVEL), P(0, LEVEL)];
  const liquidMat = new THREE.MeshPhysicalMaterial({
    color: 0x7e0d2c, roughness: 0.12, metalness: 0, clearcoat: 1, clearcoatRoughness: 0.06,
    sheen: 0.35, sheenColor: new THREE.Color(0xff8fb0), emissive: 0x3d0414, emissiveIntensity: 0.3, envMapIntensity: 1.2
  });
  const liquid = new THREE.Mesh(new THREE.LatheGeometry(inner, 96), liquidMat);
  // a lighter meniscus ring on the surface
  const meniscus = new THREE.Mesh(new THREE.TorusGeometry(rAt(LEVEL) - 0.03, 0.012, 10, 96), new THREE.MeshPhysicalMaterial({ color: 0xe0587f, roughness: 0.2, clearcoat: 1, emissive: 0x5a0a22, emissiveIntensity: 0.3 }));
  meniscus.rotation.x = Math.PI / 2; meniscus.position.y = LEVEL;
  const flaskG = new THREE.Group(); flaskG.add(liquid, meniscus, flask, flaskEdge);
  flaskG.scale.setScalar(1.38); flaskG.position.y = 0.02; flaskG.rotation.z = -0.1;
  core.add(flaskG);

  // ---- the rose-quartz sphere ----
  // rose-quartz glass: a light rose body, darker toward the rim, with the room's light caught on its surface
  const sphereMat = new THREE.MeshPhysicalMaterial({
    color: 0xf6b2c7, metalness: 0, roughness: 0.04, clearcoat: 1, clearcoatRoughness: 0.03,
    specularIntensity: 1, envMapIntensity: 2.2, depthWrite: false, transparent: true, opacity: 0.3
  });
  const sphere = new THREE.Mesh(new THREE.SphereGeometry(1, 96, 64), sphereMat);
  sphere.renderOrder = 2;
  core.add(sphere);
  // a faint inner shell gives the glass its thickness at the rim
  const shell = new THREE.Mesh(new THREE.SphereGeometry(0.985, 64, 48), fresnel(0xd9658c, 0.5, 2.0, THREE.BackSide));
  shell.renderOrder = 1;
  const rimShell = new THREE.Mesh(new THREE.SphereGeometry(1.002, 96, 64), fresnel(0xc24d77, 0.62, 2.6, THREE.FrontSide));
  rimShell.renderOrder = 2;
  core.add(shell, rimShell);

  // ---- orbital rings, each on its own axis, each carrying a small light ----
  const ringMat = new THREE.MeshPhysicalMaterial({
    color: 0xee9fb9, roughness: 0.06, metalness: 0.05, clearcoat: 1, clearcoatRoughness: 0.04,
    transparent: true, opacity: 0.85, envMapIntensity: 1.8, emissive: 0x6b1630, emissiveIntensity: 0.12, depthWrite: false
  });
  const sparkTex = (() => {
    const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d');
    const gr = g.createRadialGradient(32, 32, 0, 32, 32, 32);
    gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.25, 'rgba(255,224,235,.85)'); gr.addColorStop(1, 'rgba(247,160,190,0)');
    g.fillStyle = gr; g.fillRect(0, 0, 64, 64);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
  })();
  const RINGS = [
    { r: 1.3, tube: 0.024, tilt: [1.18, 0.32, 0], speed: 0.42, spark: 0.9 },
    { r: 1.4, tube: 0.018, tilt: [1.62, -0.78, 0.4], speed: -0.31, spark: 0.7 },
    { r: 1.2, tube: 0.012, tilt: [0.42, 1.1, -0.2], speed: 0.55, spark: 0.55 },
  ].map((o) => {
    const pivot = new THREE.Group(); pivot.rotation.set(...o.tilt);
    const ring = new THREE.Mesh(new THREE.TorusGeometry(o.r, o.tube, 12, 220), ringMat);
    ring.renderOrder = 4;
    const spark = new THREE.Sprite(new THREE.SpriteMaterial({ map: sparkTex, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: o.spark }));
    spark.scale.setScalar(0.2); spark.renderOrder = 5;
    const spin = new THREE.Group(); spin.add(ring, spark); spark.position.set(o.r, 0, 0);
    pivot.add(spin); scene.add(pivot);
    return { ...o, pivot, spin, spark };
  });

  // ---- spherical wavefronts: thin translucent shells that swell out of the core and dissolve ----
  const waveMat = () => new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, blending: THREE.NormalBlending,
    uniforms: { uColor: { value: new THREE.Color(0xf08cb0) }, uAlpha: { value: 0 } },
    vertexShader: 'varying vec3 vN; varying vec3 vV; void main(){ vec4 mv = modelViewMatrix * vec4(position,1.0); vN = normalize(normalMatrix*normal); vV = normalize(-mv.xyz); gl_Position = projectionMatrix*mv; }',
    fragmentShader: 'uniform vec3 uColor; uniform float uAlpha; varying vec3 vN; varying vec3 vV; void main(){ float f = 1.0 - abs(dot(vN, vV)); float a = pow(f, 3.0) * 0.9; gl_FragColor = vec4(uColor, a * uAlpha); }'
  });
  const waves = [0, 1, 2].map(() => {
    const m = new THREE.Mesh(new THREE.SphereGeometry(1, 64, 48), waveMat());
    m.renderOrder = 6; m.visible = false; scene.add(m);
    return { m, born: -99 };
  });
  let waveIdx = 0;
  const WAVE_LIFE = 3.2;
  function emitWave(t, strength = 1) {
    const w = waves[waveIdx++ % waves.length];
    w.born = t; w.strength = strength; w.m.visible = true;
  }

  // ---- sizing ----
  function size() {
    const w = canvas.clientWidth, h = canvas.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    camera.aspect = w / h; camera.updateProjectionMatrix();
  }
  new ResizeObserver(size).observe(canvas);
  size();

  // ---- the clock ----
  let awake = reduceMotion ? 1 : 0, wakeAt = -1, nextWave = 0, glow = 0, running = false, raf = 0, last = 0, clock = 0;
  const ease = (k) => 1 - Math.pow(1 - k, 3);
  const back = (k) => { const c1 = 1.4, c3 = c1 + 1; return 1 + c3 * Math.pow(k - 1, 3) + c1 * Math.pow(k - 1, 2); };

  function render(dt) {
    clock += dt;
    const t = clock;
    if (wakeAt >= 0) awake = Math.min(1, (t - wakeAt) / 1.4);
    const a = reduceMotion ? 1 : ease(Math.max(0, awake));
    const s = reduceMotion ? 1 : 0.55 + 0.45 * back(Math.min(1, Math.max(0, awake)));
    core.scale.setScalar(Math.max(0.01, s));
    canvas.style.opacity = a.toFixed(3);

    if (!reduceMotion) {
      core.rotation.y = t * 0.32;
      core.rotation.x = 0.07 * Math.sin(t * 0.37);
      core.rotation.z = 0.04 * Math.sin(t * 0.23 + 1);
      RINGS.forEach((r, i) => {
        r.spin.rotation.z = t * r.speed;
        r.pivot.rotation.x = r.tilt[0] + 0.08 * Math.sin(t * 0.3 + i);
        r.pivot.rotation.y = r.tilt[1] + t * 0.05 * (i % 2 ? -1 : 1);
        r.pivot.scale.setScalar(Math.max(0.01, s));
      });
      if (awake > 0.3 && t > nextWave) { emitWave(t); nextWave = t + 1.6; }
    }
    glow = Math.max(0, glow - dt * 0.9);
    liquidMat.emissiveIntensity = 0.55 + 0.9 * glow;
    ringMat.emissiveIntensity = 0.18 + 0.5 * glow;

    waves.forEach((w) => {
      const k = (t - w.born) / WAVE_LIFE;
      if (k < 0 || k > 1) { w.m.visible = false; return; }
      const sc = (1.02 + 0.42 * ease(k)) * Math.max(0.01, s);
      w.m.scale.setScalar(sc);
      // swells in softly, then thins out and dissolves
      const fadeIn = Math.min(1, k / 0.12), fadeOut = 1 - Math.pow(k, 1.6);
      w.m.material.uniforms.uAlpha.value = 0.55 * fadeIn * fadeOut * (w.strength || 1);
    });
    renderer.render(scene, camera);
  }

  function loop(now) {
    const dt = last ? Math.min(0.05, (now - last) / 1000) : 1 / 60; last = now;
    render(dt);
    raf = running ? requestAnimationFrame(loop) : 0;
  }
  const start = () => { if (!running) { running = true; last = 0; raf = requestAnimationFrame(loop); } };
  const stop = () => { running = false; cancelAnimationFrame(raf); raf = 0; };

  window.skillCore = {
    wake() { if (wakeAt < 0) { wakeAt = clock; nextWave = clock + 0.35; } },
    pulse() { glow = 1; emitWave(clock, 1.25); }
  };

  if (reduceMotion) { core.rotation.y = 0.6; render(0); return; }
  canvas.style.opacity = 0;
  new IntersectionObserver((es) => (es[0].isIntersecting ? start() : stop()), { rootMargin: '120px' }).observe(canvas);
  document.addEventListener('visibilitychange', () => { if (document.hidden) stop(); });
  // tree.js may have asked to wake before this module loaded
  if (tree.dataset.wake) window.skillCore.wake();
}

if (canvas && tree) boot();
