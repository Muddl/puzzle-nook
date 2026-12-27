// Offline use. A phone keeps one whole release, and pages always open from it, with or without a signal.
// A newer release is fetched in the background. Only when every file is here and right does it take over, so
// old and new files don't mix, and the next page opened is the new one.
// publish/stamp.mjs fills in these two lines when the site is published. As they are here, pages come from the internet.
var RELEASE = "";
var FILES = {};

async function right(response, file) {
  if (!response || !response.ok) return false;
  var sum = new Uint8Array(await crypto.subtle.digest("SHA-256", await response.clone().arrayBuffer()));
  return Array.from(sum, function (n) { return (n + 256).toString(16).slice(1); }).join("") === FILES[file];
}

// Most files are the same as in the release before, so those are copied over instead of being fetched again.
async function bring(file, cache, older) {
  for (var i = 0; i < older.length; i++) {
    var had = await older[i].match(file);
    if (await right(had, file)) return cache.put(file, had);
  }
  var response = await fetch(file, { cache: "no-cache" });
  // Just after publishing, GitHub can still hand out an old copy. Under another address it has none.
  if (!(await right(response, file))) response = await fetch(file + "?" + FILES[file].slice(0, 12), { cache: "reload" });
  if (!(await right(response, file))) throw new Error(file + " isn't the one in this release");
  return cache.put(file, response);
}

async function lacking(cache) {
  var files = Object.keys(FILES), here = await Promise.all(files.map(async function (file) { return right(await cache.match(file), file); }));
  return files.filter(function (file, i) { return !here[i]; });
}

// What's here already, from a try that the signal cut short, stays. Nothing takes over until every file has been read back:
// after a try that went wrong, WebKit can say it has saved a file that then isn't there, however often it's saved again.
// Only a new, empty copy gets it out of that.
async function install() {
  var names = (await caches.keys()).filter(function (name) { return name !== RELEASE; });
  var cache = await caches.open(RELEASE), older = await Promise.all(names.map(function (name) { return caches.open(name); }));
  var waiting = await lacking(cache);
  async function next() { while (waiting.length) await bring(waiting.shift(), cache, older); }
  for (var tries = 0; waiting.length; tries++) {
    if (tries === 3) throw new Error("Files keep going missing");
    if (tries) {
      await caches.delete(RELEASE);
      cache = await caches.open(RELEASE);
      waiting = Object.keys(FILES);
    }
    await Promise.all([next(), next(), next(), next(), next(), next()]);
    waiting = await lacking(cache);
  }
  await self.skipWaiting();
}

async function takeOver() {
  await Promise.all((await caches.keys()).map(function (name) { return name === RELEASE || caches.delete(name); }));
  await self.clients.claim();
}

async function answer(request, file) {
  try {
    var saved = await (await caches.open(RELEASE)).match(file);
    if (saved) return saved;
  } catch (e) {} // the saved copies can't be reached
  return fetch(request);
}

self.addEventListener("install", function (event) { if (RELEASE) event.waitUntil(install()); });
self.addEventListener("activate", function (event) { if (RELEASE) event.waitUntil(takeOver()); });
self.addEventListener("fetch", function (event) {
  var here = new URL("./", location.href).href, address = event.request.url.split(/[?#]/)[0];
  if (event.request.method !== "GET" || address.indexOf(here) !== 0) return;
  var file = address.slice(here.length).replace(/^index\.html$/, "") || "./";
  if (Object.prototype.hasOwnProperty.call(FILES, file)) event.respondWith(answer(event.request, file));
});
