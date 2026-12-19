/* Contact: lab objects floating around the contact details. Each one drifts on two overlapping sine waves vertically,
   one horizontally and one in rotation, every wave with its own speed, size and phase, so nothing moves in step.
   The liquid in the flask stays level as the flask tips and sways on its own; the helix turns; the heart beats when
   the trace passes its peak. */
(() => {
  const sec = document.querySelector('.contact');
  if (!sec) return;
  const floats = [...sec.querySelectorAll('.float')];
  let seed = 11;
  const rand = (a, b) => { seed = (seed * 16807) % 2147483647; return a + (seed / 2147483647) * (b - a); };
  const F = floats.map((el) => ({
    el, base: parseFloat(el.dataset.rot) || 0,
    y1: [rand(7, 13), rand(0.42, 0.7), rand(0, 6.28)], y2: [rand(2.5, 5), rand(1.05, 1.6), rand(0, 6.28)],
    x1: [rand(3, 6), rand(0.3, 0.55), rand(0, 6.28)], r1: [rand(1.4, 2.8), rand(0.35, 0.6), rand(0, 6.28)]
  }));
  const wave = ([a, w, p], t) => a * Math.sin(w * t + p);

  const flask = sec.querySelector('[data-f="flask"]');
  const liquid = flask && flask.querySelector('.flask-liquid');
  const bubbles = flask ? [...flask.querySelectorAll('.bub')] : [];
  const dna = sec.querySelector('[data-f="dna"] svg');
  const heart = sec.querySelector('.heart-body'), ecg = sec.querySelector('.heart-ecg');
  if (ecg) ecg.setAttribute('stroke-dasharray', '100 100');

  function flaskLiquid(t, rotDeg) {
    // keep the surface level in the room while the glass tips, plus a slow slosh of its own
    const tilt = Math.tan((-rotDeg * 0.85 + 2.2 * Math.sin(t * 1.3) + 1.1 * Math.sin(t * 2.1 + 1)) * Math.PI / 180);
    const L = 96 + 60 * tilt, R = 96 - 60 * tilt;
    const mid = 96 + 1.6 * Math.sin(t * 1.9);
    liquid.setAttribute('d', `M0 ${L.toFixed(2)}Q60 ${mid.toFixed(2)} 120 ${R.toFixed(2)}V150H0Z`);
    bubbles.forEach((b, i) => {
      const k = ((t * (0.22 + i * 0.07)) + i * 0.5) % 1;
      b.setAttribute('cy', (134 - k * 34).toFixed(1));
      b.setAttribute('opacity', (0.6 * Math.sin(k * Math.PI)).toFixed(2));
    });
  }
  function helix(t) {
    const a = [], b = [], rungs = [];
    for (let y = 6; y <= 164; y += 4) {
      const ph = y * 0.075 + t * 0.9;
      const xa = 30 + 19 * Math.sin(ph), xb = 30 - 19 * Math.sin(ph);
      a.push(`${xa.toFixed(1)} ${y}`); b.push(`${xb.toFixed(1)} ${y}`);
      if (y % 12 === 6) rungs.push({ y, xa, xb, z: Math.cos(ph) });
    }
    dna.querySelector('.dna-a').setAttribute('d', 'M' + a.join('L'));
    dna.querySelector('.dna-b').setAttribute('d', 'M' + b.join('L'));
    dna.querySelector('.dna-rungs').innerHTML = rungs.map((r) =>
      `<path d="M${r.xa.toFixed(1)} ${r.y}H${r.xb.toFixed(1)}" stroke="${r.z > 0 ? '#f3a9c4' : '#f9d6e2'}" stroke-width="3" stroke-linecap="round" opacity="${(0.55 + 0.45 * Math.abs(r.z)).toFixed(2)}"/>`).join('');
  }

  function frame(now) {
    const t = now / 1000;
    F.forEach((f) => {
      const y = wave(f.y1, t) + wave(f.y2, t), x = wave(f.x1, t), r = f.base + wave(f.r1, t);
      f.el.style.transform = `translate3d(${x.toFixed(2)}px, ${y.toFixed(2)}px, 0) rotate(${r.toFixed(2)}deg)`;
      if (f.el === flask && liquid) flaskLiquid(t, r);
    });
    if (dna) helix(t);
    if (ecg) {
      // the trace draws all the way across, holds, fades out, and only then starts again
      const k = (t / 2.8) % 1;
      const draw = Math.min(1, k / 0.55), e = 1 - Math.pow(1 - draw, 2);
      ecg.setAttribute('stroke-dashoffset', (100 - e * 100).toFixed(2));
      ecg.setAttribute('opacity', (k < 0.7 ? 1 : Math.max(0, 1 - (k - 0.7) / 0.2)).toFixed(3));
      const beat = Math.exp(-Math.pow((k - 0.2) / 0.04, 2)) + 0.5 * Math.exp(-Math.pow((k - 0.28) / 0.035, 2));
      heart.style.transform = `scale(${(1 + 0.045 * beat).toFixed(4)})`;
    }
  }

  if (reduce) {
    F.forEach((f) => (f.el.style.transform = `rotate(${f.base}deg)`));
    if (liquid) flaskLiquid(0, F.find((f) => f.el === flask).base);
    if (dna) helix(0);
    if (ecg) ecg.removeAttribute('stroke-dasharray');
    return;
  }
  let raf = 0;
  const loop = (now) => { frame(now); raf = requestAnimationFrame(loop); };
  whileVisible(sec, () => { if (!raf) raf = requestAnimationFrame(loop); }, () => { cancelAnimationFrame(raf); raf = 0; });
})();

/* the contact pictures fade in out of a blur, one after another, when the section comes into view */
(() => {
  const g = document.querySelector('.floats');
  if (!g) return;
  [...g.querySelectorAll('.float')].forEach((el, i) => el.style.setProperty('--i', i));
  if (reduce || !('IntersectionObserver' in window)) { g.classList.add('in'); return; }
  const io = new IntersectionObserver((es) => { if (es[0].isIntersecting) { g.classList.add('in'); io.disconnect(); } }, { threshold: 0.2 });
  io.observe(g.closest('section') || g);
})();
