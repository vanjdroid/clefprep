#!/usr/bin/env python3
"""Rebuild index.html from the files in src/.

Run from anywhere:   python3 build.py
Needs Python 3 only (no extra packages). The fonts folder is used as it is.
"""
import pathlib

root = pathlib.Path(__file__).resolve().parent
src = root / 'src'

# The order matters: later files use what earlier files define.
PARTS = ['helpers.js', 'data.js', None, 'engrave.js', 'core.js', 'quiz.js', 'audio.js', 'views.js', 'boot.js']

GLYPH_HEAD = (
    '/* ==========================================================================\n'
    '   5b. MUSIC SYMBOLS: outlines from the Bravura font (SIL Open Font License).\n'
    '   d = outline, b = box [left, bottom, right, top], a = width. Do not edit by hand.\n'
    '   ========================================================================== */\n'
)
TABBAR = '''
/* the bottom tab bar on phones */
document.getElementById("tabbar").innerHTML = NAV.map(n => `<a href="#${n[0]}" data-nav="${n[0]}">${icon(n[0])}<span>${n[1]}</span></a>`).join("");
'''

js = []
for part in PARTS:
    if part is None:
        js.append(GLYPH_HEAD + 'const GLYPHS = ' + (src / 'glyphs.json').read_text() + ';\n')
    else:
        js.append((src / part).read_text(encoding='utf-8'))
code = '\n'.join(js)
# the tab bar must exist before the first screen is drawn
assert code.count('function start(snap)') == 1, 'boot.js must define start(snap) exactly once'
code = code.replace('function start(snap)', TABBAR + 'function start(snap)')

html = (src / 'index.tpl.html').read_text(encoding='utf-8')
html = html.replace('/*__CSS__*/', (src / 'styles.css').read_text(encoding='utf-8')).replace('/*__JS__*/', code)
(root / 'index.html').write_text(html, encoding='utf-8')
print('index.html written:', (root / 'index.html').stat().st_size, 'bytes,', html.count('\n'), 'lines')
