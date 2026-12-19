/* Service: five stories on one ribbon of pink silk. No sideways scrolling: on a wide screen the ribbon runs the whole
   width in a deep wave and the stories sit on it, alternating above and below. It is drawn as a band that twists as
   it goes, so its darker back shows at the folds and light slides along the front; it drifts as if in a breeze.
   When the section comes into view the ribbon unrolls from left to right and each story appears as the ribbon
   reaches it, with a few petals. Pointing at a picture brings it toward you in 3D on springs and sends a small wave
   along the nearby silk. Below 901px the ribbon runs down the left side and unrolls with the scroll. */
(() => {
  const story = document.querySelector('.story');
  if (!story) return;
  const svg = story.querySelector('.ribbon');
  const P = Object.fromEntries(['shadow', 'back', 'fold', 'main', 'shine', 'edge'].map((k) => [k, svg.querySelector('.r-' + k)]));
  const fadeG = svg.querySelector('#revealFade');
  const shineG = svg.querySelector('#silkShine'), foldG = svg.querySelector('#silkFold');
  const stops = [...story.querySelectorAll('.stop')];
  const wide = matchMedia('(min-width: 901px)');
  const NS = 'http://www.w3.org/2000/svg';
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const easeInOut = (k) => (k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2);

  // gradient stops along the ribbon, rewritten each frame from the twist
  const NSTOP = 28;
  const mk = (g, color) => Array.from({ length: NSTOP }, (_, i) => { const s = document.createElementNS(NS, 'stop'); s.setAttribute('offset', (i / (NSTOP - 1)).toFixed(3)); s.setAttribute('stop-color', color); g.appendChild(s); return s; });
  const shineStops = mk(shineG, '#ffffff'), foldStops = mk(foldG, '#c9668c');

  let vertical = false, W = 0, H = 0, off = 0, mid = 0, A = 0, HW = 26, xs = [], ys = [];
  let revealK = reduce ? 1 : 0, revealing = false, revealT0 = 0;
  const waves = [];   // small waves sent along the silk by pointing

  function layout() {
    vertical = !wide.matches;
    const sr = story.getBoundingClientRect(), vr = svg.getBoundingClientRect();
    W = vr.width; H = vr.height;
    off = sr.left - vr.left;   // the svg is wider than the story: it runs edge to edge
    if (vertical) {
      HW = Math.min(17, W * 0.2);
      story.style.height = '';
      H = svg.getBoundingClientRect().height;
      xs = [];
      stops.forEach((s) => { s.style.removeProperty('--ay'); s.style.left = ''; s.style.top = ''; s.querySelector('.art').style.translate = ''; });
      ys = stops.map((s) => { const a = s.querySelector('.art').getBoundingClientRect(); return a.top + a.height / 2 - vr.top; });
      svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
      return;
    }
    HW = 26;
    const SW = sr.width, gap = SW / stops.length;
    // the words keep clear of the silk: narrow enough to sit inside each bend, and far enough from the picture
    // that the ribbon has already turned away at the edges of the text
    A = Math.min(92, gap * 0.36);
    const cw = Math.min(214, gap * 0.82), half = cw / 2 + 6;
    const GAPY = Math.ceil((1 - Math.cos(Math.PI * half / gap)) * A + HW + 8);
    stops.forEach((s, i) => { s.style.left = (gap * (i + 0.5)) + 'px'; s.style.top = '0px'; s.style.setProperty('--cw', cw + 'px'); s.style.setProperty('--gy', GAPY + 'px'); });
    // room above and below the middle line for the tallest story on each side
    let up = 0, down = 0;
    stops.forEach((s) => {
      const h = s.querySelector('.copy').offsetHeight;
      if (s.classList.contains('top')) up = Math.max(up, A - GAPY + h);
      else down = Math.max(down, A - GAPY + h);
    });
    up = Math.max(up, A + 60); down = Math.max(down, A + 60);
    mid = up + 12;
    H = mid + down + 12;
    story.style.height = H + 'px';
    W = svg.getBoundingClientRect().width;
    xs = stops.map((_, i) => off + gap * (i + 0.5));
    ys = xs.map((x) => centre(x, 0));
    stops.forEach((s, i) => s.style.setProperty('--ay', ys[i].toFixed(1) + 'px'));
    svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
  }

  // the centre line: stories above sit in the troughs, stories below on the crests
  function centre(x, t) {
    const gap = (W - 2 * off) / stops.length || 1;
    const x0 = off + gap * 0.5;
    let y = mid + A * Math.cos(Math.PI * (x - x0) / gap);
    if (!reduce) y += 5 * Math.sin(x / 150 - t * 1.05) + 3 * Math.sin(x / 61 + t * 0.8);
    return y;
  }
  const twist = (u, t) => u / 230 + t * 0.32 + 0.7 * Math.sin(u / 410 + t * 0.15);
  function waveAt(u, t) {
    let d = 0;
    for (const w of waves) {
      const age = t - w.t, front = 300 * age;
      const amp = 11 * Math.exp(-age * 1.6);
      const r = Math.abs(u - w.u);
      d += amp * Math.exp(-Math.pow((r - front) / 60, 2)) * Math.sin((r - front) / 22);
    }
    return d;
  }

  function draw(t) {
    for (let i = waves.length - 1; i >= 0; i--) if (t - waves[i].t > 2.5) waves.splice(i, 1);
    const top = [], bot = [], ftop = [], fbot = [], stop = [], sbot = [], edge = [];
    const len = vertical ? H : W, step = 10;
    const tt = reduce ? 0 : t;
    for (let u = vertical ? 0 : -20; u <= len + (vertical ? 0 : 20); u += step) {
      let cx, cy, nx, ny;
      const tw = twist(u, tt), c = Math.cos(tw);
      if (vertical) {
        cx = W / 2 + W * 0.14 * Math.sin(u / 120 - tt * 0.9) + waveAt(u, t); cy = u; nx = 1; ny = 0;
      } else {
        cx = u; cy = centre(u, t) + waveAt(u, t);
        const dy = (centre(u + 4, t) - centre(u - 4, t)) / 8, l = Math.hypot(1, dy); nx = -dy / l; ny = 1 / l;
      }
      const hw = HW * (0.82 + 0.18 * Math.sin(u / 97 + 1));
      const front = hw * (0.42 + 0.58 * Math.abs(c));          // the front narrows at a twist, showing the back
      const shift = hw * 0.32 * Math.sin(tw);                   // and slides across, as a turning ribbon does
      top.push([cx - nx * hw, cy - ny * hw]); bot.push([cx + nx * hw, cy + ny * hw]);
      ftop.push([cx + nx * (shift - front), cy + ny * (shift - front)]); fbot.push([cx + nx * (shift + front), cy + ny * (shift + front)]);
      const so = shift - front * 0.55, sw = front * 0.22;
      stop.push([cx + nx * (so - sw), cy + ny * (so - sw)]); sbot.push([cx + nx * (so + sw), cy + ny * (so + sw)]);
      edge.push([cx + nx * (shift - front + 1.2), cy + ny * (shift - front + 1.2)]);
    }
    const pts = (a) => a.map((p) => p[0].toFixed(1) + ' ' + p[1].toFixed(1)).join('L');
    const band = (a, b) => 'M' + pts(a) + 'L' + pts(b.slice().reverse()) + 'Z';
    const sh = (p) => [p[0] + (vertical ? 8 : 0), p[1] + (vertical ? 0 : 12)];
    P.shadow.setAttribute('d', band(top.map(sh), bot.map(sh)));
    P.back.setAttribute('d', band(top, bot));
    P.fold.setAttribute('d', band(top, bot));
    P.main.setAttribute('d', band(ftop, fbot));
    P.shine.setAttribute('d', band(stop, sbot));
    P.edge.setAttribute('d', 'M' + pts(edge));
    // light slides along where the silk faces you; shade gathers in the folds
    [shineG, foldG].forEach((g) => {
      g.setAttribute('x1', 0); g.setAttribute('y1', 0);
      g.setAttribute('x2', vertical ? 0 : len); g.setAttribute('y2', vertical ? len : 0);
    });
    for (let i = 0; i < NSTOP; i++) {
      const u = i / (NSTOP - 1) * len, c = Math.cos(twist(u, tt));
      shineStops[i].setAttribute('stop-opacity', (0.15 + 0.7 * Math.pow(Math.max(0, c), 3)).toFixed(3));
      foldStops[i].setAttribute('stop-opacity', (0.5 * Math.pow(1 - Math.abs(c), 2)).toFixed(3));
    }
    // the pictures ride the silk
    if (!vertical) stops.forEach((s, i) => { s.querySelector('.art').style.translate = `0 ${(centre(xs[i], t) + waveAt(xs[i], t) - ys[i]).toFixed(2)}px`; });
  }

  function setReveal(k) {
    revealK = k;
    // the growing end is a soft fade, not a hard cut, so the silk looks like it is still arriving
    const F = vertical ? 120 : 200, len = vertical ? H + 60 : W + 100, edge = -50 + k * (len + F);
    const ax = vertical ? ['y1', 'y2', 'x1', 'x2'] : ['x1', 'x2', 'y1', 'y2'];
    fadeG.setAttribute(ax[0], (edge - F).toFixed(1)); fadeG.setAttribute(ax[1], edge.toFixed(1));
    fadeG.setAttribute(ax[2], 0); fadeG.setAttribute(ax[3], 0);
    stops.forEach((s, i) => {
      const at = vertical ? ys[i] / (H + 60) : (xs[i] + 50) / (W + 100);
      if (!s.classList.contains('on') && k >= at - 0.01) {
        s.classList.add('on');
        if (!reduce && window.petalsAt) {
          const r = s.querySelector('.art').getBoundingClientRect();
          window.petalsAt(r.left + r.width / 2, r.top + r.height * 0.3, 3);
        }
      }
    });
  }

  let raf = 0, t0 = 0;
  function loop(now) {
    if (!t0) t0 = now;
    const t = (now - t0) / 1000;
    if (!vertical && revealing) {
      const k = clamp((now - revealT0) / 2600, 0, 1);
      setReveal(easeInOut(k));
      if (k >= 1) revealing = false;
    }
    if (vertical) {
      // unrolls down the page with the scroll
      const r = svg.getBoundingClientRect();
      setReveal(Math.max(revealK, clamp((innerHeight * 0.78 - r.top) / (H + 60), 0, 1)));
    }
    draw(t);
    raf = requestAnimationFrame(loop);
  }

  layout();
  if (reduce) { setReveal(1); draw(0); }
  else {
    setReveal(0); draw(0);
    whileVisible(svg, () => { if (!raf) raf = requestAnimationFrame(loop); }, () => { cancelAnimationFrame(raf); raf = 0; });
    const io = new IntersectionObserver((es) => {
      if (es[0].isIntersecting && !vertical && !revealing && revealK < 1) { revealing = true; revealT0 = performance.now(); }
    }, { threshold: 0.35 });
    io.observe(story);
  }
  let lw = innerWidth;
  addEventListener('resize', () => {
    if (innerWidth === lw) return;
    lw = innerWidth; layout(); setReveal(revealK); draw(0);
  });
  // fonts can change the heights the phone layout measured
  if (document.fonts) document.fonts.ready.then(() => { layout(); setReveal(revealK); draw(0); });

  // pointing at a picture: forward in 3D on springs, turning toward the pointer, and a wave through the silk
  const springs = new Map();
  let sraf = 0;
  function tick(now) {
    let moving = false;
    springs.forEach((s, el) => {
      const dt = Math.min(0.033, (now - (s.last || now)) / 1000) || 1 / 60; s.last = now;
      for (const k of ['z', 'sc', 'rx', 'ry']) {
        const K = k === 'sc' ? 240 : 160, C = k === 'sc' ? 20 : 18;
        s.vel[k] += (K * (s.t[k] - s.v[k]) - C * s.vel[k]) * dt; s.v[k] += s.vel[k] * dt;
        if (Math.abs(s.t[k] - s.v[k]) > 0.002 || Math.abs(s.vel[k]) > 0.002) moving = true;
      }
      el.style.transform = `translateZ(${s.v.z.toFixed(2)}px) rotateX(${s.v.rx.toFixed(2)}deg) rotateY(${s.v.ry.toFixed(2)}deg) scale(${s.v.sc.toFixed(4)})`;
    });
    sraf = moving ? requestAnimationFrame(tick) : 0;
  }
  stops.forEach((s, i) => {
    const art = s.querySelector('.art'), inner = s.querySelector('.art-in');
    const sp = { v: { z: 0, sc: 1, rx: 0, ry: 0 }, vel: { z: 0, sc: 0, rx: 0, ry: 0 }, t: { z: 0, sc: 1, rx: 0, ry: 0 } };
    springs.set(inner, sp);
    const go = () => { if (!sraf) sraf = requestAnimationFrame(tick); };
    art.addEventListener('pointerenter', (e) => {
      if (reduce || e.pointerType === 'touch') return;
      sp.t.z = 34; sp.t.sc = 1.08; go();
      waves.push({ u: vertical ? ys[i] : xs[i], t: (performance.now() - t0) / 1000 });
    });
    art.addEventListener('pointermove', (e) => {
      if (reduce || e.pointerType === 'touch') return;
      const r = art.getBoundingClientRect();
      sp.t.ry = clamp(((e.clientX - r.left) / r.width - 0.5) * 2, -1, 1) * 14;
      sp.t.rx = clamp(((e.clientY - r.top) / r.height - 0.5) * 2, -1, 1) * -14;
      go();
    });
    art.addEventListener('pointerleave', () => { sp.t = { z: 0, sc: 1, rx: 0, ry: 0 }; go(); });
  });
})();
