// The site with three releases to go through, for the checks on real phone software: node tests/devices/three-releases.mjs 4176 Releases
// It starts on the first. Opening /publish/second puts that one online, as a release does. The name is for the icon.
// Each home page says which release it's from.
import { spawn } from "node:child_process";
import { cpSync, mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { createServer, request } from "node:http";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { seal } from "../../publish/stamp.mjs";

const [port, name = "Puzzles"] = process.argv.slice(2), all = mkdtempSync(join(tmpdir(), "releases-")), live = join(all, "live");
function change(file, from, to) {
  const words = readFileSync(file, "utf8");
  if (!words.includes(from)) throw new Error(`${file} has no ${from}`);
  writeFileSync(file, words.replace(from, to));
}
for (const which of ["first", "second", "third"]) {
  const folder = join(all, which);
  cpSync("site", folder, { recursive: true });
  change(join(folder, "index.html"), "<main>", `<p>This is the ${which} release</p>\n<main>`);
  change(join(folder, "index.html"), 'web-app-title" content="Puzzles"', `web-app-title" content="${name}"`);
  change(join(folder, "manifest.webmanifest"), '"short_name": "Puzzles"', `"short_name": "${name}"`);
  seal(folder);
}
const publish = (which) => cpSync(join(all, which), live, { recursive: true });
publish("first");

const files = spawn("python3", ["tests/server.py", "0", live], { stdio: ["ignore", "pipe", "ignore"] });
files.stdout.once("data", (words) => {
  const inner = /port (\d+)/.exec(words)[1];
  createServer((asked, answer) => {
    const which = ["second", "third"].find((one) => asked.url === "/publish/" + one);
    if (which) {
      publish(which);
      console.log(`The ${which} release is online`);
      answer.setHeader("Content-Type", "text/html");
      return answer.end(`<meta name="viewport" content="width=device-width"><h1>The ${which} release is online</h1>`);
    }
    if (asked.url.startsWith("/sw.js")) console.log("Asked for sw.js");
    asked.pipe(request({ port: inner, host: "127.0.0.1", path: asked.url, method: asked.method, headers: asked.headers }, (got) => {
      answer.writeHead(got.statusCode, got.headers);
      got.pipe(answer);
    }).on("error", () => answer.destroy()));
  }).listen(Number(port), "127.0.0.1", () => console.log("Ready"));
});
process.on("exit", () => files.kill());
for (const signal of ["SIGINT", "SIGTERM"]) process.on(signal, () => process.exit());
