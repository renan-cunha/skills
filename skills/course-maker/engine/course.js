/* What follows from the lists in a course's graph.js: numbers, file names, the mixed sets and,
   where the course gives none, the place of each topic on the map of its module.
   Loaded right after graph.js, in the browser and in node. */
(function (MA) {
  "use strict";
  var C = MA.course, units = {}, mods = {}, inUnit = {}, inMod = {};

  // ---- what a course may leave out ----
  if (!C.lang) C.lang = "en";
  if (!C.saveId) C.saveId = C.id;                           // the name of the record on the server
  if (!C.storeKey) C.storeKey = "course-" + C.id + "-v1";   // the name of the copy in the browser

  C.units.forEach(function (u, i) {
    u.n = i + 1; units[u.id] = u;
    if (!u.dir) u.dir = u.n + "-" + u.id;                   // the folder with the unit's lesson files
    if (u.about == null) u.about = "";
  });
  C.modules.forEach(function (m) { inUnit[m.unit] = (inUnit[m.unit] || 0) + 1; m.n = inUnit[m.unit]; mods[m.id] = m; });
  C.topics.forEach(function (t) {
    var m = mods[t.module];
    if (!m) throw new Error("topic " + t.id + ": no module called " + t.module);
    inMod[m.id] = (inMod[m.id] || 0) + 1;
    t.unit = m.unit;
    t.n = m.n + "." + inMod[m.id];   // the number shown beside the topic inside its unit, as in "2.3"
    t.file = units[m.unit].dir + "/" + m.n + "-" + inMod[m.id] + "-" + t.id + ".js";
    if (!t.short) t.short = t.title;
    if (!t.prereqs) t.prereqs = [];
    if (!t.encompasses) t.encompasses = {};
  });

  // ---- the mixed sets: one per module and one per unit ----
  C.sets = [];
  C.units.forEach(function (u) {
    C.modules.forEach(function (m) {
      if (m.unit === u.id) C.sets.push({ id: m.id, module: m.id, unit: u.id, bank: 10, take: 5, pass: 3, xp: 15, file: u.dir + "/m" + m.n + "-" + m.id + ".js" });
    });
    C.sets.push({ id: "u-" + u.id, module: null, unit: u.id, bank: 12, take: 8, pass: 5, xp: 24, file: u.dir + "/mu-" + u.id + ".js" });
  });
  C.unit = function (id) { return units[id]; };
  C.module = function (id) { return mods[id]; };
  // every lesson file, then every mixed-set file, in the order of the course
  C.files = function () {
    return C.topics.map(function (t) { return t.file; }).concat(C.sets.map(function (s) { return s.file; }));
  };

  // ---- the map of a module ----
  // Each topic is a box at [row, column], in three columns. An arrow goes from a topic to each
  // topic of the same module that needs it. The rules a map keeps (check-rules.js tests them):
  // no two boxes in one place, every arrow goes down and at most one column across, and no
  // arrow runs straight down behind another box. A module whose topics have no `pos` gets one
  // here: the first arrangement that keeps the rules, trying for each topic the row right under
  // what it needs and the column nearest to it.
  function fits(placed, t, row, col, need) {
    var i, j, a, b, x;
    for (i = 0; i < placed.length; i++) if (placed[i].row === row && placed[i].col === col) return false;
    for (i = 0; i < need.length; i++) {
      if (Math.abs(need[i].col - col) > 1 || row <= need[i].row) return false;
      if (need[i].col === col) for (j = 0; j < placed.length; j++) {
        if (placed[j].col === col && placed[j].row > need[i].row && placed[j].row < row) return false;
      }
    }
    // the new box must not land on an arrow already drawn straight down
    for (i = 0; i < placed.length; i++) {
      b = placed[i];
      for (j = 0; j < b.need.length; j++) {
        a = b.need[j];
        if (a.col === b.col && a.col === col && row > a.row && row < b.row) return false;
      }
    }
    return true;
  }
  function arrange(ts) {
    var byId = {}, placed = [], budget = 40000;
    ts.forEach(function (t) { byId[t.id] = t; });
    function go(i) {
      if (i === ts.length) return true;
      if (--budget < 0) return false;
      var t = ts[i], need = t.prereqs.filter(function (p) { return byId[p]; }).map(function (p) { return placed[ts.indexOf(byId[p])]; });
      var min = 1 + need.reduce(function (m, a) { return Math.max(m, a.row); }, 0);
      var mid = need.length ? need.reduce(function (s, a) { return s + a.col; }, 0) / need.length : 2;
      var cols = [1, 2, 3].sort(function (a, b) { return Math.abs(a - mid) - Math.abs(b - mid) || Math.abs(a - 2) - Math.abs(b - 2) || a - b; });
      for (var row = min; row <= min + 2; row++) for (var c = 0; c < 3; c++) {
        if (!fits(placed, t, row, cols[c], need)) continue;
        placed.push({ row: row, col: cols[c], need: need });
        if (go(i + 1)) return true;
        placed.pop();
      }
      return false;
    }
    if (go(0)) { ts.forEach(function (t, i) { t.pos = [placed[i].row, placed[i].col]; }); return; }
    // nothing keeps the rules: one topic a row, down the middle. check-rules.js will say so,
    // and the course then gives the places by hand.
    ts.forEach(function (t, i) { t.pos = [i + 1, 2]; });
  }
  C.modules.forEach(function (m) {
    var ts = C.topics.filter(function (t) { return t.module === m.id; });
    if (ts.length && ts.some(function (t) { return !t.pos; })) arrange(ts);
  });
})(typeof MA !== "undefined" ? MA : global.MA);
