import { Given, When, Then, expect } from "./setup.mjs";
import { at, button, names, settled, slide, middle } from "./tools.mjs";

const ROW = 7;
const saved = (page) => page.evaluate(() => JSON.parse(localStorage.getItem("calendar")));
const slot = (page, name) => page.locator("#blocks").getByRole("button", { name: new RegExp(`^The ${name},`) });
const square = (page, name) => page.locator("#board").getByRole("button", { name: new RegExp(`^${name}(,|$)`) });
const onBoard = (page) => page.locator("#board svg[data-down]");
// The squares that still show, by eye: the ones with no wood over their middle.
const showing = (page) => page.evaluate(() => {
  const wood = [...document.querySelectorAll("#board svg[data-down] .face")];
  return [...document.querySelectorAll("#board button")].filter((b) => {
    const box = b.getBoundingClientRect(), x = box.x + box.width / 2, y = box.y + box.height / 2;
    return !wood.some((path) => path.isPointInFill(new DOMPoint(x, y).matrixTransform(path.getScreenCTM().inverse())));
  }).map((b) => b.getAttribute("aria-label").split(",")[0]);
});
// Turns a block until it's this many quarters round.
async function turnTo(page, name, turn) {
  const order = ["zigzag", "big corner", "tall T", "cup", "brick", "small T", "stick", "square", "small corner"], at = order.indexOf(name);
  for (let n = 0; n < 4 && (await saved(page))?.turns[at] !== turn; n++) await slot(page, name).click();
  expect((await saved(page)).turns[at]).toBe(turn);
  await settled(page);
}
// Slides a block so that its top left lands on a square, a little off, as a finger would be. The page lifts one from the tray by most of a square.
async function drop(page, name, place, from) {
  const wood = from || slot(page, name).locator("svg"), top = await page.locator("#board .squares").boundingBox(), size = top.width / ROW;
  await wood.scrollIntoViewIfNeeded();
  const start = await middle(wood), box = await wood.boundingBox(), shown = await page.locator("#board .squares").boundingBox();
  const wide = Math.round(box.width / (from ? size : box.width / (await wood.evaluate((s) => s.viewBox.baseVal.width / 100)))), tall = await wood.evaluate((s) => s.viewBox.baseVal.height / 100);
  const lifted = !from && page.context().browser().browserType().name() === "chromium" ? size * .9 : 0;
  await slide(page, start, { x: shown.x + (place % ROW + wide / 2) * size + 5, y: shown.y + (Math.floor(place / ROW) + tall / 2) * size + lifted - 5 });
  await settled(page);
}

Then("only April and 9 are in gold, and all nine blocks are waiting", async ({ page }) => {
  await settled(page);
  await expect(page.locator("#board .goal")).toHaveText(["Apr", "9"]);
  await expect(page.locator("#how")).toContainText("everything except April 9.");
  await expect(page.locator("#blocks svg")).toHaveCount(9);
  await expect(page.locator("#board button")).toHaveCount(43);
});

Then("a tap turns a block", async ({ page }) => {
  const before = await slot(page, "stick").getAttribute("aria-label");
  await slot(page, "stick").click();
  await expect(slot(page, "stick")).not.toHaveAttribute("aria-label", before);
  await expect(slot(page, "stick")).toHaveAttribute("aria-pressed", "true");
  await turnTo(page, "stick", 0);
  await expect(slot(page, "stick")).toHaveAccessibleName(/4 across and 1 down/);
});

Then("a block slides onto the board and sits where it was dropped", async ({ page }) => {
  await drop(page, "stick", 14); // on 1, 2, 3 and 4
  for (const n of ["1", "2", "3", "4"]) await expect(square(page, n)).toHaveAccessibleName(`${n}, under the stick`);
  await expect(page.locator("#board .covered")).toHaveCount(4);
  await expect(page.locator("#say")).toHaveText("8 blocks to go.");
});

Then("a block can be tapped, and then its square", async ({ page }) => {
  await slot(page, "square").click();
  await square(page, "Jan").click();
  await expect(square(page, "Jan")).toHaveAccessibleName("Jan, under the square");
  await expect(page.locator("#board .covered")).toHaveCount(8);
  await settled(page);
});

Then("today's date can't be covered", async ({ page }) => {
  await turnTo(page, "brick", 0);
  await drop(page, "brick", 2); // over March and April
  await expect(slot(page, "brick").locator("svg")).toHaveCount(1);
  await expect(page.locator("#say")).toHaveText("It doesn’t fit there. Leave April 9 showing.");
  await slot(page, "brick").click();
  await square(page, "Apr").click();
  await expect(page.locator("#say")).toHaveText("Leave April 9 showing.");
  await expect(onBoard(page)).toHaveCount(2);
});

Then("two blocks can't lie on the same square", async ({ page }) => {
  await turnTo(page, "small corner", 0);
  await drop(page, "small corner", 14);
  await expect(onBoard(page)).toHaveCount(2);
  await expect(square(page, "1")).toHaveAccessibleName("1, under the stick");
});

Then("the blocks are where they left them after coming back", async ({ page }) => {
  const before = await showing(page);
  expect(before).toHaveLength(43 - 8);
  await page.reload();
  await settled(page);
  await expect(onBoard(page)).toHaveCount(2);
  expect(await showing(page)).toEqual(before);
});

Then("a block on the board slides to another place", async ({ page }) => {
  await drop(page, "stick", 28, page.locator('#board svg[data-down="6"]')); // to 15, 16, 17 and 18
  for (const n of ["15", "16", "17", "18"]) await expect(square(page, n)).toHaveAccessibleName(`${n}, under the stick`);
  await expect(square(page, "1")).toHaveAccessibleName("1");
});

Then("a block slides off the board, back to the others", async ({ page }) => {
  const from = await middle(page.locator('#board svg[data-down="6"]')), tray = await page.locator("#blocks").boundingBox();
  await slide(page, from, { x: tray.x + tray.width / 2, y: tray.y + tray.height / 2 });
  await expect(slot(page, "stick").locator("svg")).toHaveCount(1);
  await expect(onBoard(page)).toHaveCount(1);
  await settled(page);
});

Then("a tap on the board takes a block back", async ({ page }) => {
  await square(page, "Jan").click();
  await expect(onBoard(page)).toHaveCount(0);
  await expect(slot(page, "square")).toBeEnabled();
  await settled(page);
});

When("they fit the last block themselves", async ({ page }) => {
  for (let n = 0; n < 8; n++) await button(page, "Hint").click();
  await settled(page);
  await expect(page.locator("#say")).toHaveText("The square can go there.");
  // The gap left is the small corner's. They turn it until it goes.
  const gap = (await showing(page)).filter((n) => n !== "Apr" && n !== "9");
  expect(gap).toHaveLength(3);
  for (let n = 0; n < 4 && !await page.locator(".note-done").isVisible(); n++) {
    await slot(page, "small corner").click();
    await square(page, gap[0]).click();
  }
});

Then("only April 9 still shows, and the note says so", async ({ page }) => {
  await expect(page.locator(".note-done strong")).toHaveText("That’s April 9! Well done, Amy.");
  await settled(page);
  expect(await showing(page)).toEqual(["Apr", "9"]);
  await expect(page.locator("#blocks")).toBeHidden();
  await expect(button(page, "Hint")).toBeHidden();
  await button(page, "Share how it went").click();
  expect((await page.evaluate(() => window.shared)).text).toMatch(/^Calendar Blocks, Apr 9\n🪵 Every block fitted, in \d+ moves, 8 hints\n\n(?:[🟫🟦🟧🟨🟩🟪⬜⬛🟥⭐]{3,7}\n){7}\nhttps?:.+calendar\.html\?day=2027-04-09&with=8$/u);
});

Then("the finished calendar is still there after coming back", async ({ page }) => {
  await page.reload();
  await settled(page);
  await expect(page.locator(".note-done")).toBeVisible();
  expect(await showing(page)).toEqual(["Apr", "9"]);
});

Then("a new date is a different one, with every block waiting", async ({ page }) => {
  await button(page, "New date").click();
  await expect(page.locator("#how")).not.toContainText("April 9.");
  await expect(page.locator("#blocks svg")).toHaveCount(9);
  await expect(onBoard(page)).toHaveCount(0);
});

Then("there's a way for all 366 days, with every block used once", async ({ page }) => {
  expect(await page.evaluate(() => {
    const it = window.calendarBlocks, wrong = [], sizes = [5, 5, 5, 5, 6, 4, 4, 4, 3];
    for (let day = 0; day < 366; day++) {
      const when = new Date(Date.UTC(2028, 0, 1 + day)), month = when.getUTCMonth(), date = when.getUTCDate(), name = `${month + 1}/${date}`;
      const answer = it.solve(Array(9).fill(-1), Array(9).fill(0), it.goal(month, date));
      if (!answer) { wrong.push(name + " has no way"); continue; }
      // Laid out again here, apart from the game's own sums: rows of six months, then the days in sevens.
      const board = new Set();
      answer.forEach(([turn, place], b) => {
        const wood = it.blocks[b].turns[turn];
        if (wood.length !== sizes[b]) wrong.push(name + " has a block of the wrong size");
        wood.forEach(([r, c]) => {
          const row = Math.floor(place / 7) + r, col = place % 7 + c;
          const label = row < 2 && col < 6 ? "m" + (row * 6 + col + 1) : row > 1 && col < 7 && (row - 2) * 7 + col + 1 < 32 ? "d" + ((row - 2) * 7 + col + 1) : "off the board";
          if (label === "off the board" || board.has(label)) wrong.push(name + ": " + label);
          board.add(label);
        });
      });
      if (board.size !== 41 || board.has("m" + (month + 1)) || board.has("d" + date)) wrong.push(name + " doesn't show the date");
    }
    return wrong;
  })).toEqual([]);
});

Then("hints alone leave {string} and {string} showing", async ({ page }, month, day) => {
  for (let n = 0; n < 12 && await button(page, "Hint").isVisible(); n++) await button(page, "Hint").click();
  await expect(page.locator(".note-done strong")).toContainText(`That’s ${month} ${day}!`);
  await settled(page);
  expect(await showing(page)).toEqual([month.slice(0, 3), day]);
});

When("they put a block where the rest can't fit", async ({ page }) => {
  await settled(page);
  await turnTo(page, "small corner", 1);
  await drop(page, "small corner", 35); // on 22, 23 and 30, which leaves 29 all alone
  await expect(square(page, "30")).toHaveAccessibleName("30, under the small corner");
});

Then("that block is back with the others, and it says why", async ({ page }) => {
  await expect(page.locator("#say")).toHaveText("The rest can’t fit with the small corner there, so it’s back with the others.");
  await expect(onBoard(page)).toHaveCount(0);
  await settled(page);
});

Then("all nine blocks are waiting", async ({ page }) => {
  await expect(page.locator("#blocks svg")).toHaveCount(9);
  await expect(onBoard(page)).toHaveCount(0);
  await expect(page.locator("#say")).toHaveText("Nine blocks to fit.");
});

Then("a block can be turned, fitted and taken back from the keyboard, and each is told in words", async ({ page }) => {
  await settled(page);
  await slot(page, "square").focus();
  await page.keyboard.press("Enter");
  await expect(slot(page, "square")).toBeFocused();
  await square(page, "11").focus();
  await page.keyboard.press("Enter");
  await expect(square(page, "11")).toHaveAccessibleName("11, under the square");
  await expect(slot(page, "square")).toHaveAccessibleName("The square, on the board");
  await page.keyboard.press("Enter");
  await expect(square(page, "11")).toHaveAccessibleName("11");
  await expect(page.locator("#say")).toHaveText("The square is back with the others.");
});

Then("thirty extra dates are all different, and none is today's", async ({ page }) => {
  await button(page, "Hint").click();
  const seen = new Set([await page.locator("#how b").textContent()]);
  await page.evaluate(() => { const now = new Date(); localStorage.setItem("finished", JSON.stringify({ day: Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()) / 86400000, urls: ["calendar.html"] })); });
  for (let n = 0; n < 30; n++) {
    await button(page, "New date").click();
    seen.add(await page.locator("#how b").textContent());
  }
  expect(seen.size).toBe(31);
});

// Each day's thinker, from the home page itself, with or without this game in the list.
const thinkers = async (page, from, days, without) => {
  const all = [];
  await page.unroute("**/puzzles.js");
  if (without) await page.route("**/puzzles.js", async (route) => {
    const answer = await route.fetch();
    await route.fulfill({ response: answer, body: await answer.text() + 'window.APP.puzzles = window.APP.puzzles.filter(function (p) { return p.name !== "Calendar Blocks"; });' });
  });
  for (let n = 0; n < days; n++) {
    await at(page, new Date(Date.parse(from) + n * 86400000).toISOString());
    await page.goto("./");
    all.push((await names(page))[1]);
  }
  return all;
};
Then("today's three are the same as without Calendar Blocks, until December 30", async ({ page }) => {
  expect(await thinkers(page, "2026-12-25T10:00:00-05:00", 5)).toEqual(await thinkers(page, "2026-12-25T10:00:00-05:00", 5, true));
});
Then("Calendar Blocks takes its turn after that", async ({ page }) => {
  expect(await thinkers(page, "2026-12-30T10:00:00-05:00", 14)).toContain("Calendar Blocks");
});

// ---- Sharing the finished calendar ----
const toggle = (page) => page.locator(".note-done").getByRole("switch", { name: "Show my blocks" });
const shared = (page) => page.evaluate(() => ({ text: window.shared.text, files: (window.shared.files || []).map((f) => [f.name, f.type]) }));
async function shareIt(page) {
  await page.evaluate(() => { window.shared = null; });
  await button(page, "Share how it went").click();
  await page.waitForFunction(() => window.shared);
}
async function allHints(page) {
  for (let n = 0; n < 12 && await button(page, "Hint").isVisible(); n++) await button(page, "Hint").click();
  await expect(page.locator(".note-done")).toBeVisible();
  await settled(page);
}
// What's on each square of the board, and the color that's mostly there in the picture. Squares left open are gold in both.
async function matches(page) {
  const wrong = await page.evaluate(async () => {
    const image = await createImageBitmap(window.shared.files[0]), canvas = document.createElement("canvas"), pen = canvas.getContext("2d");
    canvas.width = image.width;
    canvas.height = image.height;
    pen.drawImage(image, 0, 0);
    const far = (a, b) => Math.hypot(...a.map((n, i) => n - b[i])), rgb = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
    const colors = [...window.calendarBlocks.blocks.map((b) => [b.name, rgb(b.color)]), ["open", rgb("#FFD978")]], bad = [];
    const buttons = [...document.querySelectorAll("#board button")], size = 960 / 760 * 100;
    if (image.width !== 1080 || image.height !== 1330 || buttons.length !== 43) bad.push("sizes");
    for (const b of buttons) {
      const at = Number(b.dataset.at), [label, under] = b.getAttribute("aria-label").split(", under the "), votes = {};
      const x = 60 + 30 * 960 / 760 + at % 7 * size, y = 250 + 30 * 960 / 760 + Math.floor(at / 7) * size;
      const dots = pen.getImageData(Math.round(x + size * .25), Math.round(y + size * .2), Math.round(size * .5), Math.round(size * .6)).data;
      for (let i = 0; i < dots.length; i += 4) {
        const near = colors.map(([name, c]) => [far(c, dots.slice(i, i + 3)), name]).sort((p, q) => p[0] - q[0])[0][1];
        votes[near] = (votes[near] || 0) + 1;
      }
      const seen = Object.entries(votes).sort((p, q) => q[1] - p[1])[0][0];
      if (seen !== (under || "open")) bad.push(`${label}: ${seen}, not ${under || "open"}`);
    }
    return bad;
  });
  expect(wrong).toEqual([]);
}

When("they share the finished calendar", ({ page }) => shareIt(page));
Given("the other two of today's three are finished", async ({ page }) => {
  await page.goto("./");
  await page.evaluate(() => {
    const three = JSON.parse(localStorage.getItem("three")), rest = three.first.filter((u) => u !== "calendar.html").slice(0, 2);
    localStorage.setItem("three", JSON.stringify({ ...three, first: [rest[0], "calendar.html", rest[1]] }));
    localStorage.setItem("finished", JSON.stringify({ day: three.day, urls: rest }));
  });
});

Then("the note has a switch, \"Show my blocks\", and it's on", async ({ page }) => {
  await expect(toggle(page)).toHaveAttribute("aria-checked", "true");
  for (const it of [toggle(page), button(page, "Share how it went"), page.locator(".note-done .onward")]) await expect(it).toBeInViewport({ ratio: 1 }); // nothing pushed off the screen
});
Then("a picture of their calendar goes along, with every block where it is on the board", async ({ page }) => {
  expect((await shared(page)).files).toEqual([["puzzle-nook.png", "image/png"]]);
  await matches(page);
});
Then("the words and the link go along too", async ({ page }) => {
  expect((await shared(page)).text).toMatch(/^Calendar Blocks, Apr 9\n🪵 Every block fitted, in \d+ moves, \d+ hints\nhttps?:.+calendar\.html\?day=2027-04-09&with=\d+$/u);
});
Then("only the words and the link go", async ({ page }) => {
  const it = await shared(page);
  expect(it.files).toEqual([]);
  expect(it.text).toMatch(/hints\nhttps?:\S+$/);
});
Then("the switch is still off", async ({ page }) => {
  await settled(page);
  await expect(toggle(page)).toHaveAttribute("aria-checked", "false");
});
Then("on January 1, June 30, August 15 and December 31, the picture matches the board", async ({ page }) => {
  for (const day of ["2027-01-01", "2027-06-30", "2027-08-15", "2027-12-31"]) {
    await at(page, day + "T10:00:00-05:00");
    await page.goto("calendar.html");
    await allHints(page);
    await shareIt(page);
    await matches(page);
  }
});
Then("so does the one for an extra date", async ({ page }) => {
  await button(page, "New date").click();
  await allHints(page);
  await shareIt(page);
  await matches(page);
});
When("they copy how it went", async ({ page }) => {
  await page.locator(".note-done").getByRole("button", { name: /^(Share how it went|Copied)$/ }).click();
  await expect(button(page, "Copied")).toBeVisible();
});
Then("the calendar is there in colored squares, with a star for April and one for 9", async ({ page }) => {
  const rows = (await page.evaluate(() => window.copied)).split("\n").slice(3, 10).map((row) => [...row]);
  expect(rows.map((r) => r.length)).toEqual([6, 6, 7, 7, 7, 7, 3]);
  // Each color is one block: the squares that share one on the board share one here, and no others.
  const board = await page.evaluate(() => [...document.querySelectorAll("#board button")].map((b) => [Number(b.dataset.at), b.getAttribute("aria-label").split(", under the ")[1] || "open"]));
  const pairs = new Set(board.map(([place, name]) => name + rows[Math.floor(place / 7)][place % 7]));
  expect(pairs.size).toBe(10);
  expect(rows[0][3] + rows[3][1]).toBe("⭐⭐");
  expect(rows.flat().filter((s) => s === "⭐")).toHaveLength(2);
});
Then("there are only words and a link", async ({ page }) => expect((await page.evaluate(() => window.copied)).split("\n")).toHaveLength(3));
Then("all three are in the words, and the picture goes along", async ({ page }) => {
  await page.waitForFunction(() => window.shared);
  const it = await shared(page);
  expect(it.text).toContain("Calendar Blocks");
  expect(it.text).toMatch(/#three$/);
  expect(it.files).toHaveLength(1);
  await matches(page);
});
Then("the note has no switch", async ({ page }) => {
  await expect(page.locator(".note-done")).toBeVisible();
  await expect(page.locator(".note-done").getByRole("switch")).toHaveCount(0);
});
When("they flip the {string} switch", ({ page }, name) => page.getByRole("switch", { name }).click());
Given("the phone has no room for a picture", ({ page }) => page.evaluate(() => { HTMLCanvasElement.prototype.toBlob = (then) => then(null); }));
Then("the colored squares go instead", async ({ page }) => {
  const it = await shared(page);
  expect(it.files).toEqual([]);
  expect(it.text.match(/⭐/g)).toHaveLength(2);
});
