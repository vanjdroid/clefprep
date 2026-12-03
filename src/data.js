/* ==========================================================================
   1. APP SETTINGS  (safe to edit)
   ========================================================================== */
const APP = {
  name: "ClefPrep",                            /* shown in the header; the browser-tab title is the <title> line of index.tpl.html */
  tag: "independent revision app",             /* always shown under the name */
  line: "Music words for Theory Grades 1 to 5",
  indie: "An independent revision app. Not affiliated with or endorsed by ABRSM.",
  storeKey: "abrsm-studios-v1",                /* label that progress is saved under in the browser. Kept from the app's first name so saved progress still loads */
  version: "1.0"
};

/* How long a word rests on each line of the stave before it is asked again.
   Index = line (box). These gaps are a sensible convention, not a proven optimum. */
const GAP_DAYS = [0, 0, 1, 3, 7, 14];
const GAP_TOP = 30;            // a word already on line 5 comes back after this many days
const SECURE_LINE = 4;         // line 4 = answered correctly on at least three different days
const SET_SIZE = 6;            // new words shown together in "Meet the words"

/* ==========================================================================
   2. WORD LIST  (source: ABRSM Discovering Music Theory, Grades 1 to 5, 2020)
   One object per term or sign.
     id   unique key              g    grade where it is new
     c    group (see GROUPS)      l    language: it / fr / de
     t    the term as printed     alt  other forms of the same word
     ab   abbreviations           dy   dynamic symbol (drawn, not typed)
     sg   sign drawing            m    meaning, in the exam's wording
     note extra explanation       hook memory hook
     hear sound demonstration     syn  similar-meaning set   fam  wider family
   ========================================================================== */
const GROUPS = {
  dyn:   { name: "Dynamics", help: "how loud or quiet the music is" },
  tempo: { name: "Tempo", help: "how fast or slow the music goes" },
  expr:  { name: "Expression", help: "the mood or style of the music" },
  art:   { name: "Articulation", help: "how each note is played" },
  rep:   { name: "Repeats and directions", help: "where to go in the music" },
  gen:   { name: "General words", help: "a small word that joins or changes other terms" },
  str:   { name: "Strings", help: "an instruction for bowed string players" },
  pno:   { name: "Piano", help: "pedals and hands at the piano" },
  orn:   { name: "Ornaments", help: "a decoration added to a note" }
};
const LANGS = { it: "Italian", fr: "French", de: "German" };

const WORDS = [
  /* ------------------------------ Grade 1 ------------------------------ */
  { id: "fortissimo", g: 1, c: "dyn", t: "fortissimo", ab: ["ff"], dy: "dynamicFF", lv: 6, m: "very loud", hook: "The ending -issimo means “very”.", hear: "dyn:6" },
  { id: "forte", g: 1, c: "dyn", t: "forte", ab: ["f"], dy: "dynamicForte", lv: 5, m: "loud", hook: "Think of force.", hear: "dyn:5" },
  { id: "mezzoforte", g: 1, c: "dyn", t: "mezzo forte", ab: ["mf"], dy: "dynamicMF", lv: 4, m: "moderately loud", hook: "Mezzo means “half”, so this is half loud.", hear: "dyn:4" },
  { id: "pianissimo", g: 1, c: "dyn", t: "pianissimo", ab: ["pp"], dy: "dynamicPP", lv: 1, m: "very quiet", hook: "Piano plus -issimo, “very”.", hear: "dyn:1" },
  { id: "piano", g: 1, c: "dyn", t: "piano", ab: ["p"], dy: "dynamicPiano", lv: 2, m: "quiet", hook: "The instrument’s full name, pianoforte, means “quiet and loud”.", hear: "dyn:2" },
  { id: "mezzopiano", g: 1, c: "dyn", t: "mezzo piano", ab: ["mp"], dy: "dynamicMP", lv: 3, m: "moderately quiet", hook: "Mezzo means “half”, so this is half quiet.", hear: "dyn:3" },
  { id: "crescendo", g: 1, c: "dyn", t: "crescendo", ab: ["cresc."], m: "gradually getting louder", hook: "The sound grows, like the word increase.", hear: "cresc", fam: "louder" },
  { id: "decrescendo", g: 1, c: "dyn", t: "decrescendo", ab: ["decresc."], m: "gradually getting quieter", hook: "Like decrease. It means the same as diminuendo.", hear: "dim", syn: "quieter", fam: "quieter" },
  { id: "diminuendo", g: 1, c: "dyn", t: "diminuendo", ab: ["dim."], m: "gradually getting quieter", hook: "Like diminish. It means the same as decrescendo.", hear: "dim", syn: "quieter", fam: "quieter" },

  { id: "allegro", g: 1, c: "tempo", t: "allegro", m: "quick", hook: "In Italian the word also means cheerful.", hear: "tempo:132", tier: 4, syn: "quick", fam: "quick" },
  { id: "allegretto", g: 1, c: "tempo", t: "allegretto", m: "fairly quick", hook: "The ending -etto means “a little”: a little allegro.", hear: "tempo:112", tier: 3, fam: "quick" },
  { id: "moderato", g: 1, c: "tempo", t: "moderato", m: "at a moderate speed", hook: "It looks like the word moderate.", hear: "tempo:96", tier: 2, syn: "moderate", fam: "medium" },
  { id: "andante", g: 1, c: "tempo", t: "andante", m: "at a medium speed", hook: "From the Italian for walking: a walking pace.", hear: "tempo:76", tier: 2, fam: "medium" },
  { id: "adagio", g: 1, c: "tempo", t: "adagio", m: "slow", hook: "From ad agio, “at ease”.", hear: "tempo:58", tier: 1, syn: "slow", fam: "slow" },
  { id: "accelerando", g: 1, c: "tempo", t: "accelerando", ab: ["accel."], m: "gradually getting quicker", hook: "Like accelerate.", hear: "accel", syn: "faster", fam: "faster" },
  { id: "rallentando", g: 1, c: "tempo", t: "rallentando", ab: ["rall."], m: "gradually getting slower", hook: "It has lento, the word for slow, inside it.", hear: "rall", syn: "slower", fam: "slower" },
  { id: "ritardando", g: 1, c: "tempo", t: "ritardando", ab: ["ritard.", "rit."], m: "gradually getting slower", hook: "Think of tardy, meaning late: each beat arrives a little later.", hear: "rall", syn: "slower", fam: "slower" },
  { id: "atempo", g: 1, c: "tempo", t: "a tempo", m: "in time", note: "Go back to the original speed. It usually follows a rall. or rit.", hear: "atempo" },

  { id: "cantabile", g: 1, c: "expr", t: "cantabile", m: "in a singing style", hook: "Related to chant and cantata: singing words.", syn: "singing", fam: "singing" },
  { id: "dacapo", g: 1, c: "rep", t: "da capo", ab: ["D.C."], m: "repeat from the beginning", hook: "Capo means “head”: go back to the head of the music." },
  { id: "dolce", g: 1, c: "expr", t: "dolce", m: "sweet", hook: "In Italy, dolci are sweets and desserts.", syn: "sweet", fam: "sweet" },
  { id: "fine", g: 1, c: "rep", t: "fine", m: "the end", note: "Al fine means “up to the end”. Say “fee-nay”.", hook: "Like finish and final." },
  { id: "legato", g: 1, c: "art", t: "legato", m: "smoothly", hook: "It means “tied together”: each note joins the next.", hear: "legato" },
  { id: "staccato", g: 1, c: "art", t: "staccato", ab: ["stacc."], m: "detached", hook: "Each note is short and separate from the next.", hear: "stacc" },

  { id: "s_cresc", g: 1, c: "dyn", k: "sign", t: "crescendo sign", sg: "hairCresc", m: "gradually getting louder", note: "The sign for crescendo. The lines open as the sound grows.", hear: "cresc", fam: "louder" },
  { id: "s_dim", g: 1, c: "dyn", k: "sign", t: "diminuendo sign", sg: "hairDim", m: "gradually getting quieter", note: "The sign for decrescendo or diminuendo. The lines close as the sound fades.", hear: "dim", fam: "quieter" },
  { id: "s_accent", g: 1, c: "art", k: "sign", t: "accent", sg: "accent", m: "accent the note", note: "Play the note with emphasis.", hear: "accent", fam: "accent" },
  { id: "s_slur", g: 1, c: "art", k: "sign", t: "slur", sg: "slur", m: "slur: perform smoothly", fam: "slur", note: "A curved line over notes of different pitch.", hear: "legato" },
  { id: "s_tie", g: 1, c: "art", k: "sign", t: "tie", sg: "tie", m: "tie: hold for the value of both notes", note: "A curved line joining two notes of the same pitch.", hear: "tie" },
  { id: "s_stacc", g: 1, c: "art", k: "sign", t: "staccato dot", sg: "staccDot", m: "staccato: detached", note: "A dot above or below the note head.", hear: "stacc" },
  { id: "s_pause", g: 1, c: "art", k: "sign", t: "pause", sg: "fermata", m: "pause on the note or rest", hear: "pause" },
  { id: "s_mm", g: 1, c: "tempo", k: "sign", t: "metronome mark", sg: "mm60", m: "60 crotchet beats in a minute", note: "The number tells you how many beats fit into one minute." },
  { id: "s_repeat", g: 1, c: "rep", k: "sign", t: "repeat marks", sg: "repeat", m: "repeat the section between the two signs", note: "If the first sign is missing, repeat from the beginning." },

  /* ------------------------------ Grade 2 ------------------------------ */
  { id: "fortepiano", g: 2, c: "dyn", t: "fortepiano", ab: ["fp"], dy: "dynamicFortePiano", m: "loud, then immediately quiet", hear: "fp" },
  { id: "presto", g: 2, c: "tempo", t: "presto", m: "fast", note: "Quicker than allegro.", hook: "As in “hey presto”: quick as a magic trick.", hear: "tempo:176", tier: 5, fam: "quick" },
  { id: "vivace", g: 2, c: "tempo", t: "vivace", alt: ["vivo"], m: "lively, quick", hook: "Like vivid: full of life.", hear: "tempo:152", tier: 4, syn: "lively", fam: "quick" },
  { id: "lento", g: 2, c: "tempo", t: "lento", m: "slow", note: "Slower than adagio.", hook: "Rallentando has lento inside it.", hear: "tempo:52", tier: 1, syn: "slow", fam: "slow" },
  { id: "largo", g: 2, c: "tempo", t: "largo", m: "slow, stately", note: "The same speed as lento, or slower.", hook: "Like large: broad and unhurried.", hear: "tempo:46", tier: 1, fam: "slow" },
  { id: "grave", g: 2, c: "tempo", t: "grave", m: "very slow, solemn", hook: "Like the English word grave, meaning serious.", hear: "tempo:40", tier: 1, fam: "slow" },
  { id: "piumosso", g: 2, c: "tempo", t: "più mosso", m: "more movement, quicker", hook: "Più means “more”.", hear: "piu", fam: "faster" },
  { id: "menomosso", g: 2, c: "tempo", t: "meno mosso", m: "less movement, slower", hook: "Meno means “less”.", hear: "meno", fam: "slower" },
  { id: "ritenuto", g: 2, c: "tempo", t: "ritenuto", ab: ["riten.", "rit."], m: "getting slower, held back", hook: "Like retain: the speed is held back.", hear: "riten", syn: "heldback", fam: "slower" },
  { id: "conmoto", g: 2, c: "tempo", t: "con moto", m: "with movement", hook: "Con means “with”; moto is like motion." },
  { id: "allargando", g: 2, c: "tempo", t: "allargando", m: "broadening", hook: "It has largo inside it: the music broadens out.", hear: "allarg", fam: "slower" },
  { id: "dalsegno", g: 2, c: "rep", t: "dal segno", ab: ["D.S."], m: "repeat from the sign", note: "Go back to the sign shown here and play on from there.", sgNote: "segno" },
  { id: "espressivo", g: 2, c: "expr", t: "espressivo", ab: ["espress."], m: "expressive", hook: "It looks like the word expressive." },
  { id: "grazioso", g: 2, c: "expr", t: "grazioso", m: "graceful", hook: "Like gracious and graceful." },
  { id: "allamarcia", g: 2, c: "expr", t: "alla marcia", m: "in the style of a march", hook: "Alla means “in the style of”; marcia is a march." },
  { id: "molto", g: 2, c: "gen", t: "molto", m: "very, much", note: "Molto allegro means very quick.", syn: "very", fam: "very" },
  { id: "nontroppo", g: 2, c: "gen", t: "non troppo", m: "not too much", note: "Allegro ma non troppo means quick, but not too much." },
  { id: "poco", g: 2, c: "gen", t: "poco", m: "a little", note: "Poco rall. means slowing down a little." },
  { id: "pocoapoco", g: 2, c: "gen", t: "poco a poco", m: "little by little", note: "Poco a poco cresc. means getting louder little by little." },
  { id: "con", g: 2, c: "gen", t: "con", alt: ["col"], m: "with" },
  { id: "e", g: 2, c: "gen", t: "e", alt: ["ed"], m: "and" },
  { id: "ma", g: 2, c: "gen", t: "ma", m: "but" },
  { id: "meno", g: 2, c: "gen", t: "meno", m: "less" },
  { id: "piu", g: 2, c: "gen", t: "più", m: "more" },
  { id: "senza", g: 2, c: "gen", t: "senza", m: "without", hook: "The opposite of con." },

  { id: "s_marcato", g: 2, c: "art", k: "sign", t: "strong accent", sg: "marcato", m: "strong accent", note: "Play the note with strong emphasis.", hear: "marcato", fam: "accent" },
  { id: "s_portato", g: 2, c: "art", k: "sign", t: "dots under a slur", sg: "portato", m: "slightly separated", hear: "portato" },
  { id: "s_stacciss", g: 2, c: "art", k: "sign", t: "staccatissimo", sg: "stacciss", m: "staccatissimo: very detached", note: "A small wedge above or below the note.", hear: "stacciss" },
  { id: "s_tenuto", g: 2, c: "art", k: "sign", t: "line above or below a note", sg: "tenuto", m: "give the note slight pressure", hear: "tenuto" },
  { id: "s_8va", g: 2, c: "rep", k: "sign", t: "8va", sg: "ottava", m: "perform an octave higher", hear: "8va" },
  { id: "s_multirest", g: 2, c: "rep", k: "sign", t: "multi-bar rest", sg: "multirest", m: "rest for the number of bars shown" },
  { id: "s_first", g: 2, c: "rep", k: "sign", t: "first-time bar", sg: "volta1", m: "play this bar the first time through", note: "It is called a first-time bar and belongs to a repeated section." },
  { id: "s_second", g: 2, c: "rep", k: "sign", t: "second-time bar", sg: "volta2", m: "play this bar the second time through", note: "It is called a second-time bar and belongs to a repeated section." },

  /* ------------------------------ Grade 3 ------------------------------ */
  { id: "sforzando", g: 3, c: "dyn", t: "sforzando", alt: ["sforzato"], ab: ["sf", "sfz"], dy: "dynamicSforzando1", m: "forced, accented", hook: "Like force: one note is forced out.", hear: "sfz", fam: "accent" },
  { id: "andantino", g: 3, c: "tempo", t: "andantino", m: "slightly faster than andante", note: "It can also mean slightly slower than andante.", hook: "The ending -ino means “little”: a little andante.", fam: "medium" },
  { id: "prestissimo", g: 3, c: "tempo", t: "prestissimo", m: "very fast", hook: "Presto plus -issimo, “very”.", hear: "tempo:200", tier: 6, fam: "quick" },
  { id: "agitato", g: 3, c: "expr", t: "agitato", m: "agitated", hook: "It looks like the word agitated." },
  { id: "animato", g: 3, c: "expr", t: "animato", m: "animated, lively", hook: "It looks like the word animated.", syn: "animated", fam: "quick" },
  { id: "conforza", g: 3, c: "expr", t: "con forza", m: "with force", hook: "Con means “with”; forza is force.", fam: "accent" },
  { id: "energico", g: 3, c: "expr", t: "energico", m: "energetic" },
  { id: "giocoso", g: 3, c: "expr", t: "giocoso", m: "playful, merry", hook: "Like joke and jocular.", syn: "playful", fam: "playful" },
  { id: "leggiero", g: 3, c: "expr", t: "leggiero", m: "light", hook: "Nimble, never heavy. The opposite of pesante." },
  { id: "maestoso", g: 3, c: "expr", t: "maestoso", m: "majestic", hook: "Like majesty." },
  { id: "marcato", g: 3, c: "expr", t: "marcato", ab: ["marc."], m: "emphatic, accented", hook: "Like marked: each note is marked out.", fam: "accent" },
  { id: "pesante", g: 3, c: "expr", t: "pesante", m: "heavy", hook: "The opposite of leggiero." },
  { id: "risoluto", g: 3, c: "expr", t: "risoluto", m: "bold, strong", hook: "Like resolute." },
  { id: "scherzando", g: 3, c: "expr", t: "scherzando", m: "playful, joking", hook: "A scherzo is a playful piece. The word means “joke”.", syn: "playful", fam: "playful" },
  { id: "semplice", g: 3, c: "expr", t: "semplice", m: "simple, plain", hook: "It looks like the word simple." },
  { id: "sostenuto", g: 3, c: "expr", t: "sostenuto", ab: ["sost."], m: "sustained", hook: "It looks like the word sustained." },
  { id: "tranquillo", g: 3, c: "expr", t: "tranquillo", m: "calm", hook: "Like tranquil.", syn: "calm", fam: "calm" },
  { id: "triste", g: 3, c: "expr", t: "triste", alt: ["tristamente"], m: "sad, sorrowful", syn: "sad", fam: "sad" },
  { id: "ben", g: 3, c: "gen", t: "ben", m: "well", note: "Ben marcato means well accented." },
  { id: "prima", g: 3, c: "gen", t: "prima", alt: ["primo"], m: "first", hook: "Like prime and primary." },
  { id: "sempre", g: 3, c: "gen", t: "sempre", m: "always", note: "Sempre legato means always smooth." },
  { id: "simile", g: 3, c: "gen", t: "simile", m: "in the same way", hook: "Like similar: carry on in the same way." },
  { id: "subito", g: 3, c: "gen", t: "subito", ab: ["sub."], m: "suddenly", note: "Subito piano means suddenly quiet." },

  /* ------------------------------ Grade 4 ------------------------------ */
  { id: "comodo", g: 4, c: "tempo", t: "comodo", alt: ["tempo comodo"], m: "convenient, at a comfortable speed", hook: "Think comfortable.", fam: "medium" },
  { id: "conbrio", g: 4, c: "tempo", t: "con brio", m: "with vigour, lively", hook: "English borrowed the word: to do something with brio.", fam: "quick" },
  { id: "larghetto", g: 4, c: "tempo", t: "larghetto", m: "rather slow", hook: "The ending -etto means “a little”: a little largo, so not quite as slow.", hear: "tempo:62", tier: 1, fam: "slow" },
  { id: "rubato", g: 4, c: "tempo", t: "rubato", alt: ["tempo rubato"], m: "with some freedom of time", hook: "It means “robbed”: time is taken from one note and given to another." },
  { id: "stringendo", g: 4, c: "tempo", t: "stringendo", m: "gradually getting faster", hook: "It means “tightening”: the music presses forward.", hear: "accel", syn: "faster", fam: "faster" },
  { id: "affettuoso", g: 4, c: "expr", t: "affettuoso", m: "tenderly", hook: "Like affectionate." },
  { id: "amabile", g: 4, c: "expr", t: "amabile", m: "pleasant", hook: "Like amiable." },
  { id: "appassionato", g: 4, c: "expr", t: "appassionato", m: "with passion", hook: "It has passion inside it." },
  { id: "deciso", g: 4, c: "expr", t: "deciso", m: "with determination", hook: "Like decisive." },
  { id: "mesto", g: 4, c: "expr", t: "mesto", m: "sad", syn: "sad", fam: "sad" },
  { id: "misterioso", g: 4, c: "expr", t: "misterioso", m: "mysterious", hook: "It looks like the word mysterious." },
  { id: "ritmico", g: 4, c: "expr", t: "ritmico", m: "rhythmically", hook: "It looks like the word rhythmic." },
  { id: "allabreve", g: 4, c: "gen", t: "alla breve", m: "with a minim beat", note: "The beat is a minim, as in 2/2 time." },
  { id: "assai", g: 4, c: "gen", t: "assai", m: "very", note: "Allegro assai means very quick.", syn: "very", fam: "very" },
  { id: "comeprima", g: 4, c: "gen", t: "come prima", m: "as before", hook: "Prima means “first”: as it was at first." },

  { id: "anime", g: 4, c: "expr", l: "fr", t: "animé", m: "animated, lively", note: "The Italian word is animato.", syn: "animated", fam: "quick" },
  { id: "douce", g: 4, c: "expr", l: "fr", t: "douce", m: "sweet", note: "The Italian word is dolce.", syn: "sweet", fam: "sweet" },
  { id: "lent", g: 4, c: "tempo", l: "fr", t: "lent", m: "slow", note: "The Italian words are adagio and lento.", hear: "tempo:52", tier: 1, syn: "slow", fam: "slow" },
  { id: "modere", g: 4, c: "tempo", l: "fr", t: "modéré", m: "at a moderate speed", note: "The Italian word is moderato.", hear: "tempo:96", tier: 2, syn: "moderate", fam: "medium" },
  { id: "retenu", g: 4, c: "tempo", l: "fr", t: "retenu", m: "held back", note: "The Italian word is ritenuto.", syn: "heldback", fam: "slower" },
  { id: "vite", g: 4, c: "tempo", l: "fr", t: "vite", m: "quick", note: "The Italian word is allegro.", hear: "tempo:132", tier: 4, syn: "quick", fam: "quick" },

  { id: "pizzicato", g: 4, c: "str", t: "pizzicato", ab: ["pizz."], m: "pluck with the fingers", note: "Written for bowed string instruments such as the violin." },
  { id: "arco", g: 4, c: "str", t: "arco", m: "play with the bow", note: "It follows pizzicato, to tell the player to use the bow again.", hook: "Arco means “bow”." },
  { id: "s_downbow", g: 4, c: "str", k: "sign", t: "down-bow", sg: "downbow", m: "down-bow", note: "The player pulls the bow, moving from the end held in the hand towards the tip." },
  { id: "s_upbow", g: 4, c: "str", k: "sign", t: "up-bow", sg: "upbow", m: "up-bow", note: "The player pushes the bow, moving from the tip towards the hand." },
  { id: "s_bowslur", g: 4, c: "str", k: "sign", t: "slur in string music", sg: "slur", ctx: "In string music,", m: "play all the notes in the slur with one bow-stroke", fam: "slur" },
  { id: "sulg", g: 4, c: "str", t: "sul G", m: "play on the G string", note: "The G string is the lowest of a violin’s four strings." },
  { id: "suld", g: 4, c: "str", t: "sul D", m: "play on the D string", note: "On a violin, the D string is the next one up from the G string." },
  { id: "consordini", g: 4, c: "str", t: "con sordini", ab: ["con sord."], m: "with mutes", note: "The French term is avec sourdines. Brass players use the same words." },
  { id: "senzasordini", g: 4, c: "str", t: "senza sordini", ab: ["senza sord."], m: "without mutes", note: "The French term is sans sourdines." },

  { id: "s_trill", g: 4, c: "orn", k: "sign", t: "trill", sg: "trill", m: "trill", note: "Quickly alternate the written note with the note above.", hear: "trill" },
  { id: "s_umord", g: 4, c: "orn", k: "sign", t: "upper mordent", sg: "umord", m: "upper mordent", note: "The written note, the note above, then the written note again, very quickly.", hear: "umord" },
  { id: "s_lmord", g: 4, c: "orn", k: "sign", t: "lower mordent", sg: "lmord", m: "lower mordent", note: "The written note, the note below, then the written note again, very quickly.", hear: "lmord" },
  { id: "s_turn", g: 4, c: "orn", k: "sign", t: "turn", sg: "turn", m: "turn", note: "Four notes that curl around the written note: the note above, the note itself, the note below, the note itself. Also called an upper turn.", hear: "turn" },
  { id: "s_acciac", g: 4, c: "orn", k: "sign", t: "acciaccatura", sg: "acciac", m: "acciaccatura", note: "A small note with a stroke through it, played as quickly as possible. Also called a grace note.", hear: "acciac" },
  { id: "s_appog", g: 4, c: "orn", k: "sign", t: "appoggiatura", sg: "appog", m: "appoggiatura", note: "A small note with no stroke. It leans on the main note and takes part of its time.", hear: "appog" },
  { id: "s_tremolo", g: 4, c: "rep", k: "sign", t: "repeated-note strokes", sg: "tremolo", m: "repeat the note in shorter time values", note: "One stroke through the stem means repeated quavers. Two strokes mean repeated semiquavers.", hear: "rep" },
  { id: "s_repbar", g: 4, c: "rep", k: "sign", t: "repeat-bar sign", sg: "repbar", m: "repeat the previous bar" },

  /* ------------------------------ Grade 5 ------------------------------ */
  { id: "aniente", g: 5, c: "dyn", t: "a niente", m: "to nothing", hook: "Niente means “nothing”: fade until no sound is left.", hear: "niente", fam: "quieter" },
  { id: "morendo", g: 5, c: "dyn", t: "morendo", m: "dying away", hook: "Like mortal: the sound dies.", hear: "morendo", syn: "dying", fam: "quieter" },
  { id: "perdendosi", g: 5, c: "dyn", t: "perdendosi", m: "dying away", hook: "It means “losing itself”.", hear: "morendo", syn: "dying", fam: "quieter" },
  { id: "rinforzando", g: 5, c: "dyn", t: "rinforzando", ab: ["rinf.", "rf", "rfz"], m: "reinforcing", hook: "Like reinforce.", fam: "accent" },
  { id: "smorzando", g: 5, c: "dyn", t: "smorzando", ab: ["smorz."], m: "dying away", hook: "Smorzare means to dampen or put out, like a candle.", hear: "morendo", syn: "dying", fam: "quieter" },
  { id: "sottovoce", g: 5, c: "dyn", t: "sotto voce", m: "in an undertone", hook: "It means “under the voice”." },
  { id: "largamente", g: 5, c: "tempo", t: "largamente", m: "broadly", hook: "From largo, like allargando.", fam: "slower" },
  { id: "cantando", g: 5, c: "expr", t: "cantando", m: "singing", hook: "Like cantabile.", syn: "singing", fam: "singing" },
  { id: "condolore", g: 5, c: "expr", t: "con dolore", m: "with grief", fam: "sad" },
  { id: "conspirito", g: 5, c: "expr", t: "con spirito", m: "with spirit", fam: "quick" },
  { id: "doloroso", g: 5, c: "expr", t: "doloroso", m: "sorrowful", syn: "sad", fam: "sad" },
  { id: "sonoro", g: 5, c: "expr", t: "sonoro", m: "resonant, with rich tone", hook: "Like sonorous." },
  { id: "adlibitum", g: 5, c: "gen", t: "ad libitum", ab: ["ad lib."], m: "at choice", hook: "Like an ad lib: the player decides." },
  { id: "attacca", g: 5, c: "gen", t: "attacca", m: "go straight on", note: "Start the next part of the music without a break." },
  { id: "quasi", g: 5, c: "gen", t: "quasi", m: "as if, resembling" },

  { id: "langsam", g: 5, c: "tempo", l: "de", t: "langsam", m: "slow", note: "The Italian words are adagio and lento; the French word is lent.", hear: "tempo:54", tier: 1, syn: "slow", fam: "slow" },
  { id: "lebhaft", g: 5, c: "tempo", l: "de", t: "lebhaft", m: "lively", note: "The Italian word is vivace.", hook: "Leben means “to live”.", hear: "tempo:144", syn: "lively", fam: "quick" },
  { id: "massig", g: 5, c: "tempo", l: "de", t: "mässig", m: "at a moderate speed", note: "The Italian word is moderato; the French word is modéré.", hook: "From the German word for “measure”: a measured, moderate speed.", hear: "tempo:96", tier: 2, syn: "moderate", fam: "medium" },
  { id: "ruhig", g: 5, c: "expr", l: "de", t: "ruhig", m: "peaceful", note: "The Italian word is tranquillo.", hook: "Ruhe means “quiet” or “rest”.", syn: "calm", fam: "calm" },
  { id: "schnell", g: 5, c: "tempo", l: "de", t: "schnell", m: "fast", note: "The Italian words are allegro and presto; the French word is vite.", hear: "tempo:140", tier: 4, syn: "quick", fam: "quick" },
  { id: "traurig", g: 5, c: "expr", l: "de", t: "traurig", m: "sad", note: "The Italian word is mesto.", hook: "Trauer means “sorrow”.", syn: "sad", fam: "sad" },

  { id: "s_ped", g: 5, c: "pno", k: "sign", t: "pedal mark", sg: "ped", m: "press the right pedal", fam: "rped", note: "The right pedal is the sustain pedal. Release it at the star, or where the line ends.", hear: "ped" },
  { id: "conpedale", g: 5, c: "pno", t: "con pedale", m: "with the right pedal", fam: "rped" },
  { id: "senzapedale", g: 5, c: "pno", t: "senza pedale", m: "without the right pedal" },
  { id: "unacorda", g: 5, c: "pno", t: "una corda", m: "press the left pedal", hook: "It means “one string”." },
  { id: "trecorde", g: 5, c: "pno", t: "tre corde", m: "release the left pedal", hook: "It means “three strings”." },
  { id: "manosinistra", g: 5, c: "pno", t: "mano sinistra", ab: ["m.s."], m: "with the left hand", hook: "Sinistra means “left”." },
  { id: "manodestra", g: 5, c: "pno", t: "mano destra", ab: ["m.d."], m: "with the right hand", hook: "Destra means “right”, like dexterity." },
  { id: "s_arp", g: 5, c: "pno", k: "sign", t: "spread-chord sign", sg: "arp", m: "spread the chord from the bottom", note: "Play the notes one after another, lowest first. The sign also appears in harp music.", hear: "arp" }
];

/* Families whose members differ only by degree (slow, very slow, rather slow).
   Members of other families never appear as wrong answers for one another. */
const GRADED_FAMS = { slow: 1, quick: 1 };

/* Abbreviations that could stand for two different terms: never asked on their own. */
const AMBIGUOUS_ABBR = { "rit.": 1 };

/* Phrases made from the words above. one[0] is the right meaning; the rest are wrong answers. */
const PHRASES = [
  { g: 1, t: "andante cantabile", one: ["at a medium speed, in a singing style", "slow, in a singing style", "at a medium speed, smoothly", "quick and sweet"] },
  { g: 1, t: "adagio cantabile", one: ["slow, in a singing style", "quick, in a singing style", "slow and detached", "at a medium speed, sweetly"], from: "Beethoven" },
  { g: 1, t: "allegro moderato", one: ["moderately quick", "moderately slow", "very quick", "gradually getting quicker"] },
  { g: 2, t: "molto allegro", one: ["very quick", "a little quick", "not too quick", "less quick"] },
  { g: 2, t: "molto vivace", one: ["very lively", "a little lively", "lively, but not too much", "less lively"], from: "Chopin" },
  { g: 2, t: "allegro ma non troppo", one: ["quick, but not too much", "quick and very lively", "slow, but not too much", "without getting quicker"] },
  { g: 2, t: "andante ma non troppo", one: ["at a medium speed, but not too much", "at a medium speed, with more movement", "slow, but not too much", "much quicker than a medium speed"], from: "Tchaikovsky" },
  { g: 2, t: "poco a poco cresc.", one: ["getting louder little by little", "suddenly much louder", "getting quieter little by little", "a little quicker"] },
  { g: 2, t: "poco rall.", one: ["slowing down a little", "slowing down a lot", "getting a little quicker", "getting a little louder"] },
  { g: 2, t: "senza rall.", one: ["without slowing down", "slowing down a little", "without getting quicker", "slowing down very much"] },
  { g: 2, t: "andante con moto", one: ["at a medium speed, with movement", "at a medium speed, without movement", "slow, with less movement", "quick, with more movement"] },
  { g: 2, t: "più forte", one: ["louder", "quieter", "very loud", "less loud"] },
  { g: 2, t: "meno forte", one: ["less loud", "louder", "very loud", "moderately loud"] },
  { g: 2, t: "molto espressivo", one: ["very expressive", "a little expressive", "not too expressive", "without expression"] },
  { g: 2, t: "allegretto grazioso", one: ["fairly quick and graceful", "fairly quick and lively", "slow and graceful", "very quick and graceful"] },
  { g: 2, t: "dolce e legato", one: ["sweet and smooth", "sweet and detached", "loud and smooth", "graceful and detached"] },
  { g: 2, t: "cresc. molto", one: ["getting much louder", "getting a little louder", "getting much quieter", "very loud at once"] },
  { g: 3, t: "largo e pianissimo sempre", one: ["slow and stately, and always very quiet", "slow and stately, then suddenly quiet", "very slow, and always very loud", "broadening, and always quiet"], from: "Vivaldi" },
  { g: 3, t: "sempre staccato", one: ["always detached", "always smooth", "suddenly detached", "detached, as at first"] },
  { g: 3, t: "subito piano", one: ["suddenly quiet", "always quiet", "suddenly loud", "gradually getting quieter"] },
  { g: 3, t: "ben marcato", one: ["well accented", "always accented", "suddenly accented", "lightly, without accents"] },
  { g: 3, t: "poco sostenuto", one: ["a little sustained", "very sustained", "always sustained", "suddenly sustained"] },
  { g: 3, t: "allegro giocoso", one: ["quick, playful and merry", "quick and majestic", "slow and playful", "quick and agitated"], from: "Brahms" },
  { g: 3, t: "presto agitato", one: ["fast and agitated", "fast and playful", "very fast and calm", "slow and agitated"], from: "Beethoven" },
  { g: 3, t: "adagio sostenuto", one: ["slow and sustained", "slow and simple", "quick and sustained", "slow and heavy"], from: "Beethoven" },
  { g: 3, t: "allegro maestoso", one: ["quick and majestic", "quick and energetic", "slow and majestic", "quick and light"], from: "Clara Schumann" },
  { g: 3, t: "semplice e tranquillo", one: ["simple and calm", "sad and calm", "simple and heavy", "playful and calm"] },
  { g: 3, t: "alla marcia e molto marcato", one: ["in the style of a march, and very accented", "in the style of a march, and very smooth", "majestic, and a little accented", "like a march, getting much quicker"], from: "Grieg" },
  { g: 4, t: "allegro assai", one: ["very quick", "fairly quick", "not too quick", "quick, as before"] },
  { g: 4, t: "allegro con brio", one: ["quick, with vigour", "quick, with freedom of time", "quick, with a minim beat", "quick, with passion"], from: "Beethoven" },
  { g: 4, t: "allegro molto appassionato", one: ["very quick, with passion", "very quick, with determination", "quick and very tender", "quick, but not too passionate"], from: "Mendelssohn" },
  { g: 4, t: "moderato tempo rubato", one: ["at a moderate speed, with some freedom of time", "at a moderate speed, gradually getting faster", "at a comfortable speed, in strict time", "at a moderate speed, with a minim beat"], from: "Debussy" },
  { g: 4, t: "poco stringendo", one: ["getting a little faster", "getting a little slower", "much faster at once", "a little held back"] },
  { g: 4, t: "larghetto e mesto", one: ["rather slow and sad", "rather slow and tender", "very slow and mysterious", "rather quick and sad"] },
  { g: 5, t: "allegro con spirito", one: ["quick, with spirit", "quick, with grief", "quick, in an undertone", "quick, as if singing"] },
  { g: 5, t: "quasi allegretto", one: ["resembling an allegretto", "much quicker than an allegretto", "as before, fairly quick", "at choice, fairly quick"] },
  { g: 5, t: "dolce e cantando", one: ["sweet and singing", "sweet and dying away", "resonant and singing", "sad and singing"] },
  { g: 5, t: "sempre sotto voce", one: ["always in an undertone", "suddenly in an undertone", "always resonant", "always dying away"] }
];

/* ==========================================================================
   3. THE HALL: notable composers, each with a real marking from their music
   Every fact below was checked against the source named in src.
   words = ids from WORDS that appear in (or relate to) the marking.
   ========================================================================== */
const ERAS = {
  med: { name: "Medieval", tone: "#4d5866" },
  bar: { name: "Baroque", tone: "#6b3fa0" },
  cla: { name: "Classical", tone: "#17695a" },
  rom: { name: "Romantic", tone: "#a3263f" },
  mod: { name: "Modern", tone: "#2450b4" }
};
const HALL = [
  { id: "hildegard", rim: "HILDEGARD OF BINGEN", mono: "H", name: "Hildegard of Bingen", years: "c. 1098–1179", who: "German abbess and composer", era: "med",
    fact: "Around 1151 she wrote Ordo Virtutum, a sung drama in plainchant. Her music carries no tempo words: writing them into scores only became usual in the 17th and 18th centuries.",
    src: [["Wikipedia: Ordo Virtutum", "https://en.wikipedia.org/wiki/Ordo_Virtutum"], ["Wikipedia: Tempo", "https://en.wikipedia.org/wiki/Tempo"]] },
  { id: "vivaldi", rim: "ANTONIO VIVALDI", mono: "AV", name: "Antonio Vivaldi", years: "1678–1741", who: "Italian composer and violinist", era: "bar",
    piece: "“Spring” from The Four Seasons, second movement", mark: "Largo e pianissimo sempre", means: "Slow and stately, and always very quiet.", words: ["largo", "e", "pianissimo", "sempre"],
    fact: "Vivaldi published each of the four concertos with a sonnet describing the season.",
    src: [["Wikipedia: The Four Seasons (Vivaldi)", "https://en.wikipedia.org/wiki/The_Four_Seasons_(Vivaldi)"]] },
  { id: "bach", rim: "J. S. BACH", mono: "JSB", name: "Johann Sebastian Bach", years: "1685–1750", who: "German composer", era: "bar",
    piece: "Italian Concerto, BWV 971, second and third movements", mark: "Andante, then Presto", means: "At a medium speed, then fast.", words: ["andante", "presto"],
    fact: "The first movement has no tempo word at all. The concerto was published in 1735.",
    src: [["IMSLP: Italienisches Konzert, BWV 971", "https://imslp.org/wiki/Italienisches_Konzert,_BWV_971_(Bach,_Johann_Sebastian)"]] },
  { id: "handel", rim: "G. F. HANDEL", mono: "GFH", name: "George Frideric Handel", years: "1685–1759", who: "German-born composer who settled in London", era: "bar",
    piece: "“Ombra mai fu” from the opera Serse (1738)", mark: "Larghetto", means: "Rather slow.", words: ["larghetto", "largo"],
    fact: "This aria is nicknamed “Handel’s Largo”, yet the score says larghetto.",
    src: [["Wikipedia: Serse", "https://en.wikipedia.org/wiki/Serse"]] },
  { id: "saintgeorges", rim: "SAINT-GEORGES", mono: "JB", name: "Joseph Bologne, Chevalier de Saint-Georges", years: "1745–1799", who: "French violinist, conductor and composer, born in Guadeloupe", era: "cla",
    fact: "He was also a champion fencer. From 1773 he conducted the Paris orchestra Le Concert des Amateurs.",
    src: [["Wikipedia: Chevalier de Saint-Georges", "https://en.wikipedia.org/wiki/Chevalier_de_Saint-Georges"]] },
  { id: "haydn", rim: "JOSEPH HAYDN", mono: "JH", name: "Joseph Haydn", years: "1732–1809", who: "Austrian composer", era: "cla",
    piece: "Symphony No. 94, “Surprise” (1791), second movement", mark: "Andante", means: "At a medium speed.", words: ["andante", "fortissimo", "pianissimo"],
    fact: "The surprise is a sudden fortissimo chord straight after a pianissimo repeat of the tune.",
    src: [["Wikipedia: Symphony No. 94 (Haydn)", "https://en.wikipedia.org/wiki/Symphony_No._94_(Haydn)"]] },
  { id: "mozart", rim: "W. A. MOZART", mono: "WAM", name: "Wolfgang Amadeus Mozart", years: "1756–1791", who: "Austrian composer", era: "cla",
    piece: "Piano Sonata No. 11, K. 331, third movement", mark: "Alla turca – Allegretto", means: "In the Turkish style; fairly quick.", words: ["allegretto", "allamarcia"],
    fact: "Alla works here as it does in alla marcia: “in the style of”. The first movement is marked Andante grazioso.",
    src: [["Wikipedia: Piano Sonata No. 11 (Mozart)", "https://en.wikipedia.org/wiki/Piano_Sonata_No._11_(Mozart)"]] },
  { id: "beethoven", rim: "L. VAN BEETHOVEN", mono: "LvB", name: "Ludwig van Beethoven", years: "1770–1827", who: "German composer", era: "cla",
    piece: "Piano Sonata No. 14, “Moonlight”, first and last movements", mark: "Adagio sostenuto … Presto agitato", means: "Slow and sustained … fast and agitated.", words: ["adagio", "sostenuto", "presto", "agitato", "allabreve", "pianissimo", "piano"],
    fact: "The first movement is alla breve and stays between pianissimo and piano.",
    src: [["Wikipedia: Piano Sonata No. 14 (Beethoven)", "https://en.wikipedia.org/wiki/Piano_Sonata_No._14_(Beethoven)"]] },
  { id: "schubert", rim: "FRANZ SCHUBERT", mono: "FS", name: "Franz Schubert", years: "1797–1828", who: "Austrian composer", era: "rom",
    piece: "Wiegenlied (Cradle Song), D. 498", mark: "Langsam", ml: "de", means: "Slow.", words: ["langsam"],
    fact: "Schubert wrote over 600 songs, called Lieder. This one carries a German direction rather than an Italian one.",
    src: [["ABRSM, Discovering Music Theory Grade 5, p. 73", ""]] },
  { id: "hensel", rim: "FANNY HENSEL", mono: "FH", name: "Fanny Mendelssohn Hensel", years: "1805–1847", who: "German composer and pianist", era: "rom",
    piece: "String Quartet in E flat major (1834), first movement", mark: "Adagio ma non troppo", means: "Slow, but not too much.", words: ["adagio", "ma", "nontroppo"],
    fact: "The quartet stayed in manuscript and was not published until 1988.",
    src: [["IMSLP: String Quartet in E-flat major (Hensel)", "https://imslp.org/wiki/String_Quartet_in_E-flat_major_(Hensel%2C_Fanny)"], ["Old First Concerts programme note", "https://www.oldfirstconcerts.org/program-ivescollective-jan23/"]] },
  { id: "mendelssohn", rim: "FELIX MENDELSSOHN", mono: "FM", name: "Felix Mendelssohn", years: "1809–1847", who: "German composer", era: "rom",
    piece: "Violin Concerto in E minor, Op. 64, first movement", mark: "Allegro molto appassionato", means: "Very quick, with passion.", words: ["allegro", "molto", "appassionato"],
    fact: "The solo violin comes in almost at once, without the usual long orchestral opening.",
    src: [["Wikipedia: Violin Concerto (Mendelssohn)", "https://en.wikipedia.org/wiki/Violin_Concerto_(Mendelssohn)"]] },
  { id: "chopin", rim: "FRÉDÉRIC CHOPIN", mono: "FC", name: "Frédéric Chopin", years: "1810–1849", who: "Polish composer and pianist", era: "rom",
    piece: "Waltz in D flat major, Op. 64 No. 1, the “Minute” Waltz (1847)", mark: "Molto vivace", means: "Very lively.", words: ["molto", "vivace"],
    fact: "“Minute” was meant as small, not sixty seconds. A performance usually lasts between one and a half and two and a half minutes.",
    src: [["Wikipedia: Minute Waltz", "https://en.wikipedia.org/wiki/Minute_Waltz"]] },
  { id: "cschumann", rim: "CLARA SCHUMANN", mono: "CS", name: "Clara Schumann", years: "1819–1896", who: "German pianist and composer", era: "rom",
    piece: "Piano Concerto in A minor, Op. 7, first movement", mark: "Allegro maestoso", means: "Quick and majestic.", words: ["allegro", "maestoso"],
    fact: "She gave the first performance herself in Leipzig on 9 November 1835, aged 16, with Felix Mendelssohn conducting.",
    src: [["Wikipedia: Piano Concerto (Clara Schumann)", "https://en.wikipedia.org/wiki/Piano_Concerto_(Clara_Schumann)"]] },
  { id: "brahms", rim: "JOHANNES BRAHMS", mono: "JB", name: "Johannes Brahms", years: "1833–1897", who: "German composer", era: "rom",
    piece: "Symphony No. 4 in E minor, third movement", mark: "Allegro giocoso", means: "Quick, playful and merry.", words: ["allegro", "giocoso"],
    fact: "The symphony was first performed in Meiningen on 25 October 1885, with Brahms conducting.",
    src: [["Wikipedia: Symphony No. 4 (Brahms)", "https://en.wikipedia.org/wiki/Symphony_No._4_(Brahms)"], ["Cleveland Orchestra", "https://www.clevelandorchestra.com/works/brahms-symphony-no-4"]] },
  { id: "tchaikovsky", rim: "P. I. TCHAIKOVSKY", mono: "PT", name: "Pyotr Ilyich Tchaikovsky", years: "1840–1893", who: "Russian composer", era: "rom",
    piece: "“Dance of the Sugar Plum Fairy” from The Nutcracker (1892)", mark: "Andante ma non troppo", means: "At a medium speed, but not too much.", words: ["andante", "ma", "nontroppo"],
    fact: "The Nutcracker score is noted for its use of the celesta.",
    src: [["Wikipedia: The Nutcracker", "https://en.wikipedia.org/wiki/The_Nutcracker"]] },
  { id: "dvorak", rim: "ANTONÍN DVOŘÁK", mono: "AD", name: "Antonín Dvořák", years: "1841–1904", who: "Czech composer", era: "rom",
    piece: "Symphony No. 9, “From the New World”, second movement", mark: "Largo", means: "Slow, stately.", words: ["largo"],
    fact: "First performed at Carnegie Hall, New York, on 16 December 1893.",
    src: [["Wikipedia: Symphony No. 9 (Dvořák)", "https://en.wikipedia.org/wiki/Symphony_No._9_(Dvo%C5%99%C3%A1k)"]] },
  { id: "grieg", rim: "EDVARD GRIEG", mono: "EG", name: "Edvard Grieg", years: "1843–1907", who: "Norwegian composer", era: "rom",
    piece: "“In the Hall of the Mountain King” from Peer Gynt (1875)", mark: "Alla marcia e molto marcato", means: "In the style of a march, and very accented.", words: ["allamarcia", "e", "molto", "marcato", "accelerando", "crescendo"],
    fact: "The tune begins quietly in the lowest instruments, then speeds up and grows louder all the way to a very fast finish. In the words of your list, that is an accelerando and a crescendo.",
    src: [["IMSLP: Peer Gynt Suite No. 1, Op. 46 (score)", "https://imslp.org/wiki/Peer_Gynt_Suite_No.1,_Op.46_(Grieg,_Edvard)"], ["Wikipedia: In the Hall of the Mountain King", "https://en.wikipedia.org/wiki/In_the_Hall_of_the_Mountain_King"]] },
  { id: "debussy", rim: "CLAUDE DEBUSSY", mono: "CD", name: "Claude Debussy", years: "1862–1918", who: "French composer", era: "mod",
    piece: "“Clair de lune” from Suite bergamasque (published 1905)", mark: "Andante très expressif", ml: "fr", means: "At a medium speed, very expressive.", words: ["andante", "espressivo", "moderato", "rubato"],
    fact: "Très expressif is French. The first piece in the same suite is marked Moderato tempo rubato.",
    src: [["Wikipedia: Suite bergamasque", "https://en.wikipedia.org/wiki/Suite_bergamasque"]] },
  { id: "satie", rim: "ERIK SATIE", mono: "ES", name: "Erik Satie", years: "1866–1925", who: "French composer and pianist", era: "mod",
    piece: "Gymnopédie No. 1 (1888)", mark: "Lent et douloureux", ml: "fr", means: "Slow and painful.", words: ["lent"],
    fact: "All three Gymnopédies begin with the French word lent. The second adds triste and the third grave.",
    src: [["Wikipedia: Gymnopédies", "https://en.wikipedia.org/wiki/Gymnop%C3%A9dies"]] },
  { id: "beach", rim: "AMY BEACH", mono: "AB", name: "Amy Beach", years: "1867–1944", who: "American composer and pianist", era: "rom",
    piece: "“Gaelic” Symphony, Op. 32, first movement", mark: "Allegro con fuoco", means: "Quick, with fire.", words: ["allegro", "con"],
    fact: "First heard in Boston on 30 October 1896, it was the first symphony composed and published by an American woman.",
    src: [["Wikipedia: Gaelic Symphony", "https://en.wikipedia.org/wiki/Gaelic_Symphony"]] },
  { id: "coleridgetaylor", rim: "S. COLERIDGE-TAYLOR", mono: "SCT", name: "Samuel Coleridge-Taylor", years: "1875–1912", who: "British composer and conductor", era: "rom",
    fact: "His cantata Hiawatha’s Wedding Feast was first performed in 1898, when he was 23, conducted by his teacher Charles Villiers Stanford.",
    src: [["Wikipedia: Samuel Coleridge-Taylor", "https://en.wikipedia.org/wiki/Samuel_Coleridge-Taylor"]] },
  { id: "ravel", rim: "MAURICE RAVEL", mono: "MR", name: "Maurice Ravel", years: "1875–1937", who: "French composer", era: "mod",
    piece: "Boléro (1928)", mark: "Tempo di Bolero, moderato assai", means: "At the speed of a bolero, very moderate.", words: ["moderato", "assai", "pianissimo", "crescendo", "fortissimo"],
    fact: "It begins pianissimo and rises in one continuous crescendo to fortissimo, over a snare-drum rhythm played 169 times.",
    src: [["Wikipedia: Boléro", "https://en.wikipedia.org/wiki/Bol%C3%A9ro"]] },
  { id: "price", rim: "FLORENCE PRICE", mono: "FP", name: "Florence Price", years: "1887–1953", who: "American composer", era: "mod",
    piece: "Symphony No. 1 in E minor (1932), second movement", mark: "Largo, maestoso", means: "Slow and stately, majestic.", words: ["largo", "maestoso"],
    fact: "The Chicago Symphony Orchestra played it on 15 June 1933: the first symphony by a Black woman performed by a major American orchestra.",
    src: [["Wikipedia: Symphony No. 1 (Price)", "https://en.wikipedia.org/wiki/Symphony_No._1_(Price)"]] },
  { id: "boulanger", rim: "LILI BOULANGER", mono: "LB", name: "Lili Boulanger", years: "1893–1918", who: "French composer", era: "mod",
    fact: "In 1913, aged 19, she became the first woman to win the Prix de Rome for composition, with the cantata Faust et Hélène.",
    src: [["Wikipedia: Lili Boulanger", "https://en.wikipedia.org/wiki/Lili_Boulanger"]] }
];

/* ==========================================================================
   4. THE REAL EXAM  (source: practice papers in the five workbooks, ABRSM)
   ========================================================================== */
const EXAM = {
  total: 75, pass: 50, merit: 60, distinction: 65,
  rows: [
    { g: 1, time: "1½ hours", s6: "Terms and Signs", s6m: 5, words: "5 questions: tick one box out of four", s7m: 5 },
    { g: 2, time: "1½ hours", s6: "Terms and Signs", s6m: 5, words: "5 questions: tick one box out of four", s7m: 5 },
    { g: 3, time: "1½ hours", s6: "Terms and Signs", s6m: 5, words: "5 questions: tick one box out of four", s7m: 5 },
    { g: 4, time: "2 hours", s6: "Terms, Signs and Instruments", s6m: 10, words: "3 meanings, 1 similar meaning, 1 ornament; the other 5 marks are true or false statements", s7m: 10 },
    { g: 5, time: "2 hours", s6: "Terms, Signs and Instruments", s6m: 10, words: "3 meanings, 2 written-out ornaments; the other 5 marks are true or false statements", s7m: 10 }
  ]
};

/* ==========================================================================
   5. METHOD AND SOURCES  (shown on the Method page)
   ========================================================================== */
const EVIDENCE = [
  { idea: "Test yourself instead of re-reading", seen: "Anki, Quizlet, ABRSM’s own Terms and Signs quiz", ev: "Dunlosky and colleagues (2013) reviewed ten study techniques and gave practice testing their highest rating. Carpenter, Pan and Butler (2022) reach the same conclusion.", here: "Every activity asks first and shows the answer afterwards.", limit: "Works for motivated learners; it is not a cure-all (Dunlosky et al.)." },
  { idea: "Spread practice over days", seen: "Anki’s scheduler, Duolingo’s practice reminders, Leitner flashcard boxes", ev: "Kornell (2009): across three flashcard experiments, 90% of learners remembered more with spaced practice than with massed practice.", here: "The stave: a word moves up a line when you remember it, and waits 1, 3, 7, then 14 days before it is asked again.", limit: "No single best gap is known. These gaps are a convention you can change in the settings block of the code." },
  { idea: "Relearn on several different days", seen: "Successive relearning in university courses", ev: "Rawson and Dunlosky (2011) recommend recalling an item correctly three times, then relearning it three times at widely spaced intervals.", here: "A word counts as secure only when it reaches line 4: remembered on at least three different days.", limit: "Their studies used university students and course concepts." },
  { idea: "Try first, then look", seen: "Hint and reveal buttons in most quiz apps", ev: "Kornell, Hays and Bjork (2009): trying to answer and failing, then seeing the answer, led to better later learning than only reading the answer.", here: "Hint, then Reveal. A revealed word returns later in the same session and again the next day.", limit: "Laboratory studies with word pairs and trivia questions." },
  { idea: "Wrong answers that are worth rejecting", seen: "The exam itself: four choices from the same family", ev: "Little, Bjork, Bjork and Angello (2012): multiple-choice questions with plausible wrong answers also strengthened memory for those wrong answers’ own facts.", here: "Wrong choices come from the same group: tempo with tempo, signs with signs.", limit: "Two experiments with reading passages." },
  { idea: "Explain the mistake", seen: "Explanations after each answer", ev: "Shute (2008) reviewed research on formative feedback: feedback that explains tends to help more than a bare right or wrong.", here: "After a miss you see the right meaning, what your choice really belongs to, and a memory hook.", limit: "Effects depend on the learner and the task." },
  { idea: "Mix the topics", seen: "Shuffled review in flashcard apps", ev: "Dunlosky and colleagues (2013) rate interleaved practice as moderately useful.", here: "Level 5 and the daily review mix groups and grades.", limit: "Evidence is thinner than for testing and spacing." }
];
const APPS = [
  { name: "ABRSM Music Theory Trainer", what: "Over 6,000 questions; finishing a round unlocks the next level.", proof: "No published trial of its effect was found.", url: "https://apps.apple.com/us/app/id1415709055" },
  { name: "Duolingo", what: "A trained spacing model decides when to bring a word back.", proof: "In a live test the model raised daily engagement by 12% (Settles and Meeder, 2016). That is engagement, not exam marks.", url: "https://aclanthology.org/P16-1174/" },
  { name: "Anki", what: "Spaced flashcards the learner marks themselves.", proof: "Among 72 medical students, more Anki cards completed went with higher licensing-exam scores (Deng, Gluckstein and Larsen, 2015). An association, not proof of cause.", url: "https://pmc.ncbi.nlm.nih.gov/articles/PMC4673073" }
];
const SOURCES = [
  ["Words, meanings and exam layout", [
    ["ABRSM (2020). Discovering Music Theory: The ABRSM Grade 1, 2, 3, 4 and 5 Workbooks. Terms and signs chapters and practice exam papers.", ""],
    ["ABRSM. Online Music Theory: exam information (75 marks; pass 50, merit 60, distinction 65).", "https://gb.abrsm.org/en/our-exams/online-theory/exam-information/"],
    ["ABRSM (2020). Music Theory Grade 5 sample paper (2 hours; section marks).", "https://www.stjosephs.uk.net/wp-content/uploads/2023/08/music-theory-grade-5-sample-paper-200722.pdf"],
    ["MyMusicTheory. Exam boards compared (1½ hours for Grades 1 to 3, 2 hours for Grades 4 and 5).", "https://mymusictheory.com/?p=29483"]
  ]],
  ["How people learn", [
    ["Dunlosky, Rawson, Marsh, Nathan and Willingham (2013). Improving students’ learning with effective learning techniques. Psychological Science in the Public Interest, 14(1), 4–58.", "https://doi.org/10.1177/1529100612453266"],
    ["Carpenter, Pan and Butler (2022). The science of effective learning with spacing and retrieval practice. Nature Reviews Psychology, 1, 496–511.", "https://www.nature.com/articles/s44159-022-00089-1"],
    ["Kornell (2009). Optimising learning using flashcards: spacing is more effective than cramming. Applied Cognitive Psychology, 23(9), 1297–1317.", "https://doi.org/10.1002/acp.1537"],
    ["Rawson and Dunlosky (2011). Optimizing schedules of retrieval practice for durable and efficient learning. Journal of Experimental Psychology: General, 140(3), 283–302.", "https://doi.org/10.1037/a0023956"],
    ["Kornell, Hays and Bjork (2009). Unsuccessful retrieval attempts enhance subsequent learning. Journal of Experimental Psychology: Learning, Memory, and Cognition, 35(4), 989–998.", "https://pubmed.ncbi.nlm.nih.gov/19586265/"],
    ["Little, Bjork, Bjork and Angello (2012). Multiple-choice tests exonerated, at least of some charges. Psychological Science, 23(11), 1337–1344.", "https://doi.org/10.1177/0956797612443370"],
    ["Shute (2008). Focus on formative feedback. Review of Educational Research, 78(1), 153–189.", "https://doi.org/10.3102/0034654307313795"]
  ]],
  ["Existing apps", [
    ["Settles and Meeder (2016). A trainable spaced repetition model for language learning. Proceedings of ACL, 1848–1858.", "https://aclanthology.org/P16-1174/"],
    ["Deng, Gluckstein and Larsen (2015). Student-directed retrieval practice is a predictor of medical licensing examination performance. Perspectives on Medical Education, 4, 308–313.", "https://pmc.ncbi.nlm.nih.gov/articles/PMC4673073"],
    ["ABRSM Music Theory Trainer, App Store listing.", "https://apps.apple.com/us/app/id1415709055"]
  ]],
  ["Type and music symbols", [
    ["Edwin, by MuseScore: the text face used for terms. SIL Open Font License 1.1.", "https://github.com/MuseScoreFonts/Edwin"],
    ["Bravura, by Steinberg: the music symbols, drawn from its outlines. SIL Open Font License 1.1.", "https://github.com/steinbergmedia/bravura"],
    ["Andika, by SIL International: the reading face, designed for people learning to read. SIL Open Font License 1.1.", "https://software.sil.org/andika/"],
    ["The three licence texts are stored beside the font files, in the fonts folder.", ""]
  ]]
];
