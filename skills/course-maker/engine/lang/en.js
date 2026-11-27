/* English: every text the page itself shows, apart from what the course files say.
   A course picks this table with `lang: "en"` in its graph.js. To add a language, copy this
   file, keep every key, and translate the values. A value is a text or a function that builds
   one, because plurals and word order change from one language to another.
     number   how numbers are written, used by the charts and by the checker that redoes sums
     months, weekdays   for the study calendar
     ui       the screens (app.js)
     fig      the helpers of lib.js: the word before a step number, and what a screen reader
              says about each drawing */
(function (MA) {
  var MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
  var WEEKDAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
  function s(n, one, many) { return n === 1 ? one : many; }

  MA.lang = {
    code: "en",
    // decimal point, a comma between thousands ("1,250.75"), money as "$20", "10% of 200"
    number: { decimal: ".", group: ",", money: "$", of: "of", remainder: "remainder" },
    months: MONTHS,
    weekdays: WEEKDAYS,

    ui: {
      // ---- small pieces used in many places ----
      when: function (n) { return n <= 0 ? "today" : n === 1 ? "tomorrow" : "in " + n + " days"; },   // n days from today
      nOf: function (n, of) { return n + " of " + of; },
      inUnit: function (name, n) { return name + " (unit " + n + ")"; },

      // ---- the top strip ----
      nav: "Parts of the course", course: "Course", tabHome: "Home", tabUnits: "Units", tabGraph: "Graph", tabLog: "Log",
      tasks: "Tasks",   // the way back from a task
      done: "Done", time: "Time",

      // ---- questions ----
      worked: "Worked example", solution: "Solution", options: "Options",
      correctTag: "Correct", yourAnswer: "Your answer",
      optionLetter: function (letter) { return "Option " + letter + "."; },
      commonMistake: "Common mistake", right: "Correct", wrong: "Incorrect",
      questionN: function (n) { return "Question " + n; },
      questionNOf: function (a, n) { return "Question " + a + " of " + n; },
      confirm: "Check", nextQuestion: "Next question", goOn: "Continue", backToTasks: "Back to the tasks",
      seeSolution: "Read the solution before going on.",

      // ---- the list of tasks ----
      lesson: "Lesson", lessonGoing: "Lesson under way", review: "Review", quiz: "Quiz", mixed: "Mixed problems",
      placement: "Placement", placementTest: "Placement test",
      lessonWhy: function (unit, minutes) { return unit + ". About " + minutes + " minutes"; },
      reviewRemedial: "To get back to the lesson that stopped",
      reviewLate: function (n) { return n + s(n, " day", " days") + " late"; },
      reviewToday: "Due today",
      placementKind: "Placement · optional", placementTitle: "Already know part of the course?",
      placementWhy: "An untimed test that finds out what you already know, so that you skip the lessons you do not need",
      // the card of a new student, who is offered the test alone
      placementFirstKind: "Placement · start here", placementFirstTitle: "Placement test",
      placementFirstWhy: "An untimed test that finds out what you already know. After it, the course lists the lessons you need. If you are starting from zero, choose \"I don't know\" or stop the test whenever you want",
      mixedWhy: function (take, again) { return take + " timed questions that join several topics" + (again ? ". New attempt" : ""); },
      quizTitle: "Topics you have learned", quizWhy: "Timed and closed-book",
      alsoReviews: function (names) { return "Also counts as a review of: " + names; },
      recommended: "recommended",
      goingOn: "Under way", clockRunning: "The clock is still running.", resumeHere: "Carry on from where you stopped.",
      moreTasks: function (n) { return (n === 1 ? "There is 1 more task for today. It shows up" : "There are " + n + " more tasks for today. They show up") + " when you finish these."; },
      allLearned: "You have learned every topic of the course.", nothingToday: "Nothing to do today.",
      nextTask: function (when) { return "The next task shows up " + when + "."; },

      // ---- the first tab ----
      statLearned: function (n, of) { return "<b>" + n + "</b> of " + of + " topics learned"; },
      statXp: function (xp) { return "<b>" + xp + "</b> XP in all"; },
      topicsLearned: "topics learned",
      noSave: "This browser is not keeping your progress. If you close the page, it is lost.",
      yourTasks: "Your tasks",

      // ---- the study streak ----
      streakTitle: "Study streak",
      streakNow: function (days) { return "Current streak: " + days; },
      streakBest: function (days) { return "Record: " + days; },
      days: function (n) { return "<b>" + n + "</b> " + s(n, "day", "days"); },
      goalMet: function (xp) { return "Today's goal is met: <b>" + xp + "</b> XP."; },
      goalToday: function (xp, goal, left, streak) {
        return "Today: <b>" + xp + "</b> of " + goal + " XP. " + left + " XP to go to " + (streak ? "keep the streak." : "start a streak.");
      },
      goalMeter: "XP of today's goal",
      xpRange: function (lo, hi) { return lo + " to " + hi + " XP"; },
      xpOrMore: function (lo) { return lo + " XP or more"; },
      calHint: function (goal) { return "The goal is " + goal + " XP a day, about " + goal + " minutes of study. Tap a day to see its XP."; },
      calLabel: function (weeks, met, goal) { return "Study calendar of the last " + weeks + " weeks: " + met + s(met, " day", " days") + " with " + goal + " XP or more."; },
      // rel: 0 today, 1 yesterday, 2 any other day. x: { wd, d, m }. year: given only when it is not this year
      dayText: function (rel, x, year, xp, goal) {
        return (rel === 0 ? "Today, " : rel === 1 ? "Yesterday, " : "") + WEEKDAYS[x.wd] + ", " + x.d + " " + MONTHS[x.m] + (year ? " " + year : "") + ": " +
          (xp ? xp + " XP" + (xp >= goal ? ", goal met." : ", below the goal of " + goal + " XP.") : "no XP.");
      },

      // ---- the units and their maps ----
      unitsTitle: "Units",
      unitsHint: "Tap a unit to see the map of its topics, module by module.",
      nOfTopics: function (n, of) { return n + " of " + of + " topics"; },
      reviewsToday: function (n) { return n + s(n, " review", " reviews") + " due today"; },
      unitN: function (n) { return "Unit " + n; },
      unitNamed: function (title) { return "Unit: " + title; },
      moduleN: function (n) { return "Module " + n; },
      unitMap: "Map of the unit",
      unitMapHint: "Tap a topic to see its details. The arrows show what has to be learned first inside each module. The lessons show up in your tasks, on the first page.",
      backToUnits: "Back to the units",
      learned: "Learned", available: "Available", locked: "Locked",
      reviewDueToday: "Review today",
      reviewWhen: function (when) { return "Review " + when; },
      lessonOpen: "Lesson available", lessonLater: "The lesson comes back later",
      // where a set of mixed problems stands, under the map of its module or unit
      mixedOfUnit: "Mixed problems of the unit",
      setDone: function (best, take) { return "done, " + best + " of " + take + " right"; },
      setOpen: "available in the tasks",
      setKnown: "no need to do them: the placement test marked every topic",
      setBack: function (when) { return "back " + when; },
      missing: function (list) { return "still to learn: " + list; },
      setAfterModuleSets: "open after the mixed problems of each module",
      setWhenUnit: "open when the unit is learned",
      setWhenModule: "open when the module is learned",
      // the details of a topic
      status: "Status", ready: "Ready to learn", lessonStopped: "The lesson was stopped and comes back later",
      lockedMissing: function (list) { return "Locked. Still to learn: " + list; },
      nextReview: "Next review", noReviewPlaced: "None: marked by the placement test",
      reviewLevel: function (when, level) { return when + ", level " + level; },
      needs: "Needs", needsNothing: "Nothing. It is one of the starting points of the course",
      alsoExercises: "Practising it also reviews",
      shareOfReview: function (name, weight) { return name + " (" + weight + " of a review)"; },
      lessonParts: "Parts of the lesson",

      // ---- the graph of the course ----
      graphTitle: "Course graph", learning: "Learning", stillLocked: "Still locked",
      graphLearned: function (n, of) { return "<b>" + n + "</b> of " + of + " learned"; },
      graphLearning: function (n) { return "<b>" + n + "</b> learning"; },
      graphOpen: function (n) { return "<b>" + n + "</b> available"; },
      zoom: "Zoom", zoomOut: "Zoom out", zoomIn: "Zoom in", seeAll: "See all",
      graphHint: "Tap a topic to see its name, what comes before it and what it opens. Zoom in with the + button to read every name.",

      // ---- a lesson ----
      aboutMinutes: function (minutes) { return "About " + minutes + " minutes"; },
      startLesson: "Start the lesson", practice: "Practise", seeExample: "See the worked example again",
      partOf: function (a, n) { return "Part " + a + " of " + n; },
      partQuestion: function (part, n) { return "Part " + part + ", question " + n; },
      inARow: function (need) { return need + " in a row to move on"; },
      stepPassed: "Two in a row. This part is done.", lessonPassed: "Two in a row. The lesson is done.",
      goToPart: function (n) { return "Go to part " + n; },
      oneMore: "One more right answer in a row finishes this part.",
      seeSolutionNext: "Read the solution. The next question is of the same kind.",
      lessonDone: "Lesson done",
      stepFailedTitle: "This part is not firm yet",
      stepFailedText: function (title) { return "You did not get two right in a row on “" + title + "”. That is normal. The lesson comes back tomorrow, from this part."; },
      willReview: function (names) { return "Before that, you will review: " + names + "."; },

      // ---- a review ----
      reviewDone: "Review done",
      nextReviewIs: function (when) { return "Next review: " + when + "."; },
      noMoreReviews: "This topic came from the placement test and has no other reviews set.",
      reviewQuestion: function (n) { return "Review, question " + n; },
      rightOnes: "right",
      reviewPassed: "Three right. The review is done.",
      rightLeft: function (n) { return n + " more right " + s(n, "answer", "answers") + " to go."; },
      reviewFailedTitle: "This review did not pass",
      reviewBackToLesson: function (title) { return "“" + title + "” had been marked as learned by the placement test. As the review did not pass, it is a lesson again, and you will find it in your tasks."; },
      reviewTomorrow: function (title) { return "“" + title + "” comes back tomorrow for another try."; },

      // ---- the placement test ----
      // how long the test gets for someone who knows nearly everything; a course may give its own number in `words`
      placementMany: "answers many more",
      placementIntro: function (topics, many, xp) {
        return [
          "The test does not ask about all " + topics + " topics: each answer settles several at once. The more you know, the more questions it has. A beginner answers a few, and someone who knows nearly everything " + many + ". You can stop whenever you like, and whatever is left unsettled becomes lessons.",
          "No clock, no worked examples and no solutions. Each right answer is worth " + xp + " XP.",
          "You can leave and carry on later, even on another day: the test is kept at the question where you stopped.",
          "A topic counts as learned when you get both of its questions right. The topics that come before it on the map count too, with no question asked.",
          "If you get one wrong, or choose \"I don't know\", the test leaves aside that topic and the ones that depend on it. They stay as lessons.",
          "If you do not know, choose \"I don't know\". Guessing makes you skip lessons you need.",
          "What the test marks as learned does not come back in reviews, and the mixed problems of a module it marked whole are not offered: the course takes it that you know it. If a later mistake of yours points to one of those topics, it comes back in one review. If that review does not pass, the topic becomes a lesson."
        ];
      },
      startTest: "Start the test", dontKnow: "I don't know",
      topicsDecided: function (n, of) { return n + " of " + of + " topics settled"; },
      placementQuestion: function (n) { return "Placement, question " + n; },
      stopTest: "Stop the test here",
      stopTestText: "The topics the test has not settled yet stay as lessons. What you already got right still counts.",
      stopAndSee: "Stop and see the result",
      placementDone: "Placement done",
      youKnow: function (n, of) { return "You already know " + n + " of " + of + " topics"; },
      fromStart: "You start from the beginning of the course",
      learnedPerUnit: "Topics learned in each unit:",
      noReviewsForThem: "They are left out of the reviews, and the mixed problems of a module marked whole are not offered: the course takes it that you know them.",
      firstLesson: function (title) { return "Your first lesson: " + title + "."; },

      // ---- the study timer ----
      timerStart: "Start the study timer:", timerPause: "Pause the study timer:", timerAgain: "Study timer done. Start again:",
      timerDone: function (min) { return min + " min"; },
      timerReset: "Reset",

      // ---- the log ----
      logTitle: "Log", logTitleOf: function (name) { return name + ": log"; },
      logWhose: "Whose log", logYou: "You", studentN: function (n) { return "Student " + n; }, logFromCode: "Opened from a code",
      shortDate: function (d, month, year) { return month.slice(0, 3) + " " + d + (year ? ", " + year : ""); },
      logStudyDays: function (n) { return "<b>" + n + "</b> " + s(n, "day of study", "days of study"); },
      logTimed: function (h, min) { return "<b>" + (h ? h + " h " : "") + min + " min</b> on the timer"; },
      logLast: function (when) { return "Last activity: " + when + "."; },
      logPlaceNone: "Placement test: not taken.",
      logPlaceRunning: function (q, n, of) { return "Placement test: under way, with " + q + " " + s(q, "question", "questions") + " answered and " + n + " of " + of + " topics settled."; },
      logPlaceDone: function (when, n) { return "Placement test: taken" + (when ? " on " + when : "") + ", with " + n + " " + s(n, "topic", "topics") + " marked as learned."; },
      logShared: "The person who shared this course with you can see this log.",
      logUnits: "By unit", logUnit: "Unit", logLearnedCol: "Learned", logByTest: "By the test",
      logByDay: "By day", logDay: "Day", logRight: "Right", logDid: "What was done", logNoDays: "Nothing recorded yet.",
      // h: what was done on one day, as kept by the engine (see S.hist in engine.js)
      logParts: function (h) {
        var out = [];
        function add(n, one, many) { if (n) out.push(n + " " + s(n, one, many)); }
        if (h[7]) out.push(Math.max(1, Math.round(h[7] / 60)) + " min on the timer");
        add(h[6], "test question", "test questions");
        add(h[2], "lesson", "lessons"); add(h[3], "review", "reviews"); add(h[4], "quiz", "quizzes");
        add(h[5], "set of mixed problems", "sets of mixed problems");
        return out.join(", ");
      },
      logWrong: "Wrong answers", logWrongNone: "No wrong answer recorded.",
      logWrongShown: function (n, of) { return n === of ? (of === 1 ? "1 answer, with the question, what was chosen and the solution." : "The latest " + of + ", each with the question, what was chosen and the solution.") : "The latest " + n + " of " + of + ", each with the question, what was chosen and the solution."; },
      logShowAll: function (n) { return "Show all " + n; },
      logChose: function (letter) { return "chose " + letter; }, logDontKnow: "answered “I don't know”",
      logOwnerHint: "The log of someone who studies from your link shows up here when they open the page with permission to write data to it. Someone without that permission can send the log as a code.",
      logRefresh: "Refresh the list of students",
      logCodeTitle: "Send or open a log by code",
      logCodeSend: "To show this log to someone else, make the code, copy it and send it to them. They paste it in this same tab, on their page.",
      logCodeMake: "Make the code", logCodeCopy: "Copy", logCodeCopied: "Copied.", logCodeLabel: "Code of this log",
      logCodeOpenText: "To see someone else's log, paste the code they sent here.",
      logCodeInLabel: "Code received", logCodeOpen: "Open the log", logCodeBad: "This code is not a log of this course.",

      // ---- quizzes and mixed problems ----
      quizIntro: function (n, minutes) {
        return [
          n + " questions, one at a time. There is no going back.",
          "Time: " + minutes + " minutes.",
          "No worked examples and no solutions during the quiz. The solutions come at the end.",
          "A wrong answer marks a review of that topic for today."
        ];
      },
      startQuiz: "Start the quiz",
      // why a mixed problem is different from a lesson question; a course may say more in its `words`
      mixedFind: "Each question uses two or more topics you have learned, and does not say which. Finding the way is part of the question.",
      setIntro: function (n, minutes, pass, ofModule, find) {
        return [
          n + " questions, one at a time. There is no going back.",
          "Time: " + minutes + " minutes.",
          find,
          "No worked examples and no solutions during the questions. The solutions come at the end.",
          "With " + pass + " or more right, the mixed problems of the " + (ofModule ? "module" : "unit") + " are done. With fewer, they come back tomorrow with other questions.",
          "A wrong answer marks for today a review of the topics the question uses."
        ];
      },
      start: "Start",
      namedQuestion: function (name, n) { return name + ", question " + n; },
      confirmNext: "Check and go on", confirmEnd: "Check and finish",
      noAnswer: "no answer", quizDone: "Quiz done", mixedDone: "Mixed problems done",
      rightOf: function (right, n) { return right + " of " + n + " questions right"; },
      setNeed: function (need) { return "It takes " + need + " right to finish. The mixed problems come back tomorrow, with other questions."; },
      reviewMarked: function (names) { return "Review marked for today: " + names + "."; }
    },

    fig: {
      step: function (n) { return "Step " + n + "."; },
      // number line: the texts arrive as written numbers; null means "goes on past the arrow"
      // ticks: { gap, between } when only some ticks carry a number: what the eye sees, not the value of a tick
      numberLine: function (from, to, said, ticks) {
        return "Number line from " + from + " to " + to +
          (ticks ? ", numbers written every " + ticks.gap + ", with " + ticks.between + (ticks.between === 1 ? " tick without a number" : " ticks without a number") + " between one number and the next" : "") +
          (said.length ? ", with " + said.join(", ") : "");
      },
      range: function (from, to, open) {
        return "a painted stretch " + (from == null ? "up to " + to : to == null ? "from " + from + " on" : "from " + from + " to " + to) +
          (open ? ", not including the end" : ", including the end");
      },
      mark: function (label, at) { return (label ? label + " at " : "a point at ") + at; },
      dots: function (list) { return "one dot for each value: " + list; },
      pin: function (label, at) { return (label || "a support") + " at " + at; },
      // charts
      barChart: "Bar chart", columnChart: "Column chart", lineChart: "Line chart", pieChart: "Pie chart",
      axis: function (name) { return "Axis: " + name; },
      // b: { label, wholes, parts, used, groups: [{ n, name, off }] or null, each, total }
      strip: function (b) {
        return (b.label != null ? b.label + ": " : "") + (b.wholes > 1 ? b.wholes + " strips of " + b.parts + " equal parts" : "a strip of " + b.parts + " equal parts") +
          (b.groups ? ", " + b.groups.map(function (g) { return g.n + s(g.n, " part", " parts") + (g.name != null ? " " + g.name : g.off ? " not painted" : " painted"); }).join(", ") :
            ", " + b.used + " painted") +
          (b.each != null ? ", each part " + b.each : "") + (b.total != null ? ", the whole strip " + b.total : "");
      },
      // g: { dots, total, cols, groups: [{ n, name }], labels: [..] or null }
      grid: function (g) {
        return (g.dots ? "A group of " + g.total + " objects" : "A grid of " + g.total + " equal squares, " + g.cols + " in a row") + ": " +
          g.groups.map(function (x) { return x.n + (x.name != null ? " " + x.name : " painted"); }).join(", ") +
          (g.labels ? ". Written in them, in order: " + g.labels.join(", ") : "");
      },
      // r: { wl, hl, grid: [columns, rows] or null, inside }
      rect: function (r) {
        if (r.split) return "A rectangle" + (r.hl != null ? " with height " + r.hl : "") + ", its base cut into " + r.split.length + " parts: " +
          r.split.map(function (n, j) { var w = Array.isArray(r.wl) ? r.wl[j] : null, i = Array.isArray(r.inside) ? r.inside[j] : null; return (w || n) + (i ? " (inside: " + i + ")" : ""); }).join("; ") +
          (r.wl != null && !Array.isArray(r.wl) ? ". Whole base: " + r.wl : "") + (r.inside != null && !Array.isArray(r.inside) ? ". Inside: " + r.inside : "");
        return "A rectangle" + (r.wl != null ? " with base " + r.wl : "") + (r.hl != null ? (r.wl != null ? " and" : " with") + " height " + r.hl : "") +
          (r.grid ? ", cut into " + r.grid[0] + " columns and " + r.grid[1] + " rows of squares" : "") + (r.inside != null ? ". Inside: " + r.inside : "");
      },
      // b: { al, bl, cl, cubes, a, b, c }
      block: function (b) {
        return "A rectangular block" + (b.al != null ? ", width " + b.al : "") + (b.bl != null ? ", depth " + b.bl : "") + (b.cl != null ? ", height " + b.cl : "") +
          (b.cubes ? ", cut into cubes: " + b.a + " across, " + b.b + " deep and " + b.c + " high" : "");
      },
      // levels: [{ head, names: [..] }]
      tree: function (levels, leaves) {
        return "A tree of choices. " + levels.map(function (l) { return (l.head != null ? l.head + ": " : "") + l.names.join(", "); }).join(". ") + ". In all, " + leaves + " paths.";
      },
      // a sum set out in columns. c: { op, nums: [written numbers], result: written or null, part: digits found so far or null }
      column: function (c) {
        var word = { "+": " plus ", "−": " minus ", "×": " times " }[c.op];
        return "Written sum: " + c.nums.join(word) + (c.result != null ? ", result " + c.result : c.part != null ? ", partly done: last digits " + c.part : ", not yet worked out");
      },
      // a polygon. p: { sides: [{ way, label, from, to }], corners: [{ name, angle, right }], extra: [{ label, right, way, from, to }] (from, to: a corner name, a corner number, or null), inside }
      // way: "right", "left", "up", "down" or "slanted", the direction the side is drawn in
      polygon: function (p) {
        var n = p.sides.length, kind = n === 3 ? "A triangle" : n === 4 ? "A four-sided figure" : "A polygon with " + n + " sides";
        var way = { right: "going right", left: "going left", up: "going up", down: "going down", slanted: "slanted" };
        var sides = p.sides.map(function (s, i) { return (s.from != null && s.to != null ? s.from + s.to : "side " + (i + 1)) + " " + way[s.way] + (s.label != null ? ", " + s.label : ", no measure written"); }).join("; ");
        var corners = p.corners.map(function (c, i) { return c.right || c.angle != null ? (c.name != null ? "at " + c.name : "at corner " + (i + 1)) + ", " + (c.right ? "a right angle" + (c.angle != null ? " (" + c.angle + ")" : "") : c.angle) : null; }).filter(Boolean).join("; ");
        function at(c) { return typeof c === "number" ? "corner " + c : c; }
        var extra = p.extra.map(function (e) { return "a dashed line " + way[e.way] + (e.from != null ? ", from " + at(e.from) : "") + (e.to != null ? ", to " + at(e.to) : "") + (e.label != null ? ", " + e.label : "") + (e.right ? ", meeting a side at a right angle" : ""); }).join("; ");
        return kind + ". Sides, in order from the first corner: " + sides + "." + (corners ? " Marked angles: " + corners + "." : "") + (extra ? " Also drawn: " + extra + "." : "") + (p.inside != null ? " In the middle: " + p.inside + "." : "");
      },
      // rays from one point. a: { rays: [degrees], names, vertex, angles: [{ from, to, label, right }], lines: [[i, j]] } (rays counted from 1)
      angles: function (a) {
        function ray(i) { return a.names && a.names[i - 1] != null ? "ray " + a.names[i - 1] : "ray " + i; }
        return a.rays.length + " rays leave one point" + (a.vertex != null ? " " + a.vertex : "") + ", numbered counter-clockwise." +
          a.lines.map(function (l) { return " " + ray(l[0]) + " and " + ray(l[1]) + " make a straight line."; }).join("") +
          a.angles.map(function (x) { return " Angle from " + ray(x.from) + " to " + ray(x.to) + ": " + (x.right ? "a right angle" + (x.label ? " (" + x.label + ")" : "") : x.label) + "."; }).join("");
      },
      // two parallel lines and a line that cuts them. p: { names: [upper, lower, cutting], angles: [{ n: 1 to 8, label }] }
      parallels: function (p) {
        var where = ["above the parallel, left of the cutting line", "above the parallel, right of the cutting line", "below the parallel, left of the cutting line", "below the parallel, right of the cutting line"];
        return "Two parallel lines" + (p.names[0] != null && p.names[1] != null ? ", " + p.names[0] + " above and " + p.names[1] + " below" : "") + ", cut by a third line" + (p.names[2] != null ? " " + p.names[2] : "") + "." +
          p.angles.map(function (x) { return " At the " + (x.n <= 4 ? "upper" : "lower") + " crossing, " + where[(x.n - 1) % 4] + ": " + x.label + "."; }).join("");
      },
      // c: { part: 1, 0.5 or 0.25, r, d, center }
      circle: function (c) {
        return (c.part === 0.5 ? "Half a circle" : c.part === 0.25 ? "A quarter of a circle" : "A circle") + (c.center != null ? " with centre " + c.center : "") + (c.r != null ? ", radius: " + c.r : "") + (c.d != null ? ", diameter: " + c.d : "");
      },
      // c: { r, d, h }
      cylinder: function (c) {
        return "A cylinder standing up" + (c.r != null ? ", radius of the base: " + c.r : "") + (c.d != null ? ", diameter of the base: " + c.d : "") + (c.h != null ? ", height: " + c.h : "");
      },
      // circles that overlap. v: { names: [2 or 3], regions: { a, b, c, ab, ac, bc, abc, out }, box }
      venn: function (v) {
        var N = v.names, R = v.regions, out = [], three = N.length === 3;
        function add(key, text) { if (R[key] != null) out.push(text + ": " + R[key]); }
        add("a", "only " + N[0]); add("b", "only " + N[1]); if (three) add("c", "only " + N[2]);
        add("ab", N[0] + " and " + N[1] + (three ? ", not " + N[2] : ""));
        if (three) { add("ac", N[0] + " and " + N[2] + ", not " + N[1]); add("bc", N[1] + " and " + N[2] + ", not " + N[0]); add("abc", "all three"); }
        add("out", three ? "outside all three" : "outside both");
        return "A diagram of " + (three ? "three" : "two") + " circles that overlap: " + N.join(", ") + (v.box ? ", inside a rectangle" : "") + "." + (out.length ? " In each region: " + out.join("; ") + "." : "");
      },
      // how groups stand to each other. e: { rel, names, dot: { at, name } or null }
      euler: function (e) {
        var N = e.names, t = {
          "in": "the group " + N[0] + " is wholly inside the group " + N[1],
          cross: "the groups " + N[0] + " and " + N[1] + " overlap: they share a part and each has a part outside the other",
          apart: "the groups " + N[0] + " and " + N[1] + " are apart, with nothing in common",
          chain: "the group " + N[0] + " is wholly inside the group " + N[1] + ", and the group " + N[1] + " is wholly inside the group " + N[2],
          "in-apart": "the group " + N[0] + " is wholly inside the group " + N[1] + ", and the group " + N[2] + " is apart from both",
          "two-in": "the groups " + N[0] + " and " + N[1] + " are apart from each other, and both are inside the group " + N[2] }[e.rel];
        var where = { a: "inside " + N[0], b: e.rel === "apart" ? "inside " + N[1] : "inside " + N[1] + " and outside " + N[0], ab: "in the part they share", out: "outside both" };
        return "A diagram of groups: " + t + "." + (e.dot ? " A point" + (e.dot.name != null ? ", " + e.dot.name + "," : "") + " is " + where[e.dot.at] + "." : "");
      },
      // a row of figures. list: [{ kind: a figure name, "text", "unknown" or "gap", on, text, label }]
      shapes: function (list) {
        var names = { tri: "triangle", sq: "square", circ: "circle", pent: "pentagon", hex: "hexagon", star: "star", diam: "diamond", cross: "cross", up: "arrow pointing up", right: "arrow pointing right", down: "arrow pointing down", left: "arrow pointing left",
          ne: "arrow pointing up and right", se: "arrow pointing down and right", sw: "arrow pointing down and left", nw: "arrow pointing up and left" };
        return "A sequence of figures, in order: " + list.map(function (x) {
          var t = x.kind === "gap" ? "figures not shown" : x.kind === "unknown" ? "the figure to be found" : x.kind === "text" ? x.text : (x.on ? "painted " : "white ") + names[x.kind];
          return (x.label != null ? x.label + ": " : "") + t;
        }).join("; ") + ".";
      },
      // figures made of small squares. figs: [{ label, rows: ["x.", "xx"] }]: "x" painted square, "o" white square, "@" ball, "." nothing
      tiles: function (figs) {
        var w = { x: "painted", o: "white", "@": "ball", ".": "empty" };
        return "Figures made of small squares, side by side. " + figs.map(function (f, k) {
          return (f.label != null ? f.label : "Figure " + (k + 1)) + ": " + f.rows.map(function (r, j) { return "row " + (j + 1) + ": " + r.split("").map(function (ch) { return w[ch] || "empty"; }).join(", "); }).join("; ");
        }).join(". ") + ".";
      },
      // a long division. d: { a, b, quotient: written, its first digits or null, rest: written or null, whole }
      division: function (d) {
        return "Long division: " + d.a + " divided by " + d.b + (d.whole ? ", quotient " + d.quotient + ", remainder " + d.rest : d.quotient != null ? ", partly done: first digits of the quotient " + d.quotient : ", not yet worked out");
      }
    }
  };
})(typeof MA !== "undefined" ? MA : global.MA);
