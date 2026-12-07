// The shareable ride card: a 1080 × 1350 portrait PNG (fits Instagram and Strava) drawn on a
// canvas at the end of a ride. It leads with the ride's biggest win (its sprite on the
// chapter's battle background), then the ride's numbers and the Bestiary count.
//
// data = {
//   chapter, chapterTitle,               where the rider is ('' for Freeroam or Workout)
//   headline: { name, tag, peak } | null, the biggest win: name, 'CHAPTER BOSS' etc., peak W
//   workout: { name, inRange } | null,   Workout mode instead of a headline win
//   stats: [[label, value], …],          up to six, shown two per row
//   bestiary: { found, total, fresh },   fresh = new cards this ride
//   date                                 a Date
// }
// art = { hero, bg, sky }: hero and bg are images or canvases (or null), sky a colour.
export const CARD = Object.freeze({ width: 1080, height: 1350 });

const INK = '#0b1640',
  GOLD = '#ffe777',
  PALE = '#a7b2d1',
  WHITE = '#ffffff',
  PIXEL = "'VT323', 'Courier New', monospace",
  BLOCK = "'Silkscreen', 'VT323', monospace";

// Shrinks a line until it fits the width.
function fitText(c, text, max, size, family, weight = '') {
  let px = size;
  do c.font = weight + ' ' + px + 'px ' + family;
  while (c.measureText(text).width > max && (px -= 2) > 12);
  return px;
}

// The largest whole-number scale that fits a sprite in the box, so pixels stay square.
export function spriteScale(w, h, boxW, boxH) {
  if (!(w > 0 && h > 0)) return 0;
  return Math.max(1, Math.floor(Math.min(boxW / w, boxH / h)));
}

export function drawRideCard(canvas, data, art = {}) {
  const { width: W, height: H } = CARD;
  canvas.width = W;
  canvas.height = H;
  const c = canvas.getContext('2d');
  c.imageSmoothingEnabled = false;
  c.textBaseline = 'alphabetic';
  // Frame.
  c.fillStyle = INK;
  c.fillRect(0, 0, W, H);
  c.strokeStyle = PALE;
  c.lineWidth = 6;
  c.strokeRect(20, 20, W - 40, H - 40);
  c.strokeStyle = '#243c91';
  c.lineWidth = 2;
  c.strokeRect(32, 32, W - 64, H - 64);
  // Wordmark and where the rider is.
  c.fillStyle = GOLD;
  c.textAlign = 'center';
  fitText(c, 'CYCLE QUEST', W - 160, 78, BLOCK, '700');
  c.fillText('CYCLE QUEST', W / 2, 122);
  c.fillStyle = PALE;
  const where = data.chapter
    ? 'CHAPTER ' + data.chapter + (data.chapterTitle ? ' \xB7 ' + data.chapterTitle : '')
    : data.workout
      ? 'WORKOUT MODE'
      : 'FREEROAM';
  fitText(c, where, W - 160, 44, PIXEL);
  c.fillText(where, W / 2, 172);
  // The scene: the chapter's battle background with the defeated foe.
  const px = 70,
    py = 200,
    pw = W - 140,
    ph = 560;
  c.fillStyle = art.sky || '#243c91';
  c.fillRect(px, py, pw, ph);
  if (!art.bg?.width) {
    // No background drawn for this chapter yet: a plain ground band for the sprite to stand on.
    c.fillStyle = '#16286a';
    c.fillRect(px, py + ph * 0.8, pw, ph * 0.2);
  }
  if (art.bg?.width) {
    const k = ph / art.bg.height,
      bw = art.bg.width * k;
    for (let x = px - ((bw - pw) % bw) / 2; x < px + pw; x += bw) {
      c.save();
      c.beginPath();
      c.rect(px, py, pw, ph);
      c.clip();
      c.drawImage(art.bg, x, py, bw, ph);
      c.restore();
    }
  }
  if (art.hero?.width) {
    const k = spriteScale(art.hero.width, art.hero.height, pw * 0.62, ph * 0.72),
      sw = art.hero.width * k,
      sh = art.hero.height * k;
    c.drawImage(art.hero, px + (pw - sw) / 2, py + ph - sh - ph * 0.1, sw, sh);
  } else if (data.headline) {
    // Not drawn yet: a big question mark where the sprite will go.
    c.fillStyle = 'rgba(11,22,64,0.55)';
    c.textAlign = 'center';
    c.font = '700 300px ' + BLOCK;
    c.fillText('?', W / 2, py + ph * 0.72);
  }
  c.strokeStyle = PALE;
  c.lineWidth = 4;
  c.strokeRect(px, py, pw, ph);
  // Headline.
  c.textAlign = 'center';
  let head, sub;
  if (data.headline) {
    head = 'DEFEATED ' + data.headline.name.toUpperCase();
    sub = [data.headline.tag, data.headline.peak ? data.headline.peak + ' W PEAK' : '']
      .filter(Boolean)
      .join(' \xB7 ');
  } else if (data.workout) {
    head = data.workout.name.toUpperCase();
    sub = data.workout.inRange != null ? data.workout.inRange + '% IN RANGE' : 'WORKOUT COMPLETE';
  } else {
    head = 'THE ROAD GOES ON';
    sub = 'RIDE COMPLETE';
  }
  c.fillStyle = WHITE;
  fitText(c, head, W - 140, 82, PIXEL);
  c.fillText(head, W / 2, 846);
  c.fillStyle = GOLD;
  fitText(c, sub, W - 140, 50, PIXEL);
  c.fillText(sub, W / 2, 900);
  // Stats, two per row.
  const stats = (data.stats || []).slice(0, 6);
  stats.forEach(([label, value], i) => {
    const col = i % 2,
      row = Math.floor(i / 2),
      x = col ? W * 0.75 : W * 0.25,
      y = 972 + row * 88;
    c.fillStyle = PALE;
    fitText(c, String(label).toUpperCase(), W / 2 - 80, 32, PIXEL);
    c.fillText(String(label).toUpperCase(), x, y);
    c.fillStyle = WHITE;
    fitText(c, String(value), W / 2 - 80, 56, PIXEL);
    c.fillText(String(value), x, y + 46);
  });
  // Footer: the Bestiary and the date.
  c.fillStyle = '#243c91';
  c.fillRect(40, H - 110, W - 80, 2);
  c.textAlign = 'left';
  c.fillStyle = GOLD;
  const book = data.bestiary
    ? 'BESTIARY ' +
      data.bestiary.found +
      '/' +
      data.bestiary.total +
      (data.bestiary.fresh ? '  +' + data.bestiary.fresh + ' NEW' : '')
    : '';
  fitText(c, book, W / 2 - 90, 38, PIXEL);
  c.fillText(book, 70, H - 58);
  c.textAlign = 'right';
  c.fillStyle = PALE;
  const date = (data.date || new Date())
    .toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
    .toUpperCase();
  const foot = 'RIDE BREAKAWAY \xB7 ' + date;
  fitText(c, foot, W / 2 - 90, 34, PIXEL);
  c.fillText(foot, W - 70, H - 58);
  return canvas;
}
