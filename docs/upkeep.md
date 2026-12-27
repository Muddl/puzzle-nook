# Looking after Puzzle Nook

How to change the puzzles, and what to do when something breaks. [`AGENTS.md`](../AGENTS.md) explains how the parts work and why.

## Changing the puzzles

Nearly everything you would change is in [`puzzles.js`](../puzzles.js), with notes at the top. It can all be done on
GitHub, even from a phone.

1. Open `puzzles.js` on GitHub and tap the pencil.
2. Edit the text between the quote marks, or copy, change or delete a whole `{ ... },` block.
3. Tap **Commit changes**, choose to start a pull request, and wait about ten minutes for the checks.
4. When they're green, tap **Merge**. The site updates in a minute or two, and the app picks it up the next time it
   opens online.

| To change | Look in |
| --- | --- |
| The puzzles, the Christmas dates, a greeting for a day of your own, and who gets a text when someone asks for a puzzle | `puzzles.js` |
| The holidays: their dates, greetings, colors, drawings and words | `holidays.js`, and their colors in `styles.css` |
| The "What's new" list | `news.js` |
| Trivia questions, sayings, places and word sets | `trivia-questions.js`, `sayings.js`, `places-map.js`, `wreath-words.js` |
| The "How to play" words | the bottom of `guides.js` |
| The small drawing for a puzzle (an emoji works too) | `pictures.js` |
| The words and themes in the word search | the top of `word-search.js` |
| Your pick for the family on the home page | `pick.js`, by way of <https://puzzles.wkaiser.com/letter.html?pick>. Make the puzzle there and it copies the whole file for you to paste on GitHub. To pick a game from the list instead, add a line such as `{ from: "2027-02-14", days: 1, game: "Word Wreath" }`. Only people who can merge here can put one up. Never merge a pick someone else sent in without opening it first |
| The words and clues in the Little Crossword | `crossword-words.js` |
| The small pictures in Hidden Pictures | the top of `hidden-pictures.js` |
| The drawings and table shapes in Matching Tiles | the top of `tiles.js` |
| The jigsaw pictures | `jigsaw/`, listed at the top of `jigsaw.js` and in `sw.js` |
| The preview shown when the link is sent in Messages | `icons/share.png` and the top of `index.html` |

## When something breaks

It can be left alone. The daily puzzles and the Christmas look go by the calendar and never run out, and GitHub renews
the site's certificate. The one thing that has to stay paid is the `wkaiser.com` domain, so keep its auto-renew on.

| If this happens | Do this |
| --- | --- |
| An outside game disappears, or starts asking for money | Delete its block in `puzzles.js`. Nothing else needs changing |
| The page says the puzzles are "taking a little rest" | `puzzles.js` has a typo, usually a missing comma or quote. Fix it, or open the last merged pull request and tap **Revert** |
| An update breaks something | Open its pull request and tap **Revert**, then merge that. The site goes back in a minute or two |
| A check takes far longer than usual, or stops while installing a browser | GitHub's downloads are slow. Give it up to an hour, then open the check and choose **Re-run failed jobs** |
| Every check fails months later, before the tests start | The test tools have aged. Run `npm install -D @playwright/test@latest @axe-core/playwright@latest`, and use the newest versions of the actions named in `.github/workflows/` |
| `Mistakes in the code` fails | It names the file and line, such as a word that means nothing or a setting written twice. `npm run lint` shows the same on a computer |
| `Security scan (packages)` fails | A test tool needs an update: `npm audit fix`. The site itself doesn't use any packages |
| Any other check fails | Open it to see which test failed, and what it expected. Nothing is live until you merge |

## Checking a move between devices

Moving to another device leaves the browser, so [another check](../.github/workflows/devices.yml) tries it on real phone
software when that part changes, or when it's started by hand under Actions. Apple's iPhone simulator adds the app to
the Home Screen, carries a copy there from Safari, and checks that Messages keeps the links whole. An Android emulator
taps a link in a text and opens it in Chrome, and Apple's barcode reader looks at pretend photos of the code. None of
them has a real camera, a real phone number or the iMessage service, and the simulator can't tap a link in Messages,
so try those by hand after a big change. A new iPhone version can move the buttons it taps.

## The video

Each pull request gets a video of the scenarios it changed, under **Artifacts** at the bottom of its Tests run. For one
of every feature, open **Actions**, then **Tests**, and tap **Run workflow**.
