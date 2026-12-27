import { cpSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { Given, When, Then, test, expect } from "./setup.mjs";
import { serveFolder } from "../../helpers.mjs";
import { seal } from "../../../publish/stamp.mjs";

// The home page, a game and a script the games share, each saying which release it's from.
const MARKED = ["index.html", "quilt.html", "daily.js"];
function mark(folder, name) {
  for (const file of MARKED) {
    const words = readFileSync(join(folder, file), "utf8");
    writeFileSync(join(folder, file), file.endsWith(".js") ? words + `\nwindow.fromRelease = "${name}";\n` : words.replace("<html ", `<html data-release="${name}" `)
      .replace(/<body[^>]*>/, `$&<p>This page is from the ${name} release</p>`)); // for whoever watches the video
  }
}
function release(kept, name) {
  const folder = join(kept.folder, name);
  cpSync("site", folder, { recursive: true });
  mark(folder, name);
  seal(folder);
  return folder;
}
// What the server hands out from now on. The worker goes last, as it's what tells a phone about the rest.
function publish(kept, name, files = null) {
  const from = release(kept, name);
  if (files) for (const file of files) cpSync(join(from, file), join(kept.live, file));
  else cpSync(from, kept.live, { recursive: true });
}
const saysHome = (page) => page.evaluate(() => document.documentElement.dataset.release);
const saysQuilt = (page) => page.evaluate(() => [document.documentElement.dataset.release, window.fromRelease]);
// With Playwright attached, Chromium sometimes never finishes a page that's loading just as a new worker takes over: 25 of 150
// changes, and none of 223 in the same browser without Playwright. So a page gets ten seconds, and becomes() opens it again.
const PATIENCE = { timeout: 10_000 };
async function look(page, address) {
  await page.goto(address + "quilt.html", PATIENCE);
  await expect(page.locator("#board button").first()).toBeVisible();
  const quilt = await saysQuilt(page);
  await page.goto(address, PATIENCE);
  await expect(page.locator("#today a").first()).toBeVisible();
  return [...quilt, await saysHome(page)];
}
async function begin(kept, context, info) {
  test.skip(!!process.env.SITE, "Needs releases of its own");
  await context.unrouteAll(); // WebKit gives nothing to a service worker while a test is looking at what pages ask for
  kept.folder = info.outputPath("releases");
  rmSync(kept.folder, { recursive: true, force: true });
  kept.live = join(kept.folder, "live");
}
async function arrive(kept, page, person) {
  kept.own = person.server = await serveFolder(kept.live);
  await page.goto(kept.own.address);
  await page.evaluate(() => navigator.serviceWorker.ready);
  await expect.poll(() => page.evaluate(() => !!navigator.serviceWorker.controller)).toBe(true);
}

Given("the app is on a phone, all of it saved", async ({ context, page, person, kept }) => {
  await begin(kept, context, test.info());
  publish(kept, "old");
  await arrive(kept, page, person); // person stops the server at the end
  expect(await look(page, kept.own.address)).toEqual(["old", "old", "old"]);
});

Given("a phone has the app from before there were releases, with a half-done Sudoku", async ({ context, page, person, kept }) => {
  await begin(kept, context, test.info());
  publish(kept, "old");
  cpSync("tests/sw-before-releases.js", join(kept.live, "sw.js"));
  await arrive(kept, page, person); // person stops the server at the end
  await page.goto(kept.own.address + "sudoku.html");
  await page.locator("#board button:not([disabled])").first().waitFor();
  await page.locator("#hint").click();
  await page.locator("#hint").click();
  kept.saved = await page.evaluate(() => localStorage.getItem("sudoku-gentle"));
  expect(kept.saved).toBeTruthy();
  expect(await page.evaluate(() => caches.keys())).toEqual(["mom-puzzles"]);
});

When("a new release is published, but only half of it has arrived", async ({ kept }) => {
  publish(kept, "new", ["quilt.html", "sw.js"]); // the home page and the shared script are still the old ones
});
When("the rest of it arrives", async ({ kept }) => publish(kept, "new"));
When("a new release is published", async ({ kept, context }) => {
  publish(kept, "new");
  kept.fetched = [];
  context.on("request", (request) => { if (request.serviceWorker()) kept.fetched.push(new URL(request.url()).pathname); });
});
When("the release before is published again", async ({ kept }) => cpSync(join(kept.folder, "old"), kept.live, { recursive: true }));

When("they go to Word Quilt and back a few times", async ({ page, kept }) => {
  kept.looks = [];
  for (let n = 0; n < 3; n++) { kept.looks.push(await look(page, kept.own.address)); await page.waitForTimeout(500); }
});
Then("every page is still the old one", async ({ kept }) => expect(kept.looks.flat()).toEqual(Array(9).fill("old")));

async function becomes(page, kept, name) {
  await expect(async () => {
    const seen = await look(page, kept.own.address);
    expect(seen[0]).toBe(seen[1]); // a page and its script never come from different releases
    expect(seen).toEqual([name, name, name]);
  }).toPass();
}
Then("the next pages they open are the new ones", ({ page, kept }) => becomes(page, kept, "new"));
Then("the next pages they open are the old ones", ({ page, kept }) => becomes(page, kept, "old"));

Then("with no signal, they still are", async ({ page, kept }) => {
  await kept.own.stop();
  expect(await look(page, kept.own.address)).toEqual(["new", "new", "new"]);
});
Then("the Sudoku is as they left it", async ({ page, kept }) => {
  await page.goto(kept.own.address + "sudoku.html");
  await expect(page.locator("#board button")).toHaveCount(81);
  expect(await page.evaluate(() => localStorage.getItem("sudoku-gentle"))).toBe(kept.saved);
});
Then("nothing is left of the old copies", async ({ page }) => {
  await expect.poll(() => page.evaluate(() => caches.keys())).toEqual([expect.stringMatching(/^[0-9a-f]{12}$/)]);
});
Then("only the files that changed were fetched", async ({ browserName, kept }) => {
  test.skip(browserName === "webkit", "Playwright can't see what WebKit's service worker asks for");
  expect([...new Set(kept.fetched)].filter((path) => path !== "/sw.js").sort()).toEqual(["/", "/daily.js", "/quilt.html"]);
});
