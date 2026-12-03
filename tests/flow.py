# Drive the app like a learner: every screen, a full round at each level, papers in both modes, dialogs.
import os, pathlib
# Where the app is served, and which browser to drive. Both can be set from the command line:
#   APP_URL=http://localhost:8765/index.html CHROME=/usr/bin/google-chrome python3 tests/flow.py
URL = os.environ.get('APP_URL', 'http://localhost:8765/index.html')
CHROME = os.environ.get('CHROME')   # leave unset to use the browser that Playwright installed
def launch(p):
    return p.chromium.launch(executable_path=CHROME, args=['--no-sandbox']) if CHROME else p.chromium.launch()
import sys, random
from playwright.sync_api import sync_playwright
out = str(pathlib.Path(__file__).resolve().parent / 'shots') + os.sep; pathlib.Path(out).mkdir(exist_ok=True)
def run():
    with sync_playwright() as p:
        b = launch(p)
        errs = []
        ctx = b.new_context(viewport={'width': 1180, 'height': 860})
        pg = ctx.new_page(); pg.on('console', lambda m: errs.append(m.text) if m.type == 'error' else None); pg.on('pageerror', lambda e: errs.append('PAGEERROR ' + str(e)))
        pg.goto(URL); pg.wait_for_timeout(700)
        def shot(name, full=False): pg.screenshot(path=out + name + '.png', full_page=full)
        def play_round(label, grab=None, strategy='mix'):
            n = 0; grabbed = set()
            while pg.locator('.sess').count() and n < 900:
                n += 1
                if grab:
                    for key, sel in grab.items():
                        if key not in grabbed and pg.locator(sel).count(): shot(key); grabbed.add(key)
                if pg.locator('[data-act="show"]').count():
                    if n % 3 == 0 and pg.locator('[data-act="hint"]:not([disabled])').count(): pg.click('[data-act="hint"]')
                    pg.click('[data-act="show"]'); pg.locator('[data-act="self"]').nth(n % 3).click(); continue
                if pg.locator('[data-act="next"]').count(): pg.click('[data-act="next"]'); continue
                r = n % 5
                if strategy == 'mix' and r == 1 and pg.locator('[data-act="hint"]:not([disabled])').count(): pg.click('[data-act="hint"]')
                if strategy == 'mix' and r == 2 and pg.locator('[data-act="reveal"]').count(): pg.click('[data-act="reveal"]'); continue
                opts = pg.locator('.opt:not([disabled])'); c = opts.count()
                if c: opts.nth(random.randrange(c)).click()
            return n
        # Meet: first set of Grade 1, all cards, then quick check
        pg.evaluate("go('revise')"); pg.wait_for_timeout(200)
        pg.click('[data-act="meetlist"]'); shot('meetlist')
        pg.click('[data-act="meet"][data-set="0"]'); shot('meetcard')
        pg.click('[data-act="hear"]'); pg.wait_for_timeout(150)
        while pg.locator('[data-act="meetstep"][data-d="1"]').count(): pg.click('[data-act="meetstep"][data-d="1"]')
        play_round('quick check'); assert pg.locator('.result').count(), 'no result after quick check'; shot('roundresult')
        pg.click('[data-act="again"]'); assert pg.locator('.sets').count(), 'again after quick check should return to the sets'
        # signs set: capture a sign card
        sets = pg.locator('[data-act="meet"]').count(); pg.locator('[data-act="meet"]').nth(sets - 1).click(); shot('meetsign')
        pg.click('[data-act="quit"]'); pg.click('[data-act="quityes"]')
        # each grade, each level
        for g in [1, 2, 3, 4, 5]:
            for L in [2, 3, 4, 5]:
                pg.evaluate("go('revise')"); pg.wait_for_timeout(120); pg.click(f'[data-act="grade"][data-g="{g}"]'); pg.click(f'[data-act="level"][data-level="{L}"]')
                grab = {}
                if g == 4 and L == 3: grab = {'q-rev-sign': '.opts.pics', 'q-rev-term': '.opts.terms'}
                if g == 2 and L == 5: grab = {'q-melody': '.melody', 'q-phrase': '.term.phrase'}
                if g == 3 and L == 4: grab = {'q-recall': '[data-act="show"]'}
                if g == 4 and L == 2: grab = {'q-sign': '.q-prompt .sg-l'}
                play_round(f'g{g} L{L}', grab); assert pg.locator('.result').count(), f'no result g{g} L{L}'
        shot('roundresult2')
        # review of due words
        pg.evaluate("go('revise')"); pg.wait_for_timeout(120)
        if pg.locator('[data-act="review"]').count(): pg.click('[data-act="review"]'); play_round('review'); assert pg.locator('.result').count()
        # papers: exam conditions, every grade and size, answering some and leaving some blank
        for g in [1, 2, 3, 4, 5, 0]:
            for size in ['exam', 'full']:
                pg.evaluate("go('tests')"); pg.wait_for_timeout(120); pg.click(f'[data-act="testgrade"][data-g="{g}"]'); pg.check(f'input[name="size"][value="{size}"]')
                if not pg.is_checked('#exam-cond'): pg.check('#exam-cond')
                pg.click('[data-act="paper"]')
                if g == 5 and size == 'exam': shot('paper-q1')
                k = 0
                while pg.locator('[data-act="finish"]').count() == 0 and k < 60:
                    k += 1
                    if k % 7 != 0: pg.locator('.opt').nth(random.randrange(pg.locator('.opt').count())).click()
                    if g == 5 and size == 'exam' and pg.locator('.melody').count() and k < 12: shot('paper-melody')
                    pg.click('[data-act="examstep"][data-d="1"]')
                pg.locator('.opt').first.click(); pg.click('[data-act="examstep"][data-d="-1"]'); pg.click('.pal >> nth=0'); 
                while pg.locator('[data-act="finish"]').count() == 0: pg.click('[data-act="examstep"][data-d="1"]')
                pg.click('[data-act="finish"]')
                if pg.locator('[data-act="finishyes"]').count(): pg.click('[data-act="finishyes"]')
                assert pg.locator('.scorebox').count(), f'no paper result g{g} {size}'
                if g == 5 and size == 'full': shot('paper-result', True)
        # a paper with help allowed
        pg.evaluate("go('tests')"); pg.wait_for_timeout(120); pg.uncheck('#exam-cond'); pg.click('[data-act="paper"]'); play_round('paper with help'); assert pg.locator('.scorebox').count(); 
        if pg.locator('[data-act="practisemissed"]').count(): pg.click('[data-act="practisemissed"]'); play_round('missed', strategy='plain'); assert pg.locator('.result').count()
        # words, dialogs, progress, method, options
        pg.evaluate("go('words')"); pg.wait_for_timeout(150); shot('words'); pg.fill('#word-q', 'slow'); pg.wait_for_timeout(100); rows = pg.locator('#word-table tbody tr').count(); print('rows for "slow":', rows)
        pg.fill('#word-q', 'massig'); pg.wait_for_timeout(100); print('rows for "massig":', pg.locator('#word-table tbody tr').count())
        pg.fill('#word-q', ''); pg.select_option('#word-c', 'signs'); pg.wait_for_timeout(100); shot('words-signs', True)
        pg.select_option('#word-c', 'all'); pg.locator('[data-act="word"]').nth(9).click(); shot('wordsheet'); pg.click('#dlg [data-act="close"]')
        pg.evaluate("go('hall')"); pg.wait_for_timeout(300); pg.locator('.medals .medal').nth(1).click(); shot('composer'); pg.locator('#dlg .chip').first.click(); pg.wait_for_timeout(100); shot('word-from-composer'); pg.keyboard.press('Escape')
        pg.click('[data-act="options"]'); shot('options'); pg.click('#dlg [data-act="close"]')
        pg.evaluate("go('progress')"); pg.wait_for_timeout(200); shot('progress', True)
        pg.click('[data-act="pastecode"]'); pg.fill('#code-in', 'nonsense'); pg.click('[data-act="restore"]'); assert 'does not look' in pg.inner_text('#code-say'); pg.click('#dlg [data-act="close"]')
        code = pg.evaluate('Store.code()'); pg.click('[data-act="askreset"]'); pg.click('[data-act="resetyes"]'); assert pg.evaluate('Object.keys(Store.d.items).length') == 0
        pg.click('[data-act="pastecode"]'); pg.fill('#code-in', code); pg.click('[data-act="restore"]'); n_items = pg.evaluate('Object.keys(Store.d.items).length'); print('items after restore:', n_items); assert n_items > 50
        if pg.locator('[data-act="tricky"]').count(): pg.click('[data-act="tricky"]'); play_round('tricky', strategy='plain')
        pg.evaluate("go('method')"); pg.wait_for_timeout(200); shot('method', True)
        # leaving a round through the navigation asks first
        pg.evaluate("go('revise')"); pg.wait_for_timeout(120); pg.click('[data-act="level"][data-level="2"]'); pg.click('.nav a[data-nav="words"]'); assert pg.locator('[data-act="quityes"]').count(); pg.click('[data-act="quityes"]'); pg.wait_for_timeout(150); assert pg.locator('#word-table').count(), 'should land on Words'
        # keyboard: number keys answer
        pg.evaluate("go('revise')"); pg.wait_for_timeout(120); pg.click('[data-act="level"][data-level="2"]'); pg.keyboard.press('2'); assert pg.locator('.fb').count(), 'number key should answer'; pg.keyboard.press('Enter'); 
        print('state:', pg.evaluate('JSON.stringify({tests: Store.d.tests.length, days: Object.keys(Store.d.days).length, mix: Store.d.mix, lines: tally(WORDS.map(w=>w.id)).lines})'))
        print('ERRORS:', errs)
        b.close()
run()
