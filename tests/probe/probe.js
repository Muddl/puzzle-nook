// Throwaway: fills in notes, measures every square before and after, and tells the server's log.
addEventListener("load", function () { setTimeout(async function () {
  var wait = function (n) { return new Promise(function (r) { setTimeout(r, n); }); };
  var all = [].slice.call(document.querySelectorAll("#board button")), keys = [].slice.call(document.querySelectorAll("#keys button")), B = document.getElementById("board");
  var tag = new URLSearchParams(location.search).get("tag") || "";
  function m() { var t = B.getBoundingClientRect(); return all.map(function (b) { var r = b.getBoundingClientRect(); return [r.left - t.left, r.top - t.top, r.width, r.height]; }); }
  function tell(o) { return fetch("probe-says?" + encodeURIComponent(JSON.stringify(o))).catch(function () {}); }
  var a = m();
  document.getElementById("notes").click();
  all.forEach(function (b, i) { if (b.classList.contains("given")) return; b.click(); [i % 9, (i * 4 + 2) % 9].forEach(function (n) { if (!(b.querySelectorAll("small")[n] || {}).textContent) keys[n].click(); }); });
  all[40].click(); await wait(700);
  var b = m(), worst = 0, moved = 0, sizes = {};
  b.forEach(function (r, i) { var d = Math.max.apply(null, r.map(function (v, k) { return Math.abs(v - a[i][k]); })); if (d > .001) moved++; worst = Math.max(worst, d); sizes[r[2].toFixed(3) + "x" + r[3].toFixed(3)] = 1; });
  var small = B.querySelector("small"), t = B.getBoundingClientRect(); B.scrollTop = 99;
  await tell({ tag: tag, vw: innerWidth, vh: innerHeight, dpr: devicePixelRatio, ua: navigator.userAgent.replace(/.*(iPhone OS \S+).*(Version\S+).*/, "$1 $2"), board: [t.left, t.top, t.width, t.height], moved: moved, worst: worst, sizes: Object.keys(sizes), scroll: B.scrollTop, font: getComputedStyle(small).fontSize, root: getComputedStyle(document.documentElement).fontSize });
  B.scrollTop = 0;
}, 1200); });
