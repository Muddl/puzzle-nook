(function () {
  "use strict";

  // Keep working (offline, and full-screen from the Home Screen).
  if ("serviceWorker" in navigator) navigator.serviceWorker.register("sw.js").catch(function () {});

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
        showOffline();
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
    showGarden();
    showPetals();
  }
  function showGarden() {
    var spot = $("garden");
    if (!spot || !window.garden) return;
    // The page or garden.js can be a copy saved before the garden moved to the hillside.
    (spot.className === "meadow" && window.garden.fillMeadow || window.garden.fillTile)(spot);
  }
  if ($("garden")) $("garden").addEventListener("click", function () {
    openSheet("Your garden", [window.garden.months(dayNumber(new Date()))]);
  });
  function markToday(list, p, on) {
    remember(list, p, on);
    [].forEach.call(document.querySelectorAll(".finish"), function (n) { n.update(); });
    if (list === "urls") { showYours(); if (!kind) showEvery(); } // a kind's own list sees to itself, and has the button that was just tapped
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
  var puzzles = [], groups = [];
  function choosePuzzles(christmas) {
    puzzles = app.puzzles.filter(function (p) { return p.christmas === undefined || p.christmas === christmas; });
    groups = [];
    puzzles.forEach(function (p) { if (groups.indexOf(p.group) < 0) groups.push(p.group); });
  }

  // Today's three: a warm-up, a thinker and a wind-down, always our own games, so they open with one tap and have no ads.
  // Each kind goes round its own list, so everyone gets the same three on a day, and never the same one two days running.
  var PARTS = [["warm-up", "A warm-up"], ["thinker", "A thinker"], ["wind-down", "A wind-down"]];
  function partOf(p) { // for a puzzle, or a puzzles.js, that doesn't say
    return p.when || (p.group === "Cards" || p.group === "Just for fun" ? "wind-down" : p.level === "Gentle" ? "warm-up" : "thinker");
  }
  function pile(part, d) {
    var date = d.getFullYear() + "-" + window.monthDay(d);
    return puzzles.filter(function (p) { return partOf(p) === part && p.daily !== false && !website(p) && (!p.since || date >= p.since); });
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
      if (p.name === "Christmas Trivia" && holiday && holiday.today) p = puzzles.filter(function (q) { return q.name === "Trivia"; })[0] || p;
      three.push({ puzzle: p, part: part[1] });
    });
    return three;
  }
  var shownDay = null;

  function dayNumber(d) {
    return Math.floor(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 86400000);
  }

  var monthDay = window.monthDay; // from look.js
  // Such as "05 Sunday 2", for the second Sunday in May.
  function weekdayOfMonth(d) {
    var names = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
    return monthDay(d).slice(0, 2) + " " + names[d.getDay()] + " " + Math.ceil(d.getDate() / 7);
  }

  // The puzzle a day is known for, from specialDays or a holiday. It takes its own part of the three.
  function specialFor(d) {
    var days = app.specialDays || {}, name = days[monthDay(d)] || days[weekdayOfMonth(d)];
    var holiday = window.holidayOn && window.holidayOn(d);
    if (!name && holiday && holiday.today) name = window.isChristmasSeason(d) ? "Christmas Word Search" : holiday.hunt ? "Hide and Seek" : "Word Search";
    return puzzles.filter(function (p) { return p.name === name; })[0];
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
      showGames();
      showTiles();
      showDrift(christmas);
      showEmblem(christmas);
    }
    showGarden();
    showPick();
    showThree();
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
    showPetals();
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
    var ours = puzzles.filter(function (p) { return !website(p); });
    var left = ours.filter(function (p) { return !isMarked("urls", p); });
    var fresh = left.filter(function (p) { return !isMarked("opened", p); });
    var from = fresh.length ? fresh : left.length ? left : ours, die = this.querySelector("svg");
    var a = link(from[Math.floor(Math.random() * from.length)]);
    if (still() || !die.animate) return a.click();
    this.disabled = true; // one roll at a time
    die.animate([{ transform: "none" }, { transform: "translateY(-.35rem) rotate(200deg)" }, { transform: "rotate(360deg)" }], { duration: 420, easing: "ease-out" });
    setTimeout(function () { $("surprise").disabled = false; a.click(); }, 400);
  }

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
    groups.forEach(function (g) {
      var some = items.filter(function (p) { return p.group === g; });
      if (some.length) out.push(el("h3", "away", g), rows(some));
    });
    return out;
  }
  // Other websites can't open without a signal, but everything of ours can.
  function showOffline() {
    openSheet("No internet right now", [el("p", "hint", "That one is on another website, so it has to wait. These play right here:"),
      rows(puzzles.filter(function (p) { return !website(p); }))]);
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
    var all = puzzles.concat(load("added", []));
    return load("favorites", []).map(function (name) { return all.filter(function (p) { return p.name === name; })[0]; }).filter(Boolean);
  }
  function yours() {
    var hearts = favorites(), played = load("played", {}), today = dayNumber(new Date()), name = window.daily && window.daily.gameName || String;
    // Only the days before today put them in order, so nothing moves under a finger. One that's new today goes at the end.
    var most = puzzles.concat(load("added", [])).map(function (p, i) {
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
  var kind = ""; // the kind that's showing, or "" for all of them
  function kinds() {
    var out = favorites().length || kind === LIKED ? [LIKED] : [];
    groups.forEach(function (g) { if (puzzles.some(function (p) { return p.group === g && !website(p); })) out.push(g); });
    return out.concat(puzzles.some(website) ? AWAY : []);
  }
  function showKinds() {
    var box = $("kinds"), all = kinds();
    if (all.indexOf(kind) < 0) kind = "";
    box.textContent = "";
    [""].concat(all).forEach(function (name) {
      var b = el("button", "chip", name ? SHORT[name] || name : "All");
      b.type = "button";
      b.setAttribute("data-menu", name || "All");
      b.setAttribute("aria-pressed", String(name === kind));
      b.addEventListener("click", function () { pickKind(name); });
      box.appendChild(b);
    });
  }
  function pickKind(name) {
    var box = $("kinds"), at = box.scrollLeft, had = box.contains(document.activeElement);
    kind = name;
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
    var box = $("every"), ours = puzzles.filter(function (p) { return !website(p); });
    if (!box) return;
    box.textContent = box.style.minHeight = "";
    if (!kind) {
      box.appendChild(el("ul", "icons"));
      icons(box.lastChild, ours);
    } else (kind === LIKED ? [rows(favorites())] : kind === AWAY ? websites(puzzles.filter(website)) : [rows(ours.filter(function (p) { return p.group === kind; }))])
      .forEach(function (part) { box.appendChild(part); });
    box.classList.toggle("sheet-body", !!kind); // its rows look like the ones in a sheet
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

  // ---- The tabs along the bottom: Today, Games and More. ----
  // Beside an older page or older styles there are none, and everything is on one long page.
  var tabs = $("tabs"), tab = "today", places = {};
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

  function showTiles() {
    var box = $("tiles");
    if (!box) return;
    box.textContent = "";
    box.appendChild(letterTile());
    box.appendChild(askTile());
    if (window.SHOP) box.appendChild(shopTile());
    showPetals();
  }

  // To the shop, with how many petals there are to spend. What's out from it goes on the page.
  function shopTile() {
    var a = el("a", "tile"), words = el("span");
    a.id = "shop";
    a.href = "shop.html";
    words.appendChild(el("b", "", "Petal Shop"));
    words.appendChild(el("span", "count"));
    a.appendChild(window.drawPicture("petal"));
    a.appendChild(words);
    return a;
  }
  function showPetals() {
    var spot = $("shop"), many = window.SHOP && window.SHOP.balance();
    if (window.SHOP) window.SHOP.paint(document.querySelector(".arch"), window.SHOP.out("rainbow")[0]);
    if (spot) spot.querySelector(".count").textContent = many ? window.SHOP.count(many) + " to spend" : "Finish a puzzle to earn petals";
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
      row.addEventListener("click", function () { openSheet(whose, [rows([game])], showPick); });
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
  function gameNamed(name) { return puzzles.filter(function (p) { return p.name === name; })[0]; }

  // To the page for making a word search out of your own words, and sending it.
  function letterTile() {
    var a = el("a", "tile"), words = el("span");
    a.id = "make";
    a.href = "letter.html";
    words.appendChild(el("b", "", "Make a puzzle"));
    words.appendChild(el("span", "count", "With your own words"));
    a.appendChild(window.drawPicture("envelope"));
    a.appendChild(words);
    return a;
  }

  // ---- Asking for a puzzle, or adding one from a link ----
  function askTile() {
    var b = el("button", "tile"), words = el("span");
    b.type = "button";
    b.id = "ask";
    b.setAttribute("aria-haspopup", "dialog");
    words.appendChild(el("b", "", "Ask for a puzzle"));
    words.appendChild(el("span", "count", "Or add your own"));
    b.appendChild(window.drawPicture("pencil"));
    b.appendChild(words);
    b.addEventListener("click", showAsk);
    return b;
  }

  // The web address in what she typed, or null if it's just words.
  function findLink(text) {
    var found = /https?:\/\/\S+/i.exec(text) || /^\s*(?:[a-z0-9-]+\.)+[a-z]{2,}(?:\/\S*)?\s*$/i.exec(text);
    if (!found) return null;
    var address = found[0].trim().replace(/[.,!?)]+$/, "");
    try { return new URL(/^https?:/i.test(address) ? address : "https://" + address); } catch (e) { return null; }
  }

  function addPuzzle(url, name) {
    var known = app.puzzles.filter(function (p) { return p.url === url.href; })[0];
    if (!known) {
      var taken = function (n) { return app.puzzles.some(function (p) { return p.name === n; }); };
      var title = taken(name) ? name + " (mine)" : name;
      var added = load("added", []).filter(function (p) { return p.url !== url.href && p.name !== title; });
      known = { name: title, url: url.href, picture: "🧩", time: url.hostname.replace(/^www\./, ""), about: "Added by you." };
      save("added", added.concat(known));
    }
    var favorites = load("favorites", []);
    if (favorites.indexOf(known.name) < 0) save("favorites", favorites.concat(known.name));
    showGames();
    return known.name;
  }

  // What this device is. A tablet's Chrome often asks for desktop sites, and then only calls itself Linux.
  var agent = navigator.userAgent;
  var isAndroid = /Android/.test(agent) ||
    (/Linux/.test(agent) && navigator.maxTouchPoints > 0 && matchMedia("(pointer: coarse)").matches);
  var pickApp = isAndroid && navigator.share; // a tablet may have no Messages, so let them pick how to send it

  function showAsk() {
    var helper = app.helper || "your helper";
    var form = el("form", "ask");
    var label = el("label", "", "Tell " + helper + " what you’d like, or paste a link to a puzzle you found.");
    var box = el("textarea");
    box.id = "wish";
    label.htmlFor = "wish";
    var naming = el("div", "name-it"), nameLabel = el("label", "", "What should we call it?"), name = el("input");
    name.id = "wish-name";
    name.type = "text";
    name.maxLength = 40;
    name.autocomplete = "off";
    nameLabel.htmlFor = "wish-name";
    naming.appendChild(nameLabel);
    naming.appendChild(name);
    var go = el("button", "play"), note = el("p", "note"), named = false;
    go.type = "submit";
    name.addEventListener("input", function () { named = true; });

    function refresh() {
      var url = findLink(box.value);
      naming.hidden = !url;
      if (url && !named) {
        var site = url.hostname.replace(/^www\./, "").split(".")[0];
        name.value = site.charAt(0).toUpperCase() + site.slice(1);
      }
      go.textContent = url ? "Add it to my favorites" : (pickApp ? "Send it to " : "Text it to ") + helper;
      note.textContent = url ? "It stays on this device." :
        pickApp ? "Choose an app to send it with, then choose " + helper + "." : "This opens Messages with your words filled in. Just choose " + helper + " and send.";
    }
    box.addEventListener("input", refresh);
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var url = findLink(box.value), wish = box.value.trim();
      if (!wish) return box.focus();
      if (!url) {
        return send("Could you add this to my puzzles? " + wish, form);
      }
      var saved = addPuzzle(url, name.value.trim() || url.hostname);
      openSheet("All set", [el("p", "hint", saved + " is in your favorites now."), doneButton()]);
    });
    [label, box, naming, go, note].forEach(function (n) { form.appendChild(n); });
    refresh();
    openSheet("Ask for a puzzle", [form]);
    $("sheet-close").textContent = "Cancel"; // "Done" would sound like it sends
  }
  // Writes a message for the person to send. The link has to be on the open sheet to work.
  function send(message, where) {
    if (pickApp) return navigator.share({ text: message }).catch(function () {});
    var text = el("a");
    text.href = "sms:?&body=" + encodeURIComponent(message);
    where.appendChild(text);
    text.click();
    text.remove();
  }
  // What someone helping would ask first. No version numbers, because phones now give old ones on purpose.
  function device() {
    var kind = isAndroid ? "Android" : isApple ? (/iPhone/.test(agent) ? "iPhone" : "iPad") : "computer";
    var browser = /FxiOS|Firefox/.test(agent) ? "Firefox" : /EdgiOS|EdgA?\//.test(agent) ? "Edge" : /SamsungBrowser/.test(agent) ? "Samsung Internet" : /CriOS|Chrome/.test(agent) ? "Chrome" : "Safari";
    return kind + ", " + (installed ? "Home Screen" : browser);
  }
  function doneButton() {
    var b = el("button", "play", "See my favorites");
    b.type = "button";
    b.addEventListener("click", function () {
      closeSheet();
      if (document.documentElement.classList.contains("tabbed")) goTab("games");
      pickKind(LIKED);
      $("kinds").scrollIntoView();
    });
    return b;
  }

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

  // ---- The welcome: a name for this device, then how it works ----
  function setName(name) {
    app.name = name.trim();
    save("name", app.name);
    showToday();
  }
  function nameField(words) {
    var field = el("div", "field"), label = el("label", "", words), box = el("input");
    box.id = "my-name";
    box.type = "text";
    box.maxLength = 20;
    box.autocomplete = "given-name";
    box.autocapitalize = "words";
    box.enterKeyHint = "done";
    box.value = app.name;
    label.htmlFor = "my-name";
    field.appendChild(label);
    field.appendChild(box);
    return field;
  }
  function welcomed() { save("welcomed", true); }

  function showWelcome() {
    var form = el("form", "ask"), field = nameField("What should we call you?"), go = el("button", "play", "Continue");
    // A few of the puzzles, saying hello
    var hello = el("div", "hello");
    ["search", "jigsaw", "beds", "pair", "question"].forEach(function (name) { hello.appendChild(window.drawPicture(name)); });
    form.appendChild(hello);
    form.appendChild(field);
    field.querySelector("input").addEventListener("input", function () { setName(this.value); }); // the page behind says hello by name
    form.appendChild(el("p", "note", "It stays on this device. You can leave it blank."));
    go.type = "submit";
    form.appendChild(go);
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      setName(field.querySelector("input").value);
      showHowTo("Let’s play");
    });
    openSheet("Welcome", [form], welcomed, true);
  }

  function showHowTo(ending) {
    var list = el("ul", "how");
    [[threeFor(new Date())[0].puzzle.picture, "Three for today", "A warm-up, a thinker and a wind-down wait at the top, with new ones every day."],
     [(app.groupPictures || {})[groups[0]], "Or choose your own", (tabs && tabs.children[1].offsetWidth ? "Tap “Games” at the bottom to see them all." : "They’re all on the same page.") + " The ones you play most come first, and so do any you give a heart."],
     ["door", "Coming back", "Some puzzles say “Opens” and the name of another website. Just close it, and you’re back here."]
    ].forEach(function (note) {
      var li = el("li"), words = el("span");
      words.appendChild(el("b", "", note[1]));
      words.appendChild(el("span", "", note[2]));
      li.appendChild(window.drawPicture(note[0]));
      li.appendChild(words);
      list.appendChild(li);
    });
    var go = el("button", "play", ending);
    go.type = "button";
    go.addEventListener("click", function () {
      if (!load("welcomed", false) && window.daily) setTimeout(window.daily.celebrate, 200);
      closeSheet();
    });
    openSheet("How it works", [list, go], welcomed, true);
  }

  // ---- Options ----
  // One of a few choices, side by side.
  function pickOne(title, choices, chosen, pick) {
    var box = el("fieldset", "pick-one"), row = el("div");
    box.appendChild(el("legend", "", title));
    choices.forEach(function (choice) {
      var label = el("label"), dot = el("input");
      dot.type = "radio";
      dot.name = title;
      dot.value = choice[0];
      dot.checked = choice[0] === chosen;
      dot.addEventListener("change", function () { pick(choice[0]); });
      label.appendChild(dot);
      label.appendChild(el("span", "", choice[1]));
      row.appendChild(label);
    });
    box.appendChild(row);
    return box;
  }
  function onOff(name, on, set) {
    var toggle = el("button", "toggle");
    toggle.type = "button";
    toggle.setAttribute("role", "switch");
    toggle.setAttribute("aria-checked", String(on));
    toggle.appendChild(el("span", "", name));
    toggle.appendChild(el("i"));
    toggle.addEventListener("click", function () {
      on = !on;
      toggle.setAttribute("aria-checked", String(on));
      set(on);
    });
    return toggle;
  }
  function colorChoice() {
    return pickOne("Colors", [["light", "Light"], ["dark", "Dark"], ["phone", "Same as phone"]], load("colors", "light"), function (colors) {
      var page = document.documentElement;
      save("colors", colors);
      page.classList.add("changing"); // the colors melt into each other
      if (window.wearColors) window.wearColors();
      setTimeout(function () { page.classList.remove("changing"); }, 500);
    });
  }
  function showOptions() {
    var form = el("form", "ask"), field = nameField("Your name"), box = field.querySelector("input");
    box.addEventListener("input", function () { setName(box.value); });
    form.addEventListener("submit", function (e) { e.preventDefault(); box.blur(); });
    form.appendChild(field);

    var toggle = onOff("Little animations", !still(), function (on) {
      document.documentElement.classList.toggle("still", !on);
      save("animations", on);
    });
    var time = window.playtime ? [onOff("Time played today", load("timeShown", true), function (on) { // from look.js
      save("timeShown", on);
      window.playtime.show();
    })] : [];

    var how = el("button", "quiet", "How it works");
    how.type = "button";
    how.addEventListener("click", function () { showHowTo("Got it"); });
    var move = el("a", "quiet", "Move to another device");
    move.href = "move.html";
    var broken = el("button", "quiet", "Something not working?");
    broken.type = "button";
    broken.addEventListener("click", function () { send("Something isn’t working in my puzzles (" + device() + "). What happened: ", broken.parentNode); });
    // A thank-you for anyone who wants to. It stays the last line here, and nothing else in the app mentions it.
    var thanks = el("p", "thanks", "Enjoying Puzzle Nook? You can "), coffee = el("a", "", "buy Wade a coffee");
    coffee.href = "https://ko-fi.com/muddl";
    coffee.target = "_blank";
    coffee.rel = "noopener";
    thanks.append(coffee, " on Ko-fi.");
    openSheet("Options", [form, colorChoice(), toggle].concat(time, [how, move, broken, thanks]));
  }
  if ($("options")) $("options").addEventListener("click", showOptions);

  // ---- What's new ----
  // A dot shows when something was added since this person last looked. Someone brand new hasn't missed anything.
  var news = Array.isArray(window.NEWS) ? window.NEWS : [], latest = news[0] ? news[0].day + " " + news[0].changes.length : "";
  function showNews() {
    var list = el("div", "news"), count = 0, rest = [], more = el("button", "quiet", "Show all of it");
    news.forEach(function (day) {
      var date = new Date(day.day + "T12:00:00"), ul = el("ul", "how"), title = el("h3", "", date.toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" }));
      if (count >= 8) rest.push(title);
      list.appendChild(title);
      day.changes.forEach(function (change) {
        var li = el("li"), words = el("span");
        words.appendChild(el("b", "", change.title));
        words.appendChild(el("span", "", change.words));
        li.appendChild(window.drawPicture(change.picture));
        li.appendChild(words);
        if (change.url) li.appendChild(link({ name: change.title, url: change.url }, "pill"));
        if (count++ >= 8) rest.push(li); // the newest few first, so it isn't a long scroll
        ul.appendChild(li);
      });
      list.appendChild(ul);
    });
    rest.forEach(function (part) { part.hidden = true; });
    more.type = "button";
    more.addEventListener("click", function () {
      rest.forEach(function (part) { part.hidden = false; });
      more.remove();
      rest[0].tabIndex = -1;
      rest[0].focus({ preventScroll: true });
    });
    save("news", latest);
    $("news").classList.remove("unseen");
    if (tabs) tabs.classList.remove("news");
    openSheet("What’s new", rest.length ? [list, more] : [list]);
  }
  if ($("news") && latest) {
    if (!load("news", "") && !load("welcomed", false)) save("news", latest);
    $("news").hidden = false;
    $("news").classList.toggle("unseen", load("news", "") !== latest);
    if (tabs) tabs.classList.toggle("news", load("news", "") !== latest); // a dot on More, which is where it is
    $("news").addEventListener("click", showNews);
  }

  // ---- Adding the app to the Home Screen ----
  // iPhones don't let a website ask to be installed, so this shows the steps for this version of iOS.
  // Android's Chrome does let one ask, with an event it sends when it's ready; other browsers get steps.
  var isApple = /iPhone|iPad|iPod/.test(agent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
  var installed = navigator.standalone === true || matchMedia("(display-mode: standalone)").matches;
  var iosVersion = Number((/Version\/(\d+)/.exec(agent) || [])[1]) || 0;

  var GLYPHS = {
    lines: "M4 7h16M4 12h16M4 17h16",
    dots: "M5 12h.01M12 12h.01M19 12h.01",
    share: "M12 15V3M8 6.5 12 2.8l4 3.7M8 10H5.5v11h13V10H16",
    plus: "M7 4h10a3 3 0 0 1 3 3v10a3 3 0 0 1-3 3H7a3 3 0 0 1-3-3V7a3 3 0 0 1 3-3zM12 8.5v7M8.5 12h7",
    check: "M5 12.5l4.5 4.5L19 7.5"
  };
  function step(html, glyph, note) {
    var li = el("li"), words = el("span");
    words.innerHTML = html + (note ? "<small>" + note + "</small>" : "");
    li.appendChild(words);
    li.insertAdjacentHTML("beforeend", '<svg class="glyph" viewBox="0 0 24 24" aria-hidden="true"><path d="' + GLYPHS[glyph] +
      '" fill="none" stroke="currentColor" stroke-width="' + (glyph === "dots" ? 3.4 : 1.8) + '" stroke-linecap="round" stroke-linejoin="round"/></svg>');
    return li;
  }
  // The first button is part of the browser, not of this page, so its step says where on the screen it is. Where that's
  // sure enough, side has an arrow point there: Chrome keeps Share at the top right, and Safari on an iPhone has its buttons at the bottom.
  function installSteps() {
    var pad = isApple && !/iPhone|iPod/.test(agent), last = step("Tap <b>Add</b>", "check", "It’s at the top right, in blue.");
    if (isAndroid) return /SamsungBrowser/.test(agent) ? { steps: [
      step("Tap the <b>three lines</b>", "lines"),
      step("Tap <b>Add to</b> or <b>Add page to</b>", "plus"),
      step("Tap <b>Home screen</b>, then <b>Add</b>", "check")] } : { where: "at the top right of your screen", steps: [
      step("Tap the <b>three dots</b> at the top right", "dots"),
      step("Tap <b>Add to Home screen</b>", "plus", "It may say <b>Install app</b> instead."),
      step("Tap <b>Install</b>", "check")] };
    if (/CriOS|FxiOS/.test(agent)) return { // Chrome and Firefox on an iPhone or iPad
      where: "at the end of the web address", side: /CriOS/.test(agent) && !pad && "top", name: "The Share button is", steps: [
      step("Tap the <b>Share</b> button", "share", "It’s at the end of the web address."),
      step("Tap <b>Add to Home Screen</b>", "plus", "Not there? Scroll down, or tap <b>More</b> at the end of the bottom row."),
      last] };
    if (iosVersion >= 26 && !pad) return { where: "at the bottom of your screen", side: iosVersion === 26 ? "bottom right" : "bottom",
      name: iosVersion === 26 ? "The three dots are" : "The three lines are", steps: [
      iosVersion === 26 ? step("Tap the <b>three dots</b> beside the web address", "dots") : step("Tap the <b>three lines</b> beside the web address", "lines"),
      step("Tap <b>Share</b>", "share", "If you see this already, tap it."),
      step("Tap <b>View More</b>", "dots", "It’s at the end of the bottom row, and may just say <b>More</b>."),
      step("Tap <b>Add to Home Screen</b>", "plus", "You may need to scroll down."),
      last] };
    return { where: pad ? "at the top right of your screen" : "at the bottom of your screen", side: !pad && !/EdgiOS/.test(agent) && "bottom", name: "The Share button is", steps: [
      step("Tap the <b>Share</b> button", "share", pad ? "It’s at the top right of your screen." : ""),
      step("Scroll down and tap <b>Add to Home Screen</b>", "plus", pad ? "You may need to tap <b>View More</b> first." : ""),
      last] };
  }
  function appIcon() {
    var icon = el("img");
    icon.src = "icons/apple-touch-icon.png";
    icon.alt = "";
    return icon;
  }
  function showInstall() {
    var top = el("div", "install-top"), words = el("p", "", (load("welcomed", false) ? "" : "Welcome! ") + "Do this once, then Puzzles opens with one tap.");
    words.setAttribute("role", "status");
    top.appendChild(appIcon());
    top.appendChild(words);
    var later = quiet("Not now", notNow);
    if (offer) {
      var ask = el("button", "play", "Add it now");
      ask.type = "button";
      ask.addEventListener("click", askToInstall);
      return openSheet("Add to your Home Screen", [top, ask, later], function () { save("installShown", true); }, true);
    }
    var how = installSteps(), list = el("ol", "steps"), ways = el("div", "ways"), pointer = how.side && el("p", "pointer " + how.side);
    how.steps.forEach(function (s) { list.appendChild(s); });
    // The little pictures look like buttons, so a tap on one says where the real one is.
    list.addEventListener("click", function () {
      words.textContent = "These are just pictures. Start with the real button" + (how.where ? ", " + how.where : "") + ".";
      $("sheet-body").scrollTop = 0;
      if (!pointer) return;
      pointer.classList.remove("look");
      void pointer.offsetWidth; // so it can hop again
      pointer.classList.add("look");
    });
    ways.appendChild(quiet("I’ve added it", showAdded));
    ways.appendChild(later);
    // Tall, because the phone's own list covers the bottom half of the screen. The steps stay in sight above it.
    openSheet("Add to your Home Screen", [top, list, ways], function () { save("installShown", true); }, true, true);
    if (!pointer) return;
    pointer.appendChild(el("span", "", how.name + (how.side === "top" ? " up here" : " down here")));
    pointer.insertAdjacentHTML("beforeend", '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 4v15M5.5 12.5 12 19l6.5-6.5" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>');
    if (how.side === "top") sheet.insertBefore(pointer, sheet.firstChild); else sheet.appendChild(pointer);
  }
  function quiet(words, then) {
    var b = el("button", "quiet", words);
    b.type = "button";
    b.addEventListener("click", then);
    return b;
  }
  // The browser stays open after adding it, and nothing there says that the app is somewhere else now.
  function showAdded() {
    var look = el("div", "added");
    look.appendChild(appIcon());
    look.appendChild(el("span", "", "Puzzles"));
    openSheet("All set", [look, el("p", "hint", "Look for Puzzles on your Home Screen, and open it from there each time. It may be on the last page, after your other apps.")].concat(
      isApple ? quiet("Show the steps again", showInstall) : []), function () { save("installShown", true); });
  }
  function notNow() {
    save("installShown", true);
    if (load("welcomed", false)) closeSheet(); else showWelcome();
  }

  var offer = null; // Chrome's own install question, which can be asked once
  function askToInstall() {
    var asking = offer;
    offer = null;
    asking.prompt();
    asking.userChoice.then(function (answer) {
      if (answer.outcome !== "accepted") return notNow();
      showAdded();
    });
  }
  if (isAndroid) addEventListener("beforeinstallprompt", function (e) {
    e.preventDefault(); // we ask at a better moment
    offer = e;
    if (sheet.open && $("sheet-body").querySelector(".steps")) showInstall();
  });

  if ((isApple || isAndroid) && !installed) {
    $("install").hidden = false;
    $("install").addEventListener("click", showInstall);
  }
  // A Home Screen app doesn't share its memory with Safari, so on a phone or tablet the Home Screen steps
  // come first and the installed app does the welcoming. "Not now" goes on to the welcome right here.
  // Someone who was sent a friend's three gets to play them first. The steps and the welcome wait for another visit.
  var guest = location.hash === "#three";
  try { if (guest) sessionStorage.setItem("guest", "true"); else guest = !!sessionStorage.getItem("guest"); } catch (e) {}
  var first = guest ? null : (isApple || isAndroid) && !installed && !load("installShown", false) ? showInstall :
    !load("welcomed", false) ? showWelcome : null;
  if (first) setTimeout(function () { if (!sheet.open) first(); }, still() ? 900 : 1700);
  // The very first time, the page puts itself together: the rainbow, then today's puzzle, then the games.
  if (first && !still()) {
    document.documentElement.classList.add("arriving");
    setTimeout(function () { document.documentElement.classList.remove("arriving"); }, 1650);
  }

  // ---- Sharing ----
  if ($("share")) $("share").addEventListener("click", function () {
    var link = new URL("./", location.href).href, b = this;
    if (navigator.share) return navigator.share({ title: "Puzzle Nook", url: link }).catch(function () {});
    navigator.clipboard.writeText(link).then(function () {
      b.textContent = "Link copied";
      setTimeout(function () { b.textContent = "Share with family"; }, 2500);
    }, function () { b.textContent = link; });
  });

  // A Home Screen app can stay open for days, so freshen up when she comes back.
  document.addEventListener("visibilitychange", function () { if (!document.hidden) showToday(); });
  addEventListener("pageshow", function (e) { if (e.persisted) showToday(); });

  showToday();
  ready();

  // Coming back from a puzzle opens the page where it was left. A new day, or opening the app afresh, starts at the top.
  // It's kept for this visit only, and some browsers don't allow even that.
  function kindsTop() { return $("kinds") ? $("kinds").getBoundingClientRect().top : 0; }
  addEventListener("pagehide", function () {
    try { sessionStorage.setItem("place", JSON.stringify([new Date().toDateString(), scrollY, tab, kind, kindsTop()])); } catch (e) {}
  });
  try {
    var place = JSON.parse(sessionStorage.getItem("place"));
    var ours = document.referrer.split("/").slice(0, 3).join("/") === location.origin;
    if (place && ours && !location.hash && place[0] === new Date().toDateString()) {
      var top = Number(place[1]) || 0, moved = false;
      if (document.documentElement.classList.contains("tabbed")) showTab(place[2]);
      if (place[3] && kinds().indexOf(place[3]) >= 0) pickKind(place[3]);
      // The game that was played may have joined their own at the top, with a row more. The list below goes back where it was on the screen.
      var spot = function () { return top && place[4] < innerHeight / 2 && $("kinds").offsetParent ? kindsTop() + scrollY - place[4] : top; };
      scrollTo(0, spot());
      // The page changes height a little as its letters arrive, so go there once more, unless they've moved it since.
      ["touchstart", "wheel", "keydown"].forEach(function (how) { addEventListener(how, function () { moved = true; }, { passive: true, once: true }); });
      if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { if (!moved) scrollTo(0, spot()); });
    }
  } catch (e) {}
})();
