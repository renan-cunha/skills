/* Checks the course as a whole, outside the browser: the map is consistent, and simulated
   students get through the course the way the rules say.
   Run:  node check-rules.js <course folder>             every topic of the course must have its lesson
         node check-rules.js <course folder> --partial   while lessons are still being written
   A course may add checks of its own in a file checks.js in its folder (see the end of the
   simulations below).
   Exit code 1 if a check fails. */
const fs = require("fs"), path = require("path"), assert = require("assert");
const partial = process.argv.includes("--partial"), folder = process.argv.slice(2).filter(a => a !== "--partial")[0];
if (!folder || folder.startsWith("-")) { console.error("usage: node check-rules.js <course folder> [--partial]"); process.exit(2); }
const { C, dir, engine } = require("./load.js")(folder);
// the map as written, before the engine leaves out what has no lesson yet
const RAW = C.topics.map(t => ({ id: t.id, module: t.module, unit: t.unit, pos: t.pos, prereqs: t.prereqs.slice(), encompasses: Object.assign({}, t.encompasses) }));
C.files().filter(f => fs.existsSync(path.join(dir, f))).forEach(f => require(path.join(dir, f)));
require(path.join(engine, "engine.js"));
const E = MA.engine, T = E.topics(), ids = T.map(t => t.id);
const SETS = C.sets.filter(d => MA.sets[d.id] && MA.sets[d.id].questions.every(q => q.topics.every(t => E.def(t))));
let bad = 0;
const check = (name, f) => { try { const r = f(); console.log("ok   " + name + (r ? "  " + r : "")); } catch (e) { bad++; console.log("FAIL " + name + "\n     " + e.message); } };

// ---------- the map ----------
const raw = id => RAW.find(t => t.id === id);
function rawAncestors(id, acc = new Set()) { raw(id).prereqs.forEach(p => { if (!acc.has(p)) { acc.add(p); rawAncestors(p, acc); } }); return acc; }
check("every topic has a lesson and every lesson a topic", () => {
  const all = RAW.map(t => t.id);
  Object.keys(MA.lessons).forEach(id => assert.ok(all.includes(id), "lesson " + id + " is not on the map"));
  const missing = all.filter(id => !MA.lessons[id]);
  if (!partial) assert.equal(missing.length, 0, missing.length + " topics have no lesson: " + missing.slice(0, 8).join(", "));
  return ids.length + " of " + all.length + " topics have a lesson";
});
check("units, modules and topics are in one order, and links point back in it", () => {
  const rid = RAW.map(t => t.id);
  assert.equal(new Set(rid).size, rid.length, "a topic id is used twice");
  let lastU = 0, lastM = -1;
  RAW.forEach((t, i) => {
    const m = C.modules.findIndex(x => x.id === t.module), u = C.units.findIndex(x => x.id === t.unit);
    assert.ok(m >= 0 && u >= 0 && C.modules[m].unit === t.unit, t.id + ": unknown module or unit");
    assert.ok(u >= lastU && m >= lastM, t.id + " is out of the order of the course"); lastU = u; lastM = m;
    t.prereqs.forEach(p => assert.ok(rid.indexOf(p) >= 0 && rid.indexOf(p) < i, t.id + " needs " + p + ", which is missing or comes later"));
    Object.keys(t.encompasses).forEach(a => assert.ok(rawAncestors(t.id).has(a), t.id + " exercises " + a + ", which is not one of the topics before it"));
  });
  const roots = RAW.filter(t => !t.prereqs.length).map(t => t.id);
  return C.units.length + " units, " + C.modules.length + " modules, " + RAW.length + " topics; starting points: " + roots.join(", ");
});
check("map positions: no two topics in one place, arrows point down and reach at most one column across", () => {
  C.modules.forEach(m => {
    const ts = RAW.filter(t => t.module === m.id), seen = new Set();
    ts.forEach(t => { const k = t.pos.join(","); assert.ok(!seen.has(k), m.id + ": two topics at " + k); seen.add(k); assert.ok(t.pos[1] >= 1 && t.pos[1] <= 3, t.id + ": column " + t.pos[1]); });
    ts.forEach(t => t.prereqs.forEach(p => { const d = raw(p); if (d.module !== m.id) return;
      assert.ok(Math.abs(d.pos[1] - t.pos[1]) <= 1 && t.pos[0] > d.pos[0], "arrow " + p + " -> " + t.id + " is too long or points up");
      // an arrow that spans more than one row must not run behind a box in between
      for (let r = d.pos[0] + 1; r < t.pos[0]; r++) ts.forEach(x => {
        if (x.pos[0] !== r) return;
        const lo = Math.min(d.pos[1], t.pos[1]), hi = Math.max(d.pos[1], t.pos[1]);
        assert.ok(!(lo === hi && x.pos[1] === lo), "arrow " + p + " -> " + t.id + " passes behind " + x.id);
      });
    }));
  });
});
check("each step leans only on topics that come before its own", () => {
  T.forEach(t => MA.lessons[t.id].kps.forEach((kp, k) => kp.key.forEach(a => assert.ok(rawAncestors(t.id).has(a), t.id + " step " + (k + 1) + " names " + a))));
});
check("every lesson has 3 or 4 steps with at least 5 questions each", () => {
  let q = 0;
  T.forEach(t => { const kps = MA.lessons[t.id].kps; assert.ok(kps.length >= 3 && kps.length <= 4, t.id + ": " + kps.length + " steps");
    kps.forEach((kp, k) => { assert.ok(kp.questions.length >= 5, t.id + " step " + (k + 1)); q += kp.questions.length; }); });
  return q + " lesson questions";
});

// The simulated students need something to study: at least one whole module with its mixed set, and
// eight lessons. Before that, the map and the lessons written so far are all there is to check.
const wholeModule = C.modules.some(m => { const ts = RAW.filter(t => t.module === m.id); return ts.length && ts.every(t => MA.lessons[t.id]) && MA.sets[m.id]; });
if (partial && (T.length < 8 || !wholeModule)) {
  require(path.join(engine, "layout.js"));
  check("the graph of the whole course can be drawn", () => {
    const G = MA.layoutGraph(C.topics, 12);
    assert.equal(Object.keys(G.nodes).length, RAW.length, "every topic has one place");
    return G.depth + " layers, " + G.width.toFixed(1) + " wide, " + G.crossings + " crossings";
  });
  console.log("\nToo little is written to simulate a student (" + T.length + " lessons), so only the map and those lessons were checked." + (bad ? "\n" + bad + " failed" : "\nthe map is in order"));
  process.exit(bad ? 1 : 0);
}

// ---------- a student who passes everything ----------
function doLesson(S, id, day) {
  const n = MA.lessons[id].kps.length;
  let right = 0;
  for (let kp = S.topics[id].kp; kp < n; kp++) {
    E.lessonQuestions(S, id, kp).slice(0, E.NEED).forEach(q => { E.mark(S, q, true, day); right++; });
    E.passStep(S, id, kp);
  }
  E.finishLesson(S, id, right, 0, day);
}
function study(S, days, perDay, onLesson) {
  const start = E.today(S), n = { lessons: 0, reviews: 0, quizzes: 0, sets: [], perTopic: {}, lastLessonDay: null, maxQuiz: 0 };
  for (let day = start; day < start + days; day++) {
    let spent = 0, guard = 0;
    while (spent < perDay && guard++ < 50) {
      const k = E.tasks(S, day).filter(x => x.type !== "placement")[0];
      if (!k) break;
      if (k.type === "lesson") {
        E.def(k.id).prereqs.forEach(p => assert.ok(E.learned(S, p), k.id + " offered before " + p));
        assert.ok(E.tasks(S, day).filter(x => x.type === "lesson").length <= E.MAX_LESSONS, "too many lessons offered");
        if (onLesson) onLesson(k.id, day - start);
        doLesson(S, k.id, day); n.lessons++; n.lastLessonDay = day - start;
      } else if (k.type === "review") {
        E.reviewQuestions(S, k.id).slice(0, 3).forEach(q => E.mark(S, q, true, day));
        E.finishReview(S, k.id, 3, 0, day); n.reviews++; n.perTopic[k.id] = (n.perTopic[k.id] || 0) + 1;
      } else if (k.type === "set") {
        const d = E.setDef(k.id), qs = E.setQuestions(S, k.id);
        assert.equal(qs.length, d.take);
        // a set is offered only over topics that are learned
        qs.forEach(q => E.getQ(q).topics.forEach(t => assert.ok(E.learned(S, t), "set " + k.id + " asks about " + t + " before it is learned")));
        if (d.module) T.filter(t => t.module === d.module).forEach(t => assert.ok(E.learned(S, t.id)));
        else {
          T.filter(t => t.unit === d.unit).forEach(t => assert.ok(E.learned(S, t.id), "unit set " + d.id + " before " + t.id));
          SETS.filter(x => x.module && x.unit === d.unit).forEach(x => assert.ok(S.sets[x.id].done || E.setKnown(S, x), "unit set " + d.id + " before the set " + x.id));
        }
        qs.forEach(q => E.mark(S, q, true, day));
        assert.ok(E.finishSet(S, k.id, qs.map(q => ({ qid: q, sel: 0, ok: true })), day).passed);
        n.sets.push(k.id + " (day " + (day - start + 1) + ")");
      } else {
        const qs = E.quizQuestions(S); n.maxQuiz = Math.max(n.maxQuiz, qs.length);
        E.finishQuiz(S, qs.map(q => ({ qid: q, sel: 0, ok: true })), day); n.quizzes++;
      }
      spent += k.xp;
    }
  }
  return n;
}
let withLinks;
check("30 minutes a day for two years: every topic is learned, in an order that respects the map", () => {
  const S = E.fresh(), order = [], firstDay = {};
  withLinks = study(S, 730, 30, (id, day) => { order.push(id); const u = E.def(id).unit; if (!(u in firstDay)) firstDay[u] = day + 1; });
  assert.equal(E.learnedCount(S), ids.length);
  assert.ok(withLinks.quizzes >= 2, "quizzes: " + withLinks.quizzes);
  assert.ok(withLinks.maxQuiz <= 12, "longest quiz: " + withLinks.maxQuiz);
  assert.equal(withLinks.sets.length, SETS.length, "mixed sets done: " + withLinks.sets.join(", "));
  assert.ok(!E.tasks(S, E.today(S) + 800).some(k => k.type === "set"), "a passed set is not offered again");
  return "last lesson on day " + (withLinks.lastLessonDay + 1) + ", " + withLinks.reviews + " reviews, " + withLinks.quizzes + " quizzes (longest " + withLinks.maxQuiz + " questions), " + S.xp + " XP\n     first lesson of each unit on day: " +
    C.units.filter(u => u.id in firstDay).map(u => u.n + ": " + firstDay[u.id]).join(", ");
});
check("review credit between topics saves reviews", () => {
  const saved = T.map(t => t.encompasses); T.forEach(t => { t.encompasses = {}; });
  const alone = study(E.fresh(), 730, 30);
  T.forEach((t, i) => { t.encompasses = saved[i]; });
  assert.ok(withLinks.reviews < alone.reviews, withLinks.reviews + " vs " + alone.reviews);
  return withLinks.reviews + " reviews with the links, " + alone.reviews + " without";
});
check("at most " + E.MAX_LESSONS + " lessons are offered, and a lesson under way stays on the list", () => {
  const S = E.fresh(), day = E.today(S);
  T.forEach(t => { if (E.def(t.id).unit !== T[T.length - 1].unit) doLesson(S, t.id, day); });
  const les = E.tasks(S, day).filter(k => k.type === "lesson");
  assert.ok(les.length >= 1 && les.length <= E.MAX_LESSONS);
  const S2 = E.fresh(), l2 = E.tasks(S2, day).filter(k => k.type === "lesson");
  assert.ok(l2.length >= 1 && l2.length <= E.MAX_LESSONS);
  const last = l2[l2.length - 1].id;
  E.passStep(S2, last, 0);
  assert.equal(E.tasks(S2, day).filter(k => k.type === "lesson")[0].id, last, "the lesson under way comes first");
  return "a new student is offered: " + l2.map(k => k.id).join(", ");
});

// ---------- mixed sets ----------
// the first module set that is ready, and its module
const SET1 = SETS.filter(d => d.module)[0], M1 = SET1 && C.module(SET1.module);
const learnBefore = (S, id, day) => E.ancestors(id).concat(id).sort((a, b) => ids.indexOf(a) - ids.indexOf(b)).forEach(x => { if (!E.learned(S, x)) doLesson(S, x, day); });
const learnModule = (S, m, day, but) => T.filter(t => t.module === m.id).slice(0, but ? -but : undefined).forEach(t => learnBefore(S, t.id, day));
check("every mixed set has its questions, more than one sitting needs", () => {
  const none = C.sets.filter(d => !MA.sets[d.id]).map(d => d.id);
  if (!partial) assert.equal(none.length, 0, "no questions for the sets " + none.join(", "));
  C.sets.forEach(d => {
    if (!MA.sets[d.id]) return;
    assert.equal(MA.sets[d.id].questions.length, d.bank, d.id);
    assert.ok(d.bank >= d.take && d.pass <= d.take && d.pass > d.take / 2);
    assert.ok(d.module === null || C.modules.some(m => m.id === d.module));
  });
  return (C.sets.length - none.length) + " of " + C.sets.length + " sets, " + SETS.length + " ready to be used";
});
check("a mixed set opens only when its whole module is learned", () => {
  const S = E.fresh(), day = E.today(S), m1 = T.filter(t => t.module === M1.id);
  learnModule(S, M1, day, 1);
  assert.ok(!E.tasks(S, day).some(k => k.type === "set" && k.id === SET1.id));
  doLesson(S, m1[m1.length - 1].id, day);
  E.setMissing(S, SET1).forEach(x => learnBefore(S, x, day));
  assert.ok(E.tasks(S, day).some(k => k.type === "set" && k.id === SET1.id));
});
check("a mixed set below the pass mark comes back the next day with other questions, and sends its topics to review", () => {
  const S = E.fresh(), day = E.today(S), d = SET1;
  learnModule(S, M1, day); E.setMissing(S, d).forEach(x => learnBefore(S, x, day));
  const xp = S.xp, first = E.setQuestions(S, d.id);
  assert.ok(first.includes("@" + d.id + "." + (d.bank - 1)), "the first sitting includes the hardest question");
  first.forEach(q => E.mark(S, q, false, day));
  const wrong = first.map((q, i) => ({ qid: q, sel: 0, ok: i < d.pass - 1 }));
  const r = E.finishSet(S, d.id, wrong, day);
  assert.ok(!r.passed && r.right === d.pass - 1 && r.missed.length >= 2);
  r.missed.forEach(t => assert.ok(E.isDue(S, t, day), t + " should be up for review today"));
  assert.ok(S.xp > xp && S.xp < xp + d.xp);
  assert.ok(!E.tasks(S, day).some(k => k.type === "set" && k.id === d.id), "not offered again the same day");
  assert.ok(E.tasks(S, day + 1).some(k => k.type === "set" && k.id === d.id && k.tries === 1));
  const second = E.setQuestions(S, d.id);
  assert.equal(second.filter(q => first.includes(q)).length, Math.max(0, 2 * d.take - d.bank), "questions repeated on the second try");
  assert.ok(E.finishSet(S, d.id, second.map(q => ({ qid: q, sel: 0, ok: true })), day + 1).passed);
  assert.ok(!E.tasks(S, day + 1).some(k => k.type === "set" && k.id === d.id));
  return "missed topics sent to review: " + r.missed.join(", ");
});
check("right answers in a mixed set count as part of a review of the topics used", () => {
  const S = E.fresh(), day = E.today(S), d = SET1;
  learnModule(S, M1, day); E.setMissing(S, d).forEach(x => learnBefore(S, x, day));
  const qs = E.setQuestions(S, d.id), used = [...new Set(qs.flatMap(q => E.getQ(q).topics))];
  const before = used.map(t => S.topics[t].due);
  E.finishSet(S, d.id, qs.map(q => ({ qid: q, sel: 0, ok: true })), day + 2);
  assert.ok(used.every((t, i) => S.topics[t].due >= before[i]) && used.some((t, i) => S.topics[t].due > before[i] || S.topics[t].stage > 1));
});

// ---------- placement test ----------
// knows(topic) says whether the student really knows a topic; slip(topic) may make the second
// question of a known topic go wrong. Returns how many questions were asked.
function place(S, knows, slip, stopAfter) {
  const known = E.placementStart(S); let asked = 0, right = 0, done = 0, id;
  while ((id = E.placementNext(known, E.placementChance(right, done))) !== null) {
    if (stopAfter != null && asked >= stopAfter) break;
    let ok = true;
    for (let n = 0; n < E.PLACE_NEED && ok; n++) {
      asked++;
      const q = E.placementQuestion(S, id, n);
      assert.ok(q && E.getQ(q).topic === id);
      if (n > 0) assert.notEqual(q, E.placementQuestion(S, id, 0), id + ": the two questions must differ");
      ok = knows(E.def(id)) && !(n > 0 && slip && slip(E.def(id)));
    }
    E.placementMark(known, id, ok); done++; if (ok) right++;
  }
  return { asked, known, res: E.finishPlacement(S, known, E.today(S)) };
}
const unitIndex = d => C.units.findIndex(u => u.id === d.unit);
check("placement: a student who knows nothing is asked a few questions and starts at the first lessons", () => {
  const S = E.fresh(); assert.ok(E.tasks(S, E.today(S)).some(k => k.type === "placement"));
  const r = place(S, () => false);
  assert.equal(E.learnedCount(S), 0);
  // each topic with no prerequisites has to be asked about once, so a map with many
  // independent starting points needs that many questions
  const roots = T.filter(t => !(t.prereqs || []).length).length;
  assert.ok(r.asked <= Math.max(12, roots), r.asked + " questions");
  const t = E.tasks(S, E.today(S)); assert.equal(t[0].id, ids[0]); assert.ok(!t.some(k => k.type === "placement"));
  return r.asked + " questions";
});
check("placement: a new student is offered the test alone, and the whole list from the first step passed", () => {
  const S = E.fresh(), day = E.today(S);
  assert.ok(E.isNew(S));
  const o = E.offer(S, day); assert.equal(o.length, 1); assert.equal(o[0].type, "placement"); assert.ok(o[0].first);
  assert.ok(E.tasks(S, day).some(k => k.type === "lesson"), "tasks() still lists the lessons");
  const S2 = E.fresh(); S2.topics[ids[0]].kp = 1;
  assert.ok(!E.isNew(S2)); assert.deepEqual(E.offer(S2, day), E.tasks(S2, day));
  const S3 = E.fresh(); place(S3, () => false);
  assert.ok(!E.isNew(S3)); assert.ok(E.offer(S3, E.today(S3)).some(k => k.type === "lesson"), "after the test the lessons are listed");
});
check("placement: one right answer is not enough, a topic needs two", () => {
  const S = E.fresh(), r = place(S, () => true, () => true);
  assert.equal(E.learnedCount(S), 0);
  return r.asked + " questions asked";
});
check("placement: what the test marks is exactly what the student knows", () => {
  const out = [];
  C.units.forEach((u, n) => {
    if (!T.some(t => t.unit === u.id)) return;
    const S = E.fresh(), knows = d => unitIndex(d) <= n, r = place(S, knows);
    T.forEach(t => assert.equal(E.learned(S, t.id), knows(t), "knows units 1 to " + (n + 1) + ": " + t.id));
    out.push("units 1–" + (n + 1) + ": " + r.asked);
  });
  // a student with gaps: knows a topic only if it knows everything before it, and one in four
  // topics is a gap
  let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const counts = [];
  for (let i = 0; i < 20; i++) {
    const gap = {}; T.forEach(t => { gap[t.id] = rnd() < 0.25; });
    const k = {}; T.forEach(t => { k[t.id] = !gap[t.id] && t.prereqs.every(p => k[p]); });
    const S = E.fresh(), r = place(S, d => k[d.id]);
    T.forEach(t => assert.equal(E.learned(S, t.id), k[t.id], "student with gaps " + i + ": " + t.id));
    E.tasks(S, E.today(S)).filter(x => x.type === "lesson").forEach(x => E.def(x.id).prereqs.forEach(p => assert.ok(E.learned(S, p))));
    counts.push(r.asked);
  }
  counts.sort((a, b) => a - b);
  return "questions asked by what the student knows\n     " + out.join(", ") + "\n     20 students with gaps: " + counts[0] + " to " + counts[counts.length - 1] + ", middle " + counts[10];
});
check("placement: stopping early keeps what was settled and leaves the rest as lessons", () => {
  // stop after 10 questions; in a course so small that 10 settle everything, after fewer
  let S, stop = 10;
  for (; stop >= 1; stop--) { S = E.fresh(); place(S, () => true, null, stop); if (E.learnedCount(S) > 0 && E.learnedCount(S) < ids.length) break; }
  if (!stop) { assert.ok(ids.length < 8, "no early stop leaves part of the course unsettled"); return "the course is too small to stop early: the first answers settle all of it"; }
  T.forEach(t => { if (E.learned(S, t.id)) t.prereqs.forEach(p => assert.ok(E.learned(S, p), t.id + " learned without " + p)); });
  assert.ok(!E.tasks(S, E.today(S)).some(k => k.type === "placement"));
  return "after " + stop + " questions: " + E.learnedCount(S) + " topics";
});
check("placement: what the test marks is never reviewed, put in a quiz or asked in mixed sets, and there are no lessons for it", () => {
  const S = E.fresh(), day = E.today(S); place(S, () => true);
  assert.equal(E.learnedCount(S), ids.length);
  ids.forEach(id => assert.ok(S.topics[id].placed && S.topics[id].due == null, id + " has a review date"));
  assert.equal(E.quizQuestions(S).length, 0);
  SETS.filter(d => MA.sets[d.id]).forEach(d => assert.equal(E.setState(S, d, day), "known", d.id));
  const n = study(S, 120, 30);
  assert.equal(n.lessons, 0); assert.equal(n.reviews, 0); assert.equal(n.quizzes, 0); assert.equal(n.sets.length, 0);
  assert.equal(E.tasks(S, day + 120).length, 0, "nothing is left to do");
  return "0 lessons, reviews, quizzes and mixed sets in the next 120 days";
});
check("placement: mixed sets are left out only where the test marked the whole module or unit", () => {
  const S = E.fresh(), half = Math.floor(ids.length / 2);
  place(S, d => ids.indexOf(d.id) < half);
  const whole = d => T.filter(t => d.module ? t.module === d.module : t.unit === d.unit).every(t => S.topics[t.id].placed);
  const out = SETS.filter(d => MA.sets[d.id] && whole(d)).map(d => d.id);
  const n = study(S, 400, 30), did = n.sets.map(x => x.split(" ")[0]);
  assert.equal(E.learnedCount(S), ids.length);
  out.forEach(id => assert.ok(!did.includes(id), id + " was offered though the test marked all of it"));
  SETS.filter(d => MA.sets[d.id] && !out.includes(d.id)).forEach(d => assert.ok(did.includes(d.id), d.id + " was never offered"));
  return out.length + " sets left out, " + did.length + " done";
});
check("placement: lessons learned afterwards do not give review dates to what the test marked", () => {
  // the student knows the first half of the course (what a topic needs always comes before it)
  const S = E.fresh(), half = Math.floor(ids.length / 2);
  place(S, d => ids.indexOf(d.id) < half);
  const marked = ids.filter(id => S.topics[id].placed);
  assert.ok(marked.length > 0);
  const n = study(S, 200, 30);
  assert.ok(n.lessons > 0);
  marked.forEach(id => { assert.ok(S.topics[id].placed && S.topics[id].due == null, id + " got a review date"); assert.ok(!n.perTopic[id], id + " was reviewed"); });
  return marked.length + " marked topics, " + n.lessons + " lessons after the test, " + n.reviews + " reviews, none of a marked topic";
});
check("placement: a marked topic missed in a mixed set gets one review; passed, it rests again; failed, it is a lesson again", () => {
  // a student the test marked the first k topics for, who then learned the rest in lessons:
  // look for a set on offer with a question that uses a marked topic
  const day = E.today(E.fresh());
  const make = k => {
    const S = E.fresh(); place(S, d => ids.indexOf(d.id) < k);
    ids.forEach(id => { if (!E.learned(S, id)) doLesson(S, id, day); });
    return S;
  };
  let found = null;
  for (let k = 1; k < ids.length && !found; k++) {
    const S = make(k);
    SETS.filter(d => E.setState(S, d, day) === "available").some(d => {
      const qs = E.setQuestions(S, d.id), i = qs.findIndex(q => E.getQ(q).topics.some(t => S.topics[t].placed));
      if (i >= 0) found = { k, set: d.id, qs, i, id: E.getQ(qs[i]).topics.find(t => S.topics[t].placed) };
      return i >= 0;
    });
  }
  if (!found) return "not checked: no mixed set of this course joins a marked topic with a studied one";
  const run = () => { const S = make(found.k); return { S, r: E.finishSet(S, found.set, found.qs.map((q, i) => ({ qid: q, sel: 0, ok: i !== found.i })), day) }; };
  const a = run(), id = found.id;
  assert.ok(a.r.missed.includes(id));
  assert.ok(E.tasks(a.S, day).some(k => k.type === "review" && k.id === id), id + " is not up for review");
  const r = E.finishReview(a.S, id, 3, 0, day);
  assert.ok(r.passed && !r.back && a.S.topics[id].placed && a.S.topics[id].due == null, "a passed review leaves the topic without a review date");
  assert.ok(!E.tasks(a.S, day + 400).some(k => k.type === "review" && k.id === id));
  const b = run(), r2 = E.finishReview(b.S, id, 1, 3, day);
  assert.ok(r2.back && !E.learned(b.S, id) && !b.S.topics[id].placed);
  assert.ok(E.tasks(b.S, day + 30).some(k => k.type === "lesson" && k.id === id));
  return "set " + found.set + ", topic " + id;
});
check("placement: each right answer gives its points on the day it was given, and they do not bring a quiz closer", () => {
  const S = E.fresh(), d0 = E.today(S), id = ids[0];
  const q0 = E.placementQuestion(S, id, 0), q1 = E.placementQuestion(S, id, 1);
  assert.equal(E.placementAnswer(S, q0, true, d0, E.getQ(q0).q.ans), E.PLACE_XP);
  assert.equal(E.placementAnswer(S, q1, false, d0 + 1, E.DONT_KNOW), 0);        // the test is carried on the next day
  assert.equal(E.placementAnswer(S, q1, true, d0 + 1, E.getQ(q1).q.ans), E.PLACE_XP);
  assert.equal(S.xp, 2 * E.PLACE_XP); assert.equal(E.xpOn(S, d0), E.PLACE_XP); assert.equal(E.xpOn(S, d0 + 1), E.PLACE_XP);
  assert.deepEqual(S.hist[d0].slice(0, 2).concat(S.hist[d0][6]), [1, 1, 1]);
  assert.deepEqual(S.hist[d0 + 1].slice(0, 2).concat(S.hist[d0 + 1][6]), [2, 1, 2]);
  assert.deepEqual(S.miss, [[q1, E.DONT_KNOW, d0 + 1]]);
  S.xp = 200; place(S, () => false);
  assert.ok(!E.quizDue(S), "the points of the test made a quiz due");
  // the saved state, loaded again, keeps all of it
  const L = E.upgrade(JSON.parse(JSON.stringify(S)));
  assert.deepEqual(L.hist, S.hist); assert.deepEqual(L.miss, S.miss);
});
check("the study timer counts down 25 minutes, can be stopped and carried on, and its time lands in the day's record", () => {
  const S = E.fresh(), day = E.today(S), t0 = 1e12, min = 60000;
  assert.equal(E.STUDY_SECONDS, 1500); assert.equal(E.timerState(S, t0), "idle"); assert.equal(E.timerLeft(S, t0), 1500);
  E.timerPress(S, t0, day);
  assert.equal(E.timerState(S, t0 + 10 * min), "running"); assert.equal(E.timerLeft(S, t0 + 10 * min), 900);
  // a reload in the middle changes nothing
  const L = E.upgrade(JSON.parse(JSON.stringify(S)));
  assert.equal(E.timerLeft(L, t0 + 10 * min), 900);
  E.timerPress(S, t0 + 10 * min, day);
  assert.equal(E.timerState(S, t0 + 50 * min), "paused"); assert.equal(E.timerLeft(S, t0 + 50 * min), 900); assert.equal(S.hist[day][7], 600);
  E.timerPress(S, t0 + 60 * min, day);
  assert.equal(E.timerState(S, t0 + 74 * min), "running");
  assert.equal(E.timerState(S, t0 + 80 * min), "done");                       // the page was closed and opened after the end
  assert.ok(E.timerSettle(S, t0 + 80 * min, day)); assert.ok(!E.timerSettle(S, t0 + 81 * min, day));
  assert.equal(S.hist[day][7], 1500); assert.equal(E.timerLeft(S, t0 + 81 * min), 0);
  E.timerPress(S, t0 + 82 * min, day);
  assert.equal(E.timerState(S, t0 + 82 * min), "idle"); assert.equal(E.timerLeft(S, t0 + 82 * min), 1500);
  E.timerPress(S, t0 + 90 * min, day + 1); E.timerReset(S, t0 + 95 * min, day + 1);
  assert.equal(E.timerState(S, t0 + 95 * min), "idle"); assert.equal(S.hist[day + 1][7], 300);
});
check("the log: a report holds what was done, survives being sent, and nothing but a well-formed report of this course is read", () => {
  const S = E.fresh(), day = E.today(S), half = Math.floor(ids.length / 2);
  place(S, d => ids.indexOf(d.id) < half);
  const n = study(S, 12, 30), q = E.lessonQuestions(S, ids[ids.length - 1], 0)[0];
  E.mark(S, q, false, day + 12, 3); E.timerPress(S, 1e12, day + 12); E.timerPress(S, 1e12 + 120000, day + 12);
  const r = E.report(S);
  assert.equal(r.topics.length, ids.length);
  assert.equal(r.topics.split("p").length - 1, ids.filter(id => S.topics[id].placed).length);
  assert.equal(r.topics.split("l").length - 1, ids.filter(id => E.learned(S, id) && !S.topics[id].placed).length);
  assert.deepEqual(r.place, [2, day]); assert.equal(r.xp, S.xp);
  let lessons = 0; Object.keys(r.hist).forEach(d => { lessons += r.hist[d][2] || 0; });
  assert.equal(lessons, n.lessons);
  assert.deepEqual(r.miss[0], [q, 3, day + 12]); assert.equal(r.hist[day + 12][7], 120);
  assert.deepEqual(E.readReport(JSON.parse(JSON.stringify(r))), r, "a report read back is the same report");
  // what is not a report of this course is refused
  const bad = x => Object.assign(JSON.parse(JSON.stringify(r)), x);
  [null, 3, "x", {}, bad({ v: 2 }), bad({ course: "another" }), bad({ topics: r.topics.slice(1) }), bad({ topics: "<" + r.topics.slice(1) })]
    .forEach(x => assert.equal(E.readReport(x), null));
  // and what it could carry besides numbers and known questions is dropped
  const odd = E.readReport(bad({ miss: [["<img src=x>", 0, day], [q, 9, day], [q, 2, "<b>"], "x", [q, -2, day]], days: { "<i>": 5, [day]: "<b>", [day + 1]: 7 }, hist: { [day]: ["<b>", 1], x: [1] }, place: [1, "<u>", 1e9], xp: "<s>" }));
  assert.deepEqual(odd.miss, [[q, 2, 0], [q, -2, day]]);
  assert.deepEqual(odd.days, { [day]: 0, [day + 1]: 7 }); assert.deepEqual(odd.hist, { [day]: [0, 1, 0, 0, 0, 0, 0, 0] });
  assert.deepEqual(odd.place, [1, 0, ids.length]); assert.equal(odd.xp, 0);
  // a test left half done shows as under way
  const S2 = E.fresh(); S2.task = { type: "placement", known: E.placementStart(S2), asked: 3, result: null };
  E.placementMark(S2.task.known, ids[0], true);
  assert.deepEqual(E.report(S2).place, [1, 3, 1]);
  return JSON.stringify(r).length + " characters after " + n.lessons + " lessons";
});
check("progress saved under the old rule loses the review dates of what the test marked, once", () => {
  const S = E.fresh(), day = E.today(S); place(S, () => true);
  const a = ids[0], b = ids[ids.length - 1];
  S.topics[a].due = day + 3; delete S.placedQuiet;
  const U1 = E.upgrade(JSON.parse(JSON.stringify(S)));
  assert.ok(U1.placedQuiet && U1.topics[a].due == null);
  U1.topics[b].due = day;                      // put up for review after a mistake
  const U2 = E.upgrade(JSON.parse(JSON.stringify(U1)));
  assert.equal(U2.topics[b].due, day, "a review asked for after a mistake survives a reload");
});
check("the placement test stays on offer for the first lessons, then goes away", () => {
  const S = E.fresh(), day = E.today(S);
  doLesson(S, ids[0], day);
  assert.ok(E.tasks(S, day).some(k => k.type === "placement"));
  const order = ids.slice(1);
  for (let i = 0; i < 4; i++) { const next = order.find(id => !E.learned(S, id) && E.def(id).prereqs.every(p => E.learned(S, p))); if (!next) break; learnBefore(S, next, day); }
  assert.ok(!E.tasks(S, day).some(k => k.type === "placement"));
  // taking it after some lessons keeps them
  const S2 = E.fresh(); doLesson(S2, ids[0], day); place(S2, () => false);
  assert.ok(E.learned(S2, ids[0]) && E.learnedCount(S2) === 1);
});

// ---------- the course's own checks ----------
// checks.js in the course folder, when there is one: module.exports = function (h) { ... },
// where h has check, assert, E, C, T, ids and the helpers that simulate a student.
if (fs.existsSync(path.join(dir, "checks.js"))) {
  require(path.join(dir, "checks.js"))({ check, assert, E, C, T, ids, study, place, unitIndex, doLesson, learnBefore });
}
// ---------- the study streak ----------
check("every point lands on its day, and the streak counts days in a row with " + E.GOAL + " XP or more", () => {
  const S = E.fresh(), start = E.today(S), last = start + 59;
  study(S, 60, 30);
  const sum = Object.keys(S.days).reduce((a, k) => a + S.days[k], 0);
  assert.equal(sum, S.xp, "points by day " + sum + ", points in all " + S.xp);
  // a short course runs out of lessons before the 60 days do: then the streak is checked up to there
  let run = 0; while (run < 60 && E.xpOn(S, start + run) >= E.GOAL) run++;
  if (run < 60) {
    assert.ok(run >= 1 && E.learnedCount(S) === ids.length, "day " + (run + 1) + " has " + E.xpOn(S, start + run) + " XP");
    assert.deepEqual(E.streak(S, start + run - 1), { now: run, best: run, today: E.xpOn(S, start + run - 1), kept: true });
    return "the course ends before 60 days: " + S.xp + " XP, a streak of " + run + " days while there were lessons";
  }
  assert.deepEqual(E.streak(S, last), { now: 60, best: 60, today: E.xpOn(S, last), kept: true });
  // the next day the streak is still open until it ends; a day later it is over
  assert.deepEqual(E.streak(S, last + 1), { now: 60, best: 60, today: 0, kept: false });
  assert.deepEqual(E.streak(S, last + 2), { now: 0, best: 60, today: 0, kept: false });
  return "60 days of 30 minutes: " + S.xp + " XP, a streak of 60 days";
});
check("a day below the goal ends the streak, and the record keeps the longest one", () => {
  const S = E.fresh();
  S.days = { 100: 30, 101: 25, 102: 24, 103: 26, 104: 40 };
  assert.deepEqual(E.streak(S, 104), { now: 2, best: 2, today: 40, kept: true });
  assert.deepEqual(E.streak(S, 102), { now: 2, best: 2, today: 24, kept: false }, "a day under way below the goal leaves yesterday's streak open");
  S.days = { 90: 30, 91: 30, 92: 30, 93: 30, 94: 30, 100: 25 };
  assert.deepEqual(E.streak(S, 100), { now: 1, best: 5, today: 25, kept: true });
  assert.deepEqual(E.streak(E.fresh(), 100), { now: 0, best: 0, today: 0, kept: false });
});
check("progress saved without points per day gets them from the log, and never loses any", () => {
  const S = E.fresh();
  S.log = [{ d: 7, t: "quiz", xp: 14 }, { d: 6, t: "kpfail", id: "x", kp: 0, xp: 0 }, { d: 5, t: "review", xp: 5 }, { d: 5, t: "lesson", xp: 12 }, { d: 5, t: "implicit", id: "x", c: 0.5 }];
  delete S.days;
  const J = JSON.parse(JSON.stringify(S));
  assert.ok(E.valid(J)); E.upgrade(J);
  assert.deepEqual(J.days, { 5: 17, 7: 14 });
  // a day the log shows more for is raised (a page without points per day moved on); none is lowered
  J.days = { 4: 50, 5: 10, 7: 20 }; E.upgrade(J);
  assert.deepEqual(J.days, { 4: 50, 5: 17, 7: 20 });
  const again = JSON.parse(JSON.stringify(J)); E.upgrade(again); assert.deepEqual(again, J);
});
check("progress saved before the log existed gets an empty one", () => {
  const S = E.fresh(); delete S.hist; delete S.miss;
  const L = E.upgrade(JSON.parse(JSON.stringify(S)));
  assert.deepEqual(L.hist, {}); assert.deepEqual(L.miss, []);
  const r = E.report(L); assert.deepEqual(E.readReport(r), r);
});
check("saved progress keeps the tab it was on, and an unknown tab becomes the first one", () => {
  ["home", "units", "graph", "unit"].forEach(v => { const S = E.fresh(); S.view = v; assert.equal(E.upgrade(S).view, v); });
  const S = E.fresh(); S.view = "mapa"; assert.equal(E.upgrade(S).view, "home");
});

// ---------- the graph of the whole course ----------
require(path.join(engine, "layout.js"));
check("the graph of the course places every topic below what it needs, without overlaps", () => {
  const ROOM = 12, G = MA.layoutGraph(T, ROOM);
  assert.deepEqual(Object.keys(G.nodes).sort(), ids.slice().sort(), "every topic has one place");
  const links = T.reduce((n, t) => n + t.prereqs.filter(p => E.def(p)).length, 0);
  assert.equal(G.edges.length, links, "one line per prerequisite");
  const rows = {};
  Object.keys(G.nodes).forEach(id => { const n = G.nodes[id]; (rows[n.layer] = rows[n.layer] || []).push(n.x); });
  Object.keys(rows).forEach(k => {
    assert.ok(rows[k].length <= ROOM, "layer " + k + " has " + rows[k].length + " topics");
    const xs = rows[k].sort((a, b) => a - b);
    for (let i = 1; i < xs.length; i++) assert.ok(xs[i] - xs[i - 1] >= 0.9 - 1e-9, "two topics of layer " + k + " are " + (xs[i] - xs[i - 1]).toFixed(2) + " apart");
  });
  G.edges.forEach(e => {
    const a = G.nodes[e.from], b = G.nodes[e.to];
    assert.ok(a.layer < b.layer, e.to + " is not below " + e.from);
    assert.equal(e.pts.length, b.layer - a.layer + 1, "the line from " + e.from + " to " + e.to + " has a point on each layer it passes");
    e.pts.forEach((p, i) => assert.equal(p[1], a.layer + i));
    assert.deepEqual(e.pts[0], [a.x, a.layer]); assert.deepEqual(e.pts[e.pts.length - 1], [b.x, b.layer]);
  });
  assert.deepEqual(MA.layoutGraph(T, ROOM), G, "the same course gives the same drawing");
  return G.depth + " layers, " + G.width.toFixed(1) + " wide, " + G.crossings + " crossings";
});

console.log(bad ? "\n" + bad + " failed" : "\nall checks passed");
process.exit(bad ? 1 : 0);
