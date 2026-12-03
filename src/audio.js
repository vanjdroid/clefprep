/* ==========================================================================
   9. SOUND: short demonstrations of what a word sounds like, made in the
   browser with Web Audio. Nothing is downloaded. Speeds and loudness are
   illustrations only: tempo and dynamic words have no fixed numbers.
   ========================================================================== */
const Sound = (() => {
  let ctx = null, master = null, bus = null;
  const hz = m => 440 * Math.pow(2, (m - 69) / 12);
  const lerp = (a, b, t) => a + (b - a) * t;
  const VOL = [0, 0.03, 0.065, 0.12, 0.21, 0.36, 0.6];
  const TUNE = [60, 62, 64, 65, 67, 65, 64, 62, 60];

  function ready() {
    try {
      if (!ctx) {
        const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return false;
        ctx = new AC(); const comp = ctx.createDynamicsCompressor(); master = ctx.createGain(); master.gain.value = 0.9; master.connect(comp); comp.connect(ctx.destination);
      }
      if (ctx.state === "suspended") ctx.resume();
      return true;
    } catch (e) { return false; }
  }
  function stop() {
    if (!ctx || !bus) return; const old = bus; bus = null;
    try { old.gain.cancelScheduledValues(ctx.currentTime); old.gain.setTargetAtTime(0, ctx.currentTime, 0.015); setTimeout(() => { try { old.disconnect(); } catch (e) {} }, 300); } catch (e) {}
  }
  /* one note: m = pitch, t = start in seconds, d = length, v = loudness */
  function tone(ev, t0) {
    const t = t0 + ev.t, d = Math.max(0.03, ev.d), v = Math.max(0.002, ev.v), rel = ev.rel || 0.09;
    const o1 = ctx.createOscillator(), o2 = ctx.createOscillator(), g = ctx.createGain(), g2 = ctx.createGain(), lp = ctx.createBiquadFilter();
    o1.type = "triangle"; o2.type = "sine"; o1.frequency.value = hz(ev.m); o2.frequency.value = hz(ev.m) * 2; g2.gain.value = 0.22;
    lp.type = "lowpass"; lp.frequency.value = 2400;
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(v, t + 0.008);
    if (ev.fp) { g.gain.setValueAtTime(v, t + 0.1); g.gain.linearRampToValueAtTime(v * 0.16, t + 0.17); g.gain.setValueAtTime(v * 0.16, t + d); }
    else { const hold = Math.max(0.0002, v * (ev.ring ? 0.35 : 0.62)); g.gain.exponentialRampToValueAtTime(hold, t + Math.min(d, 0.28)); g.gain.setValueAtTime(hold, t + d); }
    g.gain.exponentialRampToValueAtTime(0.0001, t + d + rel);
    o1.connect(g); o2.connect(g2); g2.connect(g); g.connect(lp); lp.connect(bus);
    o1.start(t); o2.start(t); o1.stop(t + d + rel + 0.05); o2.stop(t + d + rel + 0.05);
  }
  function play(events) {
    if (!ready()) return 0; stop();
    bus = ctx.createGain(); bus.gain.value = 1; bus.connect(master);
    const t0 = ctx.currentTime + 0.06; let end = 0;
    events.forEach(ev => { tone(ev, t0); end = Math.max(end, ev.t + ev.d); });
    return end;
  }
  /* a line of notes; o.bpm and o.vol may be numbers or functions of (index, count); o.len = how much of each beat is held */
  function line(notes, o, at) {
    let t = at || 0; const n = notes.length, out = [];
    notes.forEach((m, i) => {
      const bpm = typeof o.bpm === "function" ? o.bpm(i, n) : o.bpm, beat = 60 / bpm * (o.beats ? o.beats[i] : 1);
      const v = typeof o.vol === "function" ? o.vol(i, n) : (o.vol || 0.2), len = typeof o.len === "function" ? o.len(i, n) : (o.len || 0.9);
      out.push({ m, t, d: beat * len, v }); t += beat;
    });
    out.end = t; return out;
  }
  const G = 67;
  const DEMOS = {
    dyn: a => ({ ev: line(TUNE.slice(0, 5), { bpm: 104, vol: VOL[+a] }), say: "Five notes at this loudness. Dynamics are relative, so try another one to compare." }),
    tempo: a => ({ ev: line(TUNE.slice(0, +a <= 66 ? 5 : 9), { bpm: +a, vol: 0.22 }), say: `A short tune at about ${a} beats a minute. An illustration only: tempo words have no fixed number.` }),
    cresc: () => ({ ev: line(TUNE, { bpm: 112, vol: (i, n) => lerp(0.035, 0.6, i / (n - 1)) }), say: "Each note is a little louder than the one before." }),
    dim: () => ({ ev: line(TUNE, { bpm: 112, vol: (i, n) => lerp(0.6, 0.035, i / (n - 1)) }), say: "Each note is a little quieter than the one before." }),
    niente: () => ({ ev: line(TUNE, { bpm: 100, vol: (i, n) => lerp(0.3, 0.004, i / (n - 1)) }), say: "The sound fades until nothing is left." }),
    morendo: () => ({ ev: line(TUNE, { bpm: (i, n) => lerp(104, 58, i / (n - 1)), vol: (i, n) => lerp(0.3, 0.012, i / (n - 1)) }), say: "The sound dies away, here with a slight slowing as well." }),
    fp: () => ({ ev: [{ m: G, t: 0, d: 1.3, v: 0.62, fp: 1 }, { m: G, t: 1.7, d: 1.3, v: 0.62, fp: 1 }], say: "Two long notes. Each starts loud and drops to quiet straight away." }),
    sfz: () => ({ ev: line(TUNE.slice(0, 8), { bpm: 112, vol: i => i === 4 ? 0.72 : 0.13 }), say: "One note in the middle is forced out; the rest stay quiet." }),
    accent: () => ({ ev: line(TUNE.slice(0, 8), { bpm: 112, vol: i => i % 4 === 0 ? 0.46 : 0.15 }), say: "The first note of each group of four has an accent." }),
    marcato: () => ({ ev: line(TUNE.slice(0, 8), { bpm: 112, vol: i => i % 4 === 0 ? 0.74 : 0.15, len: i => i % 4 === 0 ? 0.6 : 0.9 }), say: "The first note of each group of four has a strong accent." }),
    legato: () => ({ ev: line(TUNE, { bpm: 104, vol: 0.22, len: 1.05 }), say: "Each note runs into the next with no gap." }),
    stacc: () => ({ ev: line(TUNE, { bpm: 104, vol: 0.24, len: 0.3 }), say: "Each note is short, with a gap before the next." }),
    stacciss: () => ({ ev: line(TUNE, { bpm: 104, vol: 0.28, len: 0.11 }), say: "Each note is as short as possible." }),
    portato: () => ({ ev: line(TUNE, { bpm: 104, vol: 0.22, len: 0.7 }), say: "The notes are only slightly separated: between smooth and detached." }),
    tenuto: () => ({ ev: line(TUNE.slice(0, 5), { bpm: 92, vol: 0.3, len: 1 }), say: "Each note is held for its full length and gently pressed." }),
    tie: () => ({ ev: [{ m: G, t: 0, d: 0.6, v: 0.22 }, { m: G, t: 0.75, d: 0.6, v: 0.22 }, { m: G, t: 2.1, d: 1.4, v: 0.22 }], say: "First two separate notes. Then the same two notes tied: one long sound." }),
    pause: () => { const a = line([60, 62, 64, 65], { bpm: 100, vol: 0.22, beats: [1, 1, 1, 3] }); return { ev: a.concat(line([64, 62, 60], { bpm: 100, vol: 0.22 }, a.end)), say: "The fourth note has a pause: it is held longer than its written length." }; },
    "8va": () => { const a = line(TUNE.slice(0, 5), { bpm: 112, vol: 0.22 }); return { ev: a.concat(line(TUNE.slice(0, 5).map(m => m + 12), { bpm: 112, vol: 0.22 }, a.end + 0.3)), say: "The same five notes, then again an octave higher." }; },
    accel: () => ({ ev: line(TUNE.concat([62, 64, 65]), { bpm: (i, n) => lerp(84, 190, i / (n - 1)), vol: 0.22 }), say: "The notes come closer and closer together." }),
    rall: () => ({ ev: line(TUNE, { bpm: (i, n) => lerp(150, 56, i / (n - 1)), vol: 0.22 }), say: "The notes spread further and further apart." }),
    atempo: () => { const a = line(TUNE.slice(0, 5), { bpm: 132, vol: 0.22 }); const b = line([65, 64, 62, 60], { bpm: (i, n) => lerp(118, 62, i / (n - 1)), vol: 0.22 }, a.end); return { ev: a.concat(b, line(TUNE.slice(0, 5), { bpm: 132, vol: 0.22 }, b.end)), say: "Quick, then a rallentando, then a tempo: the first speed returns." }; },
    piu: () => { const a = line(TUNE.slice(0, 5), { bpm: 88, vol: 0.22 }); return { ev: a.concat(line(TUNE.slice(0, 5), { bpm: 138, vol: 0.22 }, a.end + 0.35)), say: "The same notes twice. The second time has more movement: it is quicker." }; },
    meno: () => { const a = line(TUNE.slice(0, 5), { bpm: 138, vol: 0.22 }); return { ev: a.concat(line(TUNE.slice(0, 5), { bpm: 88, vol: 0.22 }, a.end + 0.35)), say: "The same notes twice. The second time has less movement: it is slower." }; },
    riten: () => { const a = line(TUNE.slice(0, 5), { bpm: 132, vol: 0.22 }); return { ev: a.concat(line([65, 64, 62, 60], { bpm: 80, vol: 0.22 }, a.end)), say: "After five notes the speed is held back: the notes that follow are slower." }; },
    allarg: () => ({ ev: line(TUNE, { bpm: (i, n) => lerp(126, 62, i / (n - 1)), vol: (i, n) => lerp(0.18, 0.5, i / (n - 1)), len: 1 }), say: "The music broadens: slower and fuller." }),
    trill: () => { const ev = []; for (let i = 0; i < 14; i++) ev.push({ m: i % 2 ? 69 : 67, t: i * 0.075, d: 0.07, v: 0.2 }); ev.push({ m: 67, t: 14 * 0.075, d: 0.5, v: 0.2 }); return { ev, say: "The written note alternates quickly with the note above." }; },
    umord: () => ({ ev: [{ m: 67, t: 0, d: 0.6, v: 0.2 }, { m: 67, t: 1, d: 0.07, v: 0.2 }, { m: 69, t: 1.08, d: 0.07, v: 0.2 }, { m: 67, t: 1.16, d: 0.6, v: 0.2 }], say: "First the plain note. Then with an upper mordent: note, note above, note." }),
    lmord: () => ({ ev: [{ m: 67, t: 0, d: 0.6, v: 0.2 }, { m: 67, t: 1, d: 0.07, v: 0.2 }, { m: 65, t: 1.08, d: 0.07, v: 0.2 }, { m: 67, t: 1.16, d: 0.6, v: 0.2 }], say: "First the plain note. Then with a lower mordent: note, note below, note." }),
    turn: () => ({ ev: [{ m: 67, t: 0, d: 0.6, v: 0.2 }, { m: 69, t: 1, d: 0.09, v: 0.2 }, { m: 67, t: 1.1, d: 0.09, v: 0.2 }, { m: 65, t: 1.2, d: 0.09, v: 0.2 }, { m: 67, t: 1.3, d: 0.6, v: 0.2 }], say: "First the plain note. Then with a turn: above, the note, below, the note." }),
    acciac: () => ({ ev: [{ m: 67, t: 0, d: 0.6, v: 0.2 }, { m: 69, t: 1, d: 0.045, v: 0.2 }, { m: 67, t: 1.05, d: 0.7, v: 0.22 }], say: "First the plain note. Then with an acciaccatura: a tiny crushed note just before it." }),
    appog: () => ({ ev: [{ m: 67, t: 0, d: 0.7, v: 0.2 }, { m: 69, t: 1.1, d: 0.36, v: 0.25 }, { m: 67, t: 1.46, d: 0.4, v: 0.18 }], say: "First the plain note. Then with an appoggiatura: the small note leans on the main note and, here, takes half of its time." }),
    rep: () => ({ ev: [{ m: G, t: 0, d: 0.26, v: 0.2 }, { m: G, t: 0.31, d: 0.26, v: 0.2 }, { m: G, t: 1.2, d: 0.12, v: 0.2 }, { m: G, t: 1.355, d: 0.12, v: 0.2 }, { m: G, t: 1.51, d: 0.12, v: 0.2 }, { m: G, t: 1.665, d: 0.12, v: 0.2 }], say: "One stroke on a crotchet: two quavers. Two strokes: four semiquavers." }),
    ped: () => { const ns = [48, 55, 60, 64, 67, 72]; const a = ns.map((m, i) => ({ m, t: i * 0.22, d: 2.6 - i * 0.22, v: 0.2, ring: 1, rel: 0.5 })); const b = ns.map((m, i) => ({ m, t: 3.4 + i * 0.22, d: 0.18, v: 0.2 })); return { ev: a.concat(b), say: "First with the right pedal: every note rings on. Then without it." }; },
    arp: () => { const ns = [60, 64, 67, 72]; return { ev: ns.map(m => ({ m, t: 0, d: 1, v: 0.16 })).concat(ns.map((m, i) => ({ m, t: 1.6 + i * 0.1, d: 1.5 - i * 0.1, v: 0.16 }))), say: "First the chord played together. Then spread from the bottom note upwards." }; }
  };
  function demo(spec) {
    const [kind, arg] = String(spec).split(":"); const make = DEMOS[kind]; if (!make) return null;
    const d = make(arg); const end = play(d.ev);
    return end ? d.say : "Sound is not available in this browser.";
  }
  function fx(kind) {
    if (!Store.d.opts.sfx) return;
    const ev = kind === "good" ? [{ m: 76, t: 0, d: 0.09, v: 0.08 }, { m: 79, t: 0.09, d: 0.16, v: 0.08 }]
      : kind === "done" ? [72, 76, 79, 84].map((m, i) => ({ m, t: i * 0.09, d: 0.2, v: 0.07 }))
      : [{ m: 55, t: 0, d: 0.2, v: 0.07 }];
    play(ev);
  }
  return { demo, fx, stop };
})();

/* the device's own voices, used to say a term aloud; only voices stored on the device are used */
const Speech = {
  voiceFor(lang) {
    if (!("speechSynthesis" in window)) return null;
    const vs = speechSynthesis.getVoices().filter(v => v.lang && v.lang.toLowerCase().startsWith(lang));
    return vs.find(v => v.localService) || null;
  },
  say(text, lang) {
    const v = this.voiceFor(lang); if (!v) return false;
    try { speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(text); u.voice = v; u.lang = v.lang; u.rate = 0.85; speechSynthesis.speak(u); return true; } catch (e) { return false; }
  }
};
try { if ("speechSynthesis" in window) speechSynthesis.getVoices(); } catch (e) {}
