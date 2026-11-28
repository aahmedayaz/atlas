// Practice problems for "Boolean Manipulation": conditions, flags and logic.
import { code3 } from '../engine/build.js';

export default [
  {
    title: 'Leap year', lvl: 'E', pattern: 'Rule → expression',
    prompt: 'Return `true` if `year` is a leap year: divisible by 4, except years divisible by 100, unless also divisible by 400.',
    examples: [{ in: 'year = 2024', out: 'true' }, { in: 'year = 1900', out: 'false' }, { in: 'year = 2000', out: 'true' }],
    hints: ['Translate: "except" → AND NOT, "unless" → OR.'],
    approach: ['`(y % 4 === 0 && y % 100 !== 0) || y % 400 === 0`. Test the boundary years 1900, 2000, 2100.'],
    code: code3({
      js: `
function isLeapYear(year) {
  return (year % 4 === 0 && year % 100 !== 0) || year % 400 === 0;
}`,
      ts: `
const isLeapYear = (year: number): boolean => year % 400 === 0 || (year % 4 === 0 && year % 100 !== 0);`,
      py: `
def is_leap_year(year):
    return (year % 4 == 0 and year % 100 != 0) or year % 400 == 0`,
    }, { file: 'isLeapYear' }),
    time: 'O(1)', space: 'O(1)',
    test: { fn: 'isLeapYear', starter: 'function isLeapYear(year) {\n  \n}\n', cases: [[[2024], true], [[1900], false], [[2000], true], [[2023], false], [[2100], false], [[2400], true]] },
  },
  {
    title: 'Valid triangle', lvl: 'E', pattern: 'Combine conditions',
    prompt: 'Return `true` if positive lengths `a`, `b`, `c` can form a triangle (each side shorter than the sum of the other two). Zero or negative lengths are invalid.',
    examples: [{ in: '3, 4, 5', out: 'true' }, { in: '1, 2, 3', out: 'false', why: 'flat: 1 + 2 is not greater than 3' }],
    hints: ['Sort the three lengths; only the largest needs checking.'],
    approach: ['Sort ascending to `x ≤ y ≤ z`. Valid when `x > 0 && x + y > z`.'],
    code: code3({
      js: `
function isTriangle(a, b, c) {
  const [x, y, z] = [a, b, c].sort((p, q) => p - q);
  return x > 0 && x + y > z;
}`,
      ts: `
function isTriangle(a: number, b: number, c: number): boolean {
  return a > 0 && b > 0 && c > 0 && a + b > c && a + c > b && b + c > a;
}`,
      py: `
def is_triangle(a, b, c):
    x, y, z = sorted((a, b, c))
    return x > 0 and x + y > z`,
    }, { file: 'isTriangle' }),
    time: 'O(1)', space: 'O(1)',
    test: { fn: 'isTriangle', starter: 'function isTriangle(a, b, c) {\n  \n}\n', cases: [[[3, 4, 5], true], [[1, 2, 3], false], [[5, 1, 1], false], [[0, 1, 1], false], [[2, 2, 3], true]] },
  },
  {
    title: 'Majority of three', lvl: 'E', pattern: 'Boolean algebra',
    prompt: 'Return `true` if at least two of the three booleans are true — **without** `if`, ternaries or arithmetic.',
    examples: [{ in: 'true, false, true', out: 'true' }, { in: 'false, false, true', out: 'false' }],
    hints: ['List the pairs that could both be true.'],
    approach: ['At least two are true ⇔ some pair is true: `(a && b) || (b && c) || (a && c)`.'],
    code: code3({
      js: `
function majority(a, b, c) {
  return (a && b) || (b && c) || (a && c);
}`,
      ts: `
const majority = (a: boolean, b: boolean, c: boolean): boolean => (a && b) || (c && (a || b));`,
      py: `
def majority(a, b, c):
    return (a and b) or (b and c) or (a and c)`,
    }, { file: 'majority' }),
    time: 'O(1)', space: 'O(1)',
    test: { fn: 'majority', starter: 'function majority(a, b, c) {\n  \n}\n', cases: [[[true, false, true], true], [[false, false, true], false], [[true, true, true], true], [[false, false, false], false], [[false, true, true], true]] },
  },
  {
    title: 'Monotonic array', lvl: 'E', pattern: 'Two flags', source: 'LeetCode 896',
    prompt: 'Return `true` if the array is entirely non-increasing or entirely non-decreasing.',
    examples: [{ in: 'nums = [1,2,2,3]', out: 'true' }, { in: 'nums = [6,5,4,4]', out: 'true' }, { in: 'nums = [1,3,2]', out: 'false' }],
    hints: ['Keep two flags: "could still be increasing" and "could still be decreasing".'],
    approach: ['Start with `inc = dec = true`. For each neighbour pair, a rise sets `dec = false`, a fall sets `inc = false`. Answer: `inc || dec`. One pass, O(1) memory.'],
    code: code3({
      js: `
function isMonotonic(nums) {
  let inc = true, dec = true;
  for (let i = 1; i < nums.length; i++) {
    if (nums[i] > nums[i - 1]) dec = false;
    if (nums[i] < nums[i - 1]) inc = false;
  }
  return inc || dec;
}`,
      ts: `
function isMonotonic(nums: number[]): boolean {
  const pairs = nums.slice(1).map((x, i) => x - nums[i]);
  return pairs.every((d) => d >= 0) || pairs.every((d) => d <= 0);
}`,
      py: `
def is_monotonic(nums):
    inc = dec = True
    for a, b in zip(nums, nums[1:]):
        if b > a: dec = False
        if b < a: inc = False
    return inc or dec`,
    }, { file: 'isMonotonic' }),
    time: 'O(n)', space: 'O(1)',
    test: { fn: 'isMonotonic', starter: 'function isMonotonic(nums) {\n  \n}\n', cases: [[[[1, 2, 2, 3]], true], [[[6, 5, 4, 4]], true], [[[1, 3, 2]], false], [[[5]], true], [[[2, 2, 2]], true]] },
  },
  {
    title: 'Valid mountain array', lvl: 'E', pattern: 'Walk up, walk down', source: 'LeetCode 941',
    prompt: 'A mountain strictly increases to a single peak (not at either end), then strictly decreases. Return `true` if `arr` is a mountain (length ≥ 3).',
    examples: [{ in: 'arr = [0,3,2,1]', out: 'true' }, { in: 'arr = [3,5,5]', out: 'false' }, { in: 'arr = [0,1,2]', out: 'false', why: 'no way down' }],
    hints: ['Climb while increasing, then descend while decreasing.', 'Valid if the peak is not at an end and you reach the end.'],
    approach: ['`i = 0`; climb while `arr[i] < arr[i+1]`; the peak must satisfy `0 < i < n − 1`; descend while `arr[i] > arr[i+1]`; valid if `i === n − 1`.'],
    code: code3({
      js: `
function validMountainArray(arr) {
  const n = arr.length;
  let i = 0;
  while (i + 1 < n && arr[i] < arr[i + 1]) i++;
  if (i === 0 || i === n - 1) return false;
  while (i + 1 < n && arr[i] > arr[i + 1]) i++;
  return i === n - 1;
}`,
      ts: `
function validMountainArray(arr: number[]): boolean {
  let up = 0, down = arr.length - 1;
  while (up + 1 < arr.length && arr[up] < arr[up + 1]) up++;        // climb from the left
  while (down > 0 && arr[down - 1] > arr[down]) down--;              // climb from the right
  return up > 0 && down < arr.length - 1 && up === down;             // both reach the same peak
}`,
      py: `
def valid_mountain_array(arr):
    n, i = len(arr), 0
    while i + 1 < n and arr[i] < arr[i + 1]:
        i += 1
    if i == 0 or i == n - 1:
        return False
    while i + 1 < n and arr[i] > arr[i + 1]:
        i += 1
    return i == n - 1`,
    }, { file: 'validMountain' }),
    time: 'O(n)', space: 'O(1)',
    test: { fn: 'validMountainArray', starter: 'function validMountainArray(arr) {\n  \n}\n', cases: [[[[0, 3, 2, 1]], true], [[[3, 5, 5]], false], [[[0, 1, 2]], false], [[[2, 1]], false], [[[1, 3, 2]], true], [[[2, 1, 0]], false]] },
  },
  {
    title: 'Can place flowers', lvl: 'E', pattern: 'Boolean array + greedy', source: 'LeetCode 605',
    prompt: 'A flowerbed is an array of 0 (empty) and 1 (planted). Flowers cannot be adjacent. Can you plant `n` new flowers?',
    examples: [{ in: 'flowerbed = [1,0,0,0,1], n = 1', out: 'true' }, { in: 'flowerbed = [1,0,0,0,1], n = 2', out: 'false' }],
    hints: ['A spot is plantable if it and both neighbours are empty (treat outside the array as empty).', 'Plant greedily from left to right.'],
    approach: ['Walk the array. If `bed[i]`, `bed[i−1]` (or the edge) and `bed[i+1]` (or the edge) are all empty, plant there (set to 1) and count. Planting as early as possible never hurts. Stop when the count reaches n. Work on a copy if you must not mutate the input.'],
    code: code3({
      js: `
function canPlaceFlowers(flowerbed, n) {
  const bed = [...flowerbed];
  let planted = 0;
  for (let i = 0; i < bed.length && planted < n; i++) {
    const leftEmpty = i === 0 || bed[i - 1] === 0;
    const rightEmpty = i === bed.length - 1 || bed[i + 1] === 0;
    if (bed[i] === 0 && leftEmpty && rightEmpty) { bed[i] = 1; planted++; }
  }
  return planted >= n;
}`,
      ts: `
function canPlaceFlowers(flowerbed: number[], n: number): boolean {
  const bed = [0, ...flowerbed, 0];            // pad the edges: no special cases
  for (let i = 1; i < bed.length - 1 && n > 0; i++) {
    if (bed[i - 1] === 0 && bed[i] === 0 && bed[i + 1] === 0) { bed[i] = 1; n--; }
  }
  return n <= 0;
}`,
      py: `
def can_place_flowers(flowerbed, n):
    bed = [0] + list(flowerbed) + [0]
    for i in range(1, len(bed) - 1):
        if bed[i - 1] == bed[i] == bed[i + 1] == 0:
            bed[i] = 1
            n -= 1
    return n <= 0`,
    }, { file: 'canPlaceFlowers' }),
    time: 'O(n)', space: 'O(n) copy (O(1) if mutating)',
    test: { fn: 'canPlaceFlowers', starter: 'function canPlaceFlowers(flowerbed, n) {\n  \n}\n', cases: [[[[1, 0, 0, 0, 1], 1], true], [[[1, 0, 0, 0, 1], 2], false], [[[0], 1], true], [[[0, 0, 1, 0, 0], 2], true], [[[1, 0, 1], 1], false], [[[0, 0, 0], 0], true]] },
  },
  {
    title: 'Sorted and rotated?', lvl: 'E', pattern: 'Count the drops', source: 'LeetCode 1752',
    prompt: 'Return `true` if `nums` could be a non-decreasing array rotated some number of positions (duplicates allowed).',
    examples: [{ in: 'nums = [3,4,5,1,2]', out: 'true' }, { in: 'nums = [2,1,3,4]', out: 'false' }, { in: 'nums = [1,2,3]', out: 'true' }],
    hints: ['Count positions where an item is bigger than the next one, wrapping around from the end to the start.'],
    approach: ['A sorted-and-rotated array has **at most one** “drop” when you compare each item with the next one circularly (`nums[(i + 1) % n]`). Count drops; answer `drops <= 1`.'],
    code: code3({
      js: `
function check(nums) {
  let drops = 0;
  for (let i = 0; i < nums.length; i++) if (nums[i] > nums[(i + 1) % nums.length]) drops++;
  return drops <= 1;
}`,
      ts: `
const check = (nums: number[]): boolean =>
  nums.filter((x, i) => x > nums[(i + 1) % nums.length]).length <= 1;`,
      py: `
def check(nums):
    n = len(nums)
    return sum(nums[i] > nums[(i + 1) % n] for i in range(n)) <= 1`,
    }, { file: 'sortedRotated' }),
    time: 'O(n)', space: 'O(1)',
    test: { fn: 'check', starter: 'function check(nums) {\n  \n}\n', cases: [[[[3, 4, 5, 1, 2]], true], [[[2, 1, 3, 4]], false], [[[1, 2, 3]], true], [[[1, 1, 1]], true], [[[2, 1]], true]] },
  },
  {
    title: 'Equal occurrences', lvl: 'E', pattern: 'Count, then compare', source: 'LeetCode 1941',
    prompt: 'Return `true` if every character in `s` appears the same number of times.',
    examples: [{ in: 's = "abacbc"', out: 'true' }, { in: 's = "aaabb"', out: 'false' }],
    hints: ['Count each character; then check that all counts are equal.'],
    approach: ['Build a frequency map, then `new Set(counts).size === 1` (Python: `len(set(counts)) == 1`).'],
    code: code3({
      js: `
function areOccurrencesEqual(s) {
  const c = {};
  for (const ch of s) c[ch] = (c[ch] ?? 0) + 1;
  return new Set(Object.values(c)).size === 1;
}`,
      ts: `
function areOccurrencesEqual(s: string): boolean {
  const c = new Map<string, number>();
  for (const ch of s) c.set(ch, (c.get(ch) ?? 0) + 1);
  const counts = [...c.values()];
  return counts.every((n) => n === counts[0]);
}`,
      py: `
from collections import Counter

def are_occurrences_equal(s):
    return len(set(Counter(s).values())) == 1`,
    }, { file: 'equalOccurrences' }),
    time: 'O(n)', space: 'O(k)',
    test: { fn: 'areOccurrencesEqual', starter: 'function areOccurrencesEqual(s) {\n  \n}\n', cases: [[['abacbc'], true], [['aaabb'], false], [['z'], true], [['aabbc'], false]] },
  },
  {
    title: 'Lemonade change', lvl: 'E', pattern: 'State + conditions', source: 'LeetCode 860',
    prompt: 'Lemonade costs $5. Customers pay with $5, $10 or $20 bills, in order. You start with no change. Return `true` if you can give every customer correct change.',
    examples: [{ in: 'bills = [5,5,5,10,20]', out: 'true' }, { in: 'bills = [5,5,10,10,20]', out: 'false' }],
    hints: ['Track how many $5 and $10 bills you hold.', 'For $20, prefer giving $10 + $5 (keeps more $5 bills for later).'],
    approach: ['Keep counts `five`, `ten`. $5: `five++`. $10: need a $5. $20: give `10 + 5` if possible, otherwise `5 + 5 + 5`, otherwise fail. Greedy choice: spend the $10 first because $5 bills are more flexible.'],
    code: code3({
      js: `
function lemonadeChange(bills) {
  let five = 0, ten = 0;
  for (const b of bills) {
    if (b === 5) five++;
    else if (b === 10) { if (five === 0) return false; five--; ten++; }
    else if (ten > 0 && five > 0) { ten--; five--; }
    else if (five >= 3) five -= 3;
    else return false;
  }
  return true;
}`,
      ts: `
function lemonadeChange(bills: number[]): boolean {
  let five = 0, ten = 0;
  for (const b of bills) {
    if (b === 5) { five++; continue; }
    if (b === 10) { ten++; five--; }
    else if (ten > 0) { ten--; five--; }
    else five -= 3;
    if (five < 0) return false;
  }
  return true;
}`,
      py: `
def lemonade_change(bills):
    five = ten = 0
    for b in bills:
        if b == 5:
            five += 1
        elif b == 10:
            if not five: return False
            five, ten = five - 1, ten + 1
        elif ten and five:
            ten, five = ten - 1, five - 1
        elif five >= 3:
            five -= 3
        else:
            return False
    return True`,
    }, { file: 'lemonade' }),
    time: 'O(n)', space: 'O(1)',
    test: { fn: 'lemonadeChange', starter: 'function lemonadeChange(bills) {\n  \n}\n', cases: [[[[5, 5, 5, 10, 20]], true], [[[5, 5, 10, 10, 20]], false], [[[10]], false], [[[5, 5, 5, 5, 20, 20]], false], [[[5, 5, 10, 20, 5, 5, 5, 5, 5, 5, 5, 5, 5, 10, 5, 5, 20, 5, 20, 5]], true]] },
  },
  {
    title: 'Count true values', lvl: 'E', pattern: 'Booleans as numbers',
    prompt: 'Given an array of booleans, return how many are `true`, **without** using `filter`.',
    examples: [{ in: '[true, false, true]', out: '2' }, { in: '[]', out: '0' }],
    hints: ['A loop with a counter, or add `Number(b)`.'],
    approach: ['Loop and add 1 when the item is true. Equivalent: `reduce((n, b) => n + Number(b), 0)`; Python `sum(flags)` because `True == 1`.'],
    code: code3({
      js: `
function countTrue(flags) {
  let n = 0;
  for (const b of flags) if (b === true) n++;
  return n;
}`,
      ts: `
const countTrue = (flags: boolean[]): number => flags.reduce((n, b) => n + Number(b), 0);`,
      py: `
def count_true(flags):
    return sum(flags)`,
    }, { file: 'countTrue' }),
    time: 'O(n)', space: 'O(1)',
    test: { fn: 'countTrue', starter: 'function countTrue(flags) {\n  \n}\n', cases: [[[[true, false, true]], 2], [[[]], 0], [[[false, false]], 0], [[[true, true, true, true]], 4]] },
  },
  {
    title: 'Truth table', lvl: 'M', pattern: 'Counting in binary',
    prompt: 'Return all 2ⁿ combinations of `n` booleans, in order from all-false to all-true (`false` before `true` at every position).',
    examples: [{ in: 'n = 2', out: '[[false,false],[false,true],[true,false],[true,true]]' }],
    hints: ['Row k is the binary representation of k.', 'Or: recursion that tries false, then true, for each position.'],
    approach: ['For `k` from 0 to `2ⁿ − 1`, bit `j` (from the left) is `(k >> (n − 1 − j)) & 1`. O(n · 2ⁿ).'],
    code: code3({
      js: `
function truthTable(n) {
  const rows = [];
  for (let k = 0; k < 2 ** n; k++) {
    const row = [];
    for (let j = n - 1; j >= 0; j--) row.push(((k >> j) & 1) === 1);
    rows.push(row);
  }
  return rows;
}`,
      ts: `
function truthTable(n: number, prefix: boolean[] = [], out: boolean[][] = []): boolean[][] {
  if (prefix.length === n) { out.push([...prefix]); return out; }
  truthTable(n, [...prefix, false], out);
  truthTable(n, [...prefix, true], out);
  return out;
}`,
      py: `
from itertools import product

def truth_table(n):
    return [list(row) for row in product([False, True], repeat=n)]`,
    }, { file: 'truthTable' }),
    time: 'O(n · 2ⁿ)', space: 'O(n · 2ⁿ) output',
    test: { fn: 'truthTable', starter: 'function truthTable(n) {\n  \n}\n', cases: [[[1], [[false], [true]]], [[2], [[false, false], [false, true], [true, false], [true, true]]], [[0], [[]]], [[3], [[false, false, false], [false, false, true], [false, true, false], [false, true, true], [true, false, false], [true, false, true], [true, true, false], [true, true, true]]]] },
  },
  {
    title: 'Evaluate a boolean expression', lvl: 'H', pattern: 'Stack', source: 'LeetCode 1106',
    prompt: 'Evaluate expressions built from `t`, `f`, `!(expr)`, `&(expr,expr,…)` and `|(expr,expr,…)`.',
    examples: [{ in: 'expression = "&(|(f))"', out: 'false' }, { in: 'expression = "|(f,f,f,t)"', out: 'true' }, { in: 'expression = "!(&(f,t))"', out: 'true' }],
    hints: ['Push every character except commas onto a stack.', 'At each ")", pop values until "(", then pop the operator and push the result.'],
    approach: ['Scan left to right with a stack. Skip commas. On `)`, pop the `t`/`f` values back to the matching `(`, pop the operator in front of it, compute `!` (flip the single value), `&` (all true) or `|` (any true), and push `t` or `f`. The last item on the stack is the answer. O(n).'],
    code: code3({
      js: `
function parseBoolExpr(expression) {
  const stack = [];
  for (const ch of expression) {
    if (ch === ',') continue;
    if (ch !== ')') { stack.push(ch); continue; }
    const vals = [];
    while (stack.at(-1) !== '(') vals.push(stack.pop() === 't');
    stack.pop();                                   // remove "("
    const op = stack.pop();
    const res = op === '!' ? !vals[0] : op === '&' ? vals.every(Boolean) : vals.some(Boolean);
    stack.push(res ? 't' : 'f');
  }
  return stack.pop() === 't';
}`,
      ts: `
// recursive descent: parse(i) returns [value, nextIndex]
function parseBoolExpr(e: string): boolean {
  const parse = (i: number): [boolean, number] => {
    const c = e[i];
    if (c === 't' || c === 'f') return [c === 't', i + 1];
    const vals: boolean[] = [];
    let j = i + 2;                                 // skip operator and "("
    while (e[j] !== ')') {
      const [v, next] = parse(j);
      vals.push(v);
      j = e[next] === ',' ? next + 1 : next;
    }
    const res = c === '!' ? !vals[0] : c === '&' ? vals.every(Boolean) : vals.some(Boolean);
    return [res, j + 1];
  };
  return parse(0)[0];
}`,
      py: `
def parse_bool_expr(expression):
    stack = []
    for ch in expression:
        if ch == ",":
            continue
        if ch != ")":
            stack.append(ch)
            continue
        vals = []
        while stack[-1] != "(":
            vals.append(stack.pop() == "t")
        stack.pop()
        op = stack.pop()
        res = (not vals[0]) if op == "!" else all(vals) if op == "&" else any(vals)
        stack.append("t" if res else "f")
    return stack.pop() == "t"`,
    }, { file: 'parseBoolExpr' }),
    time: 'O(n)', space: 'O(n)',
    test: { fn: 'parseBoolExpr', starter: 'function parseBoolExpr(expression) {\n  \n}\n', cases: [[['&(|(f))'], false], [['|(f,f,f,t)'], true], [['!(&(f,t))'], true], [['t'], true], [['&(t,!(f),|(f,t))'], true], [['!(t)'], false]] },
  },
];
