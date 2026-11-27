/* Keeps the student's progress in step between devices.

   The browser copy is always written first; this file only looks after the copy on the server.
   Every record written carries a random token. A device remembers the token of the record it
   last agreed with, and whether it has changes the server has not confirmed. Before every
   write it reads the server again:
     - same token: nobody else wrote, so it writes (if it has changes);
     - other token, no changes here: the other device moved on, so it takes the server's copy;
     - other token and changes here: it keeps the copy with more work done.
   It has no screen code and no direct use of the browser, so it can be run and checked in node. */
(function (MA) {
  "use strict";

  // how much work a state holds: questions answered, then points, then time of the last change
  function answers(s) {
    var n = 0, k;
    for (k in s.seen) n += (s.seen[k] && s.seen[k][0]) || 0;
    return n;
  }
  function ahead(a, b) {
    var x = answers(a), y = answers(b);
    if (x !== y) return x > y;
    if ((a.xp || 0) !== (b.xp || 0)) return (a.xp || 0) > (b.xp || 0);
    return (a.at || 0) > (b.at || 0);
  }

  /* o.key      name of the browser record
     o.store    { getItem, setItem } that never throws
     o.valid    is this a usable state?
     o.get      the current state
     o.adopt    replace the current state with this one
     o.note     called when the status changes (optional)
     o.delay    wait after a change before writing, in ms
     o.limit    give up on a round after this long, in ms */
  MA.sync = function (o) {
    var ref = null, tok = null, dirty = false, ver = 0;
    var busy = false, again = false, timer = null, seq = 0, sending = null;
    var state = "local";   // "local" | "wait" | "saving" | "saved" | "failed"
    var metaKey = o.key + "-sync", delay = o.delay == null ? 600 : o.delay, limit = o.limit || 10000;

    try {
      var m = JSON.parse(o.store.getItem(metaKey));
      if (m && typeof m === "object") { tok = m.tok || null; dirty = !!m.dirty; }
      else dirty = answers(o.get()) > 0 || (o.get().xp || 0) > 0;   // a device from before tokens
    } catch (e) { dirty = false; }

    function saveMeta() { o.store.setItem(metaKey, JSON.stringify({ tok: tok, dirty: dirty })); }
    function set(s) { if (state !== s) { state = s; if (o.note) o.note(); } }

    function read(snap) {
      var d = snap && typeof snap.data === "function" ? snap.data() : null, s = null;
      if (!d || typeof d.state !== "string") return null;
      try { s = JSON.parse(d.state); } catch (e) { return null; }
      if (!o.valid(s)) return null;
      return { tok: d.tok || "r" + (d.rev || 0), state: s };
    }
    function take(r) {
      tok = r.tok; dirty = false; saveMeta();
      o.adopt(r.state);
    }
    function write(id) {
      var s = o.get(), v = ver, t = Math.random().toString(36).slice(2) + Date.now().toString(36);
      sending = t;
      return ref.set({ tok: t, rev: s.rev || 0, at: s.at || 0, state: JSON.stringify(s) }).then(function () {
        if (sending === t) sending = null;
        if (id !== seq) return;
        tok = t;
        if (ver === v) dirty = false;
        saveMeta();
      }, function (e) { if (sending === t) sending = null; throw e; });
    }
    function round(id, wasDirty) {
      return ref.get().then(function (snap) {
        if (id !== seq) return null;
        var r = read(snap), mine = o.get();
        if (!r) return dirty || answers(mine) > 0 || (mine.xp || 0) > 0 ? write(id) : null;
        if (r.tok === tok) return dirty ? write(id) : null;
        if (!wasDirty) { take(r); return null; }
        if (ahead(mine, r.state)) return write(id);
        take(r);
        return null;
      });
    }
    function run() {
      if (!ref) return;
      if (busy) { again = true; return; }
      busy = true; again = false;
      var id = ++seq, over = false, to = null;
      function end(ok) {
        if (over) return;
        over = true; clearTimeout(to); busy = false;
        set(ok ? (dirty ? "saving" : "saved") : "failed");
        if (again) schedule(delay);
      }
      to = setTimeout(function () { seq++; end(false); }, limit);
      if (dirty) set("saving");
      var p;
      try { p = round(id, dirty); } catch (e) { p = Promise.reject(e); }
      p.then(function () { end(true); }, function () { end(false); });
    }
    function schedule(ms) {
      if (timer) clearTimeout(timer);
      timer = setTimeout(function () { timer = null; run(); }, ms);
    }
    // the server tells us the record changed while this page is open
    function live(snap) {
      var r = read(snap);
      if (!r || r.tok === tok || r.tok === sending || dirty) return;
      if (busy) { again = true; return; }
      take(r);
      set("saved");
    }

    return {
      // the state changed here
      changed: function () {
        ver++;
        if (!dirty) { dirty = true; saveMeta(); }
        if (ref) { set("saving"); schedule(delay); }
      },
      // the server record is available
      connect: function (r) {
        ref = r;
        set("wait");
        run();
        try { if (typeof ref.onSnapshot === "function") ref.onSnapshot(live, function () {}); } catch (e) { /* reading on demand still works */ }
      },
      // the page came back into view: see whether another device moved on
      pull: function () { if (ref && !busy && !timer) run(); },
      // the page is going away: write now instead of waiting
      flush: function () { if (ref && timer) { clearTimeout(timer); timer = null; run(); } },
      status: function () { return ref ? state : "local"; }
    };
  };
  MA.sync.ahead = ahead;
})(typeof MA !== "undefined" ? MA : global.MA);
