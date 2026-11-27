/* Builds the page of a course from its folder (graph.js and the lesson files that exist) and
   the engine in this skill.
     node build.js <course folder> <out folder> [offline file]
   It writes
   1. the out folder, ready to publish or to open from disk: the page, the fonts, the code, and
      one script per unit with that unit's lessons and mixed sets. Keep it outside the course
      folder; it is made again from nothing on every run.
   2. one HTML file that opens with no internet connection: styles, fonts, lessons and code all
      inside it. Progress is kept by the browser only. By default it is written beside the
      course folder, as <course id>-offline.html. Pass "none" to skip it. */
const fs = require("fs"), path = require("path");
if (process.argv.length < 4) { console.error("usage: node build.js <course folder> <out folder> [offline file | none]"); process.exit(2); }
const { C, dir, engine, langFile, have } = require("./load.js")(process.argv[2]);
const out = path.resolve(process.argv[3]);
if (out === dir || (dir + path.sep).indexOf(out + path.sep) === 0) { console.error("the out folder cannot be the course folder or hold it"); process.exit(2); }
const read = f => fs.readFileSync(f, "utf8");
const missing = C.files().filter(f => have.indexOf(f) < 0);
const esc = s => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

// the texts the page skeleton shows before any script runs
const U = Object.assign({}, MA.lang.ui, C.words || {});
const fill = { title: C.title, tasks: U.tasks, nav: U.nav, tabHome: U.tabHome, tabUnits: U.tabUnits, tabGraph: U.tabGraph, tabLog: U.tabLog, timerReset: U.timerReset };
let page = read(path.join(engine, "index.html")).replace(/\{\{(\w+)\}\}/g, (m, k) => k === "scripts" ? m : esc(fill[k]));

// 1. the folder to publish
fs.rmSync(out, { recursive: true, force: true });
fs.mkdirSync(path.join(out, "fonts"), { recursive: true });
const bundles = [];
C.units.forEach(u => {
  const files = have.filter(f => f.indexOf(u.dir + "/") === 0);
  if (!files.length) return;
  const name = "unit-" + u.n + ".js";
  fs.writeFileSync(path.join(out, name), files.map(f => "/* " + f + " */\n" + read(path.join(dir, f))).join("\n"));
  bundles.push(name);
});
const code = ["lib.js", "graph.js", "course.js", "lang.js"].concat(bundles, ["engine.js", "layout.js", "sync.js", "app.js"]);
["lib.js", "course.js", "engine.js", "layout.js", "sync.js", "app.js"].forEach(f => fs.copyFileSync(path.join(engine, f), path.join(out, f)));
fs.copyFileSync(path.join(dir, "graph.js"), path.join(out, "graph.js"));
fs.copyFileSync(langFile, path.join(out, "lang.js"));
fs.readdirSync(path.join(engine, "fonts")).forEach(f => fs.copyFileSync(path.join(engine, "fonts", f), path.join(out, "fonts", f)));
const tags = code.map(f => '<script src="' + f + '"></script>').join("\n");
fs.writeFileSync(path.join(out, "index.html"), page.replace("{{scripts}}", tags));

// 2. the offline file
let target = process.argv[4] === "none" ? null : path.resolve(process.argv[4] || path.join(dir, "..", C.id + "-offline.html"));
let size = 0;
if (target) {
  const b64 = f => fs.readFileSync(path.join(engine, f)).toString("base64");
  // the fonts inside the file cover Latin letters only; other scripts fall back to the device's fonts
  const range = "U+0000-00FF, U+0131, U+0152-0153, U+02BB-02BC, U+02C6, U+02DA, U+02DC, U+0304, U+0308, U+0329, U+2000-206F, U+20AC, U+2122, U+2191, U+2193, U+2212, U+2215, U+FEFF, U+FFFD";
  const face = (style, file) => `@font-face { font-family: "Source Sans 3"; font-style: ${style}; font-weight: 400 700; font-display: swap; src: url(data:font/woff2;base64,${b64(file)}) format("woff2"); unicode-range: ${range}; }`;
  const fonts = face("normal", "fonts/source-sans-3-latin.woff2") + "\n" + face("italic", "fonts/source-sans-3-latin-italic.woff2");
  const style = page.match(/<style>([\s\S]*?)<\/style>/)[1];
  const markup = page
    .replace(/<title>[\s\S]*?<\/title>/, "").replace(/<meta [^>]*>/g, "").replace(/<link [^>]*>/g, "")
    .replace(/<style>[\s\S]*?<\/style>/, "").replace("{{scripts}}", "").trim();
  const inline = code.map(f => {
    const js = read(path.join(out, f));
    if (/<\/script/i.test(js)) throw new Error(f + " contains a closing script tag");
    return '<script data-file="' + f + '">\n' + js + "\n</script>";
  }).join("\n");
  const single = `<!doctype html>
<html lang="${esc(MA.lang.code)}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${esc(C.title)}</title>
<style>
${fonts}
html, body { margin: 0; }
${style}</style>
</head>
<body>
${markup}
${inline}
</body>
</html>
`;
  if (/https?:\/\//.test(single.replace(/data:font[^)]*\)/g, "").replace(/xmlns="http:\/\/www\.w3\.org\/[^"]*"/g, ""))) console.warn("warning: the offline file still points at an address on the internet");
  fs.writeFileSync(target, single);
  size = Math.round(single.length / 1024);
}

console.log(C.title + " (" + MA.lang.code + "): " + have.length + " of " + C.files().length + " lesson files" + (missing.length ? " (" + missing.length + " still to be written)" : ""));
console.log(out + "  " + fs.readdirSync(out).length + " entries: " + code.join(" "));
if (target) console.log(target + "  " + size + " KB");
