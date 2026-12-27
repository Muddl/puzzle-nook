import { Given, Then, expect } from "./setup.mjs";
import { at, button } from "./tools.mjs";

const card = (page) => page.locator("#little");
const showing = (page) => card(page).locator('.little-side:not([aria-hidden="true"])');

Given("it's a day with a fact", ({ page }) => at(page, "2027-01-05T10:00:00-05:00"));
Given("it's a day with a choice", ({ page }) => at(page, "2027-01-06T10:00:00-05:00"));
Given("it's a day with a riddle", ({ page }) => at(page, "2027-01-07T10:00:00-05:00"));

Then("the riddle is there, and its answer is out of sight and out of hearing", async ({ page, kept }) => {
  await expect(card(page).getByRole("heading")).toHaveText(["A riddle for today"]); // the other side has one too, for nobody yet
  kept.riddle = await showing(page).locator(".little-words").textContent();
  expect(kept.riddle).toMatch(/\?$/);
  await expect(button(page, "Back to the riddle")).toHaveCount(0);
});
Then("the card turns over to the answer", async ({ page, kept }) => {
  await expect(card(page).getByRole("heading")).toHaveText(["The answer"]);
  await expect(card(page).getByRole("heading"), "a screen reader goes on from there").toBeFocused();
  kept.answer = await showing(page).locator(".little-words").textContent();
  expect(kept.answer).not.toBe(kept.riddle);
});
Then("the answer is still showing", ({ page, kept }) => expect(showing(page).locator(".little-words")).toHaveText(kept.answer));
Then("the riddle is back", ({ page, kept }) => expect(showing(page).locator(".little-words")).toHaveText(kept.riddle));

Then("picking one turns the card over to it, and it can be sent to someone", async ({ page, kept }) => {
  await page.evaluate(() => { Object.defineProperty(navigator, "share", { value: async (what) => { window.sent = what.text; }, configurable: true }); });
  kept.two = await showing(page).getByRole("button").allTextContents();
  await button(page, kept.two[1]).click();
  await expect(card(page).getByRole("heading")).toHaveText(["You’d rather"]);
  await expect(showing(page).locator(".little-words")).toHaveText(kept.two[1]);
  await button(page, "Ask someone else").click();
  expect(await page.evaluate(() => window.sent)).toBe(`Would you rather ${kept.two[0]}, or ${kept.two[1]}? I’d rather ${kept.two[1]}.`);
});
Then("they can change their mind", async ({ page, kept }) => {
  await button(page, "Change my mind").click();
  await button(page, kept.two[0]).click();
  await expect(showing(page).locator(".little-words")).toHaveText(kept.two[0]);
  await page.reload();
  await expect(showing(page).locator(".little-words")).toHaveText(kept.two[0]);
});

Then("it says something to know, with nothing to tap", async ({ page }) => {
  await expect(card(page).getByRole("heading")).toHaveText("Did you know?");
  await expect(card(page).locator(".little-words")).toHaveText(/\w+\.$/);
  await expect(card(page).getByRole("button")).toHaveCount(0);
});

const year = (page) => page.evaluate(() => Array.from({ length: 800 }, (_, i) => window.little.on(20815 + i)).map((one) => [one.kind, one.is.join(" | ")]));
Then("the three kinds take turns, and none comes back within ten weeks", async ({ page }) => {
  const days = await year(page), last = {}, soon = [];
  days.forEach(([kind, words], i) => {
    if (i) expect(kind).not.toBe(days[i - 1][0]);
    if (words in last && i - last[words] < 70) soon.push(words);
    last[words] = i;
  });
  expect(soon).toEqual([]);
});
Then("every card is short enough, and has a drawing that exists", async ({ page }) => {
  for (const [kind, words] of await year(page)) expect(words.length, words).toBeLessThan({ fact: 170, riddle: 150, rather: 110 }[kind]);
  const missing = await page.evaluate(() => window.little.FACTS.flat().filter((fact) => !window.little.draw(fact[0]).querySelector("svg *")).map((fact) => fact[0]));
  expect(missing).toEqual([]);
});
