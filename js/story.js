/* Service: a sideways story. HR Design pinned-horizontal-scroll: the section pins for exactly the track width minus the
   screen width and vertical scroll moves the track 1:1, with no scrub smoothing and no snapping (taken out on purpose,
   so it stays directly in step with the scroll). Each panel's words rise 40px and fade in, 60ms apart over .6s, as the
   panel's left edge passes 60% of the screen. Below 901px it is an ordinary vertical list.
   A pink silk ribbon runs through all five stories and moves like fabric in a light breeze. */
(() => {
  const story = document.querySelector('.story');
  if (!story) return;
  const pin = story.querySelector('.story-pin');
  const stage = story.querySelector('.story-stage');
  const track = story.querySelector('.story-track');
  const ribbon = track.querySelector('.ribbon');
  const back = ribbon.querySelector('.r-back'), main = ribbon.querySelector('.r-main'), shine = ribbon.querySelector('.r-shine');
  const panels = [...track.querySelectorAll('.panel')];
  const wide = matchMedia('(min-width: 901px)');
  let max = 0, navH = 68, RW = 0, RH = 0, vertical = false;

  function layout() {
    navH = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--nav-h')) || 68;
    vertical = !wide.matches;
    story.classList.toggle('pinned', !vertical);
    if (vertical) {
      story.style.height = '';
      track.style.transform = '';
      RW = 84; RH = track.offsetHeight;
      panels.forEach((p) => p.classList.add('seen'));
    } else {
      max = Math.max(0, track.scrollWidth - innerWidth);
      story.style.height = (pin.offsetHeight + max) + 'px';
      RW = track.scrollWidth; RH = stage.offsetHeight;
    }
    ribbon.setAttribute('width', RW); ribbon.setAttribute('height', RH);
    ribbon.setAttribute('viewBox', `0 0 ${RW} ${RH}`);
    main.setAttribute('fill', vertical ? 'url(#silkV)' : 'url(#silkA)');
    onScroll();
    weave(performance.now());
  }

  function onScroll() {
    if (vertical) return;
    const top = story.getBoundingClientRect().top;
    const x = Math.min(max, Math.max(0, navH - top));
    track.style.transform = `translate3d(${-x}px, 0, 0)`;
    const line = innerWidth * 0.6;
    panels.forEach((p) => { if (!p.classList.contains('seen') && (p.getBoundingClientRect().left < line || x >= max - 2)) p.classList.add('seen'); });
  }

  // the ribbon: a band whose centre line, width and twist each drift on their own slow waves
  function weave(now) {
    const t = reduce ? 0 : now / 1000;
    const span = vertical ? RH : RW;
    if (!span) return;
    const STEP = 14;
    const top = [], bot = [], bTop = [], bBot = [], sTop = [], sBot = [];
    for (let u = -STEP; u <= span + STEP; u += STEP) {
      const c = vertical
        ? RW / 2 + 12 * Math.sin(u * 0.006 + t * 0.6) + 5 * Math.sin(u * 0.017 - t * 0.9)
        : RH / 2 + 26 * Math.sin(u * 0.0042 + t * 0.6) + 11 * Math.sin(u * 0.011 - t * 0.9);
      const hw = vertical ? 11 + 4 * Math.sin(u * 0.009 + t * 0.45) : 21 + 8 * Math.sin(u * 0.007 + t * 0.45);
      const tw = Math.cos(u * (vertical ? 0.005 : 0.0031) - t * 0.35);
      const f = 0.28 + 0.72 * Math.abs(tw);
      const bc = c + (vertical ? 3 : 7) * Math.sin(u * 0.005 - t * 0.5);
      const bf = 0.4 + 0.6 * Math.abs(Math.cos(u * 0.0026 - t * 0.28 + 1.2));
      const shineW = tw > 0 ? hw * f * 0.2 * tw : 0;
      const sc = c - hw * f * 0.28;
      top.push([u, c - hw * f]); bot.push([u, c + hw * f]);
      bTop.push([u, bc - hw * 1.15 * bf]); bBot.push([u, bc + hw * 1.15 * bf]);
      sTop.push([u, sc - shineW]); sBot.push([u, sc + shineW]);
    }
    const P = (a, b) => {
      const pt = ([u, v]) => (vertical ? `${v.toFixed(1)} ${u}` : `${u} ${v.toFixed(1)}`);
      return 'M' + a.map(pt).join('L') + 'L' + b.slice().reverse().map(pt).join('L') + 'Z';
    };
    back.setAttribute('d', P(bTop, bBot));
    main.setAttribute('d', P(top, bot));
    shine.setAttribute('d', P(sTop, sBot));
  }

  let raf = 0;
  const loop = (now) => { weave(now); raf = requestAnimationFrame(loop); };
  addEventListener('scroll', onScroll, { passive: true });
  addEventListener('resize', layout);
  wide.addEventListener('change', layout);
  addEventListener('load', layout);
  if (document.fonts) document.fonts.ready.then(layout);
  layout();
  if (!reduce) whileVisible(story, () => { if (!raf) raf = requestAnimationFrame(loop); }, () => { cancelAnimationFrame(raf); raf = 0; });
})();
