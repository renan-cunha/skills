/* Checks saving between devices: two simulated devices and a stand-in server. It runs the
   code of a built page, so build the course first.
   Run:  node check-sync.js <out folder of build.js>      Exit code 1 if a case fails. */
if (!process.argv[2]) { console.error("usage: node check-sync.js <out folder of build.js>"); process.exit(2); }
const dir = require("path").resolve(process.argv[2]);
global.MA = require(dir + "/lib.js");
require("fs").readFileSync(dir + "/index.html", "utf8").match(/<script src="[^"]+\.js">/g).map(t => t.slice(13, -2))
  .filter(f => f !== "lib.js" && f !== "app.js").forEach(f => require(dir + "/" + f));
const E = MA.engine, assert = require("assert");
const wait = ms => new Promise(r => setTimeout(r, ms));
let clock = 1000;

function server(withLive) {
  const sv = { doc: undefined, subs: [], fail: false, hang: false, gets: 0, sets: 0 };
  sv.ref = () => {
    const r = {
      get() { sv.gets++; if (sv.hang) return new Promise(() => {}); if (sv.fail) return Promise.reject(new Error("offline"));
        const d = sv.doc && JSON.parse(JSON.stringify(sv.doc)); return Promise.resolve({ data: () => d }); },
      set(d) { sv.sets++; if (sv.hang) return new Promise(() => {}); if (sv.fail) return Promise.reject(new Error("offline"));
        sv.doc = JSON.parse(JSON.stringify(d)); const c = sv.doc;
        sv.subs.forEach(f => setTimeout(() => f({ data: () => JSON.parse(JSON.stringify(c)) }), 1)); return Promise.resolve(); }
    };
    if (withLive) r.onSnapshot = f => { sv.subs.push(f); if (sv.doc) { const c = sv.doc; setTimeout(() => f({ data: () => JSON.parse(JSON.stringify(c)) }), 1); } return () => {}; };
    return r;
  };
  return sv;
}
// one browser: mirrors persist/adopt/start of app.js
function device(sv, name, mem) {
  mem = mem || {};
  const KEY = "k";
  const store = { getItem: k => (k in mem ? mem[k] : null), setItem: (k, v) => { mem[k] = v; } };
  const d = { name, mem, adopted: 0 };
  const body = () => JSON.stringify(d.S, (k, v) => (k === "rev" || k === "at" ? undefined : v));
  let last;
  d.S = mem[KEY] ? JSON.parse(mem[KEY]) : E.fresh();
  last = body();
  d.link = MA.sync({ key: KEY, store, valid: E.valid, get: () => d.S, delay: 5, limit: 60,
    adopt: s => { d.S = s; last = body(); store.setItem(KEY, JSON.stringify(d.S)); d.adopted++; } });
  d.persist = () => { const b = body(); if (b === last) return; last = b; d.S.rev = (d.S.rev || 0) + 1; d.S.at = ++clock; store.setItem(KEY, JSON.stringify(d.S)); d.link.changed(); };
  d.answer = (n = 1, xp = 0) => { for (let i = 0; i < n; i++) { const q = "aumento.0." + (i % 5); const x = d.S.seen[q] || [0, 0, 0]; d.S.seen[q] = [x[0] + 1, 1, 1]; } d.S.xp += xp; d.persist(); };
  d.open = () => d.link.connect(sv.ref());
  d.ans = () => Object.values(d.S.seen).reduce((a, x) => a + x[0], 0);
  return d;
}
const tests = [];
const T = (name, f) => tests.push([name, f]);

T("1 work on A, then open B: B gets A's progress", async () => {
  const sv = server(false), A = device(sv, "A"), B = device(sv, "B");
  A.open(); await wait(20); assert.equal(sv.sets, 0, "fresh device writes nothing");
  A.answer(4, 10); await wait(30);
  assert.equal(A.link.status(), "saved");
  B.open(); await wait(20);
  assert.equal(B.ans(), 4); assert.equal(B.S.xp, 10); assert.equal(B.adopted, 1);
});
T("2 B moves on, A's open tab comes back into view: A takes B's progress", async () => {
  const sv = server(false), A = device(sv, "A"), B = device(sv, "B");
  A.open(); A.answer(4, 10); await wait(30);
  B.open(); await wait(20); B.answer(6, 12); await wait(30);
  assert.equal(A.ans(), 4);
  A.link.pull(); await wait(20);
  assert.equal(A.ans(), 10); assert.equal(A.S.xp, 22);
});
T("3 stale tab used without any refresh: it does not overwrite the newer record", async () => {
  const sv = server(false), A = device(sv, "A"), B = device(sv, "B");
  A.open(); A.answer(4, 10); await wait(30);
  B.open(); await wait(20); B.answer(6, 12); await wait(30);
  A.answer(1, 0); await wait(30);            // click on the stale screen
  assert.equal(A.ans(), 10, "A took B's state"); assert.equal(A.S.xp, 22);
  assert.equal(JSON.parse(sv.doc.state).xp, 22, "server still holds B's record");
});
T("4 old rule would lose this: reset on A reaches B", async () => {
  const sv = server(false), A = device(sv, "A"), B = device(sv, "B");
  A.open(); A.answer(4, 10); await wait(30); B.open(); await wait(20);
  A.S = E.fresh(); A.persist(); await wait(30);
  B.link.pull(); await wait(20);
  assert.equal(B.ans(), 0); assert.equal(B.S.xp, 0);
});
T("5 offline: changes wait, then go up; nothing lost", async () => {
  const sv = server(false), A = device(sv, "A");
  A.open(); await wait(20); sv.fail = true;
  A.answer(3, 10); await wait(30);
  assert.equal(A.link.status(), "failed"); assert.equal(sv.doc, undefined);
  assert.equal(JSON.parse(A.mem["k-sync"]).dirty, true);
  sv.fail = false; A.link.pull(); await wait(30);
  assert.equal(JSON.parse(sv.doc.state).xp, 10); assert.equal(A.link.status(), "saved");
});
T("6 closed before the write went out, reopened later while the other device did more", async () => {
  const sv = server(false), A = device(sv, "A"), B = device(sv, "B");
  A.open(); A.answer(4, 10); await wait(30);
  sv.fail = true; A.answer(1, 0); await wait(30); sv.fail = false;   // A's last answer never reached the server
  B.open(); await wait(20); B.answer(8, 12); await wait(30);
  const A2 = device(sv, "A2", A.mem); A2.open(); await wait(30);     // A reopened: same browser storage
  assert.equal(A2.ans(), 12, "B had more work, B's record wins"); assert.equal(JSON.parse(sv.doc.state).xp, 22);
});
T("7 same, but the unsent device did more: its record wins and goes up", async () => {
  const sv = server(false), A = device(sv, "A"), B = device(sv, "B");
  A.open(); A.answer(4, 10); await wait(30);
  sv.fail = true; A.answer(9, 15); await wait(30); sv.fail = false;
  B.open(); await wait(20); B.answer(1, 0); await wait(30);
  const A2 = device(sv, "A2", A.mem); A2.open(); await wait(30);
  assert.equal(A2.ans(), 13); assert.equal(JSON.parse(sv.doc.state).xp, 25);
  B.link.pull(); await wait(20); assert.equal(B.ans(), 13);
});
T("8 record written by the page as first published (no token), device with progress and no sync note", async () => {
  const sv = server(false), A = device(sv, "A");
  A.answer(5, 10);                                          // not connected: browser only
  const old = JSON.parse(A.mem.k); delete A.mem["k-sync"];
  sv.doc = { rev: old.rev, at: old.at, state: JSON.stringify(old) };   // same state on the server, old format
  const A2 = device(sv, "A2", A.mem); A2.open(); await wait(30);
  assert.equal(A2.ans(), 5); assert.equal(sv.sets, 0, "equal states: nothing to write");
  const B = device(sv, "B"); B.open(); await wait(20); assert.equal(B.ans(), 5, "new device reads the old-format record");
  B.answer(2, 0); await wait(30); assert.ok(sv.doc.tok);
  A2.link.pull(); await wait(20); assert.equal(A2.ans(), 7);
});
T("9 server never answers: the round is given up and a later one works", async () => {
  const sv = server(false), A = device(sv, "A");
  sv.hang = true; A.open(); A.answer(2, 0); await wait(200);
  assert.equal(A.link.status(), "failed"); const g = sv.gets; await wait(150); assert.equal(sv.gets, g, "no retry loop while the server is silent");
  sv.hang = false; A.link.pull(); await wait(40);
  assert.equal(JSON.parse(sv.doc.state).seen["aumento.0.0"][0], 1); assert.equal(A.link.status(), "saved");
});
T("10 live updates, when the server offers them: the idle tab follows without any event", async () => {
  const sv = server(true), A = device(sv, "A"), B = device(sv, "B");
  A.open(); A.answer(4, 10); await wait(30); B.open(); await wait(20);
  assert.equal(B.ans(), 4);
  B.answer(3, 0); await wait(30);
  assert.equal(A.ans(), 7, "A followed B live");
  A.answer(1, 5); await wait(30); assert.equal(B.ans(), 8); assert.equal(B.S.xp, 15);
  const sets = sv.sets; await wait(40); assert.equal(sv.sets, sets, "no echo writes");
});
T("11 many quick changes become few writes, and the last one is on the server", async () => {
  const sv = server(true), A = device(sv, "A");
  A.open(); await wait(10);
  for (let i = 0; i < 30; i++) { A.answer(1, 1); await wait(1); }
  await wait(60);
  assert.equal(JSON.parse(sv.doc.state).xp, 30); assert.ok(sv.sets <= 12, "sets " + sv.sets);
  assert.equal(JSON.parse(A.mem["k-sync"]).dirty, false);
});
T("12 leaving the page writes at once", async () => {
  const sv = server(false), A = device(sv, "A");
  A.open(); await wait(10);
  A.answer(1, 0); A.link.flush(); await wait(3);
  assert.equal(sv.sets, 1);
});
(async () => {
  let bad = 0;
  for (const [n, f] of tests) { try { await f(); console.log("ok   " + n); } catch (e) { bad++; console.log("FAIL " + n + "\n     " + e.message); } }
  console.log(bad ? bad + " failed" : "all " + tests.length + " passed"); process.exit(bad ? 1 : 0);
})();
