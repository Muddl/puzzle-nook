import { Then, expect } from "./setup.mjs";
import { step } from "../../helpers.mjs";
import { button, at } from "./tools.mjs";

// Works a mystery out from the words on the page alone, apart from the app: every way it could have been that fits the clues.
const mysteryAnswers = (page) => page.evaluate(() => {
  const text = (at) => [...document.querySelectorAll(at)].map((n) => n.textContent.toLowerCase());
  const people = text("#board .who"), items = text("#board .item"), orders = [];
  const add = (done) => done.length === 4 ? orders.push(done) : [0, 1, 2, 3].forEach((n) => done.includes(n) || add([...done, n]));
  add([]);
  // Whether each person is with an item (0 to 7) in one way it could have been
  const fits = (clue, way) => {
    const has = (p, i) => way[i > 3 ? 1 : 0][p] === i % 4;
    const named = people.map((name, p) => [clue.search(new RegExp(`\\b${name}\\b`)), p]).filter(([i]) => i >= 0).map(([, p]) => p);
    const about = items.map((item, i) => [clue.search(new RegExp(`\\b${item}\\b`)), i]).filter(([i]) => i >= 0).map(([, i]) => i);
    if (clue.startsWith("neither")) return named.every((p) => !has(p, about[0]));
    if (clue.startsWith("of ")) return named.some((p) => has(p, about[0]) && named.some((q) => q !== p && has(q, about[1])));
    if (clue.startsWith("whoever")) return [0, 1, 2, 3].some((p) => has(p, about[0]) && has(p, about[1])) === !clue.includes("wasn’t");
    return about.some((i) => has(named[0], i));
  };
  const clues = text("#clues button"), ways = orders.flatMap((a) => orders.map((b) => [a, b])).filter((way) => clues.every((clue) => fits(clue, way)));
  const evidence = document.getElementById("evidence").textContent.toLowerCase(), found = items.findIndex((item) => evidence.includes(` the ${item}.`));
  return { clues: clues.length, people, ways, who: ways.map((way) => people[way[found > 3 ? 1 : 0].indexOf(found % 4)]) };
});

Then("forty mysteries through the year each have one answer, and the hints get there", async ({ page }) => {
  for (let n = 0; n < 40; n++) {
    await at(page, new Date(Date.UTC(2026, 11, 24 + n * 23, 15)).toISOString());
    await page.goto("mystery.html");
    const { clues, ways, who } = await mysteryAnswers(page);
    expect(ways).toHaveLength(1);
    expect(clues).toBeGreaterThanOrEqual(4);
    expect(clues).toBeLessThanOrEqual(6);
    if (n % 8) continue;
    while (await button(page, "Hint").isVisible()) await button(page, "Hint").click();
    expect((await page.locator(".note-done strong").textContent()).toLowerCase()).toContain(`it was ${who[0]}!`);
  }
});

Then("forty-five days in a row ask something different", async ({ page, kept }) => {
  kept.asked = [];
  for (let n = 0; n < 45; n++) {
    await at(page, new Date(Date.UTC(2027, 5, 21 + n, 15)).toISOString()); // the summer, whose only holiday brings its own
    await page.goto("mystery.html");
    kept.asked.push(await page.locator("#ask").textContent());
  }
  expect(new Set(kept.asked).size).toBe(45);
});

Then("Halloween, Thanksgiving and Mother's Day each ask their own", async ({ page }) => {
  for (const [day, asks] of [["2027-10-31", "Who ate all the candy corn?"], ["2027-11-25", "Who ate the last slice of pumpkin pie?"], ["2027-05-09", "Who made Mom breakfast in bed?"]]) {
    await at(page, day + "T10:00:00-05:00");
    await page.goto("mystery.html");
    await expect(page.locator("#ask")).toHaveText(asks);
    await button(page, "New mystery").click(); // an extra one is an ordinary one
    await expect(page.locator("#ask")).not.toHaveText(asks);
  }
});

Then("one tap is a cross, two a check, and three clears it", async ({ page, kept }) => {
  ({ ways: [kept.way], who: [kept.who] } = await mysteryAnswers(page));
  kept.cell = (kind, person, item) => page.locator("#board button").nth(kind * 16 + item * 4 + person); // row by row
  await kept.cell(0, 0, 0).click();
  await expect(kept.cell(0, 0, 0)).toHaveAccessibleName(/: no$/);
  await kept.cell(0, 0, 0).click();
  await expect(kept.cell(0, 0, 0)).toHaveAccessibleName(/: yes$/);
  await expect(page.locator("#board .no")).toHaveCount(6); // the rest of its row and column cross themselves off
  await kept.cell(0, 0, 0).click();
  await expect(page.locator("#board .no, #board .yes")).toHaveCount(0);
});

Then("a clue can be crossed off, and it's all there after coming back", async ({ page, kept }) => {
  await kept.cell(1, 2, 1).click();
  await page.locator("#clues button").first().click();
  await page.reload();
  await expect(page.locator("#clues button").first()).toHaveAttribute("aria-pressed", "true");
  await expect(kept.cell(1, 2, 1)).toHaveClass(/no/);
  await kept.cell(1, 2, 1).click();
  await kept.cell(1, 2, 1).click();
});

Then("when it's filled in but not quite right, it says which clue doesn't fit", async ({ page, kept }) => {
  kept.check = async (kind, person, item) => { while (!/yes/.test(await kept.cell(kind, person, item).getAttribute("class"))) await kept.cell(kind, person, item).click(); };
  for (let p = 0; p < 4; p++) await kept.check(0, p, kept.way[0][p]);
  for (let p = 0; p < 4; p++) await kept.check(1, p, kept.way[1][(p + 1) % 4]);
  await expect(page.locator("#say")).toHaveText(/^Almost\. That doesn’t fit clue [1-6]\.$/);
});

Then("a hint finds the mark that's wrong", async ({ page }) => {
  await button(page, "Hint").click();
  await expect(page.locator("#say")).toHaveText("This mark isn’t right. Tap it to change it.");
  await expect(page.locator("#board .look")).toHaveCount(1);
});

Then("once that's put right, it says who did it", async ({ page, kept }) => {
  for (let p = 0; p < 4; p++) await kept.check(1, p, kept.way[1][p]);
  await expect(page.locator(".note-done strong")).toHaveText(new RegExp(`^It was ${kept.who}! Well done, Amy\\.$`, "i"));
  await button(page, "Share how it went").click();
  expect((await page.evaluate(() => window.shared)).text).toMatch(/^Cozy Mystery, Feb 2\n🔎 Solved with 1 hint\nhttps?:.+mystery\.html\?day=2027-02-02&with=1$/u);
});

Then("on three sizes of phone, the hints and the ending are in sight", async ({ page, kept }) => {
  // Whether something is on the screen with nothing in front of it, once the page has stopped moving
  kept.seen = (what) => expect.poll(() => what.evaluate((n) => {
      const box = n.getBoundingClientRect();
      return [box.top + 3, box.bottom - 3].every((y) => { const top = document.elementFromPoint(box.left + box.width / 2, y); return !!top && (n.contains(top) || top.contains(n)) && y > 0 && y < innerHeight; });
    })).toBe(true);
  for (const [width, height] of [[375, 553], [390, 664], [390, 797]]) await step(page, `On a screen of ${width} by ${height}`, async () => {
    await page.setViewportSize({ width, height });
    await page.evaluate(() => ["mystery", "known"].forEach((key) => localStorage.removeItem(key))).catch(() => {}); // as if for the first time
    await at(page, "2026-12-27T10:00:00-05:00");
    await page.goto("mystery.html");
    await kept.seen(page.locator("#say")); // how to mark a square
    for (let n = 0; n < 3; n++) {
      await button(page, "Hint").click();
      await expect(page.locator("#say")).toContainText(/tells us|From the marks/);
      await kept.seen(page.locator("#say"));
      await kept.seen(page.locator("#board .look"));
    }
    while (await button(page, "Hint").isVisible()) await button(page, "Hint").click();
    await kept.seen(page.locator(".note-done strong"));
  });
});

// What's hidden, of everything that should be in sight: off the screen, or behind something else
const hidden = (page, at) => page.locator(at).evaluateAll((all) => all.filter((n) => {
  const box = n.getBoundingClientRect();
  return ![box.top + 3, box.bottom - 3].every((y) => { const top = document.elementFromPoint(box.left + box.width / 2, y); return !!top && n.contains(top) && y > 0 && y < innerHeight; });
}).map((n) => n.textContent || n.getAttribute("aria-label")));
const slide = (page, by) => page.evaluate((by) => scrollTo({ top: by, behavior: "instant" }), by);

Then("how to mark a square stays in sight until one is marked", async ({ page }) => {
  await page.setViewportSize({ width: 393, height: 659 }); // an iPhone 15 in Safari
  await expect(page.locator("#say")).toHaveText("Tap once for ✕, twice for ✓.");
  expect(await hidden(page, "#say")).toEqual([]);
  await page.locator("#board button").first().click();
  expect(await hidden(page, "#say")).toHaveLength(1); // then the squares have the room
});

Then("after one slide, every clue and every square is in sight", async ({ page }) => {
  await slide(page, 9999);
  await expect.poll(() => hidden(page, "#clues button, #board button, #hint")).toEqual([]);
});

Then("the same goes for a new mystery", async ({ page }) => {
  for (const next of ["New mystery", "Today’s mystery"]) {
    await button(page, next).click();
    if (next === "New mystery") await page.locator("#board button").first().click();
    await slide(page, 9999);
    await expect.poll(() => hidden(page, "#clues button, #board button")).toEqual([]);
  }
});

Then("on the smallest phone, the clues stay while the rest slides by", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 568 });
  for (const by of [200, 300]) {
    await slide(page, by);
    await expect.poll(() => hidden(page, "#clues button")).toEqual([]);
  }
  await page.locator("#board button").last().scrollIntoViewIfNeeded();
  await page.locator("#board button").last().click();
  await expect(page.locator("#board button").last()).toHaveAccessibleName(/: no$/);
});

Then("someone who has finished one before has the grid to themselves from the start", async ({ page }) => {
  await page.setViewportSize({ width: 393, height: 659 });
  await page.evaluate(() => localStorage.setItem("known", JSON.stringify(["mystery.html"])));
  await button(page, "New mystery").click();
  await page.reload();
  await expect(page.locator("#say")).toHaveText("Tap once for ✕, twice for ✓."); // it's still there, under the grid
  expect(await hidden(page, "#say")).toHaveLength(1);
  await slide(page, 9999);
  await expect.poll(() => hidden(page, "#clues button, #board button, #hint")).toEqual([]);
});

Then("quick hints keep their words and their square in sight, upright with larger text and on its side", async ({ page }) => {
  for (const [width, height, text, times] of [[393, 659, 22, 3], [844, 340, 16, 1]]) await step(page, `On a screen of ${width} by ${height}`, async () => {
    await page.setViewportSize({ width, height });
    await page.evaluate((text) => { document.documentElement.style.fontSize = text + "px"; dispatchEvent(new Event("resize")); }, text);
    await slide(page, 0);
    for (let n = 0; n < times; n++) {
      for (const wait of [250, 250, 1100]) { // each comes before the last one's slide has looked again
        await button(page, "Hint").evaluate((b) => b.click()); // without the slide to the button that a test makes
        await page.waitForTimeout(wait);
      }
      expect(await hidden(page, "#say, #board .look")).toEqual([]);
    }
  });
});
