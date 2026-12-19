/* About: the lab bench.
   A drop of blood forms at the pipette tip, stretches, lets go and falls into the specimen tube; the surface ripples
   and the drop slowly diffuses. Light runs across the glassware, and the microscope sits on its own layer behind the
   bench so the two separate when you move the mouse. Every part is a pure function of one 4.8s clock, so it loops
   without a seam. Coordinates are the picture's own (1536 x 1024). */
(() => {
  const lab = document.querySelector('.lab');
  if (!lab) return;
  const NS = 'http://www.w3.org/2000/svg';
  const svg = lab.querySelector('.lab-front svg');
  const forming = svg.querySelector('.forming');
  const falling = svg.querySelector('.falling');
  const glint = svg.querySelector('.glint');
  const ripG = svg.querySelector('.ripples');
  const difG = svg.querySelector('.diffuse');
  const sheens = [...svg.querySelectorAll('.sheen')];
  const back = lab.querySelector('.lab-back'), front = lab.querySelector('.lab-front');

  const TIP_X = 1000, TIP_Y = 333, SURFACE = 560;
  const P = 4.8;                        // one full cycle, seconds
  const GROW = 2.0, STRETCH = 0.45;     // forming, then stretching before it lets go
  const G = 2300, V0 = 40;              // fall, in picture pixels per second squared
  const R_BEAD = 3.5, R_FULL = 11;
  const DROP_FROM = TIP_Y + 3 + R_FULL * 0.95 + 16;
  const T_DETACH = GROW + STRETCH;
  const T_FALL = (-V0 + Math.sqrt(V0 * V0 + 2 * G * (SURFACE - DROP_FROM))) / G;
  const T_HIT = T_DETACH + T_FALL;
  const easeOut = (k) => 1 - Math.pow(1 - k, 3);
  const easeIn = (k) => k * k;
  const easeInOut = (k) => (k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2);
  const since = (t, at) => ((t - at) % P + P) % P;   // time since an event, wrapping round the loop

  const make = (tag, attrs, parent) => { const el = document.createElementNS(NS, tag); for (const k in attrs) el.setAttribute(k, attrs[k]); parent.appendChild(el); return el; };
  const rings = [0, 0.2].map((delay) => ({ delay, el: make('ellipse', { cx: TIP_X, cy: SURFACE, rx: 0, ry: 0, fill: 'none', stroke: '#ffd3dd' }, ripG) }));
  const PLUME = [[-4, 30, -10], [5, 38, 12], [0, 46, 2], [-8, 24, -18], [9, 28, 20]].map(([dx, v, spread], i) => ({
    dx, v, spread, el: make('circle', { cx: TIP_X, cy: SURFACE, r: 0, fill: i % 2 ? '#f0606f' : '#d93a52' }, difG)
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
      cy = TIP_Y + 3 + r * 0.95; rx = r; ry = r; neck = 4;
    } else if (t < T_DETACH) {
      const s = easeIn((t - GROW) / STRETCH);
      r = R_FULL; cy = TIP_Y + 3 + r * 0.95 + s * 16; rx = r * (1 - 0.07 * s); ry = r * (1 + 0.2 * s); neck = 4 - 2.8 * s;
    } else {
      // what is left at the tip snaps back and settles
      const a = t - T_DETACH;
      r = R_BEAD + 1.6 * Math.exp(-7 * a) * Math.cos(24 * a);
      cy = TIP_Y + 3 + r * 0.95; rx = r; ry = r; neck = 3.4;
    }
    forming.setAttribute('d', dropPath(TIP_X, cy, rx, ry, neck));

    // the falling drop
    if (t >= T_DETACH && t < T_HIT) {
      const a = t - T_DETACH;
      const y = DROP_FROM + V0 * a + 0.5 * G * a * a;
      falling.setAttribute('cx', TIP_X); falling.setAttribute('cy', y.toFixed(1));
      falling.setAttribute('rx', 9.4); falling.setAttribute('ry', 12.6);
      setGlint(TIP_X, y, 10);
    } else {
      falling.setAttribute('rx', 0); falling.setAttribute('ry', 0);
      setGlint(TIP_X, cy, r);
    }

    // rings on the surface
    rings.forEach(({ delay, el }) => {
      const a = since(t, T_HIT + delay), k = a / 1.3;
      if (k > 1) { el.setAttribute('rx', 0); el.setAttribute('ry', 0); return; }
      const w = 4 + 52 * easeOut(k);
      el.setAttribute('rx', w.toFixed(1)); el.setAttribute('ry', (w * 0.13).toFixed(2));
      el.setAttribute('stroke-width', (3.2 * (1 - k) + 0.4).toFixed(2));
      el.setAttribute('stroke-opacity', (0.7 * (1 - k)).toFixed(3));
    });

    // the drop spreading slowly into the sample
    const d = since(t, T_HIT), dk = d / 3.6;
    PLUME.forEach((p) => {
      if (dk > 1) { p.el.setAttribute('r', 0); return; }
      const e = easeOut(dk);
      p.el.setAttribute('cx', (TIP_X + p.dx + p.spread * e).toFixed(1));
      p.el.setAttribute('cy', (SURFACE + 6 + p.v * d).toFixed(1));
      p.el.setAttribute('r', (5 + 22 * e).toFixed(1));
      p.el.setAttribute('opacity', (0.55 * Math.min(1, d / 0.25) * (1 - dk)).toFixed(3));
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

  if (reduce) { frame(1.2); sheens.forEach((el) => el.setAttribute('x', -999)); return; }

  // parallax: the bench comes toward you, the microscope stays behind
  let tx = 0, ty = 0, px = 0, py = 0;
  if (finePointer) {
    lab.closest('.about-grid').addEventListener('pointermove', (e) => {
      const r = lab.getBoundingClientRect();
      tx = Math.max(-1, Math.min(1, ((e.clientX - r.left) / r.width - 0.5) * 2));
      ty = Math.max(-1, Math.min(1, ((e.clientY - r.top) / r.height - 0.5) * 2));
    });
    lab.closest('.about-grid').addEventListener('pointerleave', () => { tx = 0; ty = 0; });
  }

  let raf = 0, t0 = 0;
  function loop(now) {
    if (!t0) t0 = now;
    frame(((now - t0) / 1000) % P);
    lights(now);
    if (!finePointer) {
      const r = lab.getBoundingClientRect();
      ty = Math.max(-1, Math.min(1, (r.top + r.height / 2 - innerHeight / 2) / innerHeight * 2));
    }
    px += (tx - px) * 0.08; py += (ty - py) * 0.08;
    back.style.transform = `translate3d(${(-px * 5).toFixed(2)}px, ${(-py * 4).toFixed(2)}px, 0)`;
    front.style.transform = `translate3d(${(px * 9).toFixed(2)}px, ${(py * 6).toFixed(2)}px, 0)`;
    raf = requestAnimationFrame(loop);
  }
  whileVisible(lab, () => { if (!raf) raf = requestAnimationFrame(loop); }, () => { cancelAnimationFrame(raf); raf = 0; });
})();
