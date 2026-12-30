// Sets the home page going once its parts are here: the tabs, the first visit, and coming back to where it was left.
// These names are newer than releases. Someone going straight from the app before that can meet their old index.html once more, and it
// asks for app.js, so don't call a file that again: their phone then still has the old one to go with it.
(function () {
  "use strict";
  // Keep working (offline, and full-screen from the Home Screen).
  if ("serviceWorker" in navigator) { // even when puzzles.js has a typo
    navigator.serviceWorker.register("sw.js").catch(function () {});
    watchForNew(navigator.serviceWorker);
  }
  // A page stays the one it was opened as, and an app on the Home Screen can stay open for days without opening its page again. So coming back
  // to it looks for a new release, and once all of that is here, a note above the tabs offers it. Left alone, it's just the next page opened.
  function watchForNew(phone) {
    var from = phone.controller, spot = document.getElementById("newer-note"); // the worker with this page's release, or null on a first visit
    function check() {
      var now = phone.controller;
      if (!from) from = now;
      if (!spot || spot.firstChild || !now || now === from) return;
      if (now.state !== "activated") return now.addEventListener("statechange", check); // a page asked for while it takes over would have to wait
      var words = document.createElement("span"), go = document.createElement("button");
      words.textContent = "A new version is ready";
      go.type = "button";
      go.textContent = "Update";
      go.addEventListener("click", function () { location.reload(); });
      spot.appendChild(words);
      spot.appendChild(go);
    }
    function look() {
      check(); // it may have changed while the page was asleep
      phone.getRegistration().then(function (all) { return all && all.update(); }).catch(function () {}); // no signal
    }
    phone.addEventListener("controllerchange", check);
    document.addEventListener("visibilitychange", function () { if (!document.hidden) look(); });
    addEventListener("pageshow", function (e) { if (e.persisted) look(); });
  }

  var home = window.home;
  if (!home) return;
  var ready = home.ready, $ = home.$, load = home.load, still = home.still, tabs = home.tabs, sheet = home.sheet;

  // ---- The tabs along the bottom: Today, Games, Garden and More. ----
  var TABS = { today: "", games: ".pick", garden: ".garden-page", more: ".more-things" };
  var tab = "today", places = {}, foot = $("ground").parentNode, after = $("ground").nextSibling;
  // To a screen reader, a tab's name is the title of the page while the greeting is out of sight, and what's under it moves up too.
  function showLevels() {
    Object.keys(TABS).forEach(function (t) {
      if (TABS[t]) document.querySelectorAll(TABS[t] + " h2, " + TABS[t] + " h3").forEach(function (h) {
        if (t === tab) h.setAttribute("aria-level", h.tagName === "H2" ? "1" : "2"); else h.removeAttribute("aria-level");
      });
    });
  }
  home.showLevels = showLevels;
  function showTab(which) {
    tab = which in TABS ? which : "today";
    Object.keys(TABS).forEach(function (t) {
      document.documentElement.classList.toggle("tab-" + t, t === tab);
      var b = tabs.querySelector('[data-tab="' + t + '"]');
      if (t === tab) b.setAttribute("aria-current", "page"); else b.removeAttribute("aria-current");
    });
    showLevels();
    // There's one hill. It's the foot of Today, and the view in the garden.
    if (tab === "garden") $("view").appendChild($("ground")); else if ($("ground").parentNode !== foot) foot.insertBefore($("ground"), after);
  }
  function goTab(name) {
    var again = name === tab;
    places[tab] = scrollY;
    showTab(name);
    // Each one is where it was left. A tap on the one that's open goes to its top.
    scrollTo(again && !still() ? { top: 0, behavior: "smooth" } : { top: again ? 0 : places[tab] || 0 });
  }
  if (tabs && getComputedStyle(document.documentElement).getPropertyValue("--tabs")) {
    document.documentElement.classList.add("tabbed");
    tabs.hidden = false;
    showTab("today");
    tabs.addEventListener("click", function (e) {
      var b = e.target.closest("button");
      if (b) goTab(b.getAttribute("data-tab"));
    });
  }
  $("garden").addEventListener("click", function () { if (tab === "today") goTab("garden"); }); // the tab does the same

  // A Home Screen app doesn't share its memory with Safari, so on a phone or tablet the Home Screen steps
  // come first and the installed app does the welcoming. "Not now" goes on to the welcome right here.
  // Someone who was sent a friend's three gets to play them first. The steps and the welcome wait for another visit.
  var guest = location.hash === "#three";
  try { if (guest) sessionStorage.setItem("guest", "true"); else guest = !!sessionStorage.getItem("guest"); } catch (e) {}
  var first = guest ? null : (home.isApple || home.isAndroid) && !home.installed && !load("installShown", false) ? home.showInstall :
    !load("welcomed", false) ? home.showWelcome : null;
  if (first) setTimeout(function () { if (!sheet.open) first(); }, still() ? 900 : 1700);
  // The very first time, the page puts itself together: the rainbow, then today's puzzle, then the games.
  if (first && !still()) {
    document.documentElement.classList.add("arriving");
    setTimeout(function () { document.documentElement.classList.remove("arriving"); }, 1650);
  }

  // A Home Screen app can stay open for days, so freshen up when she comes back.
  document.addEventListener("visibilitychange", function () { if (!document.hidden) home.showToday(); });
  addEventListener("pageshow", function (e) { if (e.persisted) home.showToday(); });

  home.showToday();
  ready();

  // Coming back from a puzzle opens the page where it was left. A new day, or opening the app afresh, starts at the top.
  // It's kept for this visit only, and some browsers don't allow even that.
  // How far down the screen the games that aren't their own begin.
  function listTop() { var list = $("every").querySelector(":scope > ul:not(#yours)"); return list && list.offsetParent ? list.getBoundingClientRect().top : null; }
  addEventListener("pagehide", function () {
    try { sessionStorage.setItem("place", JSON.stringify([new Date().toDateString(), scrollY, tab, home.kind, listTop()])); } catch (e) {}
  });
  try {
    var place = JSON.parse(sessionStorage.getItem("place"));
    var ours = document.referrer.split("/").slice(0, 3).join("/") === location.origin;
    if (place && ours && !location.hash && place[0] === new Date().toDateString()) {
      var top = Number(place[1]) || 0, moved = false;
      if (document.documentElement.classList.contains("tabbed")) showTab(place[2]);
      if (place[3] && home.kinds().indexOf(place[3]) >= 0) home.pickKind(place[3]);
      // The game that was played may have joined their own at the top, with a row more. The list below goes back where it was on the screen.
      var spot = function () { return top && typeof place[4] === "number" && place[4] < innerHeight / 2 && listTop() !== null ? listTop() + scrollY - place[4] : top; };
      scrollTo(0, spot());
      // The page changes height a little as its letters arrive, so go there once more, unless they've moved it since.
      ["touchstart", "wheel", "keydown"].forEach(function (how) { addEventListener(how, function () { moved = true; }, { passive: true, once: true }); });
      if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { if (!moved) scrollTo(0, spot()); });
    }
  } catch (e) {}

  home.goTab = goTab;
})();
