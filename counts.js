// What "Your puzzles so far" adds up, for its line in the Garden and its page (so-far.js). It all stays on this device.
// The garden has every day since the first one, so people who played before this came along don't start from nothing. It doesn't
// count extra puzzles, and doesn't know which game each one was: "tally" does, from daily.js, since the day it came along.
// There's never a streak, a missed day, a percentage or anyone else's number in it, on purpose.
(function () {
  "use strict";
  function load(key) { try { var v = JSON.parse(localStorage.getItem(key)); return v && typeof v === "object" ? v : {}; } catch (e) { return {}; } }
  function garden() {
    var all = load("garden"), good = {};
    Object.keys(all).forEach(function (d) { if (/^\d{5}$/.test(d) && all[d] > 0) good[d] = Math.floor(all[d]); });
    return good;
  }
  // Every game finished since the tally began, the most first: [{ name: "sudoku.html", many: 12, clean: 9, extra: 3 }].
  function games() {
    var by = {}, years = load("tally").years || {};
    Object.keys(years).forEach(function (year) {
      Object.keys(years[year] || {}).forEach(function (name) {
        var n = years[year][name], it = by[name] = by[name] || { name: name, many: 0, clean: 0, extra: 0 };
        if (!Array.isArray(n)) return;
        it.many += Number(n[0]) || 0;
        it.clean += Number(n[1]) || 0;
        it.extra += Number(n[2]) || 0;
      });
    });
    return Object.keys(by).map(function (name) { return by[name]; }).filter(function (it) { return it.many > 0; })
      .sort(function (a, b) { return b.many - a.many || (a.name < b.name ? -1 : 1); });
  }
  function sum(list) { return list.reduce(function (a, b) { return a + b; }, 0); }
  function total() { var all = garden(); return sum(Object.keys(all).map(function (d) { return all[d]; })) + sum(games().map(function (g) { return g.extra; })); }
  window.counts = {
    games: games, total: total,
    days: function () { return Math.max(Object.keys(garden()).length, total() ? 1 : 0); }, // an extra one can come before any flower
    first: function () { return Math.min.apply(null, Object.keys(garden()).map(Number).concat(window.daily.today)); },
    since: function () { return Number(load("tally").since) || window.daily.today; },
    many: function (n, one) { return n.toLocaleString("en-US") + " " + one + (n === 1 ? "" : "s"); }
  };
})();
