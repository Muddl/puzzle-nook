// A little something under today's three: a riddle one day, a fact the next, then a "would you rather". The same for everyone.
// It takes ten seconds and earns nothing, on purpose. Facts go by the month, so they suit the season. Check each one at a source.
(function () {
  "use strict";
  // A riddle, then its answer.
  var RIDDLES = [
    ["What has a neck but no head?", "A bottle"],
    ["What gets wetter the more it dries?", "A towel"],
    ["What can go around the world and never leave its corner?", "A postage stamp"],
    ["What do you have to break before you can use it?", "An egg"],
    ["What has plenty of teeth but never bites?", "A comb"],
    ["What goes up and never comes back down?", "Your age"]
  ];
  // The two to choose from, each finishing "Would you rather".
  var RATHERS = [
    ["spend a week in a snowy cabin", "spend a week in a cottage by the sea"],
    ["talk with birds", "talk with dogs"],
    ["live in a treehouse", "live on a houseboat"],
    ["have breakfast for dinner", "have dessert for breakfast"],
    ["have a garden that weeds itself", "have a kitchen that cleans itself"],
    ["visit a hundred years ago", "visit a hundred years from now"]
  ];
  // By month, January first. A drawing from pictures.js, then the fact.
  var FACTS = [
    [["globe", "Earth is at its closest to the sun in early January. It’s about three million miles nearer than in July."],
     ["camera", "A Vermont farmer named Wilson Bentley took the first photograph of a single snowflake in January 1885. He went on to take more than 5,000."]],
    [], [], [], [], [], [], [], [], [], [],
    [["wreath", "The red parts of a poinsettia are leaves. Its flowers are the tiny yellow buds in the middle."],
     ["bulb", "The first New Year’s Eve ball in Times Square came down in 1907. It was iron and wood, with a hundred light bulbs."],
     ["sleigh", "A reindeer’s eyes change color with the seasons. They shine gold in summer and blue in winter."]]
  ];

  function el(tag, className, text) {
    var node = document.createElement(tag);
    if (className) node.className = className;
    if (text) node.textContent = text;
    return node;
  }
  function button(className, words, tapped) {
    var b = el("button", className, words);
    b.type = "button";
    b.addEventListener("click", tapped);
    return b;
  }

  // What a day has. day counts days, as dayNumber in app.js does.
  function on(day) {
    var turn = Math.floor(day / 3), date = new Date(day * 86400000), facts = FACTS[date.getUTCMonth()];
    if (day % 3 === 0 && facts.length) return { kind: "fact", is: facts[Math.floor((date.getUTCDate() - 1) / 3) % facts.length] };
    if (day % 3 === 1) return { kind: "rather", is: RATHERS[turn % RATHERS.length] };
    return { kind: "riddle", is: RIDDLES[turn % RIDDLES.length] };
  }

  // One side of the card.
  function side(picture, title, words) {
    var box = el("div", "little-side");
    box.appendChild(window.drawPicture(picture));
    box.appendChild(el("h2", "", title));
    box.appendChild(el("p", "little-words", words));
    return box;
  }

  // Fills the box with a day's card. seen(day) says what was done with it before: true for an answer looked at, or the choice, 1 or 2.
  function fill(box, day, was, keep) {
    var one = on(day), card = el("div", "little-card " + one.kind), front, back;
    box.textContent = "";
    box.appendChild(card);
    if (one.kind === "fact") return card.appendChild(side(one.is[0], "Did you know?", one.is[1]));
    function turn(over, tapped) {
      card.classList.toggle("over", over);
      front.inert = over;
      back.inert = !over;
      front.setAttribute("aria-hidden", String(over)); // for phones from before inert
      back.setAttribute("aria-hidden", String(!over));
      if (tapped) (over ? back : front).querySelector("h2").focus({ preventScroll: true }); // so a screen reader reads that side
    }
    if (one.kind === "riddle") {
      front = side("question", "A riddle for today", one.is[0]);
      front.appendChild(button("quiet", "See the answer", function () { keep(1); turn(true, true); }));
      back = side("question", "The answer", one.is[1]);
      back.appendChild(button("quiet", "Back to the riddle", function () { turn(false, true); }));
    } else {
      front = side("door", "Would you rather…", "");
      front.querySelector(".little-words").remove();
      back = side("door", "You’d rather", "");
      var picked = function (n) { back.querySelector(".little-words").textContent = one.is[n - 1]; };
      one.is.forEach(function (words, i) {
        if (i) front.appendChild(el("span", "little-or", "or"));
        front.appendChild(button("quiet", words, function () { was = i + 1; picked(was); keep(was); turn(true, true); }));
      });
      back.appendChild(button("quiet", "Ask someone else", function () {
        window.daily.share("Would you rather " + one.is[0] + ", or " + one.is[1] + "? I’d rather " + one.is[was - 1] + ".", this);
      }));
      back.appendChild(button("little-again", "Change my mind", function () { turn(false, true); }));
      if (was) picked(was);
    }
    [front, back].forEach(function (s) { s.querySelector("h2").tabIndex = -1; card.appendChild(s); });
    back.classList.add("little-back");
    turn(!!was);
  }

  window.little = { on: on, fill: fill, RIDDLES: RIDDLES, RATHERS: RATHERS, FACTS: FACTS };
})();
