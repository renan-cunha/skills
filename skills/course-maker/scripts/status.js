/* Which lesson and mixed-set files of a course exist, module by module.
     node status.js <course folder> */
const fs = require("fs"), path = require("path");
if (!process.argv[2]) { console.error("usage: node status.js <course folder>"); process.exit(2); }
const { C, dir } = require("./load.js")(process.argv[2]);
const ex = f => fs.existsSync(path.join(dir, f));
let have = 0, all = 0;
C.modules.forEach(m => {
  const files = C.topics.filter(t => t.module === m.id).map(t => t.file).concat(C.sets.filter(s => s.id === m.id).map(s => s.file));
  const n = files.filter(ex).length; have += n; all += files.length;
  console.log((n === files.length ? "done " : "     ") + m.unit.padEnd(20) + m.id.padEnd(28) + n + "/" + files.length);
  if (n && n < files.length) files.filter(f => !ex(f)).forEach(f => console.log("       missing " + f));
});
C.sets.filter(s => !s.module).forEach(s => { all++; if (ex(s.file)) have++; console.log((ex(s.file) ? "done " : "     ") + "unit set " + s.id + "  " + s.file); });
console.log("\n" + have + " of " + all + " files");
