// Loop Patterns, part 2 — grids, spirals, simulations, invariants & off-by-one, recursion ↔ iteration, the pattern cheat sheet.
import { n, e, f, z, arr, code3 } from '../../../engine/build.js';

const note = (id, x, y, text) => n(id, x, y, text, { kind: 'note', icon: false });
const C = (id, x, y, label, o = {}) => n(id, x, y, label, { kind: 'cell', mono: true, ...o });
const K = (id, x, y, label, o = {}) => n(id, x, y, label, { kind: 'code', mono: true, ...o });
const grid = (id, x0, y0, vals, states = {}, gap = 80) => vals.flatMap((row, r) => row.map((v, c) => C(`${id}${r}${c}`, x0 + c * gap, y0 + r * gap, String(v), { state: states[`${r}${c}`] })));

export const part2 = [
  // 8 ─────────────────────────────────────────────────────────────
  {
    short: 'Grids', title: 'Pattern 8 — walking a grid: rows, columns, diagonals and neighbours', tag: 'concept',
    scene: { nodes: [
      ...grid('g', 200, 70, [[1, 2, 3], [4, 5, 6], [7, 8, 9]], { '00': 'ok', 11: 'ok', 22: 'ok', '01': 'active', 10: 'active', 12: 'active', 21: 'active' }),
      note('d', 640, 90, 'main diagonal: r === c'), note('a', 640, 170, 'anti-diagonal: r + c === n − 1'), note('nb', 640, 250, 'neighbours of (1,1): add (−1,0) (1,0) (0,−1) (0,1)'),
      note('b', 640, 330, 'in bounds: 0 ≤ r < rows && 0 ≤ c < cols')], edges: [], flows: [], h: 400 },
    facts: [['cell', 'grid[r][c] — row first'], ['row-major', 'for r: for c'], ['column-major', 'for c: for r'], ['4 / 8 directions', 'arrays of (dr, dc)']],
    body: [
      'A **grid** (matrix, board, image) is an array of rows: `grid[r][c]` with `r` the row (down) and `c` the column (across). **Row-major** order (`for r` outside, `for c` inside) reads it like a book; **column-major** swaps the loops. Rows can be different lengths in jagged data — use `grid[r].length`.',
      'Diagonals: the main diagonal has `r === c`; the anti-diagonal has `r + c === n − 1`; every cell on the same diagonal shares `r − c`, every cell on the same anti-diagonal shares `r + c` — handy keys for N-Queens and “group by diagonal” problems.',
      '**Neighbours**: keep the moves in a small array — 4 directions `[[-1,0],[1,0],[0,-1],[0,1]]`, or 8 including diagonals — and loop over it, skipping positions outside the grid with a bounds check. This one loop replaces eight copy-pasted `if`s and is the heart of flood fill, BFS on grids, Minesweeper and the Game of Life.',
    ],
    code: code3({
      js: `
const g = [[1, 2, 3], [4, 5, 6], [7, 8, 9]];
const rows = g.length, cols = g[0].length;

const byRows = [], byCols = [];
for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) byRows.push(g[r][c]);
for (let c = 0; c < cols; c++) for (let r = 0; r < rows; r++) byCols.push(g[r][c]);
console.log(byRows.join(''), byCols.join(''));   // 123456789 147258369

let diag = 0;
for (let i = 0; i < rows; i++) diag += g[i][i] + g[i][rows - 1 - i];
if (rows % 2) diag -= g[rows >> 1][rows >> 1];      // centre counted twice
console.log(diag);   // 25

const DIRS = [[-1, 0], [1, 0], [0, -1], [0, 1]];
function neighbours(r, c) {
  const out = [];
  for (const [dr, dc] of DIRS) {
    const nr = r + dr, nc = c + dc;
    if (nr >= 0 && nr < rows && nc >= 0 && nc < cols) out.push(g[nr][nc]);
  }
  return out;
}
console.log(neighbours(1, 1), neighbours(0, 0));   // [ 2, 8, 4, 6 ] [ 4, 2 ]`,
      ts: `
// transpose: rows become columns
const transpose = (m: number[][]): number[][] => m[0].map((_, c) => m.map((row) => row[c]));
console.log(transpose([[1, 2, 3], [4, 5, 6]]));   // [ [ 1, 4 ], [ 2, 5 ], [ 3, 6 ] ]`,
      py: `
g = [[1, 2, 3], [4, 5, 6], [7, 8, 9]]
print([x for row in g for x in row])                  # [1, 2, 3, 4, 5, 6, 7, 8, 9]
print([list(col) for col in zip(*g)])                 # [[1, 4, 7], [2, 5, 8], [3, 6, 9]]  (transpose)
print([g[i][i] for i in range(3)], [g[i][2 - i] for i in range(3)])   # [1, 5, 9] [3, 5, 7]

def neighbours(r, c):
    return [g[r + dr][c + dc] for dr, dc in ((-1, 0), (1, 0), (0, -1), (0, 1))
            if 0 <= r + dr < len(g) and 0 <= c + dc < len(g[0])]
print(neighbours(1, 1))                               # [2, 8, 4, 6]`,
    }, { file: 'gridWalk' }),
  },
  // 9 ─────────────────────────────────────────────────────────────
  {
    short: 'Spirals & layers', title: 'Pattern 9 — spirals and layers: shrinking boundaries', tag: 'code',
    scene: { nodes: [
      ...grid('g', 220, 60, [[1, 2, 3, 4], [5, 6, 7, 8], [9, 10, 11, 12]], { '00': 'ok', '01': 'ok', '02': 'ok', '03': 'ok', 13: 'active', 23: 'active' }, 90),
      note('t', 720, 80, 'top row → then top++'), note('r', 720, 160, 'right column ↓ then right−−'), note('b', 720, 240, 'bottom row ← then bottom−−'), note('l', 720, 320, 'left column ↑ then left++')], edges: [], flows: [], h: 400 },
    facts: [['state', 'top, bottom, left, right'], ['each side', 'walk it, then move that wall in'], ['stop', 'top > bottom or left > right'], ['cost', 'O(rows · cols)']],
    body: [
      'Spiral order (LeetCode 54) is a loop whose **boundaries shrink**. Keep four walls: `top`, `bottom`, `left`, `right`. Walk the top row left→right and move `top` down; the right column top→bottom and move `right` left; the bottom row right→left and move `bottom` up; the left column bottom→top and move `left` right. Repeat while the walls have not crossed.',
      'The two `if` checks before the bottom row and left column matter: on a single remaining row or column, walking “back” would visit cells twice. Test with 1×n, n×1 and non-square grids.',
      'The same layer idea fills a matrix in spiral order (LeetCode 59), rotates an image layer by layer, and peels an onion of rings.',
    ],
    code: code3({
      js: `
function spiralOrder(m) {
  const out = [];
  let top = 0, bottom = m.length - 1, left = 0, right = m[0].length - 1;
  while (top <= bottom && left <= right) {
    for (let c = left; c <= right; c++) out.push(m[top][c]);
    top++;
    for (let r = top; r <= bottom; r++) out.push(m[r][right]);
    right--;
    if (top <= bottom) { for (let c = right; c >= left; c--) out.push(m[bottom][c]); bottom--; }
    if (left <= right) { for (let r = bottom; r >= top; r--) out.push(m[r][left]); left++; }
  }
  return out;
}
console.log(spiralOrder([[1, 2, 3, 4], [5, 6, 7, 8], [9, 10, 11, 12]]).join(' '));   // 1 2 3 4 8 12 11 10 9 5 6 7
console.log(spiralOrder([[1], [2], [3]]));   // [ 1, 2, 3 ]`,
      ts: `
// direction-turning version: move until blocked, then turn right
function spiral(m: number[][]): number[] {
  const R = m.length, C = m[0].length, seen = m.map((row) => row.map(() => false));
  const D = [[0, 1], [1, 0], [0, -1], [-1, 0]];
  const out: number[] = [];
  let r = 0, c = 0, d = 0;
  for (let k = 0; k < R * C; k++) {
    out.push(m[r][c]); seen[r][c] = true;
    const nr = r + D[d][0], nc = c + D[d][1];
    if (nr < 0 || nr >= R || nc < 0 || nc >= C || seen[nr][nc]) d = (d + 1) % 4;
    r += D[d][0]; c += D[d][1];
  }
  return out;
}
console.log(spiral([[1, 2], [3, 4]]));   // [ 1, 2, 4, 3 ]`,
      py: `
def spiral_order(m):
    out = []
    while m:
        out += m.pop(0)                    # take the top row
        m = [list(r) for r in zip(*m)][::-1]   # rotate the rest counter-clockwise
    return out

print(spiral_order([[1, 2, 3], [4, 5, 6], [7, 8, 9]]))   # [1, 2, 3, 6, 9, 8, 7, 4, 5]`,
    }, { file: 'spiral' }),
  },
  // 10 ────────────────────────────────────────────────────────────
  {
    short: 'Simulation', title: 'Pattern 10 — simulation: update a state step by step', tag: 'scenario',
    scene: { nodes: [
      ...grid('a', 140, 110, [[0, 1, 0], [0, 1, 0], [0, 1, 0]], { '01': 'ok', 11: 'ok', 21: 'ok' }, 70),
      ...grid('b', 620, 110, [[0, 0, 0], [1, 1, 1], [0, 0, 0]], { 10: 'ok', 11: 'ok', 12: 'ok' }, 70),
      note('l', 440, 180, 'one tick →'), note('w', 420, 350, 'read the OLD board, write the NEW one')], edges: [], flows: [], h: 400 },
    facts: [['loop', 'while not finished: step()'], ['each step', 'read old state → compute new state'], ['trap', 'updating in place too early'], ['fixes', 'copy · two buffers · encode both']],
    body: [
      'Many problems say “apply this rule repeatedly”: a robot following commands, a clock ticking, a queue being served, cells living and dying (Conway’s Game of Life), money compounding, a ball bouncing. The code is a loop that applies **one step** to a **state** until a stop condition.',
      'The classic bug: updating the state **in place while still reading it**, so later cells see a mix of old and new values. Compute the new state from a copy (or two alternating buffers), or encode both old and new values in the same cell (e.g. 2 = “was alive, now dead”) and decode in a second pass.',
      'Keep the step function pure (old state in, new state out) and test it on tiny inputs — the loop around it is then trivial. Watch for cycles: if the same state can repeat, store seen states to detect it (like the happy-number problem).',
    ],
    code: code3({
      js: `
function lifeStep(board) {
  const R = board.length, C = board[0].length;
  const next = board.map((row) => [...row]);            // write into a copy
  for (let r = 0; r < R; r++) for (let c = 0; c < C; c++) {
    let live = 0;
    for (let dr = -1; dr <= 1; dr++) for (let dc = -1; dc <= 1; dc++) {
      if (!dr && !dc) continue;
      const nr = r + dr, nc = c + dc;
      if (nr >= 0 && nr < R && nc >= 0 && nc < C) live += board[nr][nc];   // read the old board
    }
    next[r][c] = live === 3 || (board[r][c] === 1 && live === 2) ? 1 : 0;
  }
  return next;
}
console.log(lifeStep([[0, 1, 0], [0, 1, 0], [0, 1, 0]]));   // [ [ 0, 0, 0 ], [ 1, 1, 1 ], [ 0, 0, 0 ] ]

// robot: G = go, L/R = turn; does it end at the start?
function robotReturns(cmds) {
  let x = 0, y = 0, d = 0;
  const D = [[0, 1], [1, 0], [0, -1], [-1, 0]];
  for (const ch of cmds) {
    if (ch === 'G') { x += D[d][0]; y += D[d][1]; }
    else d = (d + (ch === 'R' ? 1 : 3)) % 4;
  }
  return x === 0 && y === 0;
}
console.log(robotReturns('GLGLGLG'), robotReturns('GG'));   // true false`,
      ts: `
// compound interest, year by year, until the savings double
function yearsToDouble(start: number, rate: number): number {
  let money = start, years = 0;
  while (money < 2 * start) { money *= 1 + rate; years++; }
  return years;
}
console.log(yearsToDouble(1000, 0.07));   // 11`,
      py: `
def life_step(board):
    R, C = len(board), len(board[0])
    def live(r, c):
        return sum(board[r + dr][c + dc] for dr in (-1, 0, 1) for dc in (-1, 0, 1)
                   if (dr or dc) and 0 <= r + dr < R and 0 <= c + dc < C)
    return [[1 if live(r, c) == 3 or (board[r][c] and live(r, c) == 2) else 0 for c in range(C)] for r in range(R)]

print(life_step([[0, 1, 0], [0, 1, 0], [0, 1, 0]]))   # [[0, 0, 0], [1, 1, 1], [0, 0, 0]]`,
    }, { file: 'simulation' }),
  },
  // 11 ────────────────────────────────────────────────────────────
  {
    short: 'Invariants', title: 'Getting loops right: invariants, boundaries and off-by-one', tag: 'internals',
    scene: { nodes: [
      ...arr([7, 3, 9, 4, 1], { id: 'a', x: 230, y: 100, gap: 110, states: { 0: 'ok', 1: 'ok', 2: 'ok' } }).nodes,
      note('inv', 340, 240, 'invariant: best = max of a[0..i)'), note('ptr', 560, 175, 'i = 3 → next to look at'),
      K('chk', 470, 340, 'start · keep · finish', { sub: 'true before the loop, kept by each pass, gives the answer at the end' })], edges: [], flows: [], h: 400 },
    facts: [['invariant', 'what is true before every pass'], ['fencepost', 'n posts, n − 1 gaps'], ['half-open', '[lo, hi): hi − lo items'], ['test sizes', '0, 1, 2 and the boundary values']],
    body: [
      'An **[[invariant]]** is a sentence that is true at the start of every pass. For “find the max”: *`best` is the largest of the items before index `i`*. Check three things: it is true before the first pass (`best = a[0]`, `i = 1`); each pass keeps it true (compare `a[i]`, then `i++`); when the loop ends (`i = n`) the invariant *is* the answer. This is how you convince an interviewer — and yourself — that the loop is correct.',
      '**Off-by-one** bugs come from mixing conventions. Pick **half-open** ranges `[lo, hi)` (start included, end excluded) and stay with them: the size is `hi − lo`, empty is `lo === hi`, and you loop with `<`. The **fencepost** rule: n posts need n − 1 gaps — so “print commas between items” runs one time fewer than the items.',
      'Before submitting, run the loop in your head on sizes **0, 1 and 2**, and on the boundaries (first item, last item, all equal, negative numbers). Most loop bugs show up there.',
    ],
    code: code3({
      js: `
function maxOf(a) {
  if (a.length === 0) return undefined;
  let best = a[0];                 // invariant: best = max(a[0..i))   — true for i = 1
  for (let i = 1; i < a.length; i++) {
    if (a[i] > best) best = a[i];  // keeps it true for i + 1
  }
  return best;                     // i = n → best = max(a[0..n))
}
console.log(maxOf([7, 3, 9, 4, 1]), maxOf([5]), maxOf([]));   // 9 5 undefined

// fencepost: separators between items, not after each
const items = ['a', 'b', 'c'];
let s = '';
for (let i = 0; i < items.length; i++) s += (i > 0 ? ', ' : '') + items[i];
console.log(s, items.length - 1);   // a, b, c 2

// half-open slices join without gaps or overlaps
const xs = [0, 1, 2, 3, 4, 5];
console.log(xs.slice(0, 3), xs.slice(3, 6));   // [ 0, 1, 2 ] [ 3, 4, 5 ]`,
      ts: `
// count of integers in a closed range vs a half-open one
const closed = (lo: number, hi: number): number => hi - lo + 1;   // [lo, hi]
const halfOpen = (lo: number, hi: number): number => hi - lo;     // [lo, hi)
console.log(closed(3, 7), halfOpen(3, 7));   // 5 4`,
      py: `
def max_of(a):
    best = a[0]          # invariant: best == max(a[:i])
    for i in range(1, len(a)):
        if a[i] > best:
            best = a[i]
    return best

print(max_of([7, 3, 9, 4, 1]), ", ".join(["a", "b", "c"]), len(range(3, 7)))   # 9 a, b, c 4`,
    }, { file: 'invariants' }),
    callout: { kind: 'tip', title: 'Say the invariant out loud', text: 'In interviews, stating “at the start of each pass, X is true” before coding makes the loop easier to write and shows you understand why it works.' },
  },
  // 12 ────────────────────────────────────────────────────────────
  {
    short: 'Recursion ↔ loops', title: 'Recursion and loops: turning one into the other', tag: 'concept',
    scene: { nodes: [
      K('rec', 220, 110, 'sum(xs) = xs[0] + sum(rest)', { sub: 'recursion: the call stack remembers' }),
      K('loop', 220, 290, 'while (stack.length) …', { sub: 'iteration: your own stack remembers' }),
      C('s1', 680, 80, '[1, [2, [3]]]'), C('s2', 680, 170, '[2, [3]]'), C('s3', 680, 260, '[3]', { state: 'active' }), note('lim', 700, 350, 'deep input → stack overflow (~10k frames)')],
      edges: [e('rec', 'loop', 'same work'), e('s1', 's2'), e('s2', 's3')], flows: [], h: 400 },
    facts: [['recursion', 'function calls itself'], ['base case', 'stops the calls'], ['limit', 'JS ~10k frames · Python 1000'], ['convert', 'loop + explicit stack/queue']],
    body: [
      '**[[recursion|Recursion]]** — a function calling itself on a smaller input — is another way to repeat work. Every recursive function has a **[[base-case|base case]]** that stops it and a step that moves toward it. It shines on nested or branching data (trees, nested arrays, file systems, subsets).',
      'Every recursion can be written as a loop. **Linear** recursion (one call per step: factorial, sum of a list) becomes a simple loop with an accumulator. **Branching** recursion (trees, nested arrays, DFS) becomes a loop with an **explicit stack** — you push what still needs visiting instead of letting the call stack remember it. Use a **queue** instead of a stack and you get breadth-first order.',
      'Why convert? Call stacks are small (JavaScript ≈ 10,000 frames, Python’s default limit is 1,000), so deep inputs crash recursive code with *Maximum call stack size exceeded* / *RecursionError*. Loops use heap memory, which is much larger.',
    ],
    code: code3({
      js: `
const factRec = (n) => (n <= 1 ? 1 : n * factRec(n - 1));
function factLoop(n) { let p = 1; for (let k = 2; k <= n; k++) p *= k; return p; }
console.log(factRec(10), factLoop(10));   // 3628800 3628800

// nested sum: recursive vs explicit stack
const nestedSumRec = (xs) => xs.reduce((s, x) => s + (Array.isArray(x) ? nestedSumRec(x) : x), 0);
function nestedSumLoop(xs) {
  let total = 0;
  const stack = [xs];
  while (stack.length) {
    for (const x of stack.pop()) Array.isArray(x) ? stack.push(x) : (total += x);
  }
  return total;
}
console.log(nestedSumRec([1, [2, [3, [4]]]]), nestedSumLoop([1, [2, [3, [4]]]]));   // 10 10

// very deep nesting: recursion crashes, the loop does not
let deep = [1];
for (let i = 0; i < 100000; i++) deep = [deep];
try { nestedSumRec(deep); } catch (e) { console.log(e.name); }   // RangeError
console.log(nestedSumLoop(deep));   // 1`,
      ts: `
// tree depth with a queue (breadth-first): one level per outer pass
type Tree = { val: number; kids: Tree[] };
function depth(root: Tree): number {
  let level = 0, queue: Tree[] = [root];
  while (queue.length) { level++; queue = queue.flatMap((t) => t.kids); }
  return level;
}
console.log(depth({ val: 1, kids: [{ val: 2, kids: [{ val: 3, kids: [] }] }, { val: 4, kids: [] }] }));   // 3`,
      py: `
import sys

def nested_sum(xs):
    total, stack = 0, [xs]
    while stack:
        for x in stack.pop():
            if isinstance(x, list):
                stack.append(x)
            else:
                total += x
    return total

print(nested_sum([1, [2, [3, [4]]]]), sys.getrecursionlimit())   # 10 1000`,
    }, { file: 'recursionVsLoops' }),
  },
  // 13 ────────────────────────────────────────────────────────────
  {
    short: 'Pattern sheet', title: 'The loop pattern sheet: recognise the shape, write the loop', tag: 'internals',
    scene: { zones: [z('k', 40, 40, 880, 360, 'question → pattern', 'build')], nodes: [
      K('p1', 250, 100, 'total / product / count → accumulator'), K('p2', 700, 100, 'how many of each → counter map'),
      K('p3', 250, 180, 'biggest / smallest / where → running best'), K('p4', 700, 180, 'any / all / first → early exit'),
      K('p5', 250, 260, 'rises / runs / streaks → previous item'), K('p6', 700, 260, 'depends on both sides → two passes'),
      K('p7', 250, 340, 'board / image / shape → grid loops'), K('p8', 700, 340, 'repeat a rule → simulation')], edges: [], flows: [], h: 430 },
    facts: [['first ask', 'what does each pass add?'], ['then ask', 'what is true before each pass?'], ['then', 'test 0, 1, 2 and edges'], ['finally', 'count passes → Big-O']],
    body: [
      `<table class="t"><tr><th>Question sounds like…</th><th>Pattern</th><th>Typical cost</th></tr>
<tr><td>total, average, product, join</td><td>accumulator</td><td>O(n)</td></tr>
<tr><td>how many of each, most common, anagram, duplicates</td><td>counter / frequency map</td><td>O(n) time, O(k) space</td></tr>
<tr><td>largest, cheapest, longest, closest, second best</td><td>running best (+ index)</td><td>O(n)</td></tr>
<tr><td>is there any…, are all…, first index of…</td><td>flag / early exit</td><td>O(n) worst, often less</td></tr>
<tr><td>increases, changes, longest run, compress</td><td>compare with previous / streak</td><td>O(n)</td></tr>
<tr><td>answer at i needs left and right</td><td>two passes · prefix/suffix</td><td>O(n)</td></tr>
<tr><td>shapes, tables, triangles</td><td>nested loops + formula per row</td><td>O(rows · cols)</td></tr>
<tr><td>matrix, board, image, neighbours</td><td>grid loops + direction array</td><td>O(rows · cols)</td></tr>
<tr><td>spiral, rings, rotate</td><td>shrinking boundaries</td><td>O(rows · cols)</td></tr>
<tr><td>apply the rule until…</td><td>simulation (old → new state)</td><td>O(steps · state)</td></tr>
<tr><td>nested / tree-shaped data</td><td>recursion or loop + stack/queue</td><td>O(total items)</td></tr></table>`,
      'These shapes combine: a counter inside a sliding window, a running best over prefix sums, a grid simulation with early exit. The **Logic Building Arsenal** chapter builds on exactly these patterns — two pointers, sliding window, hashing, prefix sums, stacks, recursion and greedy choices.',
      'The **Practice** tab has 16 problems covering every pattern here: shapes, Pascal’s triangle, spirals, matrices, two passes, streaks and the Game of Life.',
    ],
    code: code3({
      js: `
// one pass, four patterns at once: accumulator, counter, running best, streak
const temps = [21, 23, 23, 25, 19, 20, 24];
let sum = 0, warmDays = 0, hottest = -Infinity, run = 1, bestRun = 1;
for (let i = 0; i < temps.length; i++) {
  sum += temps[i];
  if (temps[i] >= 23) warmDays++;
  hottest = Math.max(hottest, temps[i]);
  if (i > 0) { run = temps[i] >= temps[i - 1] ? run + 1 : 1; bestRun = Math.max(bestRun, run); }
}
console.log((sum / temps.length).toFixed(1), warmDays, hottest, bestRun);   // 22.1 4 25 4`,
      ts: `
const temps: number[] = [21, 23, 23, 25, 19, 20, 24];
const avg: number = temps.reduce((s, t) => s + t, 0) / temps.length;
console.log(Math.round(avg * 10) / 10);   // 22.1`,
      py: `
temps = [21, 23, 23, 25, 19, 20, 24]
print(round(sum(temps) / len(temps), 1), sum(t >= 23 for t in temps), max(temps))   # 22.1 4 25`,
    }, { file: 'patternSheet' }),
  },
];
