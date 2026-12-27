# Puzzle Nook

[![Tests](https://github.com/Muddl/puzzle-nook/actions/workflows/tests.yml/badge.svg?branch=main)](https://github.com/Muddl/puzzle-nook/actions/workflows/tests.yml)

**[puzzles.wkaiser.com](https://puzzles.wkaiser.com)**

A quiet place to play a few puzzles a day. I made it as a Christmas present for my mom, who opened it from a QR code
in her card, and I liked it too much to stop there.

It's free, with no accounts, no tracking and no ads of its own. If you'd like to say thanks, you can
[buy me a coffee](https://ko-fi.com/muddl).

![Four phones showing the home page at Christmas, Trim the Tree with its lights on, an egg hunt at the beach, and Sudoku in dark colors](docs/phones.webp)

## What's in it

- Three puzzles picked for each day, the same for everyone, and one message to share how you did.
- More than twenty games made for it, all of which work offline, and a few good ones on other websites.
- Colors, drawings and puzzles that change for Christmas and sixteen other American holidays.
- A garden that grows a flower for every day you finish something. There are no streaks to lose.
- A shop for decorating it, paid for with petals you earn by playing. It never takes real money.
- Light and dark colors, big buttons, and text that follows your phone's size.

| | Games |
| --- | --- |
| Words | Word Search, Little Crossword, Word Quilt, Word Wreath, Secret Saying |
| Trivia and logic | Trivia, Sudoku, Cozy Mystery, Flower Beds, Hidden Pictures, Calendar Blocks |
| Cards and tiles | Solitaire, FreeCell, Tri Peaks, Scorpion, Matching Tiles, Picture Pairs |
| Pictures and places | Jigsaw, Hide and Seek, Pin the Place, Untangle, and something to decorate each season |

![The Games tab in spring, the home page on the Fourth of July and on Halloween in dark colors, and the Petal Shop with a gnome and a birdbath in the garden](docs/looks.webp)

To keep it on your phone, open the site, tap **More**, then **Add to your Home Screen**. Your name and games stay on your device.

## Running it

It's plain HTML, CSS and JavaScript with nothing to build. I decide what goes in, and build it with
[Claude Code](https://claude.com/claude-code).

```sh
python3 -m http.server     # then open http://localhost:8000
```

The tests are [short stories in plain language](tests/features), played out in the engines behind Safari and Chrome:

```sh
npm install
npx playwright install chromium webkit
npm test                                     # everything
npm run accessibility                        # screen readers, keyboards, colors and tap sizes
npm run evidence -- -g "welcome"             # record the tests whose names match (needs ffmpeg)
SITE=https://puzzles.wkaiser.com npm test    # against the live site
```

[Looking after it](docs/upkeep.md) covers changing the puzzles and fixing things that break.
[`AGENTS.md`](AGENTS.md) covers how the parts work and why.

## License

The code is under the [MIT License](LICENSE). The fonts, Caprasimo and Alegreya Sans, are under the [SIL Open Font License](fonts).
