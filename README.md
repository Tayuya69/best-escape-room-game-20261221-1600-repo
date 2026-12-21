# GELATO LOCKDOWN — The Noon Parlour Escape

[![make.fun bounty](https://make.fun/badge/best-escape-room-game-20261221-1600.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600)
[![rank](https://make.fun/badge/best-escape-room-game-20261221-1600/Tayuya69/best-escape-room-game-20261221-1600-repo/rank.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600/leaderboard)
[![reward](https://make.fun/badge/best-escape-room-game-20261221-1600/Tayuya69/best-escape-room-game-20261221-1600-repo/reward.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600)

A bright seaside gelateria, locked at noon. One room in a single frame, three
chained locks, a clue hidden in plain sight on the menu board, and a melting
meter ticking while the rainbow tubs soften. Built for the make.fun bounty
[Make the best escape room game](https://make.fun/bounty/best-escape-room-game-20261221-1600).

## How to play

Open `game/index.html` through any static server (`node serve.ts`, then
http://localhost:8080) in desktop Chrome. Mouse and keyboard both work.

1. **Lock 1 · Freezer dial** — the menu board prices are the code, in menu
   order. Drag the dial (or ← → keys), press SET after each number.
   The freezer gives up a brass key and a frozen note.
2. **Lock 2 · Safe keypad** — the frozen note points at the sundae-layer
   poster: count the scoops in each layer, top to bottom, and type the
   four digits. The safe holds a crank handle and a recipe card.
3. **Lock 3 · Crank & levers** — fit the crank to the jukebox, wind it to
   100% (hold the button or SPACE), then pull the flavour levers in the
   recipe card's tune order.

Then click the exit door and turn the brass key. Beach.

Click anything in the room to examine it — menu, poster, counter, till,
plant, window, door. Found items land in the inventory tray along the
bottom; click an item, then click where to use it. `H` opens a three-tier
hint ladder, `P` pauses, `M` mutes the synthesized parlour sounds,
`Esc` closes a panel, `1`/`2`/`3` jump straight to a lock.

## Layout

- `game/` — the static game (canvas 2D, no libraries, no network, no fonts
  to fetch; every sound is synthesized with WebAudio). Source split by job:
  `room`, `locks`, `panels`, `inventory`, `input`, `state`, `clues`,
  `audio`, `draw`, `main`.
- `screenshots/` — four 1280×480 renders from the game's `?shot=` states
  (`cover`, `keypad`, `dial`, `victory`); the first by name is the cover.
- `main.ts` — copies `game/` and `screenshots/` to the output directory
  (`MAKEFUN_OUTPUT_DIR`, else `/output`) and writes `dossier.json` via
  `vendor/makefun-game.ts`.
- `serve.ts` — tiny local static server for playing and screenshots.

## License

MIT — see `LICENSE`.
