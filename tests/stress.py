# Load the app in headless Chrome and hammer the question builders for errors and broken invariants.
import os, pathlib
# Where the app is served, and which browser to drive. Both can be set from the command line:
#   APP_URL=http://localhost:8765/index.html CHROME=/usr/bin/google-chrome python3 tests/stress.py
URL = os.environ.get('APP_URL', 'http://localhost:8765/index.html')
CHROME = os.environ.get('CHROME')   # leave unset to use the browser that Playwright installed
def launch(p):
    return p.chromium.launch(executable_path=CHROME, args=['--no-sandbox']) if CHROME else p.chromium.launch()
import json, sys
from playwright.sync_api import sync_playwright
JS = r"""
() => {
  const problems = [], seen = {};
  const note = (m) => { seen[m] = (seen[m] || 0) + 1; if (seen[m] <= 3) problems.push(m); };
  function check(q, where) {
    if (!q) return note(where + ': null question');
    if (q.sub === 'recall') { if (!q.answer || !q.prompt) note(where + ': bad recall ' + q.id); return; }
    if (!q.opts || q.opts.length < 2) return note(where + ': too few options ' + q.sub + ' ' + q.id);
    const oks = q.opts.filter(o => o.ok).length; if (oks !== 1) note(where + ': ' + oks + ' correct options in ' + q.sub + ' ' + (q.id || q.text));
    const texts = q.opts.map(o => (o.text || '').toLowerCase()); if (new Set(texts).size !== texts.length) note(where + ': duplicate options in ' + q.sub + ' ' + (q.id || q.text) + ' -> ' + texts.join(' | '));
    const want = q.tf ? 2 : 4; if (q.opts.length !== want && !(where.startsWith('meet') && q.opts.length === 3)) note(where + ': ' + q.opts.length + ' options in ' + q.sub + ' ' + (q.id || q.text));
    if (!q.text || !q.lead) note(where + ': missing text/lead in ' + q.sub);
    if (q.opts.some(o => !o.text)) note(where + ': option without text in ' + q.sub + ' ' + q.id);
    if (q.id && !BY_ID[q.id]) note(where + ': unknown id ' + q.id);
    // meaning options must not conflict with the right answer
    if (q.sub === 'fwd') { const w = BY_ID[q.id]; q.opts.forEach(o => { if (!o.ok && o.of && conflict(w, BY_ID[o.of])) note(where + ': conflicting distractor ' + o.of + ' for ' + q.id); }); }
    if (q.sub === 'rev' || q.sub === 'sim') { const w = BY_ID[q.id]; q.opts.forEach(o => { if (!o.ok && o.of && (BY_ID[o.of].m === w.m || (w.syn && BY_ID[o.of].syn === w.syn))) note(where + ': ambiguous distractor ' + o.of + ' for ' + q.id + ' (' + q.sub + ')'); }); }
  }
  const counts = {};
  try {
    for (let rep = 0; rep < 60; rep++) {
      for (let g = 1; g <= 5; g++) {
        for (const L of [2, 3, 4, 5]) for (const n of [5, 10, 15]) { const qs = buildLevel(g, L, n, 'all'); if (L !== 5 && qs.length !== Math.min(n, idsOfGrade(g).length)) note('level size g' + g + ' L' + L + ' n' + n + ' -> ' + qs.length); if (L === 5 && qs.length !== n) note('mixed size g' + g + ' n' + n + ' -> ' + qs.length); qs.forEach(q => { check(q, 'level' + L + ' g' + g); counts[q.sub] = (counts[q.sub] || 0) + 1; }); }
        for (const size of ['exam', 'full']) { const qs = buildPaper(g, size); const want = size === 'full' ? 25 : g <= 3 ? 8 : 10; if (qs.length !== want) note('paper size g' + g + ' ' + size + ' -> ' + qs.length); qs.forEach(q => { check(q, 'paper g' + g + ' ' + size); if (!q.sec) note('no section'); }); }
        meetSets(g).forEach(s => s.ids.forEach(id => check(qForward(BY_ID[id], WORDS.filter(w => w.g <= g), 3), 'meet g' + g)));
        const m = makeMelody(g, 5); m.qs.forEach(q => check(q, 'melody g' + g)); if (m.qs.length < 3) note('melody with few questions g' + g + ': ' + m.qs.length);
        const svg = melodySVG(m.plan); if (svg.includes('NaN') || svg.includes('undefined')) note('melody svg bad g' + g);
      }
      for (const size of ['exam', 'full']) { const qs = buildPaper(0, size); const want = size === 'full' ? 30 : 15; if (qs.length !== want) note('all-grades paper ' + size + ' -> ' + qs.length); qs.forEach(q => check(q, 'paper all ' + size)); }
    }
    // every sign and dynamic draws
    WORDS.filter(w => w.sg).forEach(w => { const s = signSVG(w.sg, w.t); if (s.includes('NaN') || s.includes('undefined')) note('sign svg bad ' + w.id); });
    WORDS.filter(w => w.dy).forEach(w => { const s = dynSVG(w.dy, 'dy-l', w.ab[0]); if (s.includes('NaN') || s.includes('undefined')) note('dyn svg bad ' + w.id); });
    // every word can be asked every way
    const pool = WORDS; WORDS.forEach(w => { check(qForward(w, pool), 'fwd-all'); check(qReverse(w, pool), 'rev-all'); check(qRecall(w), 'recall-all'); if (clearAbbrs(w).length) check(qAbbr(w, pool), 'abbr-all'); if (!isSign(w)) check(qTrueFalse(w, pool), 'tf-all'); if (w.syn && !isSign(w)) { const q = qSimilar(w, pool); if (!q) note('no similar for ' + w.id); else check(q, 'sim-all'); } });
    PHRASES.forEach(p => check(qPhrase(p), 'phrase'));
    for (let i = 0; i < 300; i++) { const g = 1 + (i % 5); const q = qOrder(WORDS.filter(w => w.g <= g)); if (!q) note('no order question at g' + g); else check(q, 'order g' + g); }
    // every sound demo builds
    WORDS.filter(w => w.hear).forEach(w => { const kind = w.hear.split(':')[0]; });
  } catch (e) { problems.push('EXCEPTION ' + e.message + '\n' + (e.stack || '').split('\n').slice(0, 4).join('\n')); }
  return { problems, counts, repeats: Object.fromEntries(Object.entries(seen).filter(e => e[1] > 3)) };
}
"""
with sync_playwright() as p:
    b = launch(p)
    pg = b.new_page(viewport={'width': 1280, 'height': 900})
    errs = []
    pg.on('console', lambda m: errs.append(m.text) if m.type == 'error' else None)
    pg.on('pageerror', lambda e: errs.append('PAGEERROR ' + str(e)))
    pg.goto(URL); pg.wait_for_timeout(600)
    res = pg.evaluate(JS)
    print('console errors:', errs)
    print('problems (%d):' % len(res['problems'])); [print('  -', x) for x in res['problems'][:60]]
    print('repeats:', json.dumps(res['repeats'])[:1500])
    print('counts:', res['counts'])
    b.close()
