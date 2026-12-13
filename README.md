# LANTERN DEEP

[![Bounty](https://make.fun/badge/best-maze-game-20261212-1200.svg)](https://make.fun/bounty/best-maze-game-20261212-1200)
[![Rank](https://make.fun/badge/best-maze-game-20261212-1200/atomicbyte2-ai/lantern-deep-maze-20261212-r2-r2/rank.svg)](https://make.fun/bounty/best-maze-game-20261212-1200)
[![Reward](https://make.fun/badge/best-maze-game-20261212-1200/atomicbyte2-ai/lantern-deep-maze-20261212-r2-r2/reward.svg)](https://make.fun/bounty/best-maze-game-20261212-1200)

You are a lantern-keeper diving into a flooded, neon-lit catacomb, vault by
vault. Your lantern oil burns as you walk and the light radius shrinks with
it, so the parchment chart only fills where your light has actually been.
Every vault floods on a timer, drowned wardens hunt your light with A*
pathfinding, and a dead end costs oil and seconds - shown on screen.

## How to play

Reach the glowing green exit sluice in each of the 12 named vaults before
the flood timer or your oil runs out. Find the chart fragment to learn the
exit bearing, detour for oil flasks and relics only when the flood price is
right, and cut shortcuts through rune gates and flooded passages.

## Controls

- WASD / arrow keys: move (hold to keep walking)
- Mouse click on a charted tile: auto-walk the seen path
- 1 / Q flare, 2 / E chalk mark, 3 / R rune key, 4 / F pump charge
- M: big chart, Esc: pause, B: vault board, Enter: start / next vault

## Features

- 12 named vaults on a difficulty ladder (braid loops, rune gates, one-way
  currents, darkness, flooded shortcuts, collapsing floors, bells, silt)
- Light-as-resource: oil % drives the visible radius in tiles
- Fog-of-war parchment chart with trail, dead ends, chalk marks and pins
- 4 route tools, 6 named traps, 36 relics, wardens that hunt the light
- Timed and counted runs: run timer, flood countdown, steps, wrong turns,
  keys, relics, depth - graded S/A/B/C/D against par on a results table
- Deterministic vaults via `?seed=N`; plain canvas, no network, no build
