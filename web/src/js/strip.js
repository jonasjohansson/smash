// The strip: every project as a small picture in a column down the right
// edge of a project's page, in the order the feed goes round them (#titles),
// the one being read halfway down, lit; the column slides as the page
// scrolls. It comes in with the scrolling, or with the pointer at the right
// edge, and goes out again a moment after. Pointed at, a picture grows a
// larger one beside it with the project's name and its film; picked, it goes
// to that project (`pick`, main.js). Over it, the way home; under it, the
// Index (index.njk).
// The feed has no end, so neither has the row: it runs round.

const LINGER = 1600; // ms the strip stays after the scrolling stops
const GRACE = 500; // ms the pointer may stray off it before it goes

export function createStrip(list, position, pick) {
  const n = list.length;
  const nav = document.createElement('nav');
  nav.className = 'strip';
  nav.setAttribute('aria-label', 'All projects');
  const zone = document.createElement('div'); // the foot of the screen: pointed at, the strip comes up
  zone.className = 'strip-zone';
  const track = document.createElement('div');
  track.className = 'strip-track';
  // Three rounds side by side, the middle one read, so it runs on either way.
  const items = [];
  for (let copy = 0; copy < 3; copy++) {
    list.forEach(([slug, title, , thumb]) => {
      const a = document.createElement('a');
      a.className = 'strip-item';
      a.href = `/${slug}/`;
      a.tabIndex = copy === 1 ? 0 : -1;
      a.setAttribute('aria-label', title);
      a.draggable = false;
      if (thumb) {
        const img = document.createElement('img');
        img.alt = '';
        img.decoding = 'async';
        img.dataset.src = thumb; // loaded the first time the strip comes up
        a.append(img);
      }
      track.append(a);
      items.push(a);
    });
  }
  const home = document.createElement('a');
  home.className = 'index-open strip-home';
  home.href = '/#studio'; // the studio, settled under the logo: no dive again
  home.textContent = 'Home';
  const index = document.createElement('button');
  index.className = 'index-open strip-index';
  index.type = 'button';
  index.dataset.indexOpen = '';
  index.textContent = 'Index';
  const peek = document.createElement('div');
  peek.className = 'strip-peek';
  peek.innerHTML = '<div class="strip-peek-media"><img alt=""><video muted loop playsinline preload="none"></video></div><span class="strip-peek-name"></span>';
  const col = document.createElement('div'); // the column's window, faded at its ends (main.css)
  col.className = 'strip-col';
  col.append(track);
  nav.append(col, peek, home, index);
  document.body.append(zone, nav);

  let shown = 0;
  let running = false;
  let hide = 0;
  let leave = 0;
  let loaded = false;

  const pitch = () => items[1].offsetTop - items[0].offsetTop;

  function draw() {
    let diff = position() - shown;
    diff -= n * Math.round(diff / n); // the short way round
    shown += Math.abs(diff) < 0.001 ? diff : diff * 0.16;
    const at = ((shown % n) + n) % n;
    const front = Math.round(at) % n;
    const p = pitch();
    track.style.transform = `translateY(${-(n + at) * p - items[0].offsetHeight / 2}px)`;
    items.forEach((a, j) => {
      const on = j % n === front;
      if (on !== a.hasAttribute('aria-current')) a.toggleAttribute('aria-current', on);
    });
    running = Math.abs(diff) >= 0.001 || nav.matches('.is-shown, .is-held');
    if (running) requestAnimationFrame(draw);
  }
  const kick = () => { if (!running) { running = true; requestAnimationFrame(draw); } };
  const show = () => {
    if (!loaded) {
      loaded = true;
      track.querySelectorAll('img[data-src]').forEach((img) => { img.src = img.dataset.src; });
    }
    nav.classList.add('is-shown');
    clearTimeout(hide);
    hide = setTimeout(() => nav.classList.remove('is-shown'), LINGER);
    kick();
  };

  // Held while the pointer is on it or at the foot of the screen.
  const hold = () => { clearTimeout(leave); nav.classList.add('is-held'); show(); };
  const release = (e) => {
    if (nav.contains(e.relatedTarget) || zone === e.relatedTarget) return;
    clearTimeout(leave);
    leave = setTimeout(() => { nav.classList.remove('is-held'); closePeek(); }, GRACE);
  };
  for (const el of [nav, zone]) {
    el.addEventListener('pointerover', hold);
    el.addEventListener('pointerout', release);
  }

  // Pointed at, a picture grows a larger one over it: its name, and its film
  // playing, where it has one.
  const peekImg = peek.querySelector('img');
  const peekFilm = peek.querySelector('video');
  const peekName = peek.querySelector('.strip-peek-name');
  function openPeek(a) {
    const [, title, , thumb, film] = list[items.indexOf(a) % n];
    peekImg.src = thumb || '';
    peekName.textContent = title;
    peekFilm.pause();
    peek.classList.remove('has-film');
    if (film && matchMedia('(hover: hover)').matches) {
      peekFilm.src = film;
      peekFilm.play().then(() => peek.classList.add('has-film')).catch(() => {});
    } else peekFilm.removeAttribute('src');
    const box = a.getBoundingClientRect();
    const h = peek.offsetHeight;
    peek.style.top = `${Math.max(8, Math.min(innerHeight - h - 8, box.top + box.height / 2 - h / 2))}px`;
    peek.classList.add('is-open');
  }
  function closePeek() {
    peek.classList.remove('is-open', 'has-film');
    peekFilm.pause();
  }
  track.addEventListener('pointerover', (e) => {
    const a = e.target.closest('.strip-item');
    if (a && e.pointerType !== 'touch') openPeek(a);
  });
  track.addEventListener('pointerleave', closePeek);

  track.addEventListener('click', (e) => {
    const a = e.target.closest('.strip-item');
    if (!a || !pick || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return; // a new tab: as a link
    e.preventDefault();
    closePeek();
    pick(list[items.indexOf(a) % n][0]);
  });

  return {
    // On every scroll: bring it up, slide it along, and put it away later.
    scrolled: show,
    // Set at once, as the page opens.
    jump() { shown = position(); draw(); },
  };
}
