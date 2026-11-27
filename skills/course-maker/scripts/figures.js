/* Every drawing of a course on one page, each as wide as the text column of a phone, to look
   at them all at once (in both themes) and to find any that does not fit.
     node figures.js <course folder> <offline html from build.js> <out.html> [dark]
   Each card says where the drawing is: the file and its number in that file. A script in the
   page writes its findings into the page title, which headless Chrome can print:
     FIGS <how many> OVER <how many are wider than the column> CLIPPED <texts cut inside strips> :: <which>
   To see it:   chrome --headless=new --window-size=1100,9000 --screenshot=figs.png file://<out.html>
   To read the title:   chrome --headless=new --virtual-time-budget=3000 --dump-dom file://<out.html> | grep -o "<title>[^<]*" */
const fs = require("fs"), path = require("path");
if (process.argv.length < 5) { console.error("usage: node figures.js <course folder> <offline html> <out.html> [dark]"); process.exit(2); }
const { MA, dir, have } = require("./load.js")(process.argv[2]);
const style = fs.readFileSync(process.argv[3], "utf8").match(/<style>[\s\S]*?<\/style>/)[0];
const items = []; let cur = "", n = 0;
const names = [["numberLine", "reta"], ["bars", "barras"], ["lines", "linhas"], ["pie", "setores"], ["strips", "tiras"], ["grid", "grade"], ["rect", "retangulo"], ["block", "bloco"], ["tree", "arvore"], ["column"], ["division"], ["polygon"], ["angles"], ["parallels"], ["circle"], ["cylinder"], ["venn"], ["euler"], ["shapes"], ["tiles"]];
names.forEach(pair => {
  const f = MA[pair[0]];
  pair.forEach(k => { if (MA[k] || k === pair[0]) MA[k] = function () { const html = f.apply(this, arguments); items.push([cur + " #" + (++n) + " " + pair[0], html]); return html; }; });
});
have.forEach(f => { cur = f; n = 0; require(path.join(dir, f)); });
const dark = process.argv[5] === "dark";
const probe = `<script>addEventListener("load", function () { setTimeout(function () {
  var bad = [], n = 0, clash = 0;
  document.querySelectorAll(".card").forEach(function (c) {
    var r = c.querySelector(".box").getBoundingClientRect(), cap = c.querySelector(".cap").textContent;
    c.querySelectorAll(".fig, .fig *").forEach(function (e) {
      var b = e.getBoundingClientRect(); if (!b.width) return;
      if (b.right > r.right + 0.6 || b.left < r.left - 0.6) bad.push(cap);
    });
    n += c.querySelectorAll(".fig").length;
  });
  document.querySelectorAll(".tira .under, .strip").forEach(function (row) {
    row.querySelectorAll(":scope > span, :scope > .whole > i").forEach(function (s) { if (s.scrollWidth > s.clientWidth + 1) clash++; });
  });
  bad = bad.filter(function (x, i) { return bad.indexOf(x) === i; });
  document.title = "FIGS " + n + " OVER " + bad.length + " CLIPPED " + clash + " :: " + bad.slice(0, 20).join(" | ");
}, 300); });</script>`;
const html = '<!doctype html><html data-theme="' + (dark ? "dark" : "light") + '"><head><meta charset="utf-8"><title>figures</title>' + style +
  "<style>body{margin:0;padding:16px;display:flex;flex-wrap:wrap;gap:20px;align-items:flex-start}" +
  ".card{width:328px;display:flex;flex-direction:column;gap:.5rem}.box{width:328px}.cap{font:600 11px/1.3 monospace;color:var(--muted)}</style></head><body>" +
  items.map(([c, h]) => '<div class="card"><div class="cap">' + c + '</div><div class="box">' + MA.fmt(h) + "</div></div>").join("") + probe + "</body></html>";
fs.writeFileSync(path.resolve(process.argv[4]), html);
console.log(items.length + " drawings in " + new Set(items.map(i => i[0].split(" #")[0])).size + " files");
