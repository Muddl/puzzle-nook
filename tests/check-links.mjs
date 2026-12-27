// Opens the games on other websites, to notice one that has moved or gone: node tests/check-links.mjs
// A site that turns robots away (401, 403, 429) is still there, so that counts as fine.
import { readFileSync } from "node:fs";
import vm from "node:vm";

const window = {};
vm.runInNewContext(readFileSync("puzzles.js", "utf8"), { window });
const site = (url) => new URL(url).hostname.split(".").slice(-2).join(".");

async function look(url) {
  try {
    const answer = await fetch(url, { headers: { "user-agent": "Mozilla/5.0 (compatible; link check)" }, signal: AbortSignal.timeout(30_000) });
    await answer.body?.cancel();
    if (site(answer.url) !== site(url)) return `now goes to ${new URL(answer.url).hostname}`;
    return answer.ok || [401, 403, 429].includes(answer.status) ? "" : `answers ${answer.status}`;
  } catch (e) { return `can't be opened (${e.cause?.code || e.name})`; }
}

let gone = 0;
for (const { name, url } of window.APP.puzzles.filter((p) => /^https?:/.test(p.url))) {
  let wrong = await look(url);
  for (let tries = 0; wrong && tries < 2; tries++) { // a site can have a bad minute
    await new Promise((resolve) => setTimeout(resolve, Number(process.env.WAIT ?? 60) * 1000));
    wrong = await look(url);
  }
  if (wrong) gone++;
  console.log(wrong ? `::error::${name} ${wrong}: ${url}` : `${name} is fine`);
}
process.exitCode = gone ? 1 : 0;
