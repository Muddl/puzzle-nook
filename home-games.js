// The Games part of the home page: someone's own games, then every game of ours, or one kind at a time.
(function () {
  "use strict";
  var home = window.home;
  if (!home) return;
  var $ = home.$, load = home.load, save = home.save, still = home.still, el = home.el, website = home.website,
    pictureOf = home.pictureOf, called = home.called, link = home.link, details = home.details, isMarked = home.isMarked,
    CHECK = home.CHECK, dayNumber = home.dayNumber, openSheet = home.openSheet;

  // ---- The menus ----
  var HEART = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20.5S3.5 15.4 3.5 9.2A4.6 4.6 0 0 1 12 6.8a4.6 4.6 0 0 1 8.5 2.4c0 6.2-8.5 11.3-8.5 11.3z"/></svg>';

  function row(p) {
    var li = el("li", "puzzle");
    var words = el("span"), more = el("span", "more"), info = details(p, "span");
    words.appendChild(el("span", "name", called(p)));
    if (p.time !== website(p)) words.appendChild(info.meta); // a puzzle added from a link has its website as its time
    [info.about].concat(info.rest).forEach(function (n) { more.appendChild(n); });
    var play = link(p, "pill");
    var heart = el("button", "heart");
    heart.type = "button";
    heart.innerHTML = HEART;
    heart.setAttribute("aria-label", "Favorite " + called(p));
    heart.setAttribute("aria-pressed", String(load("favorites", []).indexOf(p.name) >= 0));
    heart.addEventListener("click", function () {
      var favorites = load("favorites", []), at = favorites.indexOf(p.name);
      if (at < 0) favorites.push(p.name); else favorites.splice(at, 1);
      save("favorites", favorites);
      heart.setAttribute("aria-pressed", String(at < 0));
      showYours(true);
    });
    [pictureOf(p), words, heart, play, more].forEach(function (n) { li.appendChild(n); });
    return li;
  }

  function rows(items) {
    var list = el("ul");
    items.forEach(function (p) { list.appendChild(row(p)); });
    return list;
  }
  // The ones on other websites, in a menu of their own, kind by kind.
  function websites(items) {
    var out = [el("p", "hint", "These open on other websites, which may show ads. If one ever asks you to pay or sign up, just come back and pick another.")];
    home.groups.forEach(function (g) {
      var some = items.filter(function (p) { return p.group === g; });
      if (some.length) out.push(el("h3", "away", g), rows(some));
    });
    return out;
  }
  // Other websites can't open without a signal, but everything of ours can.
  function showOffline() {
    openSheet("No internet right now", [el("p", "hint", "That one is on another website, so it has to wait. These play right here:"),
      rows(home.puzzles.filter(function (p) { return !website(p); }))]);
  }

  // A game laid out like an app, one tap from opening.
  function icon(p) {
    var li = el("li"), a = link(p, "icon"), got = isMarked("urls", p);
    a.textContent = "";
    a.removeAttribute("aria-label"); // its name is all it needs
    a.appendChild(pictureOf(p));
    a.appendChild(el("span", "", called(p)));
    if (website(p)) {
      var away = window.drawPicture("globe");
      away.className = "elsewhere";
      away.removeAttribute("aria-hidden");
      away.setAttribute("role", "img");
      away.setAttribute("aria-label", "on another website" + (p.subscription ? ", needs a subscription" : ""));
      a.appendChild(away);
    }
    if (got) {
      a.classList.add("got");
      a.firstChild.insertAdjacentHTML("beforeend", CHECK);
      a.insertAdjacentHTML("beforeend", '<i role="img" aria-label="finished today"></i>');
    }
    li.appendChild(a);
    return li;
  }
  function icons(list, items) {
    list.textContent = "";
    items.forEach(function (p) { list.appendChild(icon(p)); });
  }

  // ---- "Your games": the favorites in the order they were picked, then the ones played on the most days lately. ----
  var ROOM = 8;
  function favorites() {
    var all = home.puzzles.concat(load("added", []));
    return load("favorites", []).map(function (name) { return all.filter(function (p) { return p.name === name; })[0]; }).filter(Boolean);
  }
  function yours() {
    var hearts = favorites(), played = load("played", {}), today = dayNumber(new Date()), name = window.daily && window.daily.gameName || String;
    // Only the days before today put them in order, so nothing moves under a finger. One that's new today goes at the end.
    var most = home.puzzles.concat(load("added", [])).map(function (p, i) {
      var days = Array.isArray(played[name(p.url)]) ? played[name(p.url)] : [], before = days.filter(function (d) { return d < today && d > today - 30; });
      return { puzzle: p, at: i, now: days.indexOf(today) >= 0, many: before.length, last: Math.max.apply(null, before.concat(0)) };
    }).filter(function (one) { return (one.many || one.now) && hearts.indexOf(one.puzzle) < 0; });
    most.sort(function (a, b) { return b.many - a.many || b.last - a.last || a.at - b.at; });
    return hearts.concat(most.slice(0, Math.max(0, ROOM - hearts.length)).map(function (one) { return one.puzzle; }));
  }
  // They're in two places: a few under today's three, and all of them at the top of Games.
  function showYours(tapped) {
    var items = yours(), all = $("yours"), few = $("mine"), list = $("every"), was = list && list.getBoundingClientRect().top, page = document.documentElement;
    if (all) {
      all.hidden = !items.length;
      icons(all.querySelector(".icons"), items);
      $("every-label").hidden = !items.length; // on its own it would only say "Games" twice
      // What's below stays where it was, under the finger that tapped a heart. Chrome would see to it too, a moment later, and Safari wouldn't.
      if (tapped) {
        var along = $("kinds").scrollLeft;
        showKinds(); // "Favorites" comes with the first heart, and goes with the last
        $("kinds").scrollLeft = along;
        page.style.overflowAnchor = "none";
        scrollBy(0, list.getBoundingClientRect().top - was);
        // A short list on a tall screen leaves the page nowhere to go, so it gets the room.
        if (list.getBoundingClientRect().top - was > 1) {
          list.style.minHeight = innerHeight + "px";
          scrollBy(0, list.getBoundingClientRect().top - was);
        }
        requestAnimationFrame(function () { requestAnimationFrame(function () { page.style.overflowAnchor = ""; }); });
      }
    }
    if (few) {
      few.querySelector("section").hidden = !items.length;
      icons(few.querySelector(".icons"), items.slice(0, 4));
    }
  }

  // ---- Every game: all of ours to begin with, or one kind at a time, with a line about each and a heart. ----
  var LIKED = "Favorites", AWAY = "Other websites", SHORT = { "Pictures and places": "Pictures", "Just for fun": "Fun" };
  function kinds() {
    var out = favorites().length || home.kind === LIKED ? [LIKED] : [];
    home.groups.forEach(function (g) { if (home.puzzles.some(function (p) { return p.group === g && !website(p); })) out.push(g); });
    return out.concat(home.puzzles.some(website) ? AWAY : []);
  }
  function showKinds() {
    var box = $("kinds"), all = kinds();
    if (all.indexOf(home.kind) < 0) home.kind = "";
    box.textContent = "";
    [""].concat(all).forEach(function (name) {
      var b = el("button", "chip", name ? SHORT[name] || name : "All");
      b.type = "button";
      b.setAttribute("data-menu", name || "All");
      b.setAttribute("aria-pressed", String(name === home.kind));
      b.addEventListener("click", function () { pickKind(name); });
      box.appendChild(b);
    });
  }
  function pickKind(name) {
    var box = $("kinds"), at = box.scrollLeft, had = box.contains(document.activeElement);
    home.kind = name;
    showKinds();
    showEvery(true);
    var now = box.querySelector("[aria-pressed=true]");
    box.scrollLeft = at;
    if (had) now.focus({ preventScroll: true });
    // The whole of it in sight, and a bit of the next one, so it shows that there are more.
    var to = Math.max(0, Math.min(now.offsetLeft - 48, Math.max(at, now.offsetLeft + now.offsetWidth + 48 - box.clientWidth)));
    if (box.scrollTo) box.scrollTo({ left: to, behavior: still() ? "auto" : "smooth" }); else box.scrollLeft = to;
  }
  function showEvery(fresh) {
    var box = $("every"), ours = home.puzzles.filter(function (p) { return !website(p); });
    if (!box) return;
    box.textContent = box.style.minHeight = "";
    if (!home.kind) {
      box.appendChild(el("ul", "icons"));
      icons(box.lastChild, ours);
    } else (home.kind === LIKED ? [rows(favorites())] : home.kind === AWAY ? websites(home.puzzles.filter(website)) : [rows(ours.filter(function (p) { return p.group === home.kind; }))])
      .forEach(function (part) { box.appendChild(part); });
    box.classList.toggle("sheet-body", !!home.kind); // its rows look like the ones in a sheet
    box.classList.remove("fresh");
    if (fresh) { void box.offsetWidth; box.classList.add("fresh"); }
  }
  function showGames() {
    var shelf = $("shelf");
    if (!shelf) { // a copy of the page saved before an update
      if (!$("tiles")) return;
      shelf = el("div", "shelf");
      shelf.id = "shelf";
      $("tiles").parentNode.insertBefore(shelf, $("tiles"));
    }
    if (!$("every")) shelf.innerHTML = '<section id="yours" hidden><h3>Your games</h3><ul class="icons"></ul></section><h3 id="every-label">Every game</h3>' +
      '<div id="kinds" class="kinds" role="group" aria-label="Kinds of games"></div><div id="every" class="every"></div>';
    showKinds();
    showEvery();
    showYours();
  }

  Object.assign(home, {
    rows: rows, showOffline: showOffline, showYours: showYours, LIKED: LIKED, kinds: kinds, pickKind: pickKind, showEvery: showEvery,
    showGames: showGames
  });
})();
