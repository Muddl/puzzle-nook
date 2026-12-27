// How long someone has been playing, on a clock the test moves along.
import { Given, When, Then, expect } from "./setup.mjs";
import { sheet, button, done } from "./tools.mjs";

const MINUTE = 60000, note = (page) => page.locator(".break"), line = (page) => page.locator("#time");
const touch = (page) => page.locator("h1").first().dispatchEvent("pointerdown").then(() => page.locator("h1").first().dispatchEvent("pointerup"));
// Someone who touches the screen once a minute, and looks up when the note comes, since it only stays for fifteen seconds.
async function play(page, minutes) {
  for (let n = 0; n < minutes * 6; n++) {
    if (n % 6 === 0) await touch(page);
    await page.clock.runFor(MINUTE / 6);
    if (await note(page).count()) return page.clock.runFor(1000);
  }
}
const front = (page, hidden) => page.evaluate((away) => {
  Object.defineProperty(document, "hidden", { configurable: true, get: () => away });
  document.dispatchEvent(new Event("visibilitychange"));
}, hidden);

Given("the clock starts at 10 AM on December 28, 2026", ({ page }) => page.clock.install({ time: new Date("2026-12-28T10:00:00-05:00") }));
When(/^they play for (\d+) minutes$/, ({ page }, minutes) => play(page, Number(minutes)));
When("they put the phone down for an hour", ({ page }) => page.clock.runFor(60 * MINUTE));
When(/^they use another app for (\d+) minutes$/, async ({ page }, minutes) => {
  await front(page, true);
  await page.clock.runFor(Number(minutes) * MINUTE);
  await front(page, false);
});
When("the next day comes", ({ page }) => page.clock.fastForward(24 * 60 * MINUTE));
When("they play until the note comes, and tap OK", async ({ page }) => {
  await play(page, 31);
  await expect(note(page)).toBeVisible();
  await button(page, "OK").click();
  await page.clock.runFor(1000);
  await expect(note(page)).toHaveCount(0);
});
When("they answer all the questions", async ({ page }) => {
  await touch(page);
  for (let n = 0; n < 7; n++) {
    await page.locator("#board #answers button, #answers button").first().click();
    await page.clock.runFor(1000);
    await page.locator("#on").click();
    await page.clock.runFor(1000);
  }
});
When("they turn off {string} in Options", async ({ page }, name) => {
  await button(page, "Options").click();
  await sheet(page).getByRole("switch", { name }).click();
  await expect(sheet(page).getByRole("switch", { name })).toHaveAttribute("aria-checked", "false");
  await done(page);
});
When("they play in another tab, and come back", async ({ page, kept }) => {
  await page.evaluate(() => { window.stayed = true; });
  await front(page, true);
  await page.evaluate(() => { const time = JSON.parse(localStorage.time); time.today += 60000; localStorage.time = JSON.stringify(time); });
  await front(page, false);
});

Then("the home page says nothing about time", async ({ page }) => {
  await expect(page.locator("#today .one").first()).toBeVisible();
  await expect(line(page)).toBeHidden();
});
Then("it says {string}", ({ page }, words) => expect(line(page)).toHaveText(words));
Then("there is no note about a break", ({ page }) => expect(note(page)).toHaveCount(0));
Then("a note says {string}", ({ page }, words) => expect(note(page).getByRole("status")).toHaveText(words));
Then("the note is clear of the board", async ({ page }) => {
  await expect.poll(async () => {
    const it = await note(page).boundingBox(), board = await page.locator("#board").boundingBox();
    return it.y >= 0 && (it.y + it.height <= board.y || it.x >= board.x + board.width);
  }).toBe(true);
});
Then("the note leaves by itself", async ({ page }) => {
  await page.clock.runFor(16000);
  await expect(note(page)).toHaveCount(0);
});
Then("the finished note says it's a good place to stop", ({ page }) => expect(page.locator(".note-done")).toContainText(/You’ve been playing for 3\d minutes, so this is a good place to stop\./));
Then("the game didn't start over", async ({ page }) => expect(await page.evaluate(() => window.stayed)).toBe(true));
Then("nothing about the time runs off the side", async ({ page }) => {
  const words = page.locator(".break, #time:visible").first();
  await expect(words).toBeVisible();
  expect(await words.evaluate((n) => [n, ...n.querySelectorAll("*")].every((part) => { const box = part.getBoundingClientRect(); return box.left >= 0 && box.right <= innerWidth; }))).toBe(true);
});
