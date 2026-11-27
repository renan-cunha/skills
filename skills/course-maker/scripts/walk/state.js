// Test only, put into a copy of the offline page by walk.sh: runs after engine.js and before
// app.js. Fixes the random numbers and writes a made-up progress record, picked by the hash:
//   fresh     a new student
//   seed      about a third of the course learned, a review late, a lesson half done, one stopped
//   seedfail  the same record; the walk answers everything wrong
//   alldone   every topic learned and every mixed set passed
//   going     the same record as seed; the walk leaves tasks half done
//   sets      a third learned, nothing due: the mixed sets come first
window.__errs = [];
window.addEventListener("error", function (e) { window.__errs.push(String(e.message)); });
(function () {
  var seed0 = 42;
  Math.random = function () { seed0 = (seed0 * 16807) % 2147483647; return seed0 / 2147483647; };
  var mode = location.hash.slice(1) || "fresh";
  var E = MA.engine, S = E.fresh(), t = E.today(S), C = MA.course;
  var KEY = C.storeKey;
  window.__KEY = KEY;
  function learn(x, i, due) {
    S.topics[x.id] = { status: "learned", kp: MA.lessons[x.id].kps.length, fails: {}, blocked: null, remedial: [], stage: 2, due: due, last: t - 3 };
  }
  if (mode !== "fresh") {
    var seed = 11, rnd = function () { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
    S.days = {};
    for (var d = t - 330; d < t; d++) {
      var age = t - d, r = rnd(), xp;
      if (age > 300 || age === 10 || age === 60 || age === 84) xp = 0;
      else if (age <= 9) xp = 25 + Math.round(r * 30);
      else if (age > 60 && age < 84) xp = 26 + Math.round(r * 40);
      else xp = r < 0.3 ? 0 : r < 0.45 ? 5 + Math.round(r * 30) : 25 + Math.round((r - 0.45) * 90);
      if (xp) S.days[d] = xp;
    }
    S.days[t] = 12;
    S.xp = Object.keys(S.days).reduce(function (a, k) { return a + S.days[k]; }, 0);
    S.placed = true; S.lessonsDone = 22;
    var all = E.topics();
    if (mode === "alldone") {
      all.forEach(function (x, i) { learn(x, i, t + 5 + (i % 7)); });
      E.sets().forEach(function (d) { if (MA.sets[d.id]) S.sets[d.id] = { done: true, tries: 1, best: d.take - 1, blocked: null }; });
      S.xpAtQuiz = S.xp;
    } else if (mode === "sets") {
      // the first third learned, nothing due and no quiz: the mixed sets come first
      all.slice(0, Math.min(all.length - 1, Math.max(2, Math.round(all.length * 0.35)))).forEach(function (x, i) { learn(x, i, t + 6); });
      S.xpAtQuiz = S.xp;
    } else {
      var n = Math.min(all.length - 2, Math.max(2, Math.round(all.length * 0.35)));
      all.slice(0, n).forEach(function (x, i) { learn(x, i, t + (i % 5) - 1); });
      S.topics[all[0].id].due = t - 3;
      var open = all.filter(function (x) { return E.lessonState(S, x, t) === "available"; });
      if (open[0]) S.topics[open[0].id].kp = 1;
      if (open[2]) { S.topics[open[2].id].fails = { 0: 1 }; S.topics[open[2].id].blocked = t + 1; }
    }
  }
  localStorage.setItem(KEY, JSON.stringify(S));
})();
