// "Your puzzles so far", from the Garden: what someone has finished, added up from what's on this device (counts.js).
(function () {
  "use strict";
  window.dressPage(); // from look.js
  var counts = window.counts, daily = window.daily, $ = function (id) { return document.getElementById(id); };
  function el(tag, className, text) {
    var node = document.createElement(tag);
    if (className) node.className = className;
    if (text) node.textContent = text;
    return node;
  }
  // The day by name, with its year once that isn't this one.
  function named(day) {
    var d = daily.dateOf(day), old = d.getFullYear() !== new Date().getFullYear();
    return d.toLocaleDateString("en-US", old ? { month: "long", day: "numeric", year: "numeric" } : { month: "long", day: "numeric" });
  }
  function entry(name) { // Word Search has one address for its Christmas puzzles and the rest, and goes by its everyday name
    var all = window.APP.puzzles.filter(function (p) { return daily.gameName(p.url) === name; });
    return all.filter(function (p) { return !p.christmas; })[0] || all[0];
  }

  var total = counts.total(), days = counts.days(), games = counts.games().filter(function (g) { return entry(g.name); });
  $("total").textContent = total ? total.toLocaleString("en-US") : "";
  $("total-words").textContent = !total ? "Nothing here yet" : total === 1 ? "puzzle finished" : "puzzles finished";
  $("days").textContent = !total ? "The first one you finish shows up here." : days > 1 ? "On " + counts.many(days, "day") + " since " + named(counts.first()) : "Off to a lovely start";
  $("bed").innerHTML = window.garden.last(7).join("");
  $("bed").hidden = !$("bed").firstChild;

  $("by-game").hidden = !total;
  $("since").textContent = games.length ? counts.since() > counts.first() ? "Counted since " + named(counts.since()) + "." : "" : "From now on, each game you finish is counted here.";
  $("since").hidden = !$("since").textContent;
  games.forEach(function (g) {
    var li = el("li"), words = el("span", "words-of"), it = entry(g.name), away = it.christmas && !document.documentElement.classList.contains("christmas");
    var row = el(away ? "span" : "a", "row"); // a tap plays it, unless it's put away until Christmas
    if (!away) row.href = it.url;
    li.appendChild(row);
    row.appendChild(window.drawPicture(it.picture));
    words.appendChild(el("b", "", it.name));
    if (g.clean) words.appendChild(el("span", "meta", g.clean === g.many ? g.many === 1 ? "With no hints" : "All with no hints" : g.clean.toLocaleString("en-US") + " with no hints"));
    row.appendChild(words);
    row.appendChild(el("span", "how-many", g.many.toLocaleString("en-US")));
    $("games").appendChild(li);
  });
  document.documentElement.classList.remove("waiting");
})();
