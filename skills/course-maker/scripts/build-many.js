/* Builds ONE page that holds several courses, with a selector on the home screen to change
   from one to another.
     node build-many.js <out folder> <offline file | none> <course folder> <course folder> [...]
   Each course is built by build.js as usual, and the parts are joined:
   1. the out folder, ready to publish: the page, the fonts, the code, and one folder per
      course (named by the course's id) with its graph.js and its unit scripts;
   2. one HTML file that opens with no internet connection and holds every course.

   The page runs one course per visit. A small script at the start reads which course this
   browser chose last (the first one of the list when none was chosen) and loads only that
   course's scripts; choosing another one stores the choice and opens the page again.

   Every course keeps the names its progress is saved under (`id`, `storeKey`, `saveId`), so
   a course that was already published alone keeps its students' progress when its page
   becomes a page of several courses: publish to the same address and put that course FIRST.
   The first course also keeps the log of the students in `reports`; each later course writes
   its log to `reports-<course id>`, which needs its own two access rules when publishing
   (see references/publishing.md).

   All the courses must be in the same language: the page has one set of texts. */
const fs = require("fs"), path = require("path"), vm = require("vm"), { execFileSync } = require("child_process");
if (process.argv.length < 6) { console.error("usage: node build-many.js <out folder> <offline file | none> <course folder> <course folder> [...]"); process.exit(2); }
const out = path.resolve(process.argv[2]);
const target = process.argv[3] === "none" ? null : path.resolve(process.argv[3]);
const folders = process.argv.slice(4).map(f => path.resolve(f));
const read = f => fs.readFileSync(f, "utf8");
folders.forEach(d => { if (out === d || (d + path.sep).indexOf(out + path.sep) === 0) { console.error("the out folder cannot be a course folder or hold one"); process.exit(2); } });

// 1. each course alone, by build.js, in a folder beside the out folder
const parts = out + "-parts";
fs.rmSync(parts, { recursive: true, force: true });
fs.mkdirSync(parts, { recursive: true });
const SHARED = ["course.js", "lang.js", "engine.js", "layout.js", "sync.js", "app.js"];
const courses = folders.map((dir, i) => {
  const p = path.join(parts, String(i)), html = path.join(parts, i + ".html");
  const log = execFileSync(process.execPath, [path.join(__dirname, "build.js"), dir, p, html], { encoding: "utf8" });
  console.log(log.split("\n")[0]);
  const box = { MA: {} };
  vm.runInNewContext(read(path.join(dir, "graph.js")), box);
  const C = box.MA.course;
  const units = fs.readdirSync(p).filter(f => /^unit-\d+\.js$/.test(f)).sort((a, b) => parseInt(a.slice(5), 10) - parseInt(b.slice(5), 10));
  return { id: C.id, title: C.title, lang: C.lang, dir: p, html: html, units: units, reports: i === 0 ? "reports" : "reports-" + C.id };
});
courses.forEach((c, i) => {
  if (!/^[A-Za-z0-9_-]+$/.test(c.id)) { console.error('the course id "' + c.id + '" has to be made of letters, digits, - and _ to share a page'); process.exit(2); }
  if (courses.findIndex(x => x.id === c.id) !== i) { console.error("two courses have the id " + c.id); process.exit(2); }
  if (c.lang !== courses[0].lang) { console.error("the courses are in different languages (" + courses[0].lang + " and " + c.lang + "): a page has one language"); process.exit(2); }
});
const first = courses[0];

// what the page knows about the courses, and how it picks one. `LOAD` is filled in below,
// differently for the folder to publish and for the offline file.
const list = courses.map(c => ({ id: c.id, title: c.title, reports: c.reports, units: c.units }));
const boot = load => `(function () {
  var list = ${JSON.stringify(list)}, key = "course-pick-" + list[0].id, pick = null, ok = false, cur = list[0], i;
  try { pick = localStorage.getItem(key); localStorage.setItem(key + "-t", "1"); localStorage.removeItem(key + "-t"); ok = true; } catch (e) { /* this browser keeps nothing: the first course */ }
  for (i = 0; i < list.length; i++) if (list[i].id === pick) cur = list[i];
  MA.shelf = {
    list: list.map(function (c) { return { id: c.id, title: c.title }; }),
    current: cur.id, reports: cur.reports, canChoose: ok,
    // store the choice and open the page again with that course
    choose: function (id) { try { localStorage.setItem(key, id); } catch (e) { return false; } location.reload(); return true; }
  };
  // the page was written with the first course's name in it
  try { document.title = cur.title; var bt = document.getElementById("bartitle"); if (bt) bt.textContent = cur.title; } catch (e) { /* the name stays */ }
${load}
})();`;

// 2. the folder to publish
fs.rmSync(out, { recursive: true, force: true });
fs.mkdirSync(path.join(out, "fonts"), { recursive: true });
["lib.js"].concat(SHARED).forEach(f => fs.copyFileSync(path.join(first.dir, f), path.join(out, f)));
fs.readdirSync(path.join(first.dir, "fonts")).forEach(f => fs.copyFileSync(path.join(first.dir, "fonts", f), path.join(out, "fonts", f)));
courses.forEach(c => {
  fs.mkdirSync(path.join(out, c.id));
  ["graph.js"].concat(c.units).forEach(f => fs.copyFileSync(path.join(c.dir, f), path.join(out, c.id, f)));
});
// the scripts run in the order they are added (async = false), as the tags of a page of one course do
const online = boot(`  var files = [cur.id + "/graph.js", "course.js", "lang.js"].concat(cur.units.map(function (u) { return cur.id + "/" + u; }), ["engine.js", "layout.js", "sync.js", "app.js"]);
  files.forEach(function (f) { var s = document.createElement("script"); s.src = f; s.async = false; document.head.appendChild(s); });`);
const TAGS = /(<script src="[^"]+"><\/script>\n?)+/;
const page = read(path.join(first.dir, "index.html"));
if (!TAGS.test(page)) { console.error("the page made by build.js has no script tags"); process.exit(1); }
fs.writeFileSync(path.join(out, "index.html"), page.replace(TAGS, () => '<script src="lib.js"></script>\n<script>\n' + online + "\n</script>\n"));

// 3. the offline file: the first course's file, with every course's own scripts kept as text
// and run by the page for the chosen course only. The shared scripts stay as they are, in order.
let size = 0;
if (target) {
  const BLOCK = /<script data-file="([^"]+)">\n([\s\S]*?)\n<\/script>/g;
  const blocks = html => { const o = {}; let m; BLOCK.lastIndex = 0; while ((m = BLOCK.exec(html))) o[m[1]] = m[2]; return o; };
  const one = read(first.html), B = blocks(one);
  const start = one.indexOf('<script data-file="lib.js">'), end = one.lastIndexOf("</script>") + 9;
  const tag = f => '<script data-file="' + f + '">\n' + B[f] + "\n</script>";
  const kept = courses.map(c => {
    const b = blocks(read(c.html));
    return ["graph.js"].concat(c.units).map(f => '<script type="text/plain" data-course="' + c.id + '" data-part="' + (f === "graph.js" ? "graph" : "units") + '">\n' + b[f] + "\n</script>").join("\n");
  }).join("\n");
  const offline = boot(`  // run the kept scripts of one kind, in order, for the chosen course
  MA.shelf.run = function (part) {
    var b = document.querySelectorAll('script[type="text/plain"][data-course="' + cur.id + '"][data-part="' + part + '"]'), j, s;
    for (j = 0; j < b.length; j++) { s = document.createElement("script"); s.textContent = b[j].textContent; document.head.appendChild(s); }
  };
  MA.shelf.run("graph");`);
  const middle = [tag("lib.js"), kept, "<script>\n" + offline + "\n</script>", tag("course.js"), tag("lang.js"), '<script>MA.shelf.run("units");</script>',
    tag("engine.js"), tag("layout.js"), tag("sync.js"), tag("app.js")].join("\n");
  const single = one.slice(0, start) + middle + one.slice(end);
  fs.writeFileSync(target, single);
  size = Math.round(single.length / 1024);
}
fs.rmSync(parts, { recursive: true, force: true });

console.log(out + "  one page, " + courses.length + " courses: " + courses.map(c => c.id + " (" + c.units.length + " unit scripts)").join(", "));
console.log("log of the students: " + courses.map(c => c.id + " in " + c.reports).join(", "));
if (target) console.log(target + "  " + size + " KB");
