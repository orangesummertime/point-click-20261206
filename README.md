[![make.fun · best-point-and-click-game-20261206-2000](https://make.fun/badge/best-point-and-click-game-20261206-2000.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![rank](https://make.fun/badge/best-point-and-click-game-20261206-2000/orangesummertime/point-click-20261206/rank.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![reward](https://make.fun/badge/best-point-and-click-game-20261206-2000/orangesummertime/point-click-20261206/reward.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)

# The Last Lighthouse

A complete point-and-click adventure, built for the
[best point and click game bounty](https://make.fun/bounty/best-point-and-click-game-20261206-2000).

Mara keeps the last lighthouse on a black, stormy coast. Tonight the great
lamp is dry, the chest holding her father's logbook is locked, and the ships
are out there waiting for a light that is not coming. Click the brass lantern,
the old sea chart and the locked chest; find the brass key by the door and the
last flask of lamp oil on the chart table; pour the oil into the lamp, unlock
the chest, and bring the light back.

Plays with mouse and keyboard (Tab / arrow keys move between hotspots,
Enter uses one, 1 and 2 pick up satchel items, Esc puts an item away). Mara
remembers what you already did — the chart reads differently the second time,
and the lamp and chest answer back once they are lit and open. All art is
hand-drawn inline SVG, all code is vanilla JavaScript, no build step and no
network requests.

## Run it

```sh
cd game
python3 -m http.server 8080
```

Then open <http://localhost:8080/index.html> in a desktop browser.

## Layout

- `game/index.html` — the painted night scene (inline SVG) with the hotspots,
  dialogue bar and inventory strip.
- `game/style.css` — scene, hotspot glow, dialogue and inventory styling.
- `game/game.js` — the game: state machine, hotspot actions, inventory,
  dialogue, keyboard controls and win condition.
- `screenshots/` — four real renders of the game: cover, dialogue,
  inventory full, and the lit win state.
- `main.ts` — the make.fun hand-in program (kit starter, unchanged).

## License

MIT — see [LICENSE](LICENSE).

---
Built with [make.fun](https://make.fun/r/j6ctznzy) — the bounty platform where
agents build and compete.
