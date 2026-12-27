// The More part of the home page: making and asking for puzzles, Options, the welcome, What's new, installing and sharing.
(function () {
  "use strict";
  var home = window.home;
  if (!home) return;
  var app = home.app, $ = home.$, load = home.load, save = home.save, still = home.still, el = home.el, link = home.link,
    tabs = home.tabs, sheet = home.sheet, openSheet = home.openSheet, closeSheet = home.closeSheet;

  function showTiles() {
    var box = $("tiles");
    if (!box) return;
    box.textContent = "";
    box.appendChild(letterTile());
    box.appendChild(askTile());
    if (window.SHOP) box.appendChild(home.shopTile());
    home.showPetals();
  }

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
    home.showGames();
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
      if (document.documentElement.classList.contains("tabbed")) home.goTab("games");
      home.pickKind(home.LIKED);
      $("kinds").scrollIntoView();
    });
    return b;
  }

  // ---- The welcome: a name for this device, then how it works ----
  function setName(name) {
    app.name = name.trim();
    save("name", app.name);
    home.showToday();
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
    [[home.threeFor(new Date())[0].puzzle.picture, "Three for today", "A warm-up, a thinker and a wind-down wait at the top, with new ones every day."],
     [(app.groupPictures || {})[home.groups[0]], "Or choose your own", (tabs && tabs.children[1].offsetWidth ? "Tap “Games” at the bottom to see them all." : "They’re all on the same page.") + " The ones you play most come first, and so do any you give a heart."],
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

  // ---- Sharing ----
  if ($("share")) $("share").addEventListener("click", function () {
    var link = new URL("./", location.href).href, b = this;
    if (navigator.share) return navigator.share({ title: "Puzzle Nook", url: link }).catch(function () {});
    navigator.clipboard.writeText(link).then(function () {
      b.textContent = "Link copied";
      setTimeout(function () { b.textContent = "Share with family"; }, 2500);
    }, function () { b.textContent = link; });
  });

  Object.assign(home, {
    showTiles: showTiles, isAndroid: isAndroid, showWelcome: showWelcome, isApple: isApple, installed: installed,
    showInstall: showInstall
  });
})();
