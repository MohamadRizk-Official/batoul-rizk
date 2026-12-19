/* Batoul Rizk: shared page behaviour. Section scenes live in lab.js, pour.js, tree.js, story.js and floats.js. */
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const finePointer = matchMedia('(hover: hover) and (pointer: fine)').matches;
// Run a frame loop only while an element is on screen.
function whileVisible(el, start, stop, margin = '120px') {
  if (!('IntersectionObserver' in window)) { start(); return; }
  new IntersectionObserver((es) => es.forEach((e) => (e.isIntersecting ? start() : stop())), { rootMargin: margin }).observe(el);
}

/* ---------- Left-to-right blur wipe on every text block and box ----------
   HR Design ledger-ink-rows: each block writes itself in from the left over .7s cubic-bezier(.22,.61,.36,1),
   blocks in a group .09s apart (--n), IntersectionObserver threshold .12 and rootMargin 0 0 -6% 0.
   Added: a 22% soft edge on the wipe and a 7px blur that clears as it passes. */
(() => {
  const blocks = [...document.querySelectorAll('[data-wipe]')];
  if (reduce || !('IntersectionObserver' in window)) { blocks.forEach((el) => el.classList.add('in', 'done')); return; }
  const io = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      const el = entry.target;
      const n = parseFloat(getComputedStyle(el).getPropertyValue('--n')) || 0;
      el.classList.add('in');
      setTimeout(() => el.classList.add('done'), 760 + n * 90);
      io.unobserve(el);
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
  blocks.forEach((el) => io.observe(el));
})();

/* ---------- HR Design word-stagger on every section title (plays once, never replays) ---------- */
(() => {
  const DROP_PX = 60, BLUR_PX = 16, WORD_MS = 520, STAGGER_MS = 140, WIPE_MS = 360;
  const EASE_OUT = 'cubic-bezier(.16,1,.3,1)';
  document.querySelectorAll('.ws').forEach((title) => {
    const text = title.textContent.trim();
    title.setAttribute('aria-label', text);
    title.textContent = '';
    const words = text.split(/\s+/).map((w, i, all) => {
      const s = document.createElement('span');
      s.className = 'ws-word'; s.setAttribute('aria-hidden', 'true'); s.textContent = w;
      title.appendChild(s);
      if (i < all.length - 1) title.appendChild(document.createTextNode(' '));
      return s;
    });
    const hl = document.createElement('span');
    hl.className = 'ws-hl';
    words[words.length - 1].appendChild(hl);
    if (reduce) return;
    function play() {
      words.forEach((w, i) => w.animate(
        [{ opacity: 0, transform: `translateY(-${DROP_PX}px)`, filter: `blur(${BLUR_PX}px)` },
         { opacity: 1, transform: 'translateY(0)', filter: 'blur(0px)' }],
        { duration: WORD_MS, delay: i * STAGGER_MS, easing: EASE_OUT, fill: 'both' }));
      hl.animate([{ transform: 'scaleX(0)' }, { transform: 'scaleX(1)' }],
        { duration: WIPE_MS, delay: (words.length - 1) * STAGGER_MS + WORD_MS, easing: EASE_OUT, fill: 'both' });
    }
    const io = new IntersectionObserver((entries) => {
      if (entries[0].isIntersecting) { io.disconnect(); play(); }
    }, { rootMargin: '0px 0px -12% 0px' });
    io.observe(title);
  });
})();

/* ---------- About: the story told one paragraph at a time ----------
   HR Design word-stagger, applied to body text: each word comes in out of a 16px blur over 520ms ease-out, falling
   into place from just above. For a whole paragraph the drop is 14px and the words are 55ms apart (the title version
   uses 60px and 140ms, which is too slow for forty words). A paragraph plays in full the moment it scrolls into view,
   never in pieces, and when its last word lands a few blossoms push out from the full stop. */
(() => {
  const paras = [...document.querySelectorAll('.tell')];
  if (!paras.length) return;
  const DROP_PX = 14, BLUR_PX = 16, WORD_MS = 520, STAGGER_MS = 55;
  const EASE_OUT = 'cubic-bezier(.16,1,.3,1)';
  paras.forEach((p) => {
    p.setAttribute('aria-label', p.textContent.replace(/\s+/g, ' ').trim());
    const words = [];
    const split = (node) => {
      [...node.childNodes].forEach((c) => {
        if (c.nodeType === 3) {
          const frag = document.createDocumentFragment();
          c.textContent.split(/(\s+)/).forEach((part) => {
            if (!part) return;
            if (/^\s+$/.test(part)) { frag.appendChild(document.createTextNode(' ')); return; }
            const s = document.createElement('span'); s.className = 'tw'; s.setAttribute('aria-hidden', 'true'); s.textContent = part;
            frag.appendChild(s); words.push(s);
          });
          c.replaceWith(frag);
        } else if (c.nodeType === 1) split(c);
      });
    };
    split(p);
    if (reduce) return;
    const io = new IntersectionObserver((es) => {
      if (!es[0].isIntersecting) return;
      io.disconnect();
      words.forEach((w, i) => w.animate(
        [{ opacity: 0, transform: `translateY(-${DROP_PX}px)`, filter: `blur(${BLUR_PX}px)` },
         { opacity: 1, transform: 'translateY(0)', filter: 'blur(0px)' }],
        { duration: WORD_MS, delay: i * STAGGER_MS, easing: EASE_OUT, fill: 'both' }));
      setTimeout(() => {
        const r = words[words.length - 1].getBoundingClientRect();
        if (window.petalsAt && r.bottom > 0 && r.top < innerHeight) window.petalsAt(r.right - 4, r.bottom - r.height * 0.35, 6);
      }, (words.length - 1) * STAGGER_MS + WORD_MS * 0.8);
    }, { rootMargin: '0px 0px -22% 0px' });
    io.observe(p);
  });
})();

/* ---------- HR Design number-count-up for the GPAs ---------- */
(() => {
  const FIRST_MS = 600, LAG_MS = 70, TURNS_STEP = 1;
  const EASE_OUT = 'cubic-bezier(.16,1,.3,1)';
  document.querySelectorAll('.od').forEach((el) => {
    const text = el.dataset.value;
    el.setAttribute('aria-label', text);
    const digits = text.replace(/\D/g, '').length;
    const cells = 10 * (digits * TURNS_STEP + 1);
    el.textContent = '';
    const cols = [];
    for (const ch of text) {
      if (!/\d/.test(ch)) {
        const sep = document.createElement('span');
        sep.className = 'od-sep'; sep.setAttribute('aria-hidden', 'true'); sep.textContent = ch;
        el.appendChild(sep); continue;
      }
      const col = document.createElement('span');
      col.className = 'od-col'; col.setAttribute('aria-hidden', 'true');
      const strip = document.createElement('span');
      strip.className = 'od-strip';
      for (let i = 0; i < cells; i++) { const c = document.createElement('span'); c.textContent = i % 10; strip.appendChild(c); }
      col.appendChild(strip); el.appendChild(col);
      cols.push({ strip, d: Number(ch) });
    }
    const y = (i) => `translateY(${(-i / cells) * 100}%)`;
    if (reduce) { cols.forEach((c) => (c.strip.style.transform = y(c.d))); return; }
    const io = new IntersectionObserver((entries) => {
      if (!entries[0].isIntersecting) return;
      io.disconnect();
      cols.forEach((c, k) => {
        const anim = c.strip.animate([{ transform: y(0) }, { transform: y(c.d + 10 * k * TURNS_STEP) }],
          { duration: FIRST_MS + k * LAG_MS, easing: EASE_OUT, fill: 'forwards' });
        anim.onfinish = () => { c.strip.style.transform = y(c.d); anim.cancel(); };
      });
    }, { rootMargin: '0px 0px -12% 0px' });
    io.observe(el);
  });
})();

/* ---------- HR Design button-press ---------- */
(() => {
  const OUT_MS = 160, SLOP = 8;
  function springEasing() {
    const T = OUT_MS / 1000, w = 5.83 / T;
    const at = (t) => 1 - Math.exp(-w * t) * (1 + w * t);
    const pts = [];
    for (let i = 0; i <= 32; i++) pts.push(i === 32 ? 1 : +at((i / 32) * T).toFixed(4));
    return `linear(${pts.join(', ')})`;
  }
  if (CSS.supports('transition-timing-function', 'linear(0, 1)')) document.documentElement.style.setProperty('--bp-spring', springEasing());
  let drag = null;
  const press = (b, on) => b.classList.toggle('is-pressed', on);
  addEventListener('pointerdown', (e) => {
    const btn = e.target.closest('.btn');
    if (!btn || e.button !== 0) return;
    drag = { btn, rect: btn.getBoundingClientRect(), id: e.pointerId };
    press(btn, true);
  });
  addEventListener('pointermove', (e) => {
    if (!drag || e.pointerId !== drag.id) return;
    const r = drag.rect;
    press(drag.btn, e.clientX > r.left - SLOP && e.clientX < r.right + SLOP && e.clientY > r.top - SLOP && e.clientY < r.bottom + SLOP);
  });
  const end = (e) => { if (drag && e.pointerId === drag.id) { press(drag.btn, false); drag = null; } };
  addEventListener('pointerup', end);
  addEventListener('pointercancel', end);
  addEventListener('keydown', (e) => { const b = e.target.closest && e.target.closest('.btn'); if (b && (e.key === ' ' || e.key === 'Enter') && !e.repeat) press(b, true); });
  addEventListener('keyup', (e) => { const b = e.target.closest && e.target.closest('.btn'); if (b) press(b, false); });
})();

/* ---------- HR Design magnetic-buttons on the two main calls to action ----------
   Library timing (120ms while following, 160ms back, label travels 0.5 as far), with a lighter pull on request:
   0.2 of the distance, capped at 6px, and only while the pointer is actually on the button. Mouse only. */
(() => {
  if (!finePointer || reduce) return;
  const PULL = 0.2, MAX = 6, LABEL = 0.5, ZONE = 0;   // lighter than the library (0.3 / 10px / 20px zone): moves only while the pointer is on the button
  const items = [...document.querySelectorAll('.btn[data-burst]')].map((btn) => ({ btn, x: 0, y: 0, near: false }));
  function set(it, x, y) {
    it.x = x; it.y = y;
    it.btn.style.setProperty('--mx', x.toFixed(2) + 'px');
    it.btn.style.setProperty('--my', y.toFixed(2) + 'px');
    it.btn.style.setProperty('--lx', (-x * (1 - LABEL)).toFixed(2) + 'px');
    it.btn.style.setProperty('--ly', (-y * (1 - LABEL)).toFixed(2) + 'px');
  }
  addEventListener('pointermove', (e) => {
    if (e.pointerType === 'touch') return;
    items.forEach((it) => {
      const r = it.btn.getBoundingClientRect();
      // the resting rect, so the moving button never feeds back into its own aim
      const L = r.left - it.x, T = r.top - it.y;
      const inside = e.clientX > L - ZONE && e.clientX < L + r.width + ZONE && e.clientY > T - ZONE && e.clientY < T + r.height + ZONE;
      if (inside) {
        let x = (e.clientX - (L + r.width / 2)) * PULL, y = (e.clientY - (T + r.height / 2)) * PULL;
        const len = Math.hypot(x, y);
        if (len > MAX) { x *= MAX / len; y *= MAX / len; }
        it.btn.classList.add('is-near'); it.near = true;
        set(it, x, y);
      } else if (it.near) {
        it.near = false; it.btn.classList.remove('is-near'); set(it, 0, 0);
      }
    });
  }, { passive: true });
  document.addEventListener('pointerleave', () => items.forEach((it) => { it.near = false; it.btn.classList.remove('is-near'); set(it, 0, 0); }));
})();

/* ---------- Scroll: the pink wash drifts, the nav marks where you are ---------- */
(() => {
  const wash = document.querySelector('.wash');
  const links = [...document.querySelectorAll('.nav-links a')];
  const secs = links.map((a) => document.querySelector(a.getAttribute('href')));
  let ticking = false;
  function update() {
    ticking = false;
    const vh = innerHeight;
    if (!reduce) wash.style.setProperty('--wash-y', (Math.sin(scrollY / 1400) * 48).toFixed(1) + 'px');
    let cur = -1;
    secs.forEach((s, i) => { if (s.getBoundingClientRect().top < vh * 0.4) cur = i; });
    links.forEach((a, i) => (i === cur ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current')));
  }
  addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(update); } }, { passive: true });
  addEventListener('resize', update);
  update();
})();

/* ---------- Petals and blossoms ----------
   Petals drift down and to the right from the top and the left edge.
   Text avoidance is HR Design text-shy-starfield: anything within 36px (26px on touch) of a line of text
   or a box fades to nothing on a smoothstep, out fast (1 - 0.6^frames) and back slowly (1 - 0.965^frames). */
(() => {
  const cv = document.querySelector('.petals');
  const ctx = cv.getContext('2d');
  const FADE = finePointer ? 36 : 26;
  let vw = 0, vh = 0, dpr = 1, rects = [], others = [], loose = [], last = 0, running = false;
  const petals = [], blooms = [];

  const TINTS = [['#f2a2bf', '#fcdbe7'], ['#ec8db1', '#f9cadb'], ['#f1b3c9', '#fde8f0'], ['#e47797', '#f6bfd1']];
  function petalSprite([deep, pale]) {
    const S = 64, c = document.createElement('canvas'); c.width = c.height = S;
    const g = c.getContext('2d'); g.translate(S / 2, S / 2);
    const s = S * 0.44;
    const grd = g.createLinearGradient(0, s, 0, -s); grd.addColorStop(0, deep); grd.addColorStop(1, pale);
    g.fillStyle = grd;
    g.beginPath();
    g.moveTo(0, s);
    g.bezierCurveTo(-s * 0.95, s * 0.3, -s * 0.8, -s * 0.85, -s * 0.2, -s);
    g.quadraticCurveTo(0, -s * 0.74, s * 0.2, -s);
    g.bezierCurveTo(s * 0.8, -s * 0.85, s * 0.95, s * 0.3, 0, s);
    g.fill();
    g.strokeStyle = 'rgba(255,255,255,.45)'; g.lineWidth = 1.2;
    g.beginPath(); g.moveTo(0, s * 0.8); g.quadraticCurveTo(s * 0.05, 0, 0, -s * 0.6); g.stroke();
    return c;
  }
  function bloomSprite([deep, pale]) {
    const S = 72, c = document.createElement('canvas'); c.width = c.height = S;
    const g = c.getContext('2d'); g.translate(S / 2, S / 2);
    const p = petalSprite([deep, pale]);
    for (let i = 0; i < 5; i++) { g.save(); g.rotate(i * Math.PI * 2 / 5); g.drawImage(p, -13, -30, 26, 26); g.restore(); }
    g.fillStyle = '#c93f73'; g.beginPath(); g.arc(0, 0, 4.5, 0, 6.283); g.fill();
    g.fillStyle = '#fff3c7';
    for (let i = 0; i < 6; i++) { const a = i * 1.047; g.beginPath(); g.arc(Math.cos(a) * 7, Math.sin(a) * 7, 1.6, 0, 6.283); g.fill(); }
    return c;
  }
  const PETALS = TINTS.map(petalSprite), BLOOMS = TINTS.map(bloomSprite);

  function size() {
    vw = innerWidth; vh = innerHeight; dpr = Math.min(devicePixelRatio || 1, 2);
    cv.width = Math.round(vw * dpr); cv.height = Math.round(vh * dpr);
  }
  const rnd = (a, b) => a + Math.random() * (b - a);
  function spawnPetal(initial) {
    const fromLeft = Math.random() < 0.4;
    return {
      x: fromLeft ? -20 : rnd(-0.15, 0.95) * vw,
      y: fromLeft ? rnd(0, 0.65) * vh : (initial ? rnd(0, vh) : -20),
      vx: rnd(18, 46), vy: rnd(22, 50), sway: rnd(14, 30), sw: rnd(0.6, 1.3), ph: rnd(0, 6.28),
      rot: rnd(0, 6.28), vr: rnd(-1.2, 1.2), flip: rnd(0, 6.28), vf: rnd(1.4, 3.2),
      size: rnd(15, 27), img: PETALS[(Math.random() * PETALS.length) | 0],
      age: initial ? rnd(1, 4) : 0, life: rnd(9, 15), f: null
    };
  }
  const COUNT = finePointer ? 26 : 12;

  // Every text line and every box, in screen coordinates (from text-shy-starfield)
  const texts = [];
  const tw = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  for (let t = tw.nextNode(); t; t = tw.nextNode()) {
    const el = t.parentElement;
    if (!/\S/.test(t.data) || !el || el.closest('script, style, .card, .btn, svg')) continue;
    const r = document.createRange(); r.selectNodeContents(t); r.isName = !!el.closest('.name'); texts.push(r);
  }
  const boxes = [...document.querySelectorAll('.card, .btn, .poster-slot, .nav, .lab, .portrait, .panel .art, .float, .skill')];
  function measure() {
    rects = []; others = []; loose = [];
    texts.forEach((rg) => { for (const r of rg.getClientRects()) if (r.bottom > -FADE && r.top < vh + FADE) { rects.push(r); if (!rg.isName) { others.push(r); loose.push(r); } } });
    boxes.forEach((b) => {
      const r = b.getBoundingClientRect();
      if (r.bottom > -FADE && r.top < vh + FADE) { rects.push(r); others.push(r); if (!b.classList.contains('btn')) loose.push(r); }
    });
  }
  function clearance(x, y, list = rects, fade = FADE) {
    let m = fade;
    for (const r of list) {
      const dx = Math.max(r.left - x, 0, x - r.right), dy = Math.max(r.top - y, 0, y - r.bottom);
      if (!dx && !dy) return 0;
      const d = dx && dy ? Math.hypot(dx, dy) : dx + dy;
      if (d < m) m = d;
    }
    const u = m / fade;
    return u * u * (3 - 2 * u);
  }
  const envelope = (age, life) => Math.min(1, age / 0.9, Math.max(0, (life - age) / 1.6));

  function step(now) {
    const dt = last ? Math.min(0.05, (now - last) / 1000) : 1 / 60;
    last = now;
    const n = dt * 60, t = now / 1000;
    const fadeE = [1 - Math.pow(0.965, n), 1 - Math.pow(0.6, n)];
    measure();
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, vw, vh);

    while (petals.length < COUNT) petals.push(spawnPetal(false));
    for (let i = petals.length - 1; i >= 0; i--) {
      const p = petals[i];
      p.age += dt;
      p.x += (p.vx + Math.sin(t * p.sw + p.ph) * p.sway) * dt;
      p.y += p.vy * dt;
      p.rot += p.vr * dt; p.flip += p.vf * dt;
      if (p.age > p.life || p.y > vh + 30 || p.x > vw + 30) { petals.splice(i, 1); continue; }
      const f = clearance(p.x, p.y);
      p.f = p.f == null ? f : p.f + (f - p.f) * (f > p.f ? fadeE[0] : fadeE[1]);
      const a = p.f * envelope(p.age, p.life) * 0.9;
      if (a < 0.02) continue;
      ctx.save();
      ctx.globalAlpha = a;
      ctx.translate(p.x, p.y); ctx.rotate(p.rot); ctx.scale(Math.max(0.18, Math.abs(Math.cos(p.flip))), 1);
      ctx.drawImage(p.img, -p.size / 2, -p.size / 2, p.size, p.size);
      ctx.restore();
    }

    for (let i = blooms.length - 1; i >= 0; i--) {
      const b = blooms[i];
      b.age += dt;
      if (b.age > b.life) { blooms.splice(i, 1); continue; }
      const drag = Math.pow(b.drag, n);
      b.vx *= drag; b.vy = b.vy * drag + b.g * dt;
      b.x += b.vx * dt; b.y += b.vy * dt; b.rot += b.vr * dt; b.flip += (b.vf || 0) * dt;
      // name blossoms keep clear of every other line; button petals also ignore the buttons they leave
      const f = b.btn ? clearance(b.x, b.y, loose, 18) : clearance(b.x, b.y, others);
      b.f = b.f == null ? f : b.f + (f - b.f) * (f > b.f ? fadeE[0] : fadeE[1]);
      const k = b.age / b.life;
      const a = b.f * Math.min(1, b.age / 0.15) * (k > 0.55 ? 1 - (k - 0.55) / 0.45 : 1);
      if (a < 0.02) continue;
      const s = b.size * (0.6 + 0.4 * Math.min(1, b.age / 0.3));
      ctx.save(); ctx.globalAlpha = a; ctx.translate(b.x, b.y); ctx.rotate(b.rot);
      if (b.vf) ctx.scale(Math.max(0.25, Math.abs(Math.cos(b.flip))), 1);
      ctx.drawImage(b.img, -s / 2, -s / 2, s, s); ctx.restore();
    }
    if (running) requestAnimationFrame(step); else last = 0;
  }

  // The name is written in rose, left to right, and blossoms burst from above and below the writing edge
  const fill = document.querySelector('.name .fill');
  const WRITE_MS = 2000, START_MS = 300;
  const bez = (x1, y1, x2, y2) => (x) => {
    let t = x;
    for (let i = 0; i < 6; i++) {
      const cx = 3 * x1 * t * (1 - t) ** 2 + 3 * x2 * t * t * (1 - t) + t ** 3 - x;
      const d = 3 * x1 * (1 - t) ** 2 + 6 * (x2 - x1) * t * (1 - t) + 3 * (1 - x2) * t * t;
      if (Math.abs(d) < 1e-5) break; t -= cx / d;
    }
    t = Math.min(1, Math.max(0, t));
    return 3 * y1 * t * (1 - t) ** 2 + 3 * y2 * t * t * (1 - t) + t ** 3;
  };
  const ease = bez(.65, 0, .35, 1);
  function burst(x, y, dir) {
    blooms.push({
      x: x + rnd(-6, 6), y, vx: rnd(-150, 150), vy: dir * rnd(90, 190), rot: rnd(0, 6.28), vr: rnd(-3, 3), drag: 0.955, g: 26,
      size: rnd(18, 30), img: BLOOMS[(Math.random() * BLOOMS.length) | 0], age: 0, life: rnd(1.4, 2.2), f: null
    });
  }
  function write() {
    const t0 = performance.now() + START_MS;
    let lastEmit = 0;
    function frame(now) {
      const k = Math.min(1, Math.max(0, (now - t0) / WRITE_MS));
      const p = ease(k);
      fill.style.setProperty('--fill', (p * 100).toFixed(2) + '%');
      if (k > 0 && k < 1 && now - lastEmit > 55) {
        lastEmit = now;
        const lines = [...fill.getClientRects()];
        const total = lines.reduce((s, r) => s + r.width, 0);
        let at = p * total;
        for (const r of lines) {
          if (at <= r.width) { const x = r.left + at; burst(x, r.top + 4, -1); burst(x, r.bottom - 4, 1); break; }
          at -= r.width;
        }
      }
      if (k < 1) requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
  }

  // Petals spring out of a button when you point at it (or tab to it): a small spray from its top and sides
  function sprayFrom(btn) {
    const r = btn.getBoundingClientRect();
    for (let i = 0; i < 12; i++) {
      const side = i % 3; // 0 top, 1 left, 2 right
      const x = side === 0 ? rnd(r.left + 8, r.right - 8) : side === 1 ? r.left + 4 : r.right - 4;
      const y = side === 0 ? r.top + 4 : rnd(r.top + 6, r.bottom - 6);
      const out = side === 0 ? rnd(-60, 60) : (side === 1 ? -1 : 1) * rnd(110, 200);
      const bloom = Math.random() < 0.3;
      blooms.push({
        x, y, vx: out, vy: -rnd(120, 230), rot: rnd(0, 6.28), vr: rnd(-4, 4), drag: 0.95, g: 150, btn: true,
        flip: rnd(0, 6.28), vf: bloom ? 0 : rnd(4, 8),
        size: bloom ? rnd(16, 22) : rnd(12, 18), img: bloom ? BLOOMS[(Math.random() * 4) | 0] : PETALS[(Math.random() * 4) | 0],
        age: 0, life: rnd(1.1, 1.6), f: 1
      });
    }
  }

  // a few petals drifting off a point, for other parts of the page (the skill tree uses it as branches finish)
  window.petalsAt = (x, y, n = 3) => {
    if (reduce) return;
    for (let i = 0; i < n; i++) {
      blooms.push({
        x: x + rnd(-6, 6), y: y + rnd(-6, 6), vx: rnd(-50, 50), vy: -rnd(30, 80), rot: rnd(0, 6.28), vr: rnd(-1.6, 1.6), drag: 0.97, g: 46, btn: true,
        flip: rnd(0, 6.28), vf: rnd(2, 4.5), size: rnd(11, 16), img: PETALS[(Math.random() * 4) | 0], age: 0, life: rnd(1.8, 2.6), f: 1
      });
    }
    if (!running) start();
  };

  if (reduce) { fill.style.setProperty('--fill', '100%'); return; }
  size();
  addEventListener('resize', size);
  for (let i = 0; i < COUNT; i++) petals.push(spawnPetal(true));
  const start = () => { if (!running) { running = true; requestAnimationFrame(step); } };
  const stop = () => { running = false; };
  document.addEventListener('visibilitychange', () => (document.hidden ? stop() : start()));
  start();
  (document.fonts ? document.fonts.ready : Promise.resolve()).then(write);
  document.querySelectorAll('[data-burst]').forEach((btn) => {
    let lastSpray = 0;
    const go = () => { const now = performance.now(); if (now - lastSpray > 450) { lastSpray = now; sprayFrom(btn); } };
    btn.addEventListener('pointerenter', (e) => { if (e.pointerType !== 'touch') go(); });
    btn.addEventListener('focus', () => { if (btn.matches(':focus-visible')) go(); });
  });
})();

/* ---------- Email links: open the mail app, and always copy the address too ----------
   On a computer with no mail app set up, a mailto link silently does nothing, so every email link also copies the
   address and says so on itself. HR Design copy-feedback: the label reports the result for 1600ms, then flips back;
   if the clipboard is blocked the address is selected instead. */
(() => {
  const LABEL_MS = 1600;
  document.querySelectorAll('a[href^="mailto:"]').forEach((a) => {
    const addr = a.getAttribute('href').slice(7).split('?')[0];
    const target = a.querySelector('.btn-label') || a;
    const icon = target.querySelector('svg');
    const textNode = [...target.childNodes].reverse().find((n) => n.nodeType === 3 && n.textContent.trim());
    if (!textNode) return;
    const original = textNode.textContent;
    const label = (t) => {
      textNode.textContent = t;
      clearTimeout(a._t);
      a._t = setTimeout(() => { textNode.textContent = original; }, LABEL_MS);
    };
    a.addEventListener('click', () => {
      const select = () => {
        const r = document.createRange(); r.selectNodeContents(document.querySelector('.mail') || a);
        const sel = getSelection(); sel.removeAllRanges(); sel.addRange(r);
        label('Address selected');
      };
      try { navigator.clipboard.writeText(addr).then(() => label('Email copied'), select); } catch (e) { select(); }
    });
    if (icon) icon.setAttribute('aria-hidden', 'true');
  });
})();
