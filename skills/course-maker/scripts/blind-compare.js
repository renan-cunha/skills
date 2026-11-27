/* Compares what the blind solvers answered with the keys.
     node blind-compare.js <work folder> [id ...]      (every id with a key, when none is named)
   Reads <work folder>/questions/<id>.answers.json, written by a solver as
     { "Q1": { "answer": "C" }, "Q2": { "answer": "B", "note": "B and D say the same" } }
   and <work folder>/keys/<id>.key.json. For each id it lists the questions where the solver
   chose another option ("!"), gave none, or agreed but left a note ("n"), with the place of
   each in the course: <topic>.<step>.<question>, counted from 0, or @<set id>.<question>.
   A disagreement is not yet a wrong key: solve that question again yourself to decide. */
const fs = require("fs"), path = require("path");
if (!process.argv[2]) { console.error("usage: node blind-compare.js <work folder> [id ...]"); process.exit(2); }
const work = path.resolve(process.argv[2]);
let ids = process.argv.slice(3);
if (!ids.length) ids = fs.readdirSync(path.join(work, "keys")).filter(f => /\.key\.json$/.test(f)).map(f => f.replace(/\.key\.json$/, ""));
let nq = 0, nd = 0, nn = 0, nnote = 0;
ids.forEach(id => {
  const key = JSON.parse(fs.readFileSync(path.join(work, "keys", id + ".key.json"), "utf8"));
  let ans;
  try { ans = JSON.parse(fs.readFileSync(path.join(work, "questions", id + ".answers.json"), "utf8")); }
  catch (e) { console.log(id + ": no answers file yet"); return; }
  const letter = a => a == null ? "" : String(a.answer != null ? a.answer : a).trim().toUpperCase()[0] || "";
  const note = a => a && a.note ? " :: " + a.note : "";
  const diff = [], none = [], notes = [];
  Object.keys(key).forEach(q => {
    const a = letter(ans[q]);
    if ("ABCDE".indexOf(a) < 0 || !a) none.push(q + " " + key[q].ref + note(ans[q]));
    else if (a !== key[q].ans) diff.push(q + " " + key[q].ref + "  key " + key[q].ans + ", solver " + a + note(ans[q]));
    else if (ans[q].note) notes.push(q + " " + key[q].ref + note(ans[q]));
  });
  nq += Object.keys(key).length; nd += diff.length; nn += none.length; nnote += notes.length;
  console.log(id + ": " + Object.keys(key).length + " questions, " + diff.length + " disagree, " + none.length + " unanswered, " + notes.length + " notes");
  diff.concat(none).forEach(l => console.log("  ! " + l)); notes.forEach(l => console.log("  n " + l));
});
console.log("\nin all: " + nq + " questions, " + nd + " disagree, " + nn + " unanswered, " + nnote + " notes");
