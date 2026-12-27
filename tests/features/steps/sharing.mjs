import { Given, When, Then, expect } from "./setup.mjs";
import { step, OURS, DAILY, nameOf } from "../../helpers.mjs";
import { button, at } from "./tools.mjs";

Then("the computer can only copy a result", async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(navigator, "share", { value: undefined });
    Object.defineProperty(navigator, "clipboard", { value: { writeText: (words) => { window.copied = words; return Promise.resolve(); } } });
  });
});

Then("the result is copied instead", async ({ page }) => {
  await expect(page.locator(".piece")).toHaveCount(24);
  for (let i = 0; i < 24; i++) await button(page, "Place one for me").click();
  await button(page, "Share how it went").click();
  await expect(button(page, "Copied")).toBeVisible();
  expect(await page.evaluate(() => window.copied)).toMatch(/^Jigsaw Puzzle, Dec 24\n/);
});

Then("Messages can show a picture, a title and a few words, with nobody's name in them", async ({ request, kept }) => {
  kept.html = await (await request.get("./")).text(); // Messages reads the page as it is, without running it
  kept.tag = (name) => (new RegExp(`property="og:${name}" content="([^"]+)"`).exec(kept.html) || [])[1];
  expect(kept.tag("title")).toBeTruthy();
  expect(kept.tag("description")).toBeTruthy();
  expect(kept.tag("title") + kept.tag("description")).not.toContain("Amy");
  expect(kept.tag("image")).toMatch(/^https:\/\/puzzles\.wkaiser\.com\//);
  kept.image = await request.get(new URL(kept.tag("image")).pathname.slice(1));
  expect(kept.image.ok()).toBe(true);
  kept.bytes = await kept.image.body();
  expect(kept.bytes.readUInt32BE(16), "at least 900 wide, as Apple asks").toBeGreaterThanOrEqual(900);
  expect(kept.bytes.length).toBeLessThan(1e6);
});

Then("it opens the phone's own share sheet with the link", async ({ page }) => {
  await button(page, "Share with family").click();
  const shared = await page.evaluate(() => window.shared);
  expect(shared).toEqual({ title: "Puzzle Nook", url: new URL("./", page.url()).href });
});

Then("the computer can only copy a link", async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(navigator, "share", { value: undefined });
    Object.defineProperty(navigator, "clipboard", { value: { writeText: (t) => { window.copied = t; return Promise.resolve(); } } });
  });
});

Then("it copies the link instead, and says so", async ({ page }) => {
  await button(page, "Share with family").click();
  await expect(button(page, "Link copied")).toBeVisible();
  expect(await page.evaluate(() => window.copied)).toBe(new URL("./", page.url()).href);
});

// ---- Links with a day in them ----
const line = (page) => page.locator("#day"), grid = (page) => page.locator("#grid button").evaluateAll((all) => all.map((b) => b.getAttribute("style")));
const garden = (page) => page.evaluate(() => JSON.parse(localStorage.getItem("garden") || "{}"));
const solve = async (page) => { while (await button(page, "Hint").isVisible()) await button(page, "Hint").click(); };

When("they share how it went", async ({ page, kept }) => {
  kept.grid = await grid(page);
  await button(page, "Share how it went").click();
  kept.link = (await page.evaluate(() => window.shared.text)).split("\n").pop();
});
Then("the link has the day in it, and how many hints they used", async ({ page, kept }) => {
  kept.hints = await page.evaluate(() => JSON.parse(localStorage.crossword).hints);
  expect(kept.link).toMatch(new RegExp(`/crossword\\.html\\?day=2027-02-02&with=${kept.hints}$`));
});
When("someone else opens the link at 8 AM on February 5, 2027", async ({ page, kept }) => {
  await page.goto("404.html");
  await page.evaluate(() => { const name = localStorage.name; localStorage.clear(); if (name) localStorage.name = name; });
  await page.clock.setFixedTime(new Date("2027-02-05T08:00:00-05:00"));
  await page.goto(kept.link);
});
Then("they have Tuesday's crossword, the same as the sender's", async ({ page, kept }) => {
  await expect(line(page)).toHaveText("Tuesday’s crossword");
  expect(await grid(page)).toEqual(kept.grid);
});
When("they solve it with hints too", ({ page }) => solve(page));
Then("the note says how the sender did, and nothing grows in the garden", async ({ page, kept }) => {
  await expect(page.locator(".note-done .theirs")).toHaveText(`Whoever sent it used ${kept.hints} hints.`);
  await expect(page.locator(".note-done")).not.toContainText("petal");
  expect(await garden(page)).toEqual({});
});
Then("it's today's crossword, on its own address", async ({ page }) => {
  await expect(line(page)).toContainText("Today’s crossword");
  await expect(page).toHaveURL(/crossword\.html$/);
});

When("they open the crossword someone shared that morning", ({ page }) => page.goto("crossword.html?day=2027-02-02&with=0"));
Then("the note says how the sender did, and a flower grows", async ({ page }) => {
  await expect(page.locator(".note-done .theirs")).toHaveText("Whoever sent it needed no hints.");
  expect(Object.values(await garden(page))).toEqual([1]);
});

Given("they are partway through an extra crossword", async ({ page, kept }) => {
  await page.goto("crossword.html");
  await solve(page);
  await button(page, "New crossword").click();
  await button(page, "Hint").click();
  kept.mine = [await grid(page), await page.locator("#grid button b").allTextContents()];
});
When("they open the crossword someone shared on February 2", ({ page }) => page.goto("crossword.html?day=2027-02-02&with=3"));
Then("their own extra crossword is back", async ({ page, kept }) => {
  await expect(line(page)).toHaveText("An extra one");
  expect([await grid(page), await page.locator("#grid button b").allTextContents()]).toEqual(kept.mine);
});

Then("in every game, the link for an earlier day shows that day's board", async ({ page }) => {
  // Each board in words and drawings, but for which one the finger was on.
  const board = () => page.locator("main").evaluate((main) => {
    const copy = main.cloneNode(true);
    copy.querySelectorAll(".top, #day, .choices, .say").forEach((e) => e.remove());
    return copy.textContent.replace(/\s+/g, " ") + [...copy.querySelectorAll("[style], [aria-label]")].map((e) => (e.getAttribute("aria-label") || "") + (e.closest("svg") ? "" : e.getAttribute("style") || "")).join() + [...copy.querySelectorAll("line, path[d]")].map((e) => e.outerHTML).join();
  });
  for (const address of DAILY.filter((a) => !/^(cards|jigsaw)/.test(a) && !a.includes("set="))) await step(page, `${nameOf(address)}: the link opens that day's`, async () => {
    await at(page, "2027-02-02T09:00:00-05:00");
    await page.goto(address);
    await expect(page.locator(OURS[address]).first()).toBeVisible();
    const then = await board();
    await page.evaluate(() => localStorage.clear());
    await at(page, "2027-02-05T09:00:00-05:00");
    await page.goto(address + (address.includes("?") ? "&" : "?") + "day=2027-02-02&with=1");
    await expect(line(page)).toHaveText(/^Tuesday’s [a-z ]+$/);
    expect(await board()).toBe(then);
    await page.locator("#next").click();
    await expect(line(page)).toHaveText(/^Today’s/);
    expect(new URL(page.url()).search).not.toContain("day=");
    if (address !== "pairs.html") expect(await board(), "and today's is another").not.toBe(then); // face down, they all look alike
    await page.evaluate(() => localStorage.clear());
  });
});

Then("a link with a day to come, a day before the app or words in it opens today's", async ({ page }) => {
  for (const end of ["day=2027-02-06", "day=2020-01-01", "day=2027-99-99", "day=<b>hi</b>&with=<b>hi</b>", "with=5", "day=2027-02-05&with=99999"]) {
    await page.goto("crossword.html?" + end);
    await expect(line(page)).toContainText("Today’s crossword");
    expect(await page.evaluate(() => (JSON.parse(localStorage.crossword || "{}")).score)).toBeUndefined();
  }
});
