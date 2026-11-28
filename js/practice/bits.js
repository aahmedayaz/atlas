// Practice problems for "Bit Manipulation": masks, XOR, counting and subsets.
import { code3 } from '../engine/build.js';

export default [
  {
    title: 'Power of two', lvl: 'E', pattern: 'x & (x − 1)', source: 'LeetCode 231',
    prompt: 'Return `true` if the integer `n` is a power of two (1, 2, 4, 8, …). Try to do it without loops.',
    examples: [{ in: 'n = 16', out: 'true' }, { in: 'n = 6', out: 'false' }, { in: 'n = 0', out: 'false' }],
    constraints: ['−2³¹ ≤ n ≤ 2³¹ − 1'],
    hints: ['How many 1-bits does a power of two have?', '`n & (n − 1)` removes the lowest 1-bit.'],
    approach: ['A power of two has exactly one 1-bit. Removing the lowest 1-bit with `n & (n − 1)` leaves 0 only in that case. Zero and negatives are excluded by `n > 0`.'],
    dry: ['n = 16 = 10000, n − 1 = 01111 → AND = 0 → true', 'n = 6 = 110, n − 1 = 101 → AND = 100 ≠ 0 → false'],
    code: code3({
      js: `
function isPowerOfTwo(n) {
  return n > 0 && (n & (n - 1)) === 0;
}`,
      ts: `
// alternative: the lowest set bit is the whole number
const isPowerOfTwo = (n: number): boolean => n > 0 && (n & -n) === n;`,
      py: `
def is_power_of_two(n):
    return n > 0 and n & (n - 1) == 0`,
    }, { file: 'isPowerOfTwo' }),
    time: 'O(1)', space: 'O(1)',
    test: { fn: 'isPowerOfTwo', starter: 'function isPowerOfTwo(n) {\n  \n}\n', cases: [[[1], true], [[16], true], [[6], false], [[0], false], [[-16], false], [[1073741824], true], [[1073741823], false]] },
    follow: [['Power of four (LeetCode 342)?', 'A power of two whose single 1-bit is in an even position: `n > 0 && (n & (n - 1)) === 0 && (n & 0x55555555) !== 0`.']],
  },
  {
    title: 'Number of 1 bits', lvl: 'E', pattern: 'Popcount', source: 'LeetCode 191',
    prompt: 'Given a non-negative integer `n` (treated as an unsigned 32-bit value), return how many bits are 1 (its Hamming weight).',
    examples: [{ in: 'n = 11', out: '3', why: '1011' }, { in: 'n = 128', out: '1' }, { in: 'n = 4294967293', out: '31' }],
    constraints: ['0 ≤ n < 2³²'],
    hints: ['Test the lowest bit, then shift right.', 'Faster: `n &= n − 1` clears one 1-bit per loop.'],
    approach: ['Kernighan’s loop: each `n &= n − 1` removes exactly one 1-bit, so the loop runs once per 1-bit. In JavaScript the value becomes a 32-bit signed int after the first `&`, which is fine — the loop still ends when all bits are cleared.'],
    dry: ['1011 → 1010 → 1000 → 0000: 3 steps'],
    code: code3({
      js: `
function hammingWeight(n) {
  let count = 0;
  while (n !== 0) {
    n &= n - 1;
    count++;
  }
  return count;
}`,
      ts: `
function hammingWeight(n: number): number {
  let count = 0;
  for (let k = 0; k < 32; k++) count += (n >>> k) & 1;   // check each of the 32 bits
  return count;
}`,
      py: `
def hamming_weight(n):
    return bin(n).count("1")      # or n.bit_count() in Python 3.10+`,
    }, { file: 'hammingWeight' }),
    time: 'O(number of 1-bits) ≤ O(32)', space: 'O(1)',
    test: { fn: 'hammingWeight', starter: 'function hammingWeight(n) {\n  \n}\n', cases: [[[11], 3], [[128], 1], [[0], 0], [[4294967293], 31], [[4294967295], 32], [[2147483648], 1]] },
  },
  {
    title: 'Counting bits', lvl: 'E', pattern: 'Bit DP', source: 'LeetCode 338',
    prompt: 'Return an array `ans` of length `n + 1` where `ans[i]` is the number of 1-bits in `i`. Aim for O(n).',
    examples: [{ in: 'n = 5', out: '[0, 1, 1, 2, 1, 2]' }],
    constraints: ['0 ≤ n ≤ 10⁵'],
    hints: ['How are the bits of `i` and `i >> 1` related?'],
    approach: ['`i >> 1` has the same bits as `i` without its lowest bit, and that answer is already computed. So `ans[i] = ans[i >> 1] + (i & 1)`.'],
    dry: ['ans[5] = ans[2] + 1 = 1 + 1 = 2 (101)', 'ans[4] = ans[2] + 0 = 1 (100)'],
    code: code3({
      js: `
function countBits(n) {
  const ans = new Array(n + 1).fill(0);
  for (let i = 1; i <= n; i++) ans[i] = ans[i >> 1] + (i & 1);
  return ans;
}`,
      ts: `
// alternative recurrence: remove the lowest 1-bit, add one
function countBits(n: number): number[] {
  const ans: number[] = [0];
  for (let i = 1; i <= n; i++) ans.push(ans[i & (i - 1)] + 1);
  return ans;
}`,
      py: `
def count_bits(n):
    ans = [0] * (n + 1)
    for i in range(1, n + 1):
        ans[i] = ans[i >> 1] + (i & 1)
    return ans`,
    }, { file: 'countBits' }),
    time: 'O(n)', space: 'O(n) for the output',
    test: { fn: 'countBits', starter: 'function countBits(n) {\n  \n}\n', cases: [[[0], [0]], [[2], [0, 1, 1]], [[5], [0, 1, 1, 2, 1, 2]], [[8], [0, 1, 1, 2, 1, 2, 2, 3, 1]]] },
  },
  {
    title: 'Single number', lvl: 'E', pattern: 'XOR cancel', source: 'LeetCode 136',
    prompt: 'Every element of `nums` appears twice except one. Return that one, in O(n) time and O(1) extra memory.',
    examples: [{ in: '[4, 1, 2, 1, 2]', out: '4' }, { in: '[1]', out: '1' }],
    constraints: ['1 ≤ nums.length ≤ 3·10⁴, odd length'],
    hints: ['What is `a ^ a`? What is `a ^ 0`?'],
    approach: ['XOR everything. Pairs cancel to 0 (`a ^ a = 0`) and 0 does not change the result (`a ^ 0 = a`); order does not matter.'],
    dry: ['0^4 = 4 → ^1 = 5 → ^2 = 7 → ^1 = 6 → ^2 = 4'],
    code: code3({
      js: `
function singleNumber(nums) {
  let x = 0;
  for (const v of nums) x ^= v;
  return x;
}`,
      ts: `
const singleNumber = (nums: number[]): number => nums.reduce((acc, v) => acc ^ v, 0);`,
      py: `
from functools import reduce
from operator import xor

def single_number(nums):
    return reduce(xor, nums, 0)`,
    }, { file: 'singleNumber' }),
    time: 'O(n)', space: 'O(1)',
    test: { fn: 'singleNumber', starter: 'function singleNumber(nums) {\n  \n}\n', cases: [[[[2, 2, 1]], 1], [[[4, 1, 2, 1, 2]], 4], [[[1]], 1], [[[-3, 7, 7]], -3], [[[0, 9, 9, 5, 5]], 0]] },
  },
  {
    title: 'Missing number', lvl: 'E', pattern: 'XOR cancel', source: 'LeetCode 268',
    prompt: '`nums` contains `n` distinct numbers from the range `0..n`. Return the one that is missing.',
    examples: [{ in: '[3, 0, 1]', out: '2' }, { in: '[9, 6, 4, 2, 3, 5, 7, 0, 1]', out: '8' }],
    constraints: ['1 ≤ n ≤ 10⁴'],
    hints: ['XOR every index 0..n and every value.', 'Or: expected sum minus actual sum.'],
    approach: ['Start with `x = n`, then XOR in every index `i` and value `nums[i]`. Every number 0..n appears twice (once as index/n, once as value) except the missing one.'],
    code: code3({
      js: `
function missingNumber(nums) {
  let x = nums.length;
  for (let i = 0; i < nums.length; i++) x ^= i ^ nums[i];
  return x;
}`,
      ts: `
// the sum formula: n(n + 1)/2 minus the actual sum
function missingNumber(nums: number[]): number {
  const n = nums.length;
  return (n * (n + 1)) / 2 - nums.reduce((a, b) => a + b, 0);
}`,
      py: `
def missing_number(nums):
    x = len(nums)
    for i, v in enumerate(nums):
        x ^= i ^ v
    return x`,
    }, { file: 'missingNumber' }),
    time: 'O(n)', space: 'O(1)',
    test: { fn: 'missingNumber', starter: 'function missingNumber(nums) {\n  \n}\n', cases: [[[[3, 0, 1]], 2], [[[0, 1]], 2], [[[9, 6, 4, 2, 3, 5, 7, 0, 1]], 8], [[[1]], 0], [[[0]], 1]] },
  },
  {
    title: 'Hamming distance', lvl: 'E', pattern: 'XOR + popcount', source: 'LeetCode 461',
    prompt: 'Return the number of positions at which the bits of `x` and `y` differ.',
    examples: [{ in: 'x = 1, y = 4', out: '2', why: '001 vs 100' }, { in: 'x = 3, y = 1', out: '1' }],
    constraints: ['0 ≤ x, y ≤ 2³¹ − 1'],
    hints: ['Which operator gives 1 exactly where bits differ?'],
    approach: ['`x ^ y` has a 1 exactly where they differ; count its 1-bits.'],
    code: code3({
      js: `
function hammingDistance(x, y) {
  let d = x ^ y, count = 0;
  while (d) { d &= d - 1; count++; }
  return count;
}`,
      ts: `
const hammingDistance = (x: number, y: number): number => (x ^ y).toString(2).split('1').length - 1;`,
      py: `
def hamming_distance(x, y):
    return bin(x ^ y).count("1")`,
    }, { file: 'hammingDistance' }),
    time: 'O(1)', space: 'O(1)',
    test: { fn: 'hammingDistance', starter: 'function hammingDistance(x, y) {\n  \n}\n', cases: [[[1, 4], 2], [[3, 1], 1], [[0, 0], 0], [[0, 2147483647], 31], [[93, 73], 2]] },
    follow: [['Total Hamming distance over all pairs (LeetCode 477)?', 'For each bit position count how many numbers have it set (`c`); that bit contributes `c · (n − c)` differing pairs. O(32 · n).']],
  },
  {
    title: 'Reverse bits', lvl: 'E', pattern: 'Shift in / shift out', source: 'LeetCode 190',
    prompt: 'Reverse the 32 bits of the unsigned integer `n` and return the result as an unsigned integer.',
    examples: [{ in: 'n = 43261596', out: '964176192', why: '00000010100101000001111010011100 → 00111001011110000010100101000000' }, { in: 'n = 4294967293', out: '3221225471' }],
    constraints: ['0 ≤ n < 2³²'],
    hints: ['Take the lowest bit of n and push it into the result from the right, 32 times.', 'In JavaScript finish with `>>> 0` to get an unsigned result.'],
    approach: ['Repeat 32 times: `res = (res << 1) | (n & 1)` then `n >>>= 1`. The first bit taken from n ends up in the highest position. JS shifts are 32-bit signed, so convert with `>>> 0` at the end.'],
    code: code3({
      js: `
function reverseBits(n) {
  let res = 0;
  for (let i = 0; i < 32; i++) {
    res = (res << 1) | (n & 1);
    n >>>= 1;
  }
  return res >>> 0;
}`,
      ts: `
// string version: pad to 32 bits, reverse, parse
const reverseBits = (n: number): number => parseInt((n >>> 0).toString(2).padStart(32, '0').split('').reverse().join(''), 2);`,
      py: `
def reverse_bits(n):
    res = 0
    for _ in range(32):
        res = (res << 1) | (n & 1)
        n >>= 1
    return res          # or: int(format(n, "032b")[::-1], 2)`,
    }, { file: 'reverseBits' }),
    time: 'O(32)', space: 'O(1)',
    test: { fn: 'reverseBits', starter: 'function reverseBits(n) {\n  \n}\n', cases: [[[43261596], 964176192], [[4294967293], 3221225471], [[0], 0], [[1], 2147483648], [[2147483648], 1]] },
    follow: [['Called millions of times?', 'Precompute the reverse of every byte (256 entries) and combine 4 lookups; or use the divide-and-conquer swaps (swap halves, then quarters, … with masks 0x0000FFFF, 0x00FF00FF, 0x0F0F0F0F, 0x33333333, 0x55555555).']],
  },
  {
    title: 'Number complement', lvl: 'E', pattern: 'Build a mask', source: 'LeetCode 476',
    prompt: 'Flip every bit of the positive integer `num` up to its highest 1-bit (no leading zeros) and return the result.',
    examples: [{ in: 'num = 5', out: '2', why: '101 → 010' }, { in: 'num = 1', out: '0' }],
    constraints: ['1 ≤ num < 2³¹'],
    hints: ['`~num` flips too many bits (all 32).', 'Build a mask of ones as wide as num and XOR with it.'],
    approach: ['Make `mask` = all ones as long as `num` (for 5 = 101, mask = 111), then `num ^ mask` flips just those bits.'],
    code: code3({
      js: `
function findComplement(num) {
  let mask = 1;
  while (mask < num) mask = (mask << 1) | 1;   // 1, 11, 111, …
  return num ^ mask;
}`,
      ts: `
function findComplement(num: number): number {
  const width = 32 - Math.clz32(num);           // number of significant bits
  const mask = 2 ** width - 1;                  // not (1 << width) - 1: 1 << 31 is negative in JS
  return num ^ mask;
}`,
      py: `
def find_complement(num):
    mask = (1 << num.bit_length()) - 1
    return num ^ mask`,
    }, { file: 'findComplement' }),
    time: 'O(bits)', space: 'O(1)',
    test: { fn: 'findComplement', starter: 'function findComplement(num) {\n  \n}\n', cases: [[[5], 2], [[1], 0], [[7], 0], [[10], 5], [[2147483647], 0], [[8], 7]] },
  },
  {
    title: 'Subsets with a bitmask', lvl: 'M', pattern: 'Enumerate masks', source: 'LeetCode 78',
    prompt: 'Return all subsets of the distinct integers `nums` (the power set). Any order is accepted.',
    examples: [{ in: '[1, 2, 3]', out: '[[], [1], [2], [1, 2], [3], [1, 3], [2, 3], [1, 2, 3]]' }, { in: '[0]', out: '[[], [0]]' }],
    constraints: ['1 ≤ nums.length ≤ 10'],
    hints: ['There are 2ⁿ subsets — one for each number from 0 to 2ⁿ − 1.', 'Bit k of the mask says whether `nums[k]` is included.'],
    approach: ['Loop `mask` from 0 to `(1 << n) − 1`. For each mask build the subset of `nums[k]` whose bit k is set.'],
    dry: ['mask 5 = 101 → nums[0], nums[2] → [1, 3]'],
    code: code3({
      js: `
function subsets(nums) {
  const out = [];
  for (let mask = 0; mask < 1 << nums.length; mask++) {
    const s = [];
    for (let k = 0; k < nums.length; k++) if ((mask >> k) & 1) s.push(nums[k]);
    out.push(s);
  }
  return out;
}`,
      ts: `
// iterative doubling — no bits: every existing subset, with and without the new item
function subsets(nums: number[]): number[][] {
  let out: number[][] = [[]];
  for (const x of nums) out = [...out, ...out.map((s) => [...s, x])];
  return out;
}`,
      py: `
def subsets(nums):
    n = len(nums)
    return [[nums[k] for k in range(n) if mask >> k & 1] for mask in range(1 << n)]`,
    }, { file: 'subsets' }),
    time: 'O(n · 2ⁿ)', space: 'O(n · 2ⁿ) for the output',
    test: { fn: 'subsets', anyOrder: 'deep', starter: 'function subsets(nums) {\n  \n}\n', cases: [[[[1, 2, 3]], [[], [1], [2], [1, 2], [3], [1, 3], [2, 3], [1, 2, 3]]], [[[0]], [[], [0]]], [[[5, 9]], [[], [5], [9], [5, 9]]]] },
    follow: [['Duplicates in nums (LeetCode 90)?', 'Sort first, then use backtracking that skips an item equal to the previous one at the same depth — masks would generate duplicate subsets.']],
  },
  {
    title: 'Sum of two integers without + or −', lvl: 'M', pattern: 'XOR + carry', source: 'LeetCode 371',
    prompt: 'Return `a + b` without using the operators `+` and `-`.',
    examples: [{ in: 'a = 1, b = 2', out: '3' }, { in: 'a = -2, b = 3', out: '1' }],
    constraints: ['−1000 ≤ a, b ≤ 1000'],
    hints: ['XOR adds bits without carrying.', 'The carries are `(a & b) << 1`. Repeat until there is no carry.'],
    approach: ['`sum = a ^ b` is the addition ignoring carries; `carry = (a & b) << 1` are the carries. Add them the same way until the carry is 0. JavaScript’s 32-bit wrap handles negatives; Python must mask to 32 bits and convert back.'],
    dry: ['a = 5 (101), b = 3 (011): sum 110, carry 010 → sum 100, carry 100 → sum 000, carry 1000 → sum 1000, carry 0 → 8'],
    code: code3({
      js: `
function getSum(a, b) {
  while (b !== 0) {
    const carry = (a & b) << 1;
    a ^= b;
    b = carry;
  }
  return a;
}`,
      ts: `
const getSum = (a: number, b: number): number => (b === 0 ? a : getSum(a ^ b, (a & b) << 1));`,
      py: `
def get_sum(a, b):
    MASK = 0xFFFFFFFF
    while b & MASK:
        a, b = (a ^ b) & MASK, ((a & b) << 1) & MASK
    a &= MASK
    return a if a < 0x80000000 else ~(a ^ MASK)`,
    }, { file: 'getSum' }),
    time: 'O(32)', space: 'O(1)',
    test: { fn: 'getSum', starter: 'function getSum(a, b) {\n  \n}\n', cases: [[[1, 2], 3], [[-2, 3], 1], [[5, 3], 8], [[-7, -8], -15], [[0, 0], 0], [[1000, -1000], 0], [[-1, 1], 0]] },
  },
  {
    title: 'Single number II (others appear 3 times)', lvl: 'M', pattern: 'Count bits mod 3', source: 'LeetCode 137',
    prompt: 'Every element appears **three** times except one, which appears once. Return it in O(n) time and O(1) extra memory.',
    examples: [{ in: '[2, 2, 3, 2]', out: '3' }, { in: '[0, 1, 0, 1, 0, 1, 99]', out: '99' }],
    constraints: ['Values fit in 32-bit signed integers; may be negative'],
    hints: ['XOR no longer cancels triples.', 'For each of the 32 bit positions, count how many numbers have it set. What does `count % 3` tell you?'],
    approach: ['For each bit position, the triples contribute a multiple of 3 to the count of 1s, so `count % 3` is that bit of the single number. Rebuild it bit by bit. In JavaScript `| 0` makes bit 31 the sign; in Python subtract 2³² when bit 31 is set.'],
    code: code3({
      js: `
function singleNumberII(nums) {
  let result = 0;
  for (let k = 0; k < 32; k++) {
    let count = 0;
    for (const x of nums) count += (x >> k) & 1;
    if (count % 3) result |= 1 << k;
  }
  return result | 0;
}`,
      ts: `
// constant-time-per-item state machine: 'ones' and 'twos' hold bits seen 1 and 2 times (mod 3)
function singleNumberII(nums: number[]): number {
  let ones = 0, twos = 0;
  for (const x of nums) {
    ones = (ones ^ x) & ~twos;
    twos = (twos ^ x) & ~ones;
  }
  return ones;
}`,
      py: `
def single_number_ii(nums):
    result = 0
    for k in range(32):
        count = sum((x >> k) & 1 for x in nums)
        if count % 3:
            result |= 1 << k
    return result - (1 << 32) if result >> 31 else result`,
    }, { file: 'singleNumberII' }),
    time: 'O(32 · n)', space: 'O(1)',
    test: { fn: 'singleNumberII', starter: 'function singleNumberII(nums) {\n  \n}\n', cases: [[[[2, 2, 3, 2]], 3], [[[0, 1, 0, 1, 0, 1, 99]], 99], [[[-2, -2, 1, 1, 4, 1, 4, 4, -4, -2]], -4], [[[7]], 7], [[[-1, -1, -1, 0]], 0]] },
  },
  {
    title: 'Single number III (two uniques)', lvl: 'M', pattern: 'XOR + split by a bit', source: 'LeetCode 260',
    prompt: 'Exactly two elements appear once and all others appear twice. Return the two (any order) in O(n) time and O(1) memory.',
    examples: [{ in: '[1, 2, 1, 3, 2, 5]', out: '[3, 5]' }, { in: '[-1, 0]', out: '[-1, 0]' }],
    constraints: ['2 ≤ nums.length ≤ 3·10⁴'],
    hints: ['XOR of everything is `a ^ b` — not zero, because a ≠ b.', 'Pick any 1-bit of `a ^ b`: a and b differ there. Split the numbers by that bit.'],
    approach: ['`both = XOR of all = a ^ b`. Its lowest set bit `both & −both` is a position where a and b differ. XOR only the numbers with that bit set: pairs still cancel, leaving one of the uniques `a`; the other is `both ^ a`.'],
    code: code3({
      js: `
function singleNumberIII(nums) {
  const both = nums.reduce((acc, x) => acc ^ x, 0);
  const bit = both & -both;
  let a = 0;
  for (const x of nums) if (x & bit) a ^= x;
  return [a, both ^ a];
}`,
      ts: `
// the plain way with a Set (O(n) memory) — good to compare
function singleNumberIII(nums: number[]): number[] {
  const seen = new Set<number>();
  for (const x of nums) (seen.has(x) ? seen.delete(x) : seen.add(x));
  return [...seen];
}`,
      py: `
def single_number_iii(nums):
    both = 0
    for x in nums:
        both ^= x
    bit = both & -both
    a = 0
    for x in nums:
        if x & bit:
            a ^= x
    return [a, both ^ a]`,
    }, { file: 'singleNumberIII' }),
    time: 'O(n)', space: 'O(1)',
    test: { fn: 'singleNumberIII', anyOrder: true, starter: 'function singleNumberIII(nums) {\n  \n}\n', cases: [[[[1, 2, 1, 3, 2, 5]], [3, 5]], [[[-1, 0]], [-1, 0]], [[[0, 1]], [0, 1]], [[[4, 4, 7, 9, 9, -3]], [7, -3]]] },
  },
  {
    title: 'Gray code', lvl: 'M', pattern: 'i ^ (i >> 1)', source: 'LeetCode 89',
    prompt: 'Return a sequence of all `2ⁿ` n-bit numbers starting at 0 where each neighbour differs in exactly one bit — the standard reflected Gray code.',
    examples: [{ in: 'n = 2', out: '[0, 1, 3, 2]', why: '00, 01, 11, 10' }, { in: 'n = 1', out: '[0, 1]' }],
    constraints: ['1 ≤ n ≤ 16'],
    hints: ['There is a one-line formula for the i-th Gray code.'],
    approach: ['The i-th reflected Gray code is `i ^ (i >> 1)`. Going from i to i + 1 flips a run of low bits; XOR-ing with the shifted copy cancels all but one of those flips.'],
    code: code3({
      js: `
function grayCode(n) {
  const out = [];
  for (let i = 0; i < 1 << n; i++) out.push(i ^ (i >> 1));
  return out;
}`,
      ts: `
// reflect-and-prefix construction: mirror the list and set the new top bit on the mirrored half
function grayCode(n: number): number[] {
  let out = [0];
  for (let k = 0; k < n; k++) out = [...out, ...[...out].reverse().map((x) => x | (1 << k))];
  return out;
}`,
      py: `
def gray_code(n):
    return [i ^ (i >> 1) for i in range(1 << n)]`,
    }, { file: 'grayCode' }),
    time: 'O(2ⁿ)', space: 'O(2ⁿ) for the output',
    test: { fn: 'grayCode', starter: 'function grayCode(n) {\n  \n}\n', cases: [[[1], [0, 1]], [[2], [0, 1, 3, 2]], [[3], [0, 1, 3, 2, 6, 7, 5, 4]]] },
  },
  {
    title: 'Bitwise AND of a range', lvl: 'M', pattern: 'Common prefix', source: 'LeetCode 201',
    prompt: 'Return the bitwise AND of all integers from `left` to `right` inclusive.',
    examples: [{ in: 'left = 5, right = 7', out: '4', why: '101 & 110 & 111 = 100' }, { in: 'left = 1, right = 2147483647', out: '0' }],
    constraints: ['0 ≤ left ≤ right ≤ 2³¹ − 1'],
    hints: ['Looping over the range is far too slow.', 'Any bit below the point where left and right first differ becomes 0 somewhere in the range.'],
    approach: ['The answer is the common binary prefix of `left` and `right`, followed by zeros. Shift both right until they are equal, counting shifts, then shift back.'],
    code: code3({
      js: `
function rangeBitwiseAnd(left, right) {
  let shift = 0;
  while (left !== right) { left >>= 1; right >>= 1; shift++; }
  return left << shift;
}`,
      ts: `
// remove the lowest 1-bit of right while it is bigger than left
function rangeBitwiseAnd(left: number, right: number): number {
  while (right > left) right &= right - 1;
  return right;
}`,
      py: `
def range_bitwise_and(left, right):
    shift = 0
    while left != right:
        left >>= 1
        right >>= 1
        shift += 1
    return left << shift`,
    }, { file: 'rangeBitwiseAnd' }),
    time: 'O(32)', space: 'O(1)',
    test: { fn: 'rangeBitwiseAnd', starter: 'function rangeBitwiseAnd(left, right) {\n  \n}\n', cases: [[[5, 7], 4], [[0, 0], 0], [[1, 2147483647], 0], [[12, 15], 12], [[6, 6], 6], [[16, 31], 16]] },
  },
  {
    title: 'Max product of word lengths', lvl: 'M', pattern: 'Letter-set masks', source: 'LeetCode 318',
    prompt: 'Return the maximum `len(a) · len(b)` over pairs of words that share **no** letters (lowercase only). Return 0 if no such pair exists.',
    examples: [{ in: '["abcw","baz","foo","bar","xtfn","abcdef"]', out: '16', why: '"abcw" · "xtfn"' }, { in: '["a","aa","aaa","aaaa"]', out: '0' }],
    constraints: ['2 ≤ words.length ≤ 1000, word length ≤ 1000'],
    hints: ['Comparing letters of every pair is slow.', 'Store each word’s set of letters as a 26-bit mask; two words share no letters when `maskA & maskB === 0`.'],
    approach: ['Precompute a mask per word (`mask |= 1 << (ch − "a")`). Then for each pair, a single AND tells whether they overlap. O(L + n²) instead of O(n² · L).'],
    code: code3({
      js: `
function maxProduct(words) {
  const masks = words.map((w) => {
    let m = 0;
    for (const ch of w) m |= 1 << (ch.charCodeAt(0) - 97);
    return m;
  });
  let best = 0;
  for (let i = 0; i < words.length; i++)
    for (let j = i + 1; j < words.length; j++)
      if ((masks[i] & masks[j]) === 0) best = Math.max(best, words[i].length * words[j].length);
  return best;
}`,
      ts: `
// keep only the longest word per mask — fewer pairs to compare
function maxProduct(words: string[]): number {
  const longest = new Map<number, number>();
  for (const w of words) {
    let m = 0;
    for (const ch of w) m |= 1 << (ch.charCodeAt(0) - 97);
    longest.set(m, Math.max(longest.get(m) ?? 0, w.length));
  }
  let best = 0;
  for (const [a, la] of longest) for (const [b, lb] of longest) if ((a & b) === 0) best = Math.max(best, la * lb);
  return best;
}`,
      py: `
def max_product(words):
    masks = []
    for w in words:
        m = 0
        for ch in w:
            m |= 1 << (ord(ch) - 97)
        masks.append(m)
    best = 0
    for i in range(len(words)):
        for j in range(i + 1, len(words)):
            if masks[i] & masks[j] == 0:
                best = max(best, len(words[i]) * len(words[j]))
    return best`,
    }, { file: 'maxProduct' }),
    time: 'O(total letters + n²)', space: 'O(n)',
    test: { fn: 'maxProduct', starter: 'function maxProduct(words) {\n  \n}\n', cases: [[[['abcw', 'baz', 'foo', 'bar', 'xtfn', 'abcdef']], 16], [[['a', 'ab', 'abc', 'd', 'cd', 'bcd', 'abcd']], 4], [[['a', 'aa', 'aaa', 'aaaa']], 0], [[['ab', 'cd']], 4]] },
  },
];
