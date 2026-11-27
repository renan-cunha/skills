// Test only, put into a copy of the offline page by walk.sh: clicks through the page the way
// a student would (tabs, units, graph, placement test, lessons, reviews, quiz, mixed sets) and
// keeps what every screen shows. A script error or a button that is not there ends the walk
// and is reported.
window.addEventListener("load", function () {
  setTimeout(function () {
    var mode = location.hash.slice(1) || "fresh", snaps = [], E = MA.engine, KEY = window.__KEY, err = null;
    function q(s) { return document.querySelector(s); }
    function qa(s) { return [].slice.call(document.querySelectorAll(s)); }
    function saved() { return JSON.parse(localStorage.getItem(KEY)); }
    function snap(name) {
      var tm = q("#timer"); if (tm) tm.textContent = "";
      // the time of the last activity and the code that carries it change from run to run
      tm = q("#log-last"); if (tm) tm.textContent = "";
      tm = q("#code-out"); if (tm) tm.textContent = "";
      snaps.push("=== " + name + "\n" + q("header.bar").innerHTML + "\n" + q("#app").innerHTML);
    }
    function click(sel) { var el = typeof sel === "string" ? q(sel) : sel; if (!el) throw new Error("nothing to click: " + sel); el.click(); }
    function curQ() { var k = saved().task; return k.type === "lesson" ? k.order[k.qi] : k.type === "placement" ? k.qid : k.qs[k.qi]; }
    function answer(right) { var a = E.getQ(curQ()).q.ans; click("#opt-" + (right ? a : (a + 1) % 5)); click('[data-act="confirm"]'); }
    // plays the open task to its end; `pat(i)` says whether answer i is right
    function play(tag, pat, dunnoAfter) {
      var i = 0, guard = 0;
      while (guard++ < 400) {
        var k = saved().task;
        if (!k || saved().view !== "task") break;
        snap(tag + " " + k.type + "/" + k.screen + " #" + guard);
        if (k.screen === "intro") click(k.type === "lesson" ? '[data-act="begin"]' : k.type === "placement" ? '[data-act="place-go"]' : '[data-act="quiz-go"]');
        else if (k.screen === "example") click('[data-act="practice"]');
        else if (k.screen === "question") {
          if (k.type === "placement" && dunnoAfter != null && i >= dunnoAfter) { click(i > dunnoAfter + 6 && q('[data-act="place-stop"]') ? '[data-act="place-stop"]' : '[data-act="dunno"]'); i++; }
          else answer(pat(i++));
        }
        else if (k.screen === "feedback") click('[data-act="next"]');
        else click('[data-act="end"]');
      }
    }
    function tabs() {
      click('[data-tab="units"]'); snap("units tab");
      var n = qa("button.unit").length;
      for (var u = 0; u < n; u++) {
        click(qa("button.unit")[u]); snap("unit " + u);
        var nodes = qa(".tnode"); click(nodes[nodes.length - 1]); snap("unit " + u + " picked last");
        click(qa(".tnode")[0]); snap("unit " + u + " picked first");
        click('[data-act="tab"][data-tab="units"]');
      }
      click('[data-tab="graph"]'); snap("graph");
      click('[data-gzoom="1"]'); snap("graph z1");
      if (!q('[data-gzoom="1"]').disabled) { click('[data-gzoom="1"]'); snap("graph z2"); }
      var gn = qa("[data-gnode]"); click(gn[Math.floor(gn.length / 2)]); snap("graph picked");
      click('[data-gzoom="0"]'); snap("graph all");
      // the log: the student's own, its wrong answers opened, then sent and opened as a code
      click('[data-tab="log"]'); snap("log");
      if (q('[data-act="log-all"]')) { click('[data-act="log-all"]'); snap("log all"); }
      click('[data-act="log-code"]');
      var code = q("#code-out").value;
      snap("log code");
      q("#code-in").value = "not a code"; click('[data-act="log-open"]');
      if (!q("#code-bad").textContent) throw new Error("a bad code was not refused");
      q("#code-in").value = code; click('[data-act="log-open"]'); snap("log from code");
      if (qa(".who .chip").length !== 2) throw new Error("the log opened from a code is not offered");
      click('.who [data-who="me"]');
      // the study timer: started and put back at once, so no time is recorded
      click("#pomo-go"); if (!/is-running/.test(q("#pomo").className)) throw new Error("the timer did not start");
      click("#pomo-go"); if (!/is-paused/.test(q("#pomo").className)) throw new Error("the timer did not stop");
      click("#pomo-x"); if (!/is-idle/.test(q("#pomo").className)) throw new Error("the timer was not put back");
      click('[data-tab="home"]');
    }
    try {
      snap("home");
      if (mode === "fresh") {
        tabs();
        var cards = qa(".tasks button.task"); click(cards[cards.length - 1]);
        play("placement", function () { return true; }, 5);
        snap("home after placement");
        // in a very small course the test can mark every topic, and nothing is left to do
        if (qa(".tasks button.task").length) {
          click(qa(".tasks button.task")[0]);
          play("first", function (i) { return i % 3 !== 1; });
          snap("home after first");
        }
      } else if (mode === "seed" || mode === "alldone") {
        tabs();
        for (var r = 0; r < 7; r++) {
          var c = qa(".tasks button.task"); if (!c.length) break;
          click(c[0]); play("round" + r, function () { return true; }); snap("home after round " + r);
        }
      } else if (mode === "seedfail") {
        for (var r2 = 0; r2 < 6; r2++) {
          var c2 = qa(".tasks button.task"); if (!c2.length) break;
          click(c2[r2 % 2 ? c2.length - 1 : 0]); play("fail" + r2, function () { return false; }); snap("home after fail " + r2);
        }
        tabs();
      } else if (mode === "sets") {
        for (var r4 = 0; r4 < 4; r4++) {
          var c4 = qa(".tasks button.task"); if (!c4.length) break;
          click(c4[0]); play("set" + r4, function (i) { return r4 % 2 === 0 ? i !== 1 : false; }); snap("home after set " + r4);
        }
        tabs();
      } else if (mode === "going") {
        // leave tasks half done and look at the first screen
        var c3 = qa(".tasks button.task"); click(c3[c3.length - 1]); snap("lesson opened"); click("#home"); snap("home with a lesson going");
        click('[data-act="resume"]'); play("resume", function (i) { return i % 2 === 0; }); snap("home after resume");
        var quiz = qa(".tasks button.task").filter(function (b) { return /XP/.test(b.textContent); })[0];
        click(quiz); var k = saved().task; snap("opened " + k.type);
        if (k.screen === "intro" && k.type !== "lesson") { click('[data-act="quiz-go"]'); click("#home"); snap("home with the clock running"); }
      }
    } catch (e) { err = String(e && e.stack || e); }
    var pre = document.createElement("pre");
    pre.id = "probe"; pre.style.display = "none";
    pre.textContent = JSON.stringify({ errors: window.__errs, error: err, n: snaps.length, snaps: snaps });
    document.body.appendChild(pre);
  }, 500);
});
