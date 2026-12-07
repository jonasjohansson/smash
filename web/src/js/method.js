// How we work (landing.njk): a light runs round the infinity sign and stops
// at each step in turn, 01 to 04; the step it stops at lights up, its dot and
// number on the sign and its words below, the others held back (Jonas,
// 2026-12-07: "they light up one at a time and the corresponding text block
// goes active"). Pointing at a step takes the light straight there and holds
// it while pointed at. Still, with every step lit, for those who ask for less
// motion; running only while in sight.
export function startMethod(fig = document.querySelector('.method-loop')) {
  if (!fig || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const path = fig.querySelector('.method-loop-path');
  const run = fig.querySelector('.method-loop-run');
  const dots = [...fig.querySelectorAll('.method-loop-steps circle')];
  const nums = [...fig.querySelectorAll('.method-loop-steps text')];
  const list = document.querySelector('.method-steps');
  const steps = [...(list?.querySelectorAll('.method-step') ?? [])];
  if (!path || !run || dots.length === 0) return;

  const N = 1000; // the path's own length (pathLength)
  const TAIL = 140; // the light's length
  const SPEED = 150; // along the path a second
  const HOLD = 1800; // ms at each step
  const total = path.getTotalLength();
  // Where along the path each dot sits.
  const at = dots.map((d) => {
    const x = Number(d.getAttribute('cx'));
    const y = Number(d.getAttribute('cy'));
    let best = 0;
    let near = Infinity;
    for (let i = 0; i <= 2000; i++) {
      const p = path.getPointAtLength((total * i) / 2000);
      const d2 = (p.x - x) ** 2 + (p.y - y) ** 2;
      if (d2 < near) { near = d2; best = (N * i) / 2000; }
    }
    return best;
  });
  // A ring for each dot, to ripple out as the light arrives.
  const rings = dots.map((d) => {
    const ring = d.cloneNode();
    ring.setAttribute('class', 'method-loop-ring');
    d.before(ring);
    return ring;
  });

  fig.classList.add('is-live');
  let head = (at[0] - TAIL * 1.5 + N) % N;
  let target = 0;
  let holdUntil = 0;
  let pointed = -1;
  let lit = -1;

  const light = (k) => {
    if (k === lit) return;
    lit = k;
    fig.classList.add('has-active');
    list?.classList.add('has-active');
    dots.forEach((d, i) => d.classList.toggle('is-on', i === k));
    nums.forEach((t, i) => t.classList.toggle('is-on', i === k));
    steps.forEach((s, i) => s.classList.toggle('is-on', i === k));
    const ring = rings[k];
    ring.classList.remove('is-on');
    void ring.getBoundingClientRect(); // so the ripple starts over
    ring.classList.add('is-on');
  };
  const draw = () => { run.style.strokeDashoffset = String(TAIL - head); };

  let last = 0;
  let raf = 0;
  const frame = (now) => {
    const dt = last ? Math.min(0.1, (now - last) / 1000) : 0;
    last = now;
    if (pointed >= 0) {
      // the short way there, either way round, quickly
      const d = ((at[pointed] - head + N * 1.5) % N) - N / 2;
      const step = SPEED * 5 * dt;
      if (Math.abs(d) > step) head = (head + Math.sign(d) * step + N) % N;
      else { head = at[pointed]; light(pointed); }
    } else if (now >= holdUntil) {
      const gap = (at[target] - head + N) % N;
      const step = SPEED * dt;
      if (gap > 0.5 && step < gap) head = (head + step) % N;
      else {
        head = at[target];
        light(target);
        holdUntil = now + HOLD;
        target = (target + 1) % dots.length;
      }
    }
    draw();
    raf = requestAnimationFrame(frame);
  };
  const go = () => { if (!raf) { last = 0; raf = requestAnimationFrame(frame); } };
  const stop = () => { cancelAnimationFrame(raf); raf = 0; };
  new IntersectionObserver(([e]) => (e.isIntersecting ? go() : stop())).observe(fig);

  // Pointed at, a step (its words or its dot) takes the light there; let go,
  // the round carries on from it.
  const point = (k) => { pointed = k; };
  const leave = (k) => {
    if (pointed !== k) return;
    pointed = -1;
    target = (k + 1) % dots.length;
    holdUntil = performance.now() + HOLD;
  };
  steps.forEach((s, k) => {
    s.addEventListener('pointerenter', () => point(k));
    s.addEventListener('pointerleave', () => leave(k));
  });
  [...dots, ...nums].forEach((el, i) => {
    const k = i % dots.length;
    el.addEventListener('pointerenter', () => point(k));
    el.addEventListener('pointerleave', () => leave(k));
  });
}
