// The garden on the home page, and the petals there are to spend. garden.js draws the flowers.
(function () {
  "use strict";
  var home = window.home;
  if (!home) return;
  var $ = home.$, dayNumber = home.dayNumber;

  function showGarden() {
    if (!window.garden) return;
    window.garden.fillMeadow($("garden"));
    $("months").textContent = "";
    $("months").appendChild(window.garden.months(dayNumber(new Date())));
  }

  // The way to the shop, with how many petals there are to spend. What's out from it goes on the page.
  $("shop").insertBefore(window.drawPicture("petal"), $("shop").firstChild);
  function showPetals() {
    var spot = $("shop"), many = window.SHOP && window.SHOP.balance();
    if (window.SHOP) window.SHOP.paint(document.querySelector(".arch"), window.SHOP.out("rainbow")[0]);
    spot.hidden = !window.SHOP;
    if (window.SHOP) spot.querySelector(".meta").textContent = many ? window.SHOP.count(many) + " to spend" : "Finish a puzzle to earn petals";
  }

  // How many puzzles so far (counts.js), once there's one to count.
  if (window.counts) $("so-far").insertBefore(window.drawPicture("calendar"), $("so-far").firstChild);
  function showCounts() {
    var all = window.counts && window.counts.total();
    $("so-far").hidden = !all;
    if (all) $("so-far").querySelector(".meta").textContent = window.counts.many(all, "puzzle") + " on " + window.counts.many(window.counts.days(), "day");
  }

  Object.assign(home, {
    showGarden: showGarden, showCounts: showCounts, showPetals: showPetals
  });
})();
