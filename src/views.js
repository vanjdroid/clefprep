/* ==========================================================================
   10. SCREENS
   One function per screen returns HTML; ACT holds what each button does.
   ========================================================================== */
const ROUTES = ["hall", "revise", "tests", "words", "progress", "method"];
const NAV = [["hall", "Hall"], ["revise", "Revise"], ["tests", "Tests"], ["words", "Words"], ["progress", "Progress"]];
const UI = { route: "hall", sub: null, session: null, meet: null, result: null, group: "all", words: { q: "", g: 0, c: "all" }, test: { g: 1, size: "exam", exam: true } };
const ICON = {
  hall: '<circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="4.6"/>',
  revise: '<path d="M3 7h18M3 12h18M3 17h18"/><ellipse cx="9" cy="12" rx="3" ry="2.2" fill="currentColor"/>',
  tests: '<rect x="4" y="4" width="16" height="16" rx="2"/><path d="M8 12.5l3 3 5.5-6.5"/>',
  words: '<path d="M3 18l4.5-12h1L13 18M4.8 14h6.4"/><path d="M15 12.5c0-2 5-2.2 5 .3V18M20 14.5c-3-.4-5.2.4-5 2 .2 1.8 3.6 2 5-.3"/>',
  progress: '<path d="M3 20h18M6 20v-5M12 20v-9M18 20V6"/>',
  gear: '<circle cx="12" cy="12" r="3.2"/><path d="M12 2.8v2.6M12 18.6v2.6M2.8 12h2.6M18.6 12h2.6M5.5 5.5l1.8 1.8M16.7 16.7l1.8 1.8M18.5 5.5l-1.8 1.8M7.3 16.7l-1.8 1.8"/>',
  sound: '<path d="M4 10v4h3.5L12 18V6L7.5 10z"/><path d="M15.5 9a4.2 4.2 0 010 6M18 6.5a7.8 7.8 0 010 11"/>',
  voice: '<path d="M4 5.5h16v10.5h-8.5L7 20v-4H4z"/><path d="M8 9.5h8M8 12.5h5"/>'
};
const icon = (k, cls) => `<svg class="ic ${cls || ""}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICON[k]}</svg>`;
const gradeTone = g => `style="--gc:var(--g${g || 1})"`;
const born = h => +(h.years.match(/\d{3,4}/) || [0])[0];
const HALL_SORTED = HALL.slice().sort((a, b) => born(a) - born(b));
const SHORT = { hildegard: "Hildegard", saintgeorges: "Saint-Georges", cschumann: "Clara Schumann", hensel: "Fanny Hensel", mendelssohn: "Felix Mendelssohn", coleridgetaylor: "Coleridge-Taylor", boulanger: "Lili Boulanger" };
const shortName = h => SHORT[h.id] || h.name.split(" ").slice(-1)[0];
/* a composer entry lists words from the marking and words from the note about the piece: tell them apart */
const plainWords = s => s.toLowerCase().replace(/[^\p{L}]+/gu, " ").trim();
const inMarking = (h, w) => !!h.mark && [w.t].concat(w.alt || []).some(n => (" " + plainWords(h.mark) + " ").includes(" " + plainWords(n) + " "));
const markWords = h => (h.words || []).filter(id => inMarking(h, BY_ID[id]));
const noteWords = h => (h.words || []).filter(id => !inMarking(h, BY_ID[id]));
const paperTone = g => g ? gradeTone(g) : 'style="--gc:var(--ink)"';
const secName = sec => sec === "A" ? "Section 6: Terms and Signs" : "Section 7: Music in Context";
const hallToday = () => { const list = HALL_SORTED.filter(h => h.mark); return list[dayNow() % list.length]; };
const fmtDate = t => new Date(t).toLocaleDateString(undefined, { day: "numeric", month: "short", year: "numeric" });

/* ------------------------------ small parts ------------------------------ */
function medalSVG(h, key) {
  const id = `md-${h.id}-${key || "w"}`, n = h.rim.length, fs = n > 17 ? 7.3 : n > 14 ? 8.1 : 8.9, m = h.mono.length;
  return `<svg class="medal-svg" viewBox="0 0 120 120" aria-hidden="true">
    <circle cx="60" cy="60" r="59" fill="url(#brassRim)"/><circle cx="60" cy="60" r="55" fill="url(#brassFace)"/>
    <circle cx="60" cy="60" r="55" fill="none" stroke="#3b2a05" stroke-opacity=".35" stroke-width=".7"/>
    <circle cx="60" cy="60" r="32.5" fill="none" stroke="${ERAS[h.era].tone}" stroke-width="2.4"/><circle cx="60" cy="60" r="29.8" fill="none" stroke="#3b2a05" stroke-opacity=".4" stroke-width=".5"/>
    <path id="${id}-t" d="M17.5 60a42.5 42.5 0 0 1 85 0" fill="none"/><path id="${id}-b" d="M12.8 60a47.2 47.2 0 0 0 94.4 0" fill="none"/>
    <text class="rim" font-size="${fs}"><textPath href="#${id}-t" startOffset="50%" text-anchor="middle">${esc(h.rim)}</textPath></text>
    <text class="rim" font-size="8"><textPath href="#${id}-b" startOffset="50%" text-anchor="middle">${esc(h.years.replace("c. ", "C. "))}</textPath></text>
    <text class="mono" x="60" y="${m > 2 ? 66.5 : m > 1 ? 68 : 70.5}" text-anchor="middle" font-size="${m > 2 ? 18 : m > 1 ? 23 : 30}">${esc(h.mono)}</text></svg>`;
}
const chip = id => { const w = BY_ID[id]; return `<button class="chip" data-act="word" data-id="${id}" ${gradeTone(w.g)}><span class="chip-term" lang="${w.l || "it"}">${esc(w.t)}</span><span class="chip-g">Grade ${w.g}</span></button>`; };
function miniStave(t) {
  return `<div class="stave" role="img" aria-label="${t.fresh} not started, ${t.lines.slice(1).map((n, i) => `${n} on line ${i + 1}`).join(", ")}">` +
    [5, 4, 3, 2, 1].map(b => `<div class="stave-line"><span class="stave-heads">${'<i class="head"></i>'.repeat(Math.min(t.lines[b], 12))}${t.lines[b] > 12 ? `<b class="more">+${t.lines[b] - 12}</b>` : ""}</span><span class="stave-n">${t.lines[b]}</span></div>`).join("") + `</div>`;
}
const lineSay = b => b === 1 ? "asked again today" : `back in ${plural(GAP_DAYS[b], "day")}`;
function hearBtns(w) {
  let o = "";
  if (w.hear) o += `<button class="btn ghost sm" data-act="hear" data-spec="${esc(w.hear)}">${icon("sound")}Hear it</button>`;
  if (!isSign(w) && Store.d.opts.voice && "speechSynthesis" in window) o += `<button class="btn ghost sm" data-act="say" data-id="${w.id}">${icon("voice")}Say it</button>`;
  return o ? `<div class="hear-row">${o}<p class="hear-say" aria-live="polite"></p></div>` : "";
}
const footer = () => `<footer class="foot"><p>${esc(APP.indie)} Word lists follow ABRSM’s Discovering Music Theory workbooks (2020).</p><p><a href="#method">Method and sources</a></p></footer>`;
function gradeTabs(cur, act, withAll) {
  return `<div class="gtabs" role="group" aria-label="Choose a grade">${[1, 2, 3, 4, 5].map(g => `<button class="gtab${cur === g ? " on" : ""}" ${gradeTone(g)} data-act="${act}" data-g="${g}" aria-pressed="${cur === g}"><span class="gtab-k">Grade</span><span class="gtab-n">${g}</span></button>`).join("")}${withAll ? `<button class="gtab all${cur === 0 ? " on" : ""}" data-act="${act}" data-g="0" aria-pressed="${cur === 0}"><span class="gtab-k">Grades</span><span class="gtab-n">1–5</span></button>` : ""}</div>`;
}
const dueBanner = () => { const n = dueIds().length; return n ? `<div class="due"><div><strong>${plural(n, "word")} due today</strong><span>A short mixed review of the words whose turn has come.</span></div><button class="btn" data-act="review">Start today’s review</button></div>` : ""; };

/* ------------------------------- the Hall ------------------------------- */
function viewHall() {
  const h = hallToday(), S = Store.d, started = Object.keys(S.items).length > 0, due = dueIds().length;
  const first = due ? `<button class="btn big" data-act="review">Start today’s review <span class="count">${due} due</span></button>` : `<button class="btn big" data-act="go" data-to="revise">${started ? `Carry on with Grade ${S.grade}` : "Choose a grade to revise"}</button>`;
  return `<section class="hero">
    <div class="hero-copy">
      <h1>${esc(APP.line)}</h1>
      <p class="indie">${esc(APP.indie)}</p>
      <figure class="stand">
        <blockquote class="marking" lang="${h.ml || "it"}">${esc(h.mark)}</blockquote>
        <figcaption>From ${esc(h.piece)}, by ${esc(h.name)} (${esc(h.years)}). It means: ${esc(h.means.charAt(0).toLowerCase() + h.means.slice(1))} The words below are on your list.</figcaption>
        <div class="chips">${markWords(h).map(chip).join("")}</div>
      </figure>
      <div class="actions">${first}<button class="btn ghost big" data-act="go" data-to="${due ? "revise" : "tests"}">${due ? "Revise by grade" : "Take a practice test"}</button></div>
    </div>
    <button class="medal feature" data-act="composer" data-id="${h.id}" aria-label="${esc(h.name)}, ${esc(h.years)}. Open details.">${medalSVG(h, "f")}<span class="medal-cap">Today’s marking comes from ${esc(shortName(h))}</span></button>
  </section>
  <section class="hall">
    <h2>The hall of names</h2>
    <p class="lede">${HALL.length} musicians in order of birth, from the Middle Ages to the twentieth century. ${HALL.filter(x => x.mark).length} of them carry a real marking from their music that uses words from your list. Choose a medal.</p>
    <div class="medals">${HALL_SORTED.map((x, i) => `<button class="medal" style="--i:${i}" data-act="composer" data-id="${x.id}" aria-label="${esc(x.name)}, ${esc(x.years)}. Open details.">${medalSVG(x)}<span class="medal-name">${esc(shortName(x))}</span></button>`).join("")}</div>
    <p class="era-key">Ring colour shows the era each one is usually grouped with: ${Object.values(ERAS).map(e => `<span class="era"><i style="background:${e.tone}"></i>${e.name}</span>`).join("")}</p>
  </section>
  <section class="how">
    <h2>How the revision works</h2>
    <ol class="steps">
      <li><strong>Meet</strong> a few words at a time, with their meaning, a memory hook and, where it helps, the sound.</li>
      <li><strong>Practise</strong> in the exam’s own format. Stuck? Take a hint, or reveal the answer; the word simply comes back later.</li>
      <li><strong>Return</strong> when a word is due. Each time you remember it on a new day it climbs one line of the stave.</li>
    </ol>
  </section>${footer()}`;
}
function composerSheet(h) {
  return `<div class="composer"><div class="composer-top">${medalSVG(h, "d")}<div><h2 id="dlg-title">${esc(h.name)}</h2><p class="meta">${esc(h.years)}. ${esc(h.who)}. ${ERAS[h.era].name} era.</p></div></div>
    ${h.mark ? `<p class="from">${esc(h.piece)}</p><p class="marking sm" lang="${h.ml || "it"}">${esc(h.mark)}</p><p>It means: ${esc(h.means.charAt(0).toLowerCase() + h.means.slice(1))}</p>${markWords(h).length ? `<div class="chips">${markWords(h).map(chip).join("")}</div>` : ""}` : ""}
    <p class="fact">${esc(h.fact)}</p>
    ${h.mark && noteWords(h).length ? `<div class="chips also"><span class="chips-say">Also on your list</span>${noteWords(h).map(chip).join("")}</div>` : ""}
    <p class="src">Source: ${h.src.map(s => s[1] ? `<a href="${esc(s[1])}">${esc(s[0])}</a>` : esc(s[0])).join("; ")}</p>
    <div class="dlg-actions"><button class="btn" data-act="close">Close</button></div></div>`;
}

/* -------------------------------- Revise -------------------------------- */
function viewRevise() {
  const g = Store.d.grade, ws = WORDS.filter(w => w.g === g), t = tally(ws.map(w => w.id)), next = nextLevel(g);
  if (UI.sub === "meet") return viewMeetList(g);
  const signs = ws.filter(isSign).length, groups = [...new Set(ws.filter(w => !isSign(w)).map(w => w.c))];
  const mix = (Store.d.mix || {})[g];
  return `<h1>Revise</h1>${gradeTabs(g, "grade")}${dueBanner()}
  <section class="gpanel" ${gradeTone(g)}>
    <div class="gpanel-head"><div><h2>Grade ${g}</h2><p>${ws.length} new at this grade: ${plural(ws.length - signs, "word")}${signs ? ` and ${plural(signs, "sign")}` : ""}.${g > 1 ? ` The exam can also ask anything from Grade${g > 2 ? "s" : ""} 1${g > 2 ? " to " + (g - 1) : ""}.` : ""}</p></div>
      <div class="gpanel-stave">${miniStave(t)}<p class="tiny">${t.fresh} not started, ${t.secure} secure</p></div></div>
    <div class="pickrow"><label for="group-pick">Practise</label><select id="group-pick" data-change="group"><option value="all">all of Grade ${g}</option>${groups.map(c => `<option value="${c}"${UI.group === c ? " selected" : ""}>${GROUPS[c].name} only</option>`).join("")}${signs ? `<option value="signs"${UI.group === "signs" ? " selected" : ""}>Signs only</option>` : ""}</select></div>
    <ol class="levels">${LEVELS.slice(1).map(L => {
      const p = L.n === 5 ? null : levelProgress(g, L.n);
      const state = L.n === 5 ? (mix ? `Best round: ${Math.round(mix.best * 100)}%. ${plural(mix.n, "round")} played.` : "Not tried yet.") : `${p.done} of ${p.n} done`;
      return `<li class="level${next === L.n ? " next" : ""}"><span class="level-n">${L.n}</span><div class="level-body"><h3>${L.name}${next === L.n ? ' <span class="tag">next up</span>' : ""}</h3><p>${L.say}</p>
        <div class="level-state">${p ? `<span class="meter" aria-hidden="true"><i style="width:${Math.round(p.pct * 100)}%"></i></span>` : ""}<span>${state}</span></div></div>
        <button class="btn${next === L.n ? "" : " ghost"}" data-act="${L.n === 1 ? "meetlist" : "level"}" data-level="${L.n}">${L.n === 1 ? "Choose a set" : "Start"}</button></li>`; }).join("")}</ol>
  </section>${footer()}`;
}
function viewMeetList(g) {
  const sets = meetSets(g); let flagged = false;
  return `<p class="crumb"><button class="link" data-act="sub" data-sub="">Revise, Grade ${g}</button></p><h1>Meet the words</h1>
  <p class="lede">Grade ${g} in ${plural(sets.length, "small set")}. Each set ends with a quick check.</p>
  <ol class="sets" ${gradeTone(g)}>${sets.map((s, i) => { const met = s.ids.filter(id => hasLevel(id, 1)).length, done = met === s.ids.length; const nextUp = !done && !flagged; if (nextUp) flagged = true;
    return `<li class="set${nextUp ? " next" : ""}"><div><h3>${esc(s.name)}${done ? ' <span class="tag ok">met</span>' : nextUp ? ' <span class="tag">next up</span>' : ""}</h3><p class="set-words">${s.ids.map(id => esc(BY_ID[id].t)).join(", ")}</p></div><button class="btn${nextUp ? "" : " ghost"}" data-act="meet" data-set="${i}">${done ? "Meet again" : "Start"}</button></li>`; }).join("")}</ol>${footer()}`;
}
function viewMeet() {
  const M = UI.meet, w = BY_ID[M.ids[M.i]], last = M.i === M.ids.length - 1;
  return `<div class="sess" ${gradeTone(w.g)}><header class="sess-top"><button class="btn quiet" data-act="quit">Exit</button><div class="sess-title">Grade ${w.g}: ${esc(M.name)}</div><div class="sess-count">Word ${M.i + 1} of ${M.ids.length}</div></header>
    <article class="sheet card" tabindex="-1"><p class="card-group">${isSign(w) ? "Sign" : LANGS[w.l || "it"] + " term"}, ${GROUPS[w.c].name.toLowerCase()}: ${GROUPS[w.c].help}</p>
      <div class="card-mark">${symbolsOf(w)}${wordMark(w)}</div>
      ${wordExtras(w)}
      <p class="card-mean">${esc(w.m)}</p>
      ${w.note ? `<p class="card-note">${esc(w.note)}${w.sgNote ? " " + signSVG(w.sgNote, "the sign", "sg-inline") : ""}</p>` : ""}${w.hook ? `<p class="card-hook"><span>Memory hook</span> ${esc(w.hook)}</p>` : ""}
      ${hearBtns(w)}
      <div class="next-row">${M.i ? `<button class="btn ghost" data-act="meetstep" data-d="-1">Back</button>` : ""}<button class="btn" data-act="meetstep" data-d="1">${last ? "Quick check" : "Next word"}</button></div>
    </article></div>`;
}
const symbolsOf = w => isSign(w) ? "" : (w.ab || []).filter(a => ABBR_GLYPH[a]).map(a => dynSVG(ABBR_GLYPH[a], "dy-l", a)).join("");
const wordExtras = w => {
  const bits = [], ab = w.ab || [], plain = ab.filter(a => !ABBR_GLYPH[a]), sym = ab.filter(a => ABBR_GLYPH[a]);
  if (w.alt) bits.push("Also written " + w.alt.map(a => `<i lang="${w.l || "it"}">${esc(a)}</i>`).join(" or "));
  if (plain.length) bits.push("Short form " + plain.map(a => `<i>${esc(a)}</i>`).join(" or "));
  if (sym.length) bits.push(`In a score you see the ${sym.length > 1 ? "symbols" : "symbol"} ${sym.map(a => `<i>${esc(a)}</i>`).join(" or ")}`);
  return bits.length ? `<p class="card-forms">${bits.join(". ")}.</p>` : "";
};

/* ----------------------------- practice rounds ----------------------------- */
function startSession(cfg) {
  UI.session = Object.assign({ i: 0, log: [], answers: [], started: Date.now(), mode: "practice" }, cfg);
  UI.session.cur = freshCur(); UI.result = null; draw();
}
const freshCur = () => ({ hints: 0, gone: [], chosen: null, outcome: null, shown: false, clue: "" });
function barsHTML(S) {
  const n = S.qs.length;
  return `<div class="bars" role="img" aria-label="Question ${S.i + 1} of ${n}">${S.qs.map((q, k) => `<i class="${k < S.i ? "done" : k === S.i ? "now" : ""}"></i>`).join("")}</div>`;
}
function promptHTML(q) {
  const lead = `<p class="q-lead">${esc(q.lead)}</p>`;
  if (!q.prompt) return lead;
  return q.leadFirst ? lead + `<div class="q-prompt">${q.prompt}</div>` : `<div class="q-prompt">${q.prompt}</div>` + lead;
}
function optsHTML(q, cur, locked, examPick) {
  const cls = q.pics ? "opts pics" : q.tf ? "opts two" : q.bars ? "opts four" : q.terms ? "opts terms" : "opts";
  return `<div class="${cls}" role="group" aria-label="Answers">${q.opts.map((o, k) => {
    let st = ""; const gone = cur.gone.includes(k);
    if (locked) st = o.ok ? " right" : (cur.chosen === k ? " wrong" : "");
    else if (examPick === k) st = " picked";
    const mark = locked && o.ok ? "✓" : locked && cur.chosen === k ? "✗" : examPick === k ? "✓" : "";
    return `<button class="opt${st}${gone ? " gone" : ""}" data-act="answer" data-k="${k}" ${locked || gone ? "disabled" : ""} aria-pressed="${examPick === k || cur.chosen === k}"><span class="opt-body">${o.html || esc(o.text)}</span><span class="tick" aria-hidden="true">${mark}</span>${locked && o.ok ? '<span class="vh"> (correct answer)</span>' : ""}</button>`; }).join("")}</div>`;
}
function clueFor(q) {
  const w = q.id && BY_ID[q.id];
  if (q.sub === "ctx") return "Speed words sit above the stave. Loud and quiet markings sit below it. Marks on single notes sit beside the note heads.";
  if (q.sub === "phrase") { const parts = WORDS.filter(x => !isSign(x) && new RegExp("(^|\\s)" + x.t.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + "(\\s|$)").test(q.text.replace(" means:", ""))); const p = parts.sort((a, b) => b.t.length - a.t.length)[0]; return p ? `One part of it: ${p.t} means ${p.m}.` : "Translate one word at a time."; }
  if (q.sub === "order") { const o = q.opts.find(x => !x.ok && x.of); return o ? `${BY_ID[o.of].t} means ${BY_ID[o.of].m}.` : ""; }
  if (!w) return "";
  if (q.sub === "rev" || q.sub === "abbr" || q.sub === "sim") return isSign(w) ? `Think about ${GROUPS[w.c].help}.` : `The answer is ${an(LANGS[w.l || "it"])} term that begins with “${w.t.charAt(0)}”.`;
  if (w.c === "orn") return "Look at the shape: a wavy line, a curl, or a small extra note?";
  return isSign(w) ? `This sign is about ${GROUPS[w.c].help}.` : `${cap(an(LANGS[w.l || "it"]))} term from the ${GROUPS[w.c].name.toLowerCase()} group: ${GROUPS[w.c].help}.`;
}
const maskAnswer = s => s.split(" ").map(x => x.charAt(0) + "…").join(" ");
function feedbackHTML(q, cur) {
  if (!cur.outcome) return cur.clue ? `<div class="clue"><strong>Hint</strong> ${esc(cur.clue)}</div>` : "";
  const good = cur.outcome === "right" || cur.outcome === "helped";
  const head = cur.outcome === "right" ? "Correct" : cur.outcome === "helped" ? "Correct, with a hint" : cur.outcome === "revealed" ? "Here is the answer" : "Not quite";
  let extra = "";
  if (cur.outcome === "wrong" && cur.chosen != null) { const o = q.opts[cur.chosen], x = o && o.of && BY_ID[o.of]; if (x && x.id !== q.id) extra = q.sub === "fwd" || (q.sub === "ctx" && !q.tf && !q.bars) ? `“${esc(o.text)}” is what <b>${esc(x.t)}</b> means.` : (q.sub === "rev" || q.sub === "abbr" || q.sub === "sim") && !isSign(x) ? `<b>${esc(x.t)}</b> means ${esc(x.m)}.` : ""; }
  const w = q.id && BY_ID[q.id];
  const later = !good && UI.session.requeue ? `<p class="later">This one will come back later in the round, and again tomorrow.</p>` : "";
  return `<div class="fb ${good ? "good" : cur.outcome === "revealed" ? "shown" : "bad"}"><p class="fb-head"><span class="fb-ic" aria-hidden="true">${good ? "✓" : cur.outcome === "revealed" ? "→" : "✗"}</span>${head}</p><p>${q.why || ""} ${extra}</p>${later}${w ? hearBtns(w) : ""}</div>`;
}
function viewSession() {
  const S = UI.session, q = S.qs[S.i], cur = S.cur, exam = S.mode === "exam", locked = !!cur.outcome;
  const top = `<header class="sess-top"><button class="btn quiet" data-act="quit">Exit</button><div class="sess-title">${esc(S.title)}</div><div class="sess-count">${q.again ? "Second try" : `Question ${S.qs.slice(0, S.i + 1).filter(x => !x.again).length} of ${S.qs.filter(x => !x.again).length}`}</div>${barsHTML(S)}</header>`;
  const sec = q.sec ? `<p class="sec">${secName(q.sec)}</p>` : "", tone = S.paper ? paperTone(S.paper.g) : gradeTone(S.g);
  const melody = q.plan ? melodySVG(q.plan) : "";
  if (exam) {
    const pick = S.answers[S.i]; const lastQ = S.i === S.qs.length - 1;
    return `<div class="sess exam" ${tone}>${top}<article class="sheet q" tabindex="-1">${sec}${melody}${q.tf ? "" : `<p class="tickline">Tick one box.</p>`}${promptHTML(q)}${optsHTML(q, freshCur(), false, pick)}
      <div class="next-row">${S.i ? `<button class="btn ghost" data-act="examstep" data-d="-1">Back</button>` : ""}<button class="btn" data-act="${lastQ ? "finish" : "examstep"}" data-d="1">${lastQ ? "Finish paper" : "Next"}</button></div>
      <nav class="palette" aria-label="Jump to a question">${S.qs.map((x, k) => `<button class="pal${k === S.i ? " now" : ""}${S.answers[k] != null ? " set" : ""}" data-act="examjump" data-k="${k}" aria-label="Question ${k + 1}${S.answers[k] != null ? ", answered" : ""}">${k + 1}</button>`).join("")}</nav></article></div>`;
  }
  if (q.sub === "recall") {
    return `<div class="sess" ${tone}>${top}<article class="sheet q" tabindex="-1">${promptHTML(q)}
      ${cur.shown ? `<p class="recall-answer">${esc(q.answer)}</p><p class="recall-why">${q.why}</p>${hearBtns(BY_ID[q.id])}
        ${cur.outcome ? `<div class="next-row"><button class="btn" data-act="next">${S.i === S.qs.length - 1 ? "Finish" : "Next"}</button></div>` : `<p class="q-lead">Did you know it?</p><div class="selfmark"><button class="btn good" data-act="self" data-o="right">I knew it</button><button class="btn ghost" data-act="self" data-o="helped">Nearly</button><button class="btn ghost" data-act="self" data-o="wrong">Not yet</button></div>`}`
      : `${cur.clue ? `<div class="clue"><strong>Hint</strong> ${esc(cur.clue)}</div>` : ""}<p class="recall-think">Say the meaning to yourself, then check.</p><div class="help-row"><button class="btn" data-act="show">Show the answer</button><button class="btn ghost" data-act="hint" ${cur.hints >= 2 ? "disabled" : ""}>Hint</button></div>`}
    </article></div>`;
  }
  const canHint = S.help !== false && !locked && cur.hints < (q.tf || q.opts.length < 4 ? 1 : 2);
  return `<div class="sess" ${tone}>${top}<article class="sheet q" tabindex="-1">${sec}${melody}${promptHTML(q)}${optsHTML(q, cur, locked)}
    ${locked ? "" : S.help === false ? "" : `<div class="help-row"><span>Stuck?</span><button class="btn ghost sm" data-act="hint" ${canHint ? "" : "disabled"}>Hint</button><button class="btn ghost sm" data-act="reveal">Reveal the answer</button></div>`}
    <div aria-live="polite">${feedbackHTML(q, cur)}</div>
    ${locked ? `<div class="next-row"><button class="btn" data-act="next">${S.i === S.qs.length - 1 ? "Finish" : "Next"}</button></div>` : ""}
  </article></div>`;
}
function settle(outcome, chosen) {
  const S = UI.session, q = S.qs[S.i], cur = S.cur; if (cur.outcome) return;
  cur.outcome = outcome; cur.chosen = chosen == null ? null : chosen;
  if (q.id) mark(q.id, outcome, S.level || 0);
  S.log.push({ q, outcome, chosen: cur.chosen, again: !!q.again });
  if (S.requeue && (outcome === "wrong" || outcome === "revealed") && (q.tries || 0) < 2) {
    const w = q.id && BY_ID[q.id]; let copy;
    if (w && q.sub === "recall") copy = qRecall(w); else if (w && (q.sub === "fwd" || q.sub === "rev" || q.sub === "abbr")) copy = qForward(w, WORDS.filter(x => x.g <= Math.max(w.g, S.g || 1)));
    else copy = Object.assign({}, q, { opts: q.tf || q.bars ? q.opts : shuffle(q.opts) });
    copy.again = true; copy.tries = (q.tries || 0) + 1; copy.sec = q.sec;
    S.qs.splice(Math.min(S.i + 4, S.qs.length), 0, copy);
  }
  Store.save(); Sound.fx(outcome === "right" || outcome === "helped" ? "good" : "bad"); draw(true);
}
function finishRound() {
  const S = UI.session, firsts = S.log.filter(x => !x.again), right = firsts.filter(x => x.outcome === "right").length;
  const missed = [...new Set(S.log.filter(x => (x.outcome === "wrong" || x.outcome === "revealed") && x.q.id).map(x => x.q.id))];
  if (S.kind === "mixed") { const D = Store.d; D.mix = D.mix || {}; const m = D.mix[S.g] || { best: 0, n: 0 }; m.n++; m.best = Math.max(m.best, firsts.length ? right / firsts.length : 0); D.mix[S.g] = m; }
  Store.save();
  if (S.kind === "test") return finishPaper(S.log.map(x => ({ q: x.q, ok: x.outcome === "right", pick: x.chosen, revealed: x.outcome === "revealed" || x.outcome === "helped" })));
  UI.result = { type: "round", S, right, n: firsts.length, missed, helped: firsts.filter(x => x.outcome === "helped").length };
  UI.session = null; Sound.fx("done"); draw();
}
function viewRoundResult() {
  const R = UI.result, S = R.S, ids = [...new Set(S.log.map(x => x.q.id).filter(Boolean))];
  const link = HALL_SORTED.filter(h => markWords(h).some(id => ids.includes(id))); const h = link.length ? pick(link) : null;
  const hw = h ? BY_ID[markWords(h).find(id => ids.includes(id))] : null;
  const lp = S.level >= 2 && S.level <= 4 ? levelProgress(S.g, S.level) : null;
  return `<div class="result" ${gradeTone(S.g)}><h1>Round finished</h1>
    <p class="score"><strong>${R.right}</strong> of ${R.n} right first time${R.helped ? `, ${R.helped} more with a hint` : ""}.</p>
    ${lp ? `<p>Level ${S.level}, ${esc(LEVELS[S.level].name.toLowerCase())}: ${lp.done} of ${lp.n} Grade ${S.g} words done.</p>` : ""}
    ${R.missed.length ? `<h2>Look at these again</h2><table class="tbl"><tbody>${R.missed.map(id => { const w = BY_ID[id]; return `<tr><th scope="row"><button class="link" data-act="word" data-id="${id}">${w.dy ? dynSVG(w.dy, "dy-inline", w.ab[0]) + " " : ""}${isSign(w) ? esc(cap(w.t)) : `<span lang="${w.l || "it"}" class="term-inline">${esc(w.t)}</span>`}</button></th><td>${esc(w.m)}</td></tr>`; }).join("")}</tbody></table><p class="tiny">They went back to the bottom of the stave, so they will be asked again soon.</p>` : `<p>Nothing missed. Words you answered without help have moved up the stave.</p>`}
    ${h ? `<aside class="incontext"><button class="medal sm" data-act="composer" data-id="${h.id}" aria-label="${esc(h.name)}. Open details.">${medalSVG(h, "r")}</button><p>You practised <b lang="${hw.l || "it"}">${esc(hw.t)}</b>. ${esc(h.name)} used it: <span class="marking xs" lang="${h.ml || "it"}">${esc(h.mark)}</span>, in ${esc(h.piece)}.</p></aside>` : ""}
    <div class="actions"><button class="btn" data-act="again">Another round</button><button class="btn ghost" data-act="back">Back to ${S.kind === "review" || S.kind === "custom" ? "Revise" : "Grade " + S.g}</button></div></div>`;
}

/* --------------------------------- Tests --------------------------------- */
const paperMarks = (g, size) => !g ? (size === "full" ? 30 : 15) : size === "full" ? 25 : g <= 3 ? 8 : 10;
const paperName = (g, size) => `${g ? "Grade " + g : "Grades 1 to 5"}, ${size === "full" ? "full words paper" : g ? "exam-size paper" : "short paper"}`;
function viewTests() {
  const T = UI.test, hist = Store.d.tests.slice().reverse().slice(0, 8);
  return `<h1>Practice tests</h1><p class="lede">Each paper copies the way the real exam asks about words: tick one box out of four, true or false, and questions on a melody with markings. Grade papers also draw on earlier grades, as the exam does.</p>
  ${gradeTabs(T.g, "testgrade", true)}
  <section class="gpanel" ${paperTone(T.g)}>
    <fieldset class="choice"><legend>Length</legend>
      <label class="radio"><input type="radio" name="size" value="exam" ${T.size === "exam" ? "checked" : ""} data-change="testsize"><span><strong>${T.g ? "Exam size" : "Short paper"}: ${paperMarks(T.g, "exam")} marks</strong><em>${T.g ? (T.g <= 3 ? "Five terms and signs, as in Section 6, plus three questions on a melody." : "Three meanings, a similar meaning, an ornament and two true or false statements, plus three questions on a melody.") : "Two words from each grade, plus five questions on a melody."}</em></span></label>
      <label class="radio"><input type="radio" name="size" value="full" ${T.size === "full" ? "checked" : ""} data-change="testsize"><span><strong>Full words paper: ${paperMarks(T.g, "full")} marks</strong><em>${T.g ? "The same question types, with more of them: a wider sample of the words." : "Five questions from each grade, plus five on a melody."}</em></span></label>
    </fieldset>
    <label class="check"><input type="checkbox" id="exam-cond" ${T.exam ? "checked" : ""} data-change="testexam"><span><strong>Exam conditions</strong><em>No hints, and answers only at the end. Untick to allow hints and Reveal; a question answered with help scores nothing.</em></span></label>
    <div class="actions"><button class="btn big" data-act="paper">Start the paper</button></div>
  </section>
  <h2>Where words count in the real exam</h2>
  <div class="scroll"><table class="tbl"><thead><tr><th scope="col">Grade</th><th scope="col">Time allowed</th><th scope="col">Section 6</th><th scope="col">Marks</th><th scope="col">How words are asked</th><th scope="col">Section 7, Music in Context</th></tr></thead><tbody>
  ${EXAM.rows.map(r => `<tr><th scope="row">${r.g}</th><td>${r.time}</td><td>${r.s6}</td><td class="num">${r.s6m}</td><td>${r.words}</td><td class="num">${r.s7m} marks</td></tr>`).join("")}</tbody></table></div>
  <p class="tiny">The whole paper is marked out of ${EXAM.total}: ${EXAM.pass} to pass, ${EXAM.merit} for merit, ${EXAM.distinction} for distinction. Section 7 also asks about notes, keys and rhythm; its questions on markings are the ones practised here. Sources are listed under Method.</p>
  ${hist.length ? `<h2>Your papers</h2><div class="scroll"><table class="tbl"><thead><tr><th scope="col">Date</th><th scope="col">Paper</th><th scope="col">Score</th><th scope="col">Standard</th></tr></thead><tbody>${hist.map(x => `<tr><td>${fmtDate(x.t)}</td><td>${paperName(x.g, x.size)}${x.exam ? "" : " (with help allowed)"}</td><td class="num">${x.score} / ${x.total}</td><td>${band(x.score, x.total).name}</td></tr>`).join("")}</tbody></table></div>` : ""}${footer()}`;
}
function finishPaper(rows) {
  const S = UI.session, score = rows.filter(r => r.ok).length, total = rows.length;
  if (S.mode === "exam") rows.forEach(r => { if (r.q.id) mark(r.q.id, r.ok ? "right" : "wrong", 0); });
  Store.d.tests.push({ t: Date.now(), g: S.paper.g, size: S.paper.size, score, total, exam: S.mode === "exam" }); Store.d.tests = Store.d.tests.slice(-40); Store.save();
  UI.result = { type: "paper", rows, score, total, paper: S.paper, exam: S.mode === "exam", secs: Math.round((Date.now() - S.started) / 1000) };
  UI.session = null; Sound.fx("done"); draw();
}
function viewPaperResult() {
  const R = UI.result, b = band(R.score, R.total), pct = Math.round(R.score / R.total * 100);
  const byG = {}; R.rows.forEach(r => { const g = r.q.g || 0; byG[g] = byG[g] || [0, 0]; byG[g][1]++; if (r.ok) byG[g][0]++; });
  const missed = [...new Set(R.rows.filter(r => !r.ok && r.q.id).map(r => r.q.id))];
  const mins = Math.floor(R.secs / 60), secs = R.secs % 60;
  return `<div class="result" ${paperTone(R.paper.g)}><h1>Paper marked</h1><p class="papername">${esc(cap(paperName(R.paper.g, R.paper.size)))}${R.exam ? "" : ", with help allowed"}</p>
    <div class="scorebox band-${b.key}"><p class="bigscore"><strong>${R.score}</strong><span>out of ${R.total}</span></p><div><p class="bandname">${b.name}</p><p>${pct}% correct in ${mins ? plural(mins, "minute") + " " : ""}${plural(secs, "second")}.</p><p class="tiny">The real boundaries are ${EXAM.pass}, ${EXAM.merit} and ${EXAM.distinction} out of ${EXAM.total} for the whole paper. This band applies the same proportions to words alone, so read it as a guide, not a prediction.</p></div></div>
    <h2>Where the marks came from</h2><div class="scroll"><table class="tbl narrow"><thead><tr><th scope="col">Part of the paper</th><th scope="col">Correct</th><th scope="col">Asked</th></tr></thead><tbody>
      ${["A", "B"].map(sec => { const rs = R.rows.filter(r => r.q.sec === sec); return rs.length ? `<tr><th scope="row">${secName(sec)}</th><td class="num">${rs.filter(r => r.ok).length}</td><td class="num">${rs.length}</td></tr>` : ""; }).join("")}
      ${Object.keys(byG).sort().map(g => `<tr><th scope="row">Words new at Grade ${g}</th><td class="num">${byG[g][0]}</td><td class="num">${byG[g][1]}</td></tr>`).join("")}</tbody></table></div>
    <div class="actions">${missed.length ? `<button class="btn" data-act="practisemissed">Practise the ${plural(missed.length, "word")} you missed</button>` : ""}<button class="btn ghost" data-act="go" data-to="tests">Back to tests</button></div>
    <h2>Every question</h2><ol class="review">${R.rows.map((r, k) => { const right = r.q.opts.find(o => o.ok), mine = r.pick != null ? r.q.opts[r.pick] : null; const showPlan = r.q.plan && (k === 0 || R.rows[k - 1].q.plan !== r.q.plan);
      return `<li class="${r.ok ? "ok" : "no"}">${showPlan ? melodySVG(r.q.plan) : ""}<p class="rv-q"><span class="rv-ic" aria-hidden="true">${r.ok ? "✓" : "✗"}</span>${esc(r.q.text)}</p><p class="rv-a">${r.ok ? `Your answer: <b>${esc(right.text)}</b>` : `${mine ? `Your answer: ${esc(mine.text)}. ` : r.revealed ? "Answer revealed. " : "No answer. "}Correct answer: <b>${esc(right.text)}</b>`}</p>${r.ok ? "" : `<p class="rv-why">${r.q.why || ""}</p>`}</li>`; }).join("")}</ol></div>`;
}

/* --------------------------------- Words --------------------------------- */
function wordRows() {
  const F = UI.words, q = F.q.trim().toLowerCase();
  return WORDS.filter(w => (!F.g || w.g === F.g) && (F.c === "all" || (F.c === "signs" ? isSign(w) : F.c === "fr" || F.c === "de" ? w.l === F.c : w.c === F.c)) &&
    (!q || [w.t, w.m, (w.alt || []).join(" "), (w.ab || []).join(" ")].join(" ").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").includes(q.normalize("NFD").replace(/[̀-ͯ]/g, ""))));
}
function wordTable() {
  const rows = wordRows();
  return rows.length ? `<table class="tbl words"><thead><tr><th scope="col">Word or sign</th><th scope="col">Meaning</th><th scope="col">Grade</th><th scope="col" class="col-x">Group</th><th scope="col" class="col-x">Stave</th></tr></thead><tbody>${rows.map(w => { const s = st(w.id);
    return `<tr><th scope="row"><button class="link wordlink" data-act="word" data-id="${w.id}">${isSign(w) ? signSVG(w.sg, w.t, "sg-xs") + `<span>${esc(w.t)}</span>` : (w.dy ? dynSVG(w.dy, "dy-inline", w.ab[0]) : "") + `<span class="term-inline" lang="${w.l || "it"}">${esc(w.t)}</span>`}</button></th><td>${esc(w.m)}</td><td class="num"><span class="gdot" ${gradeTone(w.g)}>${w.g}</span></td><td class="col-x">${GROUPS[w.c].name}${w.l && w.l !== "it" ? ", " + LANGS[w.l] : ""}</td><td class="col-x nowrap">${s.b ? `line ${s.b}` : `<span class="muted">not started</span>`}</td></tr>`; }).join("")}</tbody></table>` : `<p class="empty">No word matches. Clear the search box or choose “All groups”.</p>`;
}
function viewWords() {
  const F = UI.words;
  return `<h1>Words</h1><p class="lede">All ${WORDS.length} terms and signs for Grades 1 to 5, with the meanings the exam uses. Choose one for its memory hook and sound.</p>
  <div class="filters"><label class="search"><span class="vh">Search words and meanings</span><input type="search" id="word-q" placeholder="Search a word or a meaning" value="${esc(F.q)}" data-input="wordq" autocomplete="off"></label>
    <label><span class="vh">Grade</span><select id="word-g" data-change="wordg"><option value="0">All grades</option>${[1, 2, 3, 4, 5].map(g => `<option value="${g}"${F.g === g ? " selected" : ""}>Grade ${g}</option>`).join("")}</select></label>
    <label><span class="vh">Group</span><select id="word-c" data-change="wordc"><option value="all">All groups</option>${Object.keys(GROUPS).map(c => `<option value="${c}"${F.c === c ? " selected" : ""}>${GROUPS[c].name}</option>`).join("")}<option value="signs"${F.c === "signs" ? " selected" : ""}>Signs</option><option value="fr"${F.c === "fr" ? " selected" : ""}>French terms</option><option value="de"${F.c === "de" ? " selected" : ""}>German terms</option></select></label></div>
  <p class="tiny" id="word-count" aria-live="polite">${plural(wordRows().length, "entry", "entries")}</p><div class="scroll" id="word-table">${wordTable()}</div>${footer()}`;
}
function wordSheet(w) {
  const s = st(w.id), t = dayNow(), used = HALL_SORTED.filter(h => h.mark && h.words.includes(w.id)), inM = used.filter(h => inMarking(h, w)), inN = used.filter(h => !inMarking(h, w));
  const who = h => `<button class="link" data-act="composer" data-id="${h.id}">${esc(shortName(h))}</button>`, andList = a => a.length < 2 ? a.join("") : a.slice(0, -1).join(", ") + " and " + a[a.length - 1];
  const when = !s.b ? "Not started yet." : `On line ${s.b} of your stave. ${s.d <= t ? "Due now." : `Due again in ${plural(s.d - t, "day")}.`}`;
  return `<div class="wordsheet" ${gradeTone(w.g)}><p class="card-group">Grade ${w.g}. ${isSign(w) ? "Sign" : LANGS[w.l || "it"] + " term"}, ${GROUPS[w.c].name.toLowerCase()}.</p>
    <div class="card-mark">${symbolsOf(w)}${wordMark(w)}</div><h2 id="dlg-title" class="vh">${esc(w.t)}</h2>${wordExtras(w)}
    <p class="card-mean">${esc(w.m)}</p>${w.note ? `<p class="card-note">${esc(w.note)}${w.sgNote ? " " + signSVG(w.sgNote, "the sign", "sg-inline") : ""}</p>` : ""}${w.hook ? `<p class="card-hook"><span>Memory hook</span> ${esc(w.hook)}</p>` : ""}
    ${hearBtns(w)}
    ${used.length ? `<p class="used">In the hall: ${inM.map(h => `${who(h)} wrote <i lang="${h.ml || "it"}">${esc(h.mark)}</i>`).join("; ")}${inM.length ? "." : ""}${inN.length ? `${inM.length ? " It also comes" : "it comes"} up in the note on ${andList(inN.map(who))}.` : ""}</p>` : ""}
    <p class="tiny">${when}</p><div class="dlg-actions"><button class="btn" data-act="close">Close</button></div></div>`;
}

/* -------------------------------- Progress -------------------------------- */
function viewProgress() {
  const all = tally(WORDS.map(w => w.id)), D = Store.d, t = dayNow();
  const tricky = WORDS.filter(w => st(w.id).w > 0).sort((a, b) => st(b.id).w - st(a.id).w).slice(0, 8);
  const days = []; for (let i = 13; i >= 0; i--) days.push(D.days[t - i] || 0); const active = days.filter(Boolean).length;
  const hist = D.tests.slice().reverse().slice(0, 10);
  return `<h1>Progress</h1>
  ${Store.works ? "" : `<p class="warn">This browser view is not letting the app save. Your progress will last only until the page closes. Copy a progress code below to keep it.</p>`}
  <section class="bigstave"><h2>Your stave</h2><p class="lede">Every word you remember on a new day climbs one line. Miss it, or reveal it, and it drops to line 1 to be learnt again. Lines ${SECURE_LINE} and 5 count as secure.</p>
    <div class="stave big" role="img" aria-label="Words on each line of the stave">${[5, 4, 3, 2, 1].map(b => `<div class="stave-line"><span class="stave-label">Line ${b}<em>${lineSay(b)}</em></span><span class="stave-heads">${'<i class="head"></i>'.repeat(Math.min(all.lines[b], 30))}${all.lines[b] > 30 ? `<b class="more">+${all.lines[b] - 30}</b>` : ""}</span><span class="stave-n">${all.lines[b]}</span></div>`).join("")}</div>
    <p class="below">Below the stave, not started yet: <strong>${all.fresh}</strong> of ${all.n}. Due today: <strong>${all.due}</strong>.</p>${all.due ? `<div class="actions"><button class="btn" data-act="review">Start today’s review</button></div>` : ""}</section>
  <h2>By grade</h2><div class="scroll"><table class="tbl"><thead><tr><th scope="col">Grade</th><th scope="col">Words and signs</th><th scope="col">Not started</th><th scope="col">Learning</th><th scope="col">Secure</th><th scope="col">Due today</th></tr></thead><tbody>
  ${[1, 2, 3, 4, 5].map(g => { const x = tally(idsOfGrade(g)); return `<tr><th scope="row"><span class="gdot" ${gradeTone(g)}>${g}</span></th><td class="num">${x.n}</td><td class="num">${x.fresh}</td><td class="num">${x.n - x.fresh - x.secure}</td><td class="num">${x.secure}</td><td class="num">${x.due}</td></tr>`; }).join("")}</tbody></table></div>
  <h2>Last 14 days</h2><div class="days" role="img" aria-label="Practised on ${active} of the last 14 days">${days.map((n, i) => `<i class="${n ? "on" : ""}" title="${n ? plural(n, "answer") : "no practice"}"></i>`).join("")}</div><p class="tiny">You practised on ${active} of the last 14 days. Short and often suits spacing better than one long sitting.</p>
  ${tricky.length ? `<h2>Trickiest so far</h2><div class="scroll"><table class="tbl"><thead><tr><th scope="col">Word or sign</th><th scope="col">Meaning</th><th scope="col">Misses</th></tr></thead><tbody>${tricky.map(w => `<tr><th scope="row"><button class="link" data-act="word" data-id="${w.id}">${isSign(w) ? esc(cap(w.t)) : `<span class="term-inline" lang="${w.l || "it"}">${esc(w.t)}</span>`}</button></th><td>${esc(w.m)}</td><td class="num">${st(w.id).w}</td></tr>`).join("")}</tbody></table></div><div class="actions"><button class="btn ghost" data-act="tricky">${tricky.length === 1 ? "Practise this one" : `Practise these ${tricky.length}`}</button></div>` : ""}
  ${hist.length ? `<h2>Papers</h2><div class="scroll"><table class="tbl"><thead><tr><th scope="col">Date</th><th scope="col">Paper</th><th scope="col">Score</th><th scope="col">Standard</th></tr></thead><tbody>${hist.map(x => `<tr><td>${fmtDate(x.t)}</td><td>${paperName(x.g, x.size)}${x.exam ? "" : " (with help allowed)"}</td><td class="num">${x.score} / ${x.total}</td><td>${band(x.score, x.total).name}</td></tr>`).join("")}</tbody></table></div>` : ""}
  <section class="backup"><h2>Keep or move your progress</h2><p>Progress is stored in this browser on this device only. Nothing is sent anywhere. Clearing the browser’s data clears it, so copy a progress code now and then, or to move to another device.</p>
    <div class="actions"><button class="btn ghost" data-act="copycode">Copy my progress code</button><button class="btn ghost" data-act="pastecode">Restore from a code</button><button class="btn quiet danger" data-act="askreset">Reset all progress</button></div><p class="tiny" id="backup-say" aria-live="polite"></p></section>${footer()}`;
}

/* --------------------------------- Method --------------------------------- */
function viewMethod() {
  const link = (t, u) => u ? `<a href="${esc(u)}">${esc(t)}</a>` : esc(t);
  const EV_COLS = ["Idea", "Where you may have met it", "Evidence", "In this app", "Limits"], APP_COLS = ["App", "What it does", "What the evidence shows"];
  return `<h1>Method and sources</h1>
  <p class="lede">${esc(APP.name)} is a revision app for the terms and signs in ABRSM Music Theory, Grades 1 to 5. It is independent: not made, checked or endorsed by ABRSM.</p>
  <h2>What it borrows, and the evidence</h2><p>Each idea below comes from published research on learning. None of it promises a mark: results depend on regular use.</p>
  <table class="tbl stack five" role="table"><thead role="rowgroup"><tr role="row">${EV_COLS.map(c => `<th scope="col" role="columnheader">${c}</th>`).join("")}</tr></thead><tbody role="rowgroup">${EVIDENCE.map(e => `<tr role="row"><th scope="row" role="rowheader">${esc(e.idea)}</th>${[e.seen, e.ev, e.here, e.limit].map((x, k) => `<td role="cell" data-th="${EV_COLS[k + 1]}">${esc(x)}</td>`).join("")}</tr>`).join("")}</tbody></table>
  <h2>Existing apps, and what has been shown</h2>
  <table class="tbl stack three" role="table"><thead role="rowgroup"><tr role="row">${APP_COLS.map(c => `<th scope="col" role="columnheader">${c}</th>`).join("")}</tr></thead><tbody role="rowgroup">${APPS.map(a => `<tr role="row"><th scope="row" role="rowheader">${link(a.name, a.url)}</th><td role="cell" data-th="${APP_COLS[1]}">${esc(a.what)}</td><td role="cell" data-th="${APP_COLS[2]}">${esc(a.proof)}</td></tr>`).join("")}</tbody></table>
  <h2>The stave, line by line</h2>
  <div class="scroll"><table class="tbl narrow"><thead><tr><th scope="col">Line</th><th scope="col">How a word gets there</th><th scope="col">When it is asked again</th></tr></thead><tbody>
    <tr><th scope="row">1</th><td>Just met, missed, or revealed</td><td>the same day</td></tr>${[2, 3, 4, 5].map(b => `<tr><th scope="row">${b}</th><td>Remembered without help on ${b - 1} separate ${b - 1 === 1 ? "day" : "days"}</td><td>after ${plural(GAP_DAYS[b], "day")}</td></tr>`).join("")}</tbody></table></div>
  <p class="tiny">A hint keeps a word on its line. A word already on line 5 returns every ${GAP_TOP} days. Practising a word before it is due is allowed and does no harm; it just does not move the word up.</p>
  <h2>Honest limits</h2>
  <ul class="plain"><li>Terms and signs are one section of the paper: ${EXAM.rows[0].s6m} marks out of ${EXAM.total} at Grades 1 to 3, and part of ${EXAM.rows[4].s6m} at Grades 4 and 5. This app does not cover rhythm, pitch, keys, intervals or chords.</li>
    <li>Instrument facts (families, clefs, reeds, transposing) and written-out ornaments from Grades 4 and 5 are not included yet.</li>
    <li>Sound demonstrations are simple illustrations made in the browser. Tempo and dynamic words have no fixed numbers.</li>
    <li>Check the current syllabus on abrsm.org before an exam: ABRSM can change it.</li></ul>
  <h2>Sources</h2>${SOURCES.map(sec => `<h3>${esc(sec[0])}</h3><ul class="plain">${sec[1].map(s => `<li>${s[1] ? link(s[0], s[1]) : esc(s[0])}</li>`).join("")}</ul>`).join("")}
  <h3>The hall</h3><p>Each medal names its own source. Dates and markings were checked against Wikipedia, the International Music Score Library Project and the ABRSM Grade 5 workbook.</p>${footer()}`;
}

/* --------------------------------- dialogs --------------------------------- */
function openDialog(html, wide) {
  const d = $("#dlg"); d.className = wide ? "wide" : ""; $("#dlg-body").innerHTML = html;
  if (!d.open) { try { d.showModal(); } catch (e) { d.setAttribute("open", ""); } }
  const f = $("#dlg-body [data-act='close'], #dlg-body button"); if (f) f.focus();
}
function closeDialog() { const d = $("#dlg"); Sound.stop(); if (d.open) { try { d.close(); } catch (e) { d.removeAttribute("open"); } } }
function optionsSheet() {
  const o = Store.d.opts;
  return `<h2 id="dlg-title">Options</h2>
    <fieldset class="choice three"><legend>Questions in a round</legend>${[5, 10, 15].map(n => `<label class="radio inline"><input type="radio" name="len" value="${n}" ${o.len === n ? "checked" : ""} data-change="optlen"><span><strong>${n}</strong></span></label>`).join("")}</fieldset>
    <label class="check"><input type="checkbox" ${o.sfx ? "checked" : ""} data-change="optsfx"><span><strong>Answer sounds</strong><em>A soft tone for right and wrong answers.</em></span></label>
    <label class="check"><input type="checkbox" ${o.voice ? "checked" : ""} data-change="optvoice"><span><strong>“Say it” button</strong><em>Uses a voice already stored on this device, if it has one for that language.</em></span></label>
    <div class="dlg-actions"><button class="btn" data-act="close">Done</button></div>`;
}
function confirmSheet(title, text, yes, act) {
  return `<h2 id="dlg-title">${esc(title)}</h2><p>${esc(text)}</p><div class="dlg-actions"><button class="btn ghost" data-act="close">Cancel</button><button class="btn" data-act="${act}">${esc(yes)}</button></div>`;
}
