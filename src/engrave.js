/* ==========================================================================
   6. THE ENGRAVER: draws signs, dynamics and short melodies as SVG.
   Symbols come from GLYPHS (Bravura outlines). One stave space = 10 units.
   ========================================================================== */
const SP = 10, GS = SP / 250;
const r2 = n => Math.round(n * 100) / 100;

function gl(name, x, y, s) {
  const g = GLYPHS[name]; const k = (s || 1) * GS;
  return `<path d="${g.d}" transform="translate(${r2(x)} ${r2(y)}) scale(${r2(k)} ${r2(-k)})"/>`;
}
function glc(name, cx, cy, s) {
  const g = GLYPHS[name]; const k = (s || 1) * GS;
  return gl(name, cx - (g.b[0] + g.b[2]) / 2 * k, cy + (g.b[1] + g.b[3]) / 2 * k, s);
}
const glW = (name, s) => (GLYPHS[name].b[2] - GLYPHS[name].b[0]) * (s || 1) * GS;
function ln(x1, y1, x2, y2, w, extra) {
  return `<path d="M${r2(x1)} ${r2(y1)}L${r2(x2)} ${r2(y2)}" fill="none" stroke="currentColor" stroke-width="${w || 1.2}" ${extra || ""}/>`;
}
function stave(x1, x2, yTop) {
  let o = ""; for (let i = 0; i < 5; i++) o += ln(x1, yTop + i * SP, x2, yTop + i * SP, 1);
  return o;
}
function tx(str, x, y, size, cls, anchor) {
  return `<text x="${r2(x)}" y="${r2(y)}" font-size="${size}" class="${cls || ""}" text-anchor="${anchor || "start"}">${esc(str)}</text>`;
}
/* a crescent between two points; bow > 0 curves downward */
function arc(x1, y1, x2, y2, bow) {
  const mx = (x1 + x2) / 2, my = (y1 + y2) / 2;
  return `<path d="M${r2(x1)} ${r2(y1)}Q${r2(mx)} ${r2(my + bow * 2)} ${r2(x2)} ${r2(y2)}Q${r2(mx)} ${r2(my + bow * 1.45)} ${r2(x1)} ${r2(y1)}Z"/>`;
}
const HEAD_W = GLYPHS.noteheadBlack.a * GS;
function note(x, y, o) {
  o = o || {}; const head = o.head || "noteheadBlack"; const len = o.len || 33;
  let out = gl(head, x, y);
  if (o.stem === "up") out += ln(x + HEAD_W - 0.6, y - 1.5, x + HEAD_W - 0.6, y - len, 1.2);
  if (o.stem === "down") out += ln(x + 0.6, y + 1.5, x + 0.6, y + len, 1.2);
  return out;
}
/* two notes, one with the mark above and one with the mark below, as printed in the workbooks */
function markPair(above, below, gap) {
  gap = gap || 12;
  return { w: 120, body:
    note(28, 34, { stem: "down" }) + glc(above, 28 + HEAD_W / 2, 34 - gap - GLYPHS[above].b[3] * GS / 2 + 3) +
    note(76, 56, { stem: "up" }) + glc(below, 76 + HEAD_W / 2, 56 + gap - GLYPHS[below].b[1] * GS / 2 - 3) };
}
function ornament(name, scale, extra) {
  return { w: 120, body: note(44, 54, { stem: "down", len: 28 }) + glc(name, 44 + HEAD_W / 2, 30, scale || 1.15) + (extra || "") };
}

const SIGN_DRAW = {
  hairCresc: () => ({ w: 150, body: ln(22, 45, 128, 34, 1.5) + ln(22, 45, 128, 56, 1.5) }),
  hairDim: () => ({ w: 150, body: ln(22, 34, 128, 45, 1.5) + ln(22, 56, 128, 45, 1.5) }),
  accent: () => markPair("articAccentAbove", "articAccentBelow"),
  marcato: () => markPair("articMarcatoAbove", "articMarcatoBelow"),
  stacciss: () => markPair("articStaccatissimoAbove", "articStaccatissimoBelow"),
  tenuto: () => markPair("articTenutoAbove", "articTenutoBelow", 9),
  staccDot: () => ({ w: 90, body: note(36, 50, { stem: "up" }) + glc("articStaccatoBelow", 36 + HEAD_W / 2, 61) }),
  slur: () => ({ w: 150, body: stave(14, 136, 25) + note(42, 55, { stem: "up" }) + note(90, 45, { stem: "up" }) + arc(48, 62, 96, 52, 5) }),
  tie: () => ({ w: 150, body: stave(14, 136, 25) + note(42, 55, { stem: "up" }) + note(90, 55, { stem: "up" }) + arc(52, 61, 92, 61, 4.5) }),
  fermata: () => ({ w: 130, body: glc("fermataAbove", 42, 44, 1.25) + glc("fermataBelow", 92, 46, 1.25) }),
  mm60: () => ({ w: 150, body: note(26, 56, { stem: "up" }) + tx("= 60", 50, 62, 24, "") }),
  repeat: () => ({ w: 170, body: stave(12, 158, 25) + gl("repeatLeft", 12, 65) + gl("repeatRight", 158 - 367 * GS, 65) }),
  portato: () => ({ w: 150, body: [30, 66, 102].map(x => note(x, 44, { stem: "down", len: 30 }) + glc("articStaccatoAbove", x + HEAD_W / 2, 33)).join("") + arc(34, 25, 110, 25, -4) }),
  ottava: () => ({ w: 170, body: glc("ottavaAlta", 38, 44, 1.05) + ln(62, 34, 150, 34, 1.3, 'stroke-dasharray="5 4"') + ln(150, 33.4, 150, 47, 1.3) }),
  multirest: () => ({ w: 150, body: `<rect x="28" y="41" width="94" height="8"/>` + ln(28, 33, 28, 57, 1.6) + ln(122, 33, 122, 57, 1.6) + tx("4", 75, 27, 23, "b", "middle") }),
  volta1: () => ({ w: 150, body: `<path d="M20 50V30H130V50" fill="none" stroke="currentColor" stroke-width="1.4"/>` + tx("1.", 27, 50, 17, "") }),
  volta2: () => ({ w: 150, body: `<path d="M20 50V30H134" fill="none" stroke="currentColor" stroke-width="1.4"/>` + tx("2.", 27, 50, 17, "") }),
  segno: () => ({ w: 80, body: glc("segno", 40, 45, 1.3) }),
  downbow: () => ({ w: 90, body: glc("stringsDownBow", 45, 45, 2.1) }),
  upbow: () => ({ w: 90, body: glc("stringsUpBow", 45, 45, 1.9) }),
  trill: () => ornament("ornamentTrill", 1, [0, 1, 2, 3].map(i => gl("wiggleTrill", 64 + i * 237 * GS, 36.5)).join("")),
  umord: () => ornament("ornamentShortTrill"),
  lmord: () => ornament("ornamentMordent"),
  turn: () => ornament("ornamentTurn", 1.3),
  acciac: () => ({ w: 120, body: gl("graceNoteAcciaccaturaStemUp", 34, 54) + note(64, 54, { stem: "up" }) + arc(39, 60, 68, 60, 3.5) }),
  appog: () => ({ w: 120, body: gl("graceNoteAppoggiaturaStemUp", 34, 54) + note(64, 54, { stem: "up" }) + arc(39, 60, 68, 60, 3.5) }),
  tremolo: () => ({ w: 150, body: note(34, 62, { stem: "up", len: 40 }) + glc("tremolo1", 34 + HEAD_W - 0.6, 40) + note(92, 62, { stem: "up", len: 40 }) + glc("tremolo2", 92 + HEAD_W - 0.6, 38) }),
  repbar: () => ({ w: 200, body: stave(8, 192, 25) + ln(8, 25, 8, 65, 1.3) + ln(100, 25, 100, 65, 1.3) + ln(192, 25, 192, 65, 1.3) +
      [[20, 55], [40, 50], [60, 45], [80, 50]].map(p => note(p[0], p[1], { stem: "up", len: 30 })).join("") + glc("repeat1Bar", 146, 45) }),
  ped: () => ({ w: 170, body: gl("keyboardPedalPed", 18, 58, 1.2) + glc("keyboardPedalUp", 132, 47, 1.2) }),
  arp: () => ({ w: 130, body: stave(14, 116, 25) + [65, 55, 45, 35].map(y => gl("noteheadWhole", 62, y)).join("") +
      `<g transform="translate(51 70) rotate(-90)">${[0, 1, 2, 3].map(i => gl("wiggleArpeggiatoUp", i * 255 * GS, 0)).join("")}</g>` })
};

/* a sign as a picture; cls sets its size (sg-l large, sg-m medium, sg-s small) */
function signSVG(sg, label, cls) {
  const d = SIGN_DRAW[sg]();
  return `<svg class="sg ${cls || "sg-l"}" viewBox="0 0 ${d.w} 90" role="img" aria-label="${esc(label || "music sign")}"><g fill="currentColor">${d.body}</g></svg>`;
}
/* a dynamic symbol such as mf, drawn at text size (inline) or large */
function dynSVG(name, cls, label) {
  const g = GLYPHS[name], pad = 30, w = g.b[2] - g.b[0] + pad * 2, h = 660;
  return `<svg class="dy ${cls || ""}" viewBox="${g.b[0] - pad} -470 ${w} ${h}" role="img" aria-label="${esc(label || "")}"><path fill="currentColor" d="${g.d}" transform="scale(1 -1)"/></svg>`;
}
/* how a word is printed: the dynamic symbol, a sign picture, or the term in score type */
function wordMark(w, size) {
  if (w.k === "sign") return signSVG(w.sg, w.t, size === "s" ? "sg-s" : size === "m" ? "sg-m" : "sg-l");
  return `<span class="term ${termClass(w)}" lang="${w.l || "it"}">${esc(w.t)}</span>`;
}
function termClass(w) { return w.c === "tempo" ? "t-tempo" : "t-expr"; }

/* --------------------------------------------------------------------------
   A melody with markings, for "music in context" questions.
   plan = { tempo:"Allegro", expr:"cantabile", bars:[ {notes:[{p,d}], art, fermata, dyn, hair, word, above} x8 ] }
   p = stave position (0 bottom line … 8 top line); d = "q" crotchet, "h" minim, "w" semibreve
   -------------------------------------------------------------------------- */
function melodySVG(plan) {
  const BW = 150, X0 = 62, SYS = 132, W = X0 + BW * 4 + 10, H = SYS * 2 + 4;
  let o = "";
  for (let s = 0; s < 2; s++) {
    const yTop = 46 + s * SYS, xEnd = X0 + BW * 4;
    o += stave(6, xEnd, yTop) + ln(6, yTop, 6, yTop + 40, 1.2) + gl("gClef", 12, yTop + 30);
    if (s === 0) o += gl("timeSig4", 40, yTop + 10) + gl("timeSig4", 40, yTop + 30);
    if (s === 0 && plan.tempo) o += tx(plan.tempo, X0 + 4, yTop - 27, 15.5, "b");
    for (let b = 0; b < 4; b++) {
      const bar = plan.bars[s * 4 + b], bx = X0 + b * BW, n = s * 4 + b + 1;
      o += tx(String(n), bx - 3, yTop - 8, 10.5, "i", "start");
      /* notes */
      let beat = 0; const pts = [];
      bar.notes.forEach(nt => {
        const x = bx + 16 + beat * 33, y = yTop + 40 - nt.p * 5, up = nt.p < 4;
        const head = nt.d === "q" ? "noteheadBlack" : nt.d === "h" ? "noteheadHalf" : "noteheadWhole";
        o += note(x, y, { head, stem: nt.d === "w" ? null : (up ? "up" : "down") });
        pts.push({ x, y, up, w: GLYPHS[head].a * GS });
        beat += nt.d === "q" ? 1 : nt.d === "h" ? 2 : 4;
      });
      const first = pts[0], last = pts[pts.length - 1], up = first.up;
      /* articulation: marks sit on the note-head side */
      if (bar.art === "slur" && pts.length > 1) {
        o += up ? arc(first.x + 6, first.y + 7, last.x + 6, last.y + 7, 4.5) : arc(first.x + 6, first.y - 7, last.x + 6, last.y - 7, -4.5);
      } else if (bar.art) {
        const mk = { stacc: "articStaccato", stacciss: "articStaccatissimo", tenuto: "articTenuto", accent: "articAccent", marcato: "articMarcato" }[bar.art];
        const list = (bar.art === "accent" || bar.art === "marcato") ? [first] : pts;
        list.forEach(p => {
          const nm = mk + (p.up ? "Below" : "Above"), g = GLYPHS[nm], hh = (g.b[3] - g.b[1]) * GS;
          o += glc(nm, p.x + p.w / 2, p.up ? p.y + 8.5 + hh / 2 : p.y - 8.5 - hh / 2);
        });
      }
      if (bar.fermata) o += glc("fermataAbove", last.x + last.w / 2, Math.min(yTop - 9, last.y - (last.up ? 42 : 14)), 0.95);
      /* below the stave: dynamics, hairpins, words */
      const yDyn = yTop + 76; let xd = bx + 12;
      if (bar.dyn) { o += gl(bar.dyn, xd - GLYPHS[bar.dyn].b[0] * GS, yDyn); xd += glW(bar.dyn) + 6; }
      if (bar.word) o += tx(bar.word, xd, yDyn, 14, "i");
      if (bar.hair) {
        const x1 = bx + (bar.dyn || bar.word ? 62 : 14), x2 = bx + BW * (bar.hairBars || 1) - 12, y = yDyn - 5;
        o += bar.hair === "cresc" ? ln(x1, y, x2, y - 5, 1.2) + ln(x1, y, x2, y + 5, 1.2) : ln(x1, y - 5, x2, y, 1.2) + ln(x1, y + 5, x2, y, 1.2);
      }
      /* above the stave: changes of speed */
      if (bar.above) o += tx(bar.above, bx + 14, yTop - 27, 14, bar.above === "a tempo" ? "b" : "bi");
      /* barline */
      const last8 = n === 8;
      if (last8) o += ln(bx + BW - 5, yTop, bx + BW - 5, yTop + 40, 1.2) + ln(bx + BW - 1.2, yTop, bx + BW - 1.2, yTop + 40, 3.4);
      else o += ln(bx + BW, yTop, bx + BW, yTop + 40, 1.2);
    }
  }
  return `<figure class="melody-fig"><div class="melody-wrap" tabindex="0" role="group" aria-label="A melody of eight bars with performance markings"><svg class="sg melody" viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(plan.alt || "melody")}"><g fill="currentColor">${o}</g></svg></div><figcaption class="melody-cue">Slide the music sideways to see all eight bars.</figcaption></figure>`;
}
