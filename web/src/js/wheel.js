// The wheel: while a project's page scrolls, every project at the side of the
// screen, on a drum that turns the other way, the one being read at its front.
// It comes with scrolling and goes a moment after; held under the pointer, it
// stays, and a name leads to that project's page. On a project's page only
// (main.js), in the order the feed goes round them (#titles, feed.js).

const ROW = 34; // px, one name's height on the drum's face
const STEP = 12; // degrees between names round the drum
const RADIUS = ROW / 2 / Math.tan((STEP / 2) * Math.PI / 180);
const LINGER = 1400; // ms the wheel stays after the scrolling stops

export function createWheel(list, position) {
  const nav = document.createElement('nav');
  nav.className = 'wheel';
  nav.setAttribute('aria-label', 'All projects');
  const drum = document.createElement('div');
  drum.className = 'wheel-drum';
  nav.append(drum);
  const names = list.map(([slug, title]) => {
    const a = document.createElement('a');
    a.href = `/${slug}/`;
    a.textContent = title;
    a.tabIndex = -1; // reached by pointer; the pages themselves are the way through for keys
    drum.append(a);
    return a;
  });
  document.body.append(nav);

  let shown = 0; // the angle the drum stands at, eased toward the reading
  let running = false;
  let hide = 0;

  function draw() {
    const target = position();
    shown += (target - shown) * 0.14;
    if (Math.abs(target - shown) < 0.001) shown = target;
    const n = names.length;
    const front = Math.round(shown) % n;
    names.forEach((a, i) => {
      // The other way from the page: the next project waits above, and comes
      // down to the front as the page goes up. Round, without end, as the
      // feed goes: the last ones stand under the first.
      let d = (((i - shown) % n) + n) % n;
      if (d > n / 2) d -= n;
      const angle = d * STEP;
      const away = Math.abs(angle);
      a.style.transform = `rotateX(${angle}deg) translateZ(${RADIUS}px)`;
      a.style.opacity = away > 84 ? 0 : Math.cos(away * Math.PI / 180) ** 1.5;
      a.style.visibility = away > 84 ? 'hidden' : '';
      if ((i === front) !== a.hasAttribute('aria-current')) a.toggleAttribute('aria-current', i === front);
    });
    running = shown !== target || nav.classList.contains('is-shown');
    if (running) requestAnimationFrame(draw);
  }

  return {
    // On every scroll: show the wheel, turn it, and put it away again later.
    scrolled() {
      nav.classList.add('is-shown');
      clearTimeout(hide);
      hide = setTimeout(() => nav.classList.remove('is-shown'), LINGER);
      if (!running) { running = true; requestAnimationFrame(draw); }
    },
    // Set at once, as the page opens (no turning in from the first name).
    jump() { shown = position(); draw(); },
  };
}
