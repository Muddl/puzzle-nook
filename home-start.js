// Sets the home page going once its parts are here: the tabs, the first visit, and coming back to where it was left.
// These names are newer than releases. Someone going straight from the app before that can meet their old index.html once more, and it
// asks for app.js, so don't call a file that again: their phone then still has the old one to go with it.
(function () {
  "use strict";
  // Keep working (offline, and full-screen from the Home Screen).
  if ("serviceWorker" in navigator) navigator.serviceWorker.register("sw.js").catch(function () {}); // even when puzzles.js has a typo

  var home = window.home;
  if (!home) return;
  var ready = home.ready, $ = home.$, load = home.load, still = home.still, tabs = home.tabs, sheet = home.sheet;

  // ---- The tabs along the bottom: Today, Games and More. ----
  // Beside an older page or older styles there are none, and everything is on one long page.
  var tab = "today", places = {};
  function showTab(which) {
    tab = which === "games" || which === "more" ? which : "today";
    ["today", "games", "more"].forEach(function (t) {
      document.documentElement.classList.toggle("tab-" + t, t === tab);
      var b = tabs.querySelector('[data-tab="' + t + '"]');
      if (t === tab) b.setAttribute("aria-current", "page"); else b.removeAttribute("aria-current");
      // To a screen reader, its name is the title of the page while the greeting is out of sight, and what's under it moves up too.
      if (t !== "today") document.querySelectorAll(t === "games" ? ".pick h2, .pick h3" : ".more-things h2, .more-things h3").forEach(function (h) {
        if (t === tab) h.setAttribute("aria-level", h.tagName === "H2" ? "1" : "2"); else h.removeAttribute("aria-level");
      });
    });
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
    $("all-games").addEventListener("click", function () {
      goTab("games");
      scrollTo(0, 0);
      tabs.querySelector("[aria-current]").focus({ preventScroll: true }); // this button has gone from sight
    });
  }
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
  function kindsTop() { return $("kinds") ? $("kinds").getBoundingClientRect().top : 0; }
  addEventListener("pagehide", function () {
    try { sessionStorage.setItem("place", JSON.stringify([new Date().toDateString(), scrollY, tab, home.kind, kindsTop()])); } catch (e) {}
  });
  try {
    var place = JSON.parse(sessionStorage.getItem("place"));
    var ours = document.referrer.split("/").slice(0, 3).join("/") === location.origin;
    if (place && ours && !location.hash && place[0] === new Date().toDateString()) {
      var top = Number(place[1]) || 0, moved = false;
      if (document.documentElement.classList.contains("tabbed")) showTab(place[2]);
      if (place[3] && home.kinds().indexOf(place[3]) >= 0) home.pickKind(place[3]);
      // The game that was played may have joined their own at the top, with a row more. The list below goes back where it was on the screen.
      var spot = function () { return top && place[4] < innerHeight / 2 && $("kinds").offsetParent ? kindsTop() + scrollY - place[4] : top; };
      scrollTo(0, spot());
      // The page changes height a little as its letters arrive, so go there once more, unless they've moved it since.
      ["touchstart", "wheel", "keydown"].forEach(function (how) { addEventListener(how, function () { moved = true; }, { passive: true, once: true }); });
      if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { if (!moved) scrollTo(0, spot()); });
    }
  } catch (e) {}

  home.goTab = goTab;
})();
