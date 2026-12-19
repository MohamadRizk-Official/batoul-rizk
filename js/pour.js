/* Experience: a test tube stands upright at the top of the timeline. As you scroll it tips over, just past level,
   and pours a pink stream down beside the jobs; the stream follows the scroll down and draws back up when you scroll up,
   and the tube fills again. At each job the liquid gathers into a round drop, centred on the stream.
   Pointing at the stream makes it splash a little and settle back. */
(() => {
  const wrap = document.querySelector('.tl-wrap');
  if (!wrap) return;
  const cv = wrap.querySelector('.pour');
  const ctx = cv.getContext('2d');
  const jobs = [...wrap.querySelectorAll('.job')];

  const TILT = 104 * Math.PI / 180;   // just past horizontal, so the mouth is the lowest point
  const PINK = '#d93d6e', PINK_DEEP = '#b8325f', PINK_PALE = '#f4a3bf';
  let W = 0, H = 0, dpr = 1, railX = 0, L = 58, TW = 17, mouth0 = { x: 0, y: 44 }, center = { x: 0, y: 0 };
  let nodes = [], endY = 0, startY = 0;
  let theta = 0, tip = 0, lastT = 0;
  const bulges = [], drops = [];

  function layout() {
    const r = cv.getBoundingClientRect();
    W = r.width; H = r.height; dpr = Math.min(devicePixelRatio || 1, 2);
    cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
    const gut = parseFloat(getComputedStyle(wrap).getPropertyValue('--gut')) || 84;
    const left = -parseFloat(getComputedStyle(cv).left) || 34;
    railX = left + gut * 0.5;
    const small = gut < 70;
    L = small ? 44 : 66; TW = small ? 15 : 19;
    mouth0 = { x: railX + (small ? 2 : -2), y: 44 };
    center = { x: mouth0.x - Math.sin(TILT) * L / 2, y: mouth0.y + Math.cos(TILT) * L / 2 };
    const top = r.top;
    nodes = jobs.map((j, i) => ({ y: j.getBoundingClientRect().top - top + 32, r: nodes[i] ? nodes[i].r : 0, v: nodes[i] ? nodes[i].v : 0 }));
    endY = nodes[nodes.length - 1].y;
    startY = mouth0.y;
  }

  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const smooth = (k) => k * k * (3 - 2 * k);

  function tubePath(c, a) {
    // tube in its own frame: mouth at -L/2 (up), round bottom at +L/2
    const r = TW / 2;
    ctx.save(); ctx.translate(c.x, c.y); ctx.rotate(a);
    ctx.beginPath();
    ctx.moveTo(-r, -L / 2);
    ctx.lineTo(-r, L / 2 - r);
    ctx.arc(0, L / 2 - r, r, Math.PI, 0, true);
    ctx.lineTo(r, -L / 2);
    ctx.restore();
  }

  function draw(now) {
    const t = reduce ? 0 : now / 1000;
    const dt = lastT ? Math.min(0.05, (now - lastT) / 1000) : 1 / 60;
    lastT = now;
    const vh = innerHeight;
    const box = cv.getBoundingClientRect();

    // how far the tube has tipped, and how far the stream has run
    const tiltK = smooth(clamp((vh * 0.82 - (box.top + 96)) / 150, 0, 1));
    const thetaTarget = TILT * tiltK;
    theta = reduce ? thetaTarget : theta + (thetaTarget - theta) * (1 - Math.pow(0.82, dt * 60));
    const pouring = theta > TILT * 0.8;
    const tipTarget = pouring ? clamp(vh * 0.62 - box.top, startY, endY) : startY;
    tip = reduce ? tipTarget : tip + (tipTarget - tip) * (1 - Math.pow(0.8, dt * 60));
    const pourK = (tip - startY) / Math.max(1, endY - startY);

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, W, H);

    // the tube turns about its middle; the mouth lands just above the stream
    const d = { x: Math.sin(theta), y: -Math.cos(theta) };
    const mouth = { x: center.x + d.x * L / 2, y: center.y + d.y * L / 2 };

    // stream
    if (tip > startY + 1) {
      const pts = [];
      const bend = 22;
      for (let y = mouth.y; y <= tip; y += 3) {
        const k = clamp((y - mouth.y) / bend, 0, 1);
        let x = mouth.x + (railX - mouth.x) * smooth(k);
        let w = 5.4 - 0.9 * k;
        if (!reduce) {
          x += (Math.sin(y * 0.045 - t * 3.1) * 1.1 + Math.sin(y * 0.013 + t * 1.3) * 0.8) * k;
          w += Math.sin(y * 0.09 - t * 5) * 0.55 * k;
        }
        for (const b of bulges) {
          const a = t - b.t0, g = Math.exp(-((y - b.y) ** 2) / 260);
          const amp = 3.2 * Math.exp(-5 * a) * Math.cos(16 * a);
          w += amp * g; x += amp * 0.35 * g * b.side;
        }
        pts.push({ x, y, w: Math.max(2.2, w) });
      }
      if (pts.length > 1) {
        ctx.beginPath();
        pts.forEach((p, i) => (i ? ctx.lineTo(p.x - p.w / 2, p.y) : ctx.moveTo(p.x - p.w / 2, p.y)));
        for (let i = pts.length - 1; i >= 0; i--) ctx.lineTo(pts[i].x + pts[i].w / 2, pts[i].y);
        ctx.closePath();
        const g = ctx.createLinearGradient(railX - 4, 0, railX + 4, 0);
        g.addColorStop(0, PINK_DEEP); g.addColorStop(0.45, PINK); g.addColorStop(1, '#c8345f');
        ctx.fillStyle = g; ctx.fill();
        // light along the stream
        ctx.beginPath();
        pts.forEach((p, i) => (i ? ctx.lineTo(p.x - p.w * 0.18, p.y) : ctx.moveTo(p.x - p.w * 0.18, p.y)));
        ctx.strokeStyle = 'rgba(255,255,255,.38)'; ctx.lineWidth = 1.1; ctx.stroke();
        // rounded leading drop
        const e = pts[pts.length - 1];
        const lead = Math.min(4, Math.abs(tipTarget - tip) * 0.08);
        ctx.beginPath(); ctx.ellipse(e.x, e.y + lead * 0.5, e.w / 2 + 0.8, e.w / 2 + 0.8 + lead, 0, 0, Math.PI * 2);
        ctx.fillStyle = PINK; ctx.fill();
      }
    }

    // a round drop gathers at each job once the stream reaches it
    nodes.forEach((n) => {
      const target = tip >= n.y - 1 ? 10.5 : 0;
      if (reduce) n.r = target;
      else { n.v += (220 * (target - n.r) - 22 * n.v) * dt; n.r = Math.max(0, n.r + n.v * dt); }
      if (n.r < 0.3) return;
      const x = railX;
      const g = ctx.createRadialGradient(x - n.r * 0.35, n.y - n.r * 0.4, n.r * 0.1, x, n.y, n.r);
      g.addColorStop(0, '#f07a9f'); g.addColorStop(0.6, PINK); g.addColorStop(1, PINK_DEEP);
      ctx.beginPath(); ctx.arc(x, n.y, n.r, 0, Math.PI * 2); ctx.fillStyle = g; ctx.fill();
      ctx.beginPath(); ctx.ellipse(x - n.r * 0.38, n.y - n.r * 0.42, n.r * 0.22, n.r * 0.14, -0.6, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(255,255,255,.7)'; ctx.fill();
    });

    // splash droplets
    for (let i = drops.length - 1; i >= 0; i--) {
      const p = drops[i], a = t - p.t0;
      if (a > 0.55) { drops.splice(i, 1); continue; }
      const x = p.x + p.vx * a, y = p.y + p.vy * a + 260 * a * a;
      ctx.globalAlpha = 1 - a / 0.55;
      ctx.beginPath(); ctx.arc(x, y, p.r * (1 - a), 0, Math.PI * 2); ctx.fillStyle = PINK; ctx.fill();
      ctx.globalAlpha = 1;
    }
    for (let i = bulges.length - 1; i >= 0; i--) if (t - bulges[i].t0 > 1.2) bulges.splice(i, 1);

    // the tube: liquid first (kept level whichever way the tube leans), then the glass over it
    const frac = 1 - 0.78 * pourK;
    const r = TW / 2 - 1.6;
    const bottomC = { x: center.x - d.x * (L / 2 - TW / 2), y: center.y - d.y * (L / 2 - TW / 2) };
    const lowest = Math.max(bottomC.y + r, mouth.y + Math.abs(Math.sin(theta)) * r);
    const upright = Math.cos(theta) > 0 ? Math.cos(theta) : 0;
    const depth = (L - 8) * frac * upright + (TW * 0.8 * frac + 2) * (1 - upright);
    const level = lowest - depth;
    ctx.save();
    tubePath(center, theta); ctx.clip();
    ctx.beginPath();
    const span = L + TW;
    ctx.moveTo(center.x - span, level);
    for (let x = -span; x <= span; x += 4) ctx.lineTo(center.x + x, level + (reduce ? 0 : Math.sin(x * 0.22 + t * 4) * 0.8));
    ctx.lineTo(center.x + span, center.y + span); ctx.lineTo(center.x - span, center.y + span); ctx.closePath();
    const lg = ctx.createLinearGradient(0, level, 0, level + depth + 4);
    lg.addColorStop(0, '#ee7fa3'); lg.addColorStop(1, PINK_DEEP);
    ctx.fillStyle = lg; ctx.fill();
    ctx.restore();

    tubePath(center, theta);
    ctx.fillStyle = 'rgba(255,255,255,.28)'; ctx.fill();
    ctx.lineWidth = 2.2; ctx.strokeStyle = '#df9fb6'; ctx.lineJoin = 'round'; ctx.stroke();
    // a lip at the mouth and a line of light down the glass
    ctx.save(); ctx.translate(center.x, center.y); ctx.rotate(theta);
    ctx.fillStyle = '#f6d6e2'; ctx.beginPath(); ctx.roundRect(-TW / 2 - 2.5, -L / 2 - 2, TW + 5, 4.5, 2); ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,.95)'; ctx.lineWidth = 2.2; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(-TW / 2 + 3.6, -L / 2 + 6); ctx.lineTo(-TW / 2 + 3.6, L / 2 - TW / 2); ctx.stroke();
    ctx.restore();
  }

  // splash where the pointer touches the stream
  let lastSplash = 0;
  wrap.addEventListener('pointermove', (e) => {
    if (reduce) return;
    const b = cv.getBoundingClientRect();
    const x = e.clientX - b.left, y = e.clientY - b.top;
    const now = performance.now();
    if (Math.abs(x - railX) > 24 || y < startY + 24 || y > tip || now - lastSplash < 160) return;
    lastSplash = now;
    const t = now / 1000, side = x < railX ? 1 : -1;
    bulges.push({ y, t0: t, side });
    for (let i = 0; i < 4; i++) {
      const s = i % 2 ? 1 : -1;
      drops.push({ x: railX + s * 2.5, y: y + (Math.random() - 0.5) * 8, vx: s * (35 + Math.random() * 55), vy: -(25 + Math.random() * 55), r: 1.4 + Math.random() * 1.3, t0: t });
    }
  });

  let raf = 0;
  const loop = (now) => { draw(now); raf = requestAnimationFrame(loop); };
  layout();
  tip = startY;
  new ResizeObserver(() => layout()).observe(wrap);
  addEventListener('load', layout);
  whileVisible(wrap, () => { if (!raf) { lastT = 0; raf = requestAnimationFrame(loop); } }, () => { cancelAnimationFrame(raf); raf = 0; }, '200px');
})();
