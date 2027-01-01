import { When, Then, expect } from "./setup.mjs";
import { step, follow } from "../../helpers.mjs";
import { done, button, at, openKind, listed } from "./tools.mjs";

const SUDOKU_GROUPS = [...Array(9).keys()].flatMap((g) => [[...Array(9).keys()].map((n) => g * 9 + n), [...Array(9).keys()].map((n) => n * 9 + g),
[...Array(9).keys()].map((n) => Math.floor(g / 3) * 27 + g % 3 * 3 + Math.floor(n / 3) * 9 + n % 3)]);
// Every answer to a sudoku, up to two, worked out apart from the app.
const sudokuAnswers = (cells) => {
  const found = [], grid = [...cells], near = grid.map((_, i) => [...new Set(SUDOKU_GROUPS.filter((g) => g.includes(i)).flat())].filter((j) => j !== i));
  const go = () => {
    let best = -1, options = null;
    for (let i = 0; i < 81; i++) if (!grid[i]) {
      const can = [1, 2, 3, 4, 5, 6, 7, 8, 9].filter((v) => !near[i].some((j) => grid[j] === v));
      if (!options || can.length < options.length) { best = i; options = can; }
      if (!can.length) return;
    }
    if (best < 0) return found.push([...grid]);
    for (const v of options) { grid[best] = v; go(); if (found.length > 1) return; }
    grid[best] = 0;
  };
  go();
  return found;
};
const numbersIn = (page) => page.locator("#board button").evaluateAll((all) => all.map((b) => Number(b.querySelector("b")?.textContent || 0)));

Then("in every level, each has one answer and can be worked out", async ({ page }) => {
  for (const [level, address, fewest, most] of [["Gentle", "sudoku.html", 36, 40], ["Medium", "sudoku.html?level=medium", 28, 34], ["Harder", "sudoku.html?level=hard", 24, 32]]) {
    await step(page, `${level}: thirty days of them`, async () => {
      const seen = new Set();
      for (let n = 0; n < 30; n++) {
        await at(page, new Date(Date.UTC(2026, 11, 24 + n * 37, 15)).toISOString());
        await page.goto(address);
        const cells = await numbersIn(page), given = cells.filter(Boolean).length;
        expect(cells).toHaveLength(81);
        expect(given).toBeGreaterThanOrEqual(fewest);
        expect(given).toBeLessThanOrEqual(most);
        expect(sudokuAnswers(cells)).toHaveLength(1);
        seen.add(cells.join(""));
      }
      expect(seen.size).toBe(30);
    });
  }
});

Then("tapping a square and then a number fills it in", async ({ page, kept }) => {
  kept.square = (i) => page.locator("#board button").nth(i);
  kept.key = (n) => page.locator("#keys button").nth(n - 1);
  kept.start = await numbersIn(page);
  [kept.answer] = sudokuAnswers(kept.start);
  kept.empty = kept.start.flatMap((v, i) => v ? [] : [i]);
  await kept.key(5).click();
  await expect(page.locator("#say")).toHaveText("Tap a square first, then a number.");
  await kept.square(kept.empty[0]).click();
  await kept.key(kept.answer[kept.empty[0]]).click();
  expect((await numbersIn(page))[kept.empty[0]]).toBe(kept.answer[kept.empty[0]]);
});

Then("the numbers it came with stay put", async ({ page, kept }) => {
  await kept.square(kept.start.findIndex(Boolean)).click();
  await kept.key(1).click();
  await expect(page.locator("#say")).toHaveText("That one came with the puzzle, so it stays.");
});

Then("two of the same in a line show at once, and one can be erased", async ({ page, kept }) => {
  const i = kept.empty[1], twin = kept.start.find((v, j) => v && j !== i && Math.floor(j / 9) === Math.floor(i / 9));
  await kept.square(i).click();
  await kept.key(twin).click();
  await expect(kept.square(i)).toHaveClass(/clash/);
  await button(page, "Erase").click();
  expect((await numbersIn(page))[i]).toBe(0);
});

Then("notes keep small numbers in a square, and tidy themselves", async ({ page, kept }) => {
  const i = kept.empty[1], [a, b] = [kept.answer[i], kept.answer[i] % 9 + 1];
  await button(page, "Notes").click();
  await kept.key(a).click();
  await kept.key(b).click();
  await expect(kept.square(i).locator("small").filter({ hasText: /\d/ })).toHaveText([a, b].sort().map(String));
  await button(page, "Notes").click();
  const other = kept.empty.find((j) => j !== i && j !== kept.empty[0] && kept.answer[j] === a);
  await kept.square(other).click();
  await kept.key(a).click(); // somewhere else, so the note may stay
  await kept.square(i).click();
  await kept.key(a).click();
  expect((await numbersIn(page))[i]).toBe(a);
});

Then("a hint points to a certain square and says why", async ({ page }) => {
  await button(page, "Hint").click();
  await expect(page.locator("#say")).toHaveText(/^In this (box|row|column), an? \d can only go here\.$|^Only an? \d fits here/);
  await expect(page.locator("#board .here")).toHaveCount(1);
});

Then("the sudoku is as they left it after coming back", async ({ page }) => {
  const before = await numbersIn(page);
  await page.reload();
  expect(await numbersIn(page)).toEqual(before);
});

Then("the last number finishes it", async ({ page, kept }) => {
  const now = await numbersIn(page);
  for (const i of kept.empty.filter((j) => !now[j])) { await kept.square(i).click(); await kept.key(kept.answer[i]).click(); }
  await expect(page.locator(".note-done strong")).toHaveText("Every number’s in place! Merry Christmas, Amy.");
  await button(page, "Share how it went").click();
  expect((await page.evaluate(() => window.shared)).text).toMatch(/^Sudoku, Dec 26\n🔢 Solved with 1 hint\nhttps?:.+sudoku\.html\?day=2026-12-26&with=1$/u);
});

Then("the other levels have puzzles of their own, still to do", async ({ page, kept }) => {
  await follow(page, page.getByRole("link", { name: "Harder" }));
  await expect(page.locator("#day")).toHaveText("Today’s sudoku");
  await expect(page.getByRole("link", { name: "Harder" })).toHaveAttribute("aria-current", "page");
  expect(await numbersIn(page)).not.toEqual(kept.start);
});

Then("following the hints one at a time fills it in", async ({ page }) => {
  while (await button(page, "Hint").isVisible()) {
    await button(page, "Hint").click();
    const n = Number(/\b(\d) (can|fits)/.exec(await page.locator("#say").textContent())[1]);
    await page.locator("#keys button").nth(n - 1).click();
  }
  await expect(page.locator(".note-done strong")).toContainText("Every number’s in place!");
});

Then("a square tapped twice still takes a number", async ({ page, kept }) => {
  kept.square = page.locator("#board button:not(.given)").first();
  await kept.square.click();
  await kept.square.click();
  await page.locator("#keys button").first().click();
  await expect(kept.square).not.toHaveText("");
});

Then("Sudoku opens on the level played last", async ({ page }) => {
  await expect(page.getByRole("link", { name: "Gentle" })).toHaveAttribute("aria-current", "page");
  await page.getByRole("link", { name: "Medium" }).click();
  await expect(page.getByRole("link", { name: "Medium" })).toHaveAttribute("aria-current", "page");
  await page.goto("sudoku.html");
  await expect(page.getByRole("link", { name: "Medium" })).toHaveAttribute("aria-current", "page");
});

Then("finishing Medium marks Sudoku finished on the home page", async ({ page }) => {
  await page.evaluate(() => window.daily.finish("sudoku.html?level=medium"));
  await page.goto("./");
  await openKind(page, "Trivia and logic");
  await expect(listed(page).locator("li", { hasText: "Sudoku" }).first()).toContainText("Finished today");
});

Then("Gentle can be picked again", async ({ page }) => {
  await page.goto("sudoku.html");
  await page.getByRole("link", { name: "Gentle" }).click();
  await expect(page.getByRole("link", { name: "Gentle" })).toHaveAttribute("aria-current", "page");
  await page.goto("sudoku.html");
  await expect(page.getByRole("link", { name: "Gentle" })).toHaveAttribute("aria-current", "page");
});

Then("the hint turns notes off, and the number it names fills the square", async ({ page, kept }) => {
  await expect(button(page, "Notes")).toHaveAttribute("aria-pressed", "false");
  kept.right = (await page.locator("#say").textContent()).match(/\d/)[0];
  await page.locator("#keys").getByRole("button", { name: kept.right, exact: true }).click();
  await expect(page.locator("#board .here")).toHaveText(kept.right);
});

// Everything in the squares, the small notes too
const inSquares = (page) => page.locator("#board button").evaluateAll((all) => all.map((b) => b.querySelector("b") ? b.textContent : b.textContent && "notes " + b.textContent));
const undoButton = (page) => button(page, "Undo");
// The first empty square, another in its row, and a number that could go in either
const pair = async (page) => {
  const cells = await numbersIn(page), [answer] = sudokuAnswers(cells), one = cells.findIndex((v, i) => !v && cells.some((w, j) => !w && j > i && Math.floor(j / 9) === Math.floor(i / 9)));
  return { one, two: cells.findIndex((v, j) => !v && j > one), number: answer[one], answer, cells };
};

Then("there's no Undo until there's something to take back", async ({ page, kept }) => {
  kept.square = (i) => page.locator("#board button").nth(i);
  kept.key = (n) => page.locator("#keys button").nth(n - 1);
  kept.fresh = await inSquares(page);
  Object.assign(kept, await pair(page));
  await expect(undoButton(page)).toBeHidden();
  await kept.square(kept.one).click();
  await expect(undoButton(page)).toBeHidden(); // picking a square isn't a move
});

Then("Undo takes back a number, and brings back the small notes it cleared", async ({ page, kept }) => {
  await kept.square(kept.two).click();
  await button(page, "Notes").click();
  await kept.key(kept.number).click();
  await button(page, "Notes").click();
  const noted = await inSquares(page);
  expect(noted[kept.two]).toBe(`notes ${kept.number}`);
  await kept.square(kept.one).click();
  await kept.key(kept.number).click();
  expect((await inSquares(page))[kept.two]).toBe("");
  await kept.square(kept.two).click(); // Undo goes back to where the move was
  await undoButton(page).click();
  expect(await inSquares(page)).toEqual(noted);
  await expect(page.locator("#say")).toHaveText(`Took back the ${kept.number}.`);
  await expect(kept.square(kept.one)).toHaveAttribute("aria-pressed", "true");
  await undoButton(page).click();
  expect(await inSquares(page)).toEqual(kept.fresh);
  await expect(undoButton(page)).toBeHidden();
  await expect(kept.square(kept.two)).toBeFocused(); // and not nowhere
});

Then("Undo brings back a number that was erased or changed", async ({ page, kept }) => {
  const other = kept.number % 9 + 1;
  await kept.square(kept.one).click();
  await kept.key(kept.number).click();
  await button(page, "Erase").click();
  await undoButton(page).click();
  await expect(page.locator("#say")).toHaveText(`The ${kept.number} is back.`);
  await kept.key(other).click();
  await undoButton(page).click();
  await expect(kept.square(kept.one)).toHaveText(String(kept.number));
  await undoButton(page).click();
  expect(await inSquares(page)).toEqual(kept.fresh);
});

Then("fifty moves can all be taken back, even after closing the app", async ({ page, kept }) => {
  const empty = kept.cells.flatMap((v, i) => v ? [] : [i]), before = [];
  let n = 7;
  const any = (most) => (n = (n * 1103515245 + 12345) % 2147483648) % 9973 % most;
  // Taps straight on the page, since fifty careful ones would take long
  const tap = (at, i) => page.locator(at).nth(i).evaluate((b) => b.click());
  while (before.length < 50) {
    const was = await inSquares(page), moves = () => page.evaluate(() => (JSON.parse(localStorage.getItem("sudoku-gentle")).back || []).length);
    await tap("#board button", empty[any(empty.length)]);
    if (!any(3)) await tap("#notes", 0);
    if (any(5)) await tap("#keys button", any(9)); else await tap("#erase", 0);
    if (await moves() > before.length) before.push(was);
  }
  for (let i = 49; i >= 0; i--) {
    if (i === 25) await page.reload();
    await tap("#undo", 0);
    expect(await inSquares(page)).toEqual(before[i]);
  }
  expect(before[0]).toEqual(kept.fresh);
  await expect(undoButton(page)).toBeHidden();
});

Then("Undo moves nothing else on the page", async ({ page, kept }) => {
  const places = () => page.locator("#board, #keys, #tools").evaluateAll((all) => all.map((n) => { const box = n.getBoundingClientRect(); return [box.top + scrollY, box.width, box.height].map(Math.round); }));
  await page.reload();
  const was = await places();
  await kept.square(kept.one).click();
  await kept.key(kept.number % 9 + 1).click();
  await expect(undoButton(page)).toBeVisible();
  expect(await places()).toEqual(was);
  await button(page, "Hint").click(); // two lines of words beside it
  await expect(page.locator("#say")).toContainText("belongs somewhere else");
  expect(await places()).toEqual(was);
  await undoButton(page).click();
});

Then("it's gone once the sudoku is finished", async ({ page, kept }) => {
  for (const [i, v] of kept.cells.entries()) if (!v) {
    await kept.square(i).evaluate((b) => b.click());
    await kept.key(kept.answer[i]).evaluate((b) => b.click());
  }
  await expect(page.locator(".note-done")).toBeVisible();
  await expect(undoButton(page)).toBeHidden();
  expect(await page.evaluate(() => "back" in JSON.parse(localStorage.getItem("sudoku-gentle")))).toBe(false);
});

Then("the small notes are easy to read, and bigger when the phone's text is", async ({ page, kept }) => {
  kept.size = async () => {
    await page.goto("sudoku.html");
    await page.locator("#board button:not(.given)").first().click();
    if (await page.locator("#board small").count() === 0) { await button(page, "Notes").click(); await page.locator("#keys button").first().click(); }
    return page.locator("#board small").first().evaluate((n) => parseFloat(getComputedStyle(n).fontSize));
  };
  kept.usual = await kept.size();
  expect(kept.usual).toBeGreaterThanOrEqual(10);
  await page.route("**/styles.css", async (route) => { const answer = await route.fetch(); await route.fulfill({ response: answer, body: await answer.text() + "html{font-size:23px}" }); });
  expect(await kept.size()).toBeGreaterThan(kept.usual);
});

When("they write one small note in each empty square, a different one each time", async ({ page }) => {
  const cells = await numbersIn(page);
  await button(page, "Notes").click();
  for (const [i, v] of cells.entries()) if (!v) {
    await page.locator("#board button").nth(i).click();
    await page.locator("#keys button").nth(i % 9).click();
  }
});

// Safari let the notes make their squares taller, which pushed the lines out of place.
Then("every square is as tall and as wide as the rest, in straight rows and columns", async ({ page }) => {
  await expect(page.locator("#board small").filter({ hasText: /\d/ }).first()).toBeVisible();
  const uneven = await page.locator("#board").evaluate((board) => {
    const edge = parseFloat(getComputedStyle(board).borderLeftWidth), all = board.getBoundingClientRect(), side = (all.width - 2 * edge) / 9;
    return [...board.children].flatMap((square, i) => {
      const { left, top, width, height } = square.getBoundingClientRect();
      const off = [left - all.left - edge - i % 9 * side, top - all.top - edge - Math.floor(i / 9) * side, width - side, height - side];
      return off.some((o) => Math.abs(o) > 1) ? [`square ${i + 1} is off by ${off.map((o) => o.toFixed(1))}`] : [];
    });
  });
  expect(uneven).toEqual([]);
});
