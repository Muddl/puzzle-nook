// How long someone has played today, on a clock the test moves along.
import { Given, When, Then, expect } from "./setup.mjs";
import { sheet, button, done, goTo } from "./tools.mjs";

const MINUTE = 60000, line = (page) => page.locator("#time");
const front = (page, hidden) => page.evaluate((away) => {
  Object.defineProperty(document, "hidden", { configurable: true, get: () => away });
  document.dispatchEvent(new Event("visibilitychange"));
}, hidden);
const touch = (page) => page.locator("h1").first().dispatchEvent("pointerdown");

Given("the clock starts at 10 AM on December 28, 2026", ({ page }) => page.clock.install({ time: new Date("2026-12-28T10:00:00-05:00") }));
When(/^they play for (\d+) minutes$/, async ({ page }, minutes) => {
  for (let n = 0; n < Number(minutes); n++) { // a touch every minute
    await touch(page);
    await page.clock.runFor(MINUTE);
  }
});
When("they put the phone down for an hour", ({ page }) => page.clock.runFor(60 * MINUTE));
When(/^they use another app for (\d+) minutes$/, async ({ page }, minutes) => {
  await front(page, true);
  await page.clock.runFor(Number(minutes) * MINUTE);
  await front(page, false);
});
When("the next day comes", ({ page }) => page.clock.fastForward(24 * 60 * MINUTE));
When("they answer all the questions", async ({ page }) => {
  for (let n = 0; n < 7; n++) {
    await page.locator("#answers button").first().click();
    await page.clock.runFor(1000);
    await page.locator("#on").click();
    await page.clock.runFor(1000);
  }
});
When("they switch {string} in Options", async ({ page }, name) => {
  await goTo(page, page.locator("#options"));
  await button(page, "Options").click();
  const it = sheet(page).getByRole("switch", { name }), was = await it.getAttribute("aria-checked");
  await it.click();
  await expect(it).toHaveAttribute("aria-checked", String(was !== "true"));
  await done(page);
  await page.clock.runFor(1000);
  await expect(sheet(page)).toBeHidden();
});
When("they play in another tab, and come back", async ({ page }) => {
  await page.evaluate(() => { window.stayed = true; });
  await front(page, true);
  await page.evaluate(() => { const time = JSON.parse(localStorage.time); time.today += 60000; localStorage.time = JSON.stringify(time); });
  await front(page, false);
});

Then("the home page says nothing about time", async ({ page }) => {
  await goTo(page, page.locator("#today .one"));
  await expect(page.locator("#today .one").first()).toBeVisible();
  await expect(line(page)).toBeHidden();
});
Then("it says {string}", async ({ page }, words) => {
  await goTo(page, page.locator("#today .one"));
  await expect(line(page)).toBeVisible();
  await expect(line(page)).toHaveText(words);
});
Then("neither the game nor the finished note says anything about time", async ({ page }) => {
  await expect(page.locator(".note-done")).toBeVisible();
  await expect(page.locator("body")).not.toContainText(/playing for|played for/);
});
Then("the game didn't start over", async ({ page }) => expect(await page.evaluate(() => window.stayed)).toBe(true));
Then("the line about time doesn't run off the side", async ({ page }) => {
  await expect(line(page)).toBeVisible();
  expect(await line(page).evaluate((n) => [n, ...n.querySelectorAll("*")].every((part) => { const box = part.getBoundingClientRect(); return box.left >= 0 && box.right <= innerWidth; }))).toBe(true);
});
