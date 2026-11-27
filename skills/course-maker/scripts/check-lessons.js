/* Checks the lesson files and the mixed sets: structure of every step and question, and the
   arithmetic of every solution line that can be read as "expression = expression".
   Run:  node check-lessons.js <course folder>                 (every lesson and mixed-set file that exists)
         node check-lessons.js <course folder> 1-numbers       (only the files in that unit folder)
         node check-lessons.js <course folder> folder/file.js  (only these files, named from the course folder)
         add -q to leave out the list of lines the machine could not read
   Exit code 1 if anything is wrong. Lines it cannot read are listed, not failed.

   What it can read in a line: plain sums with + − × ÷ and parentheses, percentages, fractions
   written with MA.frac and MA.mixedNumber, powers written with <sup>, square roots (√49), the
   same measure in two units (2,5 km = 2 500 m) and, when the question gives `vars: { x: 5 }`,
   lines with those letters (3x + 5 = 20), and a division with what is left over, written with
   the language's word for it (17 ÷ 5 = 3, resto 2). Numbers are read the way the course's language
   writes them (MA.lang.number: the decimal mark, the mark between thousands, the money sign
   and the word in "10% of 200"). In a course with no calculations it has nothing to redo, and
   only the structure and the drawings are checked.

   The answer key: it cannot know which option is right. It reports a key as doubtful when the
   last sum of the solution does not reach the option marked, or when the closing sentence
   repeats (or is much closer to) another option. */
const fs = require("fs"), path = require("path");
const args = process.argv.slice(2).filter(a => a !== "-q"), quiet = process.argv.includes("-q");
if (!args.length) { console.error("usage: node check-lessons.js <course folder> [unit folder | file ...] [-q]"); process.exit(2); }
const { dir } = require("./load.js")(args[0]);
const NUM = MA.lang.number, reEsc = x => String(x).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const every = MA.course.files().filter(f => fs.existsSync(path.join(dir, f)));
let files = [];
args.slice(1).forEach(a => {
  const rel = path.relative(dir, path.resolve(dir, a)).replace(/\/$/, "");
  if (fs.existsSync(path.join(dir, rel)) && fs.statSync(path.join(dir, rel)).isDirectory()) {
    // the folder's files in the order of the course, then any file the course does not list
    const here = fs.readdirSync(path.join(dir, rel)).filter(f => /\.js$/.test(f)).map(f => rel + "/" + f);
    files.push(...every.filter(f => here.includes(f)), ...here.filter(f => !every.includes(f)));
  } else files.push(rel);
});
if (!files.length) files = every;
const listed = new Set(MA.course.files());
const before = () => Object.keys(MA.lessons).concat(Object.keys(MA.sets).map(k => "set:" + k));
const errors = [], unread = [];
let nq = 0, nlines = 0, nsteps = 0, nsets = 0;
const letters = [0, 0, 0, 0, 0];

// lengths, masses, capacities, times, areas and volumes, each in its base unit
const UNITS = {
  km: ["len", 1000], hm: ["len", 100], dam: ["len", 10], m: ["len", 1], dm: ["len", 0.1], cm: ["len", 0.01], mm: ["len", 0.001],
  t: ["mass", 1e6], kg: ["mass", 1000], g: ["mass", 1], mg: ["mass", 0.001],
  // capacity is volume: 1 L = 1 dm³, 1 mL = 1 cm³
  kL: ["vol", 1], L: ["vol", 1e-3], l: ["vol", 1e-3], dL: ["vol", 1e-4], cL: ["vol", 1e-5], mL: ["vol", 1e-6], ml: ["vol", 1e-6],
  dias: ["time", 86400], dia: ["time", 86400], days: ["time", 86400], day: ["time", 86400], h: ["time", 3600], min: ["time", 60], s: ["time", 1],
  "km²": ["area", 1e6], ha: ["area", 1e4], "m²": ["area", 1], "dm²": ["area", 0.01], "cm²": ["area", 1e-4], "mm²": ["area", 1e-6],
  "m³": ["vol", 1], "dm³": ["vol", 1e-3], "cm³": ["vol", 1e-6], "mm³": ["vol", 1e-9],
  "km/h": ["speed", 1 / 3.6], "m/s": ["speed", 1], "m/min": ["speed", 1 / 60], "km/min": ["speed", 1000 / 60]
};
const UNIT_RE = new RegExp("^(.*\\d\\)?)\\s*(" + Object.keys(UNITS).sort((a, b) => b.length - a.length).map(u => u.replace(/[/]/g, "\\/")).join("|") + ")$");
// the markup of MA.frac, MA.mixedNumber and <sup> written as plain arithmetic
function plain(src) {
  let s = String(src);
  s = s.replace(/<span class="fr"><span class="fn">(.*?)<\/span><span class="fs">\/<\/span><span class="fd">(.*?)<\/span><\/span>/g, "(($1)/($2))");
  s = s.replace(/<span class="mx">\s*([−–-]?)\s*(\d+)\s*(\(\(.*?\)\))<\/span>/g, (m, sign, w, f) => sign ? "(-(" + w + "+" + f + "))" : "(" + w + "+" + f + ")");
  s = s.replace(/<sup>(.*?)<\/sup>/g, "^($1)");
  return s.replace(/<[^>]+>/g, "");
}
const MONEY_RE = new RegExp(reEsc(NUM.money || "\u0000") + "\\s*", "g");
const GROUP_RE = new RegExp("(\\d)" + reEsc(NUM.group || "\u0000") + "(?=\\d{3}(\\D|$))", "g");
const DEC_RE = new RegExp("(\\d)" + reEsc(NUM.decimal) + "(\\d)", "g");
const OF_RE = new RegExp("(\\d+(?:\\.\\d+)?)\\s*%\\s*" + reEsc(NUM.of || "of") + "\\s+", "g");
// the words or the unit after a number, at the end of a text ("12 km", "3 horas"); ordinal marks are not words
const WORDS_RE = /(?:(?![ºª])[\p{L}²³/ ])+$/u;
const ZEROS_RE = new RegExp(reEsc(NUM.decimal) + "00$");
// "17 ÷ 5 = 3, resto 2": a division, its whole quotient and what is left over
const REM_RE = NUM.remainder ? new RegExp("^(.*)[÷:]([^÷:=]+)=\\s*([^=]*?\\d)\\s*(?:[,;]|\\b(?:e|com|and|with)\\b)?\\s*" + reEsc(NUM.remainder) + "\\s+(\\d[\\d " + reEsc(NUM.group || "") + "]*)\\s*\\.?$", "i") : null;
// "1 800 × 1,05" -> number, or null when it is not plain arithmetic. `vars` gives the value of
// each letter the line may use.
function value(src, vars) {
  let s = plain(src).replace(/&nbsp;|[\u00a0\u202f\u2009]/g, " ").trim();
  if (NUM.money) s = s.replace(MONEY_RE, "");
  if (NUM.group) s = s.replace(GROUP_RE, "$1");
  if (NUM.decimal !== ".") s = s.replace(DEC_RE, "$1.$2");
  s = s.replace(OF_RE, "($1/100)*");
  s = s.replace(/(\d+(?:\.\d+)?)\s*%/g, "($1/100)");
  s = s.replace(/[×·]/g, "*").replace(/[÷:]/g, "/").replace(/[−–]/g, "-").replace(/²/g, "^2").replace(/³/g, "^3");
  s = s.replace(/√\s*(\d+(?:\.\d+)?)/g, (m, n) => "(" + Math.sqrt(+n) + ")");
  if (vars) {
    const names = Object.keys(vars).join("");
    if (names) {
      const L = "[" + names + "]";
      s = s.replace(new RegExp("(\\d|\\))\\s*(?=" + L + "(?![\\p{L}]))", "gu"), "$1*");              // 3x -> 3*x
      s = s.replace(new RegExp("(" + L + ")(?![\\p{L}])\\s*(?=\\()", "gu"), "$1*");                     // x(…) -> x*(…)
      s = s.replace(new RegExp("(?<![\\p{L}])(" + L + ")(?![\\p{L}])", "gu"), (m, v) => "(" + vars[v] + ")");
    }
  }
  s = s.replace(/(\d|\))\s*\(/g, "$1*(");          // 2(3 + 4) -> 2*(3 + 4)
  // a power binds tighter than a minus sign in front of it: −3² is −(3²)
  s = s.replace(/\^/g, "**").replace(/(^|[^\d.)\s])\s*-\s*(\d+(?:\.\d+)?|\([^()]*\))\s*\*\*\s*(\d+(?:\.\d+)?|\([^()]*\))/g, "$1-($2**$3)");
  if (!/^[\d\s+\-*/().e]+$/.test(s) || !/\d/.test(s)) return null;
  try { const v = Function('"use strict";return (' + s + ")")(); return typeof v === "number" && isFinite(v) ? v : null; } catch (e) { return null; }
}
// "2,5 km" -> { dim: "len", v: 2500 }, or null
function measure(src, vars) {
  const s = plain(src).replace(/&nbsp;|[\u00a0\u202f\u2009]/g, " ").trim(), m = s.match(UNIT_RE);
  if (!m) return null;
  const v = value(m[1], vars);
  return v === null ? null : { dim: UNITS[m[2]][0], v: v * UNITS[m[2]][1] };
}
const close = (a, b) => Math.abs(a - b) <= 1e-9 * Math.max(1, Math.abs(a), Math.abs(b));
function checkLine(line, where, vars) {
  // code and terminal output are not sums, and neither is a row of "=" (a conflict marker, "==")
  if (/<(pre|code)\b/.test(String(line)) || /==/.test(plain(line))) return;
  const parts = plain(line).split("=");
  if (parts.length < 2) return;
  // a label before a colon is not part of the sum: "Fator: 1,05 × 1,10 = 1,155"
  parts[0] = parts[0].replace(/^[^:]*:\s+/, "");
  if (parts[0].trim() === "") { return; }
  const approx = /≈/.test(line);
  const rm = REM_RE && parts.join("=").match(REM_RE);
  if (rm) {
    const [a, b, q, r] = rm.slice(1).map(p => value(p, vars));
    if ([a, b, q, r].some(v => v === null)) { unread.push(where + "  " + text(line)); return; }
    nlines++;
    if (!(close(q * b + r, a) && r >= 0 && r < b && Number.isInteger(q))) errors.push(where + "  WRONG DIVISION  " + text(line) + "   (" + q + " × " + b + " + " + r + " = " + (q * b + r) + ", not " + a + (r >= b ? "; what is left over must be smaller than the divisor" : "") + ")");
    return;
  }
  let vals = parts.map(p => value(p, vars));
  if (vals.some(v => v === null)) {
    // the same measure written in two units
    const ms = parts.map(p => measure(p, vars));
    if (ms.every(m => m) && new Set(ms.map(m => m.dim)).size === 1) { const big = Math.max(...ms.map(m => Math.abs(m.v))) || 1; vals = ms.map(m => m.v / big); }  // compared relative to the size
    else { if (!approx) unread.push(where + "  " + text(line)); return; }
  }
  nlines++;
  for (let i = 1; i < vals.length; i++) if (!close(vals[0], vals[i])) { errors.push(where + "  WRONG SUM  " + text(line) + "   (" + vals.join(" vs ") + ")"); return; }
}
function text(h) { return plain(String(h || "").replace(/<(?!\/?(span|sup)\b)[^>]+>/g, " ")).replace(/\s+/g, " ").trim(); }

// one question, of a lesson step or of a mixed set
function checkQuestion(q, qt, stems) {
  nq++;
  if (!/class="ask"/.test(q.stem || "")) errors.push(qt + "  stem needs a final <p class=\"ask\">");
  if (stems.has(text(q.stem))) errors.push(qt + "  repeated stem");
  stems.add(text(q.stem));
  if (!Array.isArray(q.opts) || q.opts.length !== 5) { errors.push(qt + "  needs 5 options"); return; }
  if (new Set(q.opts.map(text)).size !== 5) errors.push(qt + "  two options are the same");
  if (!(Number.isInteger(q.ans) && q.ans >= 0 && q.ans <= 4)) { errors.push(qt + "  ans must be 0 to 4"); return; }
  letters[q.ans]++;
  if (!Array.isArray(q.sol) || !q.sol.length) errors.push(qt + "  no solution lines");
  if (!text(q.end)) errors.push(qt + "  no closing sentence");
  if (!text(q.trap)) errors.push(qt + "  no usual mistake");
  if (q.vars != null && (typeof q.vars !== "object" || Object.keys(q.vars).some(k => !/^[a-zA-Z]$/.test(k) || typeof q.vars[k] !== "number"))) errors.push(qt + "  vars must be like { x: 5 }: one-letter names, number values");
  (q.sol || []).forEach(l => checkLine(l, qt, q.vars));
  // the closing sentence should state the chosen option, in the option's own words when the
  // option is short (a value, a name); a whole sentence need not be repeated word for word
  // (compared without capitals or punctuation, so "The two parents…" matches "the two parents")
  const loose = s => s.toLowerCase().replace(/[\u00a0\u202f]/g, " ").replace(/[.,](?!\d)|[;:!?"“”‘’()]/g, " ").replace(/\s+/g, " ").trim();
  const core = text(q.opts[q.ans]).replace(/\.$/, "").replace(ZEROS_RE, ""), endL = " " + loose(text(q.end)) + " ";
  // an option stands in the sentence when it is there as whole words, not inside a longer number
  const stands = o => { const c = loose(o); if (!c) return false;
    for (let i = endL.indexOf(c); i >= 0; i = endL.indexOf(c, i + 1)) {
      const before = endL.slice(0, i), after = endL.slice(i + c.length);
      if (!/[\p{L}\d]$/u.test(before) && !/\d $/.test(before) && !/^[\p{L}\d]/u.test(after) && !/^[ ,.]\d/.test(after)) return true; }
    return false; };
  if (core && core.length <= 40 && !endL.includes(loose(core))) {
    const others = q.opts.filter((o, i) => i !== q.ans && text(o).length <= 40 && stands(text(o).replace(/\.$/, "").replace(ZEROS_RE, "")));
    if (others.length === 1) errors.push(qt + "  THE KEY MAY BE WRONG  the closing sentence states the option \"" + text(others[0]) + "\", but ans marks \"" + core + "\": " + text(q.end));
    else unread.push(qt + "  closing sentence does not repeat the right option (" + core + "): " + text(q.end));
  }
  // options that are whole sentences: the closing sentence should share more of its words with the
  // right option than with any other one
  const words = t => new Set(loose(text(t)).split(" ").filter(w => w.length >= 4));
  const endW = words(q.end), share = o => { const w = [...words(o)]; return w.length >= 3 ? w.filter(x => endW.has(x)).length / w.length : 0; };
  if (core.length > 40) {
    const mine = share(q.opts[q.ans]), best = q.opts.map((o, i) => i === q.ans ? [0, o] : [share(o), o]).sort((x, y) => y[0] - x[0])[0];
    if (best[0] >= 0.6 && best[0] - mine >= 0.3) unread.push(qt + "  CHECK THE KEY  the closing sentence is closer to the option \"" + text(best[1]) + "\" than to the one ans marks: " + text(q.end));
  }
  // the last sum of the solution should arrive at the chosen option
  const optVal = value(text(q.opts[q.ans]).replace(/\.$/, "").replace(WORDS_RE, ""));
  const sums = (q.sol || []).map(l => { const p = plain(l).split("="); return p.length > 1 ? value(p[p.length - 1].replace(WORDS_RE, "")) : null; }).filter(v => v !== null);
  if (optVal !== null && sums.length) {
    const last = sums[sums.length - 1];
    if (!close(last, optVal) && !close(last * 100, optVal) && !close(last, optVal * 100) && !sums.some(v => close(v, optVal) || close(v * 100, optVal) || close(v, optVal * 100)))
      unread.push(qt + "  no sum in the solution arrives at the chosen option (" + text(q.opts[q.ans]) + ")");
  }
  // numeric options should be in increasing order: options that are a number followed by the
  // same word or unit in all five ("12 km", "15 km", ...)
  const tails = q.opts.map(o => (text(o).replace(/\.$/, "").match(WORDS_RE) || [""])[0].trim());
  const nums = q.opts.map(o => value(text(o).replace(/\.$/, "").replace(WORDS_RE, "")));
  if (!q.source && new Set(tails).size === 1 && nums.every(v => v !== null)) for (let j = 1; j < 5; j++) if (nums[j] <= nums[j - 1]) { errors.push(qt + "  options are not in increasing order"); break; }
}

// a mixed set: the right number of questions, each naming the topics it uses
function checkSet(id, tag) {
  nsets++;
  const C = MA.course, meta = C.sets.find(x => x.id === id), B = MA.sets[id], T = C.topics, order = T.map(t => t.id);
  if (!meta) { errors.push(tag + "  is not one of the sets of the course (see graph.js)"); return; }
  if (!Array.isArray(B.questions) || B.questions.length !== meta.bank) { errors.push(tag + "  needs exactly " + meta.bank + " questions"); return; }
  // the topics the set is about, and the last of them in the order of the course
  const own = T.filter(t => meta.module ? t.module === meta.module : t.unit === meta.unit);
  const last = Math.max(...own.map(t => order.indexOf(t.id)));
  const stems = new Set(), used = new Set();
  B.questions.forEach((q, i) => {
    const qt = tag + " q" + (i + 1);
    const ts = Array.isArray(q.topics) ? q.topics.map(id => T.find(t => t.id === id)) : [];
    if (ts.length < 2 || ts.some(t => !t) || new Set(q.topics).size !== ts.length) errors.push(qt + "  topics must list two or more different topic ids of the course");
    else {
      if (ts.some(t => order.indexOf(t.id) > last)) errors.push(qt + "  uses a topic that comes later in the course");
      if (!ts.some(t => own.includes(t))) errors.push(qt + "  uses no topic of its own " + (meta.module ? "module" : "unit"));
      if (!meta.module && new Set(ts.filter(t => own.includes(t)).map(t => t.module)).size < 2 && new Set(own.map(t => t.module)).size > 1 && ts.filter(t => own.includes(t)).length < 2)
        errors.push(qt + "  must use two or more topics of its unit");
    }
    ts.forEach(t => t && used.add(t.id));
    checkQuestion(q, qt, stems);
  });
  const never = own.filter(t => !used.has(t.id));
  if (meta.module && never.length) errors.push(tag + "  no question uses: " + never.map(t => t.id).join(", "));
  if (!meta.module && never.length > Math.max(4, own.length - 12)) errors.push(tag + "  too many topics never used: " + never.map(t => t.id).join(", "));
  if (!meta.module && new Set(own.filter(t => used.has(t.id)).map(t => t.module)).size < new Set(own.map(t => t.module)).size) errors.push(tag + "  some module of the unit is never used");
}

// ---- Drawings: each helper is wrapped, so a drawing that breaks a limit is reported with its file. ----
let drawingIn = "", ndraw = 0;
const plainText = h => String(h).replace(/<[^>]*>/g, "").replace(/\s+/g, " ").trim();
const whole = (v, max) => Number.isInteger(v) && v >= 1 && v <= max;
const drawingRules = {
  tiras(o, bad) {
    if (!Array.isArray(o.bars) || !o.bars.length) return bad("needs bars");
    const lab = o.bars.some(b => b.label != null);
    o.bars.forEach((b, i) => {
      const used = b.groups ? b.groups.reduce((n, g) => n + g.n, 0) : b.on || 0, parts = b.parts || used, at = "bar " + (i + 1) + ": ";
      if (!whole(parts, 12)) return bad(at + "1 to 12 parts, has " + parts);
      if (b.groups && (used > parts || b.groups.some(g => !whole(g.n, 12)))) bad(at + "the groups have " + used + " parts, the strip has " + parts);
      if (b.groups && b.groups.filter(g => !g.off).length > 3) bad(at + "at most 3 painted groups");
      if (!b.groups && used > 3 * parts) bad(at + "at most 3 wholes");
      if (b.each != null) {
        const texts = Array.isArray(b.each) ? b.each : [b.each], room = Math.floor(((lab ? 250 : 290) / parts - 6) / 7.5);
        if (Array.isArray(b.each) && b.each.length !== parts) bad(at + "each has " + b.each.length + " texts for " + parts + " parts");
        const long = texts.map(plainText).find(t => t.length > room);
        if (long) bad(at + '"' + long + '" does not fit in a part on a phone (room for ' + room + " characters with " + parts + " parts)");
      }
    });
  },
  grade(o, bad) {
    const used = (o.groups || [{ n: o.on || 0 }]).reduce((n, g) => n + g.n, 0), total = o.rows ? o.cols * o.rows : o.total != null ? o.total : used;
    if (!whole(o.cols, 15)) return bad("cols must be 1 to 15");
    if (!whole(total, 100)) bad("1 to 100 squares, has " + total);
    if (used > total) bad(used + " painted of " + total);
    if ((o.groups || []).length > 3) bad("at most 3 groups");
    if (o.labels && o.labels.length !== total) bad(o.labels.length + " labels for " + total + " squares");
    if (o.labels && o.labels.some(t => plainText(t).length > 2)) bad("a label has more than 2 characters");
  },
  retangulo(o, bad) {
    if (!(o.w > 0 && o.h > 0)) return bad("w and h must be the measures");
    if (Math.max(o.w / o.h, o.h / o.w) > 8) bad("more elongated than 8 to 1");
    const g = o.grid === true ? [o.w, o.h] : o.grid;
    if (g && !(whole(g[0], 12) && whole(g[1], 12))) bad("a grid needs whole numbers up to 12, has " + g.join(" × "));
    if (o.split) {
      const sp = o.split;
      if (!(Array.isArray(sp) && sp.length >= 2 && sp.length <= 3 && sp.every(n => n > 0))) return bad("split needs 2 or 3 parts");
      if (Math.abs(sp.reduce((a, b) => a + b, 0) - o.w) > 1e-9) bad("the parts of split add up to " + sp.reduce((a, b) => a + b, 0) + ", not to w (" + o.w + ")");
      if (Math.min(...sp) / o.w < 0.1) bad("a part of split is under a tenth of the base, too narrow for its texts");
      if (g) bad("split and grid do not go together");
      for (const k of ["wl", "inside"]) if (Array.isArray(o[k]) && o[k].length !== sp.length) bad(k + " has " + o[k].length + " texts for " + sp.length + " parts");
    } else for (const k of ["wl", "inside"]) if (Array.isArray(o[k])) bad(k + " is a list, which needs split");
  },
  bloco(o, bad) {
    if (!(o.a > 0 && o.b > 0 && o.c > 0)) return bad("a, b and c must be the measures");
    if (Math.max(o.a, o.b, o.c) / Math.min(o.a, o.b, o.c) > 8) bad("more elongated than 8 to 1");
    if (o.cubes && ![o.a, o.b, o.c].every(v => whole(v, 12))) bad("cubes need whole numbers up to 12");
  },
  arvore(o, bad) {
    if (!Array.isArray(o.levels) || o.levels.length < 2 || o.levels.length > 3) return bad("2 or 3 levels");
    const leaves = o.levels.reduce((n, l) => n * l.length, 1), room = o.levels.length === 2 ? 16 : 8;
    if (leaves > 16) bad(leaves + " final branches, at most 16");
    if (o.heads && o.heads.length !== o.levels.length) bad("one head per level");
    const long = [].concat(...o.levels).map(plainText).find(t => t.length > room);
    if (long) bad('"' + long + '" is longer than ' + room + " characters");
  },
  polygon(o, bad) {
    const P = o.pts;
    if (!Array.isArray(P) || P.length < 3 || P.length > 10 || P.some(p => !Array.isArray(p) || p.length !== 2 || !p.every(Number.isFinite))) return bad("pts must be 3 to 10 corners [x, y]");
    const n = P.length, xs = P.map(p => p[0]), ys = P.map(p => p[1]), w = Math.max(...xs) - Math.min(...xs), h = Math.max(...ys) - Math.min(...ys);
    if (!(w > 0 && h > 0)) return bad("the corners are all on one line");
    if (Math.max(w / h, h / w) > 8) bad("more elongated than 8 to 1");
    for (const k of ["sides", "names", "angles"]) if (o[k] && o[k].length !== n) bad(k + " has " + o[k].length + " entries for " + n + " corners");
    const dist = (a, b) => Math.hypot(b[0] - a[0], b[1] - a[1]);
    // a written measure: "4 cm", "h = 4 cm", "2,5 m"; anything else ("x", "?") is not compared
    const measure = t => { const m = /^(?:[a-zA-Z]\s*=\s*)?(\d+(?:[.,]\d+)?)\s*([a-zA-Zµ]*)$/.exec(plainText(t).trim()); return m && parseFloat(m[1].replace(",", ".")) > 0 ? [parseFloat(m[1].replace(",", ".")), m[2]] : null; };
    const seen = [];
    (o.sides || []).forEach((t, i) => { const v = t != null && measure(t); if (v) seen.push([v[0] / dist(P[i], P[(i + 1) % n]), v[1], plainText(t)]); });
    (o.extra || []).forEach(e => {
      if (!Array.isArray(e.from) || !Array.isArray(e.to) || !(dist(e.from, e.to) > 0)) return bad("an extra line needs from and to, two different points [x, y]");
      const v = e.label != null && measure(e.label); if (v) seen.push([v[0] / dist(e.from, e.to), v[1], plainText(e.label)]);
      if (e.at != null && !(e.at > 0 && e.at < 1)) bad("an extra line's `at` must be between 0 and 1");
    });
    for (const u of new Set(seen.map(s => s[1]))) {
      const g = seen.filter(s => s[1] === u).sort((a, b) => a[0] - b[0]);
      if (g.length > 1 && g[g.length - 1][0] / g[0][0] > 1.08) bad('the written measures do not agree with the drawing: "' + g[0][2] + '" and "' + g[g.length - 1][2] + '" are not in the proportion of the lines drawn (fix pts)');
    }
    let area = 0; for (let i = 0; i < n; i++) area += P[i][0] * P[(i + 1) % n][1] - P[(i + 1) % n][0] * P[i][1];
    const corner = i => {
      const v = P[i], a = P[(i + n - 1) % n], b = P[(i + 1) % n], ux = a[0] - v[0], uy = a[1] - v[1], wx = b[0] - v[0], wy = b[1] - v[1];
      let d = Math.acos(Math.max(-1, Math.min(1, (ux * wx + uy * wy) / (Math.hypot(ux, uy) * Math.hypot(wx, wy))))) * 180 / Math.PI;
      if ((wx * uy - wy * ux) * area < 0) d = 360 - d;
      return d;
    };
    (o.right || []).forEach(i => { if (!(i >= 0 && i < n)) return bad("right: there is no corner " + i); if (Math.abs(corner(i) - 90) > 0.5) bad("corner " + i + " is marked as a right angle but measures " + corner(i).toFixed(1) + "°"); });
    (o.angles || []).forEach((t, i) => { const m = t != null && /^(\d+(?:[.,]\d+)?)°$/.exec(plainText(t).trim()); if (m && Math.abs(parseFloat(m[1].replace(",", ".")) - corner(i)) > 2) bad('corner ' + i + ' says "' + plainText(t) + '" but is drawn with ' + corner(i).toFixed(1) + "° (fix pts)"); });
    (o.extra || []).forEach(e => {
      if (!e.right || !Array.isArray(e.from) || !Array.isArray(e.to)) return;
      const dx = e.to[0] - e.from[0], dy = e.to[1] - e.from[1], eps = 1e-6 * (w + h);
      let onSide = false, square = false;
      for (let i = 0; i < n; i++) {
        const a = P[i], b = P[(i + 1) % n], sx = b[0] - a[0], sy = b[1] - a[1], L = Math.hypot(sx, sy);
        if (Math.abs((e.to[0] - a[0]) * sy - (e.to[1] - a[1]) * sx) / L > eps) continue;   // the line's end is not on the line of this side
        onSide = true; if (Math.abs(dx * sx + dy * sy) / (L * Math.hypot(dx, dy)) < 0.01) square = true;
      }
      if (onSide && !square) bad("an extra line is marked right: true but does not meet a side at 90°");
    });
    const long = [].concat(o.sides || [], (o.extra || []).map(e => e.label)).filter(t => t != null).map(plainText).find(t => t.length > 14);
    if (long) bad('"' + long + '" is longer than 14 characters');
  },
  angles(o, bad) {
    const r = o.rays;
    if (!Array.isArray(r) || r.length < 2 || r.length > 8 || r.some(v => !Number.isFinite(v))) return bad("rays must be 2 to 8 directions in degrees");
    if (r.some((v, i) => i && v <= r[i - 1]) || r[r.length - 1] - r[0] >= 360) return bad("rays must go up, within one turn");
    const span = i => (i + 1 < r.length ? r[i + 1] : r[0] + 360) - r[i];
    if ((o.labels || []).length > r.length) bad("more labels than angles");
    (o.labels || []).forEach((t, i) => {
      if (t == null || i >= r.length) return;
      if (span(i) < 15) bad("the angle of label " + i + " is under 15°, too thin to label");
      const m = /^(\d+(?:[.,]\d+)?)°$/.exec(plainText(t).trim());
      if (m && Math.abs(parseFloat(m[1].replace(",", ".")) - span(i)) > 0.5) bad('label ' + i + ' says "' + plainText(t) + '" but the rays are ' + span(i) + "° apart");
    });
    (o.right || []).forEach(i => { if (Math.abs(span(i) - 90) > 0.01) bad("angle " + i + " is marked right but its rays are " + span(i) + "° apart"); });
    if (o.names && o.names.length !== r.length) bad("one name per ray");
  },
  parallels(o, bad) {
    const d = o.deg == null ? 60 : o.deg;
    if (!(d >= 45 && d <= 135)) return bad("deg must be from 45 to 135");
    const longAt = Object.values(o.at || {}).filter(t => t != null).map(plainText).find(t => t.length > 5); if (longAt) bad('"' + longAt + '" is longer than 5 characters');
    for (const k of Object.keys(o.at || {})) {
      if (!/^[1-8]$/.test(k)) { bad("at: positions go from 1 to 8, not " + k); continue; }
      const real = [2, 3, 6, 7].includes(+k) ? d : 180 - d, m = o.at[k] != null && /^(\d+(?:[.,]\d+)?)°$/.exec(plainText(o.at[k]).trim());
      if (m && Math.abs(parseFloat(m[1].replace(",", ".")) - real) > 0.5) bad('angle ' + k + ' says "' + plainText(o.at[k]) + '" but with deg ' + d + " it measures " + real + "°");
    }
    if (o.names && o.names.length !== 3) bad("names: the two parallel lines and the line that cuts them");
  },
  circle(o, bad) {
    if (![undefined, 1, 0.5, 0.25].includes(o.part)) bad("part must be 1, 0.5 or 0.25");
    if (o.r == null && o.d == null) bad("give r or d");
    if (o.r != null && o.d != null) bad("give r or d, not both");
  },
  cylinder(o, bad) {
    const s = o.shape || [1, 2];
    if (!(Array.isArray(s) && s.length === 2 && s[0] > 0 && s[1] > 0)) return bad("shape must be [radius, height]");
    if (s[1] / s[0] > 8 || s[0] / s[1] > 3) bad("too thin or too flat to draw: height from a third of the radius to 8 times it");
    if (o.h == null || (o.r == null && o.d == null)) bad("give h and r (or d)");
  },
  venn(o, bad) {
    const N = o.names, three = Array.isArray(N) && N.length === 3;
    if (!Array.isArray(N) || N.length < 2 || N.length > 3) return bad("names: two or three sets");
    const ok = three ? ["a", "b", "c", "ab", "ac", "bc", "abc", "out"] : ["a", "b", "ab", "out"];
    for (const k of Object.keys(o.in || {})) {
      if (!ok.includes(k)) bad('there is no region "' + k + '" with ' + N.length + " sets");
      else if (o.in[k] != null && plainText(o.in[k]).length > 4) bad('"' + plainText(o.in[k]) + '" is longer than 4 characters');
    }
    const long = N.map(plainText).find(t => t.length > 12); if (long) bad('the name "' + long + '" is longer than 12 characters');
  },
  euler(o, bad) {
    const two = ["in", "cross", "apart"], three = ["chain", "in-apart", "two-in"], N = o.names;
    if (!two.includes(o.rel) && !three.includes(o.rel)) return bad('rel must be one of "in", "cross", "apart", "chain", "in-apart", "two-in"');
    const want = two.includes(o.rel) ? 2 : 3, room = want === 2 ? 12 : 9;
    if (!Array.isArray(N) || N.length !== want) return bad('"' + o.rel + '" needs ' + want + " names");
    const long = N.map(plainText).find(t => t.length > room); if (long) bad('the name "' + long + '" is longer than ' + room + " characters");
    if (o.dot) {
      const ok = { in: ["a", "b", "out"], cross: ["a", "ab", "b", "out"], apart: ["a", "b", "out"] }[o.rel];
      if (!ok) bad("a dot goes only in a drawing of two groups");
      else if (!ok.includes(o.dot.at)) bad('dot: "' + o.rel + '" has the regions ' + ok.join(", "));
      if (o.dot.name != null && plainText(o.dot.name).length > 6) bad("the dot's name is longer than 6 characters");
    }
  },
  shapes(o, bad) {
    const it = o.items;
    if (!Array.isArray(it) || it.length < 2 || it.length > 24 || it.some(t => typeof t !== "string" || !t)) return bad("items: 2 to 24 texts");
    const known = /^(tri|sq|circ|pent|hex|star|diam|cross|up|right|down|left|ne|se|sw|nw)\*?$/;
    const long = it.find(t => !known.test(t) && t !== "?" && t !== "..." && plainText(t).length > 3); if (long) bad('"' + long + '" is not a figure name and is longer than 3 characters');
    if (Array.isArray(o.labels)) {
      if (o.labels.length !== it.length) bad(o.labels.length + " labels for " + it.length + " items");
      const l = o.labels.filter(t => t != null).map(plainText).find(t => t.length > 4); if (l) bad('the label "' + l + '" is longer than 4 characters');
    }
  },
  tiles(o, bad) {
    const F = o.figs;
    if (!Array.isArray(F) || F.length < 1 || F.length > 5) return bad("figs: 1 to 5 figures");
    if (F.some(f => !Array.isArray(f) || !f.length || f.length > 9 || f.some(r => typeof r !== "string" || !/^[xo@.]+$/.test(r)))) return bad('each figure is 1 to 9 rows written with "x", "o", "@" and "."');
    const cols = F.reduce((s, f) => s + Math.max(...f.map(r => r.length)), 0) + F.length - 1;
    if (cols > 19) bad("the figures have " + cols + " columns with the gaps, at most 19");
    if (o.labels && o.labels.length !== F.length) bad("one label per figure");
    const l = (o.labels || []).filter(t => t != null).map(plainText).find(t => t.length > 10); if (l) bad('the label "' + l + '" is longer than 10 characters');
  },
  reta(o, bad) {
    if (!(o.to > o.from)) return bad("from must be below to");
    const inside = v => typeof v === "number" && v >= o.from && v <= o.to;
    (o.marks || []).forEach(m => { if (!inside(m.at)) bad("mark " + m.at + " is outside the line"); });
    (o.dots || []).forEach(v => { if (!inside(v)) bad("dot " + v + " is outside the line"); });
    if (o.pin && !inside(o.pin.at)) bad("pin " + o.pin.at + " is outside the line");
    (o.ranges || []).forEach(r => { if ((r.from != null && !inside(r.from)) || (r.to != null && !inside(r.to)) || (r.from == null && r.to == null) || (r.from != null && r.to != null && r.from >= r.to)) bad("range " + r.from + " to " + r.to + " does not fit the line"); });
    const tall = Math.max(0, ...Object.values((o.dots || []).reduce((m, v) => (m[v] = (m[v] || 0) + 1, m), {})));
    if (tall > 6) bad("more than 6 dots on one value");
  },
  column(o, bad) {
    const op = { "+": "+", "-": "-", "−": "-", "x": "x", "×": "x", "*": "x" }[o.op], n = o.nums;
    if (!op) return bad('op must be "+", "-" or "x"');
    if (!Array.isArray(n) || n.some(v => !Number.isInteger(v) || v < 0)) return bad("nums must be whole numbers");
    if (op === "+" && (n.length < 2 || n.length > 4 || n.some(v => v > 999999))) bad("2 to 4 numbers of at most 6 digits");
    if (op === "-" && (n.length !== 2 || n[0] < n[1] || n[0] > 999999)) bad("two numbers of at most 6 digits, the larger first");
    if (op === "x" && (n.length !== 2 || n[0] > 99999 || n[1] > 999 || n[1] < 1 || String(n[0]).length < String(n[1]).length)) bad("two numbers, the one with more digits first: at most 5 digits times at most 3");
    if (o.upto != null && !(Number.isInteger(o.upto) && o.upto >= 0)) bad("upto must be 0 or more");
    if (typeof o.result === "string" && !/^\d{1,9}$/.test(o.result)) bad("a written result must be digits only");
    if (o.heads && (o.heads.length > 7 || o.heads.some(t => plainText(t).length > 2))) bad("heads: at most 7, of 1 or 2 letters each");
  },
  division(o, bad) {
    if (!(Number.isInteger(o.a) && o.a >= 0 && o.a <= 999999)) return bad("a must be a whole number of at most 6 digits");
    if (!(Number.isInteger(o.b) && o.b >= 1 && o.b <= 999)) return bad("b must be a whole number from 1 to 999");
    if (o.upto != null && !(Number.isInteger(o.upto) && o.upto >= 0)) bad("upto must be 0 or more");
  },
};
// the older helpers have two names in lib.js; both are wrapped
const ALSO = { tiras: "strips", grade: "grid", retangulo: "rect", bloco: "block", arvore: "tree", reta: "numberLine" };
for (const name of Object.keys(drawingRules)) {
  const draw = MA[name];
  if (typeof draw !== "function") { errors.push("lib.js  has no drawing helper " + name); continue; }
  const en = ALSO[name] || name;
  MA[name] = MA[en] = function (o) {
    ndraw++;
    const bad = m => errors.push(drawingIn + "  DRAWING " + en + "  " + m);
    try { drawingRules[name](o || {}, bad); } catch (e) { bad("bad options: " + e.message); }
    // a text inside a drawing is written as plain characters: a tag such as <sup> is not read
    // there and its pieces land in the wrong places. The title is the one text outside the
    // drawing, and strips writes its labels beside the drawing, where a fraction is HTML.
    if (en !== "strips") (function tags(v, key) {
      if (typeof v === "string") { if (key !== "title" && /<\/?[a-z]/i.test(v)) bad('the text "' + v + '" has an HTML tag: write it in plain characters (x², not x<sup>2</sup>)'); }
      else if (Array.isArray(v)) v.forEach(x => tags(x, key));
      else if (v && typeof v === "object") Object.keys(v).forEach(k => tags(v[k], k));
    })(o || {}, "");
    const html = draw.apply(this, arguments);
    if (!/aria-label="[^"]{8,}"/.test(html)) bad("has no spoken description");
    return html;
  };
}

for (const f of files) {
  drawingIn = f;
  const had = before();
  try { require(path.resolve(dir, f)); } catch (e) { errors.push(f + "  DOES NOT LOAD  " + e.message); continue; }
  const ids = before().filter(k => !had.includes(k));
  if (ids.length !== 1) { errors.push(f + "  must register exactly one lesson or one mixed set, registered " + ids.length); continue; }
  if (ids[0].indexOf("set:") === 0) {
    const sd = MA.course.sets.find(x => x.id === ids[0].slice(4));
    if (sd && sd.file !== f) errors.push(f + "  should be named " + sd.file);
    checkSet(ids[0].slice(4), f + " [mixed set " + ids[0].slice(4) + "]"); continue;
  }
  const L = MA.lessons[ids[0]], tag = f + " [" + ids[0] + "]", td = MA.course.topics.find(t => t.id === ids[0]);
  if (!td) { errors.push(tag + "  is not a topic of the course (see graph.js)"); continue; }
  if (td.file !== f) errors.push(f + "  should be named " + td.file);
  const before_ = new Set(); (function up(t) { t.prereqs.forEach(p => { if (!before_.has(p)) { before_.add(p); up(MA.course.topics.find(x => x.id === p)); } }); })(td);
  if (!text(L.intro)) errors.push(tag + "  no intro");
  if (!Array.isArray(L.kps) || L.kps.length < 3 || L.kps.length > 4) { errors.push(tag + "  needs 3 or 4 steps"); continue; }
  L.kps.forEach((kp, k) => {
    nsteps++;
    const kt = tag + " step " + (k + 1);
    if (!text(kp.title)) errors.push(kt + "  no title");
    if (!Array.isArray(kp.key)) errors.push(kt + "  key must be a list of topic ids (may be empty)");
    else kp.key.forEach(a => { if (!before_.has(a)) errors.push(kt + "  key names " + a + ", which is not a topic that comes before this one on the map"); });
    if (!text(kp.work) || !/class="problem"/.test(kp.work) && !kp.item) errors.push(kt + "  worked example needs a problem");
    if (!/class="answer"/.test(kp.work || "")) errors.push(kt + "  worked example needs an answer line");
    // sums written in the worked example
    (String(kp.work).match(/<li>.*?<\/li>/g) || []).forEach(li => checkLine(li, kt + " example", kp.vars));
    if (!Array.isArray(kp.questions) || kp.questions.length !== 5) { errors.push(kt + "  needs exactly 5 questions"); return; }
    const stems = new Set();
    kp.questions.forEach((q, i) => checkQuestion(q, kt + " q" + (i + 1), stems));
  });
}
console.log(files.length + " files, " + nsteps + " steps, " + nsets + " mixed sets, " + nq + " questions, " + nlines + " sums checked, " + ndraw + " drawings checked");
console.log("right answer by letter: " + "ABCDE".split("").map((l, i) => l + " " + letters[i]).join(", "));
if (unread.length && quiet) console.log("\n" + unread.length + " lines not checked by machine (run without -q to list them)");
else if (unread.length) console.log("\nNot checked by machine (" + unread.length + "), read these by eye:\n  " + unread.map(l => l.replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&amp;/g, "&")).join("\n  "));
if (errors.length) { console.log("\nERRORS (" + errors.length + "):\n  " + errors.join("\n  ")); process.exit(1); }
console.log("\nno errors");
