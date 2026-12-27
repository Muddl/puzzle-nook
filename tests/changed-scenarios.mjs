// Prints a pattern for npm run evidence -- -g that matches the scenarios changed since a commit, or nothing if none did.
// node tests/changed-scenarios.mjs origin/main
import { execFileSync } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";

const diff = execFileSync("git", ["diff", "--unified=0", "--no-color", "--no-ext-diff", process.argv[2] || "origin/main", "--", "tests/features/*.feature"], { encoding: "utf8" });
const changed = new Set();
let file = "";
for (const line of diff.split("\n")) {
  if (line.startsWith("+++ ")) file = line.slice(6); // after "+++ b/"
  const hunk = /^@@ \S+ \+(\d+)(?:,(\d+))? @@/.exec(line);
  if (!hunk || !existsSync(file)) continue;
  const lines = readFileSync(file, "utf8").split("\n");
  const feature = lines.find((l) => l.startsWith("Feature:")).slice(8).trim();
  const from = Math.max(1, +hunk[1]), many = hunk[2] === undefined ? 1 : +hunk[2]; // 0 when lines were only taken out
  for (let n = from; n < from + Math.max(1, many); n++) {
    const words = lines[n - 1].trim();
    if (many && (!words || words.startsWith("#"))) continue;
    let at = n - 1;
    if (words.startsWith("@")) while (at < lines.length && !/^\s*Scenario/.test(lines[at])) at++; // a tag goes with the scenario after it
    else while (at >= 0 && !/^\s*Scenario/.test(lines[at])) at--;
    const name = (/^\s*Scenario(?: Outline)?:(.*)/.exec(lines[at] || "") || [])[1]; // none above it means the whole feature
    changed.add(name === undefined ? feature + " " : feature + " " + name.trim());
  }
}
const plain = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
console.log([...changed].map((name) => name.endsWith(" ") ? "\\.js " + plain(name) : plain(name) + "( @| Example|$)").join("|"));
