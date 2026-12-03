/* ==========================================================================
   8. QUESTIONS: built fresh each time from the word list
   A question = { sub, id, g, lead, prompt, text, opts:[{html,text,ok,of}], why }
   ========================================================================== */
const meaningParts = m => m.toLowerCase().replace(/\bfast\b/g, "quick").split(/[,;:]\s*/).map(s => s.trim());
/* true when b must not appear as a wrong answer beside a */
function conflict(a, b) {
  if (a.id === b.id || a.m === b.m) return true;
  if (a.syn && a.syn === b.syn) return true;
  const pa = meaningParts(a.m), pb = meaningParts(b.m);
  if (pa.some(x => pb.includes(x))) return true;
  return !!(a.fam && a.fam === b.fam && !GRADED_FAMS[a.fam]);
}
const isSign = w => w.k === "sign";
const an = s => (/^[aeiou]/i.test(s) ? "an " : "a ") + s;
const ABBR_GLYPH = { ff: "dynamicFF", f: "dynamicForte", mf: "dynamicMF", mp: "dynamicMP", p: "dynamicPiano", pp: "dynamicPP", fp: "dynamicFortePiano", sf: "dynamicSforzando1", sfz: "dynamicSforzato", rf: "dynamicRinforzando1", rfz: "dynamicRinforzando2" };
const abbrMark = (a, cls) => ABBR_GLYPH[a] ? dynSVG(ABBR_GLYPH[a], cls || "dy-l", a) : `<span class="term t-expr">${esc(a)}</span>`;
const clearAbbrs = w => (w.ab || []).filter(a => !AMBIGUOUS_ABBR[a]);

/* three (or two) other words whose meanings make fair wrong answers for w.
   Order of preference: the same group, then the nearest other groups. Instrument-only
   meanings (strings, piano) are never offered against general terms. */
function rivals(w, pool, want) {
  const special = c => c === "str" || c === "pno";
  let tiers;
  if (w.c === "orn") tiers = [shuffle(WORDS.filter(x => x.c === "orn" && x.id !== w.id))];
  else {
    const cands = shuffle(pool.filter(x => !conflict(w, x) && x.c !== "orn"));
    const signs = cands.filter(isSign), terms = cands.filter(x => !isSign(x));
    if (isSign(w)) tiers = [signs.filter(x => x.c === w.c), signs.filter(x => x.c !== w.c), terms.filter(x => special(x.c) === special(w.c))];
    else if (special(w.c)) tiers = [terms.filter(x => x.c === w.c), terms.filter(x => special(x.c) && x.c !== w.c), signs.filter(x => special(x.c)), terms.filter(x => !special(x.c))];
    else tiers = [terms.filter(x => x.c === w.c), terms.filter(x => x.c !== w.c && !special(x.c)), signs.filter(x => !special(x.c))];
  }
  const out = [];
  const take = (list, max) => { for (const x of list) { if (out.length >= max) return; if (out.includes(x) || out.some(c => conflict(c, x))) continue; out.push(x); } };
  take(tiers[0], Math.min(want, 2));
  if (tiers[1]) take(shuffle(tiers[0].concat(tiers[1])), want);
  tiers.forEach(t => take(t, want));
  return out;
}

function whyWord(w) {
  const short = w.m.includes(": ") ? w.m.split(": ")[1] : w.m; let head;
  if (w.c === "orn") head = `This ornament is <b>${esc(an(w.t))}</b>.`;
  else if (isSign(w)) head = short.toLowerCase() === w.t.toLowerCase() ? `This sign shows <b>${esc(an(w.t))}</b>.` : `<b>${esc(cap(w.t))}</b>: ${esc(short)}.`;
  else head = `<b>${esc(w.t)}</b> means <b>${esc(w.m)}</b>.`;
  return [head, w.note ? esc(w.note) : "", w.hook ? esc(w.hook) : ""].filter(Boolean).join(" ");
}

/* term or sign first, pick its meaning (the exam's own format) */
function qForward(w, pool, n) {
  const opts = shuffle([{ text: w.m, ok: true, of: w.id }].concat(rivals(w, pool, (n || 4) - 1).map(x => ({ text: x.m, of: x.id }))));
  let prompt, text, lead = "means:";
  const abbrs = clearAbbrs(w);
  if (isSign(w)) { prompt = signSVG(w.sg, "a music sign"); text = `the sign for ${w.t}`; lead = w.c === "orn" ? "What is this ornament?" : (w.ctx ? w.ctx + " this sign means:" : "This sign means:"); }
  else if (abbrs.length && Math.random() < (w.dy ? 0.6 : 0.3)) { const a = pick(abbrs); prompt = abbrMark(a); text = a; }
  else { prompt = wordMark(w); text = w.t; }
  return { sub: "fwd", id: w.id, g: w.g, lead, leadFirst: isSign(w), prompt, text: isSign(w) ? lead + " (" + w.t + ")" : text + " means:", opts, why: whyWord(w) };
}

/* meaning first, pick the term or the sign */
function qReverse(w, pool) {
  const others = rivals(w, pool.filter(x => isSign(x) === isSign(w)), 3);
  const all = shuffle([w].concat(others));
  const short = w.m.includes(": ") ? w.m.split(": ")[1] : w.m;
  if (isSign(w)) {
    return { sub: "rev", id: w.id, g: w.g, leadFirst: true, lead: w.c === "orn" ? `Which is the sign for ${an(w.t)}?` : `${w.ctx ? w.ctx + " which" : "Which"} sign means “${short}”?`,
      prompt: "", text: w.c === "orn" ? `Which is the sign for ${an(w.t)}?` : `Which sign means “${short}”?`, opts: all.map(x => ({ html: signSVG(x.sg, "sign", "sg-s"), text: "the " + x.t + " sign", ok: x.id === w.id, of: x.id })), pics: true, why: whyWord(w) };
  }
  return { sub: "rev", id: w.id, g: w.g, leadFirst: true, lead: `Which term means “${w.m}”?`, prompt: "", text: `Which term means “${w.m}”?`,
    opts: all.map(x => ({ html: wordMark(x, "s"), text: x.t, ok: x.id === w.id, of: x.id })), terms: true, why: whyWord(w) };
}

/* an abbreviation or dynamic letter: which full term is it? */
function qAbbr(w, pool) {
  const abbrs = clearAbbrs(w); if (!abbrs.length) return null;
  const a = pick(abbrs);
  const cands = shuffle(pool.filter(x => !isSign(x) && x.id !== w.id && x.m !== w.m && !(x.syn && x.syn === w.syn)));
  const others = cands.filter(x => x.c === w.c && (x.ab || []).length).slice(0, 3);
  for (const x of cands) { if (others.length >= 3) break; if (!others.includes(x) && x.c === w.c) others.push(x); }
  for (const x of cands) { if (others.length >= 3) break; if (!others.includes(x)) others.push(x); }
  return { sub: "abbr", id: w.id, g: w.g, lead: "stands for:", prompt: abbrMark(a), text: `${a} stands for:`,
    opts: shuffle([w].concat(others)).map(x => ({ html: wordMark(x, "s"), text: x.t, ok: x.id === w.id, of: x.id })), terms: true,
    why: `<b>${esc(a)}</b> is short for <b>${esc(w.t)}</b>, which means <b>${esc(w.m)}</b>.` };
}

/* which term has a similar meaning? (appears from Grade 4 in the exam) */
function qSimilar(w, pool) {
  if (!w.syn) return null;
  const twins = pool.filter(x => x.syn === w.syn && x.id !== w.id && !isSign(x)); if (!twins.length) return null;
  const twin = pick(twins);
  const kin = ["tempo", "expr", "dyn", "art"];
  const fair = shuffle(pool.filter(x => !isSign(x) && x.syn !== w.syn && !(w.fam && x.fam === w.fam) && !conflict(w, x) && !conflict(twin, x) && kin.includes(x.c)));
  const others = fair.filter(x => x.c === w.c).slice(0, 2); for (const x of fair) { if (others.length >= 3) break; if (!others.includes(x)) others.push(x); }
  if (others.length < 3) return null;
  return { sub: "sim", id: twin.id, g: Math.max(w.g, twin.g), leadFirst: true, lead: "Which term has a meaning similar to", prompt: wordMark(w), text: `Which term has a meaning similar to ${w.t}?`,
    opts: shuffle([twin].concat(others)).map(x => ({ html: wordMark(x, "s"), text: x.t, ok: x.id === twin.id, of: x.id })), terms: true,
    why: `<b>${esc(w.t)}</b> means ${esc(w.m)}, and <b>${esc(twin.t)}</b> means ${esc(twin.m)}.` };
}

/* fastest, slowest, loudest, quietest */
function qOrder(pool) {
  const tempos = pool.filter(x => x.tier), dyns = pool.filter(x => x.lv);
  if (Math.random() < 0.4 && dyns.length >= 4) {
    const four = sample(dyns, 4), loud = Math.random() < 0.5;
    const best = four.slice().sort((a, b) => loud ? b.lv - a.lv : a.lv - b.lv)[0];
    const asGlyph = Math.random() < 0.6;
    return { sub: "order", id: best.id, g: Math.max(...four.map(x => x.g)), leadFirst: true, lead: loud ? "Which is the loudest?" : "Which is the quietest?", prompt: "", text: loud ? "Which is the loudest?" : "Which is the quietest?",
      opts: four.map(x => ({ html: asGlyph ? dynSVG(x.dy, "dy-m", x.ab[0]) : wordMark(x, "s"), text: asGlyph ? x.ab[0] : x.t, ok: x.id === best.id, of: x.id })), terms: true,
      why: "From quietest to loudest: " + four.slice().sort((a, b) => a.lv - b.lv).map(x => `<b>${esc(x.ab[0])}</b> (${esc(x.m)})`).join(", ") + "." };
  }
  const fastest = Math.random() < 0.5; let ans = null, chosen = [];
  const starts = shuffle(fastest ? tempos.filter(x => x.tier >= 2) : tempos.filter(x => x.tier === 1));
  for (const cand of starts) {
    const others = fastest ? tempos.filter(x => x.tier < cand.tier && !(cand.tier === 5 && x.tier === 4 && x.id !== "allegro")) : tempos.filter(x => x.tier > 1);
    const got = []; for (const x of shuffle(others)) { if (got.length >= 3) break; if (got.some(c => c.syn && c.syn === x.syn)) continue; got.push(x); }
    if (got.length === 3) { ans = cand; chosen = got; break; }
  }
  if (!ans) return null;
  const all = shuffle([ans].concat(chosen));
  return { sub: "order", id: ans.id, g: Math.max(...all.map(x => x.g)), leadFirst: true, lead: fastest ? "Which is the fastest?" : "Which is the slowest?", prompt: "", text: fastest ? "Which is the fastest?" : "Which is the slowest?",
    opts: all.map(x => ({ html: wordMark(x, "s"), text: x.t, ok: x.id === ans.id, of: x.id })), terms: true,
    why: all.map(x => `<b>${esc(x.t)}</b> means ${esc(x.m)}`).join("; ") + "." };
}

function qPhrase(ph) {
  return { sub: "phrase", id: null, g: ph.g, lead: "means:", prompt: `<span class="term t-tempo phrase">${esc(ph.t)}</span>`, text: ph.t + " means:",
    opts: shuffle(ph.one.map((t, i) => ({ text: t, ok: i === 0 }))), why: `<b>${esc(ph.t)}</b> means <b>${esc(ph.one[0])}</b>.` + (ph.from ? ` ${esc(ph.from)} used this marking.` : "") };
}

function qTrueFalse(w, pool) {
  const truth = Math.random() < 0.5; let shown = w.m;
  if (!truth) { const o = rivals(w, pool, 1)[0]; if (!o) return null; shown = o.m; }
  const label = clearAbbrs(w).length && !w.dy && Math.random() < 0.4 ? pick(clearAbbrs(w)) : w.t;
  return { sub: "tf", id: w.id, g: w.g, leadFirst: true, lead: "True or false?", prompt: `<span class="statement">“<span class="term-inline">${esc(label)}</span>” means “${esc(shown)}”.</span>`, text: `True or false: “${label}” means “${shown}”.`,
    opts: [{ text: "True", ok: truth }, { text: "False", ok: !truth }], tf: true, why: whyWord(w) };
}

/* --------------------------------------------------------------------------
   Music in context: an eight-bar melody with markings, and questions about it
   -------------------------------------------------------------------------- */
const DYN_BY_LV = [null, "pianissimo", "piano", "mezzopiano", "mezzoforte", "forte", "fortissimo"];
const ART_SAY = { slur: "smoothly", stacc: "detached", stacciss: "very detached", tenuto: "with slight pressure on each note", accent: "with an accent on the first note", marcato: "with a strong accent on the first note" };
const ART_WORD = { slur: "s_slur", stacc: "s_stacc", stacciss: "s_stacciss", tenuto: "s_tenuto", accent: "s_accent", marcato: "s_marcato" };
const EXPR_BY_GRADE = [[], ["cantabile", "dolce"], ["espressivo", "grazioso"], ["leggiero", "tranquillo", "giocoso", "semplice", "energico", "risoluto", "maestoso"], ["amabile", "misterioso", "deciso", "affettuoso", "mesto"], ["sonoro", "cantando", "doloroso"]];

function makeMelody(g, nQ) {
  const bars = [];
  for (let i = 0; i < 8; i++) {
    const low = Math.random() < 0.5, lo = low ? 0 : 4, hi = low ? 3 : 8;
    const pattern = i === 7 ? pick([["h", "h"], ["w"]]) : pick([["q", "q", "q", "q"], ["q", "q", "q", "q"], ["h", "q", "q"], ["q", "q", "h"]]);
    let p = lo + rnd(hi - lo + 1); const notes = [];
    pattern.forEach(d => { notes.push({ p, d }); p = clamp(p + pick([-1, 1, 1, -1, 2, -2]), lo, hi); });
    bars.push({ notes });
  }
  /* tempo */
  const tw = pick(WORDS.filter(w => w.tier && w.g <= g));
  const speed = tw.tier === 1 ? "slow" : tw.tier === 2 ? "moderate" : "quick";
  /* dynamics: one of three shapes; at most one crescendo and one diminuendo */
  const softs = [1, 2, 3], louds = [4, 5, 6]; let first, last, crescBar = 0, dimBar = 0; const marks = [];
  const setDyn = (bar, lv) => { bars[bar - 1].dyn = BY_ID[DYN_BY_LV[lv]].dy; marks.push({ bar, lv }); };
  const grow = (bar, kind, span) => { const b = bars[bar - 1]; if (Math.random() < 0.55) { b.hair = kind; b.hairBars = span; } else b.word = kind === "cresc" ? "cresc." : "dim."; if (kind === "cresc") crescBar = bar; else dimBar = bar; return bar + span; };
  const shape = rnd(3);
  if (shape === 0) { first = pick(softs); setDyn(1, first); const c = pick([2, 3]); const at = grow(c, "cresc", c === 2 ? pick([1, 2]) : 1); last = pick(louds); setDyn(at, last);
    if (Math.random() < 0.7) { const d = pick([6, 7]); const end = grow(d, "dim", 1); last = pick(softs.filter(x => x !== first)); setDyn(end, last); } }
  else if (shape === 1) { first = pick(louds); setDyn(1, first); const d = pick([2, 3]); const at = grow(d, "dim", 1); last = pick(softs); setDyn(at, last);
    if (Math.random() < 0.7) { const c = pick([5, 6]); const end = grow(c, "cresc", pick([1, 2])); last = pick(louds.filter(x => x !== first)); setDyn(end, last); } }
  else { first = pick([3, 4]); setDyn(1, first); const mid = first === 3 ? pick([5, 6]) : pick([1, 2]); setDyn(5, mid); last = mid;
    if (Math.random() < 0.6) { const up = mid <= 2; const end = grow(6, up ? "cresc" : "dim", pick([1, 2])); last = up ? pick([4, 5]) : pick([2, 3]); setDyn(end, last); } }
  /* an expression word beside the first dynamic */
  let exprW = null;
  if (Math.random() < 0.6) { const list = EXPR_BY_GRADE.slice(1, g + 1).flat(); exprW = BY_ID[pick(list)]; bars[0].word = exprW.t; }
  /* change of speed */
  let slowBar = 0, fastBar = 0, backBar = 0, trickBar = 0, slowW = null, fastW = null; const roll = Math.random();
  const slowWords = [["rall.", "rallentando"], ["rit.", "ritardando"]].concat(g >= 2 ? [["riten.", "ritenuto"], ["allargando", "allargando"], ["poco rall.", "rallentando"]] : []);
  const fastWords = [["accel.", "accelerando"]].concat(g >= 4 ? [["stringendo", "stringendo"]] : []);
  if (roll < 0.3) { const s = pick(slowWords); slowBar = pick([7, 8]); bars[slowBar - 1].above = s[0]; slowW = s; }
  else if (roll < 0.5) { const s = pick(slowWords.filter(x => x[0] !== "allargando")); slowBar = pick([3, 4]); bars[slowBar - 1].above = s[0]; slowW = s; backBar = 5; bars[4].above = "a tempo"; }
  else if (roll < 0.65) { const f = pick(fastWords); fastBar = pick([5, 6, 7]); bars[fastBar - 1].above = f[0]; fastW = f; }
  else if (roll < 0.75 && g >= 2) { if (Math.random() < 0.5) { slowBar = 5; bars[4].above = "meno mosso"; slowW = ["meno mosso", "menomosso"]; } else { fastBar = 5; bars[4].above = "più mosso"; fastW = ["più mosso", "piumosso"]; } }
  else if (roll < 0.85 && g >= 2) { trickBar = 8; bars[7].above = "senza rall."; }
  /* articulation in two or three bars, each kind once */
  const kinds = shuffle(["slur", "stacc", "accent"].concat(g >= 2 ? ["tenuto", "marcato", "stacciss"] : []));
  const artBars = {}; sample([1, 2, 3, 4, 5, 6, 7], 2 + rnd(2)).forEach((b, i) => { const k = kinds[i]; if (k === "slur" && bars[b - 1].notes.length < 2) return; bars[b - 1].art = k; artBars[b] = k; });
  let pauseBar = 0; if (Math.random() < 0.4) { pauseBar = pick([4, 8]); bars[pauseBar - 1].fermata = true; }

  const plan = { tempo: cap(tw.t), bars, alt: `Eight bars marked ${tw.t}, with dynamics and other performance markings.` };
  /* ---- questions ---- */
  const TF = (statement, truth, id, why) => ({ sub: "ctx", id, g: BY_ID[id] ? BY_ID[id].g : g, leadFirst: true, lead: "True or false?", prompt: `<span class="statement">${esc(statement)}</span>`, text: "True or false: " + statement, opts: [{ text: "True", ok: truth }, { text: "False", ok: !truth }], tf: true, why, plan });
  const BAR = (lead, bar, id, why) => { const others = sample([1, 2, 3, 4, 5, 6, 7, 8].filter(x => x !== bar), 3); return { sub: "ctx", id, g: BY_ID[id].g, leadFirst: true, lead, prompt: "", text: lead, opts: [bar].concat(others).sort((a, b) => a - b).map(n => ({ text: "bar " + n, ok: n === bar })), bars: true, why, plan }; };
  const pool = WORDS.filter(w => w.g <= g), makers = [];
  makers.push(Math.random() < 0.5
    ? () => { const t = Math.random() < 0.5, s = t ? speed : pick(["slow", "moderate", "quick"].filter(x => x !== speed)); return TF(`This melody should be played at a ${s} speed.`, t, tw.id, `<b>${esc(cap(tw.t))}</b> means ${esc(tw.m)}.`); }
    : () => { const q = qForward(tw, pool); q.sub = "ctx"; q.plan = plan; q.leadFirst = false; q.prompt = `<span class="term t-tempo">${esc(cap(tw.t))}</span>`; q.lead = "at the start of this melody means:"; q.text = `${cap(tw.t)} at the start means:`; return q; });
  makers.push(() => { const fw = BY_ID[DYN_BY_LV[first]], t = Math.random() < 0.5, other = BY_ID[DYN_BY_LV[pick([1, 2, 3, 4, 5, 6].filter(x => (x <= 3) !== (first <= 3)))]]; return TF(`The first dynamic marking means ${t ? fw.m : other.m}.`, t, fw.id, `The melody begins <b>${esc(fw.ab[0])}</b> (${esc(fw.t)}), which means ${esc(fw.m)}.`); });
  if (first !== last) makers.push(() => { const louder = last > first, t = Math.random() < 0.5, lw = BY_ID[DYN_BY_LV[last]], fw = BY_ID[DYN_BY_LV[first]]; return TF(`The melody ends ${(t ? louder : !louder) ? "louder" : "quieter"} than it begins.`, t, lw.id, `It begins <b>${esc(fw.ab[0])}</b> (${esc(fw.m)}) and its last dynamic marking is <b>${esc(lw.ab[0])}</b> (${esc(lw.m)}).`); });
  if (crescBar) makers.push(() => { const sign = !!bars[crescBar - 1].hair; return BAR("In which bar does the music start to get gradually louder?", crescBar, sign ? "s_cresc" : "crescendo", sign ? "The opening hairpin is the sign for crescendo: gradually getting louder." : "<b>cresc.</b> is short for crescendo: gradually getting louder."); });
  if (dimBar) makers.push(() => { const sign = !!bars[dimBar - 1].hair; return BAR("In which bar does the music start to get gradually quieter?", dimBar, sign ? "s_dim" : "diminuendo", sign ? "The closing hairpin is the sign for diminuendo: gradually getting quieter." : "<b>dim.</b> is short for diminuendo: gradually getting quieter."); });
  if (pauseBar) makers.push(() => BAR("Which bar has a pause on a note?", pauseBar, "s_pause", "The curved line with a dot is the pause sign."));
  if (slowBar) makers.push(() => BAR(slowW[1] === "menomosso" ? "In which bar does the music become slower?" : "In which bar does the music start to slow down?", slowBar, slowW[1], `<b>${esc(slowW[0])}</b> stands above bar ${slowBar}. ${esc(cap(BY_ID[slowW[1]].t))} means ${esc(BY_ID[slowW[1]].m)}.`));
  if (fastBar) makers.push(() => BAR(fastW[1] === "piumosso" ? "In which bar does the music become quicker?" : "In which bar does the music start to get quicker?", fastBar, fastW[1], `<b>${esc(fastW[0])}</b> stands above bar ${fastBar}. ${esc(cap(BY_ID[fastW[1]].t))} means ${esc(BY_ID[fastW[1]].m)}.`));
  if (backBar) makers.push(() => BAR("In which bar does the music return to its original speed?", backBar, "atempo", "<b>a tempo</b> means in time: go back to the original speed."));
  if (trickBar) makers.push(() => TF("The music slows down in bar 8.", false, "senza", "<b>senza rall.</b> means without slowing down."));
  if (slowBar || fastBar) makers.push(() => { const real = slowBar || fastBar, t = Math.random() < 0.5; const free = [2, 3, 4, 5, 6, 7, 8].filter(x => x !== real && x !== backBar && x !== trickBar); const n = t ? real : pick(free); const w = slowW || fastW; return TF(`There is a change of speed in bar ${n}.`, t, w[1], `The only new speed marking is <b>${esc(w[0])}</b> in bar ${real}${backBar ? ", followed by a tempo in bar " + backBar : ""}.`); });
  Object.keys(artBars).forEach(b => makers.push(() => { const k = artBars[b], known = Object.keys(ART_SAY).filter(x => x !== k && (g >= 2 || ["slur", "stacc", "accent"].includes(x)) && ART_SAY[x] !== ART_SAY[k]);
    const wrong = sample(known, Math.min(3, known.length)).map(x => ART_SAY[x]); if (wrong.length < 3) wrong.push("gradually getting louder");
    return { sub: "ctx", id: ART_WORD[k], g: BY_ID[ART_WORD[k]].g, leadFirst: true, lead: `How should the notes in bar ${b} be played?`, prompt: "", text: `How should the notes in bar ${b} be played?`, opts: shuffle([{ text: ART_SAY[k], ok: true }].concat(wrong.map(t => ({ text: t })))), why: whyWord(BY_ID[ART_WORD[k]]), plan }; }));
  if (exprW) makers.push(() => { const q = qForward(exprW, pool); q.sub = "ctx"; q.plan = plan; q.prompt = wordMark(exprW); q.leadFirst = false; q.lead = "in bar 1 means:"; q.text = `${exprW.t} in bar 1 means:`; return q; });
  const top = Math.max(...marks.map(m => m.lv)); if (marks.filter(m => m.lv === top).length === 1) makers.push(() => { const m = marks.find(x => x.lv === top), w = BY_ID[DYN_BY_LV[top]]; return BAR("Which bar has the loudest dynamic marking?", m.bar, w.id, `<b>${esc(w.ab[0])}</b> (${esc(w.m)}) in bar ${m.bar} is the loudest marking in this melody.`); });
  const qs = sample(makers, Math.min(nQ, makers.length)).map(f => f());
  return { plan, qs };
}

/* --------------------------------------------------------------------------
   Sessions and papers
   -------------------------------------------------------------------------- */
function orderForLevel(ids, level) { return shuffle(ids.filter(id => !hasLevel(id, level))).concat(shuffle(ids.filter(id => hasLevel(id, level)))); }
function inGroup(g, group) { return WORDS.filter(w => w.g === g && (!group || group === "all" || (group === "signs" ? isSign(w) : (w.c === group && !isSign(w))))); }

function buildLevel(g, level, n, group) {
  const pool = WORDS.filter(w => w.g <= g);
  const ids = orderForLevel(inGroup(g, group).map(w => w.id), level).slice(0, n);
  if (level === 2) return ids.map(id => qForward(BY_ID[id], pool));
  if (level === 3) return ids.map(id => { const w = BY_ID[id]; return (clearAbbrs(w).length && Math.random() < 0.35 && qAbbr(w, pool)) || qReverse(w, pool); });
  if (level === 4) return ids.map(id => qRecall(BY_ID[id]));
  return buildMixed(g, n);
}
function qRecall(w) {
  return { sub: "recall", id: w.id, g: w.g, lead: isSign(w) ? (w.c === "orn" ? "What is this ornament called?" : (w.ctx ? w.ctx + " what does this sign mean?" : "What does this sign mean?")) : "What does this mean?", leadFirst: isSign(w),
    prompt: w.dy && Math.random() < 0.5 ? abbrMark(pick(w.ab)) : wordMark(w), text: w.t, answer: w.m, why: whyWord(w) };
}
function buildMixed(g, n) {
  const pool = WORDS.filter(w => w.g <= g), mine = shuffle(idsOfGrade(g)).map(id => BY_ID[id]);
  const nCtx = n <= 5 ? 2 : 3, nPh = n <= 5 ? 1 : n >= 15 ? 3 : 2, nExtra = n <= 5 ? 0 : n >= 15 ? 3 : 1, nWord = n - nCtx - nPh - nExtra;
  const qs = mine.slice(0, nWord).map((w, i) => i % 3 === 1 ? qReverse(w, pool) : (i % 3 === 2 && qAbbr(w, pool)) || qForward(w, pool));
  const phs = shuffle(PHRASES.filter(p => p.g <= g)).sort((a, b) => (b.g === g) - (a.g === g)).slice(0, nPh); phs.forEach(p => qs.push(qPhrase(p)));
  const extras = shuffle(["order", "sim", "tf"]);
  for (let i = 0; i < nExtra; i++) { const kind = extras[i % 3]; let q = null;
    if (kind === "order") q = qOrder(pool); else if (kind === "sim") { for (const w of shuffle(pool.filter(x => x.syn && !isSign(x)))) { q = qSimilar(w, pool); if (q) break; } } else q = qTrueFalse(pick(mine.filter(w => !isSign(w))), pool);
    qs.push(q || qForward(pick(mine), pool)); }
  return shuffle(qs).concat(makeMelody(g, nCtx).qs);
}
function buildReview(n) {
  const pool = WORDS;
  return dueIds().slice(0, n).map(id => { const w = BY_ID[id], line = st(id).b; return line >= 4 ? qRecall(w) : line === 3 ? qReverse(w, pool.filter(x => x.g <= Math.max(w.g, Store.d.grade))) : qForward(w, pool.filter(x => x.g <= Math.max(w.g, Store.d.grade))); });
}
function buildFromIds(ids) { return ids.map(id => qForward(BY_ID[id], WORDS.filter(x => x.g <= Math.max(BY_ID[id].g, Store.d.grade)))); }

/* weighted pick of words for a paper: the grade's new words count three times as much as earlier ones */
function paperWords(g, n, filter) {
  const pool = WORDS.filter(w => w.g <= g && (!filter || filter(w))), out = [];
  const bag = []; pool.forEach(w => { bag.push(w); if (w.g === g) { bag.push(w); bag.push(w); } });
  for (const w of shuffle(bag)) { if (out.length >= n) break; if (out.includes(w) || out.some(x => (x.syn && x.syn === w.syn) || x.m === w.m)) continue; out.push(w); }
  return out;
}
/* g = 1..5 for a grade paper, 0 for all grades; size = "exam" or "full" */
function buildPaper(g, size) {
  const A = [], B = []; const top = g || 5, pool = WORDS.filter(w => w.g <= top);
  const similarQ = pref => { for (const w of shuffle(pool.filter(x => x.syn && !isSign(x))).sort((a, b) => (pref(b) ? 1 : 0) - (pref(a) ? 1 : 0))) { const q = qSimilar(w, pool); if (q) return q; } return null; };
  if (!g) {
    for (let gr = 1; gr <= 5; gr++) {
      const mine = shuffle(WORDS.filter(w => w.g === gr)), gpool = WORDS.filter(w => w.g <= gr), k = size === "full" ? 4 : 2;
      mine.slice(0, k).forEach(w => A.push(qForward(w, gpool)));
      if (size === "full") { let q = null;
        if (gr === 1) q = qOrder(gpool); else if (gr === 2 || gr === 3) q = qPhrase(pick(PHRASES.filter(p => p.g === gr)));
        else if (gr === 4) q = similarQ(w => w.g === 4); else q = qTrueFalse(pick(mine.filter(w => !isSign(w))), gpool);
        A.push(q || qForward(mine[k], gpool)); }
    }
    makeMelody(5, 5).qs.forEach(q => B.push(q));
  } else if (size === "exam") {
    if (g <= 3) {
      const words = paperWords(g, 5); const signs = pool.filter(isSign);
      if (signs.length && !words.some(isSign)) words[4] = pick(signs);
      words.forEach(w => A.push(qForward(w, pool)));
    } else {
      paperWords(g, 3, w => !isSign(w) && w.c !== "str" && w.c !== "pno").forEach(w => A.push(qForward(w, pool)));
      A.push(similarQ(w => w.g === g) || qForward(paperWords(g, 1)[0], pool));
      A.push(qForward(pick(WORDS.filter(w => w.c === "orn")), pool));
      shuffle(pool.filter(w => !isSign(w) && (w.c === "str" || w.c === "pno") && w.g <= g)).slice(0, 2).forEach(w => A.push(qTrueFalse(w, pool) || qForward(w, pool)));
    }
    makeMelody(g, 3).qs.forEach(q => B.push(q));
  } else {
    const words = paperWords(g, 13); const signs = shuffle(pool.filter(isSign));
    let have = words.filter(isSign).length; for (let i = 0; have < Math.min(2, signs.length) && i < signs.length; i++) if (!words.includes(signs[i])) { words[12 - have] = signs[i]; have++; }
    shuffle(words).forEach((w, i) => A.push(i % 6 === 5 ? qReverse(w, pool) : qForward(w, pool)));
    shuffle(PHRASES.filter(p => p.g <= g)).sort((a, b) => (b.g === g) - (a.g === g)).slice(0, 2).forEach(p => A.push(qPhrase(p)));
    A.push(qOrder(pool) || qForward(paperWords(g, 1)[0], pool));
    A.push(similarQ(w => w.g === g) || qOrder(pool) || qForward(paperWords(g, 1)[0], pool));
    const tfw = shuffle(pool.filter(w => !isSign(w) && w.g === g)); A.push(qTrueFalse(tfw[0], pool) || qForward(tfw[0], pool)); A.push(qTrueFalse(tfw[1], pool) || qForward(tfw[1], pool));
    makeMelody(g, 3).qs.forEach(q => B.push(q)); makeMelody(g, 3).qs.forEach(q => B.push(q));
  }
  A.forEach(q => q.sec = "A"); B.forEach(q => q.sec = "B");
  return A.concat(B);
}
function band(score, total) {
  const pct = total ? score / total : 0;
  if (pct >= EXAM.distinction / EXAM.total) return { key: "d", name: "Distinction standard" };
  if (pct >= EXAM.merit / EXAM.total) return { key: "m", name: "Merit standard" };
  if (pct >= EXAM.pass / EXAM.total) return { key: "p", name: "Pass standard" };
  return { key: "n", name: "Below the pass standard this time" };
}
