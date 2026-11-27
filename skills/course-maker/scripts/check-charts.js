/* Every column, bar, line and pie chart of a course: can a student read each value exactly?
   A value can be read when the chart writes its numbers (show: true) or the value sits on a
   grid line. Values halfway between two grid lines are listed apart, to judge by eye, and a
   pie slice with no number beside it is listed too (fine when the question asks for it).
     node check-charts.js <course folder>      Exit code 1 if a chart has a value off the grid. */
const path = require("path");
if (!process.argv[2]) { console.error("usage: node check-charts.js <course folder>"); process.exit(2); }
const { MA, dir, have } = require("./load.js")(process.argv[2]);
const rec = []; let cur = "";
[["bars", "barras"], ["lines", "linhas"], ["pie", "setores"]].forEach(names => {
  const f = MA[names[0]];
  names.forEach(k => { MA[k] = function (o) { rec.push({ k: names[0], file: cur, o: o || {} }); return f.apply(this, arguments); }; });
});
have.forEach(f => { cur = f; require(path.join(dir, f)); });
let bad = 0, half = 0, shown = 0, onGrid = 0, pies = 0;
const near = (a, b) => Math.abs(a - b) < 1e-9;
rec.forEach(({ k, file, o }) => {
  if (k === "pie") {
    pies++;
    const tot = o.parts.reduce((s, p) => s + p.value, 0);
    const hidden = o.parts.filter(p => p.text == null || p.text === "?").map(p => p.label + " " + Math.round(1000 * p.value / tot) / 10 + "%");
    if (hidden.length) console.log("pie   " + file + "  " + (o.title || "") + "  slices without a number: " + hidden.join(", "));
    return;
  }
  if (o.show) { shown++; return; }
  const series = o.series ? o.series.map(s => s.data) : [o.data], min = o.min || 0, step = o.step;
  if (!step) { console.log("NO STEP " + file + "  " + (o.title || "")); bad++; return; }
  const off = [], mid = [];
  series.forEach(data => data.forEach((v, i) => {
    const q = (v - min) / step;
    if (near(q, Math.round(q))) return;
    (near(q * 2, Math.round(q * 2)) ? mid : off).push(o.labels[i] + " " + v);
  }));
  if (off.length) { bad++; console.log("OFF   " + file + "  " + (o.title || "") + "  step " + step + ": " + off.join(", ")); }
  else if (mid.length) { half++; console.log("half  " + file + "  " + (o.title || "") + "  step " + step + ": " + mid.join(", ")); }
  else onGrid++;
});
console.log("\n" + rec.length + " charts: " + shown + " write their numbers, " + onGrid + " have every value on a grid line, " + half + " have values halfway between grid lines, " + bad + " have values off the grid, " + pies + " pie charts");
process.exit(bad ? 1 : 0);
