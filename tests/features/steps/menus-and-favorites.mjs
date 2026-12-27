import { Given, When, Then, expect } from "./setup.mjs";
import { step, follow, PAGES } from "../../helpers.mjs";
import { done, sheet, button, one, names, tile, outsideGame, openKind, listed, goTo, settled } from "./tools.mjs";

const heart = (area, name) => area.getByRole("button", { name: "Favorite " + name, exact: true });

Then("the button opens one of our own games, never another website", async ({ page, kept }) => {
  kept.surprise = page.locator("#surprise");
  kept.roll = async () => { await goTo(page, kept.surprise); await kept.surprise.click(); };
  kept.here = () => page.evaluate(() => location.pathname.split("/").pop() + location.search);
  kept.ours = await page.evaluate(() => window.APP.puzzles.filter((p) => !p.christmas && !/^http/.test(p.url)).map((p) => p.url));
  kept.seen = [];
  await kept.roll();
  await page.waitForURL((url) => !url.pathname.endsWith("/"));
  kept.seen.push(await kept.here());
  expect(kept.ours).toContain(kept.seen[0]);
});

Then("each time it's one that hasn't been opened today", async ({ page, kept }) => {
  for (let i = 0; i < 4; i++) {
    await page.goto("./");
    await kept.roll();
    await page.waitForURL((url) => !url.pathname.endsWith("/"));
    kept.seen.push(await kept.here());
  }
  expect(new Set(kept.seen).size).toBe(5);
  for (const url of kept.seen) expect(kept.ours).toContain(url);
});

Then("with every one opened, it picks one that isn't finished", async ({ page, kept }) => {
  kept.mark = (urls, opened) => page.evaluate(([urls, opened]) => {
    const all = JSON.parse(localStorage.getItem("finished"));
    localStorage.setItem("finished", JSON.stringify({ ...all, urls, opened }));
  }, [urls, opened]);
  await page.goto("./");
  await kept.mark(kept.ours.filter((url) => url !== "trivia.html"), kept.ours);
  await page.goto("./");
  await kept.roll();
  await page.waitForURL(/trivia\.html$/);
});

Then("with every one finished, it still opens one", async ({ page, kept }) => {
  await page.goto("./");
  await kept.mark(kept.ours, kept.ours);
  await page.goto("./");
  await kept.roll();
  await page.waitForURL((url) => !url.pathname.endsWith("/"));
  expect(kept.ours).toContain(await kept.here());
});

Then("the button works again after going back", async ({ page, kept }) => {
  await page.goBack();
  await expect(kept.surprise).toBeEnabled();
});

const ourNames = (page) => page.evaluate(() => window.APP.puzzles.filter((p) => !/^http/.test(p.url) && (p.christmas === undefined || p.christmas === document.documentElement.classList.contains("christmas"))).length);
const theirs = (page) => page.locator("#yours .icon").evaluateAll((all) => all.map((a) => a.getAttribute("href").replace("./", "")));

Then("only those are listed, each with a line about it and a heart", async ({ page }) => {
  const wanted = await page.evaluate(() => window.APP.puzzles.filter((p) => p.group === "Pictures and places" && !/^http/.test(p.url)).length);
  await expect(listed(page).getByRole("listitem")).toHaveCount(wanted);
  await expect(listed(page).locator(".about")).toHaveCount(wanted);
  await expect(listed(page).getByRole("button", { name: /^Favorite / })).toHaveCount(wanted);
  await expect(page.locator('#kinds [aria-pressed="true"]')).toHaveCount(1);
});

Then("the name of the kind they picked is in sight", async ({ page }) => {
  await expect(tile(page, "Other websites")).toBeInViewport({ ratio: 0.99 });
});

Then("every game of ours is back", async ({ page }) => {
  await expect(listed(page).locator(".icon")).toHaveCount(await ourNames(page));
});

const tabOf = (page, name) => page.locator("#tabs").getByRole("button", { name, exact: true });

Then("it opens on Today, with nothing but today's three, the way to the games, and the garden", async ({ page }) => {
  await expect(tabOf(page, "Today")).toHaveAttribute("aria-current", "page");
  for (const part of ["#today", "#all-games", "#garden"]) await expect(page.locator(part)).toBeVisible();
  for (const part of ["#every", "#tiles", "footer"]) await expect(page.locator(part)).toBeHidden();
  await button(page, "See every game").click();
  await expect(tabOf(page, "Games")).toHaveAttribute("aria-current", "page");
  await expect(tabOf(page, "Games"), "a keyboard carries on from there").toBeFocused();
});

Then("Games and More are one tap away, and each says where they are", async ({ page }) => {
  for (const [name, part, other] of [["More", "footer", "#every"], ["Games", "#every", "#today"], ["Today", "#today", "footer"]]) {
    await tabOf(page, name).click();
    await expect(page.locator(part)).toBeVisible();
    await expect(page.locator(other)).toBeHidden();
    await expect(page.locator("#tabs [aria-current]")).toHaveText(name);
  }
});

Then("a tab they come back to is where they left it, and a second tap goes to its top", async ({ page }) => {
  await tabOf(page, "Games").click();
  await page.evaluate(() => scrollTo(0, 260));
  await tabOf(page, "Today").click();
  await tabOf(page, "Today").click();
  await expect.poll(() => page.evaluate(() => scrollY)).toBe(0);
  await tabOf(page, "Games").click();
  expect(await page.evaluate(() => scrollY)).toBe(260);
  await tabOf(page, "Games").click();
  await expect.poll(() => page.evaluate(() => scrollY)).toBe(0);
});

Then("today's three and the games are both in sight, and there are only two tabs", async ({ page }) => {
  await expect(page.locator("#today")).toBeVisible();
  await expect(page.locator("#every")).toBeVisible();
  await expect(page.locator("#mine")).toBeHidden();
  await expect(page.locator("#tabs button:visible")).toHaveText(["Today", "More"]);
  await tabOf(page, "More").click();
  await expect(page.locator("#every")).toBeHidden();
  await expect(page.locator("footer")).toBeVisible();
});

Given("they have played Sudoku on three days, Trivia on two, and a game on another website on one", async ({ page, kept }) => {
  kept.away = "https://www.nytimes.com/games/connections";
  await page.addInitScript((away) => {
    const day = Date.UTC(2027, 1, 2) / 864e5;
    if (!localStorage.getItem("played")) localStorage.setItem("played", JSON.stringify({ "trivia.html": [day - 2, day - 1], "sudoku.html": [day - 9, day - 8, day - 7], [away]: [day - 1], "gone.html": [day - 1], "tiles.html": "nonsense" }));
  }, kept.away);
});

Then("those are their games, the most played first", async ({ page, kept }) => {
  kept.wanted = ["sudoku.html", "trivia.html", kept.away];
  await expect(page.locator("#mine .icon")).toHaveCount(3);
  expect((await theirs(page)).slice(0, 2)).toEqual(kept.wanted.slice(0, 2));
  expect((await theirs(page))[2]).toContain("connections");
});

When("they play Untangle for the first time", async ({ page }) => {
  await goTo(page, listed(page));
  await follow(page, listed(page).getByRole("link", { name: "Untangle" }));
  await follow(page, page.getByRole("link", { name: "All puzzles" }));
});

Then("it joins the end, and nothing else has moved", async ({ page }) => {
  expect((await theirs(page)).map((url) => url.replace(/^http.*/, "away"))).toEqual(["sudoku.html", "trivia.html", "away", "untangle.html"]);
});

Then("games from more than a month ago have gone", async ({ page }) => {
  await expect(page.locator("#yours")).toBeHidden();
  await expect(page.locator("#yours .icon")).toHaveCount(0);
});

Given("they have given Word Quilt a heart", ({ page }) => page.addInitScript(() => localStorage.setItem("favorites", '["Word Quilt"]')));

Then("Word Quilt is first, and then the most played", async ({ page }) => {
  expect((await theirs(page)).slice(0, 3)).toEqual(["quilt.html", "sudoku.html", "trivia.html"]);
});

Then("there's no row of their own, only the way to every game", async ({ page }) => {
  await expect(page.locator("#mine h2")).toBeHidden();
  await button(page, "See every game").click();
  await expect(page.locator("#yours")).toBeHidden();
  await expect(page.locator("#every")).toBeVisible();
});

Then("opening each game of ours counts one day for it, however often it's opened", async ({ page }) => {
  for (const address of PAGES) { await page.goto(address); await page.reload(); }
  await page.goto("./");
  const [played, wanted, day] = await page.evaluate(() => [JSON.parse(localStorage.getItem("played")), window.APP.puzzles.filter((p) => !/^http/.test(p.url)).map((p) => p.url), window.daily.today]);
  for (const url of wanted) expect(played[url], url).toEqual([day]);
  expect(Object.keys(played).sort()).toEqual([...new Set(wanted)].sort());
});

Then("“Done” puts it away", async ({ page }) => {
  await done(page);
  await expect(sheet(page)).toBeHidden();
});

Then("pulling the menu down puts it away", async ({ page }) => {
  await page.waitForTimeout(450); // let it finish sliding up
  const title = await sheet(page).getByRole("heading").first().boundingBox();
  await page.mouse.move(title.x + 20, title.y + 10);
  await page.mouse.down();
  await page.mouse.move(title.x + 20, title.y + 200, { steps: 10 });
  await page.mouse.up();
  await expect(sheet(page)).toBeHidden();
});

Then("tapping outside the menu puts it away", async ({ page }) => {
  await page.waitForTimeout(450);
  await page.mouse.click(195, 8);
  await expect(sheet(page)).toBeHidden();
});

Then("each of today's three opens the puzzle it names", async ({ page, kept }) => {
  kept.puzzles = await page.evaluate(() => window.APP.puzzles.filter((p) => p.christmas !== false)); // January 5 is still Christmas here
  for (const name of await names(page))
    await expect(one(page, name)).toHaveJSProperty("href", new URL(kept.puzzles.find((p) => p.name === name).url, page.url()).href);
});

Then("a puzzle on another website opens in a new tab", async ({ page, kept }) => {
  const game = kept.puzzles.find((p) => p.url.startsWith("http"));
  await openKind(page, "Other websites");
  const play = listed(page).getByRole("link", { name: "Play " + game.name, exact: true });
  // Open a stand-in page: a new tab can start loading before the test can intercept it.
  await play.evaluate((a) => { a.href = "about:blank"; });
  const newTab = page.waitForEvent("popup");
  await play.click();
  await (await newTab).close();
});

Then("in every menu, each puzzle has a picture and the right link", async ({ page, kept }) => {
  const menuOf = (p) => p.url.startsWith("http") ? "Other websites" : p.group;
  for (const menu of new Set(kept.puzzles.map(menuOf))) {
    await step(page, `${menu}: every puzzle has a picture and the right link`, async () => {
      await openKind(page, menu);
      await expect(listed(page).locator(".puzzle")).toHaveCount(kept.puzzles.filter((p) => menuOf(p) === menu).length);
      for (const p of kept.puzzles.filter((p) => menuOf(p) === menu)) {
        const row = listed(page).locator(".puzzle").filter({ hasText: p.short || p.about });
        const link = row.getByRole("link", { name: "Play " + p.name, exact: true });
        await link.scrollIntoViewIfNeeded();
        await expect(link).toHaveJSProperty("href", new URL(p.url, page.url()).href);
        if (p.url.startsWith("http")) await expect(link).toHaveAttribute("target", "_blank");
        expect(await row.locator(".picture").innerHTML()).not.toBe("");
      }
    });
  }
});

Then("some puzzles name a drawing that doesn't exist, and some use an emoji", async ({ page }) => {
  // A mistyped name, or a new puzzle that arrives before its drawing.
  await page.route("**/puzzles.js", async (route) => {
      const answer = await route.fetch();
      await route.fulfill({ response: answer, body: await answer.text() + '\nwindow.APP.puzzles.forEach(function (p, i) { p.picture = i % 2 ? "jigsww" : "🐢"; });' });
    });
});

Then("it shows a puzzle piece, never the name itself, and emoji still work", async ({ page }) => {
  const pictures = await listed(page).locator(".picture").allTextContents();
  expect(new Set(pictures)).toEqual(new Set(["🧩", "🐢"]));
});

Then("tapping a heart saves the puzzle", async ({ page, kept }) => {
  ({ name: kept.name, group: kept.group, url: kept.url } = await page.evaluate(() => window.APP.puzzles.find((p) => p.url === "sudoku.html")));
  await expect(tile(page, "Favorites"), "nothing to see before the first one").toHaveCount(0);
  await openKind(page, kept.group);
  await heart(listed(page), kept.name).click();
  await expect(heart(listed(page), kept.name)).toHaveAttribute("aria-pressed", "true");
});

Then("the puzzle is the first of their games, and under Favorites", async ({ page, kept }) => {
  await expect(page.locator("#yours .icon")).toHaveCount(1);
  await expect(page.locator("#yours .icon")).toHaveAttribute("href", "./" + kept.url);
  await openKind(page, "Favorites");
  await expect(heart(listed(page), kept.name)).toBeVisible();
});

Then("tapping the heart again removes it", async ({ page, kept }) => {
  await heart(listed(page), kept.name).click();
  await expect(page.locator("#yours")).toBeHidden();
  await expect(heart(listed(page), kept.name), "it can be put back").toBeFocused();
  await openKind(page, "All");
  await expect(tile(page, "Favorites")).toHaveCount(0);
});

Then("asking in plain words makes a text message to send", async ({ page, kept }) => {
  kept.ask = async () => { await goTo(page, page.locator("#ask")); await page.locator("#ask").click(); };
  kept.box = page.getByLabel("paste a link to a puzzle you found");
  // Catch the message link instead of leaving for the Messages app.
  await page.evaluate(() => document.addEventListener("click", (e) => {
    const link = e.target.closest('a[href^="sms:"]');
    if (link) { e.preventDefault(); window.textMessage = link.href; }
  }, true));
  await kept.ask();
  await kept.box.fill("Something with birds & flowers");
  await page.getByRole("button", { name: /^Text it to/ }).click();
  expect(await page.evaluate(() => window.textMessage)).toBe(
    "sms:?&body=" + encodeURIComponent("Could you add this to my puzzles? Something with birds & flowers"));
});

Then("a link offers to add it, with a name filled in", async ({ page, kept }) => {
  await kept.box.fill("Try this one: https://www.birdpuzzles.example/daily.");
  await expect(page.getByLabel("What should we call it?")).toHaveValue("Birdpuzzles");
});

Then("the new puzzle goes straight into their favorites", async ({ page }) => {
  await page.getByLabel("What should we call it?").fill("Daily Birds");
  await page.getByRole("button", { name: "Add it to my favorites" }).click();
  await page.getByRole("button", { name: "See my favorites" }).click();
  await expect(sheet(page)).toBeHidden();
  await expect(listed(page).getByRole("link", { name: "Play Daily Birds" })).toHaveAttribute("href", "https://www.birdpuzzles.example/daily");
});

Then("the new puzzle is still there", async ({ page }) => {
  await openKind(page, "Favorites");
  await expect(page.locator("#yours").getByRole("link", { name: "Daily Birds on another website" })).toBeVisible();
  await expect(listed(page).getByText("Daily Birds")).toBeVisible();
});

Then("a puzzle the app already has isn't added twice", async ({ page, kept }) => {
  const game = await outsideGame(page);
  await kept.ask();
  await kept.box.fill(game.url);
  await page.getByRole("button", { name: "Add it to my favorites" }).click();
  await expect(sheet(page).getByText(`${game.name} is in your favorites now.`)).toBeVisible();
  expect(await page.evaluate(() => JSON.parse(localStorage.getItem("added")).length)).toBe(1);
});

Then("it's an iPhone, in Chrome", async ({ page }) => {
  await page.addInitScript(() => Object.defineProperty(navigator, "userAgent", { get: () => "Mozilla/5.0 (iPhone; CPU iPhone OS 18_7 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) CriOS/143.0.7499.92 Mobile/15E148 Safari/604.1" }));
});

Then("the text message is kept instead of sent", async ({ page }) => {
  await page.evaluate(() => document.addEventListener("click", (e) => {
    const link = e.target.closest('a[href^="sms:"]');
    if (link) { e.preventDefault(); window.textMessage = decodeURIComponent(link.href); }
  }, true));
});

Then("the text says it's an iPhone in Chrome, and asks what happened", async ({ page, kept }) => {
  await sheet(page).getByRole("button", { name: "Something not working?" }).click();
  kept.words = await page.evaluate(() => window.textMessage);
  expect(kept.words).toMatch(/^sms:\?&body=Something isn’t working in my puzzles \(iPhone, Chrome\)\. What happened: $/);
});

Then("it's an Android tablet, in Chrome, that can share", async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(navigator, "userAgent", { get: () => "Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36" });
    navigator.share = async (what) => { window.sent = what.text; };
  });
});

Then("the words say it's Android in Chrome, and go wherever they pick", async ({ page }) => {
  await sheet(page).getByRole("button", { name: "Something not working?" }).click();
  expect(await page.evaluate(() => window.sent)).toBe("Something isn’t working in my puzzles (Android, Chrome). What happened: ");
});

Then("the other websites are together, kind by kind, with a word about ads first", async ({ page }) => {
  await openKind(page, "Other websites");
  await expect(listed(page).locator(":scope > *").first()).toContainText("may show ads");
  const [kinds, all] = await page.evaluate(() => {
    const away = window.APP.puzzles.filter((p) => /^http/.test(p.url) && p.christmas !== !document.documentElement.classList.contains("christmas"));
    return [[...new Set(window.APP.puzzles.map((p) => p.group))].filter((g) => away.some((p) => p.group === g)), away.length];
  });
  expect(await listed(page).locator("h3").allTextContents()).toEqual(kinds);
  await expect(listed(page).locator(".puzzle")).toHaveCount(all);
});

Then("the list stays under their finger as favorites come and go", async ({ page }) => {
  await openKind(page, "Cards");
  await settled(page);
  const hearts = await listed(page).locator(".heart").all(), top = () => hearts[0].evaluate((b) => Math.round(b.getBoundingClientRect().top)), before = await top();
  for (const all of [1, 2]) { // on, then off again
    await page.evaluate(async () => { // as fast as anyone could
      for (const heart of document.querySelectorAll("#every .heart")) { heart.click(); await new Promise((next) => setTimeout(next, 5)); }
    });
    await expect(page.locator("#yours .icon")).toHaveCount(all === 1 ? hearts.length : 0);
    await page.evaluate(() => new Promise((go) => { let n = 12; (function next() { n-- ? requestAnimationFrame(next) : go(); })(); })); // it can pass the right spot on the way to a wrong one
    expect(Math.abs(await top() - before)).toBeLessThan(2);
  }
  for (const heart of hearts) await heart.click();
});

Then("favorites are in the order they were picked", async ({ page }) => {
  const names = () => page.locator("#yours .icon > span:not(.picture):not(.elsewhere)").allTextContents();
  const cards = await names();
  await openKind(page, "Words");
  await heart(listed(page), "Word Quilt").click();
  expect(await names()).toEqual([...cards, "Word Quilt"]);
});

Then("it's an Android tablet that knows them, and can share", async ({ page }) => {
  await page.addInitScript(() => {
    localStorage.setItem("installShown", "true");
    localStorage.setItem("welcomed", "true");
    navigator.share = (what) => { window.shared = what; return Promise.resolve(); };
  });
});

Then("it opens the tablet's own choice of apps, with the words filled in", async ({ page }) => {
  await goTo(page, page.locator("#ask"));
  await page.locator("#ask").click();
  await sheet(page).getByRole("textbox").first().fill("More crosswords");
  await sheet(page).getByRole("button", { name: "Send it to Wade" }).click();
  expect(await page.evaluate(() => window.shared)).toEqual({ text: "Could you add this to my puzzles? More crosswords" });
});
