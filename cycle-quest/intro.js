// Cycle Quest opening crawl. A new game's first ride opens with the prologue scrolling up the
// screen over the coast at night, like a Super Nintendo intro. It only moves while the rider
// pedals ("PEDAL TO READ ON" when they stop), the route waits until it ends, and SKIP (or
// Enter / Escape) ends it at once. The words live in story-text.js (STORY_INTRO).

export const INTRO_TIMING = Object.freeze({
  // Screen heights scrolled per second of pedaling: about a minute and a half for the prologue.
  speed: 0.03,
  // Seconds the chapter title holds in the middle of the screen before the fade.
  hold: 3.5,
  // The 16-step fade to black at the end, in milliseconds (matches the ride display's).
  fade: 900
});

// Markup for the crawl: title, the prologue paragraphs, then the chapter heading.
export function introMarkup(intro, escape) {
  return (
    '<div class="cq-intro-sky"></div><div class="cq-intro-land"></div>' +
    '<div class="cq-intro-window"><div class="cq-intro-crawl">' +
    '<h1 class="cq-intro-title">' +
    escape(intro.title) +
    '</h1>' +
    intro.lines.map(line => '<p>' + escape(line) + '</p>').join('') +
    '<h2 class="cq-intro-chapter">' +
    intro.chapter.map(line => '<span>' + escape(line) + '</span>').join('') +
    '</h2></div></div>' +
    '<p class="cq-intro-hint" aria-live="polite"></p>' +
    '<button type="button" class="cq-intro-skip" data-intro-skip>SKIP ▸</button>'
  );
}

// Mount the crawl on `host` (the game's body). Returns { setPedaling, skip, close }.
// onDone runs once, when the crawl ends or is skipped, before the fade starts.
export function mountIntro(host, intro, { escape, onDone = () => {} } = {}) {
  const doc = host.ownerDocument,
    win = doc.defaultView;
  const el = doc.createElement('section');
  el.className = 'cq-intro';
  el.setAttribute('aria-label', 'Prologue');
  el.innerHTML = introMarkup(intro, escape);
  host.append(el);
  const crawl = el.querySelector('.cq-intro-crawl'),
    chapter = el.querySelector('.cq-intro-chapter'),
    hint = el.querySelector('.cq-intro-hint');
  let pedaling = false,
    offset = 0, // pixels scrolled
    held = 0, // seconds the chapter title has held
    last = performance.now(),
    frame = 0,
    finished = false;

  function finish() {
    if (finished) return;
    finished = true;
    win.cancelAnimationFrame(frame);
    win.removeEventListener('keydown', onKey);
    onDone();
    el.classList.add('is-leaving');
    win.setTimeout(() => el.remove(), INTRO_TIMING.fade);
  }
  function onKey(event) {
    if (event.key === 'Enter' || event.key === 'Escape') finish();
  }
  el.addEventListener('click', event => {
    if (event.target.closest('[data-intro-skip]')) finish();
  });
  win.addEventListener('keydown', onKey);

  // The crawl starts below the window and stops when the chapter title reaches the middle.
  function tick(now) {
    const dt = Math.min(0.1, (now - last) / 1000);
    last = now;
    const view = el.clientHeight || win.innerHeight;
    const stop = chapter.offsetTop + chapter.offsetHeight / 2 + view / 2;
    if (offset >= stop) {
      held += dt;
      if (held >= INTRO_TIMING.hold) return finish();
    } else if (pedaling) offset = Math.min(stop, offset + INTRO_TIMING.speed * view * dt);
    // Whole screen pixels, so the pixel font never shimmers between rows.
    crawl.style.transform = 'translateY(' + Math.round(view - offset) + 'px)';
    const text = pedaling || offset >= stop ? '' : 'PEDAL TO READ ON';
    if (hint.textContent !== text) hint.textContent = text;
    frame = win.requestAnimationFrame(tick);
  }
  frame = win.requestAnimationFrame(tick);

  return {
    el,
    setPedaling(on) {
      pedaling = !!on;
    },
    skip: finish,
    close() {
      finished = true;
      win.cancelAnimationFrame(frame);
      win.removeEventListener('keydown', onKey);
      el.remove();
    }
  };
}
