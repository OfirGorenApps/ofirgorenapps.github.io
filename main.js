'use strict';
{
const $ = (s, el = document) => el.querySelector(s), $$ = (s, el = document) => [...el.querySelectorAll(s)];
const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const make = (cls, parent, tag = 'i') => { const e = document.createElement(tag); e.className = cls; parent?.append(e); return e; };

/* ---------------------------------------------------------------- words */
const WORLDS = [['Sky Islands', 'איי השמיים'], ['Coastal Cliffs', 'צוקי החוף'], ['Blossom Gardens', 'גני הפריחה'], ['Jungle Ruins', 'חורבות הג׳ונגל'], ['Desert Oasis', 'נווה המדבר'], ['Starlight Observatory', 'מצפה הכוכבים'], ['Moonlit Palace', 'ארמון הירח'], ['Frozen Peaks', 'הפסגות הקפואות'], ['Volcano Keep', 'מצודת הגעש'], ['Crystal Caverns', 'מערות הבדולח']];
const HE = {
  title: 'Slide Lines: משחק חידה של אבני חן', skip: 'דילוג להסבר', navHow: 'איך משחקים', navWorlds: 'העולמות', navEndless: 'אינסופי',
  h1: 'מזיזים. מתאימים. זוהרים!', lead: 'מחליקים שורה או עמודה שלמה. מסדרים 4 אבנים או יותר בקו, והן מתפוצצות באור.',
  get: 'להורדה ב-App Store', free: 'חינם לאייפון ולאייפד. המשחק כולל פרסומות.', try: 'קדימה, החליקו על הלוח!', score: 'ניקוד',
  boardLabel: 'לוח Slide Lines שאפשר לשחק בו. מקשי החצים בוחרים אבן, Shift עם חץ מזיז את השורה או העמודה שלה.',
  howTitle: 'מהלך אחד. אינסוף דרכים להשתמש בו.',
  s1h: 'מזיזים קו', s1p: 'כל האבנים בשורה או בעמודה זזות צעד אחד. האבן שיוצאת מצד אחד חוזרת מהצד השני.',
  s2h: 'מתאימים 4 או יותר', s2p: 'ארבע אבנים מאותו צבע בקו נעלמות, לרוחב או לאורך. אבנים חדשות צומחות במקומן ויכולות להצית שרשרת.',
  s3h: '6 בקו יוצרות פריזמה', s3p: 'בדיוק שש אבנים תואמות משאירות אחריהן פריזמה. היא מצטרפת לקו מכל צבע.',
  s4h: 'מפעילים אותה', s4p: 'קו שעובר בפריזמה מתנקה מקצה לקצה. עם 4 אבנים תואמות לצידה היא מנקה גם את השורה וגם את העמודה.',
  worldsTitle: '200 שלבים ב-10 עולמות', worldsP: 'מאירים תאים זוהרים, אוספים אבנים ויוצרים פריזמות. מי שמסיים בפחות החלקות זוכה בכל 3 הכוכבים.',
  endTitle: 'כמה רחוק תגיעו?', endP: 'במצב האינסופי, כל החלקה שלא מנקה כלום מעלה את הלחץ, והיום מתקרב לסופו. התאמות טובות מחזירות זמן. כשהלחץ מתמלא, המשחק נגמר.',
  dayLabel: 'גררו את השמש', surgeP: 'מי שמחזיק מעמד מספיק זמן פוגש גל לחץ: במשך 15 החלקות הטעויות עולות יותר, וההתאמות הגדולות משתלמות יותר.',
  lastTitle: 'ההחלקה הבאה מחכה לכם', where: 'זמין ב-13 שפות. הזמינות משתנה בין מדינות.', privacy: 'מדיניות פרטיות', support: 'תמיכה',
};
const MOODS = { en: ['Bright morning. Plenty of room.', 'Afternoon. Keep matching.', 'Sunset! You need a big clear.', 'One more miss and it’s night.', 'Night. Run over!'], he: ['בוקר בהיר. יש המון זמן.', 'אחר הצהריים. ממשיכים להתאים.', 'שקיעה! צריך התאמה גדולה.', 'עוד טעות אחת ויורד הלילה.', 'לילה. המשחק נגמר!'] };
const EN = { title: document.title };
$$('[data-t]').forEach((e) => { EN[e.dataset.t] = e.textContent; });
EN.boardLabel = $('#board').getAttribute('aria-label');
let lang = 'en';
const strips = $('#strips'), day = $('#day');
function setLang(next) {
  lang = next;
  const T = lang === 'he' ? HE : EN, root = document.documentElement;
  root.lang = lang; root.dir = lang === 'he' ? 'rtl' : 'ltr'; document.title = T.title;
  $$('[data-t]').forEach((e) => { e.textContent = T[e.dataset.t]; });
  $('#board').setAttribute('aria-label', T.boardLabel);
  const a = $('#lang'); a.textContent = lang === 'he' ? 'English' : 'עברית'; a.lang = a.hreflang = lang === 'he' ? 'en' : 'he'; a.href = lang === 'he' ? '#en' : '#he';
  $$('button', strips).forEach((b, k) => {
    const name = WORLDS[k][lang === 'he' ? 1 : 0], from = k * 20 + 1, small = document.createElement('small');
    small.textContent = lang === 'he' ? `שלבים ${from} עד ${from + 19}` : `Levels ${from} to ${from + 19}`;
    $('span', b).textContent = name; $('b', b).replaceChildren(name, small); b.setAttribute('aria-label', name);
  });
  setDay();
}

/* ---------------------------------------------------------------- the rules */
const P = 4, HUE = ['#ff3b4e', '#ffc61a', '#2b9cff', '#a24bff', '#ffffff'];
const laneCells = (axis, k, n, m) => axis === 'row' ? Array.from({ length: n }, (_, i) => k * n + i) : Array.from({ length: m }, (_, i) => i * n + k);
function shifted(cells, axis, k, dir, n, m) {
  const lane = laneCells(axis, k, n, m), out = cells.slice(), L = lane.length;
  lane.forEach((c, i) => { out[lane[(i + dir + L) % L]] = cells[c]; });
  return out;
}
/** every line of 4 or more of one colour; a Prism counts as any colour */
function findRuns(cells, n, m) {
  const runs = [];
  for (const axis of ['row', 'col']) for (let k = 0; k < (axis === 'row' ? m : n); k++) {
    const lane = laneCells(axis, k, n, m);
    for (let c = 0; c < 4; c++) for (let i = 0; i < lane.length;) {
      let j = i, own = 0;
      while (j < lane.length && (cells[lane[j]] === c || cells[lane[j]] === P)) own += cells[lane[j++]] === c ? 1 : 0;
      if (j - i >= 4 && own > 0) runs.push({ axis, k, c, own, at: lane.slice(i, j) });
      i = Math.max(j, i + 1);
    }
  }
  return runs;
}
/** what one step clears: the lines, whatever their Prisms sweep, and the Prism a line of six leaves */
function clearing(cells, runs, n, m, first) {
  const gone = new Set(), beams = [], fired = new Set(), queue = [];
  let born = null, charged = false;
  const full = first && runs.some((r) => r.at.length >= 7 && !r.at.some((i) => cells[i] === P));
  if (full) cells.forEach((_, i) => gone.add(i));
  for (const r of runs) {
    r.at.forEach((i) => gone.add(i));
    const orbs = r.at.filter((i) => cells[i] === P);
    if (!orbs.length && r.at.length === 6 && first && !born) born = { at: r.at[2], c: r.c };
    orbs.forEach((i) => { queue.push([i, r.axis, r.own >= 4]); });
  }
  while (queue.length) {
    const [i, axis, both] = queue.shift();
    if (fired.has(i)) continue;
    fired.add(i); charged ||= both;
    for (const a of both ? ['row', 'col'] : [axis]) {
      const k = a === 'row' ? Math.floor(i / n) : i % n;
      beams.push([a, k]);
      for (const c of laneCells(a, k, n, m)) { gone.add(c); if (cells[c] === P && !fired.has(c)) queue.push([c, a === 'row' ? 'col' : 'row', false]); }
    }
  }
  return { gone, beams, born, charged, full };
}

/* ---------------------------------------------------------------- a board on the page */
class Board {
  constructor(host, n, m, cells) {
    Object.assign(this, { host, n, m, cells: cells.slice(), busy: false, sparks: [], raf: 0 });
    this.field = make('field', host, 'div');
    this.lane = make('lane', this.field);
    this.g = cells.map((k, i) => { const e = make('', this.field, 'div'); make('', e); this.put(e, i, k); return e; });
    this.ghost = make('g', this.field, 'div'); make('', this.ghost); this.ghost.hidden = true;
    this.fx = make('fx', host, 'canvas');
    this.badge = make('say', host, 'img'); this.badge.alt = '';
  }
  xy(i) { return [i % this.n, Math.floor(i / this.n)]; }
  put(e, i, k) { const [x, y] = this.xy(i); e.className = `g k${k}`; e.style.transform = `translate(${x * 100}%,${y * 100}%)`; }
  draw() { this.cells.forEach((k, i) => this.put(this.g[i], i, k)); this.ghost.hidden = true; }
  reset(cells) { this.cells = cells.slice(); this.draw(); }
  /** the lane pulled by `d` cells (-1 to 1), with the piece that wraps around shown on both sides */
  pull(axis, k, d) {
    const lane = laneCells(axis, k, this.n, this.m), L = lane.length;
    lane.forEach((c, i) => { const [x, y] = this.xy(c); this.g[c].style.transform = axis === 'row' ? `translate(${(x + d) * 100}%,${y * 100}%)` : `translate(${x * 100}%,${(y + d) * 100}%)`; });
    this.ghost.hidden = d === 0;
    if (d !== 0) {
      const from = d > 0 ? L - 1 : 0, at = d > 0 ? d - 1 : L + d;
      this.ghost.className = `g k${this.cells[lane[from]]}`;
      this.ghost.style.transform = axis === 'row' ? `translate(${at * 100}%,${k * 100}%)` : `translate(${k * 100}%,${at * 100}%)`;
    }
    const s = this.lane.style, w = 100 / this.n, h = 100 / this.m;
    if (axis === 'row') { s.left = '0'; s.width = '100%'; s.top = `${k * h}%`; s.height = `${h}%`; } else { s.top = '0'; s.height = '100%'; s.left = `${k * w}%`; s.width = `${w}%`; }
    this.lane.classList.toggle('on', d !== 0);
  }
  ease(axis, k, from, to, ms) {
    return new Promise((done) => {
      const t0 = performance.now(), step = (t) => {
        const p = Math.min(1, Math.max(0, (t - t0) / ms)), e = 1 - (1 - p) ** 3;
        this.pull(axis, k, from + (to - from) * e);
        if (p < 1) requestAnimationFrame(step); else done();
      };
      requestAnimationFrame(step);
    });
  }
  /** one swipe and everything it sets off; `refill(cells, gone)` fills the gaps */
  async slide(axis, k, dir, { from = 0, refill, onScore } = {}) {
    this.busy = true;
    await this.ease(axis, k, from, dir, 60 + 200 * (1 - Math.abs(from)));
    this.cells = shifted(this.cells, axis, k, dir, this.n, this.m);
    this.draw(); this.lane.classList.remove('on');
    let chain = 0;
    for (; chain < 12; chain++) {
      const runs = findRuns(this.cells, this.n, this.m);
      if (!runs.length) break;
      const c = clearing(this.cells, runs, this.n, this.m, chain === 0);
      await this.burst(runs, c, chain);
      onScore?.(c.gone.size * 10 * (chain + 1));
      const next = this.cells.slice();
      c.gone.forEach((i) => { next[i] = -1; });
      if (c.born) next[c.born.at] = P;
      this.cells = refill(next, chain);
      this.draw();
      await Promise.all([...c.gone].map((i) => this.g[i].firstChild.animate(
        [{ transform: 'scale(0)' }, { transform: `scale(${i === c.born?.at ? 1.5 : 1.12})`, offset: .7 }, { transform: 'scale(1)' }],
        { duration: i === c.born?.at ? 520 : 300, delay: i === c.born?.at ? 0 : 60 + 22 * (i % this.n), easing: 'ease-out', fill: 'backwards' }).finished));
    }
    this.busy = false;
    return chain;
  }
  async burst(runs, c, chain) {
    const lit = new Set(runs.flatMap((r) => r.at));
    await Promise.all([...lit].map((i) => this.g[i].firstChild.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.16)' }, { transform: 'scale(1.08)' }], { duration: chain ? 140 : 230 }).finished));
    this.shout(runs, c, chain);
    for (const [a, k] of c.beams) this.beam(a, k);
    c.gone.forEach((i) => this.spark(i, HUE[this.cells[i]] ?? '#fff', c.full ? 4 : 7));
    await Promise.all([...c.gone].map((i) => {
      const a = this.g[i].firstChild.animate([{ transform: 'scale(1.08)', opacity: 1 }, { transform: 'scale(1.3)', opacity: .9, offset: .35 }, { transform: 'scale(0)', opacity: 0 }], { duration: 260, fill: 'forwards' });
      return a.finished.then(() => { this.g[i].style.visibility = 'hidden'; a.cancel(); });
    }));
    c.gone.forEach((i) => { this.g[i].style.visibility = ''; });
  }
  shout(runs, c, chain) {
    const longest = Math.max(...runs.map((r) => r.at.length));
    const name = c.full ? 'full-line' : c.charged ? 'charged-prism' : c.born || c.beams.length ? 'prism' : chain ? `chain-x${Math.min(5, chain + 1)}` : runs.length > 2 ? '3x-clear' : runs.length > 1 ? 'double-clear' : longest > 4 ? 'match-5' : 'match-4';
    this.badge.src = `img/say-${name}.webp`;
    this.badge.animate([{ opacity: 0, transform: 'scale(.3) rotate(-6deg)' }, { opacity: 1, transform: 'scale(1.12)', offset: .16 }, { opacity: 1, transform: 'scale(1)', offset: .26 }, { opacity: 1, transform: 'translateY(-6%)', offset: .78 }, { opacity: 0, transform: 'translateY(-40%)' }], { duration: 1250, easing: 'ease-out' });
  }
  beam(axis, k) {
    const b = make('beam', this.field), w = 100 / this.n, h = 100 / this.m;
    Object.assign(b.style, axis === 'row' ? { left: 0, width: '100%', top: `${(k + .14) * h}%`, height: `${h * .72}%` } : { left: `${(k + .5) * w - 50 * this.m / this.n}%`, width: `${100 * this.m / this.n}%`, top: `calc(50% - ${h * .36}%)`, height: `${h * .72}%`, rotate: '90deg' });
    b.animate([{ transform: 'scale(0,.4)', opacity: 1 }, { transform: 'scale(1,1)', opacity: 1, offset: .4 }, { transform: 'scale(1,0)', opacity: 0 }], { duration: 560, easing: 'ease-out' }).finished.then(() => b.remove());
  }
  spark(i, hue, count) {
    if (still) return;
    const [x, y] = this.xy(i);
    for (let s = 0; s < count; s++) { const a = Math.random() * 6.28, v = 1.5 + Math.random() * 4; this.sparks.push({ x: x + .5, y: y + .5, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 1.5, r: .05 + Math.random() * .1, life: 1, fade: 1.3 + Math.random(), hue: s % 3 ? hue : '#fff' }); }
    if (!this.raf) { this.t = performance.now(); this.raf = requestAnimationFrame((t) => this.tick(t)); }
  }
  tick(t) {
    const dt = Math.min(.04, Math.max(0, (t - this.t) / 1000)); this.t = t;
    const f = this.fx, box = this.host.clientWidth, dpr = Math.min(2, devicePixelRatio || 1), W = Math.round(f.clientWidth * dpr), H = Math.round(f.clientHeight * dpr);
    if (f.width !== W || f.height !== H) { f.width = W; f.height = H; }
    const x = f.getContext('2d'), u = box / this.n * dpr, ox = (W - box * dpr) / 2, oy = (H - this.host.clientHeight * dpr) / 2;
    x.clearRect(0, 0, W, H);
    this.sparks = this.sparks.filter((s) => s.life > 0);
    for (const s of this.sparks) {
      s.x += s.vx * dt; s.y += s.vy * dt; s.vy += 7 * dt; s.life -= s.fade * dt;
      const r = s.r * u * (1 + s.life), cx = ox + s.x * u, cy = oy + s.y * u;
      x.globalAlpha = Math.max(0, Math.min(1, s.life * 1.6)); x.fillStyle = s.hue; x.beginPath();
      x.moveTo(cx, cy - r); x.quadraticCurveTo(cx, cy, cx + r, cy); x.quadraticCurveTo(cx, cy, cx, cy + r); x.quadraticCurveTo(cx, cy, cx - r, cy); x.quadraticCurveTo(cx, cy, cx, cy - r); x.fill();
    }
    this.raf = this.sparks.length ? requestAnimationFrame((n) => this.tick(n)) : 0;
  }
}
const cellsOf = (rows) => [...rows.join('')].map((c) => 'rybpX'.indexOf(c));

/* ---------------------------------------------------------------- the board you can play */
const host = $('#board'), N = 7, any = () => Math.floor(Math.random() * 4);
const START = cellsOf(['ybprbyp', 'pyrbpry', 'bprrybr', 'rrrbrrp', 'ybpyrpb', 'bpybyrp', 'prbpbyr']);
const main = new Board(host, N, N, START);
const MOVES = ['row', 'col'].flatMap((axis) => Array.from({ length: N }, (_, k) => [[axis, k, 1], [axis, k, -1]]).flat());
const worth = (cells, [axis, k, dir]) => {
  const after = shifted(cells, axis, k, dir, N, N), runs = findRuns(after, N, N);
  if (!runs.length) return 0;
  const c = clearing(after, runs, N, N, true);
  return c.gone.size + (c.born ? 30 : 0);
};
/** new gems: a few tries, keeping one that leaves something to do and mostly doesn't clear by itself */
function refillMain(cells, chain) {
  let best = null, bestScore = -1;
  for (let t = 0; t < 24; t++) {
    const next = cells.map((c) => (c === -1 ? any() : c)), quiet = !findRuns(next, N, N).length;
    const score = quiet ? 1 + Math.min(3, MOVES.filter((v) => worth(next, v) > 0).length) : chain < 3 && Math.random() < .12 ? 9 : 0;
    if (score > bestScore) { best = next; bestScore = score; }
    if (bestScore >= 4) break;
  }
  return best;
}
let score = 0, touched = still, idle = 0;
const cur = make('cur', main.field), at = [3, 3];
const showCur = () => { cur.style.transform = `translate(${at[0] * 100}%,${at[1] * 100}%)`; };
showCur();
const play = (axis, k, dir, from) => main.slide(axis, k, dir, { from, refill: refillMain, onScore: (s) => { score += s; $('#score').textContent = score.toLocaleString('en-US'); } });
const own = () => { idle = performance.now(); if (!touched) { touched = true; score = 0; $('#score').textContent = '0'; } };

let drag = null;
host.addEventListener('pointerdown', (e) => {
  if (e.button !== 0) return;
  own();
  if (main.busy || drag) return;
  const b = main.field.getBoundingClientRect(), c = b.width / N;
  drag = { id: e.pointerId, x: e.clientX, y: e.clientY, c, col: Math.min(6, Math.max(0, Math.floor((e.clientX - b.left) / c))), row: Math.min(6, Math.max(0, Math.floor((e.clientY - b.top) / c))), axis: null, d: 0, t: performance.now() };
  host.setPointerCapture(e.pointerId);
});
host.addEventListener('pointermove', (e) => {
  if (!drag || e.pointerId !== drag.id) return;
  const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
  if (!drag.axis) { if (Math.hypot(dx, dy) < 7) return; drag.axis = Math.abs(dx) > Math.abs(dy) ? 'row' : 'col'; }
  drag.d = Math.max(-1, Math.min(1, (drag.axis === 'row' ? dx : dy) / drag.c));
  main.pull(drag.axis, drag.axis === 'row' ? drag.row : drag.col, drag.d);
});
const drop = async (e) => {
  if (!drag || e.pointerId !== drag.id) return;
  const { axis, row, col, d, t } = drag, k = axis === 'row' ? row : col; drag = null;
  if (!axis) return;
  const quick = Math.abs(d) > .12 && performance.now() - t < 260;
  if (e.type === 'pointerup' && (Math.abs(d) > .3 || quick)) await play(axis, k, Math.sign(d), d);
  else { main.busy = true; await main.ease(axis, k, d, 0, 160); main.draw(); main.lane.classList.remove('on'); main.busy = false; }
};
host.addEventListener('pointerup', drop); host.addEventListener('pointercancel', drop);
host.addEventListener('keydown', (e) => {
  const v = { ArrowLeft: ['row', -1], ArrowRight: ['row', 1], ArrowUp: ['col', -1], ArrowDown: ['col', 1] }[e.key];
  if (!v) return;
  e.preventDefault(); own();
  const [axis, dir] = v, i = axis === 'row' ? 0 : 1;
  if (!e.shiftKey) { at[i] = (at[i] + dir + N) % N; showCur(); } else if (!main.busy && !drag) play(axis, axis === 'row' ? at[1] : at[0], dir, 0);
});
const seen = new Map(), eye = new IntersectionObserver((es) => es.forEach((e) => seen.set(e.target, e.isIntersecting)), { threshold: .25 });
const inView = (el) => seen.get(el) && !document.hidden;
eye.observe(host);
/** until somebody plays, the board plays itself: a ring shows the swipe */
const hand = make('hand', host);
(async () => {
  if (still) return;
  await wait(1100);
  while (!touched) {
    if (!inView(host) || main.busy) { await wait(300); continue; }
    const best = MOVES.map((v) => [worth(main.cells, v) + Math.random(), v]).sort((a, b) => b[0] - a[0])[0][1], [axis, k, dir] = best;
    const u = 100 / N, along = axis === 'row' ? [`${(3.5 - dir * .7) * u}%`, `${(k + .5) * u}%`] : [`${(k + .5) * u}%`, `${(3.5 - dir * .7) * u}%`];
    [hand.style.left, hand.style.top] = along;
    const go = `${dir * 180}%`, there = axis === 'row' ? `translateX(${go})` : `translateY(${go})`;
    hand.animate([{ opacity: 0, transform: 'scale(1.6)' }, { opacity: 1, transform: 'scale(1)', offset: .35 }, { opacity: 1, transform: there, offset: .8 }, { opacity: 0, transform: there }], { duration: 950, easing: 'ease-in-out' });
    await wait(420);
    if (touched || main.busy) break;
    await play(axis, k, dir, 0);
    await wait(900);
  }
})();

/* ---------------------------------------------------------------- the four small boards */
const DEMOS = {
  slide: { rows: ['bpyrbpy', 'rybprby', 'pbrypbr'], moves: [['row', 1, 1], ['row', 1, 1], ['row', 1, 1], ['col', 5, 1], ['col', 5, 1]] },
  match: { rows: ['bpbybrp', 'pyyrybr', 'brpbprb'], moves: [['col', 3, 1]], fill: ['rbpy'] },
  make: { rows: ['ybprbyp', 'bbbybbr', 'pyrbpry'], moves: [['col', 3, -1]], fill: ['ryprp'] },
  fire: { rows: ['ybrpybp', 'brXyrpb', 'pybrpyr'], moves: [['col', 3, -1]], fill: ['ybpryrb'] },
};
$$('.demo').forEach(async (el, n) => {
  const { rows, moves, fill } = DEMOS[el.dataset.demo], first = cellsOf(rows), b = new Board(el, 7, 3, first);
  eye.observe(el);
  if (still) return;
  await wait(500 + n * 400);
  for (;;) {
    if (!inView(el)) { await wait(400); continue; }
    for (const [axis, k, dir] of moves) {
      await b.slide(axis, k, dir, { refill: (cells, chain) => { const f = [...(fill?.[chain] ?? '')]; return cells.map((c) => (c === -1 ? 'rybp'.indexOf(f.shift() ?? 'r') : c)); } });
      await wait(650);
    }
    await wait(1300);
    if (fill) { await el.firstChild.animate([{ opacity: 1 }, { opacity: .25 }], { duration: 200 }).finished; b.reset(first); await el.firstChild.animate([{ opacity: .25 }, { opacity: 1 }], { duration: 250 }).finished; await wait(700); }
  }
});

/* ---------------------------------------------------------------- the ten worlds */
strips.append(...WORLDS.map((_, k) => {
  const b = document.createElement('button'), img = document.createElement('img');
  b.type = 'button'; b.setAttribute('aria-pressed', String(k === 0));
  img.src = `img/world-${String(k + 1).padStart(2, '0')}.webp`; img.alt = ''; img.loading = 'lazy'; img.width = 560; img.height = 995;
  b.append(img, document.createElement('span'), document.createElement('b'));
  return b;
}));
let open = 0, chosen = false;
const show = (k) => { open = k; $$('button', strips).forEach((b, i) => b.setAttribute('aria-pressed', String(i === k))); };
$$('button', strips).forEach((b, k) => {
  const pick = () => { chosen = true; show(k); };
  b.addEventListener('click', pick); b.addEventListener('focus', pick);
  b.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') pick(); });
});
eye.observe(strips);
if (!still) setInterval(() => { if (!chosen && inView(strips)) show((open + 1) % 10); }, 2600);

/* ---------------------------------------------------------------- the sun is the Pressure */
const band = $('.endless');
function setDay() {
  const v = Number(day.value);
  band.style.setProperty('--p', String(v / 100));
  $('#mood').textContent = MOODS[lang][v >= 100 ? 4 : v >= 86 ? 3 : v >= 58 ? 2 : v >= 30 ? 1 : 0];
}
let held = still;
day.addEventListener('input', () => { held = true; setDay(); });
day.addEventListener('pointerdown', () => { held = true; });
eye.observe(band);
(async () => {
  let goal = 0; const story = [27, 36, 45, 27, 36, 45, 54, 63, 72, 40, 49, 31, 18];
  while (!held) {
    if (!inView(band)) { await wait(300); continue; }
    const from = Number(day.value), to = story[goal++ % story.length], t0 = performance.now();
    await new Promise((done) => { const step = (t) => { const p = Math.min(1, Math.max(0, (t - t0) / 700)); if (held) return done(); day.value = String(from + (to - from) * (1 - (1 - p) ** 3)); setDay(); if (p < 1) requestAnimationFrame(step); else done(); }; requestAnimationFrame(step); });
    await wait(700);
  }
})();

/* ---------------------------------------------------------------- falling gems, the store, the language */
const rain = $('#rain');
for (let k = 0; k < 18; k++) {
  const e = make('', rain), size = 44 + (k * 37) % 70, s = 9 + (k * 7) % 9;
  e.style.cssText = `left:${k % 2 ? 72 + (k * 11) % 25 : (k * 11) % 24}%;width:${size}px;height:${size}px;background-image:url(img/gem-${['red', 'yellow', 'blue', 'purple', 'blue', 'prism'][k % 6]}.webp);animation-duration:${s}s;animation-delay:-${(k * 3.7) % s}s;--r:${k % 2 ? 260 : -220}deg;--y:${(k * 29) % 90}`;
}
/* The App Store page of the visitor's own country, where the game is published there. Add a country's
   time zones here when the game opens in it; everyone else gets the page in DEFAULT_STORE. */
const DEFAULT_STORE = 'il';
const STORES = [['jp', /^Asia\/Tokyo$/], ['nz', /^Pacific\/(Auckland|Chatham)$/], ['au', /^Australia\//]];
const zone = Intl.DateTimeFormat().resolvedOptions().timeZone ?? '', store = STORES.find(([, z]) => z.test(zone))?.[0] ?? DEFAULT_STORE;
$$('.store').forEach((a) => { a.href = `https://apps.apple.com/${store}/app/slide-lines/id6817081115`; });

$('#lang').addEventListener('click', (e) => { e.preventDefault(); const next = lang === 'he' ? 'en' : 'he'; history.replaceState(null, '', `#${next}`); setLang(next); });
setLang(location.hash === '#he' ? 'he' : 'en'); // English unless the link or the button asks for Hebrew
}
