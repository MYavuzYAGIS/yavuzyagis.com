/* Behaviour shared by the English and French pages. The text lives in the HTML. */
const MOTION = 'https://cdn.jsdelivr.net/npm/motion@12.23.24/+esm';
const BLOG = 'https://yavuzyagis.hypotheses.org/';
const POSTS = 5;

const $ = (q, el = document) => el.querySelector(q), $$ = (q, el = document) => [...el.querySelectorAll(q)];
const root = document.documentElement, reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
const within = (promise, ms) => Promise.race([promise, new Promise(r => setTimeout(r, ms))]);

// pages without the model (the CV) skip both libraries
const motionReady = $('#model') ? import(MOTION).catch(() => null) : null;
const sceneReady = $('#model') ? import('./scene.js').catch(() => null) : null;
let scene;
const fontReady = document.fonts.load('600 1em Antonio', 'ĞŞ').catch(() => {});

menu(); colours(); posts(); opening(); model();

/* the menu turns dark over the paper section; the name appears once the big one has gone */
function menu() {
  const top = $('.top'), hero = $('.hero h1'), paper = $('.paper');
  if (hero) new IntersectionObserver(([e]) => top.classList.toggle('at-start', e.isIntersecting)).observe(hero);
  if (paper) new IntersectionObserver(([e]) => top.classList.toggle('on-paper', e.isIntersecting), { rootMargin: '-40px 0px -100% 0px' }).observe(paper);
}

/* blue or burgundy; the choice is remembered, and set before first paint by the line in each <head> */
function colours() {
  const swap = $('.swap'), bar = $('meta[name="theme-color"]');
  const tint = () => { if (bar) bar.content = getComputedStyle(document.body).backgroundColor.replace('rgba(0, 0, 0, 0)', '') || getComputedStyle(root).backgroundColor; };
  tint();
  swap?.addEventListener('click', () => {
    const change = () => {
      const next = root.dataset.theme === 'burgundy' ? 'blue' : 'burgundy';
      root.dataset.theme = next;
      try { localStorage.setItem('yy-colours', next); } catch { /* private window: the choice lasts until the page closes */ }
      tint(); scene?.recolour();
    };
    if (document.startViewTransition && !reduced) document.startViewTransition(change); else change();
  });
}

/* latest posts, straight from the blog's own feed; without it the link above still works */
async function posts() {
  const list = $('#posts'); if (!list) return;
  try {
    const xml = new DOMParser().parseFromString(await (await fetch(BLOG + 'feed')).text(), 'application/xml');
    const read = (item, tag) => item.querySelector(tag)?.textContent.trim() || '';
    for (const item of $$('item', xml).slice(0, POSTS)) {
      const title = read(item, 'title'), link = read(item, 'link'), date = new Date(read(item, 'pubDate'));
      if (!title || !link.startsWith(BLOG)) continue;
      const a = Object.assign(document.createElement('a'), { href: link });
      const time = document.createElement('time'), name = document.createElement('span');
      if (!isNaN(date)) {
        time.dateTime = date.toISOString().slice(0, 10);
        time.textContent = date.toLocaleDateString(root.lang === 'fr' ? 'fr-FR' : 'en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
      }
      name.lang = 'fr'; name.textContent = title;
      a.append(time, name);
      list.appendChild(document.createElement('li')).append(a);
    }
    list.hidden = !list.children.length;
  } catch { /* the blog did not answer */ }
}

/* cut a heading into letters, keeping the spacing the typeface intended */
function letters(el) {
  const text = el.textContent.trim().replace(/\s+/g, ' ');
  const node = document.createTextNode(text); el.replaceChildren(node);
  const range = document.createRange(), left = [...text].map((_, i) => (range.setStart(node, i), range.setEnd(node, i + 1), range.getBoundingClientRect().left));
  const size = parseFloat(getComputedStyle(el).fontSize), out = []; let i = 0;
  el.setAttribute('aria-label', text); el.replaceChildren();
  for (const word of text.split(' ')) {
    const w = Object.assign(document.createElement('span'), { className: 'word' }); w.setAttribute('aria-hidden', 'true');
    for (const ch of word) { const s = Object.assign(document.createElement('span'), { className: 'letter', textContent: ch }); s.at = left[i++]; w.append(s); out.push(s); }
    i++; el.append(w, ' ');
  }
  for (const w of $$('.word', el)) {
    const ls = [...w.children], natural = ls.map(s => s.getBoundingClientRect().left);
    ls.forEach((s, k) => { if (k) s.style.marginLeft = ((s.at - ls[k - 1].at) - (natural[k] - natural[k - 1])) / size + 'em'; });
  }
  return out;
}

/* the name stands up, letter by letter */
async function opening() {
  const h1 = $('.hero h1'); if (!h1) return;
  await within(fontReady, 1500);
  const m = reduced ? null : await within(motionReady, 1200);
  if (m) {
    const ls = letters(h1);
    m.animate(ls, { scaleY: [0, 1] }, { type: 'spring', stiffness: 130, damping: 15, delay: m.stagger(.035) });
    m.animate('.role, .lede', { opacity: [0, 1], y: [24, 0] }, { duration: .7, delay: m.stagger(.12, { startDelay: .55 }), ease: 'easeOut' });
  }
  h1.classList.add('ready');
}

async function model() {
  const canvas = $('#model'); if (!canvas) return;
  const [m, lib] = await Promise.all([motionReady, sceneReady]);
  try { scene = lib.createScene(canvas, { reduced }); }
  catch { canvas.remove(); root.classList.add('flat'); }

  if (scene) {
    const names = Object.keys(lib.STATES), marks = $$('[data-state]').map(el => ({ el, s: names.indexOf(el.dataset.state), y: 0 }));
    const paper = $('.paper'), words = $('.hero-row');
    let half = 0;
    const measure = () => {
      half = innerHeight / 2;
      // the opening ring stands in the space between the menu and the words
      if (words) scene.stage(70 / canvas.clientHeight, (words.getBoundingClientRect().top + scrollY - 26) / canvas.clientHeight);
      for (const k of marks) { const r = k.el.getBoundingClientRect(); k.y = r.top + scrollY + r.height / 2; }
    };
    // where in the argument the reader is; each state rests while its text is centred
    const place = () => {
      const y = scrollY + half; let i = marks.findIndex(k => k.y > y);
      if (i === 0 || marks.length === 1) return marks[0].s;
      if (i < 0) return marks.at(-1).s;
      const a = marks[i - 1], b = marks[i], f = Math.min(1, Math.max(0, ((y - a.y) / (b.y - a.y) - .2) / .6));
      return a.s + (b.s - a.s) * (reduced ? Math.round(f) : f * f * (3 - 2 * f));
    };
    const covered = () => { if (!paper) return false; const r = paper.getBoundingClientRect(); return r.top <= 0 && r.bottom >= innerHeight; };
    const awake = () => (document.hidden || covered() ? scene.pause() : scene.play());

    measure();
    if (m && !reduced) {
      const goal = m.motionValue(place()), s = m.springValue(goal, { stiffness: 70, damping: 19, mass: .8 });
      scene.set(goal.get()); s.on('change', scene.set);
      m.scroll(() => { goal.set(place()); awake(); });
      new ResizeObserver(() => { measure(); goal.set(place()); }).observe(document.body);
      m.animate(0, 1, { duration: 3, ease: 'linear', onUpdate: scene.build });
      if (matchMedia('(hover: hover)').matches) {
        addEventListener('pointermove', scene.point, { passive: true });
        root.addEventListener('pointerleave', scene.leave);
      }
    } else {
      scene.build(1); scene.set(place());
      addEventListener('scroll', () => scene.set(place()), { passive: true });
      new ResizeObserver(() => { measure(); scene.set(place()); }).observe(document.body);
    }
    document.addEventListener('visibilitychange', awake); awake();
  }

  if (m && !reduced) { await within(fontReady, 1500); headings(m); }
}

/* text comes and goes with its state; headings stand up the way the name did */
function headings(m) {
  for (const el of $$('.step > div')) {
    m.scroll(m.animate(el, { opacity: [0, 1, 1, 0] }, { times: [.12, .34, .66, .88], ease: 'linear' }), { target: el.parentElement, offset: ['start end', 'end start'] });
  }
  for (const h of $$('h2')) {
    const ls = letters(h), up = () => m.animate(ls, { scaleY: [0, 1] }, { type: 'spring', stiffness: 170, damping: 17, delay: m.stagger(.025) });
    if (h.getBoundingClientRect().top < innerHeight) continue;
    m.animate(ls, { scaleY: 0 }, { duration: 0 });
    m.inView(h, () => { up(); }, { margin: '0px 0px -22% 0px' });
  }
}
