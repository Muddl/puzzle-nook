import { Given, When, Then, expect } from "./setup.mjs";
import { step, OURS, DAILY, nameOf } from "../../helpers.mjs";
import { button, at } from "./tools.mjs";

const line = (page) => page.locator("#day"), back = (page) => page.locator("#day button");
const letters = (page) => page.locator("#grid button b").allTextContents();
const typed = async (page) => (await letters(page)).join("");

When("they fill in a few letters", async ({ page, kept }) => {
  for (let i = 0; i < 4; i++) await button(page, "Hint").click();
  kept.letters = await letters(page);
  expect(kept.letters.join("")).toHaveLength(4);
});

Then("yesterday's crossword is still there, with their letters in it", async ({ page, kept }) => {
  await expect(line(page)).toHaveText("Yesterday’s crossword");
  expect(await letters(page)).toEqual(kept.letters);
});

Then("it's today's crossword, with a way back to yesterday's", async ({ page }) => {
  await expect(line(page)).toContainText("Today’s crossword");
  await expect(back(page)).toHaveText("Finish yesterday’s");
  expect(await typed(page)).toBe("");
});

Then("the note says it was yesterday's, and that today's is ready", async ({ page }) => {
  await expect(page.locator(".note-done")).toContainText("You solved it! Well done, Amy.");
  await expect(page.locator(".note-done")).toContainText("That was yesterday’s. Today’s is ready when you are.");
  await expect(button(page, "Today’s crossword")).toBeVisible();
});

Then("the flower and the petal are for yesterday", async ({ page }) => {
  const day = Date.UTC(2027, 1, 2) / 864e5;
  expect(await page.evaluate(() => [localStorage.garden, localStorage.petals].map((s) => JSON.parse(s)))).toEqual([{ [day]: 1 }, { [day]: 1 }]);
  expect(await page.evaluate(() => window.daily.done("crossword.html")), "today's is still to do").toBe(false);
});

Then(/^today's (\w+) opens, with nothing left waiting$/, async ({ page }, thing) => {
  await expect(line(page)).toHaveText(new RegExp("^Today’s " + thing + "(, the same for everyone)?$"));
  await expect(back(page)).toHaveCount(0);
});

Then("the extra one from yesterday is there, with their letters in it", async ({ page, kept }) => {
  await expect(line(page)).toHaveText("An extra one from yesterday");
  expect(await letters(page)).toEqual(kept.letters);
});

Then("the line under the name says {string}", ({ page }, words) => expect(line(page)).toHaveText(words));

When("they find one word", async ({ page, kept }) => {
  kept.name = await page.locator("h1").textContent();
  kept.grid = await page.locator("#letters button").allTextContents();
  await page.evaluate(() => { // the way a keyboard does it: the first letter, then the last
    const all = [...document.querySelectorAll("#letters button")].map((b) => b.textContent), word = document.querySelector("#words li").textContent;
    for (let i = 0; i < 64; i++) for (const [down, right] of [[0, 1], [1, 0], [1, 1], [-1, 1], [0, -1], [-1, 0], [-1, -1], [1, -1]]) {
      const row = Math.floor(i / 8) + down * (word.length - 1), col = i % 8 + right * (word.length - 1), last = row * 8 + col;
      if (row < 0 || row > 7 || col < 0 || col > 7 || ![...word].every((c, n) => all[i + n * (down * 8 + right)] === c)) continue;
      for (const at of [i, last]) document.querySelector(`#letters [data-cell="${at}"]`).click();
      return;
    }
  });
  await expect(page.locator("#words .got")).toHaveCount(1);
});

Then("it's still the Halloween word search, with its word found", async ({ page, kept }) => {
  await expect(page.locator("h1")).toHaveText(kept.name);
  expect(kept.name).toContain("Halloween");
  expect(await page.locator("#letters button").allTextContents()).toEqual(kept.grid);
  await expect(page.locator("#words .got")).toHaveCount(1);
  await expect(page.locator("html")).toHaveClass(/on-halloween/);
});

Then("the word search is an ordinary one", async ({ page }) => {
  await expect(page.locator("h1")).not.toContainText("Halloween");
  await expect(page.locator("html")).not.toHaveClass(/on-halloween/);
});

Given("yesterday's sayings were finished in an older copy of the app", async ({ page }) => {
  await page.goto("saying.html");
  await page.evaluate(() => { // yesterday, played to the end, as it was saved then: nothing in it says that it's finished
    const day = window.daily.today - 1, guesses = Array(27).fill("");
    localStorage.setItem("saying", JSON.stringify({ guesses, hints: 2, day, round: 0 }));
    localStorage.setItem("finished", JSON.stringify({ day, urls: ["saying.html"] }));
  });
});

// Anything that saves will do, since only the board coming back matters.
const START = {
  "places.html": (page) => page.locator("#board").click({ position: { x: 150, y: 120 } }),
  "trivia.html": (page) => page.locator("#answers button").first().click(),
  "pairs.html": (page) => page.locator("#board button").first().click(),
};
Then("in every game, what they started one night is there the next morning, and today's is one tap away", async ({ page }) => {
  const games = DAILY.filter((a) => !/^(cards|jigsaw)/.test(a) && !a.includes("set=")); // those two always kept theirs
  for (const address of games) await step(page, `${nameOf(address)}: last night's is still there`, async () => {
    await at(page, "2027-02-02T23:50:00-05:00");
    await page.goto(address);
    await expect(page.locator(OURS[address]).first()).toBeVisible();
    await (START[address] ? START[address](page) : page.locator("#hint").click());
    if (address === "places.html") await page.locator("main button:visible", { hasText: /pin|here/i }).last().click();
    // What's saved, but for the names of the parts, is the game as they left it.
    const state = () => page.evaluate(() => Object.keys(localStorage).map((k) => { try { return JSON.parse(localStorage[k]); } catch (e) { return null; } }).filter((s) => s && s.round === 0));
    await expect.poll(async () => (await state()).length, "it's saved").toBeGreaterThan(0); // Untangle's flower glides over first
    const before = (await state()).at(-1);
    await at(page, "2027-02-03T08:00:00-05:00");
    await page.reload();
    await expect(line(page)).toHaveText(/^Yesterday’s [a-z ]+$/);
    await page.locator("#next").click();
    await expect(back(page)).toHaveText("Finish yesterday’s");
    await expect(line(page)).toHaveText(/^Today’s/);
    await back(page).click();
    await expect(line(page)).toHaveText(/^Yesterday’s [a-z ]+$/);
    const { older, kept, last, asked, ...after } = (await state()).at(-1), { last: _, ...was } = before;
    expect(after).toEqual(was);
    await page.evaluate(() => localStorage.clear());
  });
});

const FIVE = { "word-search.html": "wordSearch", "crossword.html": "crossword", "tiles.html": "tiles", "flower-beds.html": "flowers", "hidden-pictures.html": "pictures" };
Given("the pages are from before these games shared their saving", ({ page }) => page.route("**/*.html*", async (route) => {
  const response = await route.fetch();
  await route.fulfill({ response, body: (await response.text()).replace(/<script defer src="play.js".*\n/, "").replace('id="say" class="done"', 'id="done" class="done"') });
}));
Then("each of the five still opens, and still saves", async ({ page }) => {
  for (const [address, key] of Object.entries(FIVE)) await step(page, nameOf(address), async () => {
    await page.goto(address);
    await expect(page.locator(OURS[address]).first()).toBeVisible();
    await page.locator("#hint").click();
    expect(await page.evaluate((k) => JSON.parse(localStorage.getItem(k)).round, key)).toBe(0);
    await page.locator("#next").click();
    await expect(line(page)).toHaveText("An extra one. Today’s is saved");
  });
});
