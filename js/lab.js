/* About: the lab bench, built from the photo split into depth layers.
   bench (rebuilt under the equipment) < microscope and distant tubes < pipette, specimen tube and rack < dish and slide.
   The layers separate a few pixels as the mouse moves and the whole scene turns at most 1.6 degrees.
   A drop of blood forms at the pipette tip, stretches, lets go and falls into the tube; the surface ripples and the drop
   slowly spreads into the sample. Light runs across the glass. Every part of the drop is a pure function of one 4.8s
   clock, so it loops without a seam. Coordinates are the photo's own (1536 x 1024). */
(() => {
  const lab = document.querySelector('.lab');
  if (!lab) return;
  const NS = 'http://www.w3.org/2000/svg';
  const scene = lab.querySelector('.lab-scene');
  const L = {
    back: lab.querySelector('.ly-back'),
    mid: lab.querySelector('.ly-mid'),
    front: lab.querySelector('.ly-front'),
  };
  const svg = L.mid.querySelector('svg');
  const forming = svg.querySelector('.forming');
  const falling = svg.querySelector('.falling');
  const glint = svg.querySelector('.glint');
  const ripG = svg.querySelector('.ripples');
  const difG = svg.querySelector('.diffuse');
  const sheens = [...lab.querySelectorAll('.sheen')];

  const TIP_X = 939, TIP_Y = 417, SURFACE = 588;
  const P = 4.8;                        // one full cycle, seconds
  const GROW = 2.0, STRETCH = 0.45;     // forming, then stretching before it lets go
  const G = 2300, V0 = 40;              // fall, in photo pixels per second squared
  const R_BEAD = 4, R_FULL = 13;
  const DROP_FROM = TIP_Y + 3 + R_FULL * 0.95 + 18;
  const T_DETACH = GROW + STRETCH;
  const T_FALL = (-V0 + Math.sqrt(V0 * V0 + 2 * G * (SURFACE - DROP_FROM))) / G;
  const T_HIT = T_DETACH + T_FALL;
  const easeOut = (k) => 1 - Math.pow(1 - k, 3);
  const easeIn = (k) => k * k;
  const easeInOut = (k) => (k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2);
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const since = (t, at) => ((t - at) % P + P) % P;   // time since an event, wrapping round the loop

  const make = (tag, attrs, parent) => { const el = document.createElementNS(NS, tag); for (const k in attrs) el.setAttribute(k, attrs[k]); parent.appendChild(el); return el; };
  const rings = [0, 0.22].map((delay) => ({ delay, el: make('ellipse', { cx: TIP_X, cy: SURFACE, rx: 0, ry: 0, fill: 'none', stroke: '#ffd6df' }, ripG) }));
  const PLUME = [[-4, 26, -10], [5, 34, 12], [0, 42, 2], [-8, 20, -16], [9, 24, 18]].map(([dx, v, spread], i) => ({
    dx, v, spread, el: make('circle', { cx: TIP_X, cy: SURFACE, r: 0, fill: i % 2 ? '#e2566a' : '#c92e48' }, difG)
  }));

  function dropPath(cx, cy, rx, ry, neck) {
    const k = ry * 0.9;
    return `M${cx - neck / 2} ${TIP_Y}C${cx - neck / 2} ${cy - k} ${cx - rx} ${cy - ry * 0.55} ${cx - rx} ${cy}` +
      `A${rx} ${ry} 0 0 0 ${cx + rx} ${cy}C${cx + rx} ${cy - ry * 0.55} ${cx + neck / 2} ${cy - k} ${cx + neck / 2} ${TIP_Y}Z`;
  }
  function setGlint(cx, cy, r) {
    glint.setAttribute('cx', cx - r * 0.36); glint.setAttribute('cy', cy - r * 0.3);
    glint.setAttribute('rx', r * 0.2); glint.setAttribute('ry', r * 0.3);
  }

  function frame(t) {
    // the hanging drop
    let r, cy, rx, ry, neck;
    if (t < GROW) {
      r = R_BEAD + (R_FULL - R_BEAD) * easeOut(t / GROW);
      cy = TIP_Y + 3 + r * 0.95; rx = r; ry = r * 1.08; neck = 5;
    } else if (t < T_DETACH) {
      const s = easeIn((t - GROW) / STRETCH);
      r = R_FULL; cy = TIP_Y + 3 + r * 0.95 + s * 18; rx = r * (1 - 0.08 * s); ry = r * (1.08 + 0.22 * s); neck = 5 - 3.6 * s;
    } else {
      // what is left at the tip snaps back and settles
      const a = t - T_DETACH;
      r = R_BEAD + 1.8 * Math.exp(-7 * a) * Math.cos(24 * a);
      cy = TIP_Y + 3 + r * 0.95; rx = r; ry = r * 1.08; neck = 4.2;
    }
    forming.setAttribute('d', dropPath(TIP_X, cy, rx, ry, neck));

    // the falling drop
    if (t >= T_DETACH && t < T_HIT) {
      const a = t - T_DETACH;
      const y = DROP_FROM + V0 * a + 0.5 * G * a * a;
      falling.setAttribute('cx', TIP_X); falling.setAttribute('cy', y.toFixed(1));
      falling.setAttribute('rx', 11); falling.setAttribute('ry', 14.6);
      setGlint(TIP_X, y, 11.5);
    } else {
      falling.setAttribute('rx', 0); falling.setAttribute('ry', 0);
      setGlint(TIP_X, cy, r);
    }

    // rings on the surface
    rings.forEach(({ delay, el }) => {
      const a = since(t, T_HIT + delay), k = a / 1.3;
      if (k > 1) { el.setAttribute('rx', 0); el.setAttribute('ry', 0); return; }
      const w = 4 + 42 * easeOut(k);
      el.setAttribute('rx', w.toFixed(1)); el.setAttribute('ry', (w * 0.17).toFixed(2));
      el.setAttribute('stroke-width', (3 * (1 - k) + 0.4).toFixed(2));
      el.setAttribute('stroke-opacity', (0.65 * (1 - k)).toFixed(3));
    });

    // the drop spreading slowly into the sample
    const d = since(t, T_HIT), dk = d / 3.6;
    PLUME.forEach((p) => {
      if (dk > 1) { p.el.setAttribute('r', 0); return; }
      const e = easeOut(dk);
      p.el.setAttribute('cx', (TIP_X + p.dx + p.spread * e).toFixed(1));
      p.el.setAttribute('cy', (SURFACE + 6 + p.v * d).toFixed(1));
      p.el.setAttribute('r', (5 + 18 * e).toFixed(1));
      p.el.setAttribute('opacity', (0.5 * Math.min(1, d / 0.25) * (1 - dk)).toFixed(3));
    });
  }

  function lights(now) {
    sheens.forEach((el) => {
      const per = +el.dataset.period, x0 = +el.dataset.x0, x1 = +el.dataset.x1;
      const k = (now / 1000 / per + per * 0.13) % 1;
      const m = Math.min(1, k / 0.6);
      el.setAttribute('x', (x0 + (x1 - x0) * easeInOut(m) - +el.getAttribute('width') / 2).toFixed(1));
    });
  }

  if (reduce) { scene.style.opacity = 1; frame(1.2); return; }

  // depth: how far each layer travels for a full mouse sweep (px), nearer things move more
  const DEPTH = { back: 2, mid: 4.5, front: 8 };
  // scroll entrance: nearer layers rise from further down
  const RISE = { back: 14, mid: 26, front: 44 };
  let tx = 0, ty = 0, px = 0, py = 0;
  if (finePointer) {
    const zone = lab.closest('.about-grid');
    zone.addEventListener('pointermove', (e) => {
      const r = lab.getBoundingClientRect();
      tx = clamp(((e.clientX - r.left) / r.width - 0.5) * 2, -1, 1);
      ty = clamp(((e.clientY - r.top) / r.height - 0.5) * 2, -1, 1);
    });
    zone.addEventListener('pointerleave', () => { tx = 0; ty = 0; });
  }

  let raf = 0, t0 = 0, last = 0;
  function loop(now) {
    if (!t0) t0 = now;
    const dt = last ? Math.min(0.05, (now - last) / 1000) : 1 / 60; last = now;
    frame(((now - t0) / 1000) % P);
    lights(now);

    const r = lab.getBoundingClientRect(), vh = innerHeight;
    // synced with the scroll: 0 while the photo sits below the fold, 1 once its middle is two thirds up
    const enter = easeOut(clamp((vh - r.top) / (vh * 0.55 + r.height * 0.4), 0, 1));
    if (!finePointer) ty = clamp((r.top + r.height / 2 - vh / 2) / vh * 2, -1, 1) * 0.6;
    const f = 1 - Math.pow(1 - 0.14, dt * 60);   // smooth, no lag you can feel
    px += (tx - px) * f; py += (ty - py) * f;

    scene.style.opacity = enter.toFixed(3);
    scene.style.transform = `rotateY(${(px * 1.6).toFixed(3)}deg) rotateX(${(-py * 1.1).toFixed(3)}deg) scale(${(0.97 + 0.03 * enter).toFixed(4)})`;
    for (const k in L) {
      const x = px * DEPTH[k], y = py * DEPTH[k] * 0.6 + (1 - enter) * RISE[k];
      L[k].style.transform = `translate3d(${x.toFixed(2)}px, ${y.toFixed(2)}px, 0)`;
    }
    raf = requestAnimationFrame(loop);
  }
  whileVisible(lab, () => { if (!raf) { last = 0; raf = requestAnimationFrame(loop); } }, () => { cancelAnimationFrame(raf); raf = 0; });
})();
