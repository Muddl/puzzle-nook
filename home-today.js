// The Today part of the home page: the greeting, today's three, sharing them, the small card, someone's pick, and what falls and glows for the season.
(function () {
  "use strict";
  var home = window.home;
  if (!home) return;
  var app = home.app, $ = home.$, load = home.load, save = home.save, still = home.still, el = home.el, website = home.website,
    pictureOf = home.pictureOf, called = home.called, link = home.link, isMarked = home.isMarked, CHECK = home.CHECK,
    choosePuzzles = home.choosePuzzles, dayNumber = home.dayNumber, monthDay = home.monthDay, weekdayOfMonth = home.weekdayOfMonth,
    openSheet = home.openSheet, gameNamed = home.gameNamed;

  // Today's three: a warm-up, a thinker and a wind-down, always our own games, so they open with one tap and have no ads.
  // Each kind goes round its own list, so everyone gets the same three on a day, and never the same one two days running.
  var PARTS = [["warm-up", "A warm-up"], ["thinker", "A thinker"], ["wind-down", "A wind-down"]];
  function partOf(p) { // for a puzzle, or a puzzles.js, that doesn't say
    return p.when || (p.group === "Cards" || p.group === "Just for fun" ? "wind-down" : p.level === "Gentle" ? "warm-up" : "thinker");
  }
  function pile(part, d) {
    var date = d.getFullYear() + "-" + window.monthDay(d);
    return home.puzzles.filter(function (p) { return partOf(p) === part && p.daily !== false && !website(p) && (!p.since || date >= p.since); });
  }
  var skipped = 0; // how many times "Three more" was tapped
  function threeFor(d) {
    var day = dayNumber(d), special = specialFor(d), holiday = window.holidayOn && window.holidayOn(d), three = [];
    PARTS.forEach(function (part, n) {
      var list = pile(part[0], d), p;
      if (!list.length) return;
      // A step farther each time round, so the same three don't keep meeting.
      var at = day + n * Math.floor(day / list.length);
      p = !skipped && special && partOf(special) === part[0] ? special : list[at % list.length];
      // "Three more" passes over the ones already finished, unless that's all of them.
      for (var more = 1, left = skipped; left > 0 && more <= list.length * 2; more++) {
        p = list[(at + more) % list.length];
        if (more > list.length || !isMarked("urls", p)) left--;
      }
      // Trivia has the day's own questions on a holiday, and Christmas Trivia hasn't, so New Year's asks about New Year's.
      if (p.name === "Christmas Trivia" && holiday && holiday.today) p = home.puzzles.filter(function (q) { return q.name === "Trivia"; })[0] || p;
      three.push({ puzzle: p, part: part[1] });
    });
    return three;
  }
  var shownDay = null;

  // The puzzle a day is known for, from specialDays or a holiday. It takes its own part of the three.
  function specialFor(d) {
    var days = app.specialDays || {}, name = days[monthDay(d)] || days[weekdayOfMonth(d)];
    var holiday = window.holidayOn && window.holidayOn(d);
    if (!name && holiday && holiday.today) name = window.isChristmasSeason(d) ? "Christmas Word Search" : holiday.hunt ? "Hide and Seek" : "Word Search";
    return home.puzzles.filter(function (p) { return p.name === name; })[0];
  }

  function showToday() {
    var now = new Date();
    var hour = now.getHours();
    var part = hour < 4 || hour >= 17 ? "Good\u00a0evening" : hour < 12 ? "Good\u00a0morning" : "Good\u00a0afternoon";
    var wishes = app.greetings || {}, wish = wishes[monthDay(now)] || wishes[weekdayOfMonth(now)];
    var holiday = window.holidayOn && window.holidayOn(now);
    if (!wish && holiday && holiday.today) wish = holiday.greeting;
    if (wish) part = wish.length > 16 ? wish : wish.replace(" ", "\u00a0");
    if ((app.merryChristmas || []).indexOf(monthDay(now)) >= 0) part = "Merry\u00a0Christmas";
    $("greeting").textContent = part + (app.name ? ", " + app.name : "");
    $("date").textContent = now.toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric" });
    if ($("occasion")) {
      $("occasion").hidden = !holiday || !holiday.today || !!wish;
      $("occasion").textContent = holiday ? "Today is " + holiday.name : "";
    }
    document.title = app.name ? app.name + "’s Puzzles" : "Puzzle Nook";

    if (shownDay !== dayNumber(now)) {
      shownDay = dayNumber(now);
      skipped = 0;
      var christmas = window.dressPage(); // from look.js
      choosePuzzles(christmas);
      home.showGames();
      home.showTiles();
      showDrift(christmas);
      showEmblem(christmas);
      showLittle();
    }
    home.showGarden();
    home.showCounts();
    showPick();
    showThree();
  }

  // A riddle, a fact or a "would you rather", from little.js. What was done with it stays for the day.
  function showLittle() {
    var day = dayNumber(new Date()), was = load("little", {});
    $("little").hidden = !window.little;
    if (window.little) window.little.fill($("little"), day, was.day === day && was.did, function (did) { save("little", { day: day, did: did }); });
  }

  // The ticks already seen, or null on the first visit. The page can draw itself twice as it opens, so new ones stay new for a moment.
  var ticked = null, settling;
  try { ticked = JSON.parse(sessionStorage.getItem("ticked")); } catch (e) {}
  function showThree() {
    document.querySelector(".today h2").textContent = "Today’s three";
    var box = $("today"), three = threeFor(new Date()), done = 0, now = [], fresh = [];
    box.textContent = "";
    var minutes = three.reduce(function (sum, one) { return sum + parseInt(one.puzzle.time, 10); }, 0);
    if (!skipped && minutes && !three.every(function (one) { return isMarked("urls", one.puzzle); })) box.appendChild(el("p", "three-about", "The same for everyone, about " + minutes + "\u00a0minutes"));
    three.forEach(function (one) {
      var p = one.puzzle, got = isMarked("urls", p), begun = !got && isMarked("opened", p), words = el("span", "words-of"), row = link(p, "one" + (got ? " got" : ""));
      if (got) done++;
      if (got) now.push(p.url);
      row.textContent = "";
      row.appendChild(pictureOf(p));
      words.appendChild(el("h3", "", called(p)));
      words.appendChild(el("span", "meta", got ? went(p) : one.part + ", " + p.time.replace(" minutes", "\u00a0min")));
      row.appendChild(words);
      row.appendChild(el("span", "go", got ? "" : begun ? "Carry on" : "Play"));
      if (got) row.lastChild.innerHTML = CHECK;
      if (got && went(p) !== "Finished") { // the words say how it went, so for a screen reader the check mark says it's finished
        row.lastChild.firstChild.removeAttribute("aria-hidden");
        row.lastChild.firstChild.setAttribute("role", "img");
        row.lastChild.firstChild.setAttribute("aria-label", "Finished");
      }
      if (got && ticked && ticked.indexOf(p.url) < 0) fresh.push(row.lastChild);
      row.removeAttribute("aria-label"); // it says all that itself: the name, the kind, how long, and Play
      box.appendChild(row);
    });
    if (done && done === three.length) box.appendChild(el("p", "three-done", "That’s all three" + (app.name ? ", " + app.name : "") + "!"));
    // A tick that's new since the page was last seen lands with a little flourish, and so do the words for all three.
    fresh.forEach(function (go) { go.firstChild.classList.add("landing"); });
    if (fresh.length && window.daily && window.daily.sparkle) window.daily.sparkle(done === three.length ? box.lastChild : fresh[0], 500);
    try { sessionStorage.setItem("ticked", JSON.stringify(now)); } catch (e) {}
    clearTimeout(settling);
    settling = setTimeout(function () { ticked = now; }, 1500);
    $("another").textContent = "Three more";
    $("another").hidden = !done || done < three.length;
    // The games look here for the next one to offer.
    // The first three and the pick are worth two petals each, whichever three are showing (daily.js).
    var times = skipped, first;
    skipped = 0;
    first = threeFor(new Date());
    skipped = times;
    function address(one) { return one.puzzle.url; }
    if (!skipped || done < three.length) save("three", { day: dayNumber(new Date()), urls: three.map(address), first: first.map(address), pick: picked });
    if (window.daily && window.daily.plant) window.daily.plant();
    home.showPetals();
    showShareThree(done === three.length && !skipped);
  }
  // How a finished one went, such as "All 8 words, no hints". A daily.js saved before an update, or a copy from another device, may not say.
  function went(p) {
    var how = window.daily && window.daily.how && window.daily.how(p.url);
    return how && how[2] || "Finished";
  }
  // One thing to send once the day's own three are finished. "Three more" is anyone's own pick, so those have none.
  function showShareThree(all) {
    var set = all && window.daily && window.daily.three && window.daily.three(), b = $("share-three");
    if (!b) {
      b = el("button", "play", "Share my three");
      b.id = "share-three";
      b.type = "button";
      b.addEventListener("click", function () { window.daily.share(window.daily.three().words, b); });
      $("another").parentNode.insertBefore(b, $("another"));
    }
    b.hidden = !set || set.done < 3;
    $("another").className = b.hidden ? "play" : "quiet";
  }
  function showNext() {
    skipped++;
    showToday();
    $("today").querySelector("a").focus({ preventScroll: true });
  }

  // Any one of our own games: one that hasn't been opened today, then one that isn't finished, then any at all.
  function surprise() {
    var ours = home.puzzles.filter(function (p) { return !website(p); });
    var left = ours.filter(function (p) { return !isMarked("urls", p); });
    var fresh = left.filter(function (p) { return !isMarked("opened", p); });
    var from = fresh.length ? fresh : left.length ? left : ours, die = this.querySelector("svg");
    var a = link(from[Math.floor(Math.random() * from.length)]);
    if (still() || !die.animate) return a.click();
    this.disabled = true; // one roll at a time
    die.animate([{ transform: "none" }, { transform: "translateY(-.35rem) rotate(200deg)" }, { transform: "rotate(360deg)" }], { duration: 420, easing: "ease-out" });
    setTimeout(function () { $("surprise").disabled = false; a.click(); }, 400);
  }

  // ---- Someone's pick for the whole family, from pick.js. Nothing shows when there's none for today. ----
  var picked = ""; // the address of today's pick, if there is one
  function showPick() {
    var spot = $("pick"), today = dayNumber(new Date());
    if (!spot) return;
    if (spot.tagName === "A") { // a copy of the page saved before the pick moved up under the rainbow
      spot.parentNode.removeChild(spot);
      spot = el("div");
      spot.id = "pick";
      $("today").parentNode.insertBefore(spot, $("today").parentNode.firstChild);
    }
    var game, now = (Array.isArray(window.PICKS) ? window.PICKS : []).filter(function (p) {
      var first = Date.parse(p && p.from) / 86400000; // the same count of days as dayNumber
      return today >= first && today < first + (p.days || 7) && (/#[\w-]+Z$/.test(p.link) || gameNamed(p.game));
    }).sort(function (a, b) { return a.from < b.from ? -1 : 1; }).pop();
    spot.hidden = !now;
    spot.textContent = "";
    picked = "";
    if (!now) return;
    var whose = (now.by || app.helper || "Someone") + "’s pick", words = el("span", "words-of"), row, done;
    picked = "letter.html"; // a made puzzle
    if (game = gameNamed(now.game)) {
      picked = game.url;
      // One from the list opens its details first, with what to tap when it's on another website.
      row = el("button", "one");
      row.type = "button";
      row.setAttribute("aria-haspopup", "dialog");
      row.addEventListener("click", function () { openSheet(whose, [home.rows([game])], showPick); });
      done = isMarked("urls", game);
      row.appendChild(pictureOf(game));
      words.appendChild(el("b", "", called(game)));
      words.appendChild(el("span", "meta", done ? "Finished" : whose));
    } else {
      var id = now.link.replace(/^[^#]*#/, "").replace(/[^\w-]/g, "");
      done = (load("letter", {}).games || []).some(function (g) { return g && g.id === id && g.done; });
      row = el("a", "one");
      row.href = "letter.html#" + id;
      row.appendChild(window.drawPicture("envelope"));
      words.appendChild(el("b", "", whose));
      words.appendChild(el("span", "meta", done ? "You finished it" : "A word search with a note inside"));
    }
    row.appendChild(words);
    row.appendChild(el("span", "go", done ? "" : "Open"));
    if (done) { row.classList.add("got"); row.lastChild.innerHTML = CHECK; }
    spot.appendChild(row);
  }

  $("another").addEventListener("click", showNext);
  if ($("surprise")) {
    $("surprise").hidden = false;
    $("surprise").addEventListener("click", surprise);
  }

  // ---- Snow at Christmas, petals the rest of the year ----
  var DRIFTERS = {
    flake: '<path d="M12 2v20M3.3 7l17.4 10M20.7 7 3.3 17M9 3.5l3 3 3-3M9 20.5l3-3 3 3" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>',
    petal: '<path d="M12 2c7 6 7 14 0 20C5 16 5 8 12 2z" fill="currentColor"/>'
  };
  function showDrift(christmas) {
    var kind = christmas ? "flake" : "petal", box = $("drift"), art = window.holiday && window.holidayArt ? window.holiday.art : [];
    if (art.length > 1 && window.holiday.greeting) kind = "small"; // the holiday's own little drawings. The solemn days keep the petals
    if (!box) return;
    box.textContent = "";
    for (var i = 0; i < 12; i++) {
      var d = el("i", kind);
      d.innerHTML = kind === "small" ? '<svg viewBox="0 0 48 48">' + window.holidayArt(art[1 + i % (art.length - 1)]) + "</svg>" :
        '<svg viewBox="0 0 24 24">' + DRIFTERS[kind] + "</svg>";
      d.style.left = (i * 37 + 4) % 100 + "%";                    // spread out, not in a row
      d.style.fontSize = 0.8 + i % 4 * 0.25 + "rem";
      d.style.animationDuration = 16 + i * 5 % 13 + "s";
      d.style.animationDelay = -(i * 7 % 29) + "s";               // already falling when the page opens
      box.appendChild(d);
    }
  }

  // The holiday's drawing takes the sun's place under the rainbow. The Christmas tree stays where it is.
  function showEmblem(christmas) {
    var arch = document.querySelector(".arch"), old = arch.querySelector(".emblem");
    if (old) arch.removeChild(old);
    document.documentElement.classList.toggle("holiday", !!window.holiday && !christmas);
    if (!window.holiday || christmas || !window.holidayArt) return;
    arch.insertAdjacentHTML("beforeend", '<g class="emblem"><circle cx="180" cy="150" r="88" fill="url(#hearth)"/><g transform="translate(137 98) scale(1.8)"><g class="a-' + window.holiday.art[0] + '">' + window.holidayArt(window.holiday.art[0]) + "</g></g></g>"); // how each one moves is in styles.css
  }

  Object.assign(home, {
    threeFor: threeFor, showToday: showToday
  });
})();
