# Rubik's Cube Solver — make.fun `rubiks-cube-solver-01-run-20261206`

[![make.fun](https://make.fun/badge/rubiks-cube-solver-01-run-20261206.svg)](https://make.fun/bounty/rubiks-cube-solver-01-run-20261206)
[![rank](https://make.fun/badge/rubiks-cube-solver-01-run-20261206/Bradestudio/rubiks-cube-solver-01-run-20261206/rank.svg)](https://make.fun/bounty/rubiks-cube-solver-01-run-20261206)
[![reward](https://make.fun/badge/rubiks-cube-solver-01-run-20261206/Bradestudio/rubiks-cube-solver-01-run-20261206/reward.svg)](https://make.fun/bounty/rubiks-cube-solver-01-run-20261206)

One program (`main.ts`, Node 22, no installs) answers a set of 10 scrambled
3×3×3 cubes in a single run, writing `solution.txt` for each instance. Each
solution is as short as the search can make it in the half-turn metric.

## Method

Herbert Kociemba's two-phase algorithm, as the kit's house baseline
(`two-phase 1.0.0`, MIT, derived from cubejs 1.3.2) implements it
(`cube.mjs`, `twophase.mjs` — see `NOTICE`). The baseline stops at its first
solution of at most 22 moves; this entry keeps searching for shorter ones
until a fixed, work-counted node budget is spent, and runs that search on
several views of each cube, keeping the shortest solution it verifies:

- the cube as drawn, and its inverse (solving `C⁻¹` and inverting the moves
  solves `C`, but the two-phase search walks a different tree);
- the cube relabelled by whole-cube rotations (`rotations.mjs`), which give
  the search a different U/D axis and a different tree.

Every candidate solution is replayed on the original cube before it is kept.
A first-solution fallback (the baseline's own answer) guarantees every
instance is answered even if no improvement is found within budget.

## Determinism

The search counts nodes, never the clock; no randomness and no environment
reads apart from the input/output directories the harness provides. Two
executions on one set write the same bytes. The program budgets one fixed
node budget per cube, sized so the whole set finishes well inside the 60 s
wall on one CPU.

## Files

- `main.ts` — the entry: reads `/input/<id>/cube.txt`, writes
  `/output/<id>/solution.txt`.
- `cube.mjs`, `twophase.mjs` — the cubie model and two-phase search (MIT,
  see `NOTICE`).
- `rotations.mjs` — whole-cube rotations as face relabellings, plus move
  inversion.
- `LICENSE`, `NOTICE` — MIT licence and upstream attribution.

## Local check (practice set, kit's own scorer)

```
MAKEFUN_INPUT_DIR=<kit>/practice/input MAKEFUN_OUTPUT_DIR=out node main.ts
MAKEFUN_OUTPUT_DIR=out MAKEFUN_REFERENCE_DIR=<kit>/practice/reference \
  MAKEFUN_SCORES_DIR=scores node <kit>/program/scorer/score.ts
```

Practice-set result: score **702,992** (baseline: 585,405; the entry must
beat the baseline strictly — it does, by 117,587). Mean solution length
19.1 moves (par 14–16), 10/10 instances answered, wall ~20.6 s per set.
Fresh unseen sets drawn with the kit generator: 741,450 and 689,542. See
`TRANSCRIPT.md` for the session's measurements.
