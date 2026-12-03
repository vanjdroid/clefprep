# Extract selected Bravura (SMuFL) glyph outlines as compact SVG path data.
import json, re, sys
from fontTools.ttLib import TTFont
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.boundsPen import BoundsPen

# Only needed when a NEW music symbol is wanted. It needs two files that are not in this folder:
#   1. bravura.otf      from https://github.com/steinbergmedia/bravura (SIL Open Font License)
#   2. glyphnames.json  from https://github.com/w3c/smufl (the list of symbol names)
# and the Python package fontTools (pip install fonttools).
# Run:  python3 tools/glyphs.py path/to/bravura.otf path/to/glyphnames.json
# Add the SMuFL name of the new symbol to the WANT list below first.
import pathlib
if len(sys.argv) != 3:
    sys.exit('usage: python3 tools/glyphs.py path/to/bravura.otf path/to/glyphnames.json')
FONT = sys.argv[1]
NAMES = json.load(open(sys.argv[2]))
WANT = """gClef fClef noteheadBlack noteheadHalf noteheadWhole flag8thUp flag8thDown
timeSig4 timeSig3 timeSig2
dynamicPiano dynamicPP dynamicMP dynamicMF dynamicForte dynamicFF dynamicFortePiano
dynamicSforzando1 dynamicSforzato dynamicRinforzando1 dynamicRinforzando2
articAccentAbove articAccentBelow articStaccatoAbove articStaccatoBelow articTenutoAbove articTenutoBelow
articStaccatissimoAbove articStaccatissimoBelow articMarcatoAbove articMarcatoBelow
fermataAbove fermataBelow repeatLeft repeatRight segno repeat1Bar
ornamentTrill wiggleTrill ornamentShortTrill ornamentMordent ornamentTurn
graceNoteAcciaccaturaStemUp graceNoteAppoggiaturaStemUp
keyboardPedalPed keyboardPedalUp stringsDownBow stringsUpBow ottavaAlta
wiggleArpeggiatoUp tremolo1 tremolo2 restQuarter restHalf restWhole""".split()

font = TTFont(FONT)
gs = font.getGlyphSet(); cmap = font.getBestCmap()
out = {}
for n in WANT:
    cp = int(NAMES[n]['codepoint'][2:], 16)
    gname = cmap.get(cp)
    if not gname:
        print('MISSING', n, hex(cp), file=sys.stderr); continue
    pen = SVGPathPen(gs, ntos=lambda v: str(int(round(v))))
    gs[gname].draw(pen)
    d = pen.getCommands()
    bp = BoundsPen(gs); gs[gname].draw(bp)
    bb = [int(round(v)) for v in (bp.bounds or (0,0,0,0))]
    out[n] = {'d': d, 'b': bb, 'a': int(round(gs[gname].width))}
total = sum(len(v['d']) for v in out.values())
print('glyphs', len(out), 'path bytes', total, file=sys.stderr)
for n,v in sorted(out.items(), key=lambda kv:-len(kv[1]['d']))[:8]:
    print(' ', n, len(v['d']), v['b'], v['a'], file=sys.stderr)
json.dump(out, open(pathlib.Path(__file__).resolve().parent.parent / 'src' / 'glyphs.json', 'w'), separators=(',', ':'))
print('upm', font['head'].unitsPerEm, file=sys.stderr)
