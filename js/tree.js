/* Skills: a living tree. A 3D glass core (core3d.js) sits in the middle; curved glass conduits grow out of it to every
   skill: rose quartz for clinical and lab work, champagne gold up top for the certifications, emerald and sage below
   for the languages (French a softer green, for its level).
   Entrance: the core wakes and pulses, then the branches stretch outward from it one generation after another, their
   curves easing out to their final places; as each branch reaches its end, that skill's icon and words fade in and a
   few petals drift off some of the ends. Lights then travel out along the branches and split where they split.
   Pointing at a skill (or tabbing to it) lights its whole path back to the core, sends a pulse out to it, and brings
   the skill toward you in 3D, turning gently with the pointer on damped springs. */
(() => {
  const tree = document.querySelector('.tree');
  if (!tree) return;
  const NS = 'http://www.w3.org/2000/svg';
  const svg = tree.querySelector('.tree-svg');
  const coreCv = tree.querySelector('.core3d');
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
  // icon colours per family: light edge, face, deep edge, and the soft depth layer behind
  const FACE = { rose: ['#ef8fb1', '#c94b7c', '#9c2c5a', '#f8cfdd'], gold: ['#eccb7a', '#b98a2c', '#80590f', '#f3e3b8'], sage: ['#86c29c', '#3f8a63', '#22553b', '#d3eada'], 'sage-soft': ['#acd5b6', '#6aa27c', '#3f6e4e', '#e1f1e4'] };
  items.forEach((li) => {
    const k = li.dataset.k;
    const inner = document.createElement('span'); inner.className = 'skill-in';
    const ic = document.createElement('span'); ic.className = 'ic'; ic.setAttribute('aria-hidden', 'true');
    const fam = li.dataset.g, F = FACE[fam] || FACE.rose;
    const glyph = (ICONS[k] || ICONS.bubble) + (LETTERS[k] ? `<text x="16" y="${k === 'ar' ? 18.6 : 17.8}" text-anchor="middle" font-family="Figtree, sans-serif" font-size="${k === 'ar' ? 11 : 8.6}" font-weight="700" fill="currentColor" stroke="none">${LETTERS[k]}</text>` : '');
    ic.innerHTML = `<svg viewBox="0 0 32 32" fill="none" stroke-linecap="round" stroke-linejoin="round"><defs><linearGradient id="icf-${k}" x1="4" y1="3" x2="28" y2="29" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="${F[0]}"/><stop offset=".55" stop-color="${F[1]}"/><stop offset="1" stop-color="${F[2]}"/></linearGradient></defs><g class="ic-depth" stroke="${F[3]}" color="${F[3]}" stroke-width="2.6">${glyph}</g><g class="ic-face" stroke="url(#icf-${k})" color="${F[1]}" stroke-width="2">${glyph}</g></svg>`;
    const tx = document.createElement('span'); tx.className = 'tx';
    while (li.firstChild) tx.appendChild(li.firstChild);
    inner.append(ic, tx); li.appendChild(inner);
  });

  // glass, metal and stone for each family: a darker rim, a body that shades from the core outward, a fine inner
  // vein, and a bright edge of light
  const MAT = {
    rose: { dark: '#c94b7c', rim: '#f7c2d4', rimA: 0.55, a: '#ec8fb1', b: '#f8c6d7', vein: '#e07aa0', veinA: 0.22, glow: '#fde1ea', bead: ['#fff', '#fbd7e3', '#ef93b4'] },
    gold: { dark: '#9c7120', rim: '#f1dfae', rimA: 0.55, a: '#d2ab58', stops: ['#c99d48', '#e6c77f'], vein: '#7a5410', veinA: 0.22, glow: '#f4e2b8', bead: ['#fffaf0', '#f0d38c', '#a97c2e'] },
    sage: { dark: '#3a7d58', rim: '#cfe6d6', rimA: 0.55, a: '#6fae88', b: '#b9dcc4', vein: '#4f9472', veinA: 0.2, glow: '#d3e8d6', bead: ['#fff', '#bfe0c8', '#4f9472'] },
    'sage-soft': { dark: '#5c9670', rim: '#e1f0e4', rimA: 0.5, a: '#8dbd98', b: '#cfe6d1', vein: '#4d7a5b', veinA: 0.18, glow: '#e4f0e4', bead: ['#fff', '#d6eadb', '#8dbd98'] }
  };

  let seed = 7;
  const rand = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);

  function desktopLayout() {
    const N = { x: 700, y: 420 };
    const nodes = {
      N, JL: { x: 492, y: 422 }, JLa: { x: 404, y: 282 }, JLb: { x: 404, y: 562 },
      JR: { x: 908, y: 418 }, JRa: { x: 996, y: 282 }, JRb: { x: 996, y: 562 },
      JG: { x: 700, y: 226 }, JS: { x: 700, y: 616 },
      care: { x: 322, y: 128, side: 'left' }, veni: { x: 252, y: 266, side: 'left' }, proc: { x: 236, y: 424, side: 'left' },
      poct: { x: 252, y: 580, side: 'left' }, epic: { x: 322, y: 716, side: 'left' },
      qc: { x: 1078, y: 128, side: 'right' }, safe: { x: 1148, y: 266, side: 'right' }, think: { x: 1164, y: 420, side: 'right' },
      time: { x: 1148, y: 580, side: 'right' }, team: { x: 1078, y: 716, side: 'right' },
      bls: { x: 586, y: 92, side: 'left' }, ascp: { x: 814, y: 92, side: 'right' },
      ar: { x: 592, y: 748, side: 'left' }, en: { x: 700, y: 772, side: 'down' }, fr: { x: 808, y: 748, side: 'right' }
    };
    const E = (a, b, w, g) => ({ a, b, w, g });
    const edges = [
      E('N', 'JL', 11, 'rose'), E('JL', 'JLa', 7, 'rose'), E('JLa', 'care', 4.2, 'rose'), E('JLa', 'veni', 4.2, 'rose'),
      E('JL', 'proc', 5, 'rose'), E('JL', 'JLb', 7, 'rose'), E('JLb', 'poct', 4.2, 'rose'), E('JLb', 'epic', 4.2, 'rose'),
      E('N', 'JR', 11, 'rose'), E('JR', 'JRa', 7, 'rose'), E('JRa', 'qc', 4.2, 'rose'), E('JRa', 'safe', 4.2, 'rose'),
      E('JR', 'think', 5, 'rose'), E('JR', 'JRb', 7, 'rose'), E('JRb', 'time', 4.2, 'rose'), E('JRb', 'team', 4.2, 'rose'),
      E('N', 'JG', 9, 'gold'), E('JG', 'bls', 4.8, 'gold'), E('JG', 'ascp', 4.8, 'gold'),
      E('N', 'JS', 9, 'sage'), E('JS', 'ar', 4.6, 'sage'), E('JS', 'en', 4.6, 'sage'), E('JS', 'fr', 3.8, 'sage-soft')
    ];
    const merges = [];
    // the 3D core: sphere radius and the canvas around it, in viewBox units
    return { W: 1400, H: 840, nodes, edges, merges, R: 470 * 0.305, CV: 470, bend: 0.12 };
  }

  function phoneLayout(width) {
    const W = Math.max(300, width), X = 42, LEAF = 96, ROW = 46;
    const order = ['bls', 'ascp', 'care', 'veni', 'proc', 'poct', 'epic', 'qc', 'safe', 'think', 'time', 'team', 'ar', 'en', 'fr'];
    const nodes = { N: { x: X, y: 44 } };
    const edges = [];
    let y = 116, prev = 'N', prevG = null;
    order.forEach((k, i) => {
      const g = byKey[k].dataset.g;
      if (prevG && g !== prevG && !(g === 'sage-soft' && prevG === 'sage')) y += 8;
      const t = 'T' + i;
      nodes[t] = { x: X + (i % 2 ? 3 : -3), y: y - 17 };
      nodes[k] = { x: LEAF, y, side: 'right' };
      const trunkG = g === 'sage-soft' ? 'sage' : g;
      edges.push({ a: prev, b: t, w: Math.max(4.6, 8.6 - i * 0.25), g: trunkG });
      edges.push({ a: t, b: k, w: 3.2, g });
      prev = t; prevG = g; y += ROW;
    });
    return { W, H: y - ROW + 46, nodes, edges, merges: [], R: 132 * 0.305, CV: 132, bend: 0.12 };
  }

  let L = null, recs = [], kids = {}, parentOf = {}, depthOf = {}, mode = '', grown = false, growT0 = 0;
  let particles = [], emitAt = 0, raf = 0, glintT = 0;
  const cur = {};   // where each node is drawn right now (moves during the entrance)
  const el = (tag, attrs, parent) => { const e = document.createElementNS(NS, tag); for (const k in attrs) e.setAttribute(k, attrs[k]); parent && parent.appendChild(e); return e; };
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const mix = (x, y, k) => '#' + [1, 3, 5].map((i) => Math.round(parseInt(x.substr(i, 2), 16) * (1 - k) + parseInt(y.substr(i, 2), 16) * k).toString(16).padStart(2, '0')).join('');
  const easeOut = (k) => 1 - Math.pow(1 - k, 3);
  const f1 = (v) => v.toFixed(1);

  // a natural branch: it leaves its parent going straight on (straight out of the ball for the main branches),
  // then bends gently and arrives roughly along the line to its end. t0 is the direction it leaves in.
  function curveD(A, B, s, t0) {
    const dx = B.x - A.x, dy = B.y - A.y, len = Math.hypot(dx, dy) || 1, ux = dx / len, uy = dy / len;
    const c1 = { x: A.x + t0.x * len * 0.42, y: A.y + t0.y * len * 0.42 };
    const c2 = { x: B.x - ux * len * 0.3 - uy * s * len * 0.5, y: B.y - uy * len * 0.3 + ux * s * len * 0.5 };
    const ex = B.x - c2.x, ey = B.y - c2.y, el2 = Math.hypot(ex, ey) || 1;
    return { d: `M${f1(A.x)} ${f1(A.y)}C${f1(c1.x)} ${f1(c1.y)} ${f1(c2.x)} ${f1(c2.y)} ${f1(B.x)} ${f1(B.y)}`, end: { x: ex / el2, y: ey / el2 } };
  }

  function build() {
    seed = 7;
    const small = tree.clientWidth < 700;
    mode = small ? 'phone' : 'desk';
    L = small ? phoneLayout(tree.clientWidth) : desktopLayout();
    svg.setAttribute('viewBox', `0 0 ${L.W} ${L.H}`);
    tree.style.aspectRatio = `${L.W} / ${L.H}`;
    svg.innerHTML = '';
    const defs = el('defs', {}, svg);
    const pg = el('radialGradient', { id: 'partGlow' }, defs);
    [['0', '#ffffff', 1], ['.35', '#ffe9f1', 0.9], ['1', '#f7b8cd', 0]].forEach(([o, c, a]) => el('stop', { offset: o, 'stop-color': c, 'stop-opacity': a }, pg));
    Object.entries(MAT).forEach(([name, m]) => {
      const bg = el('radialGradient', { id: 'bead-' + name, cx: '36%', cy: '30%', r: '75%' }, defs);
      m.bead.forEach((c, i) => el('stop', { offset: [0, 0.45, 1][i], 'stop-color': c }, bg));
    });

    // the core sits over the middle of the tree
    const N = L.nodes.N;
    coreCv.style.left = (N.x / L.W * 100) + '%';
    coreCv.style.top = (N.y / L.H * 100) + '%';
    coreCv.style.width = (L.CV / L.W * 100) + '%';

    // a drawn nucleus, only shown if WebGL is not available
    const flat = el('g', { class: 'nucleus2d' }, svg);
    el('circle', { cx: N.x, cy: N.y, r: L.R * 0.8, fill: 'url(#bead-rose)' }, flat);

    const gEdges = el('g', {}, svg);
    const gBeads = el('g', {}, svg);
    el('g', { class: 'parts' }, svg);
    recs = []; kids = {}; parentOf = {}; depthOf = { N: 0 };
    L.edges.forEach((e) => { depthOf[e.b] = depthOf[e.a] + 1; (kids[e.a] = kids[e.a] || []).push(e); parentOf[e.b] = e; });
    L.edges.forEach((e, i) => {
      const m = MAT[e.g];
      const g = el('g', { class: 'edge' }, gEdges);
      const grad = el('linearGradient', { id: 'eg' + i, gradientUnits: 'userSpaceOnUse' }, defs);
      // one even colour along every branch: only the branches leaving the core shade from dark into it, so no
      // branch restarts dark where it splits off
      const c0 = m.stops ? m.stops[0] : m.a, c1 = m.stops ? m.stops[m.stops.length - 1] : m.b, mid = mix(c0, c1, 0.5);
      el('stop', { offset: 0, 'stop-color': e.a === 'N' ? c0 : mid }, grad); el('stop', { offset: 1, 'stop-color': mid }, grad);
      const w = e.w;
      const P = (cls, attrs) => el('path', Object.assign({ class: cls, pathLength: 1 }, attrs), g);
      g.style.setProperty('--lit', m.dark);
      const paths = [P('body', { stroke: `url(#eg${i})`, 'stroke-width': w * 0.8 })];
      const s = (rand() < 0.5 ? -1 : 1) * L.bend * (0.4 + rand() * 0.6);
      recs.push({ e, g, grad, paths, glint: null, main: paths[0], s, len: 0, depth: depthOf[e.a], prog: 0 });
    });
    (L.merges || []).forEach(([a, b, gname]) => {
      const m = MAT[gname];
      const g = el('g', { class: 'edge merge' }, gEdges);
      const paths = [el('path', { stroke: m.glow, 'stroke-width': 6, opacity: 0.3, pathLength: 1 }, g), el('path', { class: 'body', stroke: m.a, 'stroke-width': 1.6, opacity: 0.45, pathLength: 1 }, g)];
      recs.push({ e: { a, b, merge: true, g: gname }, g, paths, main: paths[1], s: 0, len: 0, depth: 3, prog: 0 });
    });
    // glass beads where branches split
    Object.keys(L.nodes).forEach((k) => {
      if (k === 'N' || byKey[k] || !kids[k]) return;
      const e = parentOf[k];
      return;   // no dots where branches split: the branches simply flow into each other
    });

    items.forEach((li) => {
      const n = L.nodes[li.dataset.k];
      li.style.left = (n.x / L.W * 100) + '%';
      li.style.top = (n.y / L.H * 100) + '%';
      li.classList.remove('left', 'right', 'up', 'down');
      li.classList.add(n.side);
    });

    if (grown || reduce) { recs.forEach((r) => (r.prog = 1)); items.forEach((li) => li.classList.add('shown')); }
    place(performance.now());
  }

  // node positions for the current moment of the entrance: each child stretches out from its parent as its branch grows
  function place() {
    const N = L.nodes.N;
    cur.N = { x: N.x, y: N.y };
    const order = L.edges.slice().sort((a, b) => depthOf[a.a] - depthOf[b.a]);
    const byEdge = new Map(recs.map((r) => [r.e, r]));
    order.forEach((e) => {
      const r = byEdge.get(e), A = L.nodes[e.a], B = L.nodes[e.b], a = cur[e.a];
      const k = 0.34 + 0.66 * easeOut(r.prog);
      cur[e.b] = { x: a.x + (B.x - A.x) * k, y: a.y + (B.y - A.y) * k };
    });
    const tan = {};
    const pxUnit = L.W / (tree.clientWidth || L.W);   // viewBox units per screen pixel
    const icr = parseFloat(getComputedStyle(tree).getPropertyValue('--icr')) || 19;
    recs.slice().sort((p, q) => p.depth - q.depth).forEach((r) => {
      let A = cur[r.e.a]; const B = cur[r.e.b];
      let t0;
      if (r.e.a === 'N') {
        // the main branches start exactly at the edge of the glass ball and leave it straight, never inside it
        const dx = B.x - A.x, dy = B.y - A.y, l = Math.hypot(dx, dy) || 1;
        t0 = { x: dx / l, y: dy / l };
        A = { x: A.x + t0.x * (L.R + 1.5), y: A.y + t0.y * (L.R + 1.5) };
      } else {
        // a side branch carries on from its parent for a moment, then turns toward its own end
        const dx = B.x - A.x, dy = B.y - A.y, l = Math.hypot(dx, dy) || 1, p = tan[r.e.a] || { x: dx / l, y: dy / l };
        const mx = p.x * 0.55 + dx / l * 0.45, my = p.y * 0.55 + dy / l * 0.45, ml = Math.hypot(mx, my) || 1;
        t0 = { x: mx / ml, y: my / ml };
      }
      let d;
      if (r.e.merge) {
        const mid = { x: (A.x + B.x) / 2 + (A.x < L.W / 2 ? 34 : -34), y: (A.y + B.y) / 2 };
        d = `M${f1(A.x)} ${f1(A.y)}Q${f1(mid.x)} ${f1(mid.y)} ${f1(B.x)} ${f1(B.y)}`;
      } else {
        const c = curveD(A, B, r.s, t0);
        d = c.d; tan[r.e.b] = c.end;
        const li = byKey[r.e.b];
        if (li) {
          const off = (icr + 7) * pxUnit;
          li.style.left = ((B.x + c.end.x * off) / L.W * 100) + '%';
          li.style.top = ((B.y + c.end.y * off) / L.H * 100) + '%';
        }
        r.grad.setAttribute('x1', f1(A.x)); r.grad.setAttribute('y1', f1(A.y)); r.grad.setAttribute('x2', f1(B.x)); r.grad.setAttribute('y2', f1(B.y));
      }
      const shown = easeOut(r.prog);
      r.paths.forEach((p) => {
        p.setAttribute('d', d);
        if (p === r.glint) return;
        if (shown >= 1) { p.style.strokeDasharray = ''; p.style.strokeDashoffset = ''; }
        else { p.style.strokeDasharray = '1 1'; p.style.strokeDashoffset = (1 - shown).toFixed(4); }
      });
      r.len = r.main.getTotalLength();
    });
    svg.querySelectorAll('.bead').forEach((b) => {
      const k = b.dataset.k, p = cur[k], r = recs.find((x) => x.e === parentOf[k]);
      b.setAttribute('cx', f1(p.x)); b.setAttribute('cy', f1(p.y));
      b.setAttribute('opacity', clamp((r.prog - 0.7) / 0.3, 0, 1).toFixed(2));
    });
  }

  // ---- entrance ----
  const SEL_PETALS = new Set(['care', 'think', 'bls', 'en', 'team']);
  function grow() {
    if (grown) return;
    grown = true;
    tree.dataset.wake = '1';
    if (window.skillCore) window.skillCore.wake();
    growT0 = performance.now();
    const per = mode === 'phone' ? 120 : 230, dur = mode === 'phone' ? 480 : 640, lead = mode === 'phone' ? 220 : 380;
    // each branch grows at its own pace (about 0.7x to 1.35x), so they reach out unevenly, like real growth
    recs.forEach((r) => { r.start = lead + r.depth * per * (0.75 + rand() * 0.5); r.dur = dur * (0.7 + rand() * 0.65); r.shown = false; });
    // the words come in one at a time, from the top of the circle down both sides to the bottom
    const seq = items.slice().sort((a, b) => {
      const A = L.nodes[a.dataset.k], B = L.nodes[b.dataset.k];
      return (A.y - B.y) || (A.x - B.x);
    });
    const firstAt = lead + per + dur * 0.6, gap = mode === 'phone' ? 70 : 85;
    const slot = new Map(seq.map((li, i) => [li, firstAt + i * gap]));
    let next = 0, lastAt = -1e9;   // strictly in order, never two at once
    function frame(now) {
      const t = now - growT0;
      let busy = false;
      recs.forEach((r) => {
        r.prog = r.start == null ? 1 : clamp((t - r.start) / r.dur, 0, 1);
        if (r.prog < 1 || (byKey[r.e.b] && !r.shown)) busy = true;
        const li = byKey[r.e.b];
        if (li && !r.shown && r.prog >= 0.92 && seq[next] === li && t >= slot.get(li) && t >= lastAt + gap) {
          r.shown = true; li.classList.add('shown'); next++; lastAt = t;
          if (SEL_PETALS.has(li.dataset.k) && window.petalsAt) {
            const b = tree.getBoundingClientRect(), p = cur[r.e.b];
            window.petalsAt(b.left + p.x / L.W * b.width, b.top + p.y / L.H * b.height, 3);
          }
        }
      });
      place();
      if (busy) requestAnimationFrame(frame);
      else startLoop();
    }
    requestAnimationFrame(frame);
  }

  // ---- lights that travel out along the branches and split where a branch splits ----
  const recOf = (e) => recs.find((r) => r.e === e);
  function spawn(rec, opts = {}) {
    const halo = el('circle', { r: opts.r || 6, fill: 'url(#partGlow)' }, svg.querySelector('.parts'));
    particles.push({ rec, s: 0, el: halo, path: opts.path || null, speed: opts.speed || 0, hero: !!opts.hero });
  }
  function step(now) {
    const t = now / 1000;
    if (!step.last) step.last = t;
    const dt = Math.min(0.05, t - step.last); step.last = t;
    if (false && t > emitAt) {   // no travelling lights: the branches stay smooth
      // a burst from the core down every main branch at once
      (kids.N || []).forEach((e) => spawn(recOf(e)));
      emitAt = t + (mode === 'phone' ? 3.2 : 2.4);
    }
    const base = mode === 'phone' ? 110 : 170;
    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i];
      p.s += (p.speed || base) * dt;
      if (p.s >= p.rec.len) {
        p.el.remove(); particles.splice(i, 1);
        if (p.path) { const nx = p.path.shift(); if (nx) spawn(nx, { path: p.path, speed: p.speed, r: 9, hero: true }); }
        else (kids[p.rec.e.b] || []).forEach((e) => spawn(recOf(e)));
        continue;
      }
      const pt = p.rec.main.getPointAtLength(p.s);
      const k = p.s / p.rec.len, leaf = !kids[p.rec.e.b];
      p.el.setAttribute('cx', f1(pt.x)); p.el.setAttribute('cy', f1(pt.y));
      p.el.setAttribute('opacity', (Math.min(1, p.s / 14) * (leaf && !p.hero ? 1 - Math.max(0, k - 0.7) / 0.3 : 1) * (p.hero ? 1 : 0.85)).toFixed(2));
    }
    // a glint slides along the gold
    glintT = (glintT + dt * 0.28) % 1;
    recs.forEach((r) => { if (r.glint) r.glint.style.strokeDashoffset = (1.2 - glintT * 2.6).toFixed(3); });
    raf = requestAnimationFrame(step);
  }
  let loopOn = false;
  function startLoop() {
    if (loopOn || reduce) return;
    loopOn = true;
    whileVisible(tree, () => { if (!raf) { step.last = 0; raf = requestAnimationFrame(step); } }, () => { cancelAnimationFrame(raf); raf = 0; });
  }

  // ---- pointing at a skill ----
  function pathTo(k) { const out = []; let e = parentOf[k]; while (e) { out.unshift(recOf(e)); e = parentOf[e.a]; } return out; }
  function light(li, on) {
    tree.classList.toggle('dim', on);
    recs.forEach((r) => r.g.classList.remove('lit'));
    items.forEach((x) => x.classList.remove('lit'));
    if (!on) return;
    li.classList.add('lit');
    const chain = pathTo(li.dataset.k);
    chain.forEach((r) => r.g.classList.add('lit'));
    if (grown && !reduce && chain.length) {
      const rest = chain.slice(1);
      void rest;
    }
  }

  // 3D lift on damped springs: forward on Z, a little larger, turning toward the pointer
  const springs = new Map();
  let springRaf = 0;
  function springTick(now) {
    let moving = false;
    springs.forEach((s, li) => {
      const dt = Math.min(0.033, (now - (s.last || now)) / 1000) || 1 / 60; s.last = now;
      ['z', 'sc', 'rx', 'ry'].forEach((k) => {
        const K = k === 'sc' ? 760 : 620, C = k === 'sc' ? 36 : 34;
        const a = K * (s.t[k] - s.v[k]) - C * s.vel[k];
        s.vel[k] += a * dt; s.v[k] += s.vel[k] * dt;
        if (Math.abs(s.t[k] - s.v[k]) > 0.002 || Math.abs(s.vel[k]) > 0.002) moving = true;
      });
      const inn = li.firstElementChild;
      inn.style.transform = `translateZ(${s.v.z.toFixed(2)}px) rotateX(${s.v.rx.toFixed(2)}deg) rotateY(${s.v.ry.toFixed(2)}deg) scale(${s.v.sc.toFixed(4)})`;
      inn.style.setProperty('--hx', (36 + s.v.ry * 2.2).toFixed(1) + '%');
      inn.style.setProperty('--hy', (30 - s.v.rx * 2.2).toFixed(1) + '%');
    });
    springRaf = moving ? requestAnimationFrame(springTick) : 0;
  }
  function springOf(li) {
    if (!springs.has(li)) springs.set(li, { v: { z: 0, sc: 1, rx: 0, ry: 0 }, vel: { z: 0, sc: 0, rx: 0, ry: 0 }, t: { z: 0, sc: 1, rx: 0, ry: 0 } });
    return springs.get(li);
  }
  function aim(li, on, e) {
    if (reduce) return;
    const s = springOf(li);
    if (on) {
      s.t.z = 46; s.t.sc = 1.1;
      if (e && e.clientX != null) {
        const r = li.firstElementChild.getBoundingClientRect();
        s.t.ry = clamp(((e.clientX - r.left) / r.width - 0.5) * 2, -1, 1) * 16;
        s.t.rx = clamp(((e.clientY - r.top) / r.height - 0.5) * 2, -1, 1) * -16;
      }
    } else { s.t.z = 0; s.t.sc = 1; s.t.rx = 0; s.t.ry = 0; }
    if (!springRaf) springRaf = requestAnimationFrame(springTick);
  }
  items.forEach((li) => {
    li.addEventListener('pointerenter', (e) => { if (e.pointerType === 'touch') return; light(li, true); if (e.pointerType !== 'touch') aim(li, true, e); });
    li.addEventListener('pointermove', (e) => { if (e.pointerType !== 'touch') aim(li, true, e); });
    li.addEventListener('pointerleave', (e) => { if (e.pointerType === 'touch') return; light(li, false); aim(li, false); });
    li.addEventListener('focus', () => { light(li, true); aim(li, true); });
    li.addEventListener('blur', () => { light(li, false); aim(li, false); });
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

  if (reduce) { tree.classList.add('grown'); tree.dataset.wake = '1'; return; }
  const io = new IntersectionObserver((es) => { if (es[0].isIntersecting) { io.disconnect(); grow(); } }, { threshold: 0.3 });
  io.observe(tree);
})();
