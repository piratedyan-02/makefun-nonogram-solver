[![make.fun](https://make.fun/badge/nonogram-solver-01-run-20261202.svg)](https://make.fun/bounty/nonogram-solver-01-run-20261202)
[![Rank](https://make.fun/badge/nonogram-solver-01-run-20261202/piratedyan-02/makefun-nonogram-solver/rank.svg)](https://make.fun/bounty/nonogram-solver-01-run-20261202)
[![Reward](https://make.fun/badge/nonogram-solver-01-run-20261202/piratedyan-02/makefun-nonogram-solver/reward.svg)](https://make.fun/bounty/nonogram-solver-01-run-20261202)

# Nonogram Solver

Entry for the make.fun bounty **"Build the best nonogram solver, 2 December 2026"**
($150, https://make.fun/bounty/nonogram-solver-01-run-20261202),
by @piratedyan-02.

One program, `main.ts` at the repo root (Node 22, TypeScript source only,
nothing installed before it runs), answers 10 nonograms in one run of at most
60 seconds: it reads each `/input/<id>/puzzle.txt` and writes
`/output/<id>/solution.txt` (`#` filled, `.` empty, one line a row).

## How it solves

- The kit's own line solver (`nonogram.mjs`, vendored unchanged with its
  `LICENSE` and `NOTICE`) solves every line exactly to a fixed point.
- Puzzles line solving leaves stuck are searched depth-first with probing
  (`search`, `probing: true` from the same file): each unknown cell is tried
  both ways, a value that contradicts is ruled out, until a full grid
  satisfies every clue.
- The budget is what is new: each puzzle gets a work cap by size (20,000 line
  solves up to 900 cells, 150,000 up to 2,500, 50,000 above), and a global cap
  of 450,000 backstops the whole set. Work is counted in line solves, never by
  the clock, so two executions write the same bytes.

## Measured on the practice set

- The four smallest puzzles (up to 30 a side) solve in under 1,000 line solves
  each; the two 40–50-side puzzles in under 80,000; the four 60–70-side ones
  do not finish inside any affordable budget, so they answer with their
  line-solved partial grid (valid format, 0 points).
- Practice score about 600,000 against the house baseline line-guess 1.0.0's
  about 200,000 (it solves only 2 of 10). A reward needs a score strictly
  above the baseline on the scored set.

## Why the big puzzles resist

After line solving, a 60–70-side puzzle still has ~4,000 unknown cells and
every line has over 100,000 consistent placements, so line branching is
hopeless and cell branching thrashes: contradictions surface only after
thousands of cells are set. Belief propagation over the row and column
factors was tried (marginals by weighted counting DP): beliefs run only
71–86% accurate against the planted grid, and a greedy row-by-row
construction from them paints itself into a corner within two rows, because
per-cell marginals ignore the joint constraints. The probing search is the
strongest method that fits the wall, and it spends its budget where it can
win: the small and medium puzzles.

## Local run

```sh
mkdir -p out && MAKEFUN_INPUT_DIR=<kit>/practice/input MAKEFUN_OUTPUT_DIR=out node main.ts
```

`LICENSE-MIT` is the MIT licence for this entry's own `main.ts` and README;
`LICENSE` and `NOTICE` cover the vendored kit files (`nonogram.mjs`,
`puzzle.mjs`: make.fun's line-guess 1.0.0, MIT, derived from nonogram-solver
2.0.0, Apache-2.0).
