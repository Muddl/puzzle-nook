import { Then, expect } from "./setup.mjs";
import { button, goTo, names, one, today } from "./tools.mjs";
import { follow } from "../../helpers.mjs";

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
  await goTo(page, page.locator("#share"));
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
  await goTo(page, page.locator("#share"));
  await button(page, "Share with family").click();
  await expect(button(page, "Link copied")).toBeVisible();
  expect(await page.evaluate(() => window.copied)).toBe(new URL("./", page.url()).href);
});

// February 20, 2027 has three that hints can finish.
const THREE = [["Word Wreath", "wreath.html"], ["Secret Saying", "saying.html"], ["Jigsaw Puzzle", "jigsaw.html"]];
const note = (page) => page.locator(".note-done");
const hints = async (page, name) => { while (!await note(page).isVisible()) await button(page, name).click({ timeout: 3000 }).catch(() => {}); };
const beads = (page, on) => Promise.all([expect(note(page).locator(".beads i")).toHaveCount(3), expect(note(page).locator(".beads .on")).toHaveCount(on)]);

Then("today's three are on one string, the same for everyone, with how long they take", async ({ page, kept }) => {
  expect(await names(page)).toEqual(THREE.map(([name]) => name));
  kept.minutes = (await page.locator("#today .one .meta").allTextContents()).reduce((sum, words) => sum + Number(/(\d+)\smin/.exec(words)[1]), 0);
  await expect(page.locator("#today .three-about")).toHaveText(new RegExp(`^The same for everyone, about ${kept.minutes}\\sminutes$`));
  const strings = await page.locator("#today .one").evaluateAll((all) => all.map((row) => getComputedStyle(row, "::before").borderLeftStyle));
  expect(strings).toEqual(["none", "dotted", "dotted"]);
  await expect(button(page, "Share my three")).toBeHidden();
});

Then("they finish the warm-up", async ({ page }) => {
  await follow(page, one(page, "Word Wreath"));
  await hints(page, "Hint");
});

Then("its note counts one of the three, and the thinker is next", async ({ page }) => {
  await expect(note(page)).toContainText("That’s one of today’s three, the same for everyone.");
  await beads(page, 1);
  await expect(button(page, "Share how it went")).toBeVisible();
  await expect(note(page).locator(".onward.play")).toHaveText("Next: Secret Saying");
});

Then("they finish the thinker", async ({ page }) => {
  await follow(page, note(page).locator(".onward"));
  await hints(page, "Hint");
});

Then("its note counts two, and the wind-down is next", async ({ page }) => {
  await expect(note(page)).toContainText("That’s two of today’s three");
  await beads(page, 2);
  await expect(note(page).locator(".onward.play")).toHaveText("Next: Jigsaw Puzzle");
});

Then("they finish the wind-down", async ({ page }) => {
  await follow(page, note(page).locator(".onward"));
  await expect(page.locator(".piece")).toHaveCount(24);
  await hints(page, "Place one for me");
});

Then("its note says that's all three, and the big button shares them", async ({ page }) => {
  await expect(note(page)).toContainText("That’s all three for today, the same ones everyone gets.");
  await beads(page, 3);
  await expect(button(page, "Share my three")).toHaveClass("play");
  await expect(note(page).locator(".onward")).toHaveClass(/quiet/);
  await expect(button(page, "Share how it went")).toHaveCount(0);
});

Then("the message tells how each one went, with the date and the link, but no name", async ({ page, kept }) => {
  await button(page, "Share my three").click();
  kept.text = (await page.evaluate(() => window.shared)).text;
  const parts = kept.text.split("\n\n");
  expect(parts).toHaveLength(5);
  expect(parts[0]).toBe("My daily three, Feb 20");
  expect(parts[1]).toMatch(/^Warm-up: Word Wreath\n🌿 \d+ words, \d+ hints$/);
  expect(parts[2]).toMatch(/^Thinker: Secret Saying\n🗝️ Solved with \d+ hints$/);
  expect(parts[3]).toBe("Wind-down: Jigsaw Puzzle\n🧩 24 pieces, 24 placed for me");
  expect(parts[4]).toBe("The same three for everyone today:\n" + new URL("./#three", page.url()).href);
  expect(kept.text).not.toContain("Amy");
});

Then("the home page says how each one went, and shares the same message", async ({ page, kept }) => {
  await follow(page, page.getByRole("link", { name: "All puzzles" }));
  await expect(page.locator("#today")).toContainText("That’s all three, Amy!");
  await expect(one(page, "Word Wreath").locator(".meta")).toHaveText(/^\d+ words, \d+ hints$/);
  await expect(one(page, "Jigsaw Puzzle")).toHaveAccessibleName(/^Jigsaw Puzzle\s*24 pieces, 24 placed for me\s*Finished$/);
  await page.evaluate(() => { window.shared = null; });
  await button(page, "Share my three").click();
  expect((await page.evaluate(() => window.shared)).text).toBe(kept.text);
});

Then("three more puzzles have nothing to share", async ({ page }) => {
  await button(page, "Three more").click();
  await expect(page.locator("#today .got")).toHaveCount(0);
  await expect(button(page, "Share my three")).toBeHidden();
  await expect(page.locator(".three-about")).toHaveCount(0); // these aren't the same for everyone
});

Then("yesterday's three can't be shared by mistake", async ({ page }) => {
  await expect(today(page)).toHaveCount(3);
  await expect(page.locator("#today .got")).toHaveCount(0);
  await expect(button(page, "Share my three")).toBeHidden();
  expect(await page.evaluate(() => window.daily.three().done)).toBe(0);
});

Then("they open the link from a friend's three", ({ page }) => page.goto("./#three"));

const nothingInFront = async (page) => {
  await expect(today(page)).toHaveCount(3);
  await page.waitForTimeout(2200); // the first visit's steps come after 1.7 seconds
  await expect(page.getByRole("dialog")).toHaveCount(0);
};
Then("today's three are ready to play, with nothing in front of them", ({ page }) => nothingInFront(page));

Then("they still are after playing one", async ({ page }) => {
  await follow(page, page.locator("#today .one").first());
  await follow(page, page.getByRole("link", { name: "All puzzles" }));
  await nothingInFront(page);
});

Then("on another visit, the Home Screen steps come as usual", async ({ context }) => {
  const later = await context.newPage(); // a new tab remembers nothing of the visit
  await later.goto("./");
  await expect(later.getByRole("dialog")).toContainText("Add to your Home Screen");
});

Then("today's three were finished on another device", ({ page }) => page.addInitScript((urls) => {
  localStorage.setItem("finished", JSON.stringify({ day: Math.floor(Date.UTC(2027, 1, 20) / 864e5), urls }));
  localStorage.setItem("results", '{"day":20869,"by":{"wreath.html":7,"saying.html":[null]}}'); // and what's here is damaged
}, THREE.map(([, url]) => url)));

Then("they can still share, and it says each is finished", async ({ page }) => {
  await expect(page.locator("#today .one .meta")).toHaveText(["Finished", "Finished", "Finished"]);
  await button(page, "Share my three").click();
  expect((await page.evaluate(() => window.shared)).text).toContain("Warm-up: Word Wreath\n✅ Finished\n\nThinker: Secret Saying\n✅ Finished\n\nWind-down: Jigsaw Puzzle\n✅ Finished");
});

Then("a row of stars stays whole, and a row of the same drawing becomes one", async ({ page }) => {
  const short = await page.evaluate(() => [
    ["⭐⭐▫️⭐⭐⭐⭐", "6 of 7 right"], ["✏️✏️✏️✏️", "All 4 words, no hints"], ["🌼🌼🌼🌼🌼🌼🌼🌼", "All 8 flowers, 1 hint"],
    ["♠️♥️♣️♦️", "Won in 98 moves, no hints"], ["🧵 Six words in 14 swaps", "No hints"], ["🧩🧩🧩", "🧩💡🧩", "12 pieces, 1 placed for me"],
  ].map((result) => {
    window.daily.finish("trivia.html");
    window.daily.note(document.createElement("div"), { game: "Trivia", url: "trivia.html", title: "", today: true, result });
    return window.daily.how("trivia.html").slice(1).join(" ");
  }));
  expect(short).toEqual(["⭐⭐▫️⭐⭐⭐⭐ 6 of 7 right", "✏️ All 4 words, no hints", "🌼 All 8 flowers, 1 hint",
    "♠️♥️♣️♦️ Won in 98 moves, no hints", "🧵 Six words in 14 swaps, no hints", "🧩 12 pieces, 1 placed for me"]);
});

Then("a note for yesterday's Word Wreath leaves today's three as they were", async ({ page }) => {
  const after = await page.evaluate(() => {
    const box = document.createElement("div"), day = window.daily.today - 1;
    window.daily.finishOn("wreath.html", day);
    window.daily.note(box, { game: "Word Wreath", url: "wreath.html", title: "", day, today: false, result: ["🌿 9 words", "No hints"] });
    return { beads: box.querySelectorAll(".beads").length, how: window.daily.how("wreath.html"), done: window.daily.three().done, words: box.textContent };
  });
  expect(after).toMatchObject({ beads: 0, how: null, done: 0 });
  expect(after.words).toContain("That was yesterday’s");
});
