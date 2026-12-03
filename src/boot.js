/* ==========================================================================
   11. WIRING: drawing the current screen, and what each button does
   ========================================================================== */
/* tell the reader when the melody is wider than the screen and can be slid sideways */
function flagScroll() { $$(".melody-wrap").forEach(el => el.parentNode.classList.toggle("can-scroll", el.scrollWidth > el.clientWidth + 2)); }
function draw(keep) {
  const m = $("#main"); let html;
  if (UI.session) html = viewSession();
  else if (UI.meet) html = viewMeet();
  else if (UI.result) html = UI.result.type === "paper" ? viewPaperResult() : viewRoundResult();
  else html = ({ hall: viewHall, revise: viewRevise, tests: viewTests, words: viewWords, progress: viewProgress, method: viewMethod })[UI.route]();
  m.innerHTML = html; flagScroll();
  document.body.classList.toggle("in-session", !!(UI.session || UI.meet));
  $$("[data-nav]").forEach(a => { const on = a.dataset.nav === UI.route && !UI.session && !UI.meet; a.classList.toggle("on", on); if (on) a.setAttribute("aria-current", "page"); else a.removeAttribute("aria-current"); });
  if (keep) { const n = $("#main [data-act='next']"); if (n) n.focus({ preventScroll: true }); return; }
  window.scrollTo(0, 0);
  const f = $("#main .sheet, #main h1"); if (f) { f.setAttribute("tabindex", "-1"); f.focus({ preventScroll: true }); }
}
function go(to) { if (location.hash === "#" + to) setRoute(); else location.hash = to; }
function setRoute() {
  let r = location.hash.replace("#", ""); if (!ROUTES.includes(r)) r = "hall";
  UI.route = r; UI.sub = null; UI.result = null; UI.session = null; UI.meet = null; Sound.stop(); draw();
}
const roundLen = () => Store.d.opts.len;
function startLevel(g, L) {
  const qs = buildLevel(g, L, roundLen(), UI.group);
  if (!qs.length) return;
  startSession({ title: `Grade ${g}: ${LEVELS[L].name.toLowerCase()}`, g, level: L, qs, kind: L === 5 ? "mixed" : "level", requeue: true, redo: () => startLevel(g, L) });
}
function startReview() {
  const qs = buildReview(roundLen()); if (!qs.length) return go("revise");
  startSession({ title: "Today’s review", g: Store.d.grade, level: 0, qs, kind: "review", requeue: true, redo: () => (dueIds().length ? startReview() : go("revise")) });
}
function startCustom(ids, title) {
  if (!ids.length) return;
  startSession({ title, g: Store.d.grade, level: 0, qs: shuffle(buildFromIds(ids)), kind: "custom", requeue: true, redo: () => startCustom(ids, title) });
}
function endPaperNow() {
  const S = UI.session; closeDialog();
  finishPaper(S.qs.map((q, k) => { const p = S.answers[k]; return { q, pick: p == null ? null : p, ok: p != null && !!q.opts[p].ok }; }));
}

const ACT = {
  go: el => go(el.dataset.to),
  grade: el => { Store.d.grade = +el.dataset.g; UI.group = "all"; Store.save(); draw(true); },
  sub: el => { UI.sub = el.dataset.sub || null; draw(); },
  meetlist: () => { UI.sub = "meet"; draw(); },
  meet: el => { const g = Store.d.grade, set = meetSets(g)[+el.dataset.set]; UI.meet = { g, name: set.name, ids: set.ids, i: 0 }; mark(set.ids[0], "met"); Store.save(); draw(); },
  meetstep: el => {
    const M = UI.meet, d = +el.dataset.d; Sound.stop();
    if (d > 0 && M.i === M.ids.length - 1) {
      const pool = WORDS.filter(w => w.g <= M.g), ids = M.ids.slice(), g = M.g, name = M.name; UI.meet = null; UI.sub = "meet";
      return startSession({ title: `Grade ${g}: quick check, ${name.toLowerCase()}`, g, level: 1, qs: shuffle(ids).map(id => qForward(BY_ID[id], pool, 3)), kind: "level", requeue: true, redo: () => { UI.result = null; UI.sub = "meet"; draw(); } });
    }
    M.i = clamp(M.i + d, 0, M.ids.length - 1); mark(M.ids[M.i], "met"); Store.save(); draw();
  },
  level: el => startLevel(Store.d.grade, +el.dataset.level),
  review: () => startReview(),
  answer: el => {
    const S = UI.session, k = +el.dataset.k; if (!S) return;
    if (S.mode === "exam") { S.answers[S.i] = k; draw(true); const b = $$("#main .opt")[k]; if (b) b.focus({ preventScroll: true }); return; }
    if (S.cur.outcome) return;
    settle(S.qs[S.i].opts[k].ok ? (S.cur.hints ? "helped" : "right") : "wrong", k);
  },
  hint: () => {
    const S = UI.session, q = S.qs[S.i], cur = S.cur; cur.hints++;
    if (q.sub === "recall") cur.clue = cur.hints === 1 ? clueFor(Object.assign({}, q, { sub: "fwd" })) : `It starts: ${maskAnswer(q.answer)}`;
    else if (cur.hints === 1 && clueFor(q)) cur.clue = clueFor(q);
    else { cur.hints = 2; const wrong = q.opts.map((o, k) => o.ok ? -1 : k).filter(k => k >= 0); cur.gone = sample(wrong, Math.max(0, wrong.length - 1)); if (!cur.clue) cur.clue = "Two answers have been crossed out."; }
    draw(true);
  },
  reveal: () => settle("revealed", null),
  show: () => { UI.session.cur.shown = true; draw(true); const b = $("#main .selfmark .btn"); if (b) b.focus({ preventScroll: true }); },
  self: el => { const S = UI.session; let o = el.dataset.o; if (o === "right" && S.cur.hints) o = "helped"; settle(o, null); ACT.next(); },
  next: () => { const S = UI.session; Sound.stop(); S.i++; if (S.i >= S.qs.length) return finishRound(); S.cur = freshCur(); draw(); },
  examstep: el => { const S = UI.session; S.i = clamp(S.i + (+el.dataset.d), 0, S.qs.length - 1); draw(); },
  examjump: el => { UI.session.i = +el.dataset.k; draw(); },
  finish: () => { const S = UI.session, blank = S.qs.filter((q, k) => S.answers[k] == null).length; if (blank) openDialog(confirmSheet("Finish the paper?", `${plural(blank, "question has", "questions have")} no answer yet. Unanswered questions score nothing.`, "Finish and mark", "finishyes")); else endPaperNow(); },
  finishyes: () => endPaperNow(),
  quit: () => { const S = UI.session; UI.pending = null; openDialog(confirmSheet(S && S.kind === "test" ? "Leave this paper?" : "Leave this round?", S && S.kind === "test" && S.mode === "exam" ? "The paper will not be marked." : "Your answers so far are saved.", "Leave", "quityes")); },
  quityes: () => { const to = UI.pending; UI.pending = null; closeDialog(); UI.session = null; UI.meet = null; if (to) go(to); else draw(); },
  again: () => { const redo = UI.result.S.redo; UI.result = null; if (redo) redo(); else draw(); },
  back: () => { UI.result = null; go("revise"); },
  testgrade: el => { UI.test.g = +el.dataset.g; draw(true); },
  paper: () => { const T = UI.test; startSession({ title: cap(paperName(T.g, T.size)), g: T.g || 5, level: 0, qs: buildPaper(T.g, T.size), kind: "test", mode: T.exam ? "exam" : "practice", requeue: false, paper: { g: T.g, size: T.size } }); },
  practisemissed: () => startCustom([...new Set(UI.result.rows.filter(r => !r.ok && r.q.id).map(r => r.q.id))], "Words you missed"),
  tricky: () => startCustom(WORDS.filter(w => st(w.id).w > 0).sort((a, b) => st(b.id).w - st(a.id).w).slice(0, 8).map(w => w.id), "Trickiest words"),
  word: el => openDialog(wordSheet(BY_ID[el.dataset.id])),
  composer: el => openDialog(composerSheet(HALL.find(h => h.id === el.dataset.id)), true),
  hear: el => { const say = Sound.demo(el.dataset.spec), out = $(".hear-say", el.closest(".hear-row")); if (out) out.textContent = say || ""; },
  say: el => { const w = BY_ID[el.dataset.id], lang = w.l || "it", ok = Speech.say([w.t].concat(w.alt || []).join(", "), lang); const out = $(".hear-say", el.closest(".hear-row")); if (out) out.textContent = ok ? "" : `This device has no ${LANGS[lang]} voice stored, so the word cannot be spoken here. You can hide this button in Options.`; },
  options: () => openDialog(optionsSheet()),
  close: () => closeDialog(),
  copycode: () => {
    const code = Store.code(), out = $("#backup-say");
    const manual = () => openDialog(`<h2 id="dlg-title">Your progress code</h2><p>Select all of it, copy it, and keep it somewhere safe.</p><textarea class="code" id="code-out" rows="6" readonly>${esc(code)}</textarea><div class="dlg-actions"><button class="btn" data-act="close">Done</button></div>`);
    try { navigator.clipboard.writeText(code).then(() => { if (out) out.textContent = "Copied. Paste it into a note or a message to yourself."; }, manual); } catch (e) { manual(); }
  },
  pastecode: () => openDialog(`<h2 id="dlg-title">Restore from a code</h2><p>Paste a progress code here. It replaces the progress saved in this browser.</p><label class="vh" for="code-in">Progress code</label><textarea class="code" id="code-in" rows="6"></textarea><p class="tiny" id="code-say" aria-live="polite"></p><div class="dlg-actions"><button class="btn ghost" data-act="close">Cancel</button><button class="btn" data-act="restore">Restore</button></div>`),
  restore: () => { try { Store.restore($("#code-in").value); closeDialog(); draw(); const o = $("#backup-say"); if (o) o.textContent = "Progress restored."; } catch (e) { $("#code-say").textContent = "That does not look like a progress code. Check that all of it was pasted."; } },
  askreset: () => openDialog(confirmSheet("Reset all progress?", "Every word goes back to “not started” and the list of papers is cleared. This cannot be undone.", "Reset", "resetyes")),
  resetyes: () => { Store.reset(); closeDialog(); draw(); }
};
const CHANGE = {
  group: el => { UI.group = el.value; },
  testsize: el => { UI.test.size = el.value; },
  testexam: el => { UI.test.exam = el.checked; },
  wordg: el => { UI.words.g = +el.value; refreshWords(); },
  wordc: el => { UI.words.c = el.value; refreshWords(); },
  optlen: el => { Store.d.opts.len = +el.value; Store.save(); },
  optsfx: el => { Store.d.opts.sfx = el.checked; Store.save(); },
  optvoice: el => { Store.d.opts.voice = el.checked; Store.save(); }
};
function refreshWords() { $("#word-table").innerHTML = wordTable(); $("#word-count").textContent = plural(wordRows().length, "entry", "entries"); }

document.addEventListener("click", e => {
  const nav = e.target.closest("[data-nav]");
  if (nav && (UI.session || UI.meet)) { e.preventDefault(); ACT.quit(); UI.pending = nav.dataset.nav; return; }
  if (nav && location.hash === "#" + nav.dataset.nav) { e.preventDefault(); setRoute(); return; }
  const el = e.target.closest("[data-act]"); if (el && ACT[el.dataset.act] && !el.disabled) { e.preventDefault(); ACT[el.dataset.act](el, e); return; }
  if (e.target.id === "dlg") closeDialog();
});
document.addEventListener("change", e => { const el = e.target.closest("[data-change]"); if (el && CHANGE[el.dataset.change]) CHANGE[el.dataset.change](el); });
document.addEventListener("input", e => { if (e.target.dataset && e.target.dataset.input === "wordq") { UI.words.q = e.target.value; refreshWords(); } });
document.addEventListener("keydown", e => {
  const S = UI.session; if (!S || $("#dlg").open || e.metaKey || e.ctrlKey || e.altKey) return;
  const q = S.qs[S.i], n = "1234".indexOf(e.key), letter = "abcd".indexOf(e.key.toLowerCase());
  const k = n >= 0 ? n : letter;
  if (k >= 0 && q.opts && k < q.opts.length && q.sub !== "recall") { const b = $$("#main .opt")[k]; if (b && !b.disabled) { e.preventDefault(); b.click(); } }
});
$("#dlg").addEventListener("close", () => Sound.stop());
window.addEventListener("hashchange", setRoute);

window.addEventListener("resize", flagScroll);
/* the header takes the app name from the settings block, so a rename is one edit there (plus the <title> line) */
{ const bn = $(".brand-name"), bt = $(".brand-tag"); if (bn) bn.textContent = APP.name; if (bt) bt.textContent = APP.tag; }
function start(snap) { UI.test.g = Store.d.grade; if (!location.hash && snap && snap.route !== "hall" && ROUTES.includes(snap.route)) location.hash = snap.route; else setRoute(); }
if (window.claude && window.claude.hot && window.claude.hot.ready) { try { window.claude.hot.snapshot(() => ({ route: UI.route })); } catch (e) {} window.claude.hot.ready(start); } else start({});
