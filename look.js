// Shared by every page: the name typed on this device, whether things move, and the look for the season.
(function () {
  "use strict";
  function saved(key) {
    try { return JSON.parse(localStorage.getItem(key)); } catch (e) { return null; }
  }
  if (window.APP) window.APP.name = saved("name") || "";

  // Text follows the size set on the phone. The very largest sizes leave no room for whole words, so it stops at about double.
  var page = document.documentElement, most = Math.min(innerWidth, innerHeight) / 12;
  if (parseFloat(getComputedStyle(page).fontSize) > most) page.style.fontSize = most + "px";

  // Animations follow the phone's Reduce Motion setting until someone picks for themselves, under More.
  var choice = saved("animations");
  page.classList.toggle("still", choice === null ? matchMedia("(prefers-reduced-motion: reduce)").matches : !choice);
  addEventListener("pageswap", function (e) { if (e.viewTransition && page.classList.contains("still")) e.viewTransition.skipTransition(); });

  // The breeze, the smoke and anything else that never stops keeps the phone's screen working, which uses up its battery.
  // So they only go on while they're in sight, and after twenty seconds with nobody touching the page each one finishes and rests.
  var resting = false, waiting = 0, looking = 0, asleep = [];
  function endless() {
    return document.getAnimations().filter(function (a) { var n = a.effect && a.effect.target; return n && n.nodeType === 1 && (a.rests || a.effect.getComputedTiming().iterations === Infinity); });
  }
  function tend() {
    looking = 0;
    endless().forEach(function (a) {
      var box = a.effect.target.getBoundingClientRect(), seen = box.bottom > -80 && box.top < innerHeight + 80;
      if (!seen) return a.playState === "running" && a.pause();
      if (a.playState === "paused") a.play();
      if (!resting || a.rests) return;
      // The ones that go there and back end where they began, which takes an even number of rounds.
      var now = a.effect.getComputedTiming(), round = now.currentIteration || 0;
      a.effect.updateTiming({ iterations: now.direction === "alternate" ? round + 2 - round % 2 : round + 1 });
      a.rests = true;
      asleep.push(a);
    });
  }
  function wake() {
    clearTimeout(waiting);
    waiting = setTimeout(function () { resting = true; tend(); }, 20000);
    if (!resting) return;
    resting = false;
    asleep.forEach(function (a) {
      a.rests = false;
      if (!a.effect || !a.effect.target || !a.effect.target.isConnected) return;
      a.effect.updateTiming({ iterations: Infinity });
      if (a.playState === "finished") a.play();
    });
    asleep = [];
  }
  function look() { wake(); if (!looking) looking = setTimeout(tend, 250); }
  if (document.getAnimations && window.AnimationEffect && AnimationEffect.prototype.updateTiming) {
    ["pointerdown", "keydown", "scroll", "resize", "pageshow"].forEach(function (what) { addEventListener(what, look, { passive: true }); });
  }

  // ---- How long someone has played today ----
  // Kept in "time" on this device, and nowhere else. Only time with the page in front counts, and not when nobody has touched it
  // for three minutes. The home page shows it, under the greeting, from five minutes on.
  var MINUTE = 60000, IDLE = 3 * MINUTE, touched = Date.now(), counted = touched, away = document.hidden;
  function count() { // how long today, so far
    var was = saved("time") || {}, now = new Date(), day = Math.floor(Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()) / 86400000);
    var all = was.day === day && was.today > 0 && Number(was.today) || 0, to = Math.min(+now, touched + IDLE);
    if (now < counted) touched = counted = +now; // the phone's clock went back
    if (away || to <= counted) return all;
    all += to - counted;
    counted = to;
    try { localStorage.setItem("time", JSON.stringify({ day: day, today: all })); } catch (e) {}
    return all;
  }
  function spell(time) {
    var all = Math.floor(time / MINUTE), hours = Math.floor(all / 60), left = all % 60;
    return [hours && hours + (hours > 1 ? " hours" : " hour"), left && left + (left > 1 ? " minutes" : " minute")].filter(Boolean).join(" ");
  }
  // The little clock fills up over the first hour.
  function showTime() {
    var spot = document.getElementById("time"), all = count(), words = "You’ve played for " + spell(all) + " today";
    if (!spot) return;
    spot.hidden = saved("timeShown") === false || all < 5 * MINUTE;
    if (spot.hidden || spot.textContent === words) return;
    spot.innerHTML = '<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><circle cx="12" cy="12" r="4.500" pathLength="60" fill="none" stroke="var(--ochre)" stroke-width="9" stroke-dasharray="' + Math.min(60, Math.floor(all / MINUTE)) +
      ' 60" transform="rotate(-90 12 12)"/><circle cx="12" cy="12" r="10.500" fill="none" stroke="currentColor" stroke-width="2"/></svg><span></span>';
    spot.lastChild.textContent = words;
  }
  function active() {
    if (Date.now() - touched > IDLE) { count(); counted = Date.now(); }
    touched = Date.now();
  }
  function goAway() { if (!away) count(); away = true; }
  function comeBack() { away = false; touched = counted = Date.now(); showTime(); }
  ["pointerdown", "pointerup", "keydown", "scroll"].forEach(function (what) { addEventListener(what, active, { passive: true, capture: true }); });
  document.addEventListener("visibilitychange", function () { if (document.hidden) goAway(); else comeBack(); });
  addEventListener("pagehide", goAway);
  addEventListener("pageshow", function (e) { if (e.persisted) comeBack(); });
  setInterval(showTime, 10000);
  showTime();
  window.playtime = { show: showTime };

  // What's in use from the shop, such as "with-daisies" for the backs of the cards. The patterns are in styles.css.
  var shop = saved("shop");
  (shop && Array.isArray(shop.use) ? shop.use : []).forEach(function (id) { if (/^[a-z]+$/.test(id)) page.classList.add("with-" + id); });

  // An installed copy asks the phone to keep the garden and saved games when it's clearing space.
  // Only there, since some browsers would put the question to the person.
  if (navigator.standalone === true || matchMedia("(display-mode: standalone)").matches) {
    try { navigator.storage.persist().catch(function () {}); } catch (e) {} // older phones can't
  }
})();

// Is the Christmas look on? The dates are in puzzles.js.
window.monthDay = function (d) {
  return ("0" + (d.getMonth() + 1)).slice(-2) + "-" + ("0" + d.getDate()).slice(-2);
};
window.isChristmasSeason = function (d) {
  var look = window.APP && window.APP.christmasLook, day = window.monthDay(d);
  if (!look) return false;
  return look.from <= look.to ? day >= look.from && day <= look.to
                              : day >= look.from || day <= look.to; // runs past New Year
};

// Puts on the Christmas look when it's the season, and says whether it did. window.holiday is today's holiday, from holidays.js, or null.
// day: another day to dress for, while someone finishes that day's puzzle.
window.dressPage = function (day) {
  day = day || new Date();
  var christmas = window.isChristmasSeason(day);
  document.documentElement.classList.toggle("christmas", christmas);
  document.querySelector('link[rel="icon"]').href = "icons/tab-" + (christmas ? "christmas" : "everyday") + ".png";
  // The look for a holiday, or for the days before it. New Year's keeps the Christmas one.
  var page = document.documentElement;
  window.holiday = window.holidayOn ? window.holidayOn(day) : null;
  page.className = page.className.replace(/\s*\bon-[a-z]+/g, "").trim();
  if (window.holiday) page.classList.add("on-" + window.holiday.look);
  if (window.wearColors) window.wearColors(); // from dark.js
  return christmas;
};
