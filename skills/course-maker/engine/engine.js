/* The rules of the course, with no screen code: what the student may do next, how reviews are
   spaced, how credit and penalties move along the map, and how points are counted.
   Every function that changes the state takes the day as a number, so the rules can be run
   and checked outside the browser. */
(function (MA) {
  "use strict";

  var NEED = 2;            // right answers in a row to pass a step of a lesson
  var REVIEW_GOAL = 3;     // a review ends at 3 right (passed) or 3 wrong (failed)
  var REVIEW_XP = 4;
  var QUIZ_EVERY = 60;     // points between quizzes
  var QUIZ_XP = 12;
  var QUIZ_SECONDS = 180;  // per question, close to the pace of the exam
  var INTERVALS = [1, 3, 7, 14, 30, 60, 120, 240]; // days until the next review, by level
  var GOAL = 25;           // points in a day that keep the study streak going

  var PLACE_NEED = 2;      // right answers that mark a topic as known in the placement test
  var PLACE_XP = 1;        // points for each right answer in the placement test
  var MISS_KEEP = 300;     // wrong answers kept for the log, the newest first
  var STUDY_SECONDS = 25 * 60;   // the study timer counts down from here
  var MAX_LESSONS = 4;     // lessons offered at one time
  var PLACE_UNTIL = 5;     // the placement test is offered until this many lessons are done

  var C = MA.course;
  // The topics that have a lesson. While part of the course is still to be written, a topic
  // with no lesson is left out, and so are the links that point at it.
  var LIVE = (function () {
    function has(id) { return !!MA.lessons[id]; }
    var list = C.topics.filter(function (t) { return has(t.id); });
    list.forEach(function (t) {
      t.prereqs = t.prereqs.filter(has);
      Object.keys(t.encompasses).forEach(function (a) { if (!has(a)) delete t.encompasses[a]; });
    });
    return list;
  })();
  var BY = {};
  LIVE.forEach(function (t) { BY[t.id] = t; });
  function topics() { return LIVE; }
  function sets() { return C.sets || []; }
  function def(id) { return BY[id] || null; }
  // every topic that must come before `id`, near or far, and every topic that needs it
  var UP = {}, DOWN = {};
  LIVE.forEach(function (t) {
    var a = {};
    t.prereqs.forEach(function (p) { a[p] = true; Object.keys(UP[p]).forEach(function (x) { a[x] = true; }); });
    UP[t.id] = a; DOWN[t.id] = {};
  });
  LIVE.forEach(function (t) { Object.keys(UP[t.id]).forEach(function (a) { DOWN[a][t.id] = true; }); });
  function ancestors(id) { return Object.keys(UP[id]); }
  function descendants(id) { return Object.keys(DOWN[id]); }
  function r2(x) { return Math.round(x * 100) / 100; }

  // ---------- State ----------
  function fresh() {
    var t = {};
    topics().forEach(function (d) {
      t[d.id] = { status: "new", kp: 0, fails: {}, blocked: null, remedial: [], stage: 0, due: null, last: null };
    });
    return { v: 1, course: C.id, rev: 0, shift: 0, xp: 0, xpAtQuiz: 0, sinceLesson: 0, lessonsDone: 0, placed: false, placedQuiet: true, topics: t, sets: freshSets(), seen: {}, log: [], days: {}, hist: {}, miss: [], task: null, view: "home" };
  }
  function freshSets() {
    var o = {};
    sets().forEach(function (d) { o[d.id] = { done: false, tries: 0, best: 0, blocked: null }; });
    return o;
  }
  function valid(s) {
    return !!s && typeof s === "object" && s.v === 1 && !!s.topics && typeof s.topics === "object" && Array.isArray(s.log);
  }
  // A state saved when the page had fewer topics: the new topics are added as not started.
  // A state saved by an earlier form of the course (its `course` is not this course's id) goes
  // through the course's own `migrate`, when graph.js has one, to rename what changed name.
  function upgrade(s) {
    var f = fresh();
    topics().forEach(function (d) {
      if (!s.topics[d.id] || typeof s.topics[d.id].status !== "string") s.topics[d.id] = f.topics[d.id];
    });
    if (!s.seen || typeof s.seen !== "object") s.seen = {};
    if (!s.sets || typeof s.sets !== "object") s.sets = {};
    if (s.course !== C.id) {
      if (C.migrate) C.migrate(s);
      s.course = C.id;
    }
    sets().forEach(function (d) { if (!s.sets[d.id] || typeof s.sets[d.id] !== "object") s.sets[d.id] = f.sets[d.id]; });
    if (["task", "unit", "units", "graph", "log"].indexOf(s.view) < 0) s.view = "home";
    if (!s.hist || typeof s.hist !== "object") s.hist = {};
    if (!Array.isArray(s.miss)) s.miss = [];
    // A state saved when topics marked by the placement test still had reviews: those reviews
    // are dropped, once.
    if (!s.placedQuiet) {
      topics().forEach(function (d) { if (s.topics[d.id].placed) s.topics[d.id].due = null; });
      s.placedQuiet = true;
    }
    // Points per day: a state that has none, or that a page without them moved on, gets them
    // from the log of recent tasks. A day is only ever raised, never lowered.
    if (!s.days || typeof s.days !== "object") s.days = {};
    var fromLog = {};
    s.log.forEach(function (e) { if (e && e.xp > 0) fromLog[e.d] = (fromLog[e.d] || 0) + e.xp; });
    Object.keys(fromLog).forEach(function (d) { if (!(s.days[d] >= fromLog[d])) s.days[d] = fromLog[d]; });
    return s;
  }
  // the day as a whole number, in local time, plus the days added by the test tools
  function today(S, nowMs) {
    var d = new Date(nowMs == null ? Date.now() : nowMs);
    return Math.floor((d.getTime() - d.getTimezoneOffset() * 60000) / 864e5) + (S.shift || 0);
  }

  // ---------- Reading the state ----------
  function learned(S, id) { return S.topics[id].status === "learned"; }
  function learnedCount(S) { return topics().filter(function (d) { return learned(S, d.id); }).length; }
  function isDue(S, id, day) { var T = S.topics[id]; return T.status === "learned" && T.due != null && T.due <= day; }
  function interval(stage) {
    var i = Math.floor(stage), f = stage - i, n = INTERVALS.length - 1;
    var a = INTERVALS[Math.min(i, n)], b = INTERVALS[Math.min(i + 1, n)];
    return Math.max(1, Math.round(a + (b - a) * f));
  }
  // "learned" | "available" | "waiting" (failed, comes back later) | "locked"
  function lessonState(S, d, day) {
    var T = S.topics[d.id];
    if (T.status === "learned") return "learned";
    if (!d.prereqs.every(function (p) { return learned(S, p); })) return "locked";
    if (T.blocked != null && T.blocked > day) return "waiting";
    if ((T.remedial || []).some(function (p) { return isDue(S, p, day); })) return "waiting";
    return "available";
  }
  function isRemedial(S, id, day) {
    return isDue(S, id, day) && topics().some(function (d) {
      return S.topics[d.id].status === "new" && (S.topics[d.id].remedial || []).indexOf(id) >= 0;
    });
  }
  // learned in a lesson, or marked by the placement test and since reviewed after a mistake
  function studied(S, id) { var T = S.topics[id]; return T.status === "learned" && !T.placed; }
  function quizDue(S) { return S.xp - S.xpAtQuiz >= QUIZ_EVERY && topics().filter(function (d) { return studied(S, d.id); }).length >= 2; }
  function xpOn(S, day) { return (S.days && S.days[day]) || 0; }
  // The streak: days in a row with at least GOAL points. Today counts once it reaches the goal;
  // until then the streak is the one that ended yesterday, still open.
  function streak(S, day) {
    var D = S.days || {}, met = function (d) { return (D[d] || 0) >= GOAL; };
    var now = 0, d = met(day) ? day : day - 1;
    while (met(d)) { now += 1; d -= 1; }
    var good = Object.keys(D).map(Number).filter(met).sort(function (a, b) { return a - b; }), best = 0, run = 0;
    good.forEach(function (k, i) { run = i > 0 && k === good[i - 1] + 1 ? run + 1 : 1; if (run > best) best = run; });
    return { now: now, best: Math.max(best, now), today: D[day] || 0, kept: met(day) };
  }

  // ---------- Spaced repetition ----------
  // How much a repetition counts if it comes before the review was due: nothing on the same
  // day, in full once the whole interval has passed.
  function discount(T, day) {
    if (T.last == null) return 1;
    return Math.max(0, Math.min(1, (day - T.last) / interval(T.stage)));
  }
  // c repetitions (1 = a full one) for a learned topic: the level rises by c, and the next
  // review moves to c of the new interval from today, never earlier than it already was.
  // A topic marked by the placement test has no reviews to move (see finishPlacement).
  function credit(S, id, c, day) {
    var T = S.topics[id];
    if (T.status !== "learned" || c <= 0 || T.placed) return;
    T.stage = r2(T.stage + c);
    T.last = day;
    T.due = Math.max(T.due || 0, day + Math.max(1, Math.round(c * interval(T.stage))));
  }
  // credit flows down: the topics that `id` exercises get part of the repetition
  function spread(S, id, c, day) {
    var enc = def(id).encompasses, out = [];
    Object.keys(enc).forEach(function (a) {
      var T = S.topics[a];
      if (T.status !== "learned" || T.placed) return;
      var got = r2(c * enc[a] * discount(T, day));
      if (got <= 0) return;
      credit(S, a, got, day);
      out.push(a);
      log(S, { d: day, t: "implicit", id: a, from: id, c: got });
    });
    return out;
  }
  // a learned topic is put up for review today (a question about it was missed, or a lesson
  // that leans on it stopped twice at the same step)
  function putUp(S, id, day) { var T = S.topics[id]; T.due = T.due == null ? day : Math.min(T.due, day); }
  // a failed review: the topic drops a level and comes back tomorrow; the penalty flows up
  // to the learned topics that exercise it, which lose part of a level and come due sooner
  function penalize(S, id, day) {
    var T = S.topics[id];
    T.stage = Math.max(0, r2(T.stage - 1));
    T.due = day + 1;
    T.last = day;
    topics().forEach(function (d) {
      var w = d.encompasses[id], B = S.topics[d.id];
      if (!w || B.status !== "learned" || B.placed) return;
      B.stage = Math.max(0, r2(B.stage - w));
      if (B.due > day + 1) B.due = day + Math.max(1, Math.ceil((B.due - day) * (1 - w)));
      log(S, { d: day, t: "penalty", id: d.id, from: id, c: w });
    });
  }

  // ---------- Points ----------
  // more for a perfect task, the full amount for a good one, less for a bare pass, none for a fail
  function award(base, right, wrong, passed) {
    if (!passed) return 0;
    if (wrong === 0) return base + Math.max(1, Math.round(base * 0.15));
    if (right / (right + wrong) >= 0.7) return base;
    return Math.max(1, Math.round(base * 0.6));
  }
  // The log keeps the last 60 tasks; the points of each day are kept for good in S.days.
  function log(S, e) {
    S.log.unshift(e); if (S.log.length > 60) S.log.length = 60;
    if (e.xp > 0) { if (!S.days) S.days = {}; S.days[e.d] = (S.days[e.d] || 0) + e.xp; }
    var at = { lesson: H_LESSONS, review: H_REVIEWS, quiz: H_QUIZZES, set: H_SETS }[e.t];
    if (at) bump(S, e.d, at, 1);
  }
  // What was done on each day, kept for good, for the log the student (or whoever shared the
  // course) reads: S.hist[day] = [questions answered, right ones, lessons finished, reviews,
  // quizzes, mixed sets, questions of the placement test, seconds on the study timer].
  var H_ANSWERED = 0, H_RIGHT = 1, H_LESSONS = 2, H_REVIEWS = 3, H_QUIZZES = 4, H_SETS = 5, H_PLACE = 6, H_TIME = 7;
  function bump(S, day, i, n) {
    if (!S.hist) S.hist = {};
    var h = S.hist[day] || (S.hist[day] = [0, 0, 0, 0, 0, 0, 0, 0]);
    h[i] = (h[i] || 0) + n;
  }

  // ---------- Questions ----------
  function qids(id, kp) {
    return MA.lessons[id].kps[kp].questions.map(function (_, i) { return id + "." + kp + "." + i; });
  }
  function getQ(qid) {
    if (qid.charAt(0) === "@") {   // a question of a mixed set: "@set.i"
      var c = qid.lastIndexOf("."), sid = qid.slice(1, c), sq = MA.sets[sid].questions[+qid.slice(c + 1)];
      return { set: sid, i: +qid.slice(c + 1), topics: sq.topics, q: sq };
    }
    var p = qid.split("."), kp = MA.lessons[p[0]].kps[+p[1]];
    return { topic: p[0], kp: +p[1], i: +p[2], kpDef: kp, q: kp.questions[+p[2]] };
  }
  // least seen first, then least recently seen, then the written order
  function bySeen(S, ids) {
    return ids.slice().sort(function (a, b) {
      var x = S.seen[a] || [0, -1], y = S.seen[b] || [0, -1];
      return x[0] - y[0] || x[1] - y[1] || ids.indexOf(a) - ids.indexOf(b);
    });
  }
  // `sel` is the option chosen (DONT_KNOW when "I don't know" was chosen): a wrong answer is
  // kept with it in S.miss, the newest first, for the log.
  var DONT_KNOW = -2;
  function mark(S, qid, ok, day, sel) {
    var x = S.seen[qid] || [0, 0, 0];
    S.seen[qid] = [x[0] + 1, day, ok ? 1 : 0];
    bump(S, day, H_ANSWERED, 1);
    if (ok) { bump(S, day, H_RIGHT, 1); return; }
    if (!S.miss) S.miss = [];
    S.miss.unshift([qid, sel == null ? -1 : sel, day]);
    if (S.miss.length > MISS_KEEP) S.miss.length = MISS_KEEP;
  }
  function lessonQuestions(S, id, kp) { return bySeen(S, qids(id, kp)); }
  // up to five, taking one step of the lesson at a time, the last step first
  function reviewQuestions(S, id) {
    var n = MA.lessons[id].kps.length, lists = [], out = [];
    for (var k = 0; k < n; k++) lists.push(bySeen(S, qids(id, k)));
    for (var r = 0; out.length < 5; r++) out.push(lists[n - 1 - (r % n)][Math.floor(r / n)]);
    return out;
  }
  // one question per topic learned in a lesson (two when few are), least recently practised
  // first. Topics marked by the placement test are left out.
  function quizQuestions(S) {
    var ids = topics().filter(function (d) { return studied(S, d.id); })
      .sort(function (a, b) { return S.topics[a.id].last - S.topics[b.id].last; })
      .slice(0, 6).map(function (d) { return d.id; });
    var per = ids.length <= 3 ? 2 : 1, picks = ids.map(function (id) {
      var all = [];
      for (var k = MA.lessons[id].kps.length - 1; k >= 0; k--) all = all.concat(qids(id, k));
      return bySeen(S, all).slice(0, per);
    });
    var out = [];
    for (var i = 0; i < per; i++) picks.forEach(function (p) { if (p[i]) out.push(p[i]); });
    return out;
  }

  // ---------- What to do next ----------
  // The lessons offered now: at most MAX_LESSONS. A lesson under way comes first. After that,
  // the first open lesson of each unit in the order of the course, then the second of each,
  // so a student with more than one unit open can choose between them.
  function openLessons(S, day) {
    var open = topics().filter(function (d) { return lessonState(S, d, day) === "available"; });
    var out = open.filter(function (d) { return S.topics[d.id].kp > 0; }).slice(0, MAX_LESSONS);
    var byUnit = {}, order = [];
    open.forEach(function (d) {
      if (out.indexOf(d) >= 0) return;
      if (!byUnit[d.unit]) { byUnit[d.unit] = []; order.push(d.unit); }
      byUnit[d.unit].push(d);
    });
    for (var r = 0, any = true; any && out.length < MAX_LESSONS; r++) {
      any = false;
      order.forEach(function (u) {
        if (byUnit[u][r] && out.length < MAX_LESSONS) { out.push(byUnit[u][r]); any = true; }
      });
    }
    return out;
  }
  function tasks(S, day) {
    var lessons = openLessons(S, day);
    var due = topics().filter(function (d) { return isDue(S, d.id, day); })
      .sort(function (a, b) { return S.topics[a.id].due - S.topics[b.id].due; });
    var all = lessons.concat(due), covers = {};
    // a due review is left out when another task on the list exercises that topic
    var shown = due.filter(function (a) {
      if (isRemedial(S, a.id, day)) return true;
      if (discount(S.topics[a.id], day) <= 0) return true;
      for (var i = 0; i < all.length; i++) {
        if (all[i].id !== a.id && (all[i].encompasses[a.id] || 0) >= 0.5) {
          (covers[all[i].id] = covers[all[i].id] || []).push(a.id);
          return false;
        }
      }
      return true;
    });
    function review(d) { return { type: "review", id: d.id, xp: REVIEW_XP, late: day - S.topics[d.id].due, remedial: isRemedial(S, d.id, day), covers: covers[d.id] || [] }; }
    function lesson(d) { return { type: "lesson", id: d.id, xp: d.xp, started: S.topics[d.id].kp > 0, covers: covers[d.id] || [] }; }
    var rem = shown.filter(function (d) { return isRemedial(S, d.id, day); }).map(review);
    var rev = shown.filter(function (d) { return !isRemedial(S, d.id, day); }).map(review);
    var les = lessons.map(lesson);
    var mix = sets().filter(function (d) { return setState(S, d, day) === "available"; })
      .map(function (d) { return { type: "set", id: d.id, xp: d.xp, tries: S.sets[d.id].tries, covers: [] }; });
    var out = rem;
    if (quizDue(S)) out.push({ type: "quiz", xp: QUIZ_XP, covers: [] });
    // a mixed set comes before the lessons of the next module; a new lesson is forced after
    // three reviews in a row
    out = out.concat(S.sinceLesson >= 3 && les.length ? les.concat(mix, rev) : rev.concat(mix, les));
    if (placementOpen(S)) out.push({ type: "placement", xp: 0, covers: [] });
    return out;
  }
  // A new student (nothing learned, no step of a lesson passed, the placement test not taken)
  // is offered the placement test alone: the course starts there. A lesson can still be opened
  // from the Units tab, and from the first step passed the list is the whole one.
  function isNew(S) {
    return !S.placed && !(S.lessonsDone > 0) && topics().every(function (d) { var T = S.topics[d.id]; return T.status !== "learned" && !(T.kp > 0); });
  }
  // what the Home tab lists: tasks(), cut to the placement test for a new student
  function offer(S, day) {
    var all = tasks(S, day);
    if (!isNew(S) || !placementOpen(S)) return all;
    return [{ type: "placement", xp: 0, covers: [], first: true }];
  }
  // the next day on which something will be on the list
  function nextDay(S, day) {
    var best = null;
    topics().forEach(function (d) {
      var T = S.topics[d.id], x = T.status === "learned" ? T.due : (lessonState(S, d, day) === "waiting" ? Math.max(T.blocked || 0, day + 1) : null);
      if (x != null && x > day && (best == null || x < best)) best = x;
    });
    sets().forEach(function (d) {
      var x = setState(S, d, day) === "waiting" ? S.sets[d.id].blocked : null;
      if (x != null && (best == null || x < best)) best = x;
    });
    return best;
  }

  // ---------- Placement test ----------
  // For students who already know part of the course. It does not ask about every topic: each
  // answer settles several topics at once. Two right answers on a topic mark it as known,
  // together with every topic that comes before it on the map. A wrong answer, or "I don't
  // know", marks it as not known, together with every topic that depends on it. The next topic
  // asked is the one whose answer settles the most either way.
  function placementOpen(S) {
    return !S.placed && (S.lessonsDone || 0) < PLACE_UNTIL && topics().some(function (d) { return !learned(S, d.id); });
  }
  // the answers before the first question: what is already learned counts as known
  function placementStart(S) {
    var known = {};
    topics().forEach(function (d) { if (learned(S, d.id)) known[d.id] = true; });
    return known;
  }
  // The next topic to ask about, given what is settled so far ({id: true|false}); null when
  // done. `p` is the chance that the student knows the next topic, estimated from the answers
  // so far (see placementChance). A right answer settles the topic and the topics before it, a
  // wrong one the topic and the topics after it, so the topic chosen is the one expected to
  // settle the most. A strong student is asked about the far end of the map first, a beginner
  // about the start.
  function placementNext(known, p) {
    var t = topics(), best = null, bestScore = -1;
    if (p == null) p = 0.5;
    for (var i = 0; i < t.length; i++) {
      var id = t[i].id;
      if (known[id] != null) continue;
      var up = 1, down = 1;
      ancestors(id).forEach(function (a) { if (known[a] == null) up += 1; });
      descendants(id).forEach(function (a) { if (known[a] == null) down += 1; });
      var score = p * up + (1 - p) * down;
      if (score > bestScore) { bestScore = score; best = id; }
    }
    return best;
  }
  // the chance used above, after `right` topics known out of `done` topics asked
  function placementChance(right, done) { return (right + 1) / (done + 2); }
  // record the result for one topic and everything that follows from it; returns how many
  // topics were settled
  function placementMark(known, id, ok) {
    var n = 0;
    function put(x) { if (known[x] == null) { known[x] = ok; n += 1; } }
    put(id);
    (ok ? ancestors(id) : descendants(id)).forEach(put);
    return n;
  }
  function placementLeft(known) { return topics().filter(function (d) { return known[d.id] == null; }).length; }
  // the questions that stand for a topic: the first from the last step of its lesson, the
  // second (asked only when the first was right) from the step before it
  function placementQuestion(S, id, n) { return bySeen(S, qids(id, Math.max(0, MA.lessons[id].kps.length - 1 - (n || 0))))[0]; }
  // One answer of the test: it is marked like any other answer, and a right one gives PLACE_XP
  // points on the day it was given, so the points are kept when the test is left half done.
  function placementAnswer(S, qid, ok, day, sel) {
    mark(S, qid, ok, day, sel);
    bump(S, day, H_PLACE, 1);
    if (!ok) return 0;
    S.xp += PLACE_XP;
    if (!S.days) S.days = {};
    S.days[day] = (S.days[day] || 0) + PLACE_XP;
    return PLACE_XP;
  }
  // Topics left unsettled (the student stopped early) count as not known. The topics marked as
  // known are taken as known: `placed` marks them, they have no review date and are left out of
  // quizzes. Only a mistake brings one back: a missed question about it in a mixed set, or a
  // lesson that leans on it and stops twice at the same step, puts it up for one review (see
  // finishReview).
  function finishPlacement(S, known, day) {
    var got = topics().filter(function (d) { return known[d.id] === true && !learned(S, d.id); }).reverse();
    got.forEach(function (d) {
      var T = S.topics[d.id];
      T.status = "learned"; T.kp = MA.lessons[d.id].kps.length; T.stage = 1; T.last = day; T.placed = true;
      T.blocked = null; T.remedial = []; T.fails = {};
      T.due = null;
    });
    S.placed = true; S.sinceLesson = 0; S.placedDay = day;
    // the points of the test do not bring a quiz closer
    S.xpAtQuiz = S.xp;
    log(S, { d: day, t: "placement", n: got.length });
    return { learned: got.map(function (d) { return d.id; }).reverse() };
  }

  // ---------- Mixed sets ----------
  // Timed questions that need two or more topics and do not say which. A module's set opens
  // when the whole module is learned, a unit's set when every module set of the unit is passed
  // (or was left out because the placement test marked its whole module).
  // Passing them is not needed to go on to the next lessons.
  function setDef(id) {
    var s = sets();
    for (var i = 0; i < s.length; i++) if (s[i].id === id) return s[i];
    return null;
  }
  // the topics still to learn before a set opens: its whole module (its whole unit, for a
  // unit's set) and any earlier topic that one of its questions uses
  function setMissing(S, d) {
    var used = {};
    (MA.sets[d.id] ? MA.sets[d.id].questions : []).forEach(function (q) { q.topics.forEach(function (t) { used[t] = true; }); });
    return topics().filter(function (t) { return ((d.module ? t.module === d.module : t.unit === d.unit) || used[t.id]) && !learned(S, t.id); })
      .map(function (t) { return t.id; });
  }
  // every topic of the set's own module (of its unit, for a unit's set) was marked by the
  // placement test: the student is taken to know them, so the set is never offered
  function setKnown(S, d) {
    var own = topics().filter(function (t) { return d.module ? t.module === d.module : t.unit === d.unit; });
    return own.length > 0 && own.every(function (t) { return S.topics[t.id].status === "learned" && !!S.topics[t.id].placed; });
  }
  // "done" | "known" (see setKnown) | "available" | "waiting" (not passed, comes back the next
  // day) | "locked"
  function setState(S, d, day) {
    var T = S.sets[d.id];
    if (T.done) return "done";
    if (!MA.sets[d.id]) return "locked";
    if (setKnown(S, d)) return "known";
    // a question about a topic that has no lesson yet keeps the set closed
    var ready = MA.sets[d.id].questions.every(function (q) { return q.topics.every(function (t) { return !!BY[t]; }); });
    var open = ready && setMissing(S, d).length === 0 &&
      (d.module || sets().every(function (x) { return !x.module || x.unit !== d.unit || S.sets[x.id].done || setKnown(S, x); }));
    if (!open) return "locked";
    return T.blocked != null && T.blocked > day ? "waiting" : "available";
  }
  // the questions of one sitting: the least seen of the bank, asked in the written order
  // (easier first). The bank goes from easy to hard, so the first sitting takes questions
  // spread evenly along it, the hardest included, and not just the first ones.
  function setQuestions(S, id) {
    var all = MA.sets[id].questions.map(function (_, i) { return "@" + id + "." + i; });
    var n = all.length, k = setDef(id).take, first = [], rest = [];
    all.forEach(function (q, i) { (Math.floor((i + 1) * k / n) > Math.floor(i * k / n) ? first : rest).push(q); });
    return bySeen(S, first.concat(rest)).slice(0, k).sort(function (a, b) { return all.indexOf(a) - all.indexOf(b); });
  }
  // answers: [{qid, ok}]. A missed question puts the topics it uses up for review today. The
  // topics used in right answers get half a repetition. Below the pass mark the set comes back
  // the next day, with other questions while the bank has them.
  function finishSet(S, id, answers, day) {
    var d = setDef(id), T = S.sets[id], n = answers.length, right = 0, missed = [], helped = [];
    answers.forEach(function (a) {
      if (a.ok) { right += 1; return; }
      getQ(a.qid).topics.forEach(function (t) { if (learned(S, t) && missed.indexOf(t) < 0) missed.push(t); });
    });
    answers.forEach(function (a) {
      if (!a.ok) return;
      getQ(a.qid).topics.forEach(function (t) { if (learned(S, t) && missed.indexOf(t) < 0 && helped.indexOf(t) < 0) helped.push(t); });
    });
    helped.forEach(function (t) {
      var got = r2(0.5 * discount(S.topics[t], day));
      if (got > 0) { credit(S, t, got, day); log(S, { d: day, t: "implicit", id: t, from: "@" + id, c: got }); }
    });
    missed.forEach(function (t) { putUp(S, t, day); });
    var passed = right >= d.pass, xp = right === n ? d.xp + 2 : Math.round(d.xp * right / n);
    S.xp += xp; T.tries += 1; T.best = Math.max(T.best || 0, right);
    if (passed) { T.done = true; T.blocked = null; } else T.blocked = day + 1;
    log(S, { d: day, t: "set", id: id, xp: xp, right: right, n: n, ok: passed });
    return { xp: xp, right: right, n: n, missed: missed, passed: passed, need: d.pass };
  }

  // ---------- Lessons ----------
  function passStep(S, id, kp) { S.topics[id].kp = kp + 1; }
  function finishLesson(S, id, right, wrong, day) {
    var T = S.topics[id], d = def(id);
    T.status = "learned"; T.stage = 0; T.last = day; T.due = day + interval(0);
    T.blocked = null; T.remedial = [];
    var xp = award(d.xp, right, wrong, true);
    delete T.placed;
    S.xp += xp; S.sinceLesson = 0; S.lessonsDone = (S.lessonsDone || 0) + 1;
    log(S, { d: day, t: "lesson", id: id, xp: xp });
    spread(S, id, 1, day);
    return { xp: xp };
  }
  // the lesson comes back the next day; at the second failure of the same step, the topics
  // that step leans on are put up for review first
  function failStep(S, id, kp, day) {
    var T = S.topics[id], rem = [];
    T.fails[kp] = (T.fails[kp] || 0) + 1;
    T.blocked = day + 1;
    if (T.fails[kp] >= 2) {
      (MA.lessons[id].kps[kp].key || []).forEach(function (p) {
        if (learned(S, p)) { putUp(S, p, day); rem.push(p); }
      });
      T.remedial = rem;
    }
    log(S, { d: day, t: "kpfail", id: id, kp: kp, xp: 0 });
    return { remedial: rem, fails: T.fails[kp] };
  }

  // ---------- Reviews and quizzes ----------
  // A topic marked by the placement test is only reviewed after a mistake. If that review
  // passes, the topic is taken as known again, with no review date. If it fails, the topic was
  // not really known: it goes back to being a lesson.
  function finishReview(S, id, right, wrong, day) {
    var passed = right >= REVIEW_GOAL, xp = award(REVIEW_XP, right, wrong, passed), T = S.topics[id], back = false;
    S.xp += xp; S.sinceLesson += 1;
    log(S, { d: day, t: "review", id: id, xp: xp, ok: passed });
    if (passed) {
      var c = wrong === 0 ? 1 : wrong === 1 ? 0.75 : 0.5;
      // the topics it exercises are credited first, from where they stood before this review
      spread(S, id, c, day);
      if (T.placed) { T.last = day; T.due = null; } else credit(S, id, c, day);
    } else if (T.placed) {
      T.status = "new"; T.kp = 0; T.stage = 0; T.due = null; T.last = null; T.blocked = null; T.remedial = []; T.fails = {};
      delete T.placed;
      back = true;
    } else {
      penalize(S, id, day);
    }
    return { passed: passed, xp: xp, back: back };
  }
  // answers: [{qid, ok}]. A missed question puts its topic up for review today.
  function finishQuiz(S, answers, day) {
    var right = answers.filter(function (a) { return a.ok; }).length, n = answers.length, missed = [];
    answers.forEach(function (a) {
      var id = getQ(a.qid).topic;
      if (!a.ok && missed.indexOf(id) < 0 && learned(S, id)) { missed.push(id); putUp(S, id, day); }
    });
    var xp = right === n ? QUIZ_XP + 2 : Math.round(QUIZ_XP * right / n);
    S.xp += xp; S.xpAtQuiz = S.xp;
    log(S, { d: day, t: "quiz", xp: xp, right: right, n: n });
    return { xp: xp, right: right, n: n, missed: missed };
  }

  // ---------- The study timer ----------
  // A countdown of STUDY_SECONDS that the student starts and stops, to measure a sitting. It is
  // part of the saved state, so it goes on over a change of tab or a reload. S.timer is absent
  // (not started), { left } (stopped with that many seconds to go; 0 when it ran to the end)
  // or { left, from, end } (running since `from`, until `end`, both in ms). The time it ran is
  // added to the day's record when it stops.
  function timerState(S, now) {
    var t = S.timer;
    if (!t) return "idle";
    if (t.end) return now >= t.end ? "done" : "running";
    return t.left <= 0 ? "done" : "paused";
  }
  function timerLeft(S, now) {
    var t = S.timer;
    if (!t) return STUDY_SECONDS;
    return t.end ? Math.max(0, Math.ceil((t.end - now) / 1000)) : Math.max(0, t.left);
  }
  function timerCredit(S, t, to, day) {
    var sec = Math.round((Math.min(to, t.end) - t.from) / 1000);
    if (sec > 0) bump(S, day, H_TIME, Math.min(sec, STUDY_SECONDS));
  }
  // a running timer whose time is up is closed; true when that changed the state
  function timerSettle(S, now, day) {
    var t = S.timer;
    if (!t || !t.end || now < t.end) return false;
    timerCredit(S, t, t.end, day);
    S.timer = { left: 0 };
    return true;
  }
  // the one button: starts it, stops it, or (after it ran to the end) puts it back at the start
  function timerPress(S, now, day) {
    timerSettle(S, now, day);
    var st = timerState(S, now), t = S.timer;
    if (st === "done") { delete S.timer; return; }
    if (st === "running") { timerCredit(S, t, now, day); S.timer = { left: timerLeft(S, now) }; return; }
    var left = t ? t.left : STUDY_SECONDS;
    S.timer = { left: left, from: now, end: now + left * 1000 };
  }
  function timerReset(S, now, day) {
    var t = S.timer;
    if (t && t.end) timerCredit(S, t, now, day);
    delete S.timer;
  }

  // ---------- The log ----------
  // What the log shows, in one small object: the student's own page draws it, and it is what
  // is sent to whoever shared the course. It holds nothing that changes with the clock alone.
  function report(S) {
    var t = S.task && S.task.type === "placement" && !S.task.result && (S.task.asked || 0) > 0 ? S.task : null;
    var done = 0;
    sets().forEach(function (d) { if (S.sets[d.id] && S.sets[d.id].done) done += 1; });
    return {
      v: 1, course: C.id, at: S.at || 0, xp: S.xp || 0,
      // one letter a topic, in course order: n new, s lesson started, l learned in a lesson, p marked by the test
      topics: topics().map(function (d) { var T = S.topics[d.id]; return T.status === "learned" ? (T.placed ? "p" : "l") : T.kp > 0 ? "s" : "n"; }).join(""),
      // the placement test: [0] not taken, [1, questions, topics settled] under way, [2, day] taken
      place: t ? [1, t.asked || 0, topics().length - placementLeft(t.known)] : S.placed ? [2, S.placedDay == null ? -1 : S.placedDay] : [0],
      sets: done, days: S.days || {}, hist: S.hist || {}, miss: (S.miss || []).slice(0, MISS_KEEP)
    };
  }
  // A report that came from somewhere else (the server, or a code pasted by hand) is not
  // trusted: this keeps only what has the right shape and belongs to this course, or gives null.
  function readReport(x) {
    if (!x || typeof x !== "object" || x.v !== 1 || x.course !== C.id) return null;
    var n = topics().length, days = {}, hist = {}, miss = [], k;
    function num(v) { return typeof v === "number" && isFinite(v) && v >= 0 ? Math.floor(v) : 0; }
    function isDay(key) { return /^\d{1,6}$/.test(key); }
    if (typeof x.topics !== "string" || x.topics.length !== n || /[^nslp]/.test(x.topics)) return null;
    if (x.days && typeof x.days === "object") for (k in x.days) if (isDay(k)) days[k] = num(x.days[k]);
    if (x.hist && typeof x.hist === "object") for (k in x.hist) {
      if (isDay(k) && Array.isArray(x.hist[k])) hist[k] = [0, 1, 2, 3, 4, 5, 6, 7].map(function (i) { return num(x.hist[k][i]); });
    }
    (Array.isArray(x.miss) ? x.miss : []).slice(0, MISS_KEEP).forEach(function (m) {
      if (!Array.isArray(m) || typeof m[0] !== "string" || m[0].length > 200) return;
      var g = null, sel = typeof m[1] === "number" ? Math.floor(m[1]) : -1;
      try { g = getQ(m[0]); } catch (e) { g = null; }
      if (!g || !g.q || !(sel >= DONT_KNOW && sel < g.q.opts.length)) return;
      miss.push([m[0], sel, num(m[2])]);
    });
    var p = Array.isArray(x.place) ? x.place : [0];
    return {
      v: 1, course: C.id, at: num(x.at), xp: num(x.xp), topics: x.topics, sets: num(x.sets),
      place: p[0] === 1 ? [1, num(p[1]), Math.min(n, num(p[2]))] : p[0] === 2 ? [2, typeof p[1] === "number" && p[1] >= 0 ? Math.floor(p[1]) : -1] : [0],
      days: days, hist: hist, miss: miss
    };
  }

  MA.engine = {
    NEED: NEED, REVIEW_GOAL: REVIEW_GOAL, QUIZ_EVERY: QUIZ_EVERY, QUIZ_SECONDS: QUIZ_SECONDS, INTERVALS: INTERVALS,
    MAX_LESSONS: MAX_LESSONS, topics: topics, ancestors: ancestors, descendants: descendants,
    def: def, fresh: fresh, valid: valid, upgrade: upgrade, today: today,
    PLACE_NEED: PLACE_NEED, sets: sets, setDef: setDef, setMissing: setMissing, setState: setState, setQuestions: setQuestions, finishSet: finishSet,
    placementOpen: placementOpen, placementStart: placementStart, placementNext: placementNext, placementChance: placementChance, placementMark: placementMark,
    placementLeft: placementLeft, placementQuestion: placementQuestion, placementAnswer: placementAnswer, finishPlacement: finishPlacement,
    PLACE_XP: PLACE_XP, DONT_KNOW: DONT_KNOW, setKnown: setKnown, report: report, readReport: readReport,
    STUDY_SECONDS: STUDY_SECONDS, timerState: timerState, timerLeft: timerLeft, timerSettle: timerSettle, timerPress: timerPress, timerReset: timerReset,
    learned: learned, learnedCount: learnedCount, isDue: isDue, interval: interval, lessonState: lessonState,
    isRemedial: isRemedial, quizDue: quizDue, xpOn: xpOn, discount: discount, GOAL: GOAL, streak: streak,
    getQ: getQ, mark: mark, lessonQuestions: lessonQuestions, reviewQuestions: reviewQuestions, quizQuestions: quizQuestions,
    tasks: tasks, offer: offer, isNew: isNew, nextDay: nextDay,
    passStep: passStep, finishLesson: finishLesson, failStep: failStep, finishReview: finishReview, finishQuiz: finishQuiz
  };
})(typeof MA !== "undefined" ? MA : global.MA);
