// The wheel: every project's name on a spoke of a dial whose hub is at the
// left edge of the screen, halfway down, a knob with an arrow back at
// it (its look: main.css). While
// the page scrolls the names come out and the wheel turns the other way from
// the page, the one being read level, pointing in; a moment after the
// scrolling stops they go again. Under the pointer they stay, and the wheel
// turns by hand too, faster than the page: the mouse wheel or a drag over it
// spins it, a flick runs on and slows, and it comes to rest on a name with a
// small click (a tap of the phone's vibration, where it has one). A name picked goes to its
// project (`pick`, main.js), the wheel turning it level on the way. On a
// project's page only, in the order the feed goes round them (#titles).

const STEP = 18; // degrees between spokes (main.css keeps the names clear at that)
const REACH = 90; // degrees from level past which a name is hidden: the whole half circle shows
const LINGER = 1400; // ms the names stay after the scrolling stops
const GRACE = 700; // ms the pointer may stray off the names before they go
const FLICK = 60; // px of mouse wheel per name
const PULL = 50; // px of drag per name
const ARROW = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20 12H5M11 5l-7 7 7 7" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>';

export function createWheel(list, position, pick) {
  const nav = document.createElement('nav');
  nav.className = 'wheel';
  nav.setAttribute('aria-label', 'All projects');
  const ring = document.createElement('div');
  ring.className = 'wheel-ring';
  const names = list.map(([slug, title]) => {
    const a = document.createElement('a');
    a.href = `/${slug}/`;
    a.textContent = title;
    a.draggable = false; // a drag turns the wheel
    a.tabIndex = -1; // reached by pointer; the pages themselves are the way through for keys
    ring.append(a);
    return a;
  });
  // Back the way the reader came when that was this site, else to the studio.
  const back = document.createElement('a');
  back.className = 'wheel-back';
  back.href = '/#studio';
  back.setAttribute('aria-label', 'Back');
  back.draggable = false;
  back.innerHTML = ARROW;
  back.addEventListener('click', (e) => {
    const from = document.referrer ? new URL(document.referrer) : null;
    if (from?.origin === location.origin && history.length > 1) {
      e.preventDefault();
      history.back();
    }
  });
  const pad = document.createElement('div'); // the fan's whole area, once held (main.css)
  pad.className = 'wheel-pad';
  const dial = document.createElement('div');
  dial.className = 'wheel-dial';
  dial.innerHTML = '<div class="wheel-face"></div>';
  nav.append(pad, dial, ring, back);
  document.body.append(nav);

  const n = names.length;
  let shown = 0; // where the wheel stands, eased toward its target
  let spin = 0; // turned by hand, on top of where the reading is
  let held = null; // a name picked: the wheel stays on it until its project is there
  let running = false;
  let hide = 0;
  let leave = 0;
  let settle = 0;
  let engaged = false; // the pointer came to the wheel, not the wheel to a still pointer
  let drag = null; // { y, moved } while a button is down on it
  let dragged = false; // that drag moved: the click after it goes nowhere
  let fling = 0; // names a frame, left from a flick, slowing
  let last = -1; // the name level last frame

  const target = () => held ?? position() + spin;

  function draw() {
    if (fling) {
      spin += fling;
      fling *= 0.93;
      if (Math.abs(fling) < 0.004) { fling = 0; rest(); }
    }
    // The short way round: from the last project on to the first is one step.
    let diff = target() - shown;
    diff -= n * Math.round(diff / n);
    shown += Math.abs(diff) < 0.001 ? diff : diff * 0.14;
    const front = ((Math.round(shown) % n) + n) % n;
    nav.style.setProperty('--turn', `${(shown * STEP) % 360}deg`);
    if (front !== last && last >= 0 && nav.classList.contains('is-held')) navigator.vibrate?.(4);
    last = front;
    names.forEach((a, i) => {
      // The other way from the page: the next project waits above, and comes
      // down to level as the page goes up; round without end, as the feed goes.
      let d = (((i - shown) % n) + n) % n;
      if (d > n / 2) d -= n;
      const angle = -d * STEP;
      const away = Math.abs(angle);
      a.style.transform = `rotate(${angle}deg) translateX(var(--reach))`;
      // The one level whole, the others fainter toward the ends of the arc.
      a.style.opacity = away > REACH ? 0 : i === front ? 1 : 0.25 + 0.5 * Math.cos(away * Math.PI / 180);
      a.style.visibility = away > REACH ? 'hidden' : '';
      if ((i === front) !== a.hasAttribute('aria-current')) a.toggleAttribute('aria-current', i === front);
    });
    running = Math.abs(diff) >= 0.001 || fling !== 0 || nav.matches('.is-shown, .is-held');
    if (running) requestAnimationFrame(draw);
  }
  const kick = () => { if (!running) { running = true; requestAnimationFrame(draw); } };
  const show = () => {
    nav.classList.add('is-shown');
    clearTimeout(hide);
    hide = setTimeout(() => nav.classList.remove('is-shown'), LINGER);
    kick();
  };
  // Turned by hand, it comes to rest with a name level.
  const rest = () => {
    clearTimeout(settle);
    settle = setTimeout(() => { spin = Math.round(position() + spin) - position(); kick(); }, 140);
  };

  // Held while the pointer is on it, and a little after it strays off; once
  // it has gone, the wheel turns back to the reading.
  nav.addEventListener('pointerover', () => { clearTimeout(leave); nav.classList.add('is-held'); kick(); });
  nav.addEventListener('pointerout', (e) => {
    if (drag || nav.contains(e.relatedTarget)) return;
    clearTimeout(leave);
    leave = setTimeout(() => {
      nav.classList.remove('is-held');
      engaged = false;
      spin = 0;
      kick();
    }, GRACE);
  });
  nav.addEventListener('pointermove', (e) => {
    engaged = true;
    if (!drag) return;
    const dy = e.clientY - drag.y;
    drag.y = e.clientY;
    drag.moved += Math.abs(dy);
    drag.v = drag.v * 0.5 + (dy / PULL) * 0.5; // its speed, for a flick
    drag.t = performance.now();
    // Held from the first few pixels on, wherever the pointer goes; not
    // before, so that a plain click stays on its name.
    if (drag.moved > 4 && !nav.hasPointerCapture(e.pointerId)) nav.setPointerCapture(e.pointerId);
    spin += dy / PULL;
    show();
  });
  nav.addEventListener('pointerdown', (e) => {
    if (e.button !== 0 || e.pointerType === 'touch') return; // a finger scrolls the page
    drag = { y: e.clientY, moved: 0, v: 0, t: 0 };
    fling = 0;
  });
  const release = () => {
    if (!drag) return;
    dragged = drag.moved > 6;
    // Let go while still moving, it runs on and slows (draw); else it rests.
    fling = performance.now() - drag.t < 80 ? Math.max(-0.6, Math.min(0.6, drag.v)) : 0;
    drag = null;
    if (fling) kick();
    else rest();
  };
  addEventListener('pointerup', release); // wherever it ends
  addEventListener('pointercancel', release);
  nav.addEventListener('click', (e) => {
    if (!dragged) return;
    dragged = false;
    e.preventDefault();
    e.stopPropagation();
  }, true);
  // The mouse wheel turns it, once the pointer has come to it; until then the
  // page scrolls under it as ever.
  nav.addEventListener('wheel', (e) => {
    if (!engaged) return;
    e.preventDefault();
    fling = 0;
    spin += (e.deltaMode === 1 ? e.deltaY * 16 : e.deltaY) / FLICK;
    show();
    rest();
  }, { passive: false });

  // A name picked: turned level the short way, then its project.
  ring.addEventListener('click', (e) => {
    const a = e.target.closest('a');
    if (!a || !pick || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return; // a new tab: as a link
    e.preventDefault();
    const i = names.indexOf(a);
    let d = i - target();
    d -= n * Math.round(d / n);
    held = target() + d;
    spin = 0;
    show();
    Promise.resolve(pick(list[i][0])).finally(() => { held = null; show(); });
  });

  return {
    // On every scroll: bring the names out, turn them, and put them away later.
    scrolled: show,
    // Set at once, as the page opens (no turning in from the first name).
    jump() { shown = position(); draw(); },
  };
}
