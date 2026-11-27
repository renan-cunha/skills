/* Loads a course into node the way the page loads it in the browser, for the build and the
   checks:  const { MA, C, dir, engine, have } = require("./load.js")(courseFolder, { lessons: true })
   Order: the helpers, the course's graph.js, what follows from it, its language, then the
   lesson files that exist. The engine itself (engine.js) is loaded by whoever needs it, after
   the lessons. */
const fs = require("fs"), path = require("path");
const engine = path.join(__dirname, "..", "engine");

module.exports = function (courseFolder, opt) {
  if (!courseFolder) throw new Error("say which course folder: the one with graph.js in it");
  const dir = path.resolve(courseFolder);
  if (!fs.existsSync(path.join(dir, "graph.js"))) throw new Error(dir + " has no graph.js");
  global.MA = require(path.join(engine, "lib.js"));
  require(path.join(dir, "graph.js"));
  require(path.join(engine, "course.js"));
  const C = MA.course, langFile = path.join(engine, "lang", C.lang + ".js");
  if (!fs.existsSync(langFile)) {
    const known = fs.readdirSync(path.join(engine, "lang")).map(f => f.replace(/\.js$/, "")).join(", ");
    throw new Error('no language table for "' + C.lang + '" (there are: ' + known + "). Copy one in engine/lang/ and translate it.");
  }
  require(langFile);
  const have = C.files().filter(f => fs.existsSync(path.join(dir, f)));
  if (opt && opt.lessons) have.forEach(f => require(path.join(dir, f)));
  return { MA: MA, C: C, dir: dir, engine: engine, langFile: langFile, have: have };
};
