/* Skills: a living tree. A nucleus holding a lab flask sits in the middle; curved vessels grow out of it to every skill:
   rose for clinical and lab work, gold up top for the certifications, sage below for languages (French a softer green).
   When it scrolls in, the nucleus pulses and the branches grow outward; small lights then travel out along them and
   split where a branch splits. Pointing at a skill (or tabbing to it) lights its path back to the nucleus. */
(() => {
  const tree = document.querySelector('.tree');
  if (!tree) return;
  const NS = 'http://www.w3.org/2000/svg';
  const svg = tree.querySelector('.tree-svg');
  const items = [...tree.querySelectorAll('.skill')];
  const byKey = Object.fromEntries(items.map((li) => [li.dataset.k, li]));

  const ICONS = {
    care: '<path d="M16 13.2c-1.6-2.6-6-2.4-6 1 0 2.6 3.4 4.6 6 6.6 2.6-2 6-4 6-6.6 0-3.4-4.4-3.6-6-1Z"/><path d="M3 25h5.5l5 2.4c1 .5 2.2.4 3-.3l8.2-5.8c.9-.7.4-2.1-.7-2-1.8.2-4.3 1.7-6.3 2.5"/>',
    veni: '<path d="m21 4 7 7M24.5 7.5 12 20l-4-4L20.5 3.5"/><path d="m11.5 13 2 2M14.5 10l2 2M8 20l-4 4M5 21.5l5.5 5.5"/>',
    proc: '<path d="M11 4h10M12.5 4v18.5a3.5 3.5 0 0 0 7 0V4M12.5 14h7"/><path d="M6 28h20"/>',
    poct: '<rect x="9" y="3.5" width="14" height="25" rx="3"/><rect x="12" y="7.5" width="8" height="7" rx="1.2"/><circle cx="16" cy="21.5" r="1.8"/>',
    epic: '<rect x="4" y="5.5" width="24" height="16.5" rx="2.4"/><path d="M12 27h8M16 22v5M8 17.5l4-4 3 3 5-6 4 3.5"/>',
    qc: '<circle cx="16" cy="16" r="11.5"/><path d="m10.8 16.4 3.6 3.6 7-7.6"/>',
    safe: '<path d="M16 3.5 26.5 7.5v7.2c0 6.6-4.5 11.2-10.5 13.3C10 25.9 5.5 21.3 5.5 14.7V7.5Z"/><path d="M16 10.5v9M11.5 15h9"/>',
    think: '<path d="M12 21.5c-2.7-1.9-4.2-4.6-4.2-7.7a8.2 8.2 0 0 1 16.4 0c0 3.1-1.5 5.8-4.2 7.7"/><path d="M12.5 25.5h7M13.5 29h5M14 21.5v-4.2l2 1.4 2-1.4v4.2"/>',
    time: '<circle cx="16" cy="16.5" r="11.5"/><path d="M16 10v6.8l4.4 2.7M13 2.5h6"/>',
    team: '<circle cx="11" cy="10.5" r="3.8"/><circle cx="22" cy="12" r="3.1"/><path d="M3.8 25.5c.8-4.6 3.6-7.3 7.2-7.3s6.4 2.7 7.2 7.3M19 19.4c.9-.8 2-1.2 3-1.2 2.7 0 4.9 2.3 5.6 6.3"/>',
    bls: '<path d="M16 27.5C8 22 4 17.4 4 12.4 4 8.8 6.6 6 10 6c2.6 0 4.6 1.4 6 3.7C17.4 7.4 19.4 6 22 6c3.4 0 6 2.8 6 6.4 0 5-4 9.6-12 15.1Z"/><path d="M7.5 15.5h4.5l2-3.2 3 6 2.2-3.4h5.3"/>',
    ascp: '<circle cx="16" cy="12" r="8"/><path d="M11 18.6 8.6 28.5l7.4-3.6 7.4 3.6-2.4-9.9"/><path d="m16 8 1.2 2.4 2.6.4-1.9 1.8.5 2.6-2.4-1.2-2.4 1.2.5-2.6-1.9-1.8 2.6-.4Z"/>',
    bubble: '<path d="M5.5 6h21a2.5 2.5 0 0 1 2.5 2.5v12a2.5 2.5 0 0 1-2.5 2.5H13.5L7.5 28v-5h-2A2.5 2.5 0 0 1 3 20.5v-12A2.5 2.5 0 0 1 5.5 6Z"/>'
  };
  const LETTERS = { ar: 'ع', en: 'En', fr: 'Fr' };
  items.forEach((li) => {
    const k = li.dataset.k;
    const inner = document.createElement('span'); inner.className = 'skill-in';
    const ic = document.createElement('span'); ic.className = 'ic'; ic.setAttribute('aria-hidden', 'true');
    ic.innerHTML = `<svg viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${ICONS[k] || ICONS.bubble}${LETTERS[k] ? `<text x="16" y="${k === 'ar' ? 18.6 : 17.8}" text-anchor="middle" font-family="Figtree, sans-serif" font-size="${k === 'ar' ? 11 : 8.6}" font-weight="700" fill="currentColor" stroke="none">${LETTERS[k]}</text>` : ''}</svg>`;
    const tx = document.createElement('span'); tx.className = 'tx';
    while (li.firstChild) tx.appendChild(li.firstChild);
    inner.append(ic, tx); li.appendChild(inner);
  });

  const COLORS = {
    rose: { main: '#e0789d', glow: '#f9c9d9', hl: '#ffffff' },
    gold: { main: '#c99a45', glow: '#f2deb0', hl: '#fff6dc' },
    sage: { main: '#87a682', glow: '#d6e5d2', hl: '#f3f8f1' },
    'sage-soft': { main: '#aac5a4', glow: '#e4eee1', hl: '#ffffff' }
  };

  // seeded random, so the branches keep their shape between visits
  let seed = 7;
  const rand = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);

  function desktopLayout() {
    const N = { x: 560, y: 370 };
    const nodes = {
      N, JL: { x: 420, y: 372 }, JLa: { x: 338, y: 262 }, JLb: { x: 338, y: 486 },
      JR: { x: 700, y: 368 }, JRa: { x: 782, y: 262 }, JRb: { x: 782, y: 486 },
      JG: { x: 560, y: 212 }, JS: { x: 560, y: 540 },
      care: { x: 292, y: 128, side: 'left' }, veni: { x: 252, y: 248, side: 'left' }, proc: { x: 236, y: 372, side: 'left' },
      poct: { x: 252, y: 496, side: 'left' }, epic: { x: 292, y: 612, side: 'left' },
      qc: { x: 828, y: 128, side: 'right' }, safe: { x: 868, y: 248, side: 'right' }, think: { x: 884, y: 372, side: 'right' },
      time: { x: 868, y: 496, side: 'right' }, team: { x: 828, y: 612, side: 'right' },
      bls: { x: 448, y: 74, side: 'left' }, ascp: { x: 672, y: 74, side: 'right' },
      ar: { x: 440, y: 664, side: 'left' }, en: { x: 560, y: 690, side: 'down' }, fr: { x: 680, y: 664, side: 'right' }
    };
    const E = (a, b, w, g) => ({ a, b, w, g });
    const edges = [
      E('N', 'JL', 9, 'rose'), E('JL', 'JLa', 6, 'rose'), E('JLa', 'care', 3.6, 'rose'), E('JLa', 'veni', 3.6, 'rose'),
      E('JL', 'proc', 4.4, 'rose'), E('JL', 'JLb', 6, 'rose'), E('JLb', 'poct', 3.6, 'rose'), E('JLb', 'epic', 3.6, 'rose'),
      E('N', 'JR', 9, 'rose'), E('JR', 'JRa', 6, 'rose'), E('JRa', 'qc', 3.6, 'rose'), E('JRa', 'safe', 3.6, 'rose'),
      E('JR', 'think', 4.4, 'rose'), E('JR', 'JRb', 6, 'rose'), E('JRb', 'time', 3.6, 'rose'), E('JRb', 'team', 3.6, 'rose'),
      E('N', 'JG', 7, 'gold'), E('JG', 'bls', 4, 'gold'), E('JG', 'ascp', 4, 'gold'),
      E('N', 'JS', 7, 'sage'), E('JS', 'ar', 4, 'sage'), E('JS', 'en', 4, 'sage'), E('JS', 'fr', 3.4, 'sage-soft')
    ];
    // vessels that join related skills
    const merges = [['veni', 'proc', 'rose'], ['qc', 'safe', 'rose']];
    return { W: 1120, H: 780, nodes, edges, merges, nucleus: 46, bend: 0.13 };
  }

  function phoneLayout(width) {
    const W = Math.max(300, width), X = 34, LEAF = 92, ROW = 60;
    const order = ['bls', 'ascp', 'care', 'veni', 'proc', 'poct', 'epic', 'qc', 'safe', 'think', 'time', 'team', 'ar', 'en', 'fr'];
    const nodes = { N: { x: X, y: 40 } };
    const edges = [];
    let y = 116, prev = 'N', prevG = null;
    order.forEach((k, i) => {
      const g = byKey[k].dataset.g;
      if (prevG && g !== prevG && !(g === 'sage-soft' && prevG === 'sage')) y += 14;
      const t = 'T' + i;
      nodes[t] = { x: X + (i % 2 ? 3 : -3), y: y - 22 };
      nodes[k] = { x: LEAF, y, side: 'right' };
      const trunkG = g === 'sage-soft' ? 'sage' : g;
      edges.push({ a: prev, b: t, w: Math.max(4.2, 8 - i * 0.25), g: trunkG });
      edges.push({ a: t, b: k, w: 3, g });
      prev = t; prevG = g; y += ROW;
    });
    return { W, H: y - ROW + 46, nodes, edges, merges: [], nucleus: 30, bend: 0.12 };
  }

  let L = null, edgeEls = [], kids = {}, parentOf = {}, grown = false, particles = [], raf = 0, emitAt = 0, mode = '';
  const edgeKey = (e) => e.a + '>' + e.b;

  function curve(A, B, bend) {
    const dx = B.x - A.x, dy = B.y - A.y, len = Math.hypot(dx, dy) || 1;
    const px = -dy / len, py = dx / len;
    const s = (rand() < 0.5 ? -1 : 1) * len * bend * (0.6 + rand() * 0.6);
    const c1 = { x: A.x + dx * 0.36 + px * s, y: A.y + dy * 0.36 + py * s };
    const c2 = { x: A.x + dx * 0.72 + px * s * 0.45, y: A.y + dy * 0.72 + py * s * 0.45 };
    return `M${A.x.toFixed(1)} ${A.y.toFixed(1)}C${c1.x.toFixed(1)} ${c1.y.toFixed(1)} ${c2.x.toFixed(1)} ${c2.y.toFixed(1)} ${B.x.toFixed(1)} ${B.y.toFixed(1)}`;
  }
  const el = (tag, attrs, parent) => { const e = document.createElementNS(NS, tag); for (const k in attrs) e.setAttribute(k, attrs[k]); parent && parent.appendChild(e); return e; };

  function build() {
    seed = 7;
    const small = tree.clientWidth < 700;
    mode = small ? 'phone' : 'desk';
    L = small ? phoneLayout(tree.clientWidth) : desktopLayout();
    svg.setAttribute('viewBox', `0 0 ${L.W} ${L.H}`);
    tree.style.aspectRatio = `${L.W} / ${L.H}`;
    svg.innerHTML = '';
    const defs = el('defs', {}, svg);
    const ng = el('radialGradient', { id: 'nucFill', cx: '40%', cy: '34%', r: '70%' }, defs);
    [['0', '#ffffff'], ['.55', '#fde3ec'], ['1', '#f3adc6']].forEach(([o, c]) => el('stop', { offset: o, 'stop-color': c }, ng));
    const pg = el('radialGradient', { id: 'partGlow' }, defs);
    [['0', '#ffffff', 1], ['.35', '#ffe9f1', 0.9], ['1', '#f7b8cd', 0]].forEach(([o, c, a]) => el('stop', { offset: o, 'stop-color': c, 'stop-opacity': a }, pg));

    const gEdges = el('g', {}, svg);
    edgeEls = []; kids = {}; parentOf = {};
    const depth = {};
    depth.N = 0;
    L.edges.forEach((e) => { depth[e.b] = (depth[e.a] || 0) + 1; (kids[e.a] = kids[e.a] || []).push(e); parentOf[e.b] = e; });
    L.edges.forEach((e) => {
      const A = L.nodes[e.a], B = L.nodes[e.b], c = COLORS[e.g];
      const g = el('g', { class: 'edge' }, gEdges);
      g.style.setProperty('--w', e.w);
      const d = curve(A, B, L.bend);
      const glow = el('path', { d, class: 'glow', stroke: c.glow, 'stroke-width': e.w * 3.4, opacity: 0.38 }, g);
      const main = el('path', { d, class: 'main', stroke: c.main, 'stroke-width': e.w }, g);
      const hl = el('path', { d, class: 'hl', stroke: c.hl, 'stroke-width': Math.max(0.8, e.w * 0.2), opacity: 0.5 }, g);
      const paths = [glow, main, hl];
      // a few fine root hairs off the thicker vessels
      if (e.w >= 6) {
        const len = main.getTotalLength();
        for (let h = 0; h < 2; h++) {
          const p = main.getPointAtLength(len * (0.35 + h * 0.3));
          const ang = rand() * Math.PI * 2, r = 10 + rand() * 10;
          const q = { x: p.x + Math.cos(ang) * r, y: p.y + Math.sin(ang) * r };
          paths.push(el('path', { d: `M${p.x.toFixed(1)} ${p.y.toFixed(1)}Q${(p.x + q.x) / 2 + 5} ${(p.y + q.y) / 2 - 4} ${q.x.toFixed(1)} ${q.y.toFixed(1)}`, stroke: c.main, 'stroke-width': 1.4, opacity: 0.6 }, g));
        }
      }
      const rec = { e, g, main, paths, len: main.getTotalLength(), depth: depth[e.a] };
      edgeEls.push(rec);
    });
    (L.merges || []).forEach(([a, b, gname]) => {
      const A = L.nodes[a], B = L.nodes[b], c = COLORS[gname];
      const mid = { x: (A.x + B.x) / 2 + (A.x < L.W / 2 ? 34 : -34), y: (A.y + B.y) / 2 };
      const g = el('g', { class: 'edge merge' }, gEdges);
      g.style.setProperty('--w', 2);
      const d = `M${A.x} ${A.y}Q${mid.x} ${mid.y} ${B.x} ${B.y}`;
      const paths = [el('path', { d, stroke: c.glow, 'stroke-width': 6, opacity: 0.35 }, g), el('path', { d, class: 'main', stroke: c.main, 'stroke-width': 1.6, opacity: 0.5 }, g)];
      edgeEls.push({ e: { a, b, merge: true }, g, main: paths[1], paths, len: paths[1].getTotalLength(), depth: 3 });
    });

    // nucleus with its flask
    const N = L.nodes.N, R = L.nucleus;
    el('circle', { cx: N.x, cy: N.y, r: R * 1.7, fill: '#fbd9e6', opacity: 0.35 }, svg);
    el('circle', { class: 'nucleus-ring', cx: N.x, cy: N.y, r: R, fill: 'none', stroke: '#e7a3bd', 'stroke-width': 2, opacity: 0 }, svg);
    const core = el('g', { class: 'nucleus-core' }, svg);
    el('circle', { cx: N.x, cy: N.y, r: R, fill: 'url(#nucFill)' }, core);
    const s = R / 46;
    const fl = el('g', { transform: `translate(${N.x - 18 * s} ${N.y - 22 * s}) scale(${s})`, fill: 'none', stroke: '#8f2a52', 'stroke-width': 2.6, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, core);
    el('path', { d: 'M13 2h10M15 2v12L4 36a3 3 0 0 0 2.7 4.3h22.6A3 3 0 0 0 32 36L21 14V2', fill: '#fff' }, fl);
    el('path', { d: 'M8.6 27h18.8L32 36a3 3 0 0 1-2.7 4.3H6.7A3 3 0 0 1 4 36Z', fill: '#e0709a', stroke: 'none' }, fl);
    el('path', { d: 'M15 2v12L4 36a3 3 0 0 0 2.7 4.3h22.6A3 3 0 0 0 32 36L21 14V2' }, fl);
    el('circle', { cx: 14, cy: 33, r: 1.6, fill: '#fff', stroke: 'none' }, fl);
    el('circle', { cx: 20, cy: 30.5, r: 1.1, fill: '#fff', stroke: 'none' }, fl);
    el('g', { class: 'parts' }, svg);

    // place the labels on their branch ends
    items.forEach((li) => {
      const n = L.nodes[li.dataset.k];
      li.style.left = (n.x / L.W * 100) + '%';
      li.style.top = (n.y / L.H * 100) + '%';
      li.classList.remove('left', 'right', 'up', 'down');
      li.classList.add(n.side);
    });

    if (grown || reduce) { edgeEls.forEach((r) => r.paths.forEach((p) => { p.style.strokeDasharray = ''; })); items.forEach((li) => li.classList.add('shown')); }
    else edgeEls.forEach((r) => r.paths.forEach((p) => { const l = p.getTotalLength(); p.style.strokeDasharray = l; p.style.strokeDashoffset = l; }));
  }

  function grow() {
    if (grown) return;
    grown = true;
    tree.classList.add('grown');
    const per = mode === 'phone' ? 110 : 190, dur = mode === 'phone' ? 380 : 560;
    edgeEls.forEach((r) => {
      const delay = 380 + r.depth * per;
      r.paths.forEach((p) => {
        const l = p.getTotalLength();
        const a = p.animate([{ strokeDashoffset: l }, { strokeDashoffset: 0 }], { duration: dur, delay, easing: 'cubic-bezier(.22,.61,.36,1)', fill: 'forwards' });
        a.onfinish = () => { p.style.strokeDasharray = ''; p.style.strokeDashoffset = ''; a.cancel(); };
      });
      const li = byKey[r.e.b];
      if (li) setTimeout(() => li.classList.add('shown'), delay + dur * 0.7);
    });
    const total = 380 + 4 * per + dur;
    setTimeout(() => { if (!reduce) startParticles(); }, total);
  }

  // lights that travel out along the branches and split where a branch splits
  function spawn(edgeRec, t) {
    const g = svg.querySelector('.parts');
    const halo = el('circle', { r: 6, fill: 'url(#partGlow)' }, g);
    particles.push({ rec: edgeRec, s: 0, el: halo, born: t });
  }
  const recOf = (e) => edgeEls.find((r) => r.e === e);
  function step(now) {
    const t = now / 1000;
    if (!step.last) step.last = t;
    const dt = Math.min(0.05, t - step.last); step.last = t;
    if (t > emitAt) {
      const roots = (kids.N || []).map(recOf);
      spawn(roots[(Math.random() * roots.length) | 0], t);
      emitAt = t + (mode === 'phone' ? 1.6 : 0.55);
    }
    const speed = mode === 'phone' ? 110 : 150;
    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i];
      p.s += speed * dt;
      if (p.s >= p.rec.len) {
        const next = (kids[p.rec.e.b] || []).map(recOf);
        p.el.remove(); particles.splice(i, 1);
        next.forEach((r) => spawn(r, t));
        continue;
      }
      const pt = p.rec.main.getPointAtLength(p.s);
      const k = p.s / p.rec.len;
      const leaf = !kids[p.rec.e.b];
      p.el.setAttribute('cx', pt.x.toFixed(1)); p.el.setAttribute('cy', pt.y.toFixed(1));
      p.el.setAttribute('opacity', (Math.min(1, p.s / 14) * (leaf ? 1 - Math.max(0, k - 0.7) / 0.3 : 1) * 0.9).toFixed(2));
    }
    raf = requestAnimationFrame(step);
  }
  let partsOn = false;
  function startParticles() {
    partsOn = true;
    whileVisible(tree, () => { if (!raf && partsOn) { step.last = 0; raf = requestAnimationFrame(step); } }, () => { cancelAnimationFrame(raf); raf = 0; });
  }

  // light the way back to the nucleus
  function light(li, on) {
    tree.classList.toggle('dim', on);
    edgeEls.forEach((r) => r.g.classList.remove('lit'));
    items.forEach((x) => x.classList.remove('lit'));
    if (!on) return;
    li.classList.add('lit');
    let e = parentOf[li.dataset.k];
    while (e) { const r = recOf(e); r && r.g.classList.add('lit'); e = parentOf[e.a]; }
  }
  items.forEach((li) => {
    li.addEventListener('pointerenter', () => light(li, true));
    li.addEventListener('pointerleave', () => light(li, false));
    li.addEventListener('focus', () => light(li, true));
    li.addEventListener('blur', () => light(li, false));
  });

  build();
  let lastW = tree.clientWidth;
  new ResizeObserver(() => {
    const w = tree.clientWidth;
    if (Math.abs(w - lastW) < 2) return;
    lastW = w;
    const want = w < 700 ? 'phone' : 'desk';
    if (want !== mode || mode === 'phone') { particles.forEach((p) => p.el.remove()); particles = []; build(); }
  }).observe(tree);

  if (reduce) { tree.classList.add('grown'); return; }
  const io = new IntersectionObserver((es) => { if (es[0].isIntersecting) { io.disconnect(); grow(); } }, { threshold: 0.25 });
  io.observe(tree);
})();
