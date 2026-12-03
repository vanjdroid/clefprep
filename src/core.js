/* ==========================================================================
   7. MEMORY: saving progress and deciding when each word is asked again
   Progress stays in this browser (localStorage). Nothing is sent anywhere.
   ========================================================================== */
const BY_ID = Object.fromEntries(WORDS.map(w => [w.id, w]));
const dayNow = () => Math.floor((Date.now() - new Date().getTimezoneOffset() * 60000) / 86400000);

const Store = (() => {
  let data = null, works = true;
  const blank = () => ({ v: 1, items: {}, grade: 1, opts: { len: 10, sfx: true, voice: true }, tests: [], days: {}, mix: {} });
  function load() {
    try {
      localStorage.setItem(APP.storeKey + "-t", "1"); localStorage.removeItem(APP.storeKey + "-t");
      const raw = localStorage.getItem(APP.storeKey);
      if (raw) { const got = JSON.parse(raw); if (got && got.v === 1) data = Object.assign(blank(), got, { opts: Object.assign(blank().opts, got.opts || {}) }); }
    } catch (e) { works = false; }
    if (!data) data = blank();
  }
  function save() { if (!works) return; try { localStorage.setItem(APP.storeKey, JSON.stringify(data)); } catch (e) { works = false; } }
  return {
    get d() { if (!data) load(); return data; },
    get works() { if (!data) load(); return works; },
    save,
    reset() { data = blank(); save(); },
    code() { return btoa(unescape(encodeURIComponent(JSON.stringify(this.d)))); },
    restore(code) {
      const got = JSON.parse(decodeURIComponent(escape(atob(String(code).trim()))));
      if (!got || got.v !== 1 || typeof got.items !== "object") throw new Error("not a progress code");
      const clean = blank();
      for (const id in got.items) if (BY_ID[id]) { const s = got.items[id]; clean.items[id] = { b: clamp(+s.b || 0, 0, 5), d: +s.d || 0, r: +s.r || 0, w: +s.w || 0, L: +s.L || 0 }; }
      clean.grade = clamp(+got.grade || 1, 1, 5);
      if (got.opts) clean.opts = { len: [5, 10, 15].includes(+got.opts.len) ? +got.opts.len : 10, sfx: !!got.opts.sfx, voice: !!got.opts.voice };
      if (Array.isArray(got.tests)) clean.tests = got.tests.slice(-40).map(t => ({ t: +t.t || 0, g: +t.g || 0, size: t.size === "full" ? "full" : "exam", score: +t.score || 0, total: +t.total || 0, exam: !!t.exam }));
      if (got.days && typeof got.days === "object") for (const k in got.days) if (/^\d+$/.test(k)) clean.days[k] = +got.days[k] || 0;
      if (got.mix && typeof got.mix === "object") for (const k of [1, 2, 3, 4, 5]) if (got.mix[k]) clean.mix[k] = { best: clamp(+got.mix[k].best || 0, 0, 1), n: +got.mix[k].n || 0 };
      data = clean; save();
    }
  };
})();

const st = id => Store.d.items[id] || { b: 0, d: 0, r: 0, w: 0, L: 0 };
function touch(id) { return Store.d.items[id] || (Store.d.items[id] = { b: 0, d: 0, r: 0, w: 0, L: 0 }); }
const isDue = id => { const s = st(id); return s.b >= 1 && s.d <= dayNow(); };
const hasLevel = (id, level) => !!(st(id).L & (1 << level));

/* outcome: "right" (no help), "helped" (a hint was used), "wrong", "revealed", "met" */
function mark(id, outcome, level) {
  if (!BY_ID[id]) return;
  const s = touch(id), t = dayNow();
  if (outcome === "met") { if (s.b === 0) { s.b = 1; s.d = t; } s.L |= 2; }
  else if (outcome === "right") {
    s.r++;
    if (s.b === 0) { s.b = 2; s.d = t + GAP_DAYS[2]; }
    else if (s.d <= t) { if (s.b < 5) { s.b++; s.d = t + GAP_DAYS[s.b]; } else s.d = t + GAP_TOP; }
    if (level) s.L |= (1 << level);
  } else if (outcome === "helped") {
    if (s.b === 0) s.b = 1;
    if (s.d <= t) s.d = s.b >= 2 ? t + 1 : t;
  } else { s.w++; s.b = 1; s.d = t; }
  const days = Store.d.days; days[t] = (days[t] || 0) + 1;
  const keep = Object.keys(days).sort((a, b) => b - a).slice(0, 60); for (const k in days) if (!keep.includes(k)) delete days[k];
}

function tally(ids) {
  const out = { n: ids.length, fresh: 0, lines: [0, 0, 0, 0, 0, 0], due: 0, secure: 0 }; const t = dayNow();
  ids.forEach(id => { const s = st(id); out.lines[s.b]++; if (s.b === 0) out.fresh++; if (s.b >= SECURE_LINE) out.secure++; if (s.b >= 1 && s.d <= t) out.due++; });
  return out;
}
const idsOfGrade = g => WORDS.filter(w => w.g === g).map(w => w.id);
const idsUpTo = g => WORDS.filter(w => w.g <= g).map(w => w.id);
const dueIds = () => WORDS.map(w => w.id).filter(isDue).sort((a, b) => st(a).d - st(b).d || st(a).b - st(b).b);

/* the sets used by "Meet the words": each group of a grade, split into small, even sets */
function meetSets(g) {
  const order = [], by = {};
  WORDS.filter(w => w.g === g).forEach(w => { const key = w.k === "sign" ? (w.c === "orn" ? "Ornaments" : "Signs") : (w.l && w.l !== "it" ? LANGS[w.l] + " terms" : GROUPS[w.c].name); if (!by[key]) { by[key] = []; order.push(key); } by[key].push(w.id); });
  const sets = [];
  order.forEach(key => {
    const ids = by[key], parts = Math.ceil(ids.length / SET_SIZE), size = Math.ceil(ids.length / parts);
    for (let i = 0; i < parts; i++) sets.push({ name: parts > 1 ? `${key}, part ${i + 1}` : key, ids: ids.slice(i * size, (i + 1) * size) });
  });
  return sets;
}
const LEVELS = [
  null,
  { n: 1, name: "Meet the words", say: "See each word with its meaning, then a quick check." },
  { n: 2, name: "Pick the meaning", say: "Exam style: one word, four meanings, tick one box." },
  { n: 3, name: "Find the word", say: "The other way round: you get the meaning and pick the word or sign." },
  { n: 4, name: "Say it, then check", say: "No choices. Think of the answer, reveal it, and mark yourself." },
  { n: 5, name: "Mixed challenge", say: "Everything mixed: phrases, fastest and slowest, similar meanings, music in context." }
];
function levelProgress(g, level) {
  const ids = idsOfGrade(g); const done = ids.filter(id => hasLevel(id, level)).length;
  return { done, n: ids.length, pct: ids.length ? done / ids.length : 0 };
}
function nextLevel(g) { for (let L = 1; L <= 5; L++) if (levelProgress(g, L).pct < 0.8) return L; return 5; }
