/* The screens. All the rules live in engine.js; this file only shows the state and passes
   the student's actions to the engine. */
(function () {
  "use strict";

  var E = MA.engine, M = MA.course;
  // the texts of the page: the language table, with any text the course says in its own words
  var U = (function () {
    var out = {}, k;
    for (k in MA.lang.ui) out[k] = MA.lang.ui[k];
    for (k in M.words || {}) out[k] = M.words[k];
    return out;
  })();
  var TOPICS = E.topics();   // the topics that have a lesson
  var SHOW_TASKS = 6;        // tasks listed at one time
  var LETTERS = ["A", "B", "C", "D", "E"];
  var KEY = M.storeKey;     // where the browser keeps the progress
  // a page built with several courses (build-many.js) says which they are and which one this
  // visit runs; each course keeps its own progress and its own log on the server
  var SHELF = MA.shelf && MA.shelf.list && MA.shelf.list.length > 1 ? MA.shelf : null;
  var REPORTS = (SHELF && SHELF.reports) || "reports";
  var IC_GO = '<svg class="ic" viewBox="0 0 16 16" aria-hidden="true"><path d="M6 3l5 5-5 5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>';

  var S;                    // the student's state (saved)
  var picked = null;        // topic selected on the map
  var shownTasks = [];      // the list on screen, for the click handler
  var ticker = null;

  function $(id) { return document.getElementById(id); }
  function day() { return E.today(S); }
  function T(id) { return S.topics[id]; }
  function D(id) { return E.def(id); }
  function when(d) { return U.when(d - day()); }
  function dec(x) { return String(x).replace(".", MA.lang.number.decimal); }
  function list(items) { return items.map(function (x) { return "<li>" + x + "</li>"; }).join(""); }
  function names(ids) { return ids.map(function (id) { return D(id).short; }).join(", "); }
  // topics named from inside a unit: with their number when they are in it, with the unit when not
  function numbered(ids, unit) {
    return ids.map(function (id) {
      var d = D(id);
      return d.unit === unit ? d.n + " " + d.short : U.inUnit(d.short, M.unit(d.unit).n);
    }).join(", ");
  }
  function unitTopics(u) { return TOPICS.filter(function (t) { return t.unit === u.id; }); }
  function unitName(id) { return M.unit(D(id).unit).title; }

  // ---------- Saving ----------
  // The browser copy is written on every change. sync.js keeps the server copy, so progress
  // follows the student from one device to another.
  var lastSaved = "", link = null;
  var store = {
    getItem: function (k) { try { return localStorage.getItem(k); } catch (e) { return null; } },
    setItem: function (k, v) { try { localStorage.setItem(k, v); } catch (e) { /* the page still works without it */ } }
  };
  // can this browser keep anything between visits?
  var storeOk = (function () {
    try {
      localStorage.setItem(KEY + "-t", "1");
      var ok = localStorage.getItem(KEY + "-t") === "1";
      localStorage.removeItem(KEY + "-t");
      return ok;
    } catch (e) { return false; }
  })();
  // true when nothing is keeping the progress: no browser storage and no server record
  var noSave = false;
  function checkSave() {
    var v = !storeOk && (!link || link.status() === "local");
    if (v === noSave) return;
    noSave = v;
    if (S.view !== "task") render(false);
  }
  function body() { return JSON.stringify(S, function (k, v) { return k === "rev" || k === "at" ? undefined : v; }); }
  function persist() {
    var b = body();
    if (b === lastSaved) return;
    lastSaved = b;
    S.rev = (S.rev || 0) + 1; S.at = Date.now();
    store.setItem(KEY, JSON.stringify(S));
    if (link) link.changed();
    queueLog();
  }
  function load() {
    try { var x = JSON.parse(store.getItem(KEY)); return E.valid(x) ? E.upgrade(x) : null; } catch (e) { return null; }
  }
  // another device moved on: show its state here
  function adopt(state) {
    S = E.upgrade(state); picked = null;
    lastSaved = body();
    store.setItem(KEY, JSON.stringify(S));
    render(false);
  }
  function connect() {
    var c = window.claude;
    if (!c || !c.use) { checkSave(); return; }
    Promise.all([c.use("db"), c.use("user")]).then(function (r) {
      var db = r[0], user = r[1];
      if (!db || !user) return null;
      return user.id().then(function (id) {
        if (id) link.connect(db.collection("data/users/" + id).doc(M.saveId));
        return user.isOwner().then(function (own) {
          if (own) { owner = true; loadStudents = function () { return readStudents(db, user, id); }; loadStudents(); }
          else if (id) startLog(db.doc(REPORTS + "/" + id));
        });
      });
    }).catch(function () { /* no server record: the browser copy is used */ }).then(checkSave);
  }

  // ---------- The log on the server ----------
  // A student's page writes what the log shows (E.report) to `reports/<their id>` (in a page of
  // several courses, each course after the first has its own `reports-<course id>`), where only
  // they and the person who shared the course can read it. That person's page reads them all.
  // A page that may not write there (a visitor with a link, the offline file) keeps the log to
  // itself; the student can still send it as a code, from the log tab.
  var logOut = { ref: null, last: null, busy: false, timer: null };
  var owner = false;        // this viewer shared the course
  var sending = false;      // this student's log reaches the person who shared the course
  var others = [];          // for the owner: { id, name, rep }, one per student
  var loadStudents = null, studentsAt = 0;
  function logBody(state) { var r = E.report(state || S); r.at = 0; return JSON.stringify(r); }
  function startLog(ref) {
    ref.get().then(function (snap) {
      var d = snap && snap.exists ? snap.data() : null;
      // nothing is written for a student who has not done anything yet
      logOut.last = d && typeof d.rep === "string" ? d.rep : logBody(E.fresh());
      if (d) sending = true;
      logOut.ref = ref;
      sendLog();
    }).catch(function () { /* no log on the server on this visit */ });
  }
  function sendLog() {
    if (!logOut.ref || logOut.busy) return;
    var b = logBody();
    if (b === logOut.last) return;
    logOut.busy = true;
    logOut.ref.set({ v: 1, at: S.at || Date.now(), rep: b }).then(function () {
      logOut.busy = false; logOut.last = b;
      if (!sending) { sending = true; if (S.view === "log") render(false); }
      if (logBody() !== b) queueLog();
    }, function () {
      // this viewer may not write here: no more tries on this visit
      logOut.busy = false; logOut.ref = null;
    });
  }
  function queueLog() {
    if (!logOut.ref) return;
    if (logOut.timer) clearTimeout(logOut.timer);
    logOut.timer = setTimeout(function () { logOut.timer = null; sendLog(); }, 4000);
  }
  function flushLog() { if (logOut.ref && logOut.timer) { clearTimeout(logOut.timer); logOut.timer = null; sendLog(); } }
  function readStudents(db, user, me) {
    studentsAt = Date.now();
    return db.collection(REPORTS).get().then(function (snap) {
      var list = [];
      snap.docs.forEach(function (doc) {
        var x = doc.data() || {}, r = null;
        if (doc.id === me || !/^[A-Za-z0-9_.~:@+-]+$/.test(doc.id)) return;
        try { r = E.readReport(JSON.parse(x.rep)); } catch (e) { r = null; }
        if (!r) return;
        r.at = typeof x.at === "number" && isFinite(x.at) ? x.at : 0;
        list.push({ id: doc.id, name: "", rep: r });
      });
      list.sort(function (a, b) { return a.id < b.id ? -1 : a.id > b.id ? 1 : 0; });
      var names = list.length ? user.profiles(list.slice(0, 64).map(function (o) { return o.id; })) : Promise.resolve({});
      return names.then(function (ps) {
        list.forEach(function (o) { o.name = (ps && ps[o.id] && ps[o.id].name) || ""; });
      }, function () { /* no names: the students are numbered */ }).then(function () {
        others = list;
        if (S.view === "log") render(false);
      });
    }).catch(function () { /* the list stays as it was */ });
  }

  // ---------- Shared pieces ----------
  function exampleBlock(kp) {
    return (kp.item || "") +
      '<section class="work" aria-label="' + U.worked + '"><p class="eyebrow">' + (kp.item ? U.solution : U.worked) + "</p>" + kp.work + "</section>";
  }
  function qbar(label, source, right) {
    return '<div class="qbar"><span class="qlabel">' + label + "</span>" +
      (source ? '<span class="qsrc">' + source + "</span>" : "") +
      '<span class="qrule"></span>' + (right || "") + "</div>";
  }
  function dots(n, of, text) {
    var d = "";
    for (var i = 0; i < of; i++) d += '<span class="dot' + (i < n ? " on" : "") + '"></span>';
    return '<span class="streak"><span class="sr">' + U.nOf(n, of) + ". </span>" + d + "<span>" + text + "</span></span>";
  }
  function options(q, sel, locked) {
    var h = '<fieldset class="opts" id="opts"' + (locked ? " disabled" : "") + '><legend class="sr">' + U.options + "</legend>";
    for (var i = 0; i < q.opts.length; i++) {
      var cls = "", tag = "";
      if (locked) {
        if (i === q.ans) { cls = " is-right"; tag = MA.IC_OK + U.correctTag; }
        else if (i === sel) { cls = " is-wrong"; tag = MA.IC_NO + U.yourAnswer; }
      }
      h += '<label class="opt' + cls + '" for="opt-' + i + '">' +
        '<input type="radio" name="opt" id="opt-' + i + '" value="' + i + '"' + (!locked && sel === i ? " checked" : "") + ">" +
        '<span class="bub" aria-hidden="true">' + LETTERS[i] + "</span>" +
        '<span class="txt"><span class="sr">' + LETTERS[i] + ") </span>" + q.opts[i] + "</span>" +
        (tag ? '<span class="tag">' + tag + "</span>" : "") + "</label>";
    }
    return h + "</fieldset>";
  }
  function solution(q) {
    return '<section class="work" aria-label="' + U.solution + '"><p class="eyebrow">' + U.solution + "</p>" + MA.calc(q.sol) +
      '<p class="answer">' + q.end + " " + U.optionLetter(LETTERS[q.ans]) + "</p>" + MA.aside(U.commonMistake, q.trap) + "</section>";
  }
  function verdict(ok, text) {
    return '<div class="verdict ' + (ok ? "good" : "bad") + '"><span class="vb">' + (ok ? MA.IC_OK : MA.IC_NO) + "</span>" +
      '<div><p class="vt" id="top" tabindex="-1">' + (ok ? U.right : U.wrong) + '</p><p class="vs">' + text + "</p></div></div>";
  }
  function btn(act, label, quiet, disabled) {
    return '<div class="actions"><button class="btn' + (quiet ? " quiet" : "") + '" id="go" data-act="' + act + '"' + (disabled ? " disabled" : "") + ">" + label + "</button></div>";
  }

  // ---------- Home ----------
  function taskCard(k, i) {
    var kind, title, why = [];
    if (k.type === "lesson") {
      kind = k.started ? U.lessonGoing : U.lesson;
      title = D(k.id).title;
      why.push(U.lessonWhy(unitName(k.id), k.xp));
    } else if (k.type === "review") {
      kind = U.review;
      title = D(k.id).title;
      if (k.remedial) why.push(U.reviewRemedial);
      else why.push(k.late > 0 ? U.reviewLate(k.late) : U.reviewToday);
    } else if (k.type === "placement") {
      // for a new student the test is the one task on the list (E.offer)
      kind = k.first ? U.placementFirstKind : U.placementKind;
      title = k.first ? U.placementFirstTitle : U.placementTitle;
      why.push(k.first ? U.placementFirstWhy : U.placementWhy);
    } else if (k.type === "set") {
      kind = U.mixed;
      title = setTitle(k.id);
      why.push(U.mixedWhy(E.setDef(k.id).take, k.tries));
    } else {
      kind = U.quiz;
      title = U.quizTitle;
      why.push(U.quizWhy);
    }
    if (k.covers.length) why.push(U.alsoReviews(names(k.covers)));
    return '<li><button class="task' + (i === 0 ? " first" : "") + '" data-act="open" data-i="' + i + '">' +
      '<span class="tk"><span class="kind">' + kind + (i === 0 && k.type !== "placement" ? " · " + U.recommended : "") + '</span><span class="tt">' + title + '</span><span class="why">' + why.join(". ") + ".</span></span>" +
      (k.type === "placement" ? "" : '<span class="xp">' + k.xp + " XP</span>") + '<span class="go">' + IC_GO + "</span></button></li>";
  }
  function taskLabel(t) {
    if (t.type === "quiz") return U.quiz;
    if (t.type === "placement") return U.placement;
    if (t.type === "set") return U.mixed;
    return (t.type === "lesson" ? U.lesson : U.review) + " · " + D(t.id).short;
  }
  function vTasks() {
    var d = day(), h = "";
    if (S.task) {
      shownTasks = [];
      return '<ul class="tasks"><li><button class="task first" id="go" data-act="resume"><span class="tk"><span class="kind">' + U.goingOn + '</span><span class="tt">' +
        (S.task.type === "quiz" ? U.quiz : S.task.type === "placement" ? U.placementTest : S.task.type === "set" ? U.mixed + " · " + setTitle(S.task.id) : D(S.task.id).title) + '</span><span class="why">' + (timedRunning() ? U.clockRunning : U.resumeHere) +
        '</span></span><span class="go">' + IC_GO + "</span></button></li></ul>";
    }
    var all = E.offer(S, d);
    // a long list is cut, keeping the placement test in sight
    shownTasks = all.slice(0, SHOW_TASKS);
    var pl = all.filter(function (k) { return k.type === "placement"; })[0];
    if (pl && shownTasks.indexOf(pl) < 0) shownTasks.push(pl);
    if (shownTasks.length) {
      shownTasks.forEach(function (k, i) { h += taskCard(k, i); });
      var more = all.length - shownTasks.length;
      return '<ul class="tasks">' + h + "</ul>" +
        (more > 0 ? '<p class="muted small">' + U.moreTasks(more) + "</p>" : "");
    }
    var n = E.nextDay(S, d);
    return '<p class="empty">' + (E.learnedCount(S) === TOPICS.length ? U.allLearned + " " : "") +
      U.nothingToday + (n != null ? " " + U.nextTask(when(n)) : "") + "</p>";
  }
  function nodeState(t, d) {
    var st = E.lessonState(S, t, d), X = T(t.id);
    if (st === "learned") return E.isDue(S, t.id, d) ? { cls: "due", label: U.reviewDueToday } : { cls: "learned", label: MA.IC_OK + (X.due == null ? U.learned : U.reviewWhen(when(X.due))) };
    if (st === "available") return { cls: "available", label: X.kp > 0 ? U.lessonGoing : U.lessonOpen };
    if (st === "waiting") return { cls: "waiting", label: U.lessonLater };
    return { cls: "locked", label: U.locked };
  }
  function vMap(mod) {
    var d = day(), h = '<div class="map"><svg class="edges" aria-hidden="true"></svg>';
    TOPICS.forEach(function (t) {
      if (t.module !== mod.id) return;
      var st = nodeState(t, d);
      h += '<button class="tnode st-' + st.cls + '" data-node="' + t.id + '" aria-pressed="' + (picked === t.id) + '" style="grid-row:' + t.pos[0] + ";grid-column:" + t.pos[1] + '">' +
        '<span class="nt">' + t.n + " " + t.short + '</span><span class="ns">' + st.label + "</span></button>";
    });
    return h + "</div>";
  }
  // one block per module of the unit: its name, how much of it is learned, and its own map
  function vModules(u) {
    var h = "";
    M.modules.forEach(function (mod) {
      if (mod.unit !== u.id) return;
      var ts = TOPICS.filter(function (t) { return t.module === mod.id; });
      if (!ts.length) return;
      var n = ts.filter(function (t) { return E.learned(S, t.id); }).length;
      h += '<section class="mod"><div class="mod-h"><h3><span class="mod-n">' + U.moduleN(mod.n) + "</span> " + mod.title + '</h3><span class="mod-c">' + U.nOf(n, ts.length) + "</span></div>" +
        vMap(mod) + setLine(mod.id) + (picked && D(picked).module === mod.id ? vInfo() : "") + "</section>";
    });
    return h + setLine("u-" + u.id);
  }
  // the name a mixed set is shown under: its module, or its unit
  function setTitle(id) {
    var d = E.setDef(id);
    return d.module ? M.module(d.module).title : U.unitNamed(M.unit(d.unit).title);
  }
  function setLocked(d) {
    var miss = E.setMissing(S, d), own = miss.filter(function (x) { return d.module ? D(x).module === d.module : D(x).unit === d.unit; });
    if (!d.module && !own.length) return miss.length ? U.missing(numbered(miss, d.unit)) : U.setAfterModuleSets;
    if (!d.module) return U.setWhenUnit;
    return own.length || !miss.length ? U.setWhenModule : U.missing(numbered(miss, d.unit));
  }
  // one line under a module's map (or under all of them, for the unit): where its mixed set stands
  function setLine(id) {
    var d = E.setDef(id);
    if (!d || !MA.sets[d.id]) return "";
    var st = E.setState(S, d, day()), X = S.sets[id];
    var txt = st === "done" ? MA.IC_OK + U.setDone(X.best, d.take) :
      st === "known" ? U.setKnown :
      st === "available" ? U.setOpen :
      st === "waiting" ? U.setBack(when(X.blocked)) :
      setLocked(d);
    return '<p class="setline st-' + st + '"><span class="sl-k">' + (d.module ? U.mixed : U.mixedOfUnit) + '</span><span class="sl-s">' + txt + "</span></p>";
  }
  function modTitle(t) { return M.module(t.module).title; }
  function vInfo() {
    var t = D(picked), X = T(picked), d = day(), st = E.lessonState(S, t, d), rows = "";
    var sit = st === "learned" ? U.learned : st === "available" ? U.ready :
      st === "waiting" ? U.lessonStopped : U.lockedMissing(numbered(t.prereqs.filter(function (p) { return !E.learned(S, p); }), t.unit));
    rows += "<dt>" + U.status + "</dt><dd>" + sit + "</dd>";
    if (st === "learned") rows += "<dt>" + U.nextReview + "</dt><dd>" + (X.due == null ? U.noReviewPlaced : U.reviewLevel(when(X.due), dec(X.stage))) + "</dd>";
    rows += "<dt>" + U.needs + "</dt><dd>" + (t.prereqs.length ? numbered(t.prereqs, t.unit) : U.needsNothing) + "</dd>";
    var enc = Object.keys(t.encompasses);
    if (enc.length) rows += "<dt>" + U.alsoExercises + "</dt><dd>" + enc.map(function (a) { return U.shareOfReview(numbered([a], t.unit), dec(t.encompasses[a])); }).join(", ") + "</dd>";
    rows += "<dt>" + U.lessonParts + "</dt><dd>" + MA.lessons[t.id].kps.map(function (k, i) { return (i + 1) + ". " + k.title; }).join(" · ") + "</dd>";
    return '<div class="info" id="info"><h4>' + t.n + " " + t.title + "</h4><dl>" + rows + "</dl></div>";
  }
  function meter(n, tot, label) {
    return '<div class="meter" role="img" aria-label="' + U.nOf(n, tot) + " " + label + '"><span style="width:' + (tot ? Math.round(100 * n / tot) : 0) + '%"></span></div>';
  }
  // the units of the course, each with how much of it is learned
  function vUnits() {
    var h = "", d = day();
    M.units.forEach(function (u) {
      var ts = unitTopics(u);
      if (!ts.length) return;
      var n = ts.filter(function (t) { return E.learned(S, t.id); }).length;
      var due = ts.filter(function (t) { return E.isDue(S, t.id, d); }).length;
      h += '<li><button class="unit" data-act="unit" data-unit="' + u.id + '">' +
        '<span class="un">' + u.n + '</span><span class="uk"><span class="ut">' + u.title + '</span><span class="ua">' + u.about + "</span>" +
        '<span class="uc">' + U.nOfTopics(n, ts.length) + (due ? " · " + U.reviewsToday(due) : "") + "</span>" + meter(n, ts.length, U.topicsLearned) + "</span>" +
        '<span class="go">' + IC_GO + "</span></button></li>";
    });
    return '<ul class="units">' + h + "</ul>";
  }
  // ---------- The study streak ----------
  // Days in a row with at least E.GOAL points, and a calendar of the past weeks as on a GitHub
  // profile: a square a day, a column a week from Sunday to Saturday, darker for more points.
  var MONTHS = MA.lang.monthsShort || MA.lang.months.map(function (m) { return m.slice(0, 3); });
  var WEEKDAYS = MA.lang.weekdaysShort || MA.lang.weekdays.map(function (w) { return w.slice(0, 3); });
  var TIERS = [0, 1, E.GOAL, 40, 60];   // the fewest points of each shade
  var CAL_LEFT = 30, CAL_TOP = 18;      // room for the names of the days and of the months
  var CAL_EDGE = 3;                     // room past the last squares for the ring around today
  var CAL_HINT = U.calHint(E.GOAL);
  // a day number as a date: day 0 is 1 January 1970
  function dateOf(d) { var x = new Date(d * 864e5); return { y: x.getUTCFullYear(), m: x.getUTCMonth(), d: x.getUTCDate(), wd: x.getUTCDay() }; }
  function tier(xp) { for (var i = TIERS.length - 1; i > 0; i--) if (xp >= TIERS[i]) return i; return 0; }
  function days(n) { return U.days(n); }
  function dayText(d) {
    var x = dateOf(d), t = day();
    return U.dayText(d === t ? 0 : d === t - 1 ? 1 : 2, x, x.y !== dateOf(t).y ? x.y : null, E.xpOn(S, d), E.GOAL);
  }
  function vStreak() {
    var st = E.streak(S, day()), left = E.GOAL - st.today;
    var line = st.kept ? U.goalMet(st.today) : U.goalToday(st.today, E.GOAL, left, st.now);
    var legend = TIERS.map(function (lo, i) {
      var hi = TIERS[i + 1], txt = i === 0 ? "0 XP" : hi ? U.xpRange(lo, hi - 1) : U.xpOrMore(lo);
      return '<li><i class="lg-c' + i + '"></i>' + txt + "</li>";
    }).join("");
    return '<section class="stack" aria-labelledby="h-streak"><h2 id="h-streak">' + U.streakTitle + "</h2>" +
      (st.best ? '<p class="stats"><span>' + U.streakNow(days(st.now)) + "</span><span>" + U.streakBest(days(st.best)) + "</span></p>" : "") +
      "<p>" + line + "</p>" + meter(Math.min(st.today, E.GOAL), E.GOAL, U.goalMeter) +
      '<div class="cal" id="cal"></div><ul class="legend">' + legend + "</ul>" +
      '<p class="muted small" id="cal-day" aria-live="polite">' + CAL_HINT + "</p></section>";
  }
  function calSvg(weeks, cell, gap) {
    var t = day(), p = cell + gap, first = t - dateOf(t).wd - (weeks - 1) * 7;   // the Sunday of the first column
    var w = CAL_LEFT + weeks * p - gap + CAL_EDGE, h = CAL_TOP + 7 * p - gap + CAL_EDGE, cells = "", now = "", met = 0, c, r;
    // a month is named over the first column that starts in it, unless the next name is too close
    var marks = [];
    for (c = 0; c < weeks; c++) {
      var m = dateOf(first + c * 7).m;
      if (c === 0 || m !== dateOf(first + (c - 1) * 7).m) marks.push({ c: c, m: m });
    }
    var text = marks.filter(function (k, i) { return !marks[i + 1] || marks[i + 1].c - k.c >= 3; }).map(function (k) {
      return '<text x="' + (CAL_LEFT + k.c * p) + '" y="12">' + MONTHS[k.m] + "</text>";
    }).join("");
    [1, 3, 5].forEach(function (r) {
      text += '<text x="0" y="' + (CAL_TOP + r * p + cell / 2) + '" dy=".35em">' + WEEKDAYS[r] + "</text>";
    });
    for (c = 0; c < weeks; c++) for (r = 0; r < 7; r++) {
      var d = first + c * 7 + r;
      if (d > t) break;
      var xp = E.xpOn(S, d), x = CAL_LEFT + c * p, y = CAL_TOP + r * p;
      if (xp >= E.GOAL) met += 1;
      cells += '<rect class="c' + tier(xp) + '" x="' + x + '" y="' + y + '" width="' + cell + '" height="' + cell + '" rx="2" data-day="' + d + '"/>';
      if (d === t) now = '<rect class="now" x="' + (x - 1.5) + '" y="' + (y - 1.5) + '" width="' + (cell + 3) + '" height="' + (cell + 3) + '" rx="3"/>';
    }
    var label = U.calLabel(weeks, met, E.GOAL);
    return '<svg viewBox="0 0 ' + w + " " + h + '" width="' + w + '" height="' + h + '" role="img" aria-label="' + label + '">' + text + cells + now + "</svg>";
  }
  // as many weeks as fit the width, with bigger squares on a phone
  function fitCal() {
    var box = $("cal");
    if (!box) return;
    var wide = box.clientWidth || 320, cell = wide < 480 ? 12 : 10, gap = 3;
    var weeks = Math.max(8, Math.min(53, Math.floor((wide - CAL_LEFT - CAL_EDGE + gap) / (cell + gap)))), fit = weeks + "/" + cell;
    if (box.firstChild && box.getAttribute("data-fit") === fit) return;
    box.setAttribute("data-fit", fit);
    box.innerHTML = calSvg(weeks, cell, gap);
  }
  // touching a day (or pointing at it) says how many points it had
  function showDay(el, pick) {
    var cap = $("cal-day");
    if (pick) {
      var was = document.querySelector(".cal .sel");
      if (was) was.classList.remove("sel");
      el.classList.add("sel");
    }
    if (cap) cap.textContent = dayText(+el.getAttribute("data-day"));
  }
  // the first tab: the study streak and the tasks for today
  // in a page of several courses: the one being studied, and the way to change it
  function shelf() {
    if (!SHELF || !SHELF.canChoose) return "";
    return '<p class="shelf"><label for="shelf">' + U.course + '</label><select id="shelf">' + SHELF.list.map(function (c) {
      return '<option value="' + c.id + '"' + (c.id === M.id ? " selected" : "") + ">" + c.title + "</option>";
    }).join("") + "</select></p>";
  }
  function vHome() {
    var n = E.learnedCount(S), tot = TOPICS.length;
    return '<div class="stack">' + shelf() + (M.eyebrow ? '<p class="eyebrow">' + M.eyebrow + "</p>" : "") + '<h1 id="top" tabindex="-1">' + M.title + "</h1>" +
      '<p class="stats"><span>' + U.statLearned(n, tot) + "</span><span>" + U.statXp(S.xp) + "</span></p>" +
      meter(n, tot, U.topicsLearned) +
      (noSave ? '<p class="nosave">' + U.noSave + "</p>" : "") + "</div>" +
      vStreak() +
      '<section class="stack"><h2>' + U.yourTasks + "</h2>" + vTasks() + "</section>";
  }
  // the second tab: the units, each opening the maps of its modules
  function vUnitsTab() {
    return '<div class="stack"><p class="eyebrow">' + M.title + '</p><h1 id="top" tabindex="-1">' + U.unitsTitle + "</h1>" +
      '<p class="muted small">' + U.unitsHint + "</p></div>" + vUnits();
  }
  // one unit: its modules, each with its map
  function vUnit() {
    var u = M.unit(S.unit), ts = unitTopics(u), n = ts.filter(function (t) { return E.learned(S, t.id); }).length;
    return '<div class="stack"><p class="eyebrow">' + M.title + " · " + U.unitN(u.n) + '</p><h1 id="top" tabindex="-1">' + u.title + "</h1>" +
      "<p>" + u.about + "</p>" +
      '<p class="stats"><span>' + U.statLearned(n, ts.length) + "</span></p>" + meter(n, ts.length, U.topicsLearned) + "</div>" +
      '<section class="stack"><h2>' + U.unitMap + "</h2>" +
      '<p class="muted small">' + U.unitMapHint + "</p>" +
      vModules(u) +
      '<ul class="legend"><li><i class="lg-learned"></i>' + U.learned + '</li><li><i class="lg-due"></i>' + U.reviewDueToday + '</li><li><i class="lg-available"></i>' + U.available + "</li></ul></section>" +
      '<div class="actions"><button class="btn quiet" id="go" data-act="tab" data-tab="units">' + U.backToUnits + "</button></div>";
  }

  // ---------- The course graph ----------
  // The third tab: every topic of the course in one drawing, with no units or modules, like the
  // knowledge graph Math Academy shows on its pages. A dot per topic, coloured by where the
  // student stands, and a line from each topic to the topics that need it. The drawing is made
  // again in screen pixels at each zoom step, so the dots and the names keep their size; the box
  // scrolls when the drawing is bigger than it.
  var G_ROOM = 12;                // topics at most on one layer of the drawing
  var G_STEPS = [52, 116, 164];   // pixels between two topics side by side, at the closer zoom steps
  var G_NAMES = 100;              // from this spacing on, every dot has its name under it
  var G_WIDE = 1152;              // the box may be wider than the column of text, up to this
  var IC_PLUS = '<svg class="ic" viewBox="0 0 16 16" aria-hidden="true"><path d="M8 3v10M3 8h10" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>';
  var IC_MINUS = '<svg class="ic" viewBox="0 0 16 16" aria-hidden="true"><path d="M3 8h10" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>';
  var GRAPH = null;   // the layout, made once
  var gZoom = 0;      // 0 shows the whole graph in the width of the box
  var gView = null;   // the sizes of the drawing on screen
  var gHover = null;  // the topic under the pointer
  function graphLayout() { return GRAPH || (GRAPH = MA.layoutGraph(TOPICS, G_ROOM)); }
  function f1(v) { return v.toFixed(1); }
  // In the graph a topic is learned, being learned (its lesson was started and is not finished,
  // whether it can go on today or comes back later), available, or still locked.
  function gState(t, d) {
    var st = E.lessonState(S, t, d), X = T(t.id), k, started = X.kp > 0;
    for (k in X.fails || {}) started = true;
    if (st === "learned") return { cls: "learned", text: U.learned };
    if (started && st !== "locked") return { cls: "learning", text: U.learning };
    if (st === "available") return { cls: "available", text: U.available };
    return { cls: "locked", text: U.stillLocked };
  }
  function vGraph() {
    var d = day(), n = E.learnedCount(S), open = 0, going = 0;
    TOPICS.forEach(function (t) { var c = gState(t, d).cls; if (c === "available") open++; else if (c === "learning") going++; });
    return '<div class="stack"><p class="eyebrow">' + M.title + '</p><h1 id="top" tabindex="-1">' + U.graphTitle + "</h1>" +
      '<p class="stats"><span>' + U.graphLearned(n, TOPICS.length) + "</span><span>" + U.graphLearning(going) + "</span><span>" + U.graphOpen(open) + "</span></p></div>" +
      '<section class="stack" aria-label="' + U.graphTitle + '"><div class="gtools">' +
      '<div class="gzoom" role="group" aria-label="' + U.zoom + '"><button class="gbtn" data-gzoom="-1" aria-label="' + U.zoomOut + '">' + IC_MINUS + "</button>" +
      '<button class="gbtn" data-gzoom="1" aria-label="' + U.zoomIn + '">' + IC_PLUS + '</button><button class="gbtn" data-gzoom="0">' + U.seeAll + "</button></div>" +
      '<ul class="legend"><li><i class="lg-dot st-available"></i>' + U.available + '</li><li><i class="lg-dot st-learning"></i>' + U.learning + '</li><li><i class="lg-dot st-learned"></i>' + U.learned + "</li></ul></div>" +
      '<div class="gbox" id="gbox"><div class="gcanvas" id="gcanvas"></div></div>' +
      '<p class="muted small">' + U.graphHint + "</p>" +
      '<div id="ginfo">' + (picked ? vInfo() : "") + "</div></section>";
  }
  // on a wide screen the box takes more than the column of text, centred under it
  function sizeGraphBox(box) {
    var col = box.parentNode.clientWidth, side = parseFloat(getComputedStyle($("app")).paddingLeft) || 16;
    var w = Math.max(col, Math.min(G_WIDE, document.body.clientWidth - 2 * side));
    box.style.width = w + "px";
    box.style.marginLeft = (col - w) / 2 + "px";
  }
  function gGeometry(box) {
    var G = graphLayout(), inner = box.clientWidth, fit = (inner - 32) / G.width;
    var steps = [fit].concat(G_STEPS.filter(function (s) { return s > fit * 1.25; }));
    gZoom = Math.max(0, Math.min(steps.length - 1, gZoom));
    var sx = steps[gZoom], names = sx >= G_NAMES, nameW = names ? Math.min(sx * 0.9 - 6, 150) : 0;   // two topics may be 0.9 apart
    var padX = names ? nameW / 2 + 6 : 16;   // room for half a button past the outer dots
    if (gZoom === 0) sx = (inner - 2 * padX) / G.width;
    var dot = names ? 16 : Math.round(Math.max(10, Math.min(16, sx * 0.55)));
    var padTop = 14, padBottom = names ? 66 : 14;
    var room = Math.max(300, Math.round(window.innerHeight * 0.7)) - padTop - padBottom;
    var sy = names ? (sx >= 150 ? 124 : 116) : gZoom === 0 ? Math.max(34, Math.min(60, room / (G.depth - 1))) : Math.max(44, Math.min(72, sx * 1.2));
    // layer 0, the topics that need nothing, is drawn at the bottom, and the course goes up from it
    function y(l) { return padTop + (G.depth - 1 - l) * sy; }
    return { G: G, steps: steps.length, sx: sx, sy: sy, names: names, nameW: nameW, dot: dot, padX: padX, padTop: padTop, y: y,
      w: Math.ceil(2 * padX + G.width * sx), h: Math.ceil(padTop + (G.depth - 1) * sy + padBottom) };
  }
  // the point of the graph at the middle of the box, in layout units
  function gCenter() {
    var box = $("gbox"), g = gView;
    if (!box || !g) return null;
    return { x: (box.scrollLeft + box.clientWidth / 2 - g.padX) / g.sx, y: g.G.depth - 1 - (box.scrollTop + box.clientHeight / 2 - g.padTop) / g.sy };
  }
  function drawGraph(center, force) {
    var box = $("gbox"), cv = $("gcanvas");
    if (!box || !cv) { gView = null; return; }
    sizeGraphBox(box);
    var g = gGeometry(box), key = box.clientWidth + "/" + gZoom;
    if (!force && cv.getAttribute("data-fit") === key) return;
    cv.setAttribute("data-fit", key);
    var d = day(), G = g.G, h = "";
    function X(x) { return g.padX + x * g.sx; }
    var Y = g.y;
    TOPICS.forEach(function (t) {
      var n = G.nodes[t.id], st = gState(t, d), bw = g.names ? g.nameW : Math.max(g.dot + 4, Math.min(g.sx * 0.9, 30));
      h += '<button class="gn st-' + st.cls + '" data-gnode="' + t.id + '" aria-pressed="false" aria-label="' + t.short + ": " + st.text + '" style="left:' +
        f1(X(n.x) - bw / 2) + "px;top:" + f1(Y(n.layer) - g.dot / 2 - 4) + "px;width:" + f1(bw) + 'px"><i class="gd"></i>' +
        (g.names ? '<span class="gl">' + t.short + "</span>" : "") + "</button>";
    });
    cv.style.width = g.w + "px";
    cv.style.height = g.h + "px";
    cv.style.setProperty("--dot", g.dot + "px");
    cv.innerHTML = MA.fmt('<svg class="ge" aria-hidden="true" width="' + g.w + '" height="' + g.h + '"></svg>' + h + '<div class="gtip" id="gtip" hidden></div>');
    // a line leaves from the top of the dot of a topic and goes up to the topic that needs it,
    // where it arrives under the name, or under the dot
    var below = {};
    TOPICS.forEach(function (t) {
      var b = cv.querySelector('[data-gnode="' + t.id + '"]');
      below[t.id] = g.names && b ? b.offsetTop + b.offsetHeight - 2 : Y(G.nodes[t.id].layer) + g.dot / 2 + 2;
    });
    var head = g.sx >= 40, p = "";
    G.edges.forEach(function (e, i) {
      var pts = e.pts.map(function (q) { return [X(q[0]), Y(q[1])]; }), end = pts[pts.length - 1], tip = below[e.to];
      pts[0][1] -= g.dot / 2 + 1;
      end[1] = tip + (head ? 7 : 0);
      var dd = "M" + f1(pts[0][0]) + " " + f1(pts[0][1]);
      for (var j = 1; j < pts.length; j++) {
        var a = pts[j - 1], b = pts[j], m = (a[1] + b[1]) / 2;
        dd += "C" + f1(a[0]) + " " + f1(m) + " " + f1(b[0]) + " " + f1(m) + " " + f1(b[0]) + " " + f1(b[1]);
      }
      p += '<path class="gln" data-e="' + i + '" d="' + dd + '"/>';
      if (head) p += '<path class="ghd" data-e="' + i + '" d="M' + f1(end[0]) + " " + f1(tip) + 'l-4 7h8Z"/>';
    });
    cv.querySelector("svg.ge").innerHTML = p;
    gView = g;
    var zb = document.querySelectorAll("[data-gzoom]");
    for (var i = 0; i < zb.length; i++) zb[i].disabled = +zb[i].getAttribute("data-gzoom") > 0 ? gZoom >= g.steps - 1 : gZoom === 0;
    markGraph();
    if (center) { box.scrollLeft = X(center.x) - box.clientWidth / 2; box.scrollTop = Y(center.y) - box.clientHeight / 2; }
  }
  // the chosen topic, everything it needs before it and everything that needs it stay bright
  function markGraph() {
    var cv = $("gcanvas"), g = gView;
    if (!cv || !g) return;
    var on = null, i;
    if (picked && g.G.nodes[picked]) {
      on = {}; on[picked] = 2;
      E.ancestors(picked).forEach(function (a) { on[a] = 1; });
      E.descendants(picked).forEach(function (a) { on[a] = 3; });
    }
    cv.classList.toggle("has-sel", !!on);
    var ns = cv.querySelectorAll("[data-gnode]");
    for (i = 0; i < ns.length; i++) {
      var id = ns[i].getAttribute("data-gnode");
      ns[i].classList.toggle("is-on", !!(on && on[id]));
      ns[i].classList.toggle("is-sel", id === picked);
      ns[i].setAttribute("aria-pressed", String(id === picked));
    }
    var es = cv.querySelectorAll("[data-e]");
    for (i = 0; i < es.length; i++) {
      var e = g.G.edges[+es[i].getAttribute("data-e")], a = on && on[e.from], b = on && on[e.to];
      es[i].classList.toggle("is-on", !!(a && b && ((a <= 2 && b <= 2) || (a >= 2 && b >= 2))));
    }
    showTip(gHover);
  }
  // the name of a topic over its dot, while the names are not shown under the dots
  function showTip(id) {
    var tip = $("gtip"), g = gView;
    if (!tip || !g) return;
    id = id || picked;
    if (!id || g.names || !g.G.nodes[id]) { tip.hidden = true; return; }
    var t = D(id), n = g.G.nodes[id];
    tip.innerHTML = MA.fmt("<b>" + t.short + "</b><span>" + gState(t, day()).text + "</span>");
    tip.hidden = false;
    var x = g.padX + n.x * g.sx, y = g.y(n.layer), w = tip.offsetWidth, top = y - g.dot / 2 - 8 - tip.offsetHeight;
    tip.style.left = f1(Math.max(4, Math.min(g.w - w - 4, x - w / 2))) + "px";
    tip.style.top = f1(top < 2 ? y + g.dot / 2 + 8 : top) + "px";
  }
  function pickGraph(id) {
    picked = picked === id ? null : id;
    if (!picked) gHover = null;   // on a touch screen nothing else would take the name away
    markGraph();
    var info = $("ginfo");
    if (info) info.innerHTML = picked ? MA.fmt(vInfo()) : "";
  }
  // a closer or farther step, keeping the chosen topic (or the middle of the box) in the middle
  function zoomGraph(step) {
    var g = gView;
    if (!g) return;
    var n = picked && g.G.nodes[picked], c = n ? { x: n.x, y: n.layer } : gCenter();
    gZoom = step ? gZoom + step : 0;
    drawGraph(c, true);
  }

  // ---------- Lesson ----------
  function vLesson() {
    var t = S.task, d = D(t.id), L = MA.lessons[t.id], kp = L.kps[t.kp], n = L.kps.length;
    if (t.screen === "intro") {
      return '<div class="stack"><p class="eyebrow">' + unitName(t.id) + " · " + modTitle(d) + '</p><h1 id="top" tabindex="-1">' + d.title + "</h1></div>" +
        '<div class="stack">' + L.intro + "</div>" +
        '<div class="stack"><p class="muted">' + U.aboutMinutes(d.xp) + "</p>" + btn("begin", U.startLesson) + "</div>";
    }
    if (t.screen === "example") {
      return '<div class="stack"><p class="eyebrow">' + U.partOf(t.kp + 1, n) + '</p><h1 id="top" tabindex="-1">' + kp.title + "</h1>" +
        (kp.lead ? '<p class="lead">' + kp.lead + "</p>" : "") + "</div>" + exampleBlock(kp) + btn("practice", U.practice);
    }
    if (t.screen === "failed") {
      return '<div class="stack"><p class="eyebrow">' + U.partOf(t.kp + 1, n) + '</p><h1 id="top" tabindex="-1">' + U.stepFailedTitle + "</h1>" +
        "<p>" + U.stepFailedText(kp.title) + "</p>" +
        (t.result.remedial.length ? "<p>" + U.willReview(names(t.result.remedial)) + "</p>" : "") + "</div>" + btn("end", U.backToTasks);
    }
    if (t.screen === "done") {
      return '<div class="stack"><p class="eyebrow">' + U.lessonDone + '</p><h1 id="top" tabindex="-1">' + d.title + '</h1><p class="gain">+' + t.result.xp + " XP</p></div>" + btn("end", U.goOn);
    }
    var q = E.getQ(t.order[t.qi]).q;
    if (t.screen === "question") {
      return '<div class="stack">' + qbar(U.questionN(t.qi + 1), q.source, dots(t.streak, E.NEED, U.inARow(E.NEED))) +
        '<h2 class="sr" id="top" tabindex="-1">' + U.partQuestion(t.kp + 1, t.qi + 1) + '</h2><div class="stem">' + q.stem + "</div></div>" +
        options(q, t.sel, false) + btn("confirm", U.confirm, false, t.sel === null) +
        '<details class="ref" id="ref"><summary>' + U.seeExample + '</summary><div class="ref-body">' + exampleBlock(kp) + "</div></details>";
    }
    // feedback
    var ok = t.sel === q.ans, passing = t.streak >= E.NEED, left = t.order.length - (t.qi + 1), dead = !passing && t.streak + left < E.NEED, hint, label;
    if (passing) {
      hint = t.kp < n - 1 ? U.stepPassed : U.lessonPassed;
      label = t.kp < n - 1 ? U.goToPart(t.kp + 2) : U.goOn;
    } else if (dead) {
      hint = U.seeSolution; label = U.goOn;
    } else {
      hint = ok ? U.oneMore : U.seeSolutionNext;
      label = U.nextQuestion;
    }
    return verdict(ok, hint) + solution(q) + btn("next", label) +
      '<div class="stack">' + qbar(U.questionN(t.qi + 1), q.source, dots(t.streak, E.NEED, U.inARow(E.NEED))) + '<div class="stem">' + q.stem + "</div></div>" + options(q, t.sel, true);
  }

  // ---------- Review ----------
  function vReview() {
    var t = S.task, d = D(t.id);
    if (t.screen === "done") {
      if (t.result.passed) {
        return '<div class="stack"><p class="eyebrow">' + U.reviewDone + '</p><h1 id="top" tabindex="-1">' + d.title + '</h1><p class="gain">+' + t.result.xp + " XP</p>" +
          '<p class="muted">' + (T(t.id).due == null ? U.noMoreReviews : U.nextReviewIs(when(T(t.id).due))) + "</p></div>" + btn("end", U.goOn);
      }
      return '<div class="stack"><p class="eyebrow">' + U.review + '</p><h1 id="top" tabindex="-1">' + U.reviewFailedTitle + "</h1>" +
        "<p>" + (t.result.back ? U.reviewBackToLesson(d.title) : U.reviewTomorrow(d.title)) + "</p></div>" + btn("end", U.backToTasks);
    }
    var q = E.getQ(t.qs[t.qi]).q, bar = qbar(U.questionN(t.qi + 1), q.source, dots(t.right, E.REVIEW_GOAL, U.rightOnes));
    if (t.screen === "question") {
      return '<div class="stack">' + bar + '<h2 class="sr" id="top" tabindex="-1">' + U.reviewQuestion(t.qi + 1) + '</h2><div class="stem">' + q.stem + "</div></div>" +
        options(q, t.sel, false) + btn("confirm", U.confirm, false, t.sel === null);
    }
    var ok = t.sel === q.ans, over = t.right >= E.REVIEW_GOAL || t.wrong >= E.REVIEW_GOAL, need = E.REVIEW_GOAL - t.right;
    var hint = t.right >= E.REVIEW_GOAL ? U.reviewPassed : t.wrong >= E.REVIEW_GOAL ? U.seeSolution : U.rightLeft(need);
    return verdict(ok, hint) + solution(q) + btn("next", over ? U.goOn : U.nextQuestion) +
      '<div class="stack">' + bar + '<div class="stem">' + q.stem + "</div></div>" + options(q, t.sel, true);
  }

  // ---------- Quiz ----------
  // ---------- Placement test ----------
  function placeAsk(id, n) {
    var t = S.task;
    t.cur = id; t.n = n; t.qid = E.placementQuestion(S, id, n); t.asked += 1; t.sel = null; t.screen = "question";
  }
  function placeMark(ok) {
    var t = S.task;
    E.placementMark(t.known, t.cur, ok); t.done = (t.done || 0) + 1; if (ok) t.right = (t.right || 0) + 1;
  }
  function placeEnd() { var t = S.task; t.result = E.finishPlacement(S, t.known, day()); t.screen = "result"; }
  function placeNext() {
    var id = E.placementNext(S.task.known, E.placementChance(S.task.right || 0, S.task.done || 0));
    if (id === null) placeEnd(); else placeAsk(id, 0);
  }
  function vPlacement() {
    var t = S.task, tot = TOPICS.length;
    if (t.screen === "intro") {
      return '<div class="stack"><p class="eyebrow">' + U.placementTest + '</p><h1 id="top" tabindex="-1">' + U.placementTitle + "</h1></div>" +
        '<ul class="plain">' + list(U.placementIntro(tot, U.placementMany, E.PLACE_XP)) + "</ul>" +
        btn("place-go", U.startTest);
    }
    if (t.screen === "question") {
      var q = E.getQ(t.qid).q, left = E.placementLeft(t.known);
      return '<div class="stack">' + qbar(U.questionN(t.asked), null, '<span class="streak"><span>' + U.topicsDecided(tot - left, tot) + "</span></span>") +
        '<h2 class="sr" id="top" tabindex="-1">' + U.placementQuestion(t.asked) + '</h2><div class="stem">' + q.stem + "</div></div>" +
        options(q, t.sel, false) +
        '<div class="actions"><button class="btn" id="go" data-act="confirm"' + (t.sel === null ? " disabled" : "") + ">" + U.confirm + "</button>" +
        '<button class="btn quiet" data-act="dunno">' + U.dontKnow + "</button></div>" +
        '<details class="ref"><summary>' + U.stopTest + '</summary><div class="ref-body"><p>' + U.stopTestText + "</p>" +
        '<div class="actions"><button class="btn quiet" data-act="place-stop">' + U.stopAndSee + "</button></div></div></details>";
    }
    var got = t.result.learned, first = E.tasks(S, day()).filter(function (k) { return k.type === "lesson"; })[0], rows = "";
    M.units.forEach(function (u) {
      var ts = unitTopics(u), n = ts.filter(function (x) { return E.learned(S, x.id); }).length;
      if (ts.length) rows += "<li>" + u.title + ": " + U.nOf(n, ts.length) + "</li>";
    });
    return '<div class="stack"><p class="eyebrow">' + U.placementDone + '</p><h1 id="top" tabindex="-1">' +
      (E.learnedCount(S) ? U.youKnow(E.learnedCount(S), tot) : U.fromStart) + "</h1>" +
      (t.xp ? '<p class="gain">+' + t.xp + " XP</p>" : "") +
      (got.length ? "<p>" + U.learnedPerUnit + "</p>" + '<ul class="plain">' + rows + "</ul><p>" + U.noReviewsForThem + "</p>" : "") +
      (first ? "<p>" + U.firstLesson(D(first.id).title) + "</p>" : "") + "</div>" +
      btn("end", U.goOn);
  }

  function vQuiz() {
    var t = S.task, n = t.qs.length, set = t.type === "set", sd = set ? E.setDef(t.id) : null;
    if (t.screen === "intro" && set) {
      return '<div class="stack"><p class="eyebrow">' + U.mixed + '</p><h1 id="top" tabindex="-1">' + setTitle(t.id) + "</h1></div>" +
        '<ul class="plain">' + list(U.setIntro(n, Math.round(n * E.QUIZ_SECONDS / 60), sd.pass, !!sd.module, U.mixedFind)) + "</ul>" +
        btn("quiz-go", U.start);
    }
    if (t.screen === "intro") {
      return '<div class="stack"><p class="eyebrow">' + U.quiz + '</p><h1 id="top" tabindex="-1">' + U.quizTitle + "</h1></div>" +
        '<ul class="plain">' + list(U.quizIntro(n, Math.round(n * E.QUIZ_SECONDS / 60))) + "</ul>" +
        btn("quiz-go", U.startQuiz);
    }
    if (t.screen === "question") {
      var q = E.getQ(t.qs[t.qi]).q;
      return '<div class="stack">' + qbar(U.questionNOf(t.qi + 1, n), q.source) +
        '<h2 class="sr" id="top" tabindex="-1">' + U.namedQuestion(set ? U.mixed : U.quiz, t.qi + 1) + '</h2><div class="stem">' + q.stem + "</div></div>" +
        options(q, t.sel, false) + btn("confirm", t.qi < n - 1 ? U.confirmNext : U.confirmEnd, false, t.sel === null);
    }
    var r = t.result, items = "";
    t.answers.forEach(function (a, i) {
      var g = E.getQ(a.qid), q = g.q;
      items += '<li><details><summary><span class="' + (a.ok ? "m-ok" : "m-no") + '">' + (a.ok ? MA.IC_OK : MA.IC_NO) + '</span><span class="qn">' + U.questionN(i + 1) +
        ' <span class="qt">· ' + (g.topics ? g.topics.map(function (x) { return D(x).short; }).join(" + ") : D(g.topic).short) + (a.sel === null ? " · " + U.noAnswer : "") + "</span></span></summary>" +
        '<div class="qbody"><div class="stem">' + q.stem + "</div>" + options(q, a.sel, true).replace(/id="opt[^"]*"/g, "").replace(/for="opt-\d"/g, "").replace(/name="opt"/g, "") + solution(q) + "</div></details></li>";
    });
    return '<div class="stack"><p class="eyebrow">' + (!set ? U.quizDone : r.passed ? U.mixedDone : U.mixed) + '</p><h1 id="top" tabindex="-1">' + U.rightOf(r.right, r.n) + '</h1><p class="gain">+' + r.xp + " XP</p>" +
      (set && !r.passed ? "<p>" + U.setNeed(r.need) + "</p>" : "") +
      (r.missed.length ? "<p>" + U.reviewMarked(names(r.missed)) + "</p>" : "") + "</div>" +
      btn("end", U.goOn) + '<ul class="qres">' + items + "</ul>";
  }

  // ---------- The log ----------
  // What was done on each day and the answers that were wrong, drawn from a report (E.report):
  // the student's own, the one of a student of the person who shared the course, or one that
  // came as a code. Everything in a report from somewhere else went through E.readReport, and a
  // name is escaped, so nothing of it is ever put on the page as markup.
  var logWho = "me";        // "me", a student's id, or "code"
  var logAll = false;       // every wrong answer on the page, not only the latest
  var pasted = null;        // the report opened from a code
  var codeOut = "";         // the code of this student's report, once asked for
  var LOG_SHOW = 30, CODE_MISS = 100;
  function esc(x) { return String(x).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;"); }
  function shortDate(d) { var x = dateOf(d); return U.shortDate(x.d, MONTHS[x.m], x.y !== dateOf(day()).y ? x.y : null); }
  function clockText(ms) {
    var x = new Date(ms), d = Math.floor((ms - x.getTimezoneOffset() * 60000) / 864e5) + (S.shift || 0);
    return shortDate(d) + ", " + ("0" + x.getHours()).slice(-2) + ":" + ("0" + x.getMinutes()).slice(-2);
  }
  function toCode(r) {
    r = JSON.parse(JSON.stringify(r)); r.miss = r.miss.slice(0, CODE_MISS);
    return "REG1." + btoa(unescape(encodeURIComponent(JSON.stringify(r))));
  }
  function fromCode(text) {
    var m = /REG1\.([A-Za-z0-9+\/=]+)/.exec(String(text).replace(/\s+/g, ""));
    if (!m) return null;
    try { return E.readReport(JSON.parse(decodeURIComponent(escape(atob(m[1]))))); } catch (e) { return null; }
  }
  function studentName(o, i) { return o.name ? esc(o.name) : U.studentN(i + 1); }
  function vLog() {
    var other = null, idx = -1;
    others.forEach(function (o, i) { if (o.id === logWho) { other = o; idx = i; } });
    if (logWho !== "me" && !other && !(logWho === "code" && pasted)) logWho = "me";
    var mine = logWho === "me", rep = mine ? E.report(S) : other ? other.rep : pasted;
    var tot = TOPICS.length, nL = rep.topics.split("l").length - 1, nP = rep.topics.split("p").length - 1;
    var st = E.streak({ days: rep.days }, day()), seen = {}, keys = [], k;
    for (k in rep.days) if (rep.days[k] > 0) seen[k] = true;
    for (k in rep.hist) seen[k] = true;
    for (k in seen) keys.push(+k);
    keys.sort(function (a, b) { return b - a; });
    var timed = 0;
    for (k in rep.hist) timed += rep.hist[k][7] || 0;
    timed = Math.round(timed / 60);

    var who = "";
    if (others.length || pasted) {
      who = '<div class="who" role="group" aria-label="' + U.logWhose + '">' +
        '<button class="chip" data-act="log-who" data-who="me" aria-pressed="' + mine + '">' + U.logYou + "</button>" +
        others.map(function (o, i) {
          return '<button class="chip" data-act="log-who" data-who="' + esc(o.id) + '" aria-pressed="' + (o.id === logWho) + '">' + studentName(o, i) + "</button>";
        }).join("") +
        (pasted ? '<button class="chip" data-act="log-who" data-who="code" aria-pressed="' + (logWho === "code") + '">' + U.logFromCode + "</button>" : "") + "</div>";
    }
    var title = mine ? U.logTitle : U.logTitleOf(other ? studentName(other, idx) : U.logFromCode);
    var p = rep.place, place = p[0] === 1 ? U.logPlaceRunning(p[1], p[2], tot) : p[0] === 2 ? U.logPlaceDone(p[1] >= 0 ? shortDate(p[1]) : "", nP) : U.logPlaceNone;
    var head = '<div class="stack"><p class="eyebrow">' + M.title + '</p><h1 id="top" tabindex="-1">' + title + "</h1>" + who +
      '<p class="stats"><span>' + U.statLearned(nL + nP, tot) + "</span><span>" + U.statXp(rep.xp) + "</span><span>" + U.logStudyDays(keys.length) + "</span>" +
      (st.best ? "<span>" + U.streakNow(days(st.now)) + "</span>" : "") +
      (timed ? "<span>" + U.logTimed(Math.floor(timed / 60), timed % 60) + "</span>" : "") + "</p>" +
      meter(nL + nP, tot, U.topicsLearned) +
      "<p>" + place + (rep.at ? ' <span id="log-last">' + U.logLast(clockText(rep.at)) + "</span>" : "") + "</p>" +
      (mine && sending ? '<p class="muted small">' + U.logShared + "</p>" : "") + "</div>";

    var rows = "";
    M.units.forEach(function (u) {
      var n = 0, of = 0, placed = 0;
      TOPICS.forEach(function (t, i) {
        if (t.unit !== u.id) return;
        of += 1; var c = rep.topics.charAt(i);
        if (c === "l" || c === "p") n += 1;
        if (c === "p") placed += 1;
      });
      if (of) rows += "<tr><td>" + u.n + ". " + u.title + '</td><td class="ex">' + U.nOf(n, of) + '</td><td class="ex">' + (placed || "–") + "</td></tr>";
    });
    var units = '<section class="stack"><h2>' + U.logUnits + '</h2><div class="tbl-wrap"><table><thead><tr><th>' + U.logUnit + "</th><th>" + U.logLearnedCol + "</th><th>" + U.logByTest + "</th></tr></thead><tbody>" + rows + "</tbody></table></div></section>";

    var drows = "";
    keys.slice(0, 60).forEach(function (d) {
      var h = rep.hist[d];
      drows += '<tr><td class="ex">' + shortDate(d) + '</td><td class="num">' + (rep.days[d] || 0) + '</td><td class="ex">' + (h && h[0] ? U.nOf(h[1], h[0]) : "–") + "</td><td>" + (h ? U.logParts(h) || "–" : "–") + "</td></tr>";
    });
    var byDay = '<section class="stack"><h2>' + U.logByDay + "</h2>" + (drows ?
      '<div class="tbl-wrap"><table><thead><tr><th>' + U.logDay + "</th><th>XP</th><th>" + U.logRight + "</th><th>" + U.logDid + "</th></tr></thead><tbody>" + drows + "</tbody></table></div>" :
      '<p class="muted">' + U.logNoDays + "</p>") + "</section>";

    var items = "", shown = logAll ? rep.miss : rep.miss.slice(0, LOG_SHOW);
    shown.forEach(function (m) {
      var g = E.getQ(m[0]), q = g.q, sel = m[1];
      items += '<li><details><summary><span class="m-no">' + MA.IC_NO + '</span><span class="qn">' + shortDate(m[2]) +
        ' <span class="qt">· ' + (g.topics ? g.topics.map(function (x) { return D(x).short; }).join(" + ") : D(g.topic).short) +
        " · " + (sel === E.DONT_KNOW ? U.logDontKnow : sel >= 0 ? U.logChose(LETTERS[sel]) : U.noAnswer) + "</span></span></summary>" +
        '<div class="qbody"><div class="stem">' + q.stem + "</div>" + options(q, sel >= 0 ? sel : null, true).replace(/id="opt[^"]*"/g, "").replace(/for="opt-\d"/g, "").replace(/name="opt"/g, "") + solution(q) + "</div></details></li>";
    });
    var wrong = '<section class="stack"><h2>' + U.logWrong + "</h2>" + (rep.miss.length ?
      '<p class="muted small">' + U.logWrongShown(shown.length, rep.miss.length) + "</p>" + '<ul class="qres">' + items + "</ul>" +
      (shown.length < rep.miss.length ? '<div class="actions"><button class="btn quiet" data-act="log-all">' + U.logShowAll(rep.miss.length) + "</button></div>" : "") :
      '<p class="muted">' + U.logWrongNone + "</p>") + "</section>";

    var foot = "";
    if (owner && mine) {
      foot += '<p class="muted small">' + U.logOwnerHint + "</p>" + '<div class="actions"><button class="btn quiet" data-act="log-refresh">' + U.logRefresh + "</button></div>";
    }
    foot += '<details class="ref"' + (codeOut && mine ? " open" : "") + "><summary>" + U.logCodeTitle + '</summary><div class="ref-body">' +
      (mine ? "<p>" + U.logCodeSend + "</p>" + (codeOut ?
        '<textarea class="code" id="code-out" readonly rows="4" aria-label="' + U.logCodeLabel + '">' + esc(codeOut) + "</textarea>" +
        '<div class="actions"><button class="btn" data-act="log-copy">' + U.logCodeCopy + '</button><span class="muted small" id="code-copied" aria-live="polite"></span></div>' :
        '<div class="actions"><button class="btn quiet" data-act="log-code">' + U.logCodeMake + "</button></div>") : "") +
      "<p>" + U.logCodeOpenText + "</p>" +
      '<textarea class="code" id="code-in" rows="3" aria-label="' + U.logCodeInLabel + '"></textarea>' +
      '<div class="actions"><button class="btn quiet" data-act="log-open">' + U.logCodeOpen + '</button><span class="muted small" id="code-bad" aria-live="polite"></span></div>' +
      "</div></details>";
    return head + units + byDay + wrong + foot;
  }

  // ---------- The study timer ----------
  // One button fixed to the corner of every screen: it starts and stops a countdown of
  // E.STUDY_SECONDS. Only its own text changes each second; the screen is left alone.
  // While it runs it is only a small clock, so the time does not pull the eye from the work:
  // the time left shows when the mouse is over it or the keyboard is on it (see .pomo in the
  // styles). Stopped or done, the time is always shown.
  var IC_PLAY = '<svg class="ic" viewBox="0 0 16 16" aria-hidden="true"><path d="M5 3.2v9.6L12.5 8z" fill="currentColor"/></svg>';
  var IC_PAUSE = '<svg class="ic" viewBox="0 0 16 16" aria-hidden="true"><path d="M4.5 3.5h2.4v9H4.5zM9.1 3.5h2.4v9H9.1z" fill="currentColor"/></svg>';
  var IC_CLOCK = '<svg class="ic" viewBox="0 0 16 16" aria-hidden="true"><circle cx="8" cy="8" r="6" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M8 4.6V8l2.3 1.6" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  var pomoTick = null, pomoWas = null;
  function mmss(sec) { return Math.floor(sec / 60) + ":" + ("0" + (sec % 60)).slice(-2); }
  function renderPomo() {
    var box = $("pomo"), now = Date.now();
    if (!box) return;
    if (E.timerSettle(S, now, day())) persist();
    var st = E.timerState(S, now);
    box.className = "pomo is-" + st;
    // the icons are drawn again only when the state changes, not every second
    if (st !== pomoWas) {
      pomoWas = st;
      $("pomo-ic").innerHTML = st === "running" ? '<span class="pomo-calm">' + IC_CLOCK + '</span><span class="pomo-open">' + IC_PAUSE + "</span>" : st === "done" ? MA.IC_OK : IC_PLAY;
    }
    $("pomo-sr").textContent = (st === "running" ? U.timerPause : st === "done" ? U.timerAgain : U.timerStart) + " ";
    $("pomo-t").textContent = st === "done" ? U.timerDone(Math.round(E.STUDY_SECONDS / 60)) : mmss(E.timerLeft(S, now));
    $("pomo-x").hidden = st !== "paused";
    if (st === "running" && !pomoTick) pomoTick = setInterval(renderPomo, 1000);
    if (st !== "running" && pomoTick) { clearInterval(pomoTick); pomoTick = null; }
  }

  // ---------- Top strip ----------
  function segs(n, done, now) {
    var h = '<ol class="parts">';
    for (var i = 0; i < n; i++) h += '<li class="seg' + (i < done ? " done" : i === now ? " now" : "") + '"></li>';
    return h + "</ol>";
  }
  function renderBar() {
    var t = S.task, inTask = S.view === "task" && t, p;
    // in a task: the way back and the task's name; elsewhere: the three tabs
    $("home").hidden = !inTask;
    $("bartitle").hidden = !inTask;
    $("tabs").hidden = !!inTask;
    if (inTask) $("bartitle").textContent = taskLabel(t);
    var tab = S.view === "unit" ? "units" : S.view, tabs = document.querySelectorAll("#tabs [data-tab]");
    for (var i = 0; i < tabs.length; i++) {
      if (tabs[i].getAttribute("data-tab") === tab) tabs[i].setAttribute("aria-current", "page"); else tabs[i].removeAttribute("aria-current");
    }
    if (!inTask) p = '<span class="xpchip">' + S.xp + " XP</span>";
    else if (t.type === "lesson") {
      var n = MA.lessons[t.id].kps.length, fin = t.screen === "done";
      p = '<span class="where">' + (t.screen === "intro" ? "" : fin ? U.done : U.partOf(t.kp + 1, n)) + "</span>" + segs(n, fin ? n : t.kp, t.screen === "intro" ? -1 : t.kp);
    } else if (t.type === "placement") {
      // the points go up with each right answer of the test
      p = '<span class="where">' + (t.screen === "question" ? U.placement : "") + '</span><span class="xpchip">' + S.xp + " XP</span>";
    } else if (t.type === "review") {
      p = '<span class="where">' + (t.screen === "done" ? "" : U.review) + "</span>";
    } else {
      p = t.screen === "question" ? '<span class="where">' + U.time + '</span><span class="timer" id="timer"></span>' : "";
    }
    $("prog").innerHTML = p;
  }

  // ---------- Quiz clock ----------
  function quizLeft() {
    var t = S.task;
    return t.qs.length * E.QUIZ_SECONDS - Math.floor((Date.now() - t.t0) / 1000);
  }
  function timedRunning() { return !!S.task && (S.task.type === "quiz" || S.task.type === "set") && S.task.screen === "question"; }
  function quizRunning() { return timedRunning(); }
  function endQuiz() {
    var t = S.task;
    for (var i = t.answers.length; i < t.qs.length; i++) t.answers.push({ qid: t.qs[i], sel: null, ok: false });
    t.result = t.type === "set" ? E.finishSet(S, t.id, t.answers, day()) : E.finishQuiz(S, t.answers, day());
    t.screen = "result"; t.sel = null;
  }
  function tick() {
    if (!quizRunning()) { clearInterval(ticker); ticker = null; return; }
    var left = quizLeft();
    if (left <= 0) { endQuiz(); S.view = "task"; render(true); return; }
    var el = $("timer");
    if (el) {
      el.textContent = Math.floor(left / 60) + ":" + ("0" + (left % 60)).slice(-2);
      el.className = "timer" + (left <= 60 ? " low" : "");
    }
  }

  // ---------- Map arrows ----------
  function drawEdges() {
    var maps = document.querySelectorAll(".map");
    for (var i = 0; i < maps.length; i++) drawMap(maps[i]);
  }
  // arrows between topics of the same module; links to other modules are listed in the details
  function drawMap(map) {
    var svg = map.querySelector("svg.edges"), box = map.getBoundingClientRect(), h = "";
    TOPICS.forEach(function (t) {
      var to = map.querySelector('[data-node="' + t.id + '"]');
      if (!to) return;
      t.prereqs.forEach(function (p) {
        var from = map.querySelector('[data-node="' + p + '"]');
        if (!from) return;
        var a = from.getBoundingClientRect(), b = to.getBoundingClientRect();
        // leave the bottom of one box and arrive at the top of the other, both straight down,
        // with a smooth bend between them when the boxes are in different columns
        var cols = t.pos[1] - D(p).pos[1];
        var x1 = a.left + a.width / 2 - box.left + cols * a.width * 0.22, y1 = a.bottom - box.top + 1;
        var x2 = b.left + b.width / 2 - box.left - cols * b.width * 0.16, y2 = b.top - box.top - 2;
        var ye = y2 - 6, ym = (y1 + ye) / 2;
        h += '<path class="ln" d="M' + x1.toFixed(1) + " " + y1.toFixed(1) + "C" + x1.toFixed(1) + " " + ym.toFixed(1) + " " + x2.toFixed(1) + " " + ym.toFixed(1) + " " + x2.toFixed(1) + " " + ye.toFixed(1) + '"/>' +
          '<path class="hd" d="M' + x2.toFixed(1) + " " + y2.toFixed(1) + 'l-4.5 -8h9Z"/>';
      });
    });
    svg.innerHTML = h;
  }

  // ---------- Drawing ----------
  function render(move) {
    if (quizRunning() && quizLeft() <= 0) endQuiz();
    if (S.view === "task" && !S.task) S.view = "home";
    if (S.view === "unit" && (!M.unit(S.unit) || !unitTopics(M.unit(S.unit)).length)) S.view = "units";
    var app = $("app"), t = S.task, keep = S.view === "graph" && !move ? gCenter() : null;
    var html = S.view === "unit" ? vUnit() : S.view === "units" ? vUnitsTab() : S.view === "graph" ? vGraph() : S.view === "log" ? vLog() :
      S.view !== "task" ? vHome() : t.type === "lesson" ? vLesson() : t.type === "review" ? vReview() : t.type === "placement" ? vPlacement() : vQuiz();
    app.classList.remove("enter");
    app.innerHTML = MA.fmt(html);
    fitCal();
    renderBar();
    renderPomo();
    persist();
    drawEdges();
    drawGraph(keep, true);
    if (quizRunning()) { if (!ticker) ticker = setInterval(tick, 1000); tick(); }
    if (move) {
      void app.offsetWidth;
      app.classList.add("enter");
      window.scrollTo(0, 0);
      var top = $("top");
      if (top) { try { top.focus({ preventScroll: true }); } catch (e) { top.focus(); } }
    }
  }

  // ---------- Actions ----------
  function startTask(k) {
    if (k.type === "placement") {
      S.task = { type: "placement", known: E.placementStart(S), cur: null, qid: null, asked: 0, sel: null, screen: "intro", result: null };
    } else if (k.type === "lesson") {
      var kp = T(k.id).kp;
      S.task = { type: "lesson", id: k.id, kp: kp, screen: kp === 0 ? "intro" : "example", order: [], qi: 0, streak: 0, sel: null, right: 0, wrong: 0 };
    } else if (k.type === "set") {
      S.task = { type: "set", id: k.id, qs: E.setQuestions(S, k.id), qi: 0, sel: null, answers: [], t0: null, screen: "intro" };
    } else if (k.type === "review") {
      S.task = { type: "review", id: k.id, qs: E.reviewQuestions(S, k.id), qi: 0, sel: null, right: 0, wrong: 0, screen: "question" };
    } else {
      S.task = { type: "quiz", qs: E.quizQuestions(S), qi: 0, sel: null, answers: [], t0: null, screen: "intro" };
    }
    S.view = "task";
  }
  var ACT = {
    home: function () { S.view = "home"; picked = null; },
    tab: function (el) {
      var to = el.getAttribute("data-tab");
      if (["home", "units", "graph", "log"].indexOf(to) < 0) return false;
      S.view = to; picked = null; gZoom = 0;
      if (to === "log") { logAll = false; if (loadStudents && Date.now() - studentsAt > 20000) loadStudents(); }
    },
    unit: function (el) { S.unit = el.getAttribute("data-unit"); S.view = "unit"; picked = null; },
    resume: function () { if (!S.task) return false; S.view = "task"; },
    open: function (el) { var k = shownTasks[+el.getAttribute("data-i")]; if (!k || S.task) return false; startTask(k); },
    begin: function () { S.task.screen = "example"; },
    practice: function () {
      var t = S.task;
      t.order = E.lessonQuestions(S, t.id, t.kp); t.qi = 0; t.streak = 0; t.sel = null; t.screen = "question";
    },
    "quiz-go": function () { S.task.t0 = Date.now(); S.task.screen = "question"; },
    "place-go": function () { placeNext(); },
    dunno: function () {
      var t = S.task;
      if (t.type !== "placement") return false;
      E.placementAnswer(S, t.qid, false, day(), E.DONT_KNOW);
      placeMark(false); placeNext();
    },
    "place-stop": function () { if (S.task.type !== "placement") return false; placeEnd(); },
    pomo: function () { E.timerPress(S, Date.now(), day()); persist(); renderPomo(); return false; },
    "pomo-reset": function () { E.timerReset(S, Date.now(), day()); persist(); renderPomo(); return false; },
    "log-who": function (el) { logWho = el.getAttribute("data-who"); logAll = false; },
    "log-all": function () { logAll = true; },
    "log-refresh": function () { if (!loadStudents) return false; loadStudents(); return false; },
    "log-code": function () { codeOut = toCode(E.report(S)); },
    "log-copy": function () {
      var el = $("code-out"), msg = $("code-copied");
      if (!el) return false;
      el.focus(); el.select();
      var done = function () { if (msg) msg.textContent = U.logCodeCopied; };
      try {
        if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(el.value).then(done, function () { if (document.execCommand("copy")) done(); });
        else if (document.execCommand("copy")) done();
      } catch (e) { /* the code stays selected, to be copied by hand */ }
      return false;
    },
    "log-open": function () {
      var el = $("code-in"), r = el ? fromCode(el.value) : null;
      if (!r) { var m = $("code-bad"); if (m) m.textContent = U.logCodeBad; return false; }
      pasted = r; logWho = "code"; logAll = false;
    },
    confirm: function () {
      var t = S.task;
      if (t.sel === null) return false;
      if (t.type === "placement") {
        var good = t.sel === E.getQ(t.qid).q.ans;
        t.xp = (t.xp || 0) + E.placementAnswer(S, t.qid, good, day(), t.sel);
        // a topic is known only after PLACE_NEED right answers in a row
        if (good && (t.n || 0) + 1 < E.PLACE_NEED) { placeAsk(t.cur, (t.n || 0) + 1); return; }
        placeMark(good);
        placeNext();
        return;
      }
      var qid = t.type === "lesson" ? t.order[t.qi] : t.qs[t.qi], ok = t.sel === E.getQ(qid).q.ans;
      E.mark(S, qid, ok, day(), t.sel);
      if (t.type === "quiz" || t.type === "set") {
        t.answers.push({ qid: qid, sel: t.sel, ok: ok }); t.sel = null;
        if (t.qi < t.qs.length - 1) t.qi += 1; else endQuiz();
        return;
      }
      if (ok) t.right += 1; else t.wrong += 1;
      if (t.type === "lesson") t.streak = ok ? t.streak + 1 : 0;
      t.screen = "feedback";
    },
    next: function () {
      var t = S.task;
      if (t.type === "review") {
        if (t.right >= E.REVIEW_GOAL || t.wrong >= E.REVIEW_GOAL) { t.result = E.finishReview(S, t.id, t.right, t.wrong, day()); t.screen = "done"; }
        else { t.qi += 1; t.sel = null; t.screen = "question"; }
        return;
      }
      var n = MA.lessons[t.id].kps.length, left = t.order.length - (t.qi + 1);
      if (t.streak >= E.NEED) {
        E.passStep(S, t.id, t.kp);
        if (t.kp < n - 1) { t.kp += 1; t.sel = null; t.screen = "example"; }
        else { t.result = E.finishLesson(S, t.id, t.right, t.wrong, day()); t.screen = "done"; }
      } else if (t.streak + left < E.NEED) {
        t.result = E.failStep(S, t.id, t.kp, day()); t.screen = "failed";
      } else {
        t.qi += 1; t.sel = null; t.screen = "question";
      }
    },
    end: function () { S.task = null; S.view = "home"; }
  };
  document.addEventListener("click", function (ev) {
    var cd = ev.target.closest ? ev.target.closest("[data-day]") : null;
    if (cd) { showDay(cd, true); return; }
    var gn = ev.target.closest ? ev.target.closest("[data-gnode]") : null;
    if (gn) { pickGraph(gn.getAttribute("data-gnode")); return; }
    var gz = ev.target.closest ? ev.target.closest("[data-gzoom]") : null;
    if (gz) { if (!gz.disabled) zoomGraph(+gz.getAttribute("data-gzoom")); return; }
    // a tap on an empty part of the graph lets go of the chosen topic
    if (picked && ev.target.closest && ev.target.closest("#gcanvas")) { pickGraph(picked); return; }
    var el = ev.target.closest ? ev.target.closest("[data-act],[data-node]") : null;
    if (!el || el.disabled) return;
    if (el.hasAttribute("data-node")) {
      var id = el.getAttribute("data-node");
      picked = picked === id ? null : id;
      render(false);
      return;
    }
    var f = ACT[el.getAttribute("data-act")];
    if (f && f(el) !== false) render(true);
  });
  document.addEventListener("change", function (ev) {
    var t = S.task;
    // another course was chosen: write what is pending, then the page opens again with it
    if (ev.target && ev.target.id === "shelf" && SHELF) {
      if (link) link.flush();
      flushLog();
      if (ev.target.value !== M.id && SHELF.choose(ev.target.value) === false) ev.target.value = M.id;
      return;
    }
    if (ev.target && ev.target.name === "opt" && t && t.screen === "question") {
      t.sel = Number(ev.target.value);
      var go = $("go"); if (go) go.disabled = false;
      persist();
    }
  });
  // pointing at a day of the calendar, or at a topic of the graph, says what it is
  function pointAt(ev) {
    var cd = ev.target.closest ? ev.target.closest("[data-day]") : null;
    if (cd) showDay(cd, false);
    var gn = ev.target.closest ? ev.target.closest("[data-gnode]") : null, id = gn ? gn.getAttribute("data-gnode") : null;
    if (id !== gHover) { gHover = id; showTip(id); }
  }
  document.addEventListener("mouseover", pointAt);
  document.addEventListener("focusin", pointAt);
  window.addEventListener("resize", function () { drawEdges(); fitCal(); drawGraph(gCenter()); });
  // coming back to the page: another device may have moved on. Leaving it: write now.
  document.addEventListener("visibilitychange", function () {
    if (!link) return;
    if (document.visibilityState === "hidden") { link.flush(); flushLog(); } else link.pull();
  });
  window.addEventListener("pagehide", function () { if (link) link.flush(); flushLog(); });
  window.addEventListener("pageshow", function () { if (link) link.pull(); });
  window.addEventListener("focus", function () { if (link) link.pull(); });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { drawEdges(); drawGraph(gCenter(), true); });

  // ---------- Start ----------
  function start(data) {
    // what the page kept over a reload counts only when it is this course's
    var mine = data && (data.course ? data.course === M.id : !SHELF || SHELF.list[0].id === M.id);
    var given = mine ? data.state : null;
    S = (E.valid(given) ? E.upgrade(given) : null) || load() || E.fresh();
    lastSaved = body();
    link = MA.sync({ key: KEY, store: store, valid: E.valid, get: function () { return S; }, adopt: adopt });
    render(false);
    connect();
  }
  var hot = window.claude && window.claude.hot;
  if (hot && hot.snapshot) { try { hot.snapshot(function () { return { state: S, course: M.id }; }); } catch (e) { /* no viewer */ } }
  if (hot && hot.ready) hot.ready(start); else start((hot && hot.data) || {});
})();
