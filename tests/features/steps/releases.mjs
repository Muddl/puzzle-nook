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
  rmSync(join(kept.live, "app.js"), { force: true });
}
const saysHome = (page) => page.evaluate(() => document.documentElement.dataset.release);
const saysQuilt = (page) => page.evaluate(() => [document.documentElement.dataset.release, window.fromRelease]);
async function look(page, address) {
  await page.goto(address + "quilt.html");
  await expect(page.locator("#board button").first()).toBeVisible();
  const quilt = await saysQuilt(page);
  await page.goto(address);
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
  writeFileSync(join(kept.live, "app.js"), ""); // the home page's script then, which its list asks for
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
When("a new release is published, and the phone loses one of its files while saving it", async ({ kept }) => {
  publish(kept, "new");
  // WebKit does this now and then: it says a file is saved, it isn't, and only a new copy can hold it.
  const worker = join(kept.live, "sw.js");
  writeFileSync(worker, readFileSync(worker, "utf8") + `
var put = Cache.prototype.put, remove = CacheStorage.prototype.delete, losing = true;
Cache.prototype.put = function (file, response) { return losing && file === "quilt.js" ? Promise.resolve() : put.call(this, file, response); };
CacheStorage.prototype.delete = function (name) { losing = false; return remove.call(this, name); };
`);
});
When("the release before is published again", async ({ kept }) => cpSync(join(kept.folder, "old"), kept.live, { recursive: true }));

When("they go to Word Quilt and back a few times", async ({ page, kept }) => {
  kept.looks = [];
  for (let n = 0; n < 3; n++) { kept.looks.push(await look(page, kept.own.address)); await page.waitForTimeout(500); }
});
Then(/^every page is (?:still )?the (old|new) one$/, async ({ kept }, name) => expect(kept.looks.flat()).toEqual(Array(9).fill(name)));

// They open a page, and while it's on the screen the phone changes over. The next page is the first from the other release.
// No page may load during the change: with Playwright attached, Chromium then sometimes never finishes it, whatever the worker does.
// That was 25 of 150 changes, and none of 223 in the same browser without Playwright.
// Now and then the old worker doesn't step aside until it has had nothing to do for 30 seconds, when Chromium stops it (8 of 549 changes).
// With Playwright attached it's never stopped, so the new one would wait for good. rest() stops it, as a phone would.
async function rest(page) {
  if (page.context().browser().browserType().name() !== "chromium") return;
  const tools = await page.context().newCDPSession(page);
  await tools.send("ServiceWorker.enable");
  await tools.send("ServiceWorker.stopAllWorkers");
  await tools.detach();
}
async function becomes(page, kept, name) {
  const [, wanted] = /^var RELEASE = "(\w+)"/m.exec(readFileSync(join(kept.folder, name, "sw.js"), "utf8"));
  await expect(async () => {
    await page.goto(kept.own.address);
    await expect.poll(() => page.evaluate(async () => {
      const worker = (await navigator.serviceWorker.getRegistration()).active;
      return worker.state === "activated" && worker === navigator.serviceWorker.controller && (await caches.keys()).join();
    }), { timeout: 15_000 }).toBe(wanted).catch(async (error) => { await rest(page); throw error; });
  }).toPass();
  expect(await look(page, kept.own.address)).toEqual([name, name, name]);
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

// ---- The note on the home page ----
const fresh = (page) => page.getByRole("status").filter({ hasText: "A new version is ready" });
// An app on the Home Screen isn't opened again when someone comes back to it. The page is the one they left, and is only told that it's in sight.
When("they put the app away and come back to it", ({ page }) => page.evaluate(() => {
  for (const hidden of [true, false]) {
    Object.defineProperty(document, "hidden", { value: hidden, configurable: true });
    Object.defineProperty(document, "visibilityState", { value: hidden ? "hidden" : "visible", configurable: true });
    document.dispatchEvent(new Event("visibilitychange"));
  }
}));
Then("it says a new version is ready, over the old home page", async ({ page }) => {
  await expect(async () => {
    await expect(fresh(page)).toBeVisible({ timeout: 15_000 }).catch(async (error) => { await rest(page); throw error; });
  }).toPass();
  expect(await saysHome(page)).toBe("old"); // it's never swapped under their hands
});
Then("nothing is said about a new version", async ({ page }) => {
  await page.waitForTimeout(3000); // long enough for one to have been noticed
  await expect(page.locator("#today a").first()).toBeVisible();
  await expect(fresh(page)).toHaveCount(0);
});
Then("the last line of the page can still be reached", async ({ page }) => {
  await page.evaluate(() => { document.documentElement.style.scrollBehavior = "auto"; scrollTo(0, document.documentElement.scrollHeight); });
  await expect.poll(() => page.evaluate(() => {
    const seen = [...document.querySelectorAll("main, #ground")].filter((part) => part.offsetParent).map((part) => part.getBoundingClientRect().bottom);
    return Math.max(...seen) - document.getElementById("newer-note").getBoundingClientRect().top;
  })).toBeLessThanOrEqual(1);
});
When("they tap Update", ({ page }) => page.getByRole("button", { name: "Update" }).click());
Then("the home page is the new one, and nothing more is said", async ({ page }) => {
  await expect.poll(() => saysHome(page).catch(() => "")).toBe("new"); // it may be between the two pages
  await expect(page.locator("#today a").first()).toBeVisible();
  await page.waitForTimeout(3000);
  await expect(fresh(page)).toHaveCount(0);
});
When("the site can't be reached", ({ kept }) => kept.own.stop());
