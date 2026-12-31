// What the parts of the home page share: what's remembered, how a puzzle is shown and opened, and the sheet that slides up.
// The parts are home-today.js, home-games.js, home-garden.js and home-settings.js, and home-start.js sets them going. What one part has
// for the others is listed at its end, and goes in window.home.
(function () {
  "use strict";

  var app = window.APP;
  function ready() { document.documentElement.classList.remove("waiting"); }
  // If puzzles.js has a typo, the friendly message already in the page stays put.
  if (!app || !Array.isArray(app.puzzles) || !app.puzzles.length) return ready();

  var $ = function (id) { return document.getElementById(id); };

  // Remember things on this phone; fall back to memory if storage is blocked.
  var memory = {};
  function load(key, fallback) {
    try {
      var saved = JSON.parse(localStorage.getItem(key));
      // Anything of the wrong kind is damaged, so it counts as nothing saved.
      return saved === null || typeof saved !== typeof fallback || Array.isArray(saved) !== Array.isArray(fallback) ? fallback : saved;
    } catch (e) { return key in memory ? memory[key] : fallback; }
  }
  function save(key, value) {
    memory[key] = value;
    try { localStorage.setItem(key, JSON.stringify(value)); } catch (e) {}
  }

  // These two are read again here so the app works even if look.js is a copy saved before an update.
  app.name = load("name", "");
  function still() { return document.documentElement.classList.contains("still"); }

  function el(tag, className, text) {
    var node = document.createElement(tag);
    if (className) node.className = className;
    if (text) node.textContent = text;
    return node;
  }
  // The website a puzzle lives on, or "" for our own puzzles, which open right here.
  function website(p) {
    return /^https?:/i.test(p.url) ? new URL(p.url).hostname.replace(/^www\./, "") : "";
  }
  // On a holiday the word search has the day's own words, so it goes by the day's name.
  function special(p) { return p.url === "word-search.html" && window.holiday && window.holiday.today && window.holiday; }
  // On some it's a hunt that day, and in the days before: eggs, ghosts, shamrocks and so on.
  function hunt(p) { return p.url === "seek.html" && window.huntOn && window.huntOn(new Date()); }
  // What there is to decorate goes with the day too: a pumpkin at Halloween, an egg at Easter.
  function craft(p) { return p.url === "decorate.html" && window.craftOn && window.craftOn(new Date()); }
  var LOCK = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7.5 11V8a4.5 4.5 0 0 1 9 0v3" fill="none" stroke="currentColor" stroke-width="2.8"/><rect x="4" y="10.5" width="16" height="11" rx="2.5" fill="currentColor"/></svg>';
  // A puzzle's picture, with a lock on one that needs a subscription. A hunt shows what's hiding.
  function pictureOf(p) {
    var out = window.drawPicture(craft(p) ? craft(p).picture : p.picture), art = hunt(p) && window.holidayArt(hunt(p)[1]);
    if (art) out.innerHTML = '<svg viewBox="-4 -4 56 56">' + art + "</svg>";
    out.setAttribute("aria-hidden", "true"); // some have letters in them
    if (p.subscription) {
      out.classList.add("paid");
      out.insertAdjacentHTML("beforeend", '<span class="lock">' + LOCK + "</span>");
    }
    return out;
  }
  function called(p) { var day = special(p); return craft(p) ? craft(p).name : hunt(p) ? hunt(p)[0] : day ? (day.title || day.name) + " Word Search" : p.name; }
  function link(p, className) {
    var a = el("a", className, "Play");
    // Always a web page or one of our own, whatever is saved, and never something that could run as a script.
    a.href = website(p) ? (/^http:/i.test(p.url) ? "http://" : "https://") + p.url.replace(/^https?:\/*/i, "").replace(/[<>"]/g, encodeURIComponent) : "./" + p.url.replace(/[<>"]/g, "");
    a.setAttribute("aria-label", "Play " + called(p));
    if (website(p)) {
      a.target = "_blank";
      a.rel = "noopener";
      a.addEventListener("click", function (e) {
        if (navigator.onLine !== false) {
          if (window.daily && window.daily.played) window.daily.played(p.url);
          return markToday("opened", p, true);
        }
        e.preventDefault();
        home.showOffline();
      });
    } else a.addEventListener("click", function () { remember("opened", p, true); });
    return a;
  }
  var LEAVES = '<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d="M7 17 17.5 6.5M9 6h9v9" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  function details(p, tag) {
    var parts = { about: el(tag, "about", hunt(p) ? "Made just for you. Ten " + hunt(p)[2] + " are hiding in the picture." : special(p) ? "Made just for you. Find eight words that suit the day." : tag === "span" && p.short || p.about), meta: el(tag, "meta", p.time + (p.level ? " · " + p.level : "")), rest: [] };
    var site = website(p);
    if (site) {
      var sign = el(tag, "site", "Opens " + site);
      sign.insertAdjacentHTML("afterbegin", LEAVES);
      parts.rest.push(sign);
    }
    if (p.tip) {
      var tip = el(tag, "tip" + (p.subscription ? " locked" : ""), p.tip);
      if (p.subscription) tip.insertAdjacentHTML("afterbegin", LOCK);
      parts.rest.push(tip);
    }
    parts.rest.push(finishLine(p));
    return parts;
  }

  // ---- What was opened and finished today, by address. Our own games add theirs in daily.js. ----
  function todaysRecord() {
    var saved = load("finished", {});
    return saved.day === dayNumber(new Date()) ? saved : { day: dayNumber(new Date()), urls: [] };
  }
  // Any level of a game counts for it.
  function isMarked(list, p) { return (todaysRecord()[list] || []).some(function (u) { return u === p.url || String(u).split("?level=")[0] === p.url; }); }
  function remember(list, p, on) {
    var all = todaysRecord();
    all[list] = (all[list] || []).filter(function (u) { return u !== p.url; }).concat(on ? p.url : []);
    save("finished", all);
    if (window.daily && window.daily.plant) window.daily.plant();
    home.showGarden();
    home.showPetals();
    home.showCounts();
  }
  function markToday(list, p, on) {
    remember(list, p, on);
    [].forEach.call(document.querySelectorAll(".finish"), function (n) { n.update(); });
    if (list === "urls" && !home.kind) home.showEvery(); // a kind's own list sees to itself, and has the button that was just tapped
  }
  // "Finished today". We can't see another website's puzzle being finished, so once it's been opened there's a button to say so.
  var CHECK = '<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><circle cx="12" cy="12" r="11" fill="currentColor"/><path d="M7 12.5l3.5 3.5L17 9" fill="none" stroke="#fff" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  function finishLine(p) {
    var site = website(p), line = el(site ? "button" : "span", "finish"), words = el("span");
    if (site) {
      line.type = "button";
      line.addEventListener("click", function () {
        var on = !isMarked("urls", p);
        markToday("urls", p, on);
        if (on && window.daily) window.daily.celebrate();
      });
    }
    line.innerHTML = CHECK;
    line.appendChild(words);
    line.update = function () {
      var got = isMarked("urls", p);
      line.hidden = !got && !(site && p.daily !== false && isMarked("opened", p));
      line.classList.toggle("got", got);
      words.textContent = got ? "Finished today" : "I finished it";
      if (site) line.setAttribute("aria-pressed", String(got));
    };
    line.update();
    return line;
  }

  // Some puzzles are only offered while the Christmas look is on, and some only while it's off.
  function choosePuzzles(christmas) {
    home.puzzles = app.puzzles.filter(function (p) { return p.christmas === undefined || p.christmas === christmas; });
    home.groups = [];
    home.puzzles.forEach(function (p) { if (home.groups.indexOf(p.group) < 0) home.groups.push(p.group); });
  }

  function dayNumber(d) {
    return Math.floor(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 86400000);
  }

  var monthDay = window.monthDay; // from look.js
  // Such as "05 Sunday 2", for the second Sunday in May.
  function weekdayOfMonth(d) {
    var names = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
    return monthDay(d).slice(0, 2) + " " + names[d.getDay()] + " " + Math.ceil(d.getDate() / 7);
  }

  var tabs = $("tabs"); // Today, Games, Garden and More, or null beside an older page

  // ---- The sheet that slides up ----
  var sheet = $("sheet"), bar = $("sheet-bar"), whenClosed = null;

  // Steps that end with their own button pass onlyWay, so there aren't two buttons for the same thing.
  function openSheet(title, content, onClose, onlyWay, tall) {
    var before = sheet.open && !still() && sheet.animate && sheet.offsetHeight, pointer = sheet.querySelector(".pointer");
    sheet.classList.toggle("tall", !!tall);
    if (pointer) pointer.remove();
    $("sheet-title").textContent = title;
    $("sheet-close").textContent = "Done";
    $("sheet-close").hidden = !!onlyWay;
    var body = $("sheet-body");
    body.textContent = "";
    content.forEach(function (node) { body.appendChild(node); });
    body.tabIndex = body.querySelector("a,button:not([hidden]),input") ? -1 : 0; // or a long page of words couldn't be scrolled from a keyboard
    whenClosed = onClose;
    sheet.style.transform = "";
    if (!sheet.open) sheet.showModal();
    $("sheet-title").focus(); // so a screen reader starts at the top of each step
    body.scrollTop = 0;
    if (before) nextStep(before);
  }
  // From one step to the next, the sheet grows or shrinks to fit while the new words slide in.
  function nextStep(before) {
    var how = { duration: 380, easing: "cubic-bezier(.32,.72,0,1)" };
    sheet.animate([{ height: before + "px" }, { height: sheet.offsetHeight + "px" }], how);
    [$("sheet-title")].concat([].slice.call($("sheet-body").children)).forEach(function (part) {
      part.animate([{ transform: "translateX(3rem)", opacity: 0 }, { transform: "none", opacity: 1 }], how);
    });
  }
  function closeSheet() {
    if (!sheet.open || sheet.classList.contains("closing")) return;
    sheet.style.transform = "";
    sheet.classList.add("closing");
    setTimeout(function () {
      sheet.classList.remove("closing");
      sheet.close();
      closed();
    }, still() ? 0 : 230);
  }
  function closed() { var then = whenClosed; whenClosed = null; if (then) then(); }
  sheet.addEventListener("close", closed);
  sheet.addEventListener("cancel", function (e) { e.preventDefault(); closeSheet(); });
  sheet.addEventListener("click", function (e) { if (e.target === sheet) closeSheet(); }); // beside the sheet
  $("sheet-close").addEventListener("click", closeSheet);

  // Pull the top of the sheet down to put it away.
  var pull = null;
  bar.addEventListener("pointerdown", function (e) {
    if (e.target.closest("button")) return;
    pull = { from: e.clientY, by: 0 };
    bar.setPointerCapture(e.pointerId);
  });
  bar.addEventListener("pointermove", function (e) {
    if (!pull) return;
    pull.by = Math.max(0, e.clientY - pull.from);
    sheet.style.transform = "translateY(" + pull.by + "px)";
  });
  function letGo() {
    if (!pull) return;
    var far = pull.by > 90;
    pull = null;
    if (far) closeSheet(); else sheet.style.transform = "";
  }
  bar.addEventListener("pointerup", letGo);
  bar.addEventListener("pointercancel", letGo);
  function gameNamed(name) { return home.puzzles.filter(function (p) { return p.name === name; })[0]; }

  // Keep the sheet above the iPhone keyboard.
  if (window.visualViewport) {
    var fit = function () {
      var v = window.visualViewport, covered = innerHeight - v.height - v.offsetTop;
      var typing = sheet.open && covered > 80 && v.scale === 1;
      sheet.style.bottom = typing ? covered + "px" : "";
      sheet.style.maxHeight = typing ? v.height - 12 + "px" : "";
    };
    window.visualViewport.addEventListener("resize", fit);
    window.visualViewport.addEventListener("scroll", fit);
  }

  var home = window.home = {
    puzzles: [], groups: [], // the ones on offer, and their kinds
    kind: "", // the kind of game that's showing, or "" for all of them
    app: app, ready: ready, $: $, load: load, save: save, still: still, el: el, website: website, pictureOf: pictureOf,
    called: called, link: link, details: details, isMarked: isMarked, CHECK: CHECK, choosePuzzles: choosePuzzles,
    dayNumber: dayNumber, monthDay: monthDay, weekdayOfMonth: weekdayOfMonth, tabs: tabs, sheet: sheet, openSheet: openSheet,
    closeSheet: closeSheet, gameNamed: gameNamed
  };
})();
