// The garden on the home page, and the petals there are to spend. garden.js draws the flowers.
(function () {
  "use strict";
  var home = window.home;
  if (!home) return;
  var $ = home.$, el = home.el, dayNumber = home.dayNumber, openSheet = home.openSheet;

  function showGarden() {
    var spot = $("garden");
    if (!spot || !window.garden) return;
    // The page or garden.js can be a copy saved before the garden moved to the hillside.
    (spot.className === "meadow" && window.garden.fillMeadow || window.garden.fillTile)(spot);
  }
  if ($("garden")) $("garden").addEventListener("click", function () {
    openSheet("Your garden", [window.garden.months(dayNumber(new Date()))]);
  });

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

  Object.assign(home, {
    showGarden: showGarden, shopTile: shopTile, showPetals: showPetals
  });
})();
