// Puts the files people get into a folder of their own, and lists them in its sw.js with a fingerprint each.
// That's all publishing does to them: node publish/stamp.mjs site
import { createHash } from "node:crypto";
import { execFileSync } from "node:child_process";
import { cpSync, existsSync, mkdirSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync } from "node:fs";
import { dirname, join, relative, sep } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(dirname(fileURLToPath(import.meta.url)));
const OURS_ONLY = /^(\.|tests\/|docs\/|publish\/|package|CNAME$|.+\.(md|mjs)$|lighthouserc\.json$)/; // for whoever works on it
const ONLINE_ONLY = /^(sw\.js|404\.html|robots\.txt|LICENSE|apple-touch-icon\.png|icons\/share\.png|fonts\/.+\.txt)$/; // of no use with no signal

function under(folder, at = folder) {
  return readdirSync(at, { withFileTypes: true }).flatMap((f) => f.isDirectory() ? under(folder, join(at, f.name)) : relative(folder, join(at, f.name)).split(sep).join("/"));
}

// Lists what's in the folder now. The release is named after the files in it, so the same files are the same release.
export function seal(folder) {
  const files = {};
  for (const file of under(folder).sort()) if (!ONLINE_ONLY.test(file))
    files[file === "index.html" ? "./" : file] = createHash("sha256").update(readFileSync(join(folder, file))).digest("hex");
  const name = createHash("sha256").update(JSON.stringify(files)).digest("hex").slice(0, 12);
  const worker = join(folder, "sw.js"), old = readFileSync(worker, "utf8");
  const sealed = old.replace(/^var RELEASE = .*$/m, `var RELEASE = "${name}";`).replace(/^var FILES = .*$/m, `var FILES = ${JSON.stringify(files)};`);
  if (!sealed.includes(`"${name}"`) || !sealed.includes('"./":')) throw new Error("sw.js has lost its RELEASE or FILES line");
  writeFileSync(worker, sealed);
  return name;
}

export function stamp(folder) {
  mkdirSync(folder, { recursive: true });
  for (const old of readdirSync(folder)) rmSync(join(folder, old), { recursive: true });
  const all = execFileSync("git", ["ls-files", "--cached", "--others", "--exclude-standard"], { cwd: here, encoding: "utf8" }).trim().split("\n");
  for (const file of all) if (!OURS_ONLY.test(file) && existsSync(join(here, file)) && statSync(join(here, file)).isFile()) cpSync(join(here, file), join(folder, file));
  return seal(folder);
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  if (!process.argv[2]) throw new Error("Which folder? node publish/stamp.mjs site");
  console.log("Release " + stamp(process.argv[2]));
}
