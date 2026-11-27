/* Writes questions as plain text with no answer key, for a solver that must not see the key.
     node blind-export.js <course folder> <work folder> <module id | u-<unit id>> ...
     node blind-export.js <course folder> <work folder> --all
   For a module it takes the questions of its lessons and of its mixed set; for "u-<unit>" the
   unit's mixed set. It writes
     <work folder>/questions/<id>.questions.md    what the solver reads
     <work folder>/keys/<id>.key.json             the key, which the solver must never open
   The solver writes <work folder>/questions/<id>.answers.json, and blind-compare.js compares.
   Keep the work folder outside the course folder. */
const fs = require("fs"), path = require("path");
const args = process.argv.slice(2);
if (args.length < 3) { console.error("usage: node blind-export.js <course folder> <work folder> <module id | u-<unit id> | --all> ..."); process.exit(2); }
const { MA, C } = require("./load.js")(args[0], { lessons: true });
const work = path.resolve(args[1]), out = path.join(work, "questions"), keys = path.join(work, "keys");
fs.mkdirSync(out, { recursive: true }); fs.mkdirSync(keys, { recursive: true });
const ids = args[2] === "--all" ? C.sets.map(s => s.id) : args.slice(2);
// the page's markup as text a reader can follow: fractions, powers, tables and what a drawing says
function text(h) {
  return String(h)
    .replace(/<span class="mx">(-?[^<]*)<span class="fr"><span class="fn">(.*?)<\/span><span class="fs">\/<\/span><span class="fd">(.*?)<\/span><\/span><\/span>/g, "($1 + ($2)/($3))")
    .replace(/<span class="fr"><span class="fn">(.*?)<\/span><span class="fs">\/<\/span><span class="fd">(.*?)<\/span><\/span>/g, "($1)/($2)")
    .replace(/<sup>(.*?)<\/sup>/g, "^($1)").replace(/<sub>(.*?)<\/sub>/g, "_$1")
    .replace(/<br\s*\/?>/g, "\n")
    .replace(/<svg[^>]*aria-label="([^"]*)"[^>]*>[\s\S]*?<\/svg>/g, "\n[FIGURE: $1]\n")
    .replace(/<([a-z]+)[^>]*class="[^"]*\bfig\b[^"]*"[^>]*aria-label="([^"]*)"[^>]*>/g, "\n[FIGURE: $2]\n")
    // a drawing made of HTML (strips) carries its description on an inner element; its row names are in that description
    .replace(/<([a-z]+)[^>]*role="img"[^>]*aria-label="([^"]*)"[^>]*>/g, "\n[FIGURE: $2]\n").replace(/<span class="lab">[^<]*<\/span>/g, "")
    .replace(/<ul class="fig-lg">[\s\S]*?<\/ul>/g, "").replace(/<p class="fig-t">[\s\S]*?<\/p>/g, "")
    .replace(/<\/t[hd]>\s*<t[hd][^>]*>/g, " | ").replace(/<\/tr>/g, "\n").replace(/<pre[^>]*>/g, "\n").replace(/<\/(p|li|thead|div|pre)>/g, "\n")
    .replace(/<[^>]+>/g, "").replace(/&nbsp;/g, " ").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&amp;/g, "&")
    .replace(/[ \t]+\n/g, "\n").replace(/\n{2,}/g, "\n").trim();
}
ids.forEach(id => {
  const items = [], mod = C.modules.find(m => m.id === id);
  if (mod) C.topics.filter(t => t.module === id).forEach(t => {
    const L = MA.lessons[t.id]; if (!L) { console.log(id + ": no lesson file yet for " + t.id); return; }
    L.kps.forEach((kp, k) => kp.questions.forEach((q, i) => items.push({ ref: t.id + "." + k + "." + i, q })));
  });
  const S = MA.sets[id];
  if (S) S.questions.forEach((q, i) => items.push({ ref: "@" + id + "." + i, q }));
  else if (!mod) { console.log(id + ": not a module or a unit set with a file"); return; }
  if (!items.length) { console.log(id + ": nothing to export yet"); return; }
  let md = "# " + C.title + ": " + id + "\n\nEach question has exactly one right option (A to E).\n";
  const key = {};
  items.forEach((it, n) => {
    md += "\n## Q" + (n + 1) + "\n" + text(it.q.stem) + "\n" + it.q.opts.map((o, i) => "ABCDE"[i] + ") " + text(o)).join("\n") + "\n";
    key["Q" + (n + 1)] = { ref: it.ref, ans: "ABCDE"[it.q.ans] };
  });
  fs.writeFileSync(path.join(out, id + ".questions.md"), md);
  fs.writeFileSync(path.join(keys, id + ".key.json"), JSON.stringify(key));
  console.log(id + ": " + items.length + " questions" + (S ? "" : " (its mixed set is not written yet)"));
});
