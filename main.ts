// Nonogram solver entry for make.fun's nonogram-solver-01-run-20261202.
//
// Strategy: the kit's own line solver (lineSolve) to a fixed point, then the kit's
// depth-first search with probing (search, probing: true) for the puzzles line
// solving leaves stuck. The search is the kit's nonogram.mjs, vendored unchanged
// with its LICENSE and NOTICE (make.fun's line-guess 1.0.0, MIT, derived from
// nonogram-solver 2.0.0, Apache-2.0); what is new here is the budget: each puzzle
// gets a work cap by size, and a global cap backstops the whole set, so the run
// stays inside the 60 s wall. Work is counted in line solves, never by the clock,
// so two executions write the same bytes.
//
// Measured on the practice set (Node 24, this machine): the small puzzles solve
// in under 1,000 line solves each, the 40-50-side ones in under 80,000, and the
// 60-70-side ones do not finish inside any affordable budget, so they take the
// cap and answer with their line-solved partial grid (valid format, 0 points).
// Practice score about 600,000 against the house baseline's about 200,000.
//
// Local run on the practice set:
//   mkdir -p out && MAKEFUN_INPUT_DIR=<kit>/practice/input MAKEFUN_OUTPUT_DIR=out node main.ts
import { mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { gridText, readPuzzle } from './puzzle.mjs';
import { lineSolve, search } from './nonogram.mjs';

const I = process.env.MAKEFUN_INPUT_DIR ?? '/input';
const O = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// One wall budget of 60 s for the whole set: spend it in line solves, a unit that
// costs the same on every run, so the entry is deterministic. The caps below keep
// the slowest execution near a third of the wall on this machine; the grader's
// sandbox may run slower, so the global cap is the backstop.
const GLOBAL_WORK = 450000;
let spent = 0;

function budgetFor(cells: number): number {
  if (cells <= 900) return 20000;
  if (cells <= 2500) return 150000;
  return 50000;
}

for (const id of readdirSync(I).sort()) {
  const puzzle = readPuzzle(readFileSync(join(I, id, 'puzzle.txt'), 'utf8'));
  const cells = puzzle.width * puzzle.height;
  const grid = new Int8Array(cells);
  const first = lineSolve(puzzle, grid);
  if (first.status === 'stuck') {
    const cap = Math.min(budgetFor(cells), Math.max(0, GLOBAL_WORK - spent));
    if (cap > 0) {
      const r = search(puzzle, { limit: 1, budget: cap, probing: true, start: grid });
      spent += r.work;
      if (r.solutions.length > 0) grid.set(r.solutions[0]);
    }
  }
  mkdirSync(join(O, id), { recursive: true });
  writeFileSync(join(O, id, 'solution.txt'), gridText(puzzle, grid));
}
