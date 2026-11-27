/* Shared pieces: the small HTML builders the lesson files use, and the registry they fill.
   Loaded first. Works in the browser (global MA) and in node (for the checks).
   The words a helper writes (the label of a step, what a screen reader says about a drawing)
   and the way numbers are written come from the language table, MA.lang, loaded right after
   this file. The helpers that draw have two names, an English and a Portuguese one. */
var MA = (function () {
  "use strict";
  var M;   // the object this file returns
  function F() { return M.lang.fig; }
  function N() { return M.lang.number; }

  var IC_OK = '<svg class="ic" viewBox="0 0 16 16" aria-hidden="true"><path d="M3 8.6l3.2 3.2L13 4.6" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  var IC_NO = '<svg class="ic" viewBox="0 0 16 16" aria-hidden="true"><path d="M4 4l8 8M12 4l-8 8" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round"/></svg>';

  // chain("R$ 1 000", ["× 1,10", "aumento de 10%"], "R$ 1 100", ...): the last value is marked
  function chain() {
    var a = arguments, h = "", said = [];
    for (var i = 0; i < a.length; i++) {
      if (typeof a[i] === "string") {
        h += '<span class="node' + (i === a.length - 1 ? " final" : "") + '">' + a[i] + "</span>";
        said.push(a[i]);
      } else {
        h += '<span class="link"><span class="f">' + a[i][0] + '</span><span class="arrow"></span><span class="n">' + a[i][1] + "</span></span>";
        said.push(a[i][0]);
      }
    }
    return '<div class="chain" role="img" aria-label="' + said.join(", ") + '">' + h + "</div>";
  }
  function calc(lines) {
    var h = '<ul class="calc">';
    for (var i = 0; i < lines.length; i++) h += "<li>" + lines[i] + "</li>";
    return h + "</ul>";
  }
  function step(n, title, body) {
    return '<div class="step"><p class="step-h"><span class="step-n">' + F().step(n) + "</span> " + title + "</p>" + body + "</div>";
  }
  function aside(label, text) {
    return '<div class="aside"><p class="aside-h">' + label + "</p><p>" + text + "</p></div>";
  }
  function tip(label, text) {
    return '<div class="aside tip"><p class="aside-h">' + label + "</p><p>" + text + "</p></div>";
  }
  // table(["Mudança", "Fator"], [["Aumento de 5%", "1,05"], ...]): the last column is numeric
  function table(head, rows) {
    var h = '<div class="tbl-wrap"><table><thead><tr>';
    for (var i = 0; i < head.length; i++) h += "<th>" + head[i] + "</th>";
    h += "</tr></thead><tbody>";
    for (var r = 0; r < rows.length; r++) {
      h += "<tr>";
      for (var c = 0; c < rows[r].length; c++) h += "<td" + (c === rows[r].length - 1 ? ' class="num"' : "") + ">" + rows[r][c] + "</td>";
      h += "</tr>";
    }
    return h + "</tbody></table></div>";
  }
  // code("git add notes.txt\ngit commit"): a block that keeps its line breaks and spaces, for
  // commands, programs and what a terminal prints. c("git add"): the same inside a sentence.
  // Both take plain text: < > and & are written as they are.
  function esc(t) { return String(t).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;"); }
  function code(text) { return '<pre class="code"><code>' + esc(text) + "</code></pre>"; }
  function c(text) { return "<code>" + esc(text) + "</code>"; }
  // frac(3, 4): a fraction written one number over the other. frac("x + 1", 2) works too.
  function frac(a, b) {
    return '<span class="fr"><span class="fn">' + a + '</span><span class="fs">/</span><span class="fd">' + b + "</span></span>";
  }
  // mixedNumber(2, 1, 4), or misto: the mixed number two and a quarter
  function misto(w, a, b) { return '<span class="mx">' + w + frac(a, b) + "</span>"; }
  // numberLine({ from: -4, to: 4, step: 1, every: 1, marks: [{ at: -3, label: "A" }] }): a number line.
  // `step` is the distance between ticks, `every` says which ticks get their number written
  // (1 = all, 2 = every other one, 0 = none), `marks` are points drawn on the line
  // (`open: true` draws a hollow one). Three more things can be drawn on it:
  //   ranges: [{ from: 3, to: null, open: true }]  a stretch of the line, for an inequality.
  //           null means "goes on past the arrow". `open` leaves the finite ends hollow.
  //   dots: [2, 4, 4, 9]                           one dot per value, stacked where they repeat
  //   pin: { at: 5, label: "média" }               a triangle under the line, like a support
  function reta(o) {
    var from = o.from, to = o.to, step = o.step || 1, every = o.every == null ? 1 : o.every, marks = o.marks || [];
    var ranges = o.ranges || [], dots = o.dots || [], pin = o.pin, seen = {}, tall = 0;
    dots.forEach(function (v) { seen[v] = (seen[v] || 0) + 1; tall = Math.max(tall, seen[v]); });
    var W = 320, L = 18, R = W - 18, y = Math.max(34, 18 + tall * 11), H = y + 28 + (pin ? 30 : 0), h = "", n = Math.round((to - from) / step);
    function x(v) { return L + (R - L) * (v - from) / (to - from); }
    function num(v) {
      var t = String(Math.round(v * 1000) / 1000).split("."), w = t[0].replace("-", "");
      if (w.length > 3) w = w.replace(/\B(?=(\d{3})+$)/g, N().group);
      return (v < 0 ? "−" : "") + w + (t[1] ? N().decimal + t[1] : "");
    }
    h += '<line class="ax" x1="' + (L - 12) + '" y1="' + y + '" x2="' + (R + 12) + '" y2="' + y + '"/>';
    h += '<path class="ah" d="M' + (R + 16) + " " + y + 'l-7 -4v8Z"/><path class="ah" d="M' + (L - 16) + " " + y + 'l7 -4v8Z"/>';
    for (var i = 0; i <= n; i++) {
      var v = from + i * step, big = every && i % every === 0;
      h += '<line class="ax" x1="' + x(v).toFixed(1) + '" y1="' + (y - (big ? 5 : 3)) + '" x2="' + x(v).toFixed(1) + '" y2="' + (y + (big ? 5 : 3)) + '"/>';
      if (big) h += '<text class="tk" x="' + x(v).toFixed(1) + '" y="' + (y + 19) + '">' + num(v) + "</text>";
    }
    var said = [];
    ranges.forEach(function (g) {
      var a = g.from == null ? L - 12 : x(g.from), b = g.to == null ? R + 12 : x(g.to);
      h += '<line class="rg" x1="' + a.toFixed(1) + '" y1="' + y + '" x2="' + b.toFixed(1) + '" y2="' + y + '"/>';
      if (g.from == null) h += '<path class="rgh" d="M' + (L - 16) + " " + y + 'l8 -5v10Z"/>';
      if (g.to == null) h += '<path class="rgh" d="M' + (R + 16) + " " + y + 'l-8 -5v10Z"/>';
      [g.from, g.to].forEach(function (e) { if (e != null) h += '<circle class="' + (g.open ? "pt-o" : "pt") + '" cx="' + x(e).toFixed(1) + '" cy="' + y + '" r="' + (g.open ? 4.5 : 5) + '"/>'; });
      said.push(F().range(g.from == null ? null : num(g.from), g.to == null ? null : num(g.to), !!g.open));
    });
    marks.forEach(function (m) {
      h += '<circle class="' + (m.open ? "pt-o" : "pt") + '" cx="' + x(m.at).toFixed(1) + '" cy="' + y + '" r="4"/>';
      if (m.label) h += '<text class="lb" x="' + x(m.at).toFixed(1) + '" y="' + (y - 11) + '">' + m.label + "</text>";
      said.push(F().mark(m.label || null, num(m.at)));
    });
    var up = {};
    dots.forEach(function (v) {
      up[v] = (up[v] || 0) + 1;
      h += '<circle class="dt" cx="' + x(v).toFixed(1) + '" cy="' + (y - 9 - (up[v] - 1) * 11) + '" r="4.5"/>';
    });
    if (dots.length) said.push(F().dots(dots.map(num).join(", ")));
    if (pin) {
      h += '<path class="pin" d="M' + x(pin.at).toFixed(1) + " " + (y + 25) + 'l7 11h-14Z"/>';
      if (pin.label) h += '<text class="lb" x="' + x(pin.at).toFixed(1) + '" y="' + (y + 50) + '">' + pin.label + "</text>";
      said.push(F().pin(pin.label || null, num(pin.at)));
    }
    return '<div class="fig"><svg class="reta" viewBox="0 0 ' + W + " " + H + '" role="img" aria-label="' + F().numberLine(num(from), num(to), said, every > 1 ? { gap: num(step * every), between: every - 1 } : null) + '">' + h + "</svg></div>";
  }
  // ---- Charts, drawn the way exam papers print them: values are read against the grid. ----
  // Common options: title (above the chart), axis (what the numbers measure, e.g.
  // "Vendas (unidades)"), labels (one per group or point), data: [..] for one series or
  // series: [{ name, data: [..] }] for two or three, max and step for the scale (min too,
  // when there are negative values), show: true to write each value next to its mark.
  // Keep the values on the grid lines or halfway between two of them, or use show: true, so
  // that a student can read every value exactly.
  function num(v) {
    var t = String(Math.round(v * 1000) / 1000).split("."), w = t[0].replace("-", "");
    if (w.length > 3) w = w.replace(/\B(?=(\d{3})+$)/g, N().group);
    return (v < 0 ? "−" : "") + w + (t[1] ? N().decimal + t[1] : "");
  }
  function plot(o) {
    var series = o.series || [{ name: null, data: o.data }], all = [];
    series.forEach(function (s) { all = all.concat(s.data); });
    var hi = Math.max.apply(null, all), lo = Math.min.apply(null, all.concat([0]));
    var min = o.min != null ? o.min : lo < 0 ? null : 0, step = o.step;
    if (!step) {
      var span = (o.max != null ? o.max : hi) - (min != null ? min : lo), mag = Math.pow(10, Math.floor(Math.log(span / 4) / Math.LN10));
      step = [1, 2, 5, 10].map(function (k) { return k * mag; }).filter(function (c) { return span / c <= 6; })[0];
    }
    if (min == null) min = Math.floor(lo / step) * step;
    var max = o.max != null ? o.max : Math.ceil(hi / step) * step, ticks = [];
    for (var i = 0; min + i * step <= max + 1e-9; i++) ticks.push(Math.round((min + i * step) * 1000) / 1000);
    return { series: series, min: min, max: max, ticks: ticks };
  }
  function said(o, P) {
    return P.series.map(function (s) {
      return (s.name ? s.name + ": " : "") + o.labels.map(function (l, i) { return l + " " + num(s.data[i]); }).join(", ");
    }).join(". ");
  }
  function figure(o, kind, svg, P, extra) {
    var lg = "";
    if (P && P.series.length > 1) {
      lg = '<ul class="fig-lg">' + P.series.map(function (s, k) { return '<li><i class="s' + (k + 1) + (kind === "linhas" ? " ln" : "") + '"></i>' + s.name + "</li>"; }).join("") + "</ul>";
    }
    return '<div class="fig ' + kind + '">' + (o.title ? '<p class="fig-t">' + o.title + "</p>" : "") + svg + lg + (extra || "") + "</div>";
  }
  // bars({ title, axis, labels, data | series, max, step, show, horizontal: true }): a column
  // chart, or a bar chart lying down (better when the labels are long). Up to three series,
  // drawn side by side with a legend.
  function barras(o) {
    var P = plot(o), n = o.labels.length, k = P.series.length, h = "", W = 320;
    function r(x) { return Math.round(x * 10) / 10; }
    if (o.horizontal) {
      var x0 = 104, x1 = 304, bh = k === 1 ? 16 : 11, rowH = k * bh + 12, top = o.axis ? 6 : 6, H = top + n * rowH + 34;
      var X = function (v) { return x0 + (x1 - x0) * (v - P.min) / (P.max - P.min); };
      P.ticks.forEach(function (t) {
        h += '<line class="' + (t === 0 ? "ax" : "gl") + '" x1="' + r(X(t)) + '" y1="' + top + '" x2="' + r(X(t)) + '" y2="' + (top + n * rowH) + '"/>' +
          '<text class="tk" x="' + r(X(t)) + '" y="' + (top + n * rowH + 14) + '">' + num(t) + "</text>";
      });
      if (o.axis) h += '<text class="tk" x="' + r((x0 + x1) / 2) + '" y="' + (top + n * rowH + 29) + '">' + o.axis + "</text>";
      o.labels.forEach(function (l, i) {
        var y = top + i * rowH + 6;
        h += '<text class="tkl" x="' + (x0 - 8) + '" y="' + r(y + k * bh / 2 + 4) + '">' + l + "</text>";
        P.series.forEach(function (s, j) {
          var a = X(Math.min(0, s.data[i]) < P.min ? P.min : Math.min(0, s.data[i])), b = X(Math.max(0, s.data[i]));
          if (P.min > 0) a = X(P.min);
          h += '<rect class="s' + (j + 1) + '" x="' + r(a) + '" y="' + r(y + j * bh) + '" width="' + r(Math.max(0, b - a)) + '" height="' + (bh - 2) + '" rx="2"/>';
          if (o.show) h += '<text class="vl" x="' + r(b + 4) + '" y="' + r(y + j * bh + bh / 2 + 3) + '" style="text-anchor:start">' + num(s.data[i]) + "</text>";
        });
      });
      return figure(o, "barras", '<svg viewBox="0 0 ' + W + " " + H + '" role="img" aria-label="' + F().barChart + ". " + (o.title ? o.title + ". " : "") + (o.axis ? F().axis(o.axis) + ". " : "") + said(o, P) + '">' + h + "</svg>", P);
    }
    var L = 40, R = 314, T = o.axis ? 24 : 12, B = 150, Hh = 174;
    var Y = function (v) { return B - (B - T) * (v - P.min) / (P.max - P.min); };
    if (o.axis) h += '<text class="tk" x="4" y="11" style="text-anchor:start">' + o.axis + "</text>";
    P.ticks.forEach(function (t) {
      h += '<line class="' + (t === 0 || (P.min > 0 && t === P.min) ? "ax" : "gl") + '" x1="' + L + '" y1="' + r(Y(t)) + '" x2="' + R + '" y2="' + r(Y(t)) + '"/>' +
        '<text class="tkl" x="' + (L - 6) + '" y="' + r(Y(t) + 4) + '">' + num(t) + "</text>";
    });
    var g = (R - L) / n, bw = Math.min(k === 1 ? 34 : 22, g * 0.76 / k), base = Y(Math.max(P.min, Math.min(0, P.max)));
    o.labels.forEach(function (l, i) {
      var cx = L + g * (i + 0.5);
      h += '<text class="tk" x="' + r(cx) + '" y="' + (B + 16) + '">' + l + "</text>";
      P.series.forEach(function (s, j) {
        var x = cx - k * bw / 2 + j * bw, y = Y(s.data[i]), top = Math.min(y, base), ht = Math.abs(base - y);
        h += '<rect class="s' + (j + 1) + '" x="' + r(x + 1) + '" y="' + r(top) + '" width="' + r(bw - 2) + '" height="' + r(ht) + '" rx="2"/>';
        if (o.show) h += '<text class="vl" x="' + r(x + bw / 2) + '" y="' + r(s.data[i] < 0 ? y + 12 : y - 4) + '">' + num(s.data[i]) + "</text>";
      });
    });
    return figure(o, "barras", '<svg viewBox="0 0 320 ' + Hh + '" role="img" aria-label="' + F().columnChart + ". " + (o.title ? o.title + ". " : "") + (o.axis ? F().axis(o.axis) + ". " : "") + said(o, P) + '">' + h + "</svg>", P);
  }
  // lines({ title, axis, labels, data | series, min, max, step, show }): a line chart with a
  // marker on every point. Up to three lines, each with its own marker shape and a legend.
  function linhas(o) {
    var P = plot(o), n = o.labels.length, h = "", L = 40, R = 314, T = o.axis ? 24 : 12, B = 150;
    function r(x) { return Math.round(x * 10) / 10; }
    var Y = function (v) { return B - (B - T) * (v - P.min) / (P.max - P.min); };
    var X = function (i) { return L + (R - L) * (i + 0.5) / n; };
    if (o.axis) h += '<text class="tk" x="4" y="11" style="text-anchor:start">' + o.axis + "</text>";
    P.ticks.forEach(function (t) {
      h += '<line class="' + (t === 0 || (P.min > 0 && t === P.min) ? "ax" : "gl") + '" x1="' + L + '" y1="' + r(Y(t)) + '" x2="' + R + '" y2="' + r(Y(t)) + '"/>' +
        '<text class="tkl" x="' + (L - 6) + '" y="' + r(Y(t) + 4) + '">' + num(t) + "</text>";
    });
    o.labels.forEach(function (l, i) {
      h += '<line class="gl" x1="' + r(X(i)) + '" y1="' + B + '" x2="' + r(X(i)) + '" y2="' + (B + 4) + '"/><text class="tk" x="' + r(X(i)) + '" y="' + (B + 16) + '">' + l + "</text>";
    });
    P.series.forEach(function (s, j) {
      h += '<polyline class="l' + (j + 1) + '" points="' + s.data.map(function (v, i) { return r(X(i)) + "," + r(Y(v)); }).join(" ") + '"/>';
    });
    P.series.forEach(function (s, j) {
      s.data.forEach(function (v, i) {
        var x = X(i), y = Y(v);
        h += j === 0 ? '<circle class="m s1" cx="' + r(x) + '" cy="' + r(y) + '" r="4"/>' :
          j === 1 ? '<rect class="m s2" x="' + r(x - 3.5) + '" y="' + r(y - 3.5) + '" width="7" height="7"/>' :
          '<path class="m s3" d="M' + r(x) + " " + r(y - 4.5) + "l4.5 8h-9Z" + '"/>';
        // where two lines are close, the value of the lower one is written under its point
        var under = P.series.some(function (q, m) { return m !== j && (q.data[i] > v || (q.data[i] === v && m < j)) && Math.abs(Y(q.data[i]) - y) < 16; });
        if (o.show) h += '<text class="vl" x="' + r(x) + '" y="' + r(under ? y + 15 : y - 8) + '">' + num(v) + "</text>";
      });
    });
    return figure(o, "linhas", '<svg viewBox="0 0 320 174" role="img" aria-label="' + F().lineChart + ". " + (o.title ? o.title + ". " : "") + (o.axis ? F().axis(o.axis) + ". " : "") + said(o, P) + '">' + h + "</svg>", P);
  }
  // pie({ title, parts: [{ label, value, text }] }): a pie chart with up to six slices,
  // drawn clockwise from the top. `value` sets the size of the slice. `text` is what is
  // written beside its name in the legend ("40%", "120 pessoas", or "?" for the slice the
  // question asks about); leave it out to show only the name.
  function setores(o) {
    var total = 0, a = 0, h = "", lg = "", c = 80, R = 72;
    function r(x) { return Math.round(x * 100) / 100; }
    o.parts.forEach(function (p) { total += p.value; });
    o.parts.forEach(function (p, i) {
      var b = a + 2 * Math.PI * p.value / total;
      var x1 = c + R * Math.sin(a), y1 = c - R * Math.cos(a), x2 = c + R * Math.sin(b), y2 = c - R * Math.cos(b);
      h += '<path class="s' + (i + 1) + '" d="M' + c + " " + c + "L" + r(x1) + " " + r(y1) + "A" + R + " " + R + " 0 " + (b - a > Math.PI ? 1 : 0) + " 1 " + r(x2) + " " + r(y2) + 'Z"/>';
      lg += '<li><i class="s' + (i + 1) + '"></i>' + p.label + (p.text ? ": " + p.text : "") + "</li>";
      a = b;
    });
    var label = o.parts.map(function (p) { return p.label + (p.text ? " " + p.text : ""); }).join(", ");
    return figure(o, "setores", '<div class="pie"><svg viewBox="0 0 160 160" role="img" aria-label="' + F().pieChart + ". " + (o.title ? o.title + ". " : "") + label + '">' + h + '</svg><ul class="fig-lg">' + lg + "</ul></div>");
  }
  // ---- Drawings of quantities: strips, grids, rectangles, blocks and trees. ----
  // the text of a piece of HTML, for the spoken description of a figure
  function plain(html) { return String(html).replace(/<[^>]*>/g, "").replace(/"/g, "").replace(/\s+/g, " ").trim(); }
  // strips({ title, bars: [ ... ] }): strips cut into equal parts, one under the other and all
  // of the same length, so that parts of different strips can be compared by eye. Each bar:
  //   parts: 8      how many equal parts one whole strip has
  //   on: 3         how many are painted, from the left. More than `parts` draws more wholes
  //                 (parts: 4, on: 9 draws three strips of four, with nine parts painted).
  //   groups: [{ n: 2, name: "Ana" }, { n: 3, name: "Bia" }]   instead of `on`: runs of parts,
  //                 each in its own colour (at most three) and named under the strip.
  //                 `off: true` leaves a run unpainted.
  //   each: "R$ 40" written inside every part (or an array, one text per part)
  //   total: "R$ 200"   written above the strip, over a bracket that spans it
  //   label: frac(3, 8) written at the left of the strip
  // Texts may use frac(). Keep `each` short when there are many parts: at 8 parts there is
  // room for about 5 characters on a phone.
  function tiras(o) {
    var rows = "", said = [], labelled = o.bars.some(function (b) { return b.label != null; });
    o.bars.forEach(function (b) {
      var cls = [], colour = 0, groups = b.groups, used = 0, k, i;
      if (groups) groups.forEach(function (g) { if (!g.off) colour++; for (var j = 0; j < g.n; j++) cls.push(g.off ? "" : "c" + colour); used += g.n; });
      else { used = b.on || 0; for (i = 0; i < used; i++) cls.push("c1"); }
      var parts = b.parts || used, wholes = Math.max(1, Math.ceil(used / parts)), strip = "";
      for (k = 0; k < wholes; k++) {
        strip += '<span class="whole">';
        for (i = 0; i < parts; i++) {
          var t = b.each == null ? "" : typeof b.each === "string" ? b.each : b.each[k * parts + i] || "";
          strip += '<i class="' + (cls[k * parts + i] || "") + '">' + t + "</i>";
        }
        strip += "</span>";
      }
      var body = (b.total != null ? '<span class="over"><span>' + b.total + '</span><b class="brace up"></b></span>' : "") + '<span class="strip">' + strip + "</span>";
      if (groups && groups.some(function (g) { return g.name != null; })) {
        body += '<span class="under">' + groups.map(function (g) { return '<span style="flex:' + g.n + " " + g.n + ' 0"><b class="brace"></b><span>' + (g.name == null ? "" : g.name) + "</span></span>"; }).join("") +
          (used < parts ? '<span style="flex:' + (parts - used) + " " + (parts - used) + ' 0"></span>' : "") + "</span>";
      }
      rows += (labelled ? '<span class="lab">' + (b.label == null ? "" : b.label) + "</span>" : "") + '<span class="tira">' + body + "</span>";
      said.push(F().strip({ label: b.label != null ? plain(b.label) : null, wholes: wholes, parts: parts, used: used,
        groups: groups ? groups.map(function (g) { return { n: g.n, name: g.name != null ? plain(g.name) : null, off: !!g.off }; }) : null,
        each: typeof b.each === "string" ? plain(b.each) : null, total: b.total != null ? plain(b.total) : null }));
    });
    return '<div class="fig tiras">' + (o.title ? '<p class="fig-t">' + o.title + "</p>" : "") +
      '<div class="tiras-g' + (labelled ? " lab" : "") + '" role="img" aria-label="' + said.join(". ") + '">' + rows + "</div></div>";
  }
  // grid({ title, cols: 10, rows: 10, on: 25 }): a grid of equal squares, painted row by row
  // from the top left. `dots: true` draws circles instead, for a group of objects.
  //   groups: [{ n: 5, name: "Vermelhas" }, { n: 3, name: "Azuis" }]  instead of `on`: runs in
  //           their own colours (at most three), with a legend when they have names
  //   total: 30   how many squares there are in all, when `rows` is not given (the last row
  //           may be incomplete). Without it the grid has cols × rows squares, or just the
  //           squares of the groups.
  //   labels: ["2", "4", "6", "1", "3", "5"]   a short text written inside each square or
  //           circle, in the order they are drawn (the faces of a die, say)
  function grade(o) {
    var groups = o.groups || [{ n: o.on || 0 }], cls = [], used = 0;
    groups.forEach(function (g, k) { for (var j = 0; j < g.n; j++) cls.push("f" + (k + 1)); used += g.n; });
    var cols = o.cols, total = o.rows ? cols * o.rows : o.total != null ? o.total : used, rows = Math.ceil(total / cols), u = 20, h = "";
    for (var i = 0; i < total; i++) {
      var cx = (i % cols) * u, cy = Math.floor(i / cols) * u, c = cls[i] || "f0";
      h += o.dots ? '<circle class="' + c + '" cx="' + (cx + u / 2) + '" cy="' + (cy + u / 2) + '" r="' + (u / 2 - 2.5) + '"/>' :
        '<rect class="' + c + '" x="' + (cx + 1.5) + '" y="' + (cy + 1.5) + '" width="' + (u - 3) + '" height="' + (u - 3) + '" rx="2"/>';
      if (o.labels && o.labels[i] != null) h += '<text class="cl" x="' + (cx + u / 2) + '" y="' + (cy + u / 2 + 3.5) + '">' + o.labels[i] + "</text>";
    }
    var named = groups.filter(function (g) { return g.name != null; });
    var lg = named.length ? '<ul class="fig-lg">' + groups.map(function (g, k) { return g.name == null ? "" : '<li><i class="f' + (k + 1) + (o.dots ? " dot" : "") + '"></i>' + g.name + "</li>"; }).join("") + "</ul>" : "";
    var label = F().grid({ dots: !!o.dots, total: total, cols: cols,
      groups: groups.map(function (g) { return { n: g.n, name: g.name != null ? plain(g.name) : null }; }),
      labels: o.labels ? o.labels.map(plain) : null });
    return '<div class="fig grade">' + (o.title ? '<p class="fig-t">' + o.title + "</p>" : "") +
      '<svg viewBox="0 0 ' + cols * u + " " + rows * u + '" style="max-width:' + Math.min(26, cols * 1.5) + 'rem" role="img" aria-label="' + label + '">' + h + "</svg>" + lg + "</div>";
  }
  // rect({ title, w: 6, h: 4, wl: "6 m", hl: "4 m", inside: "?", grid: true }): a rectangle
  // drawn in proportion, with its sides labelled. `w` and `h` set the shape, `wl` and `hl` are
  // the texts under it and at its left, `inside` is written in the middle (leave it out with a
  // grid). `grid: true` cuts it into w × h unit squares (whole numbers only), and
  // `grid: [10, 10]` into that many columns and rows whatever w and h are.
  // `split: [20, 3]` cuts the base into parts that add up to w, each in its own colour, to show
  // a product by parts. Then `wl` and `inside` may be lists, one text per part.
  function retangulo(o) {
    var k = Math.min(220 / o.w, 150 / o.h), w = Math.round(o.w * k), ht = Math.round(o.h * k), L = o.hl != null ? Math.max(78, plain(o.hl).length * 7.8 + 14) : 4, T = 4, h = "";
    var g = o.grid === true ? [o.w, o.h] : o.grid, i;
    var sp = o.split, at = [], acc = 0;
    if (sp) sp.forEach(function (n) { at.push([L + w * acc / o.w, w * n / o.w]); acc += n; });
    if (sp) at.forEach(function (p, j) { h += '<rect class="shape f' + (j + 1) + '" x="' + p[0].toFixed(1) + '" y="' + T + '" width="' + p[1].toFixed(1) + '" height="' + ht + '"/>'; });
    else h += '<rect class="shape" x="' + L + '" y="' + T + '" width="' + w + '" height="' + ht + '"/>';
    function each(v, cls, y) {
      if (v == null) return;
      if (sp && Array.isArray(v)) at.forEach(function (p, j) { if (v[j] != null) h += '<text class="' + cls + '" x="' + (p[0] + p[1] / 2).toFixed(1) + '" y="' + y + '">' + v[j] + "</text>"; });
      else h += '<text class="' + cls + '" x="' + (L + w / 2) + '" y="' + y + '">' + v + "</text>";
    }
    if (g) {
      for (i = 1; i < g[0]; i++) h += '<line class="cut" x1="' + (L + w * i / g[0]).toFixed(1) + '" y1="' + T + '" x2="' + (L + w * i / g[0]).toFixed(1) + '" y2="' + (T + ht) + '"/>';
      for (i = 1; i < g[1]; i++) h += '<line class="cut" x1="' + L + '" y1="' + (T + ht * i / g[1]).toFixed(1) + '" x2="' + (L + w) + '" y2="' + (T + ht * i / g[1]).toFixed(1) + '"/>';
      h += '<rect class="edge" x="' + L + '" y="' + T + '" width="' + w + '" height="' + ht + '"/>';
    }
    each(o.inside, "in", T + ht / 2 + 5);
    each(o.wl, "sd", T + ht + 17);
    if (o.hl != null) h += '<text class="sd" x="' + (L - 8) + '" y="' + (T + ht / 2 + 4) + '" style="text-anchor:end">' + o.hl + "</text>";
    var W = L + w + 4, H = T + ht + (o.wl != null ? 24 : 4);
    function said(v) { return v == null ? null : Array.isArray(v) ? v.map(function (t) { return t == null ? "" : plain(t); }) : plain(v); }
    var label = F().rect({ wl: said(o.wl), hl: o.hl != null ? plain(o.hl) : null, grid: g || null, inside: said(o.inside), split: sp || null });
    return '<div class="fig forma">' + (o.title ? '<p class="fig-t">' + o.title + "</p>" : "") +
      '<svg viewBox="0 0 ' + W + " " + H + '" style="max-width:' + (W / 16).toFixed(2) + 'rem" role="img" aria-label="' + label + '">' + h + "</svg></div>";
  }
  // block({ title, a: 5, b: 3, c: 2, al: "5 cm", bl: "3 cm", cl: "2 cm", cubes: true }): a
  // rectangular block seen from the front, a little from above and from the right. `a` is the
  // width, `b` the depth and `c` the height. `al`, `bl` and `cl` are the texts beside those
  // edges. `cubes: true` cuts the block into a × b × c unit cubes (whole numbers only).
  function bloco(o) {
    var ox = 0.5, oy = 0.34, u = Math.min(200 / (o.a + ox * o.b), 140 / (o.c + oy * o.b));
    var L = o.cl != null ? Math.max(70, plain(o.cl).length * 7.8 + 14) : 4, T = 4, dx = ox * o.b * u, dy = oy * o.b * u, w = o.a * u, ht = o.c * u, x0 = L, y0 = T + dy, h = "", i;
    function p(x, y) { return x.toFixed(1) + " " + y.toFixed(1); }
    h += '<path class="shape" d="M' + p(x0, y0) + "h" + w.toFixed(1) + "v" + ht.toFixed(1) + "h" + (-w).toFixed(1) + 'Z"/>' +
      '<path class="shape top" d="M' + p(x0, y0) + "L" + p(x0 + dx, y0 - dy) + "L" + p(x0 + dx + w, y0 - dy) + "L" + p(x0 + w, y0) + 'Z"/>' +
      '<path class="shape side" d="M' + p(x0 + w, y0) + "L" + p(x0 + w + dx, y0 - dy) + "L" + p(x0 + w + dx, y0 - dy + ht) + "L" + p(x0 + w, y0 + ht) + 'Z"/>';
    if (o.cubes) {
      var cut = function (xa, ya, xb, yb) { h += '<line class="cut" x1="' + xa.toFixed(1) + '" y1="' + ya.toFixed(1) + '" x2="' + xb.toFixed(1) + '" y2="' + yb.toFixed(1) + '"/>'; };
      for (i = 1; i < o.a; i++) { cut(x0 + i * u, y0, x0 + i * u, y0 + ht); cut(x0 + i * u, y0, x0 + i * u + dx, y0 - dy); }
      for (i = 1; i < o.c; i++) { cut(x0, y0 + i * u, x0 + w, y0 + i * u); cut(x0 + w, y0 + i * u, x0 + w + dx, y0 + i * u - dy); }
      for (i = 1; i < o.b; i++) {
        var fx = dx * i / o.b, fy = dy * i / o.b;
        cut(x0 + fx, y0 - fy, x0 + w + fx, y0 - fy); cut(x0 + w + fx, y0 - fy, x0 + w + fx, y0 - fy + ht);
      }
      h += '<path class="edge" d="M' + p(x0, y0) + "h" + w.toFixed(1) + "v" + ht.toFixed(1) + "h" + (-w).toFixed(1) + "ZM" + p(x0, y0) + "L" + p(x0 + dx, y0 - dy) + "L" + p(x0 + dx + w, y0 - dy) +
        "L" + p(x0 + dx + w, y0 - dy + ht) + "L" + p(x0 + w, y0 + ht) + "M" + p(x0 + w, y0) + "L" + p(x0 + w + dx, y0 - dy) + '"/>';
    }
    if (o.al != null) h += '<text class="sd" x="' + (x0 + w / 2).toFixed(1) + '" y="' + (y0 + ht + 17).toFixed(1) + '">' + o.al + "</text>";
    if (o.cl != null) h += '<text class="sd" x="' + (x0 - 8) + '" y="' + (y0 + ht / 2 + 4).toFixed(1) + '" style="text-anchor:end">' + o.cl + "</text>";
    if (o.bl != null) h += '<text class="sd" x="' + (x0 + w + dx / 2 + 9).toFixed(1) + '" y="' + (y0 + ht - dy / 2 + 13).toFixed(1) + '" style="text-anchor:start">' + o.bl + "</text>";
    var W = Math.ceil(x0 + w + dx + (o.bl != null ? 62 : 4)), H = Math.ceil(y0 + ht + (o.al != null ? 24 : 4));
    var label = F().block({ al: o.al != null ? plain(o.al) : null, bl: o.bl != null ? plain(o.bl) : null, cl: o.cl != null ? plain(o.cl) : null, cubes: !!o.cubes, a: o.a, b: o.b, c: o.c });
    return '<div class="fig forma">' + (o.title ? '<p class="fig-t">' + o.title + "</p>" : "") +
      '<svg viewBox="0 0 ' + W + " " + H + '" style="max-width:' + (W / 16).toFixed(2) + 'rem" role="img" aria-label="' + label + '">' + h + "</svg></div>";
  }
  // tree({ title, heads: ["Camisa", "Calça"], levels: [["Azul", "Branca"], ["Jeans", "Preta", "Cinza"]] }):
  // a tree of choices, read from left to right. Every choice of one level is followed by all
  // the choices of the next, so the tree ends in as many branches as there are ways to
  // choose. `heads` names each level, above it. Keep it to 16 final branches and to short
  // names: about 16 characters with two levels and 8 with three.
  function arvore(o) {
    var lv = o.levels, K = lv.length, leaves = lv.reduce(function (m, l) { return m * l.length; }, 1);
    var rowH = 22, top = o.heads ? 24 : 6, W = 320, colW = (W - 12) / K, run = 30, H = top + leaves * rowH + 2, h = "";
    function draw(k, first, span, px, py) {
      var each = span / lv[k].length, x = 12 + k * colW + run;
      lv[k].forEach(function (name, i) {
        var cy = top + (first + (i + 0.5) * each) * rowH;
        h += '<path class="br" d="M' + px.toFixed(1) + " " + py.toFixed(1) + "C" + (px + 14).toFixed(1) + " " + py.toFixed(1) + " " + (x - 20).toFixed(1) + " " + cy.toFixed(1) + " " + (x - 5).toFixed(1) + " " + cy.toFixed(1) + '"/>' +
          '<text class="nd" x="' + x.toFixed(1) + '" y="' + (cy + 4).toFixed(1) + '">' + name + "</text>";
        if (k + 1 < K) draw(k + 1, first + i * each, each, Math.min(x + plain(name).length * 7 + 6, 12 + (k + 1) * colW + 2), cy);
      });
    }
    var mid = top + leaves * rowH / 2;
    h += '<circle class="rt" cx="8" cy="' + mid + '" r="3.5"/>';
    draw(0, 0, leaves, 12, mid);
    if (o.heads) o.heads.forEach(function (t, k) { h += '<text class="hd" x="' + (12 + k * colW + run).toFixed(1) + '" y="12">' + t + "</text>"; });
    var label = F().tree(lv.map(function (l, k) { return { head: o.heads ? plain(o.heads[k]) : null, names: l.map(plain) }; }), leaves);
    return '<div class="fig arvore">' + (o.title ? '<p class="fig-t">' + o.title + "</p>" : "") +
      '<svg viewBox="0 0 ' + W + " " + H + '" role="img" aria-label="' + label + '">' + h + "</svg></div>";
  }
  // ---- Geometry and logic: polygons, angles, circles, cylinders, set diagrams, rows of figures. ----
  // Each of these works out the room its labels need, so a label outside a shape is never cut.
  function tw(t) { return plain(t).length * 7.6; }   // the rough width of a 14px label
  function canvas() {
    var h = "", x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    function grow(x, y) { if (x < x0) x0 = x; if (y < y0) y0 = y; if (x > x1) x1 = x; if (y > y1) y1 = y; }
    return {
      add: function (s) { h += s; },
      grow: grow,
      // anchor: "start", "middle" or "end"; y is the baseline
      text: function (cls, x, y, t, anchor) {
        var w = tw(t), l = anchor === "start" ? x : anchor === "end" ? x - w : x - w / 2;
        grow(l - 2, y - 13); grow(l + w + 2, y + 5);
        h += '<text class="' + cls + '" x="' + x.toFixed(1) + '" y="' + y.toFixed(1) + '" style="text-anchor:' + (anchor || "middle") + '">' + t + "</text>";
      },
      svg: function (label, kind, title, max) {
        var W = x1 - x0 + 8, H = y1 - y0 + 8;
        return '<div class="fig ' + kind + '">' + (title ? '<p class="fig-t">' + title + "</p>" : "") +
          '<svg viewBox="' + (x0 - 4).toFixed(1) + " " + (y0 - 4).toFixed(1) + " " + W.toFixed(1) + " " + H.toFixed(1) + '" style="max-width:' + (Math.min(W, max || 328) / 16).toFixed(2) + 'rem" role="img" aria-label="' + label + '">' + h + "</svg></div>";
      }
    };
  }
  function f1(v) { return v.toFixed(1); }
  function unit(x, y) { var l = Math.sqrt(x * x + y * y) || 1; return [x / l, y / l]; }
  function anchorOf(dx) { return dx > 0.35 ? "start" : dx < -0.35 ? "end" : "middle"; }
  // polygon({ title, pts: [[0, 0], [4, 0], [0, 3]], sides: ["4 cm", "5 cm", "3 cm"] }): any
  // polygon, drawn in proportion from its corners. `pts` are the corners in order, as (x, y)
  // with y going UP, in any unit: only the shape matters. So a right triangle with legs 4 and
  // 3 is [[0, 0], [4, 0], [0, 3]], and a figure in L is six corners.
  //   sides: ["4 cm", null, "x"]   the text beside each side; side 1 goes from corner 1 to
  //           corner 2, the last one from the last corner back to the first. null: no text.
  //   names: ["A", "B", "C"]       a letter outside each corner
  //   angles: ["90°", null, "x"]   a text inside each corner, with a small arc
  //   right: [0]                   corners (counted from 0) marked with the small square of a
  //                                right angle
  //   extra: [{ from: [0, 3], to: [0, 0], label: "h = 3 cm", right: true }]   dashed lines
  //           inside or beside the shape: a height, a diagonal, a cut that splits the figure.
  //           `from` and `to` are points in the same (x, y) as pts. `right: true` marks a
  //           right angle where the line ends (at `to`). `side: -1` puts the label on the
  //           other side of the line, and `at: 0.25` moves it along the line (0 at `from`,
  //           1 at `to`; the middle by default).
  //   inside: "?"                  a text in the middle of the shape
  // A written measure must agree with the drawing: the checker compares the numbers in
  // `sides` with the lengths between corners, and a corner's "60°" with its real angle.
  function polygon(o) {
    var P = o.pts, n = P.length, xs = P.map(function (p) { return p[0]; }), ys = P.map(function (p) { return p[1]; });
    var minx = Math.min.apply(null, xs), maxx = Math.max.apply(null, xs), miny = Math.min.apply(null, ys), maxy = Math.max.apply(null, ys);
    var k = Math.min(210 / (maxx - minx || 1), 150 / (maxy - miny || 1)), C = canvas(), i;
    function S(p) { return [(p[0] - minx) * k, (maxy - p[1]) * k]; }
    var Q = P.map(S);
    function within(x, y) {
      var c = false;
      for (var a = 0, b = n - 1; a < n; b = a++) if ((Q[a][1] > y) !== (Q[b][1] > y) && x < (Q[b][0] - Q[a][0]) * (y - Q[a][1]) / (Q[b][1] - Q[a][1]) + Q[a][0]) c = !c;
      return c;
    }
    Q.forEach(function (q) { C.grow(q[0], q[1]); });
    C.add('<path class="shape" d="M' + Q.map(function (q) { return f1(q[0]) + " " + f1(q[1]); }).join("L") + 'Z"/>');
    var spots = [];
    (o.extra || []).forEach(function (e) {
      var a = S(e.from), b = S(e.to), d = unit(b[0] - a[0], b[1] - a[1]), nr = [-d[1], d[0]];
      C.add('<line class="dash" x1="' + f1(a[0]) + '" y1="' + f1(a[1]) + '" x2="' + f1(b[0]) + '" y2="' + f1(b[1]) + '"/>');
      if (e.right) {
        if (!within(b[0] - d[0] * 6 + nr[0] * 6, b[1] - d[1] * 6 + nr[1] * 6)) nr = [-nr[0], -nr[1]];
        C.add('<path class="arc" d="M' + f1(b[0] - d[0] * 9) + " " + f1(b[1] - d[1] * 9) + "L" + f1(b[0] - d[0] * 9 + nr[0] * 9) + " " + f1(b[1] - d[1] * 9 + nr[1] * 9) + "L" + f1(b[0] + nr[0] * 9) + " " + f1(b[1] + nr[1] * 9) + '"/>');
      }
      if (e.label != null) {
        var s = [d[1], -d[0]];
        if (s[0] < -0.01 || (Math.abs(s[0]) <= 0.01 && s[1] > 0)) s = [-s[0], -s[1]];   // to the right of the line, or above it
        if (e.side === -1) s = [-s[0], -s[1]];
        var t0 = e.at != null ? e.at : 0.5, mx, my, tries = 0;
        do {   // two lines that cross in the middle would put their labels on the same spot
          mx = a[0] + (b[0] - a[0]) * t0 + s[0] * 8; my = a[1] + (b[1] - a[1]) * t0 + s[1] * 8;
          var hit = spots.some(function (p) { return Math.abs(p[0] - mx) < 44 && Math.abs(p[1] - my) < 18; });
          if (hit && e.at == null) t0 = tries ? 0.78 : 0.24;
        } while (hit && e.at == null && tries++ < 1);
        spots.push([mx, my]);
        C.text("sd", mx, my + 5 + s[1] * 5, e.label, anchorOf(s[0]));
      }
    });
    for (i = 0; i < n; i++) {
      var v = Q[i], p = Q[(i + n - 1) % n], q = Q[(i + 1) % n], u = unit(p[0] - v[0], p[1] - v[1]), w = unit(q[0] - v[0], q[1] - v[1]);
      var bis = unit(u[0] + w[0], u[1] + w[1]);
      if (Math.abs(u[0] + w[0]) + Math.abs(u[1] + w[1]) < 1e-6) bis = [-u[1], u[0]];
      var reflex = !within(v[0] + bis[0] * 3, v[1] + bis[1] * 3), inw = reflex ? [-bis[0], -bis[1]] : bis;
      var cross = u[0] * w[1] - u[1] * w[0], half = Math.acos(Math.max(-1, Math.min(1, u[0] * w[0] + u[1] * w[1]))) / 2;
      var isRight = (o.right || []).indexOf(i) >= 0, at = o.angles && o.angles[i];
      if (isRight && !reflex) C.add('<path class="arc" d="M' + f1(v[0] + u[0] * 10) + " " + f1(v[1] + u[1] * 10) + "L" + f1(v[0] + (u[0] + w[0]) * 10) + " " + f1(v[1] + (u[1] + w[1]) * 10) + "L" + f1(v[0] + w[0] * 10) + " " + f1(v[1] + w[1] * 10) + '"/>');
      else if (at != null) C.add('<path class="arc" d="M' + f1(v[0] + u[0] * 14) + " " + f1(v[1] + u[1] * 14) + "A14 14 0 " + (reflex ? 1 : 0) + " " + ((cross > 0) !== reflex ? 1 : 0) + " " + f1(v[0] + w[0] * 14) + " " + f1(v[1] + w[1] * 14) + '"/>');
      if (at != null) {
        var far = reflex ? 26 : Math.max(isRight ? 25 : 30, Math.min(46, 15 / Math.sin(half || 0.01)));
        C.text("an", v[0] + inw[0] * far, v[1] + inw[1] * far + 5, at, "middle");
      }
      if (o.names && o.names[i] != null) C.text("vn", v[0] - inw[0] * 13, v[1] - inw[1] * 13 + 5, o.names[i], anchorOf(-inw[0]));
      var t = o.sides && o.sides[i];
      if (t != null) {
        var d2 = unit(q[0] - v[0], q[1] - v[1]), nr2 = [d2[1], -d2[0]], mx2 = (v[0] + q[0]) / 2, my2 = (v[1] + q[1]) / 2;
        if (within(mx2 + nr2[0] * 2, my2 + nr2[1] * 2)) nr2 = [-nr2[0], -nr2[1]];
        C.text("sd", mx2 + nr2[0] * 9, my2 + nr2[1] * 9 + 5 + nr2[1] * 6, t, anchorOf(nr2[0]));
      }
    }
    if (o.inside != null) {
      var cx = 0, cy = 0; Q.forEach(function (q) { cx += q[0] / n; cy += q[1] / n; });
      C.text("in", cx, cy + 5, o.inside, "middle");
    }
    // which corner a point is: its name, or its number counted from 1; null when it is not a corner
    function cornerAt(p) { for (var j = 0; j < n; j++) if (Math.abs(P[j][0] - p[0]) + Math.abs(P[j][1] - p[1]) < 1e-9) return o.names && o.names[j] != null ? o.names[j] : j + 1; return null; }
    function way(a, b) { var dx = b[0] - a[0], dy = b[1] - a[1], e = 1e-9 * (Math.abs(dx) + Math.abs(dy)); return Math.abs(dy) <= e ? (dx > 0 ? "right" : "left") : Math.abs(dx) <= e ? (dy > 0 ? "up" : "down") : "slanted"; }
    var label = F().polygon({
      sides: P.map(function (p, j) { return { way: way(p, P[(j + 1) % n]), label: o.sides && o.sides[j] != null ? plain(o.sides[j]) : null, from: o.names ? o.names[j] : null, to: o.names ? o.names[(j + 1) % n] : null }; }),
      corners: P.map(function (p, j) { return { name: o.names ? o.names[j] : null, angle: o.angles && o.angles[j] != null ? plain(o.angles[j]) : null, right: (o.right || []).indexOf(j) >= 0 }; }),
      extra: (o.extra || []).map(function (e) { return { label: e.label != null ? plain(e.label) : null, right: !!e.right, way: way(e.from, e.to), from: cornerAt(e.from), to: cornerAt(e.to) }; }),
      inside: o.inside != null ? plain(o.inside) : null });
    return C.svg(label, "forma", o.title);
  }
  // angles({ title, rays: [0, 50, 180], labels: ["50°", "x"] }): rays that leave one point.
  // `rays` are their directions in degrees, counted counter-clockwise from "to the right"
  // (0 right, 90 up, 180 left, 270 down), in increasing order. Two rays 180 apart make a
  // straight line.
  //   labels: ["50°", "x"]   the text of the angle between each ray and the next one. With as
  //           many labels as rays, the last one is the angle from the last ray round to the
  //           first. null: no text and no arc.
  //   right: [0]             angles (counted from 0) drawn with the small square
  //   names: ["A", "B", "C"] a letter at the end of each ray;  vertex: "O" at the point
  // A label that is a number of degrees must be the real angle between its two rays: the
  // checker compares them.
  function angles(o) {
    var R = 92, C = canvas(), rays = o.rays, n = rays.length, rad = Math.PI / 180, said = [];
    C.grow(0, 0);
    rays.forEach(function (d, i) {
      var x = R * Math.cos(d * rad), y = -R * Math.sin(d * rad);
      C.add('<line class="ray" x1="0" y1="0" x2="' + f1(x) + '" y2="' + f1(y) + '"/>'); C.grow(x, y);
      if (o.names && o.names[i] != null) C.text("vn", x * 1.13, y * 1.13 + 5, o.names[i], "middle");
    });
    (o.labels || []).forEach(function (t, i) {
      if (t == null || i >= n) return;
      var a0 = rays[i], a1 = i + 1 < n ? rays[i + 1] : rays[0] + 360, span = a1 - a0, mid = (a0 + a1) / 2 * rad, r = 19 + (i % 2) * 7;
      if ((o.right || []).indexOf(i) >= 0) {
        var c0 = Math.cos(a0 * rad), s0 = -Math.sin(a0 * rad), c1 = Math.cos(a1 * rad), s1 = -Math.sin(a1 * rad);
        C.add('<path class="arc" d="M' + f1(11 * c0) + " " + f1(11 * s0) + "L" + f1(11 * (c0 + c1)) + " " + f1(11 * (s0 + s1)) + "L" + f1(11 * c1) + " " + f1(11 * s1) + '"/>');
      } else C.add('<path class="arc" d="M' + f1(r * Math.cos(a0 * rad)) + " " + f1(-r * Math.sin(a0 * rad)) + "A" + r + " " + r + " 0 " + (span > 180 ? 1 : 0) + " 0 " + f1(r * Math.cos(a1 * rad)) + " " + f1(-r * Math.sin(a1 * rad)) + '"/>');
      var far = Math.max(r + 15, Math.min(60, 15 / Math.sin(Math.min(span, 180) / 2 * rad || 0.01)));
      C.text("an", far * Math.cos(mid), -far * Math.sin(mid) + 5, t, "middle");
      said.push({ from: i + 1, to: i + 1 < n ? i + 2 : 1, label: plain(t), right: (o.right || []).indexOf(i) >= 0 });
    });
    if (o.vertex != null) {
      var best = 0, gap = -1;
      rays.forEach(function (d, i) { var g = (i + 1 < n ? rays[i + 1] : rays[0] + 360) - d; if (g > gap) { gap = g; best = d + g / 2; } });
      C.text("vn", 15 * Math.cos(best * rad), -15 * Math.sin(best * rad) + 5, o.vertex, "middle");
    }
    var lines = [];
    rays.forEach(function (d, i) { rays.forEach(function (e, j) { if (j > i && Math.abs(e - d - 180) < 1e-9) lines.push([i + 1, j + 1]); }); });
    return C.svg(F().angles({ rays: rays.slice(), names: o.names || null, vertex: o.vertex != null ? o.vertex : null, angles: said, lines: lines }), "forma", o.title);
  }
  // parallels({ title, deg: 60, at: { 2: "60°", 7: "x" }, names: ["r", "s", "t"] }): two
  // parallel lines (drawn lying flat) cut by a third line that leans `deg` degrees (45 to
  // 135; under 90 it leans to the right, like "/"). The eight angles are numbered: at the
  // upper crossing 1 is above the line on the left, 2 above on the right, 3 below on the left,
  // 4 below on the right; at the lower crossing 5, 6, 7 and 8 in the same order. `at` gives the
  // text of the ones to show. Angles 2, 3, 6 and 7 measure `deg`; 1, 4, 5 and 8 measure
  // 180 − deg: a label that is a number of degrees must agree (the checker compares).
  // `names` are the two parallel lines, upper first, and the line that cuts them.
  function parallels(o) {
    var deg = o.deg || 60, rad = Math.PI / 180, a = deg * rad, C = canvas(), W = 250, gapY = 92, names = o.names || [];
    var shift = gapY / 2 / Math.tan(a), xT = W / 2 + shift, xB = W / 2 - shift, ext = 38, said = [];
    [[0, xT], [gapY, xB]].forEach(function (L) { C.add('<line class="ray" x1="0" y1="' + L[0] + '" x2="' + W + '" y2="' + L[0] + '"/>'); });
    C.grow(0, 0); C.grow(W, gapY);
    var top = [xT + ext * Math.cos(a), -ext * Math.sin(a)], bot = [xB - ext * Math.cos(a), gapY + ext * Math.sin(a)];
    C.add('<line class="ray" x1="' + f1(top[0]) + '" y1="' + f1(top[1]) + '" x2="' + f1(bot[0]) + '" y2="' + f1(bot[1]) + '"/>');
    C.grow(top[0], top[1]); C.grow(bot[0], bot[1]);
    if (names[0] != null) C.text("vn", W + 7, 5, names[0], "start");
    if (names[1] != null) C.text("vn", W + 7, gapY + 5, names[1], "start");
    if (names[2] != null) C.text("vn", top[0] + 13 * Math.cos(a), top[1] - 13 * Math.sin(a) + 5, names[2], "middle");
    var spans = { 1: [deg, 180], 2: [0, deg], 3: [180, 180 + deg], 4: [180 + deg, 360] };
    Object.keys(o.at || {}).forEach(function (key) {
      var kq = +key, t = o.at[key], q = ((kq - 1) % 4) + 1, cx = kq <= 4 ? xT : xB, cy = kq <= 4 ? 0 : gapY, sp = spans[q], span = sp[1] - sp[0], mid = (sp[0] + sp[1]) / 2 * rad;
      if (t == null) return;
      C.add('<path class="arc" d="M' + f1(cx + 14 * Math.cos(sp[0] * rad)) + " " + f1(cy - 14 * Math.sin(sp[0] * rad)) + "A14 14 0 0 0 " + f1(cx + 14 * Math.cos(sp[1] * rad)) + " " + f1(cy - 14 * Math.sin(sp[1] * rad)) + '"/>');
      var far = Math.max(27, Math.min(48, 15 / Math.sin(span / 2 * rad)));
      C.text("an", cx + far * Math.cos(mid), cy - far * Math.sin(mid) + 5, t, "middle");
      said.push({ n: kq, label: plain(t) });
    });
    return C.svg(F().parallels({ names: names, angles: said }), "forma", o.title);
  }
  // circle({ title, r: "5 cm" }) or circle({ d: "10 cm" }): a circle with its radius or its
  // diameter drawn and labelled. `center: "O"` names the centre. `part: 0.5` draws a half
  // circle (the flat side down) and `part: 0.25` a quarter of a circle.
  function circle(o) {
    var R = 62, C = canvas(), part = o.part || 1;
    if (part === 1) { C.add('<circle class="shape" cx="0" cy="0" r="' + R + '"/>'); C.grow(-R, -R); C.grow(R, R); }
    else if (part === 0.5) { C.add('<path class="shape" d="M' + -R + " 0A" + R + " " + R + " 0 0 1 " + R + ' 0Z"/>'); C.grow(-R, -R); C.grow(R, 0); }
    else { C.add('<path class="shape" d="M0 0L' + R + " 0A" + R + " " + R + " 0 0 0 0 " + -R + 'Z"/>'); C.grow(0, -R); C.grow(R, 0); }
    if (o.d != null) {
      if (part === 1) C.add('<line class="dash" x1="' + -R + '" y1="0" x2="' + R + '" y2="0"/>');
      C.text("sd", part === 0.25 ? R / 2 : 0, part === 1 ? -8 : 18, o.d, "middle");
    }
    if (o.r != null) {
      if (part === 1) {
        var x = R * Math.cos(Math.PI / 5), y = -R * Math.sin(Math.PI / 5);
        C.add('<line class="dash" x1="0" y1="0" x2="' + f1(x) + '" y2="' + f1(y) + '"/>');
        C.text("sd", x / 2 - 6, y / 2 - 7, o.r, "end");
      } else C.text("sd", R / 2, 18, o.r, "middle");
    }
    if (part !== 0.25 || o.center != null) C.add('<circle class="pt" cx="0" cy="0" r="2.6"/>');
    if (o.center != null) C.text("vn", -9, part === 1 ? 17 : -8, o.center, "end");
    return C.svg(F().circle({ part: part, r: o.r != null ? plain(o.r) : null, d: o.d != null ? plain(o.d) : null, center: o.center != null ? o.center : null }), "forma", o.title);
  }
  // cylinder({ title, r: "2 m", h: "5 m", shape: [2, 5] }): a cylinder standing up, with its
  // radius (or `d`, its diameter) drawn on the top and its height at the left. `shape` is
  // [radius, height] as numbers, for the proportion (default [1, 2]).
  function cylinder(o) {
    var sh = o.shape || [1, 2], k = Math.min(70 / sh[0], 140 / sh[1]), rx = sh[0] * k, ry = rx * 0.3, ht = sh[1] * k, C = canvas();
    C.grow(-rx, -ry); C.grow(rx, ht + ry);
    C.add('<path class="shape" d="M' + f1(-rx) + " 0V" + f1(ht) + "A" + f1(rx) + " " + f1(ry) + " 0 0 0 " + f1(rx) + " " + f1(ht) + 'V0Z"/>' +
      '<ellipse class="shape top" cx="0" cy="0" rx="' + f1(rx) + '" ry="' + f1(ry) + '"/>');
    if (o.d != null) { C.add('<line class="dash" x1="' + f1(-rx) + '" y1="0" x2="' + f1(rx) + '" y2="0"/>'); C.text("sd", 0, -ry - 6, o.d, "middle"); }
    else if (o.r != null) { C.add('<line class="dash" x1="0" y1="0" x2="' + f1(rx) + '" y2="0"/><circle class="pt" cx="0" cy="0" r="2.4"/>'); C.text("sd", 0, -ry - 6, o.r, "middle"); }
    if (o.h != null) C.text("sd", -rx - 8, ht / 2 + 5, o.h, "end");
    return C.svg(F().cylinder({ r: o.r != null ? plain(o.r) : null, d: o.d != null ? plain(o.d) : null, h: o.h != null ? plain(o.h) : null }), "forma", o.title);
  }
  // venn({ title, names: ["Inglês", "Espanhol"], in: { a: "12", ab: "5", b: "8", out: "3" } }):
  // two or three circles that overlap, with a text in each region. For two sets the regions
  // are a (only the first), b (only the second), ab (both) and out (neither). For three:
  // a, b, c (only one), ab, ac, bc (exactly those two), abc (all three) and out. A region left
  // out stays blank. `out` or `box: true` draws the rectangle around the circles. Texts are
  // short: a number, "x", "?".
  function venn(o) {
    var C = canvas(), three = o.names.length === 3, v = o["in"] || {}, r = three ? 52 : 56;
    var cs = three ? [[72, 62], [138, 62], [105, 118]] : [[62, 66], [138, 66]];
    var at = three ? { a: [44, 50], b: [166, 50], c: [105, 150], ab: [105, 40], ac: [74, 101], bc: [136, 101], abc: [105, 84] } : { a: [36, 71], ab: [100, 71], b: [164, 71] };
    var boxed = o.box || v.out != null, bottom = three ? 176 : 126;
    if (boxed) { C.add('<rect class="uni" x="-16" y="-24" width="242" height="' + (bottom + 44) + '" rx="4"/>'); C.grow(-16, -24); C.grow(226, bottom + 20); }
    cs.forEach(function (c, i) { C.add('<circle class="set v' + (i + 1) + '" cx="' + c[0] + '" cy="' + c[1] + '" r="' + r + '"/>'); C.grow(c[0] - r, c[1] - r); C.grow(c[0] + r, c[1] + r); });
    C.text("vn", three ? 46 : 48, -4, o.names[0], "middle"); C.text("vn", three ? 164 : 152, -4, o.names[1], "middle");
    if (three) C.text("vn", 105, 190, o.names[2], "middle");
    Object.keys(at).forEach(function (key) { if (v[key] != null) C.text("in", at[key][0], at[key][1] + 5, v[key], "middle"); });
    if (v.out != null) C.text("in", 216, bottom + 13, v.out, "end");
    var reg = {}; Object.keys(at).concat(["out"]).forEach(function (key) { reg[key] = v[key] != null ? plain(v[key]) : null; });
    return C.svg(F().venn({ names: o.names.map(plain), regions: reg, box: !!boxed }), "conj", o.title);
  }
  // euler({ title, names: ["Gatos", "Felinos"], rel: "in" }): how two or three groups stand
  // to each other, drawn as ovals with the names written in them.
  //   "in"       the first is wholly inside the second (todo A é B)
  //   "cross"    the two overlap in part (algum A é B)
  //   "apart"    the two do not touch (nenhum A é B)
  //   "chain"    three groups: the first inside the second, the second inside the third
  //   "in-apart" three groups: the first inside the second, the third apart from both
  //   "two-in"   three groups: the first and the second, apart from each other, inside the third
  // `dot: { at: "a", name: "Rex" }` puts one named point in a region of a two-group drawing:
  // "a" inside the first only ("in": inside the first), "b" inside the second but outside the
  // first, "ab" where they overlap ("cross" only), "out" outside both. Names of at most 12
  // letters (9 in the three-group drawings, 6 for the point).
  function euler(o) {
    var C = canvas(), N = o.names, rel = o.rel, E = [], T = [], D = {};
    if (rel === "in") { E = [[0, 0, 104, 62, 2], [-14, 22, 50, 28, 1]]; T = [[-14, 21, 0], [0, -32, 1]]; D = { a: [-44, 37], b: [80, 6, 1], out: [-112, -52] }; }
    else if (rel === "cross") { E = [[-42, 0, 70, 46, 1], [42, 0, 70, 46, 2]]; T = [[-56, -56, 0], [56, -56, 1]]; D = { a: [-76, 4], ab: [0, 4], b: [76, 4], out: [118, 46] }; }
    else if (rel === "apart") { E = [[-62, 0, 56, 36, 1], [62, 0, 56, 36, 2]]; T = [[-62, 5, 0], [62, 5, 1]]; D = { a: [-62, -18], b: [62, -18], out: [0, 44] }; }
    else if (rel === "chain") { E = [[0, 0, 112, 82, 3], [0, 16, 80, 50, 2], [0, 32, 50, 20, 1]]; T = [[0, 37, 0], [0, -14, 1], [0, -56, 2]]; }
    else if (rel === "in-apart") { E = [[-52, 0, 72, 52, 2], [-52, 18, 44, 20, 1], [80, 0, 44, 30, 3]]; T = [[-52, 23, 0], [-52, -24, 1], [80, 5, 2]]; }
    else { E = [[0, 0, 114, 64, 3], [-54, 14, 44, 22, 1], [54, 14, 44, 22, 2]]; T = [[-54, 19, 0], [54, 19, 1], [0, -36, 2]]; }
    E.forEach(function (e) { C.add('<ellipse class="set v' + e[4] + '" cx="' + e[0] + '" cy="' + e[1] + '" rx="' + e[2] + '" ry="' + e[3] + '"/>'); C.grow(e[0] - e[2], e[1] - e[3]); C.grow(e[0] + e[2], e[1] + e[3]); });
    T.forEach(function (t) { C.text("vn", t[0], t[1], N[t[2]], "middle"); });
    if (o.dot && D[o.dot.at]) {
      var p = D[o.dot.at];
      C.add('<circle class="pt" cx="' + p[0] + '" cy="' + p[1] + '" r="3"/>'); C.grow(p[0], p[1]);
      if (o.dot.name != null) C.text("an", p[0] + (p[2] ? -6 : 6), p[1] + 5, o.dot.name, p[2] ? "end" : "start");
    }
    return C.svg(F().euler({ rel: rel, names: N.map(plain), dot: o.dot ? { at: o.dot.at, name: o.dot.name != null ? plain(o.dot.name) : null } : null }), "conj", o.title);
  }
  // shapes({ title, items: ["tri", "sq", "circ*", "tri", "sq", "?"], labels: true }): a row of
  // small figures, for a sequence. Each item is a figure name, with "*" after it for the
  // painted one: tri, sq, circ, pent, hex, star, diam (a square standing on a corner), cross;
  // an arrow by where it points: up, right, down, left, ne, se, sw, nw; "?" for the one to be
  // found; "..." for figures left out; any other text is written as it is ("A", "12").
  // `labels: true` writes the position under each figure (an "..." takes no number);
  // `labels: ["1ª", "2ª", null, "50ª"]` gives the texts. Eight figures fit in a row; more
  // wrap to a second and a third row (24 at most).
  var SHAPES = { tri: 1, sq: 1, circ: 1, pent: 1, hex: 1, star: 1, diam: 1, cross: 1, up: 1, right: 1, down: 1, left: 1, ne: 1, se: 1, sw: 1, nw: 1 };
  function shapeMark(kind, on, cx, cy) {
    var cls = 'class="sy' + (on ? " on" : "") + '"', s = 11, pts = [], i, a;
    function reg(m, rot, rr) { var out = []; for (i = 0; i < m; i++) { a = rot + i * 2 * Math.PI / m; out.push(f1(cx + (rr || s) * Math.cos(a)) + " " + f1(cy + (rr || s) * Math.sin(a))); } return out; }
    if (kind === "circ") return "<circle " + cls + ' cx="' + cx + '" cy="' + cy + '" r="' + (s - 1) + '"/>';
    if (kind === "sq") return "<rect " + cls + ' x="' + (cx - s + 1.5) + '" y="' + (cy - s + 1.5) + '" width="' + (2 * s - 3) + '" height="' + (2 * s - 3) + '"/>';
    if (kind === "tri") pts = reg(3, -Math.PI / 2, s + 1);
    else if (kind === "diam") pts = reg(4, 0);
    else if (kind === "pent") pts = reg(5, -Math.PI / 2);
    else if (kind === "hex") pts = reg(6, 0);
    else if (kind === "star") { for (i = 0; i < 10; i++) { a = -Math.PI / 2 + i * Math.PI / 5; var rr = i % 2 ? 5 : s + 1; pts.push(f1(cx + rr * Math.cos(a)) + " " + f1(cy + rr * Math.sin(a))); } }
    else if (kind === "cross") pts = [[-4, -11], [4, -11], [4, -4], [11, -4], [11, 4], [4, 4], [4, 11], [-4, 11], [-4, 4], [-11, 4], [-11, -4], [-4, -4]].map(function (p) { return f1(cx + p[0]) + " " + f1(cy + p[1]); });
    else {
      var turn = { right: 0, se: 45, down: 90, sw: 135, left: 180, nw: 225, up: 270, ne: 315 }[kind] * Math.PI / 180;
      pts = [[-11, -3], [1, -3], [1, -8], [11, 0], [1, 8], [1, 3], [-11, 3]].map(function (p) { return f1(cx + p[0] * Math.cos(turn) - p[1] * Math.sin(turn)) + " " + f1(cy + p[0] * Math.sin(turn) + p[1] * Math.cos(turn)); });
    }
    return "<path " + cls + ' d="M' + pts.join("L") + 'Z"/>';
  }
  function shapes(o) {
    var C = canvas(), per = 8, cell = 38, lab = o.labels, rowH = 34 + (lab ? 17 : 0), pos = 0, said = [];
    o.items.forEach(function (it, i) {
      var cx = (i % per) * cell + cell / 2, cy = Math.floor(i / per) * rowH + 17, on = /\*$/.test(it), kind = it.replace(/\*$/, ""), text = null;
      C.grow(cx - cell / 2, cy - 17); C.grow(cx + cell / 2, cy + 17);
      if (it === "...") C.text("sx", cx, cy + 5, "…", "middle");
      else {
        pos++;
        if (it === "?") { C.add('<rect class="unk" x="' + (cx - 12) + '" y="' + (cy - 12) + '" width="24" height="24" rx="3"/>'); C.text("sx", cx, cy + 5, "?", "middle"); }
        else if (SHAPES[kind]) C.add(shapeMark(kind, on, cx, cy));
        else { text = it; C.text("sx", cx, cy + 5, it, "middle"); }
      }
      var under = lab === true ? (it === "..." ? null : String(pos)) : lab ? lab[i] : null;
      if (under != null) C.text("tk", cx, cy + 30, under, "middle");
      said.push({ kind: it === "..." ? "gap" : it === "?" ? "unknown" : SHAPES[kind] ? kind : "text", on: on, text: text != null ? plain(text) : null, label: under != null ? plain(under) : null });
    });
    return C.svg(F().shapes(said), "seq", o.title);
  }
  // tiles({ title, figs: [["x"], ["xx", "x."], ["xxx", "x..", "x.."]], labels: ["Figura 1", "Figura 2", "Figura 3"] }):
  // small figures made of squares, side by side, for a pattern that grows or moves. Each
  // figure is a list of rows, top first, and each row a text with one character per place:
  // "x" a painted square, "o" a white square, "@" a painted ball, "." nothing. Up to 5
  // figures; together their columns (plus one per gap) must not pass 19.
  function tiles(o) {
    var C = canvas(), u = 16, x = 0, said = [], tall = Math.max.apply(null, o.figs.map(function (f) { return f.length; }));
    o.figs.forEach(function (f, k) {
      var cols = Math.max.apply(null, f.map(function (r) { return r.length; })), top = (tall - f.length) * u, wide = Math.max(cols * u, o.labels && o.labels[k] != null ? tw(o.labels[k]) * 0.86 : 0), left = x + (wide - cols * u) / 2;
      f.forEach(function (row, j) {
        row.split("").forEach(function (ch, i) {
          var px = left + i * u, py = top + j * u;
          if (ch === "x" || ch === "o") C.add('<rect class="' + (ch === "x" ? "f1" : "f0") + '" x="' + f1(px + 1) + '" y="' + (py + 1) + '" width="' + (u - 2) + '" height="' + (u - 2) + '" rx="1.5"/>');
          else if (ch === "@") C.add('<circle class="f1" cx="' + f1(px + u / 2) + '" cy="' + (py + u / 2) + '" r="' + (u / 2 - 1.5) + '"/>');
        });
      });
      C.grow(x, 0); C.grow(x + wide, tall * u);
      if (o.labels && o.labels[k] != null) C.text("tk", x + wide / 2, tall * u + 15, o.labels[k], "middle");
      said.push({ label: o.labels && o.labels[k] != null ? plain(o.labels[k]) : null, rows: f.slice() });
      x += wide + 20;
    });
    return C.svg(F().tiles(said), "seq", o.title);
  }
  // ---- Sums done by hand: a sum set out in columns, and a long division. ----
  // Both work the sum out themselves, so the picture cannot disagree with the arithmetic.
  function digits(n) { return String(n).split("").map(Number); }
  // the pieces of a hand-written sum, placed on a grid of columns and rows
  function sheet() {
    var cw = 22, rh = 30, h = "";
    return {
      // a digit or a sign in the middle of column c, on row r
      put: function (c, r, t, cls) { h += '<text class="dg' + (cls ? " " + cls : "") + '" x="' + (c * cw + cw / 2) + '" y="' + (r * rh + (cls === "hd" ? 11 : 22)) + '">' + t + "</text>"; },
      // a small figure over column c of row r: a carried digit, or what a digit became
      small: function (c, r, t) { h += '<text class="cy" x="' + (c * cw + cw / 2) + '" y="' + (r * rh + 1) + '">' + t + "</text>"; },
      // a stroke through the digit at column c, row r
      strike: function (c, r) { h += '<line class="strike" x1="' + (c * cw + 4) + '" y1="' + (r * rh + 24) + '" x2="' + (c * cw + cw - 4) + '" y2="' + (r * rh + 8) + '"/>'; },
      // a rule under row r, from column a to column b
      rule: function (a, b, r) { h += '<line class="rule" x1="' + (a * cw + 2) + '" y1="' + ((r + 1) * rh - 1) + '" x2="' + ((b + 1) * cw - 2) + '" y2="' + ((r + 1) * rh - 1) + '"/>'; },
      line: function (x1, y1, x2, y2) { h += '<line class="rule" x1="' + x1 + '" y1="' + y1 + '" x2="' + x2 + '" y2="' + y2 + '"/>'; },
      cw: cw, rh: rh,
      svg: function (cols, rows, label, title, top) {
        var W = cols * cw, H = rows * rh + 4, t = top || 0;
        return '<div class="fig conta">' + (title ? '<p class="fig-t">' + title + "</p>" : "") +
          '<svg viewBox="0 ' + (-t) + " " + W + " " + (H + t) + '" style="max-width:' + (W / 16).toFixed(2) + 'rem" role="img" aria-label="' + label + '">' + h + "</svg></div>";
      }
    };
  }
  // column({ op: "+", nums: [478, 256] }): a sum set out in columns, the way it is done by hand,
  // with the digits that are carried written small over the next column. `op` is "+", "-" or
  // "x" (the signs "−" and "×" work too). `nums` are whole numbers: two to four for "+", two
  // for "-" (the larger first) and for "x" (the one with more digits first).
  //   "-" shows the regrouping: a digit that lent is struck through with its new value over it,
  //       and a digit that received shows its new value (13 over a 3).
  //   "x" by one digit shows the carried digits; by two or three digits it shows one line per
  //       digit of the multiplier and then their sum.
  //   upto: 2        only the first two columns from the right are worked out (0 sets the sum
  //                  out with nothing done). In "x" by two or three digits it counts the lines
  //                  that are done, and the final sum appears only when `upto` is left out.
  //   marks: false   leaves out the carried digits and the regrouping
  //   result: false  leaves the answer line empty. result: "724" writes that instead of the
  //                  right answer, with no marks, for a question that asks to find a mistake.
  //   heads: ["C", "D", "U"]   a letter over each column, from the right, to name the places
  function conta(o) {
    var op = o.op === "-" || o.op === "−" ? "−" : o.op === "x" || o.op === "×" || o.op === "*" ? "×" : "+";
    var nums = o.nums, S = sheet(), marks = o.marks !== false && typeof o.result !== "string", r, c, i, k;
    var a = nums[0], b = nums[1], long = op === "×" && b > 9;
    var res = op === "+" ? nums.reduce(function (x, y) { return x + y; }, 0) : op === "−" ? a - b : a * b;
    var parts = long ? digits(b).reverse().map(function (d, k) { return a * d * Math.pow(10, k); }) : [];
    var width = Math.max.apply(null, nums.concat([res]).concat(parts).map(function (n) { return String(n).length; }));
    if (typeof o.result === "string") width = Math.max(width, o.result.length);
    var cols = width + 1, top = o.heads ? 1 : 0, row = top, all = o.upto == null;
    var col = function (place) { return cols - 1 - place; };     // place 0 is the units
    var write = function (n, r, cls) { var t = String(n); for (var i = 0; i < t.length; i++) S.put(cols - t.length + i, r, t.charAt(i), cls); };
    if (o.heads) o.heads.slice().reverse().forEach(function (t, k) { S.put(col(k), 0, t, "hd"); });
    // the numbers, the sign beside the last one, and the rule
    nums.forEach(function (n, k) { write(n, row + k); });
    S.put(Math.max(0, cols - 1 - Math.max.apply(null, nums.map(function (n) { return String(n).length; }))), row + nums.length - 1, op, "sg");
    S.rule(0, cols - 1, row + nums.length - 1);
    var first = row, under = row + nums.length, opw = Math.max.apply(null, nums.map(function (n) { return String(n).length; }));
    var done = all ? width : o.upto, shown = "";
    if (!long) {
      // column by column from the right
      var carry = 0, cur = digits(a).reverse(), sub = op === "−" ? digits(b).reverse() : null, changed = {}, out = [];
      for (k = 0; k < width && k < done; k++) {
        if (op === "+") {
          var sum = carry; nums.forEach(function (n) { sum += Math.floor(n / Math.pow(10, k)) % 10; });
          out.push(sum % 10); carry = Math.floor(sum / 10);
          if (carry && marks && k + 1 < opw) S.small(col(k + 1), first, carry);
        } else if (op === "×") {
          var p = (Math.floor(a / Math.pow(10, k)) % 10) * b + carry;
          out.push(p % 10); carry = Math.floor(p / 10);
          if (carry && marks && k + 1 < String(a).length) S.small(col(k + 1), first, carry);
        } else {
          var need = sub[k] || 0;
          if ((cur[k] || 0) < need) {
            var j = k + 1; while (!cur[j]) j++;
            cur[j]--; changed[j] = true; for (i = j - 1; i > k; i--) { cur[i] = 9; changed[i] = true; }
            cur[k] += 10; changed[k] = true;
          }
          out.push((cur[k] || 0) - need);
        }
      }
      if (op === "−" && marks) Object.keys(changed).forEach(function (j) { S.strike(col(+j), first); S.small(col(+j), first, cur[j]); });
      // the answer: every digit when the sum is finished, else the columns done so far
      if (o.result === false) shown = "";
      else if (typeof o.result === "string") shown = o.result;
      else if (done >= width) shown = String(res);
      else shown = out.reverse().join("");
      if (shown !== "") { var t = String(shown); for (i = 0; i < t.length; i++) S.put(cols - t.length + i, under, t.charAt(i), "res"); }
      row = under + 1;
    } else {
      // one line for each digit of the multiplier, then their sum
      var lines = all ? parts.length : Math.min(o.upto, parts.length);
      for (k = 0; k < lines; k++) write(parts[k], under + k);
      row = under + Math.max(lines, 1);
      if (all && o.result !== false) {
        S.put(Math.max(0, cols - 1 - String(parts[parts.length - 1]).length), under + parts.length - 1, "+", "sg");
        S.rule(0, cols - 1, under + parts.length - 1);
        write(typeof o.result === "string" ? o.result : res, under + parts.length, "res");
        shown = typeof o.result === "string" ? o.result : String(res);
        row = under + parts.length + 1;
      }
    }
    var whole = typeof o.result === "string" || (shown !== "" && (long || done >= width));
    var label = F().column({ op: op, nums: nums.map(num), result: whole ? (typeof o.result === "string" ? o.result : num(res)) : null, part: !whole && shown !== "" ? shown : null });
    return S.svg(cols, row, label, o.title, marks && !long ? 12 : 0);
  }
  // division({ a: 962, b: 2 }): a long division set out the way Brazilian schools do it (the
  // "chave"): the dividend at the left, the divisor at its right in a bracket, the quotient
  // under the divisor. Under the dividend, each step shows what is subtracted and what is
  // left, with the next digit brought down beside it. `a` and `b` are whole numbers.
  // A step whose quotient digit is 0 subtracts nothing: the next digit is brought down at once.
  //   upto: 2   only the first two digits of the quotient are worked out (0 sets the division
  //             out with nothing done)
  function chave(o) {
    var a = o.a, b = o.b, S = sheet(), da = digits(a), n = da.length, q = Math.floor(a / b), rem = a % b;
    // the steps: each takes the digits up to column `end` and gives one digit of the quotient
    var steps = [], cur = 0, started = false, i;
    for (i = 0; i < n; i++) {
      cur = cur * 10 + da[i];
      if (!started && cur < b && i < n - 1) continue;
      started = true;
      var d = Math.floor(cur / b);
      steps.push({ end: i, value: cur, digit: d, product: d * b, left: cur - d * b });
      cur -= d * b;
    }
    var done = o.upto == null ? steps.length : Math.min(o.upto, steps.length), qd = String(q), right = Math.max(String(b).length, qd.length);
    var cols = 1 + n + 1 + right, x0 = 1, row = 0, k;
    var write = function (v, end, r, cls) { var t = String(v); for (var i = 0; i < t.length; i++) S.put(x0 + end - t.length + 1 + i, r, t.charAt(i), cls); };
    for (i = 0; i < n; i++) S.put(x0 + i, 0, da[i]);
    // the bracket, the divisor and the quotient
    var bx = (x0 + n) * S.cw + S.cw / 2;
    S.line(bx, 2, bx, 2 * S.rh - 2); S.line(bx, S.rh, cols * S.cw - 2, S.rh);
    String(b).split("").forEach(function (t, i) { S.put(x0 + n + 1 + i, 0, t); });
    for (k = 0; k < done; k++) S.put(x0 + n + 1 + k, 1, qd.charAt(k), "res");
    // the work under the dividend; r is the row of the number being divided at this step
    var r = 0;
    for (k = 0; k < done; k++) {
      var st = steps[k];
      if (k > 0) S.put(x0 + st.end, r, da[st.end]);      // the next digit comes down beside what was left
      if (st.digit === 0) continue;                  // nothing to subtract: the next digit comes down on the same row
      var w = Math.max(String(st.value).length, String(st.product).length);
      write(st.product, st.end, r + 1);
      S.put(x0 + st.end - w, r + 1, "−", "sg");
      S.rule(x0 + st.end - w + 1, x0 + st.end, r + 1);
      // what is left; a 0 is written when another digit will come down, and at the very end
      write(st.left, st.end, r + 2, k === steps.length - 1 ? "res" : "");
      r += 2;
    }
    var rows = Math.max(2, r + 1), whole = done === steps.length;
    var label = F().division({ a: num(a), b: num(b), quotient: whole ? num(q) : done ? qd.slice(0, done) : null, rest: whole ? num(rem) : null, whole: whole });
    return S.svg(cols, rows, label, o.title);
  }
  // Keeps a written amount on one line: a non-breaking space after the money sign ("R$ 20")
  // and, where thousands are set apart by a space, inside the number ("1 000").
  function fmt(html) {
    var n = N(), money = n.money ? n.money + " " : null, spaced = n.group === " ";
    if (!money && !spaced) return html;
    // only in the text, never inside a tag (an SVG's numbers must keep their plain spaces)
    return html.replace(/(<[^>]*>)|([^<]+)/g, function (m, tag, text) {
      if (tag) return tag;
      if (money) text = text.split(money).join(n.money + "\u00a0");
      return spaced ? text.replace(/(\d) (\d{3})/g, "$1\u00a0$2").replace(/(\d) (\d{3})/g, "$1\u00a0$2") : text;
    });
  }

  var lessons = {}, sets = {};
  M = {
    IC_OK: IC_OK, IC_NO: IC_NO,
    chain: chain, calc: calc, step: step, aside: aside, tip: tip, table: table, fmt: fmt, code: code, c: c,
    frac: frac, mixedNumber: misto, numberLine: reta, bars: barras, lines: linhas, pie: setores,
    strips: tiras, grid: grade, rect: retangulo, block: bloco, tree: arvore,
    column: conta, division: chave,
    polygon: polygon, angles: angles, parallels: parallels, circle: circle, cylinder: cylinder,
    venn: venn, euler: euler, shapes: shapes, tiles: tiles,
    // the same helpers under their Portuguese names
    misto: misto, reta: reta, barras: barras, linhas: linhas, setores: setores,
    tiras: tiras, grade: grade, retangulo: retangulo, bloco: bloco, arvore: arvore,
    lang: null,     // the language table, set by lang/<code>.js
    lessons: lessons,
    lesson: function (id, data) { lessons[id] = data; },
    // a bank of mixed questions for a module or for a whole unit (see MA.course.sets)
    sets: sets,
    mixed: function (id, data) { sets[id] = data; },
    course: null,
    engine: null
  };
  return M;
})();
if (typeof module !== "undefined" && module.exports) module.exports = MA;
