// Shared by our newer games: saving, today's puzzle and extra ones, the letter keys, and small movements.
// play({ key, url, game, thing, fresh, draw }) gives back what a game needs. thing: "puzzle" makes "New puzzle" and "Today’s puzzle".
// It can also have good(state), to turn away a saved one the game can't use, and arrive(), after a new one is drawn.
// state.round 0 is the day's own puzzle, the same for everyone, and round counts the extra ones.
// game.date is the day being played, which is an earlier one while its puzzle isn't finished. Go by that, never by new Date().
window.play = function (what) {
  "use strict";
  var daily = window.daily, today = daily.today;
  var $ = function (id) { return document.getElementById(id); };
  function fresh(round) {
    var state = what.fresh();
    state.day = today;
    state.round = round;
    state.idle = true; // until the first move is saved
    return state;
  }
  // Anything damaged, or from a shape we no longer use, starts again.
  function fits(state) {
    var shape = what.fresh();
    return Object.keys(shape).every(function (k) {
      return typeof state[k] === typeof shape[k] && Array.isArray(state[k]) === Array.isArray(shape[k]) && (state[k] !== null || shape[k] === null);
    }) && (!what.good || what.good(state));
  }

  // ---- Which puzzle to open ----
  // One that's saved holds the others inside it: kept is today's own, left for an extra one, and older are the ones from earlier days
  // that nobody has finished. An unfinished one from an earlier day opens first, with today's a tap away.
  // A page only ever plays one day's puzzles, since the words, the pictures and the look all go by the day. So going to another day opens the page again.
  var saved = null, list = null, game = { state: null };
  try { saved = JSON.parse(localStorage.getItem(what.key)); } catch (e) {}
  try { list = JSON.parse(localStorage.getItem("finished")); } catch (e) {}
  function done(state) { // before games said so themselves, the day's list did
    return state.done || !state.round && !!list && list.day === state.day && Array.isArray(list.urls) && list.urls.indexOf(what.url) >= 0;
  }
  function alone(state) { // without the others inside it
    var copy = {};
    Object.keys(state).forEach(function (k) { if (k !== "kept" && k !== "older") copy[k] = state[k]; });
    return copy;
  }
  var all = (saved && typeof saved === "object" ? [saved, saved.kept].concat(saved.older) : []).filter(function (s) {
    return s && typeof s === "object" && s.day > 0 && s.day % 1 === 0 && typeof s.round === "number" && fits(s);
  }).map(alone);
  // These need a daily.js and a look.js that know about other days. Beside older copies, only today's is played.
  var knows = !!daily.finishOn && !!window.dressPage.length;
  var kept = all.filter(function (s) { return s.day === today && !s.round; })[0] || null;
  var older = all.filter(function (s) { return s.day < today && !s.idle && !done(s); }).slice(0, 3);
  var aside = all.filter(function (s) { return s.day === today && s.round && !s.idle && !done(s); })[0] || null; // today's extra one, left for a shared one
  var first = all[0], last = 0; // last: today's extra ones so far, so none comes up twice
  all.forEach(function (s) { if (s.day === today) last = Math.max(last, s.round, s.last || 0); });
  var link = shared();
  if (link) {
    game.state = all.filter(function (s) { return s.day === link.day && !s.round; })[0] || null;
    if (!game.state) {
      game.state = fresh(0);
      game.state.day = link.day;
      if (link.day < today) game.state.link = true; // it's played for fun, and grows no flower: anyone can type a date
    }
    if (link.score !== null && !done(game.state)) game.state.score = link.score;
    if (link.day === today) history.replaceState(null, "", what.url); // it's the page they'd have anyway
  } else if (first && first.day === today) game.state = first;
  else if (knows) game.state = older.filter(function (s) { return !s.round || s === first && s.asked === today; })[0] || null;
  if (!game.state) game.state = daily.done(what.url) && aside || kept || fresh(daily.done(what.url) ? 1 : 0);
  var early = game.state.day !== today;
  game.date = early ? daily.dateOf(game.state.day) : new Date();
  window.playDay = game.date; // for How to play
  game.christmas = window.dressPage(game.date); // from look.js

  // A link someone shared has its day on the end, and the number for how they did: crossword.html?day=2026-12-27&with=2.
  // Only a date and a number are ever read from it, so nobody can put words of their own on the page.
  function shared() {
    var asked = /[?&]day=(\d{4})-(\d\d)-(\d\d)(?=&|$)/.exec(location.search), score = /[?&]with=(\d{1,3})(?=&|$)/.exec(location.search);
    var day = asked ? Date.UTC(asked[1], asked[2] - 1, asked[3]) / 86400000 : 0;
    // From the first day of the app to today. For someone a few time zones behind, today's is close enough.
    return knows && day >= 20810 && day <= today ? { day: day, score: score ? Number(score[1]) : null } : null;
  }
  function address(score) {
    var date = new Date(game.state.day * 86400000).toISOString().slice(0, 10);
    return what.url + (what.url.indexOf("?") < 0 ? "?" : "&") + "day=" + date + (score >= 0 ? "&with=" + score : "");
  }

  function store() {
    var state = game.state;
    if (state.day === today) { last = Math.max(last, state.round); if (!state.round) kept = state; }
    var whole = alone(state), others = older.concat(aside || []).filter(function (s) { return s !== state; });
    if (kept && kept !== state) whole.kept = alone(kept);
    if (others.length) whole.older = others.map(alone);
    whole.last = state.day === today ? last : state.last || 0;
    if (whole.kept) whole.kept.last = last;
    try { localStorage.setItem(what.key, JSON.stringify(whole)); } catch (e) {}
  }
  function stored() { try { return !!JSON.parse(localStorage.getItem(what.key)).done; } catch (e) { return false; } }
  // To a puzzle from another day, on a page of its own.
  function open(state) {
    game.state = state;
    if (state.day !== today) state.asked = today; // or an extra one would give way to today's
    store();
    document.documentElement.classList.add("waiting");
    if (/[?&]day=/.test(location.search)) location.replace(what.url); // or the link would open its own day again
    else location.reload();
  }

  game.save = function () { delete game.state.idle; store(); };
  // Random numbers for this puzzle. from: a number of its own for each game, so they don't run alike.
  game.random = function (from) { return daily.from(game.state.day * 1000 + from + game.state.round); };
  // Which one of a list to use: a day takes the next one, and extra ones come from farther along.
  game.turn = function () { return game.state.day + game.state.round * 11; };
  game.say = function (words) { $("say").textContent = words; };

  // From an extra one, or one from another day, the button goes back to today's until that's finished.
  function toTodays() { return (game.state.round > 0 || early) && !daily.done(what.url); }
  $("next").addEventListener("click", function () {
    var state = toTodays() ? kept || fresh(0) : early && aside || fresh(Math.max(last, early ? 0 : game.state.round) + 1);
    if (early) return open(state);
    if (!game.state.round) kept = game.state;
    aside = null;
    game.state = state;
    store();
    game.start();
    if (what.arrive) what.arrive();
    scrollTo(0, 0);
  });
  var drawing = false;
  // Which puzzle this is, on the line under the name.
  game.which = function () {
    var line = $("day"), quiet = document.documentElement.classList.contains("knows"), state = game.state, waits = knows && !early && !state.round && older[0], words;
    if (early) words = state.round ? "An extra one from " + daily.dayName(state.day) : daily.dayName(state.day, true) + " " + what.thing;
    else words = state.round ? toTodays() ? "An extra one. Today’s is saved" : "An extra one" : "Today’s " + what.thing + (quiet || waits ? "" : ", the same for everyone");
    if (!line || line.getAttribute("data-says") === words) return; // or a screen reader says it again with every move
    line.setAttribute("data-says", words);
    line.textContent = words;
    document.documentElement.classList.toggle("tells", !!(early || waits)); // a small screen shows this line after all
    if (!waits) return;
    var back = document.createElement("button");
    back.type = "button";
    back.className = "earlier";
    back.textContent = "Finish " + daily.dayName(waits.day, "whose");
    back.addEventListener("click", function () { open(waits); });
    line.appendChild(back);
  };
  game.start = function () {
    game.say("");
    game.which();
    drawing = true;
    what.draw();
    drawing = false;
    game.label();
    document.documentElement.classList.remove("waiting"); // drawn, so nothing will jump
  };
  game.label = function () { $("next").textContent = (toTodays() ? "Today’s " : "New ") + what.thing; };

  // How the person who shared it did, once this one is finished too. A game can say it in its own way with what.did.
  function theirs(score) {
    return "Whoever sent it " + (what.did ? what.did(score) : score ? "used " + score + (score === 1 ? " hint." : " hints.") : "needed no hints.");
  }
  // Shows the finished note. now: true the moment it's finished, for the confetti. score: a number for how it went, or the hints count.
  game.finish = function (title, result, now, score) {
    var state = game.state, before = state.done;
    if (!before && !drawing && daily.tally) daily.tally(what.url, !!$("hint") && !(state.hints || (state.hinted || []).length), state.round || state.link);
    if (!state.done || state.idle) {
      state.done = true;
      older = older.filter(function (s) { return s !== state; });
      game.save();
    }
    // Finished on its own day, before games said so themselves, so there's nothing waiting after all.
    if (early && !before && drawing && stored()) return location.reload();
    if (!state.round) { if (!early) daily.finish(what.url); else if (!before && !state.link) daily.finishOn(what.url, state.day); }
    game.label();
    daily.note($("say"), { game: what.game, url: what.url, title: title, today: !state.round && !early, day: state.round ? 0 : state.day, result: result,
      link: knows && !state.round ? address(score === undefined ? state.hints : score) : "", theirs: state.score >= 0 ? theirs(state.score) : "" });
    if (now) daily.celebrate();
  };

  // Small movements, from daily.js. A copy of it saved before an update may not have them yet.
  game.move = daily.move || function () {};
  game.moveAll = daily.moveAll || function () {};
  game.sparkle = daily.sparkle || function () {};
  game.ripple = daily.ripple || function () {};

  // Our own letter keys, which leave more room than the phone's. put(letter) and rub() are the game's.
  game.keys = function (put, rub) {
    ["QWERTYUIOP", "ASDFGHJKL", "ZXCVBNM"].forEach(function (row) {
      row.split("").forEach(function (letter) {
        var key = document.createElement("button");
        key.type = "button";
        key.textContent = letter;
        if (letter === "A" || letter === "Z") key.className = letter.toLowerCase();
        key.addEventListener("click", function () { put(letter); });
        $("keys").appendChild(key);
      });
    });
    var eraser = document.createElement("button");
    eraser.type = "button";
    eraser.className = "rub";
    eraser.innerHTML = '<svg viewBox="0 0 24 24" width="26" height="26" aria-hidden="true"><path d="M8.5 5.5H21v13H8.5L2.5 12zM12 9l6 6M18 9l-6 6" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
    eraser.setAttribute("aria-label", "Erase");
    eraser.addEventListener("click", rub);
    $("keys").appendChild(eraser);
    document.addEventListener("keydown", function (e) {
      if (e.ctrlKey || e.metaKey || e.altKey || $("keys").hidden) return;
      if (/^[a-z]$/i.test(e.key)) put(e.key.toUpperCase());
      else if (e.key === "Backspace") rub();
      else return;
      e.preventDefault();
    });
  };
  return game;
};
