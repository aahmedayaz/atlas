// Practice problems for "Loops": counting, while loops, nested loops, iteration helpers.
import { code3 } from '../engine/build.js';

export default [
  {
    title: 'FizzBuzz', lvl: 'E', pattern: 'Counting loop + conditions', source: 'LeetCode 412',
    prompt: 'Return an array of strings for 1..n: "FizzBuzz" if divisible by 3 and 5, "Fizz" if by 3, "Buzz" if by 5, otherwise the number as a string.',
    examples: [{ in: 'n = 5', out: '["1","2","Fizz","4","Buzz"]' }, { in: 'n = 15', out: '[…, "14", "FizzBuzz"]' }],
    constraints: ['1 ≤ n ≤ 10⁴'],
    hints: ['Loop i from 1 to n inclusive.', 'Check the combined case (15) first — or build the word by concatenation.'],
    approach: ['Loop `i = 1..n`. Build `word = (i % 3 === 0 ? "Fizz" : "") + (i % 5 === 0 ? "Buzz" : "")`; push `word || String(i)`. Building the word avoids a separate `% 15` branch and extends easily (e.g. add "Bazz" for 7).'],
    code: code3({
      js: `
function fizzBuzz(n) {
  const out = [];
  for (let i = 1; i <= n; i++) {
    const word = (i % 3 === 0 ? 'Fizz' : '') + (i % 5 === 0 ? 'Buzz' : '');
    out.push(word || String(i));
  }
  return out;
}`,
      ts: `
// classic if/else chain — check 15 first
function fizzBuzz(n: number): string[] {
  return Array.from({ length: n }, (_, k) => {
    const i = k + 1;
    if (i % 15 === 0) return 'FizzBuzz';
    if (i % 3 === 0) return 'Fizz';
    if (i % 5 === 0) return 'Buzz';
    return String(i);
  });
}`,
      py: `
def fizz_buzz(n):
    return ["Fizz" * (i % 3 == 0) + "Buzz" * (i % 5 == 0) or str(i) for i in range(1, n + 1)]`,
    }, { file: 'fizzBuzz' }),
    time: 'O(n)', space: 'O(n) for the output',
    test: { fn: 'fizzBuzz', starter: 'function fizzBuzz(n) {\n  \n}\n', cases: [[[1], ['1']], [[3], ['1', '2', 'Fizz']], [[5], ['1', '2', 'Fizz', '4', 'Buzz']], [[15], ['1', '2', 'Fizz', '4', 'Buzz', 'Fizz', '7', '8', 'Fizz', 'Buzz', '11', 'Fizz', '13', '14', 'FizzBuzz']]] },
    follow: [['Add "Jazz" for multiples of 7 without touching the other rules?', 'Keep a list of `[divisor, word]` rules and concatenate the words of every rule that matches — the open/closed principle in miniature.']],
  },
  {
    title: 'Running sum', lvl: 'E', pattern: 'Accumulator', source: 'LeetCode 1480',
    prompt: 'Return the running sum of `nums`: `out[i] = nums[0] + … + nums[i]`.',
    examples: [{ in: '[1, 2, 3, 4]', out: '[1, 3, 6, 10]' }],
    constraints: ['1 ≤ nums.length ≤ 1000'],
    hints: ['Keep a total that grows by one item per pass.'],
    approach: ['One loop with a `total` accumulator: add `nums[i]`, push `total`.'],
    code: code3({
      js: `
function runningSum(nums) {
  const out = [];
  let total = 0;
  for (const x of nums) {
    total += x;
    out.push(total);
  }
  return out;
}`,
      ts: `
const runningSum = (nums: number[]): number[] => { let t = 0; return nums.map((x) => (t += x)); };`,
      py: `
from itertools import accumulate

def running_sum(nums):
    return list(accumulate(nums))`,
    }, { file: 'runningSum' }),
    time: 'O(n)', space: 'O(n) for the output',
    test: { fn: 'runningSum', starter: 'function runningSum(nums) {\n  \n}\n', cases: [[[[1, 2, 3, 4]], [1, 3, 6, 10]], [[[1, 1, 1, 1, 1]], [1, 2, 3, 4, 5]], [[[3, 1, 2, 10, 1]], [3, 4, 6, 16, 17]], [[[-5]], [-5]]] },
  },
  {
    title: 'Sum of multiples of 3 or 5', lvl: 'E', pattern: 'Counting loop / formula', source: 'Project Euler 1',
    prompt: 'Return the sum of all natural numbers **below** `n` that are multiples of 3 or 5.',
    examples: [{ in: 'n = 10', out: '23', why: '3 + 5 + 6 + 9' }, { in: 'n = 1000', out: '233168' }],
    constraints: ['0 ≤ n ≤ 10⁷'],
    hints: ['Loop 1..n−1 and test with %.', 'O(1): sum of multiples of k below n is k·m(m+1)/2 with m = ⌊(n−1)/k⌋. Subtract multiples of 15 (counted twice).'],
    approach: ['Loop: add i when `i % 3 === 0 || i % 5 === 0`. Formula version uses inclusion–exclusion: S(3) + S(5) − S(15).'],
    code: code3({
      js: `
function sumMultiples(n) {
  let sum = 0;
  for (let i = 1; i < n; i++) if (i % 3 === 0 || i % 5 === 0) sum += i;
  return sum;
}`,
      ts: `
// O(1) with arithmetic series and inclusion–exclusion
function sumMultiples(n: number): number {
  const s = (k: number): number => { const m = Math.floor((n - 1) / k); return (k * m * (m + 1)) / 2; };
  return n <= 0 ? 0 : s(3) + s(5) - s(15);
}`,
      py: `
def sum_multiples(n):
    return sum(i for i in range(n) if i % 3 == 0 or i % 5 == 0)`,
    }, { file: 'sumMultiples' }),
    time: 'O(n) loop · O(1) formula', space: 'O(1)',
    test: { fn: 'sumMultiples', starter: 'function sumMultiples(n) {\n  \n}\n', cases: [[[10], 23], [[1000], 233168], [[0], 0], [[1], 0], [[16], 60], [[6], 8]] },
  },
  {
    title: 'Collatz steps', lvl: 'E', pattern: 'while loop', source: 'Classic',
    prompt: 'Starting at positive `n`, repeat: if even, `n = n / 2`; if odd, `n = 3n + 1`. Return how many steps it takes to reach 1.',
    examples: [{ in: 'n = 6', out: '8', why: '6 → 3 → 10 → 5 → 16 → 8 → 4 → 2 → 1' }, { in: 'n = 1', out: '0' }],
    constraints: ['1 ≤ n ≤ 10⁶'],
    hints: ['You don’t know the number of steps in advance — use while.'],
    approach: ['`while (n !== 1)`: update n by the rule and count. (Nobody has proved this always stops — the Collatz conjecture — but it does for every n anyone has tried.)'],
    code: code3({
      js: `
function collatzSteps(n) {
  let steps = 0;
  while (n !== 1) {
    n = n % 2 === 0 ? n / 2 : 3 * n + 1;
    steps++;
  }
  return steps;
}`,
      ts: `
// recursive version (fine here: depth is a few hundred at most)
const collatzSteps = (n: number): number => (n === 1 ? 0 : 1 + collatzSteps(n % 2 ? 3 * n + 1 : n / 2));`,
      py: `
def collatz_steps(n):
    steps = 0
    while n != 1:
        n = n // 2 if n % 2 == 0 else 3 * n + 1
        steps += 1
    return steps`,
    }, { file: 'collatzSteps' }),
    time: 'O(steps)', space: 'O(1)',
    test: { fn: 'collatzSteps', starter: 'function collatzSteps(n) {\n  \n}\n', cases: [[[6], 8], [[1], 0], [[2], 1], [[7], 16], [[27], 111], [[97], 118]] },
  },
  {
    title: 'Steps to reduce a number to zero', lvl: 'E', pattern: 'while loop', source: 'LeetCode 1342',
    prompt: 'If `num` is even divide it by 2, otherwise subtract 1. Return the number of steps to reach 0.',
    examples: [{ in: 'num = 14', out: '6' }, { in: 'num = 8', out: '4' }],
    constraints: ['0 ≤ num ≤ 10⁶'],
    hints: ['Simulate with a while loop.', 'Bit view: each 1-bit costs a subtraction, each shift a division.'],
    approach: ['Simulate. Bit shortcut: steps = (number of bits − 1) + (number of 1-bits) for num > 0.'],
    code: code3({
      js: `
function numberOfSteps(num) {
  let steps = 0;
  while (num > 0) {
    num = num % 2 === 0 ? num / 2 : num - 1;
    steps++;
  }
  return steps;
}`,
      ts: `
function numberOfSteps(num: number): number {
  if (num === 0) return 0;
  const bits = num.toString(2);
  return bits.length - 1 + bits.split('').filter((b) => b === '1').length;
}`,
      py: `
def number_of_steps(num):
    return num.bit_length() - 1 + num.bit_count() if num else 0`,
    }, { file: 'numberOfSteps' }),
    time: 'O(log num)', space: 'O(1)',
    test: { fn: 'numberOfSteps', starter: 'function numberOfSteps(num) {\n  \n}\n', cases: [[[14], 6], [[8], 4], [[123], 12], [[0], 0], [[1], 1]] },
  },
  {
    title: 'Happy number', lvl: 'E', pattern: 'while + seen set (cycle detection)', source: 'LeetCode 202',
    prompt: 'Replace `n` by the sum of the squares of its digits, repeatedly. Return `true` if it reaches 1, `false` if it loops forever.',
    examples: [{ in: 'n = 19', out: 'true', why: '1+81=82 → 64+4=68 → 36+64=100 → 1' }, { in: 'n = 2', out: 'false' }],
    constraints: ['1 ≤ n ≤ 2³¹ − 1'],
    hints: ['How do you know a loop is “forever”? You see a number you have seen before.', 'Or use two pointers moving at different speeds (Floyd).'],
    approach: ['Loop while `n !== 1` and n is not in a `seen` Set; add n, replace it with its digit-square sum. Ending at 1 → happy; ending on a repeat → cycle. Floyd’s fast/slow pointers do it in O(1) memory.'],
    code: code3({
      js: `
function isHappy(n) {
  const next = (x) => { let s = 0; while (x > 0) { const d = x % 10; s += d * d; x = Math.floor(x / 10); } return s; };
  const seen = new Set();
  while (n !== 1 && !seen.has(n)) {
    seen.add(n);
    n = next(n);
  }
  return n === 1;
}`,
      ts: `
// Floyd's cycle detection: no Set needed
function isHappy(n: number): boolean {
  const next = (x: number): number => [...String(x)].reduce((s, d) => s + Number(d) ** 2, 0);
  let slow = n, fast = next(n);
  while (fast !== 1 && slow !== fast) { slow = next(slow); fast = next(next(fast)); }
  return fast === 1;
}`,
      py: `
def is_happy(n):
    seen = set()
    while n != 1 and n not in seen:
        seen.add(n)
        n = sum(int(d) ** 2 for d in str(n))
    return n == 1`,
    }, { file: 'isHappy' }),
    time: 'O(log n) per step, few steps', space: 'O(steps) with a Set · O(1) with Floyd',
    test: { fn: 'isHappy', starter: 'function isHappy(n) {\n  \n}\n', cases: [[[19], true], [[2], false], [[1], true], [[7], true], [[4], false], [[100], true]] },
  },
  {
    title: 'Multiplication table', lvl: 'E', pattern: 'Nested loop', source: 'Classic',
    prompt: 'Return an `n × n` multiplication table as an array of rows, where `table[r][c] = (r + 1) · (c + 1)`.',
    examples: [{ in: 'n = 3', out: '[[1,2,3],[2,4,6],[3,6,9]]' }],
    constraints: ['0 ≤ n ≤ 100'],
    hints: ['Outer loop builds rows, inner loop fills a row.'],
    approach: ['Two nested loops; each row is a new array. Beware `Array(n).fill([])` — every row would be the same array.'],
    code: code3({
      js: `
function multiplicationTable(n) {
  const table = [];
  for (let r = 1; r <= n; r++) {
    const row = [];
    for (let c = 1; c <= n; c++) row.push(r * c);
    table.push(row);
  }
  return table;
}`,
      ts: `
const multiplicationTable = (n: number): number[][] => Array.from({ length: n }, (_, r) => Array.from({ length: n }, (_, c) => (r + 1) * (c + 1)));`,
      py: `
def multiplication_table(n):
    return [[r * c for c in range(1, n + 1)] for r in range(1, n + 1)]`,
    }, { file: 'multiplicationTable' }),
    time: 'O(n²)', space: 'O(n²) for the output',
    test: { fn: 'multiplicationTable', starter: 'function multiplicationTable(n) {\n  \n}\n', cases: [[[3], [[1, 2, 3], [2, 4, 6], [3, 6, 9]]], [[1], [[1]]], [[0], []], [[2], [[1, 2], [2, 4]]]] },
  },
  {
    title: 'Count pairs with sum below target', lvl: 'E', pattern: 'Nested loop over pairs', source: 'LeetCode 2824',
    prompt: 'Count pairs `i < j` with `nums[i] + nums[j] < target`.',
    examples: [{ in: 'nums = [-1, 1, 2, 3, 1], target = 2', out: '3' }],
    constraints: ['1 ≤ nums.length ≤ 50 (nested loops are fine)'],
    hints: ['Start the inner loop at `i + 1` so each pair is counted once.', 'Faster: sort, then two pointers.'],
    approach: ['Nested loops with `j = i + 1`. For large inputs: sort, put `lo` at the start and `hi` at the end; if `a[lo] + a[hi] < target` then all pairs (lo, lo+1…hi) work — add `hi − lo` and move lo; otherwise move hi. O(n log n).'],
    code: code3({
      js: `
function countPairs(nums, target) {
  let count = 0;
  for (let i = 0; i < nums.length; i++)
    for (let j = i + 1; j < nums.length; j++)
      if (nums[i] + nums[j] < target) count++;
  return count;
}`,
      ts: `
function countPairs(nums: number[], target: number): number {
  const a = [...nums].sort((x, y) => x - y);
  let lo = 0, hi = a.length - 1, count = 0;
  while (lo < hi) {
    if (a[lo] + a[hi] < target) { count += hi - lo; lo++; } else hi--;
  }
  return count;
}`,
      py: `
from itertools import combinations

def count_pairs(nums, target):
    return sum(1 for a, b in combinations(nums, 2) if a + b < target)`,
    }, { file: 'countPairs' }),
    time: 'O(n²) · O(n log n) sorted', space: 'O(1) · O(n)',
    test: { fn: 'countPairs', starter: 'function countPairs(nums, target) {\n  \n}\n', cases: [[[[-1, 1, 2, 3, 1], 2], 3], [[[-6, 2, 5, -2, -7, -1, 3], -2], 10], [[[1], 5], 0], [[[1, 1], 3], 1], [[[5, 5, 5], 10], 0]] },
  },
  {
    title: 'Numbers with an even number of digits', lvl: 'E', pattern: 'Loop + inner while', source: 'LeetCode 1295',
    prompt: 'Return how many numbers in `nums` have an even number of digits.',
    examples: [{ in: '[12, 345, 2, 6, 7896]', out: '2' }],
    constraints: ['1 ≤ nums[i] ≤ 10⁵'],
    hints: ['Count digits with a while loop that divides by 10, or use the string length.'],
    approach: ['For each number count its digits (`while (x > 0) { x = ⌊x/10⌋; d++ }`) and test `d % 2 === 0`.'],
    code: code3({
      js: `
function findNumbers(nums) {
  let count = 0;
  for (let x of nums) {
    let digits = 0;
    while (x > 0) { x = Math.floor(x / 10); digits++; }
    if (digits % 2 === 0) count++;
  }
  return count;
}`,
      ts: `
const findNumbers = (nums: number[]): number => nums.filter((x) => String(x).length % 2 === 0).length;`,
      py: `
def find_numbers(nums):
    return sum(len(str(x)) % 2 == 0 for x in nums)`,
    }, { file: 'findNumbers' }),
    time: 'O(n · digits)', space: 'O(1)',
    test: { fn: 'findNumbers', starter: 'function findNumbers(nums) {\n  \n}\n', cases: [[[[12, 345, 2, 6, 7896]], 2], [[[555, 901, 482, 1771]], 1], [[[1, 22, 333, 4444]], 2], [[[100000]], 1]] },
  },
  {
    title: 'Self-dividing numbers', lvl: 'E', pattern: 'Loop + digit loop + early exit', source: 'LeetCode 728',
    prompt: 'A number is self-dividing if it is divisible by each of its digits (and has no 0 digit). Return all self-dividing numbers in `[left, right]`.',
    examples: [{ in: 'left = 1, right = 22', out: '[1,2,3,4,5,6,7,8,9,11,12,15,22]' }],
    constraints: ['1 ≤ left ≤ right ≤ 10⁴'],
    hints: ['Write a helper that checks one number and returns false as soon as a digit fails.'],
    approach: ['Outer loop over the range; helper peels digits with `% 10` and exits early on a 0 digit or a digit that does not divide the number.'],
    code: code3({
      js: `
function selfDividingNumbers(left, right) {
  const ok = (n) => {
    for (let x = n; x > 0; x = Math.floor(x / 10)) {
      const d = x % 10;
      if (d === 0 || n % d !== 0) return false;
    }
    return true;
  };
  const out = [];
  for (let n = left; n <= right; n++) if (ok(n)) out.push(n);
  return out;
}`,
      ts: `
const selfDividingNumbers = (left: number, right: number): number[] =>
  Array.from({ length: right - left + 1 }, (_, k) => left + k).filter((n) => [...String(n)].every((d) => d !== '0' && n % Number(d) === 0));`,
      py: `
def self_dividing_numbers(left, right):
    return [n for n in range(left, right + 1) if all(d != "0" and n % int(d) == 0 for d in str(n))]`,
    }, { file: 'selfDividingNumbers' }),
    time: 'O((right − left) · digits)', space: 'O(1) besides output',
    test: { fn: 'selfDividingNumbers', starter: 'function selfDividingNumbers(left, right) {\n  \n}\n', cases: [[[1, 22], [1, 2, 3, 4, 5, 6, 7, 8, 9, 11, 12, 15, 22]], [[47, 85], [48, 55, 66, 77]], [[10, 10], []]] },
  },
  {
    title: 'Merge strings alternately', lvl: 'E', pattern: 'Walk two sequences together', source: 'LeetCode 1768',
    prompt: 'Merge `word1` and `word2` by alternating letters, starting with `word1`. Append the rest of the longer word.',
    examples: [{ in: '"abc", "pqr"', out: '"apbqcr"' }, { in: '"ab", "pqrs"', out: '"apbqrs"' }],
    constraints: ['1 ≤ lengths ≤ 100'],
    hints: ['Loop i up to the longer length; add a letter from each word if it exists.'],
    approach: ['One index loop to `max(len1, len2)`; push `word1[i]` and `word2[i]` when in range; join. Python’s `zip_longest(..., fillvalue="")` does the same.'],
    code: code3({
      js: `
function mergeAlternately(word1, word2) {
  const out = [];
  for (let i = 0; i < Math.max(word1.length, word2.length); i++) {
    if (i < word1.length) out.push(word1[i]);
    if (i < word2.length) out.push(word2[i]);
  }
  return out.join('');
}`,
      ts: `
// two pointers, then the leftovers
function mergeAlternately(a: string, b: string): string {
  let i = 0, out = '';
  while (i < a.length && i < b.length) { out += a[i] + b[i]; i++; }
  return out + a.slice(i) + b.slice(i);
}`,
      py: `
from itertools import zip_longest

def merge_alternately(word1, word2):
    return "".join(a + b for a, b in zip_longest(word1, word2, fillvalue=""))`,
    }, { file: 'mergeAlternately' }),
    time: 'O(n + m)', space: 'O(n + m)',
    test: { fn: 'mergeAlternately', starter: 'function mergeAlternately(word1, word2) {\n  \n}\n', cases: [[['abc', 'pqr'], 'apbqcr'], [['ab', 'pqrs'], 'apbqrs'], [['abcd', 'pq'], 'apbqcd'], [['a', 'b'], 'ab']] },
  },
  {
    title: 'Chunk an array', lvl: 'E', pattern: 'Step loop', source: 'LeetCode 2677',
    prompt: 'Split `arr` into chunks of length `size` (the last may be shorter).',
    examples: [{ in: '[1,2,3,4,5], size = 2', out: '[[1,2],[3,4],[5]]' }],
    constraints: ['0 ≤ arr.length ≤ 10⁵, size ≥ 1'],
    hints: ['Loop i from 0 with `i += size` and slice.'],
    approach: ['`for (let i = 0; i < arr.length; i += size) out.push(arr.slice(i, i + size))`. Python 3.12: `itertools.batched`.'],
    code: code3({
      js: `
function chunk(arr, size) {
  const out = [];
  for (let i = 0; i < arr.length; i += size) out.push(arr.slice(i, i + size));
  return out;
}`,
      ts: `
// generator version — lazy, works on any iterable
function* chunks<T>(items: Iterable<T>, size: number): Generator<T[]> {
  let buf: T[] = [];
  for (const x of items) { buf.push(x); if (buf.length === size) { yield buf; buf = []; } }
  if (buf.length) yield buf;
}
const chunk = <T,>(arr: T[], size: number): T[][] => [...chunks(arr, size)];`,
      py: `
def chunk(arr, size):
    return [arr[i:i + size] for i in range(0, len(arr), size)]`,
    }, { file: 'chunk' }),
    time: 'O(n)', space: 'O(n)',
    test: { fn: 'chunk', starter: 'function chunk(arr, size) {\n  \n}\n', cases: [[[[1, 2, 3, 4, 5], 2], [[1, 2], [3, 4], [5]]], [[[1, 9, 6, 3, 2], 3], [[1, 9, 6], [3, 2]]], [[[], 1], []], [[[8, 5], 6], [[8, 5]]]] },
  },
  {
    title: 'Implement range(start, stop, step)', lvl: 'M', pattern: 'Loop direction & termination', source: 'Classic',
    prompt: 'Return the list Python’s `range(start, stop, step)` would produce. `step` may be negative; if `step` is 0 throw/raise an error. Stop is excluded.',
    examples: [{ in: '0, 10, 3', out: '[0, 3, 6, 9]' }, { in: '5, 0, -2', out: '[5, 3, 1]' }, { in: '3, 3, 1', out: '[]' }],
    constraints: ['|values| ≤ 10⁴'],
    hints: ['The loop condition depends on the direction: `i < stop` when step > 0, `i > stop` when step < 0.', 'What happens with step 0?'],
    approach: ['Pick the condition by the sign of `step` and loop `i += step`. Step 0 would loop forever, so reject it.'],
    code: code3({
      js: `
function range(start, stop, step = 1) {
  if (step === 0) throw new Error('step must not be zero');
  const out = [];
  if (step > 0) for (let i = start; i < stop; i += step) out.push(i);
  else for (let i = start; i > stop; i += step) out.push(i);
  return out;
}`,
      ts: `
// compute the length first: ceil((stop - start) / step), never negative
function range(start: number, stop: number, step = 1): number[] {
  if (step === 0) throw new RangeError('step must not be zero');
  const len = Math.max(0, Math.ceil((stop - start) / step));
  return Array.from({ length: len }, (_, k) => start + k * step);
}`,
      py: `
def range_list(start, stop, step=1):
    if step == 0:
        raise ValueError("step must not be zero")
    out, i = [], start
    while (i < stop) if step > 0 else (i > stop):
        out.append(i)
        i += step
    return out`,
    }, { file: 'range' }),
    time: 'O(length)', space: 'O(length)',
    test: { fn: 'range', pyfn: 'range_list', starter: 'function range(start, stop, step = 1) {\n  \n}\n', cases: [[[0, 10, 3], [0, 3, 6, 9]], [[5, 0, -2], [5, 3, 1]], [[3, 3, 1], []], [[0, 5, 1], [0, 1, 2, 3, 4]], [[10, 0, 1], []], [[-3, 3, 2], [-3, -1, 1]]] },
  },
  {
    title: 'Flatten without recursion', lvl: 'M', pattern: 'Explicit stack', source: 'LeetCode 2625 (variant)',
    prompt: 'Flatten an arbitrarily nested array completely, in order, **without recursion** (no function calling itself).',
    examples: [{ in: '[1, [2, [3, [4]], 5]]', out: '[1, 2, 3, 4, 5]' }],
    constraints: ['Nesting depth may be 10⁵ (recursion would overflow the call stack)'],
    hints: ['Use your own stack of items still to process.', 'Push in reverse so the first item comes off the stack first — or reverse the result at the end.'],
    approach: ['Start with `stack = [...arr].reverse()`. Pop an item: if it is an array, push its elements in reverse; otherwise append to the output. The explicit stack replaces the call stack, so depth is no longer limited.'],
    dry: ['stack [5,[2,[3,[4]],5]… pop 1 → out [1]; pop [2,[3,[4]],5] → push 5,[3,[4]],2 …'],
    code: code3({
      js: `
function flatten(arr) {
  const out = [];
  const stack = [...arr].reverse();
  while (stack.length) {
    const x = stack.pop();
    if (Array.isArray(x)) for (let i = x.length - 1; i >= 0; i--) stack.push(x[i]);
    else out.push(x);
  }
  return out;
}`,
      ts: `
type Nested = number | Nested[];
// pop from the end, collect, reverse once
function flatten(arr: Nested[]): number[] {
  const out: number[] = [], stack: Nested[] = [...arr];
  while (stack.length) {
    const x = stack.pop()!;
    if (Array.isArray(x)) stack.push(...x); else out.push(x);
  }
  return out.reverse();
}`,
      py: `
def flatten(arr):
    out, stack = [], list(reversed(arr))
    while stack:
        x = stack.pop()
        if isinstance(x, list):
            stack.extend(reversed(x))
        else:
            out.append(x)
    return out`,
    }, { file: 'flatten' }),
    time: 'O(total items)', space: 'O(total items)',
    test: { fn: 'flatten', starter: 'function flatten(arr) {\n  \n}\n', cases: [[[[1, [2, [3, [4]], 5]]], [1, 2, 3, 4, 5]], [[[]], []], [[[[[[]]], 1]], [1]], [[[1, 2, 3]], [1, 2, 3]], [[[[1, 2], [3, [4, [5, 6]]]]], [1, 2, 3, 4, 5, 6]]] },
  },
  {
    title: 'Climbing stairs', lvl: 'E', pattern: 'Loop with rolling variables', source: 'LeetCode 70',
    prompt: 'You can climb 1 or 2 steps at a time. In how many distinct ways can you reach step `n`?',
    examples: [{ in: 'n = 3', out: '3', why: '1+1+1, 1+2, 2+1' }, { in: 'n = 5', out: '8' }],
    constraints: ['1 ≤ n ≤ 45'],
    hints: ['The last move is 1 step or 2 steps: ways(n) = ways(n − 1) + ways(n − 2).', 'You only need the previous two values.'],
    approach: ['It is Fibonacci. Loop from 3 to n keeping `prev` and `cur`; each pass computes `prev + cur` and shifts the window. O(n) time, O(1) memory — no recursion, no array.'],
    code: code3({
      js: `
function climbStairs(n) {
  let prev = 1, cur = 1;          // ways(0), ways(1)
  for (let i = 2; i <= n; i++) [prev, cur] = [cur, prev + cur];
  return cur;
}`,
      ts: `
// table version — easier to see, O(n) memory
function climbStairs(n: number): number {
  const ways = [1, 1];
  for (let i = 2; i <= n; i++) ways[i] = ways[i - 1] + ways[i - 2];
  return ways[n];
}`,
      py: `
def climb_stairs(n):
    prev, cur = 1, 1
    for _ in range(2, n + 1):
        prev, cur = cur, prev + cur
    return cur`,
    }, { file: 'climbStairs' }),
    time: 'O(n)', space: 'O(1)',
    test: { fn: 'climbStairs', starter: 'function climbStairs(n) {\n  \n}\n', cases: [[[1], 1], [[2], 2], [[3], 3], [[5], 8], [[10], 89], [[45], 1836311903]] },
  },
  {
    title: 'Add digits until one remains', lvl: 'E', pattern: 'Nested while', source: 'LeetCode 258',
    prompt: 'Repeatedly add all digits of `num` until the result has one digit, and return it.',
    examples: [{ in: 'num = 38', out: '2', why: '3 + 8 = 11 → 1 + 1 = 2' }, { in: 'num = 0', out: '0' }],
    constraints: ['0 ≤ num ≤ 2³¹ − 1'],
    hints: ['Outer loop: while num ≥ 10. Inner loop: sum the digits.', 'O(1): the digital root is `1 + (num − 1) % 9` for num > 0.'],
    approach: ['Two loops: the inner one sums digits, the outer repeats until a single digit is left. The math shortcut comes from “a number ≡ sum of its digits (mod 9)”.'],
    code: code3({
      js: `
function addDigits(num) {
  while (num >= 10) {
    let s = 0;
    while (num > 0) { s += num % 10; num = Math.floor(num / 10); }
    num = s;
  }
  return num;
}`,
      ts: `
const addDigits = (num: number): number => (num === 0 ? 0 : 1 + ((num - 1) % 9));`,
      py: `
def add_digits(num):
    while num >= 10:
        num = sum(map(int, str(num)))
    return num`,
    }, { file: 'addDigits' }),
    time: 'O(log num)', space: 'O(1)',
    test: { fn: 'addDigits', starter: 'function addDigits(num) {\n  \n}\n', cases: [[[38], 2], [[0], 0], [[9], 9], [[10], 1], [[999999999], 9], [[12345], 6]] },
  },
];
