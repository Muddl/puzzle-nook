# Notes for anyone picking this up, person or agent

A daily puzzle app that began as a Christmas present, live at https://puzzles.wkaiser.com. The [README](README.md) says what it does,
and [docs/upkeep.md](docs/upkeep.md) how to change the puzzles and what to do when something breaks. Keep the README short and plain:
it's for people, so the details go in one of the other two. This file has the rules and reasons that aren't obvious
from the code.

## Who it's for

People who aren't technical, on their own phones and tablets. iPhones come first, then Android tablets. Keep it calm,
with big buttons, short plain sentences and little scrolling. Don't add accounts, tracking, ads, or anything that needs
a server. Never charge for anything. The one place money comes up is a line at the bottom of More with a link to Wade's Ko-fi page.

## Before you change anything

- **Merging to `main` doesn't publish.** A release does: `release.yml`, started by hand, runs every test on the exact commit and only then
  puts it online. `main` only takes pull requests. Leave merges and releases to the owner unless they have said to do it.
- **There is one branch, `main`.** An urgent fix can branch off the last release's tag, as `release-fix-...`, and be released from there, so nothing unfinished goes with
  it. Then bring the same fix into `main`, or the next release would lose it.
- **Leave `news.js` alone in a change.** If people can see or play it, say so in plain words under "What's new" in the pull request. The release's own pull request
  gathers those lines from everything merged since the last one, so changes don't collide there and the date is right.
- **The address can't change.** It's printed in a QR code on a card.
- **The repo is public.** No phone numbers, email addresses or family details in code, tests, pictures or pull requests.
- **No libraries in the app, and nothing to build.** It's plain HTML, CSS and JavaScript, so it keeps working untouched. Publishing only copies the
  files and lists them in `sw.js` (`publish/stamp.mjs`). The packages in `package.json` are only for tests.
- **The security policy blocks inline scripts and `<style>`.** It's a tag at the top of each page, and only allows files
  from this site. Links to other websites are fine.

## Where things are

| File | What it does |
| --- | --- |
| `puzzles.js` | The puzzle list, the Christmas dates and the special days. Most changes happen here |
| `holidays.js` | The other American holidays: dates, greetings, drawings, and what each game does for them |
| `index.html`, `home-start.js` | The home page, and what sets it going: the tabs, the first visit, and coming back to where it was left |
| `home.js` | What the parts of the home page share. Each part lists what it has for the others at its end, and they find it in `window.home` |
| `home-today.js`, `home-games.js`, `home-garden.js`, `home-settings.js` | The parts: today's three and the pick, the games, the garden and petals, and everything in More with the welcome and install steps |
| `styles.css` | Every color, by name and for each look, and the pieces pages share: buttons, sheets, switches, letter keys, the finished note |
| `pieces.html`, `pieces.css`, `pieces.js` | A page that shows the shared colors, pieces and movements, in light and dark. Nothing links to it. Look there before making a new one, and add new shared ones to it |
| `little.js` | The small card under today's three. What to know about it is at the top |
| `news.js` | The "What’s new" list, under More. It's written once for each release, not with each change (below) |
| `look.js` | Shared by every page: the saved name, animations on or off, and the Christmas look. It also counts the time played (`time`), for the line on the home page. That line is all there is, on purpose: nothing about time comes up inside a game. It rests movements that never end, out of sight or after twenty seconds without a touch, to save the battery |
| `dark.js` | Light or dark colors. It's the last thing in the head and has no `defer`, so nothing shows before the colors are right. It also says so when a script doesn't arrive |
| `daily.js` | Shared by our own games: the day's shared puzzle, the finished note with another game to go on to, sharing a result, planting the garden, bringing a hint into sight (`reveal`), the small movements, `ripple`, which spreads over the board from the last move, and `sparkle`, the ring of petals for something that is surely right. Never use that where it would give an answer away, as in the crossword |
| `guides.js` | The "How to play" button and sheet in every game of ours, with the words and a small drawing for each. A new game needs its own there. When a game changes how it's played, change its guide too |
| `garden.js` | Your garden, on the home page: a flower for each day with a puzzle finished, and the twelve drawings, one a month |
| `shop.html`, `shop.css`, `shop.js`, `shop-things.js`, `card-backs.css` | The Petal Shop: things for the garden, rainbows, card backs and confetti, for petals earned by playing. The home page and `saves.js` read `shop-things.js` too |
| `sudoku.html`, `sudoku.css`, `sudoku.js` and so on | Each game has a page, its styles and its script, and some have their words or drawings in a file of their own, such as `crossword-words.js`. **What to know about a game is at the top of its script.** Put new notes there and not here, so two people working on two games don't meet in this file |
| `pick.js` | "Wade's pick", at the top of the home page for everyone for a few days. How to write one is at its top |
| `move.html`, `move.css`, `move.js`, `saves.js`, `qr.js` | Moving to another device, from More. The whole copy travels in a link after the `#`, which browsers never send to a website, or in a QR code. `saves.js` decides what goes along and checks everything that comes in. `qr.js` only draws the code |
| `play.js` | Shared by every game of ours but the cards, the jigsaw and Trim the Tree: saving, today's and extra puzzles, ones left from other days, and the letter keys. Start a new game with it |
| `sw.js`, `publish/stamp.mjs` | Offline use, and changing from one release to the next. The second fills in the list of files in the first when the site is published, and for the tests, which run on that copy in `site/` |
| `tests/features/` | Every test, in plain language: a `.feature` file for each part of the app. `accessibility.feature` is whether everyone can use it |
| `tests/features/steps/` | The code each line runs. `setup.mjs` has the lines many scenarios share and the `@tags` for kinds of device, `person.mjs` the browsers people use, and `tools.mjs` what several files need |
| `tests/moving/` | Moving, on Apple's iPhone simulator and an Android emulator, and the code as a camera sees it. Only GitHub can run most of it, in `devices.yml`. It isn't needed for a merge |
| `tests/devices/` | Adding the app to the Home Screen in Apple's iPhone simulator, from Safari and the ways Chrome and Firefox do it, and from Chrome on an Android phone and tablet. `devices.yml` runs it on GitHub. The real Chrome and Firefox can't be had for Apple's simulator, so a small stand-in passes on what each of them does |

## How the daily puzzles work

- Everything comes from the calendar date on the device, so there's no list of dates to run out.
- **Today's three** are a warm-up, a thinker and a wind-down (`when` in `puzzles.js`), and always our own games. Each kind goes round
  its own list by the day's number, so adding or removing a puzzle changes every day, today too. Give a new one a `since` a few days ahead, and nobody’s three change partway through a day. `specialDays`, or a holiday, puts its puzzle in
  its own part of the three. December 24 to 29 are set, so the first days are gentle.
- **The home page has four tabs along the bottom, and each thing is in one place.** Today has the three, the small card from `little.js` and the hill. Games has someone's own games first, then every other game, or one kind
  at a time with a line about each and a heart. Games on other websites come last, after a word about ads. Garden has the hill again, with the Petal Shop under it, and the month's flowers. More has the settings, open on the page, and the rest.
  There's only one hill in the page (`ground`), and `showTab` moves it. Where there's room, on a tablet on its side or a computer, the games are beside today's three and there are three tabs.
  The home page also leaves today's three in `three`, so the note in a finished game can offer the next one.
- **Your games** are the favorites in the order they were picked, then the ones played on the most days in the last month, eight in all. `daily.js` notes the day in `played` as a game opens, by
  `gameName`. Only the days before today put them in order, so nothing moves while someone is playing: a game that's new today joins the end.
- **Sharing the three.** Every finished note of the day's own puzzle leaves how it went in `results` (`keep` in `daily.js`), for that day only. Once the day's first three are
  finished, the note and the home page have "Share my three", which sends one line for each. A game only has to give `result` to its note, as before: a row of drawings, then words.
  A game with something to see can also give `picture` to its note (`pictureFile` in `daily.js`), as Calendar Blocks does. It goes along with the words, or as colored squares
  where pictures can’t be shared, and the note gets a switch for it (`sharePicture`), since a finished puzzle can give the answer away.
  The link ends in `#three`, and someone new who opens it gets to play before the install steps and the welcome (`guest` in `home-start.js`).
- `daily: false` marks a puzzle that isn't the same for everyone each day, or is a hard one to be handed, like Scorpion. It's never one of today's three.
- **Our own games** make random numbers from the date (`daily.from`), so everyone gets the same one. Changing the numbers
  fed to it, the word list, or the dealing rules changes that day's puzzle, so people who haven't updated yet would get
  a different one until they do.
- **A puzzle someone has started waits.** Left half done, it opens first the next day, with today's one tap away and a way back (`older`, `idle`, `done`, `kept` and `asked` in
  `play.js`). Up to three wait, and an extra one of today's (`aside`) while a shared one is open. Finishing one grows the flower and earns the petal for its own day. So a game goes by `game.date` and `game.christmas`, and never by
  `new Date()`, or yesterday's puzzle comes out as today's. A page plays one day only: going to another day saves and loads the page again.
- **A shared link opens the sharer's puzzle.** It ends in the day and a number for how it went, such as `crossword.html?day=2026-12-27&with=2` (`shared` in `play.js`). Links already sent have to
  keep opening. Only a date and a number are read from it, never words, so nobody can put their own on the page. A day in the past that wasn't half done already is played for fun: no flower,
  no petal, since anyone can type a date. The cards and the jigsaw don't have a day in their links yet.
- Finishing is remembered on the device for that day only. Another website can't tell us, so there we show an "I finished
  it" button once the puzzle has been opened.
- **A game someone has finished before has a quieter page.** The line about how to play goes, since "How to play" has it, and the line about the day stops
  explaining itself. `daily.js` keeps the list in `known`, by file name (and `?game=` for the cards), and puts the class `knows` on the page. A new game needs
  nothing but `daily.note` and an `id="day" class="day"` line in its header. A line that says something new each day, like the date in Calendar Blocks, has the class `keeps`.
  It never changes as a game ends, or the board would jump.
- The garden keeps how many were finished on each day, and nothing else. It never mentions a day that was missed, on purpose.

## Adding a game

1. Make its page, styles and script, with `play.js` and its board in `#board`. Say what's particular to it at the top of the script.
2. Give it its one entry in `puzzles.js`, with a `since` a few days ahead, and a picture in `pictures.js`. The home page, offline use and the general checks all go by that entry.
3. Run `npm test -- --project=phone -g "Every game has"`. It names what a new game is still missing, such as its guide in `guides.js` or its check for moved copies in `saves.js`.
4. Write its own scenarios in a `.feature` file of its own.

If something other than the first button in `#board` shows that it's ready, add that to `SHOWS` in `tests/helpers.mjs`.

## The Petal Shop

**It's never for real money, and never a reason to worry.** Nothing expires, goes up in price, sells out or needs a streak, and a missed day is never mentioned.
Everything in it is only for looks. How it works is at the top of `shop-things.js`.

## How the Christmas look works

- It follows `christmasLook` in `puzzles.js`: December 1 to January 6, every year. `look.js` puts the class `christmas`
  on the page, and `styles.css` does the rest.
- Puzzles marked `christmas: true` only show while it's on, and `christmas: false` only while it's off. The Christmas
  pictures in the jigsaw, Hidden Pictures and Matching Tiles do the same, and so do the Christmas words in Little Crossword.
- The Home Screen icon is one design all year, because iPhones seem to keep the one from the day it was added.
- That icon is in two places, `icons/apple-touch-icon.png` and `apple-touch-icon.png`. Firefox on an iPhone doesn't pass on the page's link to it,
  so the iPhone has to find it at the top of the site. A test checks they're the same.

## How the other holidays work

- `holidays.js` lists each one with its date, how many days early the look begins, its colors, drawings and words. Dates that
  move, like Easter, are worked out, so there's nothing to update. `window.holiday` is today's, or null.
- Each has a look in `styles.css` (`on-halloween` and so on), a drawing under the rainbow that moves a little (`.a-dove` and so on), a word search on the day, seven trivia questions and a secret saying, often a hunt in Hide and Seek, and its
  own pieces in Matching Tiles. Its drawings come down with the confetti too, and New Year’s and the Fourth of July have fireworks (`fireworks`). Some also have a jigsaw, a hidden picture, a case in Cozy Mystery, or
  something of their own to grow in Flower Beds and Untangle, and each has a drawing a finished tangle turns into. `pieces.html` can put on any of the looks.
- Days of remembrance are quieter: the page names the day under the greeting, and the petals stay.
- A holiday’s colors are for the rainbow, the buttons and the cottage. The grass, trees and stems stay green, in `.village` and `.days`.
- During the Christmas look only New Year's joins in, and it keeps the tree.

## How the dark look works

- Light, Dark or Same as phone, picked under More and saved as `colors`. It starts light, even on a dark phone.
- `dark.js` puts the class `dark` on the page, and `styles.css` gives each color name another value. So use the names, such as
  `var(--paper)`, and never a plain color. White words go on `--button` and `--good`, which stay deep in both looks.
- Things a game is played with, such as cards and tiles, keep their light faces.

## Things that will catch you out

- **A phone keeps one whole release.** Pages always open from it, so a signal is never waited for. `sw.js` fetches a new release in the
  background, checks each file's fingerprint, and changes over only when all of it is there. So someone sees a new release on the page after the one they opened.
  A new file is picked up by itself. One that's only for whoever works on the app goes in `OURS_ONLY` in `publish/stamp.mjs`.
- **Never publish the folder as it is.** Without its list, `sw.js` does nothing, and new visitors would have no offline copy.
- **`dark.js` goes after the styles, and stays without `defer`.** Safari waits for the styles before a plain script, but not before a `defer` one, so
  without it the games could lay themselves out before their styles arrive.
- **Every other script says `defer`.** Without it, the security policy makes Chrome ask for them one after another, which
  doubles the wait on a weak signal.
- **Old and new files should no longer mix,** but the first visit, before anything is saved, comes straight from the website, and could meet a release halfway.
  Scripts cope with an older neighbor from the time before releases, and there are tests for it. New code doesn't have to add more of that.
- **Saved games must survive an update.** They're in `localStorage`: `cards-solitaire`, `cards-solitaire-three`, `cards-freecell`, `cards-peaks`, `cards-scorpion`,
  `jigsaw`, `wordSearch`, `flowers`, `pictures`, `tiles`, `crossword`, `trivia`, `trivia-christmas`, `quilt`, `wreath`, `saying`, `places`, `sudoku-gentle`, `sudoku-medium`, `sudoku-hard`, `sudoku-level`, `mystery`, `untangle`, `calendar`, `pairs`, `letter`, `three`, `results`, `sharePicture`, `little`, `petals`, `shop`, `seek`, `decorate`, `decorate-house`, `favorites`, `added`, `finished`, `known`, `played`, `garden`, `name`, `animations`, `time`, `timeShown`, `colors`, `news`, `welcomed` and
  `installShown`. Keep reading the old shape if you change one. If the word search's puzzles come out differently, raise `LAYOUT`
  in `word-search.js`, so old marks don't land on the wrong letters.
- **A copy from another device is untrusted.** Anyone can make a link. `saves.js` rebuilds each part from checked values, so a new game
  goes in its `GAMES` with a check of its own, and a test says so until it's there. It only adds to what's on the device. Keep reading old
  copies, since people may have kept the message. Raise `VERSION` only when an older app couldn't read a new copy safely.
  `letter`, `three`, `results`, `sharePicture`, `little`, `known`, `played`, `time` and `timeShown` stay behind on purpose: nothing in them is precious. `sudoku-level` goes along, or a Medium one on the go would seem lost behind an untouched Gentle one.
- **An iPhone's Messages cuts a link with a long stretch and no dash in it.** 300 letters in a row were fine and 400 weren't, however long the
  link was (iOS 26.2). The rest turns into plain words that nobody can tap. So our long links have a dash every hundred letters.
- **Older tablets skip any CSS line with a unit they don't know,** such as `svh` or `cqw`. Put the same line with `vh`, `rem` or
  `px` before it.
- **Text follows the size set on the phone,** up to about double. Use `rem` for text, and expect lines to wrap.
- **`@media (min-width:40rem)` doesn't follow the text size, but `rem` in a width does.** So a phone on its side with large text still gets the two columns:
  give the words' column a limit in `vw` too, or the board has nothing left. Look at a new game that way.
- **A double tap's second touch lands on what came under the finger.** `daily.js` ignores it on the finished note and the buttons for a new puzzle.
- **Phones can clear saved data to make room.** `look.js` asks them not to, on installed copies only, because some browsers would
  show the person a question.
- **The iPhone's share list covers the bottom half of the screen.** So the install steps are in a tall sheet, with the first ones near the top, where they stay in sight.
  The arrow that points at the browser's own button (`installSteps` in `home-settings.js`) is only for browsers that keep it in one place. Leave it out when that isn't sure.
- **An iPhone Home Screen app doesn't share storage with Safari.** That's why the install steps come first and the
  welcome waits for the installed app. It's also why a moved copy that opens in Safari has to be copied and pasted into the app.

## Testing

Every feature has a test that uses the app the way a person would. Add one with each change, and run it before opening a
pull request. The commands are in the README.

- **To add a test,** write a scenario in the `.feature` file for that part of the app, then run it: `npm test -- --project=phone -g "its name"`.
  If a line has no code yet, the run stops and shows what to add to the file of the same name in `steps/`. Use a shared line when there is one,
  such as `it is 10 AM on December 24, 2026` or `they open Sudoku`. The words are matched across every file, so no two lines can say the same thing with different code.
- On a phone, a part of the home page can be in a tab that isn't open. `goTo(page, thing)` in `tools.mjs` goes to it, and `openKind(page, "Words")` shows one kind of game.
- Write a line about what the person does or sees, not about the code. What one line leaves for the next goes in `kept`.
- `@tablet` also runs a scenario on Android tablets, and `@android` keeps it off the iPhone. `@fail` is for a known problem that isn't fixed yet.
- Every game of ours in `puzzles.js` gets the general checks by itself: offline, large text, older tablets, accessibility, today's puzzle for everyone, and more.
- Tests set their own dates, so they don't go stale.
- Don't name a particular outside game in a test. Use `outsideGame(page)`, so that removing a puzzle breaks nothing.
- After tapping a link to another of our pages, use `follow(page, link)`. WebKit can lose track of the page otherwise.
- `CHROMIUM=/path/to/chromium` uses a browser that's already installed. WebKit has to come from
  `npx playwright install webkit`.
- A random deal can hide a problem. After touching the card games, add `--repeat-each 3`.

## Choices already made

- **Not in search engines, on purpose.** It's for family, so pages say `noindex` and Lighthouse's SEO score is low.
  `robots.txt` still allows visits, since a blocked search engine would never see `noindex`, and link previews need them.
- **Few ads.** Outside games are on well-kept sites with light ads. When a good game's site was covered in them, we
  dropped it or built our own.
- **One optional tip link, and no more.** It's the last line under More, for anyone who goes looking. Nothing depends on it: no pop-ups, no thank-you
  for tapping it, nothing in the games, and never a tie to petals or the shop. A test checks that no other page mentions it.
- **No default name.** Everyone in the family types their own.
- **Asking for a puzzle writes a text message** for the person to send. They choose the contact, so no number is stored.
- **No `security.txt` or `agents.txt`.** The first needs its expiry date renewed, and the second isn't a standard.
- **One scheduled job.** `links.yml` looks once a week whether the games on other websites are still there. Everything else runs when something changes.
  GitHub pauses schedules after 60 quiet days. Nothing breaks if it does.
