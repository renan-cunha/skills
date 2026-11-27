/* Looks for a wrong option that is the right one written another way: the same numbers in the
   same words ("0,5" beside "0,50" or beside a fraction worth the same), or a list of numbers that
   is the right list scaled (2 to 3 beside 4 to 6). Two right options is the worst mistake a
   question can have, and neither the arithmetic check nor a solver who stops at the first
   right option catches it. Only options with numbers in them are looked at.
     node scan-options.js <course folder>
   Every flag is a question to read by eye; exit code 0 either way. */
if (!process.argv[2]) { console.error("usage: node scan-options.js <course folder>"); process.exit(2); }
const { MA } = require("./load.js")(process.argv[2], { lessons: true });
const NUM = MA.lang.number, esc = x => String(x).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const GROUP = NUM.group ? new RegExp("(\\d)" + esc(NUM.group) + "(\\d{3})(?!\\d)", "g") : null;
const D = esc(NUM.decimal), one = "-?\\d+(?:" + D + "\\d+)?";
const RE = new RegExp("\\((" + one + ")\\/(" + one + ")\\)|" + one, "g");
const n = x => parseFloat(x.replace(NUM.decimal, "."));
function nums(h) {
  let s = String(h).replace(/<span class="fr"><span class="fn">(.*?)<\/span><span class="fs">\/<\/span><span class="fd">(.*?)<\/span><\/span>/g, " ($1/$2) ");
  s = s.replace(/<[^>]+>/g, " ").replace(/&nbsp;|[\u00a0\u202f\u2009]/g, " ").replace(/−/g, "-");
  if (GROUP) s = s.replace(GROUP, "$1$2").replace(GROUP, "$1$2");
  const out = []; let m; RE.lastIndex = 0;
  while ((m = RE.exec(s))) out.push(m[1] !== undefined ? n(m[1]) / n(m[2]) : n(m[0]));
  return out;
}
const words = h => String(h).replace(/<[^>]+>/g, " ").replace(/[\d.,−\-\/()%]+/g, "#").replace(/\s+/g, " ").trim();
const show = x => x.replace(/<[^>]+>/g, "");
let flags = 0, seen = 0;
function scan(where, q) {
  seen++;
  const N = q.opts.map(nums), R = N[q.ans];
  q.opts.forEach((o, i) => {
    if (i === q.ans || !R.length || N[i].length !== R.length) return;
    const same = N[i].every((v, k) => Math.abs(v - R[k]) < 1e-9);
    if (same && words(o) === words(q.opts[q.ans])) { flags++; console.log("SAME VALUE  " + where + "  " + JSON.stringify([q.opts[q.ans], o].map(show)).slice(0, 200)); }
    if (R.length >= 2 && !same && R[0] !== 0) {
      const k = N[i][0] / R[0];
      if (isFinite(k) && k > 0 && N[i].every((v, j) => Math.abs(v - k * R[j]) < 1e-9)) { flags++; console.log("SCALED x" + +k.toFixed(4) + "  " + where + "  " + JSON.stringify([q.opts[q.ans], o].map(show)).slice(0, 200)); }
    }
  });
}
Object.keys(MA.lessons).forEach(id => MA.lessons[id].kps.forEach((kp, s) => kp.questions.forEach((q, i) => scan(id + " step " + (s + 1) + " q" + (i + 1), q))));
Object.keys(MA.sets).forEach(id => (MA.sets[id].questions || []).forEach((q, i) => scan("set " + id + " q" + (i + 1), q)));
console.log(seen + " questions, " + flags + " flags");
