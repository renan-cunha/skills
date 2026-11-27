/* Lays out the whole course as one graph, from top to bottom, with no units or modules:
   every topic sits below the topics it needs. It needs no page, so the checks run it too.
   The steps are the usual ones for drawings in layers (Sugiyama's method):
   1. Layers. Topics go in, prerequisites first, each on the first layer under its
      prerequisites that has room (`room` topics at most; no limit when it is 0). Then a topic
      moves up or down, where there is room, while that makes its links shorter in total.
   2. A link that skips layers gets a bend point on each layer it passes.
   3. The order inside each layer follows the average place of the neighbours, sorted down
      and up a few times, with neighbours swapped where that removes crossings. The order
      with the fewest crossings is kept.
   4. Each point moves as near to its neighbours as the order and the gaps allow.
   The result is in layout units: two topics side by side are 1 apart, and layers are 1 apart. */
(function (MA) {
  "use strict";

  // the gap between two neighbours in a layer: bend points need less room than topics
  function gap(a, b) { return a.real && b.real ? 1 : a.real || b.real ? 0.45 : 0.25; }
  // how hard a link pulls its two ends into line: long links are kept as straight as possible
  function pull(a, b) { return a.real && b.real ? 1 : a.real || b.real ? 2 : 8; }

  function layoutGraph(list, room) {
    var by = {}, idx = {}, ups = {}, kids = {};
    list.forEach(function (t, i) { by[t.id] = t; idx[t.id] = i; kids[t.id] = []; });
    list.forEach(function (t) {
      ups[t.id] = t.prereqs.filter(function (p) { return by[p]; });
      ups[t.id].forEach(function (p) { kids[p].push(t.id); });
    });

    // 1. layers
    var chain = {}, L = {}, count = [];
    function longest(id) {
      if (chain[id] == null) chain[id] = ups[id].reduce(function (m, p) { return Math.max(m, longest(p) + 1); }, 0);
      return chain[id];
    }
    list.forEach(function (t) { longest(t.id); });
    function full(y) { return room > 0 && (count[y] || 0) >= room; }
    list.slice().sort(function (a, b) { return chain[a.id] - chain[b.id] || idx[a.id] - idx[b.id]; }).forEach(function (t) {
      var y = ups[t.id].reduce(function (m, p) { return Math.max(m, L[p] + 1); }, 0);
      while (full(y)) y++;
      L[t.id] = y; count[y] = (count[y] || 0) + 1;
    });
    function at(ids) { return ids.map(function (k) { return L[k]; }); }
    for (var round = 0, moved = true; moved && round < 200; round++) {
      moved = false;
      list.forEach(function (t) {
        var id = t.id, ins = ups[id].length, outs = kids[id].length, y = L[id], to = y, z;
        var lo = ins ? Math.max.apply(null, at(ups[id])) + 1 : 0;
        var hi = outs ? Math.min.apply(null, at(kids[id])) - 1 : y;
        if (outs > ins) { for (z = y + 1; z <= hi; z++) if (!full(z)) to = z; }
        else if (ins > outs) { for (z = y - 1; z >= lo; z--) if (!full(z)) to = z; }
        if (to !== y) { count[y] -= 1; count[to] = (count[to] || 0) + 1; L[id] = to; moved = true; }
      });
    }
    var top = Math.min.apply(null, at(Object.keys(L)));
    list.forEach(function (t) { L[t.id] -= top; });
    var depth = 1 + Math.max.apply(null, at(Object.keys(L)));

    // 2. points: the topics, and a bend point for each layer a link passes
    var pts = {}, rows = [], edges = [], k;
    for (k = 0; k < depth; k++) rows.push([]);
    function add(key, layer, real, order) {
      var p = { key: key, layer: layer, real: real, ups: [], downs: [], order: order };
      pts[key] = p; rows[layer].push(p);
      return p;
    }
    list.forEach(function (t) { add(t.id, L[t.id], true, idx[t.id]); });
    list.forEach(function (t) {
      ups[t.id].forEach(function (p) {
        var path = [p];
        for (var y = L[p] + 1; y < L[t.id]; y++) path.push(add(p + ">" + t.id + "@" + y, y, false, (idx[p] + idx[t.id]) / 2).key);
        path.push(t.id);
        for (var i = 1; i < path.length; i++) { pts[path[i]].ups.push(pts[path[i - 1]]); pts[path[i - 1]].downs.push(pts[path[i]]); }
        edges.push({ from: p, to: t.id, path: path });
      });
    });

    // 3. order inside the layers, starting from the order of the course
    function number(r) { r.forEach(function (p, i) { p.pos = i; }); }
    rows.forEach(function (r) { r.sort(function (a, b) { return a.order - b.order; }); number(r); });
    function total() {
      var n = 0;
      for (var k = 0; k + 1 < depth; k++) {
        var segs = [];
        rows[k].forEach(function (p) { p.downs.forEach(function (q) { segs.push([p.pos, q.pos]); }); });
        for (var i = 0; i < segs.length; i++) for (var j = i + 1; j < segs.length; j++)
          if ((segs[i][0] - segs[j][0]) * (segs[i][1] - segs[j][1]) < 0) n++;
      }
      return n;
    }
    // crossings between the links of u and the links of v while u is left of v
    function cross(u, v) {
      var n = 0;
      u.ups.forEach(function (a) { v.ups.forEach(function (b) { if (a.pos > b.pos) n++; }); });
      u.downs.forEach(function (a) { v.downs.forEach(function (b) { if (a.pos > b.pos) n++; }); });
      return n;
    }
    function transpose() {
      for (var pass = 0, better = true; better && pass < 50; pass++) {
        better = false;
        rows.forEach(function (r) {
          for (var i = 0; i + 1 < r.length; i++) {
            if (cross(r[i + 1], r[i]) < cross(r[i], r[i + 1])) {
              var a = r[i]; r[i] = r[i + 1]; r[i + 1] = a; r[i].pos = i; r[i + 1].pos = i + 1;
              better = true;
            }
          }
        });
      }
    }
    function sortRow(r, up) {
      r.forEach(function (p) {
        var ns = up ? p.ups : p.downs;
        p.bary = ns.length ? ns.reduce(function (s, q) { return s + q.pos; }, 0) / ns.length : p.pos;
      });
      r.sort(function (a, b) { return a.bary - b.bary || a.pos - b.pos; });
      number(r);
    }
    transpose();
    var best = rows.map(function (r) { return r.slice(); }), fewest = total();
    for (var it = 0; it < 30; it++) {
      for (k = 1; k < depth; k++) sortRow(rows[k], true);
      for (k = depth - 2; k >= 0; k--) sortRow(rows[k], false);
      transpose();
      var n = total();
      if (n < fewest) { fewest = n; best = rows.map(function (r) { return r.slice(); }); }
    }
    rows = best;
    rows.forEach(number);

    // 4. places across: each layer in turn takes the places nearest to its neighbours' places
    //    that keep its order and its gaps (the pool-adjacent-violators method)
    rows.forEach(function (r) {
      var x = 0;
      r.forEach(function (p, i) { if (i) x += gap(r[i - 1], p); p.x = x; });
      r.forEach(function (p) { p.x -= x / 2; });
    });
    function place(r) {
      var off = 0, blocks = [];
      r.forEach(function (p, i) {
        if (i) off += gap(r[i - 1], p);
        p.off = off;
        var s = 0, w = 0;
        p.ups.concat(p.downs).forEach(function (q) { var m = pull(p, q); s += m * q.x; w += m; });
        if (!w) { s = p.x * 0.01; w = 0.01; }
        var b = { sum: s - w * off, w: w, n: 1 };
        b.v = b.sum / b.w;
        blocks.push(b);
        while (blocks.length > 1 && blocks[blocks.length - 2].v > blocks[blocks.length - 1].v) {
          var last = blocks.pop(), prev = blocks[blocks.length - 1];
          prev.sum += last.sum; prev.w += last.w; prev.n += last.n; prev.v = prev.sum / prev.w;
        }
      });
      var i = 0;
      blocks.forEach(function (b) { for (var j = 0; j < b.n; j++, i++) r[i].x = b.v + r[i].off; });
    }
    for (it = 0; it < 80; it++) (it % 2 ? rows.slice().reverse() : rows).forEach(place);

    var keys = Object.keys(pts), lo = Infinity, hi = -Infinity;
    keys.forEach(function (key) { lo = Math.min(lo, pts[key].x); hi = Math.max(hi, pts[key].x); });
    var out = { depth: depth, width: hi - lo, crossings: fewest, nodes: {}, edges: [] };
    list.forEach(function (t) { out.nodes[t.id] = { x: pts[t.id].x - lo, layer: L[t.id] }; });
    out.edges = edges.map(function (e) {
      return { from: e.from, to: e.to, pts: e.path.map(function (key) { return [pts[key].x - lo, pts[key].layer]; }) };
    });
    return out;
  }

  MA.layoutGraph = layoutGraph;
})(typeof MA !== "undefined" ? MA : global.MA);
