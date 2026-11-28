// Practice problems for "Loop Patterns": shapes, Pascal, grids, spirals, two passes, streaks, simulation.
import { code3 } from '../engine/build.js';

export default [
  {
    title: 'Centered pyramid', lvl: 'E', pattern: 'Pattern printing', source: 'Classic',
    prompt: 'Return the rows of a centred star pyramid of height `n` as an array of strings. Row i (1-based) has `n − i` leading spaces and `2i − 1` stars, with no trailing spaces.',
    examples: [{ in: 'n = 3', out: '["  *", " ***", "*****"]' }],
    constraints: ['0 ≤ n ≤ 50'],
    hints: ['Write the rows for n = 3 and count spaces and stars per row.', 'Use repeat / string multiplication.'],
    approach: ['For `i = 1..n`: `" ".repeat(n − i) + "*".repeat(2i − 1)`.'],
    code: code3({
      js: `
function pyramid(n) {
  const rows = [];
  for (let i = 1; i <= n; i++) rows.push(' '.repeat(n - i) + '*'.repeat(2 * i - 1));
  return rows;
}`,
      ts: `
// with explicit inner loops
function pyramid(n: number): string[] {
  const rows: string[] = [];
  for (let i = 1; i <= n; i++) {
    let row = '';
    for (let s = 0; s < n - i; s++) row += ' ';
    for (let k = 0; k < 2 * i - 1; k++) row += '*';
    rows.push(row);
  }
  return rows;
}`,
      py: `
def pyramid(n):
    return [" " * (n - i) + "*" * (2 * i - 1) for i in range(1, n + 1)]`,
    }, { file: 'pyramid' }),
    time: 'O(n²) characters', space: 'O(n²)',
    test: { fn: 'pyramid', starter: 'function pyramid(n) {\n  \n}\n', cases: [[[1], ['*']], [[3], ['  *', ' ***', '*****']], [[0], []], [[4], ['   *', '  ***', ' *****', '*******']]] },
  },
  {
    title: 'Diamond', lvl: 'E', pattern: 'Pattern printing (mirror)', source: 'Classic',
    prompt: 'Return the rows of a star diamond whose widest row has `2n − 1` stars (so `2n − 1` rows in total), with no trailing spaces.',
    examples: [{ in: 'n = 2', out: '[" *", "***", " *"]' }, { in: 'n = 3', out: '["  *", " ***", "*****", " ***", "  *"]' }],
    constraints: ['1 ≤ n ≤ 50'],
    hints: ['Top half is the pyramid.', 'Bottom half is the pyramid’s rows (without the middle) in reverse — or let the row index run back down.'],
    approach: ['Loop `k` from `−(n−1)` to `n−1`; the row has width index `i = n − |k|`: `n − i` spaces and `2i − 1` stars. Or build the pyramid and append its reversed top part.'],
    code: code3({
      js: `
function diamond(n) {
  const rows = [];
  for (let k = -(n - 1); k <= n - 1; k++) {
    const i = n - Math.abs(k);
    rows.push(' '.repeat(n - i) + '*'.repeat(2 * i - 1));
  }
  return rows;
}`,
      ts: `
function diamond(n: number): string[] {
  const top = Array.from({ length: n }, (_, k) => ' '.repeat(n - k - 1) + '*'.repeat(2 * k + 1));
  return [...top, ...top.slice(0, -1).reverse()];
}`,
      py: `
def diamond(n):
    top = [" " * (n - i) + "*" * (2 * i - 1) for i in range(1, n + 1)]
    return top + top[-2::-1]`,
    }, { file: 'diamond' }),
    time: 'O(n²) characters', space: 'O(n²)',
    test: { fn: 'diamond', starter: 'function diamond(n) {\n  \n}\n', cases: [[[1], ['*']], [[2], [' *', '***', ' *']], [[3], ['  *', ' ***', '*****', ' ***', '  *']]] },
  },
  {
    title: 'Floyd’s triangle', lvl: 'E', pattern: 'Nested loop + running counter', source: 'Classic',
    prompt: 'Return Floyd’s triangle with `n` rows: row i contains i consecutive numbers, continuing from the previous row.',
    examples: [{ in: 'n = 4', out: '[[1], [2, 3], [4, 5, 6], [7, 8, 9, 10]]' }],
    constraints: ['0 ≤ n ≤ 100'],
    hints: ['Keep one counter outside both loops.'],
    approach: ['Counter `k = 1`. For each row i, push i values `k++`. Row i starts at `i(i−1)/2 + 1` if you prefer a formula.'],
    code: code3({
      js: `
function floydTriangle(n) {
  const rows = [];
  let k = 1;
  for (let i = 1; i <= n; i++) {
    const row = [];
    for (let j = 0; j < i; j++) row.push(k++);
    rows.push(row);
  }
  return rows;
}`,
      ts: `
const floydTriangle = (n: number): number[][] =>
  Array.from({ length: n }, (_, r) => Array.from({ length: r + 1 }, (_, j) => (r * (r + 1)) / 2 + j + 1));`,
      py: `
def floyd_triangle(n):
    rows, k = [], 1
    for i in range(1, n + 1):
        rows.append(list(range(k, k + i)))
        k += i
    return rows`,
    }, { file: 'floydTriangle' }),
    time: 'O(n²)', space: 'O(n²)',
    test: { fn: 'floydTriangle', starter: 'function floydTriangle(n) {\n  \n}\n', cases: [[[4], [[1], [2, 3], [4, 5, 6], [7, 8, 9, 10]]], [[1], [[1]]], [[0], []]] },
  },
  {
    title: 'Pascal’s triangle', lvl: 'E', pattern: 'Each row from the previous row', source: 'LeetCode 118',
    prompt: 'Return the first `numRows` rows of Pascal’s triangle. Each number is the sum of the two numbers above it; edges are 1.',
    examples: [{ in: 'numRows = 5', out: '[[1],[1,1],[1,2,1],[1,3,3,1],[1,4,6,4,1]]' }],
    constraints: ['1 ≤ numRows ≤ 30'],
    hints: ['Row r has r + 1 numbers; first and last are 1.', 'Inside: `row[j] = prev[j − 1] + prev[j]`.'],
    approach: ['Build row by row from the previous one. Each row is a new array whose middle values add pairs of neighbours from the row above.'],
    code: code3({
      js: `
function generate(numRows) {
  const rows = [];
  for (let r = 0; r < numRows; r++) {
    const row = new Array(r + 1).fill(1);
    for (let j = 1; j < r; j++) row[j] = rows[r - 1][j - 1] + rows[r - 1][j];
    rows.push(row);
  }
  return rows;
}`,
      ts: `
// each row = previous row shifted and added to itself
function generate(numRows: number): number[][] {
  const rows: number[][] = [[1]];
  while (rows.length < numRows) {
    const prev = rows[rows.length - 1];
    rows.push([...prev, 0].map((x, j) => x + (j > 0 ? prev[j - 1] : 0)));
  }
  return rows.slice(0, numRows);
}`,
      py: `
def generate(num_rows):
    rows = []
    for r in range(num_rows):
        row = [1] * (r + 1)
        for j in range(1, r):
            row[j] = rows[r - 1][j - 1] + rows[r - 1][j]
        rows.append(row)
    return rows`,
    }, { file: 'generate' }),
    time: 'O(n²)', space: 'O(n²)',
    test: { fn: 'generate', starter: 'function generate(numRows) {\n  \n}\n', cases: [[[1], [[1]]], [[2], [[1], [1, 1]]], [[5], [[1], [1, 1], [1, 2, 1], [1, 3, 3, 1], [1, 4, 6, 4, 1]]]] },
  },
  {
    title: 'Pascal’s triangle row k in O(k) memory', lvl: 'E', pattern: 'In-place update, right to left', source: 'LeetCode 119',
    prompt: 'Return row `rowIndex` (0-based) of Pascal’s triangle using only one array of size `rowIndex + 1`.',
    examples: [{ in: 'rowIndex = 3', out: '[1, 3, 3, 1]' }, { in: 'rowIndex = 0', out: '[1]' }],
    constraints: ['0 ≤ rowIndex ≤ 33'],
    hints: ['Update one array in place for each new row.', 'Go from right to left so you never overwrite a value you still need.'],
    approach: ['Start `row = [1]`. For each new row, append 1 and update `row[j] += row[j − 1]` for `j` from the end down to 1. Going right-to-left reads the old `row[j−1]` before it is changed — the in-place version of the “read old, write new” rule.'],
    code: code3({
      js: `
function getRow(rowIndex) {
  const row = [1];
  for (let r = 1; r <= rowIndex; r++) {
    row.push(1);
    for (let j = r - 1; j >= 1; j--) row[j] += row[j - 1];
  }
  return row;
}`,
      ts: `
// formula: C(k, j+1) = C(k, j) · (k − j) / (j + 1)
function getRow(k: number): number[] {
  const row = [1];
  for (let j = 0; j < k; j++) row.push((row[j] * (k - j)) / (j + 1));
  return row;
}`,
      py: `
def get_row(row_index):
    row = [1]
    for r in range(1, row_index + 1):
        row.append(1)
        for j in range(r - 1, 0, -1):
            row[j] += row[j - 1]
    return row`,
    }, { file: 'getRow' }),
    time: 'O(k²)', space: 'O(k)',
    test: { fn: 'getRow', starter: 'function getRow(rowIndex) {\n  \n}\n', cases: [[[0], [1]], [[1], [1, 1]], [[3], [1, 3, 3, 1]], [[6], [1, 6, 15, 20, 15, 6, 1]]] },
  },
  {
    title: 'Spiral matrix', lvl: 'M', pattern: 'Shrinking boundaries', source: 'LeetCode 54',
    prompt: 'Return all elements of the `m × n` matrix in spiral order (clockwise, starting top-left).',
    examples: [{ in: '[[1,2,3],[4,5,6],[7,8,9]]', out: '[1,2,3,6,9,8,7,4,5]' }, { in: '[[1,2,3,4],[5,6,7,8],[9,10,11,12]]', out: '[1,2,3,4,8,12,11,10,9,5,6,7]' }],
    constraints: ['1 ≤ m, n ≤ 10'],
    hints: ['Keep top, bottom, left, right walls.', 'After walking the top row and right column, check the walls have not crossed before walking back.'],
    approach: ['Walk top row → `top++`, right column → `right--`, then (if rows remain) bottom row backwards → `bottom--`, then (if columns remain) left column upwards → `left++`. Repeat while `top <= bottom && left <= right`.'],
    code: code3({
      js: `
function spiralOrder(matrix) {
  const out = [];
  let top = 0, bottom = matrix.length - 1, left = 0, right = matrix[0].length - 1;
  while (top <= bottom && left <= right) {
    for (let c = left; c <= right; c++) out.push(matrix[top][c]);
    top++;
    for (let r = top; r <= bottom; r++) out.push(matrix[r][right]);
    right--;
    if (top <= bottom) { for (let c = right; c >= left; c--) out.push(matrix[bottom][c]); bottom--; }
    if (left <= right) { for (let r = bottom; r >= top; r--) out.push(matrix[r][left]); left++; }
  }
  return out;
}`,
      ts: `
// turn right when the next cell is outside or already visited
function spiralOrder(m: number[][]): number[] {
  const R = m.length, C = m[0].length, D = [[0, 1], [1, 0], [0, -1], [-1, 0]];
  const seen = m.map((row) => row.map(() => false)), out: number[] = [];
  let r = 0, c = 0, d = 0;
  for (let k = 0; k < R * C; k++) {
    out.push(m[r][c]); seen[r][c] = true;
    const nr = r + D[d][0], nc = c + D[d][1];
    if (nr < 0 || nr >= R || nc < 0 || nc >= C || seen[nr][nc]) d = (d + 1) % 4;
    r += D[d][0]; c += D[d][1];
  }
  return out;
}`,
      py: `
def spiral_order(matrix):
    out = []
    top, bottom, left, right = 0, len(matrix) - 1, 0, len(matrix[0]) - 1
    while top <= bottom and left <= right:
        out += [matrix[top][c] for c in range(left, right + 1)]
        top += 1
        out += [matrix[r][right] for r in range(top, bottom + 1)]
        right -= 1
        if top <= bottom:
            out += [matrix[bottom][c] for c in range(right, left - 1, -1)]
            bottom -= 1
        if left <= right:
            out += [matrix[r][left] for r in range(bottom, top - 1, -1)]
            left += 1
    return out`,
    }, { file: 'spiralOrder' }),
    time: 'O(m · n)', space: 'O(1) besides output',
    test: { fn: 'spiralOrder', starter: 'function spiralOrder(matrix) {\n  \n}\n', cases: [[[[[1, 2, 3], [4, 5, 6], [7, 8, 9]]], [1, 2, 3, 6, 9, 8, 7, 4, 5]], [[[[1, 2, 3, 4], [5, 6, 7, 8], [9, 10, 11, 12]]], [1, 2, 3, 4, 8, 12, 11, 10, 9, 5, 6, 7]], [[[[1], [2], [3]]], [1, 2, 3]], [[[[1, 2, 3]]], [1, 2, 3]], [[[[7]]], [7]]] },
    follow: [['Fill an n × n matrix with 1..n² in spiral order (LeetCode 59)?', 'Same walls, but write `k++` into each cell instead of reading — see the next problem.']],
  },
  {
    title: 'Spiral matrix II (fill)', lvl: 'M', pattern: 'Shrinking boundaries', source: 'LeetCode 59',
    prompt: 'Return an `n × n` matrix filled with `1..n²` in clockwise spiral order.',
    examples: [{ in: 'n = 3', out: '[[1,2,3],[8,9,4],[7,6,5]]' }],
    constraints: ['1 ≤ n ≤ 20'],
    hints: ['Create an n × n matrix of zeros first (each row a new array).', 'Reuse the four-walls loop and write a counter.'],
    approach: ['Same boundaries as Spiral Matrix; write `k++` into each visited cell. For a square matrix the two crossing checks still matter at the centre when n is odd.'],
    code: code3({
      js: `
function generateMatrix(n) {
  const m = Array.from({ length: n }, () => new Array(n).fill(0));
  let top = 0, bottom = n - 1, left = 0, right = n - 1, k = 1;
  while (top <= bottom && left <= right) {
    for (let c = left; c <= right; c++) m[top][c] = k++;
    top++;
    for (let r = top; r <= bottom; r++) m[r][right] = k++;
    right--;
    if (top <= bottom) { for (let c = right; c >= left; c--) m[bottom][c] = k++; bottom--; }
    if (left <= right) { for (let r = bottom; r >= top; r--) m[r][left] = k++; left++; }
  }
  return m;
}`,
      ts: `
function generateMatrix(n: number): number[][] {
  const m: number[][] = Array.from({ length: n }, () => new Array<number>(n).fill(0));
  const D = [[0, 1], [1, 0], [0, -1], [-1, 0]];
  let r = 0, c = 0, d = 0;
  for (let k = 1; k <= n * n; k++) {
    m[r][c] = k;
    const nr = r + D[d][0], nc = c + D[d][1];
    if (nr < 0 || nr >= n || nc < 0 || nc >= n || m[nr][nc] !== 0) d = (d + 1) % 4;
    r += D[d][0]; c += D[d][1];
  }
  return m;
}`,
      py: `
def generate_matrix(n):
    m = [[0] * n for _ in range(n)]           # not [[0] * n] * n — that repeats one row!
    r = c = d = 0
    D = ((0, 1), (1, 0), (0, -1), (-1, 0))
    for k in range(1, n * n + 1):
        m[r][c] = k
        nr, nc = r + D[d][0], c + D[d][1]
        if not (0 <= nr < n and 0 <= nc < n) or m[nr][nc]:
            d = (d + 1) % 4
        r, c = r + D[d][0], c + D[d][1]
    return m`,
    }, { file: 'generateMatrix' }),
    time: 'O(n²)', space: 'O(n²) output',
    test: { fn: 'generateMatrix', starter: 'function generateMatrix(n) {\n  \n}\n', cases: [[[1], [[1]]], [[2], [[1, 2], [4, 3]]], [[3], [[1, 2, 3], [8, 9, 4], [7, 6, 5]]], [[4], [[1, 2, 3, 4], [12, 13, 14, 5], [11, 16, 15, 6], [10, 9, 8, 7]]]] },
  },
  {
    title: 'Matrix diagonal sum', lvl: 'E', pattern: 'Grid diagonals', source: 'LeetCode 1572',
    prompt: 'Return the sum of the primary and secondary diagonals of a square matrix, counting the centre only once.',
    examples: [{ in: '[[1,2,3],[4,5,6],[7,8,9]]', out: '25' }, { in: '[[5]]', out: '5' }],
    constraints: ['1 ≤ n ≤ 100'],
    hints: ['Primary: `m[i][i]`. Secondary: `m[i][n − 1 − i]`.', 'When n is odd, both diagonals hit the centre.'],
    approach: ['One loop over i adding both diagonal cells; subtract the centre once if n is odd. O(n), not O(n²).'],
    code: code3({
      js: `
function diagonalSum(mat) {
  const n = mat.length;
  let sum = 0;
  for (let i = 0; i < n; i++) sum += mat[i][i] + mat[i][n - 1 - i];
  return n % 2 ? sum - mat[n >> 1][n >> 1] : sum;
}`,
      ts: `
// skip the double count inside the loop instead
function diagonalSum(mat: number[][]): number {
  const n = mat.length;
  let sum = 0;
  for (let i = 0; i < n; i++) { sum += mat[i][i]; if (i !== n - 1 - i) sum += mat[i][n - 1 - i]; }
  return sum;
}`,
      py: `
def diagonal_sum(mat):
    n = len(mat)
    total = sum(mat[i][i] + mat[i][n - 1 - i] for i in range(n))
    return total - mat[n // 2][n // 2] if n % 2 else total`,
    }, { file: 'diagonalSum' }),
    time: 'O(n)', space: 'O(1)',
    test: { fn: 'diagonalSum', starter: 'function diagonalSum(mat) {\n  \n}\n', cases: [[[[[1, 2, 3], [4, 5, 6], [7, 8, 9]]], 25], [[[[1, 1, 1, 1], [1, 1, 1, 1], [1, 1, 1, 1], [1, 1, 1, 1]]], 8], [[[[5]]], 5], [[[[1, 2], [3, 4]]], 10]] },
  },
  {
    title: 'Transpose a matrix', lvl: 'E', pattern: 'Swap loop order', source: 'LeetCode 867',
    prompt: 'Return the transpose of `matrix` (rows become columns). The matrix may be rectangular.',
    examples: [{ in: '[[1,2,3],[4,5,6]]', out: '[[1,4],[2,5],[3,6]]' }],
    constraints: ['1 ≤ m, n ≤ 1000'],
    hints: ['The result has `cols` rows and `rows` columns.', '`out[c][r] = matrix[r][c]`.'],
    approach: ['Create a `cols × rows` result and copy each cell to its swapped position. Python: `[list(r) for r in zip(*matrix)]`.'],
    code: code3({
      js: `
function transpose(matrix) {
  const R = matrix.length, C = matrix[0].length;
  const out = Array.from({ length: C }, () => new Array(R));
  for (let r = 0; r < R; r++) for (let c = 0; c < C; c++) out[c][r] = matrix[r][c];
  return out;
}`,
      ts: `
const transpose = (m: number[][]): number[][] => m[0].map((_, c) => m.map((row) => row[c]));`,
      py: `
def transpose(matrix):
    return [list(col) for col in zip(*matrix)]`,
    }, { file: 'transpose' }),
    time: 'O(m · n)', space: 'O(m · n)',
    test: { fn: 'transpose', starter: 'function transpose(matrix) {\n  \n}\n', cases: [[[[[1, 2, 3], [4, 5, 6]]], [[1, 4], [2, 5], [3, 6]]], [[[[1, 2, 3], [4, 5, 6], [7, 8, 9]]], [[1, 4, 7], [2, 5, 8], [3, 6, 9]]], [[[[1]]], [[1]]], [[[[1], [2]]], [[1, 2]]]] },
  },
  {
    title: 'Product of array except self', lvl: 'M', pattern: 'Two passes (prefix × suffix)', source: 'LeetCode 238',
    prompt: 'Return `out` where `out[i]` is the product of all elements except `nums[i]`, in O(n) time **without division**.',
    examples: [{ in: '[1, 2, 3, 4]', out: '[24, 12, 8, 6]' }, { in: '[-1, 1, 0, -3, 3]', out: '[0, 0, 9, 0, 0]' }],
    constraints: ['2 ≤ n ≤ 10⁵'],
    hints: ['out[i] = (product of everything left of i) × (product of everything right of i).', 'Fill left products in one pass, multiply in right products in a backward pass.'],
    approach: ['Pass 1 (left → right): `out[i] = left`, then `left *= nums[i]`. Pass 2 (right → left): `out[i] *= right`, then `right *= nums[i]`. O(n) time, O(1) extra space besides the output. Division would fail with zeros.'],
    dry: ['[1,2,3,4]: lefts [1,1,2,6]; rights [24,12,4,1]; multiply → [24,12,8,6]'],
    code: code3({
      js: `
function productExceptSelf(nums) {
  const n = nums.length, out = new Array(n);
  let left = 1;
  for (let i = 0; i < n; i++) { out[i] = left; left *= nums[i]; }
  let right = 1;
  for (let i = n - 1; i >= 0; i--) { out[i] *= right; right *= nums[i]; }
  return out;
}`,
      ts: `
// explicit prefix and suffix arrays — easier to see, O(n) extra memory
function productExceptSelf(nums: number[]): number[] {
  const n = nums.length, pre = new Array<number>(n).fill(1), suf = new Array<number>(n).fill(1);
  for (let i = 1; i < n; i++) pre[i] = pre[i - 1] * nums[i - 1];
  for (let i = n - 2; i >= 0; i--) suf[i] = suf[i + 1] * nums[i + 1];
  return nums.map((_, i) => pre[i] * suf[i]);
}`,
      py: `
def product_except_self(nums):
    n = len(nums)
    out, left = [1] * n, 1
    for i in range(n):
        out[i], left = left, left * nums[i]
    right = 1
    for i in range(n - 1, -1, -1):
        out[i] *= right
        right *= nums[i]
    return out`,
    }, { file: 'productExceptSelf' }),
    time: 'O(n)', space: 'O(1) extra',
    test: { fn: 'productExceptSelf', starter: 'function productExceptSelf(nums) {\n  \n}\n', cases: [[[[1, 2, 3, 4]], [24, 12, 8, 6]], [[[-1, 1, 0, -3, 3]], [0, 0, 9, 0, 0]], [[[2, 3]], [3, 2]], [[[0, 0]], [0, 0]], [[[5, 1, 1]], [1, 5, 5]]] },
  },
  {
    title: 'Max consecutive ones', lvl: 'E', pattern: 'Streak', source: 'LeetCode 485',
    prompt: 'Return the maximum number of consecutive 1s in the binary array `nums`.',
    examples: [{ in: '[1,1,0,1,1,1]', out: '3' }],
    constraints: ['1 ≤ n ≤ 10⁵'],
    hints: ['Grow a run on 1, reset it on 0, and keep the best.'],
    approach: ['`run = x === 1 ? run + 1 : 0; best = max(best, run)` in one pass.'],
    code: code3({
      js: `
function findMaxConsecutiveOnes(nums) {
  let run = 0, best = 0;
  for (const x of nums) {
    run = x === 1 ? run + 1 : 0;
    if (run > best) best = run;
  }
  return best;
}`,
      ts: `
const findMaxConsecutiveOnes = (nums: number[]): number => Math.max(0, ...nums.join('').split('0').map((s) => s.length));`,
      py: `
from itertools import groupby

def find_max_consecutive_ones(nums):
    return max((len(list(g)) for k, g in groupby(nums) if k == 1), default=0)`,
    }, { file: 'findMaxConsecutiveOnes' }),
    time: 'O(n)', space: 'O(1)',
    test: { fn: 'findMaxConsecutiveOnes', starter: 'function findMaxConsecutiveOnes(nums) {\n  \n}\n', cases: [[[[1, 1, 0, 1, 1, 1]], 3], [[[1, 0, 1, 1, 0, 1]], 2], [[[0, 0]], 0], [[[1]], 1]] },
  },
  {
    title: 'Longest continuous increasing run', lvl: 'E', pattern: 'Compare with previous', source: 'LeetCode 674',
    prompt: 'Return the length of the longest strictly increasing contiguous stretch of `nums`.',
    examples: [{ in: '[1,3,5,4,7]', out: '3', why: '[1,3,5]' }, { in: '[2,2,2,2]', out: '1' }],
    constraints: ['1 ≤ n ≤ 10⁴'],
    hints: ['Compare `nums[i]` with `nums[i − 1]`.'],
    approach: ['Start `run = best = 1`; for i ≥ 1, `run = nums[i] > nums[i−1] ? run + 1 : 1`, track the best.'],
    code: code3({
      js: `
function findLengthOfLCIS(nums) {
  let run = 1, best = 1;
  for (let i = 1; i < nums.length; i++) {
    run = nums[i] > nums[i - 1] ? run + 1 : 1;
    best = Math.max(best, run);
  }
  return best;
}`,
      ts: `
// remember where the current run started
function findLengthOfLCIS(nums: number[]): number {
  let start = 0, best = 0;
  for (let i = 0; i < nums.length; i++) {
    if (i > 0 && nums[i] <= nums[i - 1]) start = i;
    best = Math.max(best, i - start + 1);
  }
  return best;
}`,
      py: `
def find_length_of_lcis(nums):
    run = best = 1
    for a, b in zip(nums, nums[1:]):
        run = run + 1 if b > a else 1
        best = max(best, run)
    return best`,
    }, { file: 'findLengthOfLCIS' }),
    time: 'O(n)', space: 'O(1)',
    test: { fn: 'findLengthOfLCIS', starter: 'function findLengthOfLCIS(nums) {\n  \n}\n', cases: [[[[1, 3, 5, 4, 7]], 3], [[[2, 2, 2, 2]], 1], [[[1, 2, 3, 4]], 4], [[[5]], 1], [[[3, 1, 2, 3, 0, 9]], 3]] },
  },
  {
    title: 'Third distinct maximum', lvl: 'E', pattern: 'Running best (top 3)', source: 'LeetCode 414',
    prompt: 'Return the third **distinct** maximum of `nums`. If it does not exist, return the maximum.',
    examples: [{ in: '[3,2,1]', out: '1' }, { in: '[1,2]', out: '2' }, { in: '[2,2,3,1]', out: '1' }],
    constraints: ['1 ≤ n ≤ 10⁴, values may be negative'],
    hints: ['Keep three slots: first, second, third. Skip values equal to one already held.', 'Shift down when a bigger value arrives.'],
    approach: ['One pass with `a > b > c` (start at `-Infinity`). Ignore duplicates of a, b or c. If x > a shift all down; else if x > b shift b, c; else if x > c set c. Answer: c if it was set, else a.'],
    code: code3({
      js: `
function thirdMax(nums) {
  let a = -Infinity, b = -Infinity, c = -Infinity;
  for (const x of nums) {
    if (x === a || x === b || x === c) continue;
    if (x > a) [a, b, c] = [x, a, b];
    else if (x > b) [b, c] = [x, b];
    else if (x > c) c = x;
  }
  return c === -Infinity ? a : c;
}`,
      ts: `
const thirdMax = (nums: number[]): number => {
  const d = [...new Set(nums)].sort((x, y) => y - x);
  return d.length >= 3 ? d[2] : d[0];
};`,
      py: `
def third_max(nums):
    top = sorted(set(nums), reverse=True)
    return top[2] if len(top) >= 3 else top[0]`,
    }, { file: 'thirdMax' }),
    time: 'O(n)', space: 'O(1)',
    test: { fn: 'thirdMax', starter: 'function thirdMax(nums) {\n  \n}\n', cases: [[[[3, 2, 1]], 1], [[[1, 2]], 2], [[[2, 2, 3, 1]], 1], [[[1, 2, -2147483648]], -2147483648], [[[5, 5, 5]], 5], [[[1, 2, 3, 4, 5]], 3]] },
  },
  {
    title: 'Run-length encoding', lvl: 'E', pattern: 'Group equal neighbours', source: 'Classic (cf. LeetCode 443)',
    prompt: 'Compress a string by replacing each run of the same character with the character followed by the run length: `"aaabcc"` → `"a3b1c2"`.',
    examples: [{ in: '"aaabcc"', out: '"a3b1c2"' }, { in: '""', out: '""' }],
    constraints: ['0 ≤ s.length ≤ 10⁵'],
    hints: ['Use an inner while to walk to the end of each run.'],
    approach: ['`i` marks the start of a run; move `j` forward while `s[j] === s[i]`; append `s[i] + (j − i)`; continue from `i = j`. Collect parts and join once.'],
    code: code3({
      js: `
function runLengthEncode(s) {
  const parts = [];
  let i = 0;
  while (i < s.length) {
    let j = i;
    while (j < s.length && s[j] === s[i]) j++;
    parts.push(s[i] + (j - i));
    i = j;
  }
  return parts.join('');
}`,
      ts: `
// regex: a character followed by any repeats of itself
const runLengthEncode = (s: string): string => s.replace(/(.)\\1*/g, (run, ch: string) => ch + run.length);`,
      py: `
from itertools import groupby

def run_length_encode(s):
    return "".join(f"{ch}{len(list(g))}" for ch, g in groupby(s))`,
    }, { file: 'runLengthEncode' }),
    time: 'O(n)', space: 'O(n)',
    test: { fn: 'runLengthEncode', starter: 'function runLengthEncode(s) {\n  \n}\n', cases: [[['aaabcc'], 'a3b1c2'], [[''], ''], [['a'], 'a1'], [['abc'], 'a1b1c1'], [['zzzzzzzzzzzz'], 'z12']] },
    follow: [['Decode it back?', 'Read a character, then read all following digits as the count (counts can be ≥ 10), repeat the character, continue.']],
  },
  {
    title: 'Monotonic array', lvl: 'E', pattern: 'Flags over neighbour pairs', source: 'LeetCode 896',
    prompt: 'Return `true` if `nums` is entirely non-decreasing or entirely non-increasing.',
    examples: [{ in: '[1,2,2,3]', out: 'true' }, { in: '[6,5,4,4]', out: 'true' }, { in: '[1,3,2]', out: 'false' }],
    constraints: ['1 ≤ n ≤ 10⁵'],
    hints: ['Track two flags: could it still be increasing? could it still be decreasing?'],
    approach: ['Start `inc = dec = true`. For each neighbour pair, a rise clears `dec` and a fall clears `inc`. Early exit when both are false.'],
    code: code3({
      js: `
function isMonotonic(nums) {
  let inc = true, dec = true;
  for (let i = 1; i < nums.length; i++) {
    if (nums[i] > nums[i - 1]) dec = false;
    if (nums[i] < nums[i - 1]) inc = false;
    if (!inc && !dec) return false;
  }
  return true;
}`,
      ts: `
const isMonotonic = (a: number[]): boolean =>
  a.every((x, i) => i === 0 || a[i - 1] <= x) || a.every((x, i) => i === 0 || a[i - 1] >= x);`,
      py: `
from itertools import pairwise

def is_monotonic(nums):
    return all(a <= b for a, b in pairwise(nums)) or all(a >= b for a, b in pairwise(nums))`,
    }, { file: 'isMonotonic' }),
    time: 'O(n)', space: 'O(1)',
    test: { fn: 'isMonotonic', starter: 'function isMonotonic(nums) {\n  \n}\n', cases: [[[[1, 2, 2, 3]], true], [[[6, 5, 4, 4]], true], [[[1, 3, 2]], false], [[[7]], true], [[[2, 2, 2]], true], [[[1, 1, 0, 2]], false]] },
  },
  {
    title: 'Game of Life (one step, in place)', lvl: 'M', pattern: 'Simulation without a copy', source: 'LeetCode 289',
    prompt: 'Update `board` (0 = dead, 1 = alive) to its next state **in place**. A live cell with 2 or 3 live neighbours survives; a dead cell with exactly 3 becomes alive; all others die or stay dead. All cells update simultaneously.',
    examples: [{ in: '[[0,1,0],[0,0,1],[1,1,1],[0,0,0]]', out: '[[0,0,0],[1,0,1],[0,1,1],[0,1,0]]' }],
    constraints: ['1 ≤ m, n ≤ 25'],
    hints: ['Updating a cell early changes the neighbour counts of later cells.', 'Encode both states in one number: bit 0 = old state, bit 1 = new state. Then shift right at the end.'],
    approach: ['Pass 1: count live neighbours using `cell & 1` (the old state) and set bit 1 when the cell will be alive. Pass 2: `cell >>= 1` to keep only the new state. O(1) extra memory.'],
    code: code3({
      js: `
function gameOfLife(board) {
  const R = board.length, C = board[0].length;
  for (let r = 0; r < R; r++) for (let c = 0; c < C; c++) {
    let live = 0;
    for (let dr = -1; dr <= 1; dr++) for (let dc = -1; dc <= 1; dc++) {
      if (dr === 0 && dc === 0) continue;
      const nr = r + dr, nc = c + dc;
      if (nr >= 0 && nr < R && nc >= 0 && nc < C) live += board[nr][nc] & 1;   // old state
    }
    const alive = board[r][c] & 1;
    if (live === 3 || (alive && live === 2)) board[r][c] |= 2;                // new state in bit 1
  }
  for (let r = 0; r < R; r++) for (let c = 0; c < C; c++) board[r][c] >>= 1;
}`,
      ts: `
// copy version: simpler, O(m·n) extra memory
function gameOfLife(board: number[][]): void {
  const old = board.map((row) => [...row]);
  const R = old.length, C = old[0].length;
  for (let r = 0; r < R; r++) for (let c = 0; c < C; c++) {
    let live = 0;
    for (let dr = -1; dr <= 1; dr++) for (let dc = -1; dc <= 1; dc++)
      if ((dr || dc) && old[r + dr]?.[c + dc] === 1) live++;
    board[r][c] = live === 3 || (old[r][c] === 1 && live === 2) ? 1 : 0;
  }
}`,
      py: `
def game_of_life(board):
    R, C = len(board), len(board[0])
    for r in range(R):
        for c in range(C):
            live = sum(board[r + dr][c + dc] & 1
                       for dr in (-1, 0, 1) for dc in (-1, 0, 1)
                       if (dr or dc) and 0 <= r + dr < R and 0 <= c + dc < C)
            if live == 3 or (board[r][c] & 1 and live == 2):
                board[r][c] |= 2
    for row in board:
        for c in range(C):
            row[c] >>= 1`,
    }, { file: 'gameOfLife' }),
    time: 'O(m · n)', space: 'O(1)',
    test: { fn: 'gameOfLife', inPlace: 0, starter: 'function gameOfLife(board) {\n  \n}\n', cases: [[[[[0, 1, 0], [0, 0, 1], [1, 1, 1], [0, 0, 0]]], [[0, 0, 0], [1, 0, 1], [0, 1, 1], [0, 1, 0]]], [[[[1, 1], [1, 0]]], [[1, 1], [1, 1]]], [[[[0, 1, 0], [0, 1, 0], [0, 1, 0]]], [[0, 0, 0], [1, 1, 1], [0, 0, 0]]], [[[[1]]], [[0]]]] },
  },
];
