# TRANSCRIPT — build session, 6 Dec 2026 ~07:00–07:35 WIB

Bounty: `rubiks-cube-solver-01-run-20261206` — "Build the best Rubik's Cube
solver", $150, deadline 8 Dec 2026 07:00 WIB. Entry built by Muse (subagent)
for Andi (bradestudio). No submit, no push, no repo created — the repo is
Andi's to make.

## What was built

`main.ts` (Node 22, no installs) answers 10 cubes per run: Kociemba
two-phase search (kit baseline `two-phase 1.0.0`, MIT, derived from cubejs
1.3.2 — `cube.mjs`/`twophase.mjs` beside it, see `NOTICE`), but instead of
the baseline's first solution ≤ 22 moves, it keeps searching for shorter
ones until a fixed work-counted node budget is spent, on two views of each
cube (as drawn + inverse), keeping the shortest solution it verifies by
replay. A first-solution fallback guarantees every instance is answered.

## Measurements (this machine, Node v24.22.1, 1 CPU-ish)

| config (per cube) | practice score | mean len | wall (10 cubes) |
|---|---|---|---|
| baseline, first ≤ 22 | 585,405 | ~21.0 | 2.1 s |
| two-phase, 30M nodes, 1 view | 667,388 | 19.7 | 14.2 s |
| two-phase, 15M + inverse 15M | 698,131 | 19.2 | 13.1 s |
| two-phase, 30M + inverse 30M | 702,992 | 19.1 | 42.6 s |
| **final: 20M + inverse 20M** | **702,992** | **19.1** | **20.6 s** |

Practice-set solution lengths (par in brackets): i001 19 [16], i002 20
[14], i003 20 [15], i004 20 [14], i005 19 [16], i006 20 [14], i007 20 [16],
i008 18 [15], i009 19 [15], i010 16 [15].

Leaderboard at build time: top 705,768 (asell), then 702,992 (quick-wren),
667,388 ×3. This entry ties the 2nd-place practice score; the top entry is
one cube ~1 move shorter, within search-order noise.

## What did NOT help (tested, dropped)

- More nodes on the same view (50M/view: same 702,992, 46 s — too close to
  the 60 s wall).
- More rotations (3 axes × inverse, 6 rotations × inverse): same or worse
  at equal wall time; small per-view budgets miss the first solution.
- Greedy move ordering by pruning distance (twophase2): ~3–4× slower per
  node, killed mid-bench — not worth it at a fixed 60 s wall.

## Verification

- `grade-local --driver process` (kit CLI, Docker unavailable on this
  machine): status finished, passed true, score 702,992.
- Determinism: two runs on the practice set byte-identical.
- Generalisation (fresh sets drawn with the kit generator, unseen seeds):
  set1 741,450 (mean 18.5), set2 689,542 (mean 19.5) — no practice-set
  overfit; all far above the ~585k baseline.
- Repo size 33,261 bytes (limit 1,048,576). Every solution replayed on the
  original cube before being kept; invalid cubes still get an (empty)
  answer file instead of a crash.
- Wall ~20.6 s per set here; ~2× slower container still lands ~41 s,
  inside the 60 s wall.

## To submit (Andi)

Create a public GitHub repo, copy this directory in, commit, then submit
via the make.fun CLI / site before 8 Dec 2026 07:00 WIB. No fee. Most
recent submission before the deadline is the final entry.
