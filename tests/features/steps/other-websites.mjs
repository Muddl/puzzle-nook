import { Then, expect } from "./setup.mjs";
import { done, sheet, at, tile, outsideGame } from "./tools.mjs";

Then("the page is wearing the {}", async ({ page, kept }, value) => {
  const [look, day] = [["Christmas look", "2026-12-24T10:00:00-05:00"], ["everyday look", "2027-02-02T10:00:00-05:00"]].find(([look, day]) => String(look) === value);
  Object.assign(kept, { look, day });
  await at(page, kept.day);
});

Then("every outside game names its website, and our own don't", async ({ page }) => {
  const menus = await page.locator("[data-menu]:visible").evaluateAll((t) => t.map((x) => x.dataset.menu));
  expect(menus).toContain("Other websites");
  for (const menu of menus) {
    await tile(page, menu).click();
    for (const row of await sheet(page).getByRole("listitem").all()) {
      expect(await row.locator(".site").count() > 0, "in a menu of their own").toBe(menu === "Other websites");
      const name = await row.locator(".name").textContent(), address = await row.getByRole("link").getAttribute("href");
      if (!address.startsWith("http")) await expect(row.locator(".site"), name).toHaveCount(0);
      else await expect(row.locator(".site"), name).toContainText(new URL(address).hostname.replace(/^www\./, ""));
    }
    await done(page);
    await expect(sheet(page)).toBeHidden();
  }
});

Then("every game that ends in a subscription says so in its menu, with a lock, and no other game has one", async ({ page }) => {
  const puzzles = await page.evaluate(() => window.APP.puzzles);
  for (const p of puzzles) expect(!!p.subscription, p.name).toBe(/subscription/.test(p.tip || ""));
  for (const group of new Set(puzzles.filter((p) => p.subscription).map((p) => /^http/.test(p.url) ? "Other websites" : p.group))) {
    await tile(page, group).click();
    for (const row of await sheet(page).getByRole("listitem").all()) {
      const name = await row.locator(".name").textContent(), paid = puzzles.find((p) => p.name === name)?.subscription;
      await expect(row.locator(".picture .lock"), name).toHaveCount(paid ? 1 : 0);
      if (!paid) continue;
      await expect(row.locator(".picture .lock"), name).toBeVisible();
      await expect(row.getByText(/subscription/), name).toBeVisible();
    }
    await done(page);
    await expect(sheet(page)).toBeHidden();
  }
});

Then("as a favorite it keeps its lock, clear of the globe, once it's finished too", async ({ page }) => {
  const paid = await page.evaluate(() => window.APP.puzzles.find((p) => p.subscription));
  if (!paid) return; // there may be none one day
  await page.evaluate((p) => {
    localStorage.setItem("favorites", JSON.stringify([p.name]));
    localStorage.setItem("finished", JSON.stringify({ day: Math.floor(Date.UTC(new Date().getFullYear(), new Date().getMonth(), new Date().getDate()) / 864e5), urls: [p.url] }));
  }, paid);
  await page.reload();
  const icon = page.locator(".icon", { hasText: paid.name });
  await expect(icon).toHaveClass(/got/);
  await expect(icon.getByRole("img", { name: /needs a subscription/ })).toBeVisible();
  await icon.scrollIntoViewIfNeeded();
  const [lock, globe, keyhole] = await Promise.all([".lock", ".elsewhere", ".lock svg"].map((part) => icon.locator(part).boundingBox()));
  expect(lock.x + lock.width).toBeLessThanOrEqual(globe.x);
  expect(keyhole.x).toBeGreaterThanOrEqual(lock.x);
  expect(keyhole.x + keyhole.width).toBeLessThanOrEqual(lock.x + lock.width);
});

Then("today's three are all our own", async ({ page }) => {
  for (const row of await page.locator("#today .one").all()) await expect(row).not.toHaveAttribute("href", /^http/);
});

Then("the game opens on its own page, and the menu is still there afterwards", async ({ page, context, kept }) => {
  kept.game = await outsideGame(page);
  await tile(page, "Other websites").click();
  const opening = context.waitForEvent("page");
  await sheet(page).getByRole("link", { name: "Play " + kept.game.name }).click();
  const outside = await opening;
  await outside.waitForLoadState();
  await outside.close();
  await expect(sheet(page).getByRole("heading", { name: "Other websites" })).toBeVisible();
});

Then("the app says there's no signal, and offers the games that still work", async ({ page, context, kept }) => {
  kept.game = await outsideGame(page);
  await tile(page, "Other websites").click();
  await context.setOffline(true);
  await sheet(page).getByRole("link", { name: "Play " + kept.game.name }).click();
  await expect(sheet(page).getByRole("heading", { name: "No internet right now" })).toBeVisible();
  await expect(sheet(page).getByRole("link", { name: "Play Solitaire" })).toBeVisible();
  await expect(sheet(page).locator(".site")).toHaveCount(0);
  expect(context.pages()).toHaveLength(1);
});

Then("there's nothing extra to tap until the game has been opened", async ({ page, kept }) => {
  kept.game = await outsideGame(page);
  await tile(page, "Other websites").click();
  kept.row = sheet(page).locator(".puzzle").filter({ hasText: kept.game.short || kept.game.about });
  kept.finished = kept.row.getByRole("button", { name: "I finished it" });
  await expect(kept.finished).toBeHidden();
});

Then("after that there's a button to say it's finished", async ({ context, kept }) => {
  const opening = context.waitForEvent("page");
  await kept.row.getByRole("link", { name: "Play " + kept.game.name }).click();
  await (await opening).close();
  await kept.finished.click();
  await expect(kept.row).toContainText("Finished today");
  expect(context.pages(), "the button doesn't open the website again").toHaveLength(1);
});

Then("a tap by mistake can be taken back", async ({ kept }) => {
  await kept.row.getByRole("button", { name: "Finished today" }).click();
  await expect(kept.finished).toBeVisible();
  await kept.finished.click();
});

Then("it's remembered that day, and forgotten the next", async ({ page, kept }) => {
  await page.reload();
  await tile(page, "Other websites").click();
  await expect(kept.row).toContainText("Finished today");
  await at(page, "2026-12-26T10:00:00-05:00");
  await page.reload();
  await tile(page, "Other websites").click();
  await expect(kept.row).toBeVisible();
  await expect(kept.row.locator(".finish")).toBeHidden();
});
