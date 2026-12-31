import { Given, When, Then, expect } from "./setup.mjs";
import { follow } from "../../helpers.mjs";
import { goTo } from "./tools.mjs";

const line = (page) => page.locator("#so-far");
const row = (page, name) => page.locator("#games li").filter({ hasText: name });
const DAY = Date.UTC(2027, 3, 9) / 864e5;
const load = (page) => page.evaluate(() => JSON.parse(localStorage.getItem("tally")));

Then("it counts once in their puzzles so far", async ({ page }) => {
  const [all, name] = await page.evaluate(() => [JSON.parse(localStorage.getItem("tally")), window.daily.gameName(location.pathname.split("/").pop() + location.search)]);
  expect(Object.values(all.years).map((games) => games[name]?.[0] || 0).reduce((a, b) => a + b)).toBe(1);
});
Then("the garden doesn't mention any numbers yet", ({ page }) => expect(line(page)).toBeHidden());
Then("the garden says {string}", async ({ page }, words) => {
  await goTo(page, line(page));
  await expect(line(page)).toContainText(words);
});
When("they follow it to their puzzles so far", ({ page }) => follow(page, line(page)));
Then("it says {int} puzzles finished", ({ page }, many) => expect(page.locator(".sum")).toHaveText(`${many} puzzles finished`));
Then("Calendar Blocks has 2, and Little Crossword has 1", async ({ page }) => {
  await expect(page.locator("#games li b")).toHaveText(["Calendar Blocks", "Little Crossword"]);
  await expect(page.locator(".how-many")).toHaveText(["2", "1"]);
  await expect(page.locator("#games .meta")).toHaveCount(0); // hints did all of it, and that's nobody's business
});
Then("everything on the page fits, with nothing cut off", async ({ page }) => {
  expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
  await expect(page.locator(".private")).toHaveText("This is kept on this device. Nobody else can see it.");
});

Given("they have finished 12 crosswords, 9 of them with no hints, and 1 Sudoku with none", ({ page }) => page.addInitScript((day) => {
  if (localStorage.getItem("tally")) return;
  localStorage.setItem("tally", JSON.stringify({ since: day - 20, years: { 2027: { "crossword.html": [12, 9, 2], "sudoku.html": [1, 1, 0] } } }));
  localStorage.setItem("garden", JSON.stringify({ [day - 1]: 11 }));
}, DAY));
Then("the crossword says {string}, and Sudoku {string}", async ({ page }, one, other) => {
  await expect(row(page, "Little Crossword")).toContainText(one);
  await expect(row(page, "Sudoku")).toContainText(other);
});

Given("their garden has 45 puzzles on 22 days since December 26, from before this page came along", ({ page }) => page.addInitScript(() => {
  const first = Date.UTC(2026, 11, 26) / 864e5;
  localStorage.setItem("garden", JSON.stringify(Object.fromEntries(Array.from({ length: 22 }, (_, i) => [first + Math.floor(i * 1.5), i === 0 ? 3 : 2]))));
}));
Then("it says 45 puzzles finished, on 22 days since December 26, 2026", async ({ page }) => {
  await expect(page.locator(".sum")).toHaveText("45 puzzles finished");
  await expect(page.locator("#days")).toHaveText("On 22 days since December 26, 2026");
});
Then("it says each game is counted from now on", ({ page }) => expect(page.locator("#since")).toHaveText("From now on, each game you finish is counted here."));
Then("it says the first one shows up here", async ({ page }) => {
  await expect(page.locator(".sums")).toContainText("Nothing here yet");
  await expect(page.locator("#days")).toHaveText("The first one you finish shows up here.");
  await expect(page.locator("#by-game")).toBeHidden();
});
Then("there's no word about streaks, missed days, percentages or other people", async ({ page }) => {
  await expect(page.locator(".sum")).toBeVisible();
  await expect(page.locator("main")).not.toContainText(/streak|miss|in a row|%|average|better|worse|everyone|lost/i);
});

Then("a copy adds its counts to an empty device", async ({ page, kept }) => {
  kept.before = await load(page);
  kept.text = await page.evaluate(() => window.saves.pack(window.saves.collect()));
  kept.bring = (text) => page.evaluate((t) => { window.saves.merge(window.saves.unpack(t)); }, text);
  await page.evaluate(() => localStorage.removeItem("tally"));
  await kept.bring(kept.text);
  expect(await load(page)).toEqual(kept.before);
});
Then("bringing the same copy in twice changes nothing more", async ({ page, kept }) => {
  await kept.bring(kept.text);
  expect(await load(page)).toEqual(kept.before);
});
Then("a device that has more of a game keeps its own count", async ({ page, kept }) => {
  await page.evaluate((day) => localStorage.setItem("tally", JSON.stringify({ since: day, years: { 2027: { "crossword.html": [15, 3, 0], "quilt.html": [2, 0, 0] } } })), DAY);
  await kept.bring(kept.text);
  expect(await load(page)).toEqual({ since: DAY - 20, years: { 2027: { "crossword.html": [15, 3, 0], "quilt.html": [2, 0, 0], "sudoku.html": [1, 1, 0] } } });
});
Then("a made-up copy can't bring in odd counts", async ({ page, kept }) => {
  await page.evaluate(() => localStorage.removeItem("tally"));
  await kept.bring(await page.evaluate(() => window.saves.pack({ tally: { since: -5, years: { 2027: { "<b>x</b>": [1, 1, 1], "sudoku.html": [1, 5, 0], "quilt.html": ["9", 0, 0], "saying.html": [-1, 0, 0], "wreath.html": [2, 1, 0] }, constructor: { "sudoku.html": [9, 9, 9] } } } })));
  expect(await load(page)).toEqual({ since: DAY, years: { 2027: { "wreath.html": [2, 1, 0] } } });
});
Then("a tap on Little Crossword opens it", async ({ page }) => {
  await follow(page, row(page, "Little Crossword").getByRole("link"));
  await expect(page.locator("h1")).toHaveText("Little Crossword");
});
