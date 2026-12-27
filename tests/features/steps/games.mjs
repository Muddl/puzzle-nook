import { Then, expect } from "./setup.mjs";
import { LISTED } from "../../helpers.mjs";

Then("every game has a picture, a guide and a way to move to another device", async ({ page }) => {
  // Each game made with play.js tells it the name it's saved under, so listen in on that.
  await page.addInitScript(() => {
    let play;
    Object.defineProperty(window, "play", { get: () => play && ((what) => { window.savedUnder = what.key; return play(what); }), set: (made) => { play = made; } });
  });
  const missing = [], keys = {};
  for (const game of LISTED) {
    await page.goto(game.url);
    if (!(await page.getByRole("button", { name: "How to play", exact: true }).count())) missing.push(`${game.name}: a guide in guides.js`);
    keys[game.name] = await page.evaluate(() => window.savedUnder);
  }
  await page.goto("move.html");
  const moves = await page.evaluate(() => Object.keys(window.saves.GAMES));
  for (const [name, key] of Object.entries(keys)) if (key && !moves.includes(key)) missing.push(`${name}: a check for "${key}" in GAMES in saves.js`);
  await page.goto("./");
  const drawn = await page.evaluate((all) => all.filter((name) => window.drawPicture(name).querySelector("svg")), LISTED.map((game) => game.picture));
  for (const game of LISTED) if (!drawn.includes(game.picture)) missing.push(`${game.name}: a drawing called "${game.picture}" in pictures.js`);
  expect(missing).toEqual([]);
  expect(Object.values(keys).filter(Boolean).length).toBeGreaterThan(12); // it did hear them
});
