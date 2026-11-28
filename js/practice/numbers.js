// Practice problems for "Number Manipulation".
import { code3 } from '../engine/build.js';

export default [
  {
    title: 'Add digits (digital root)', lvl: 'E', pattern: 'Digit loop / math', source: 'LeetCode 258',
    prompt: 'Repeatedly add the digits of `num` until one digit remains. Return it.',
    examples: [{ in: 'num = 38', out: '2', why: '3 + 8 = 11 → 1 + 1 = 2' }, { in: 'num = 0', out: '0' }],
    hints: ['Simulate with a digit-sum loop.', 'Follow-up: an O(1) formula exists — look at num mod 9.'],
    approach: ['Loop: while `num ≥ 10`, replace it with its digit sum. O(1) formula: `num === 0 ? 0 : 1 + (num − 1) % 9`, because a number and its digit sum leave the same remainder mod 9.'],
    code: code3({
      js: `
function addDigits(num) {
  while (num >= 10) {
    let s = 0;
    for (let x = num; x > 0; x = Math.floor(x / 10)) s += x % 10;
    num = s;
  }
  return num;
}`,
      ts: `
const addDigits = (num: number): number => (num === 0 ? 0 : 1 + ((num - 1) % 9));`,
      py: `
def add_digits(num):
    while num >= 10:
        num = sum(int(d) for d in str(num))
    return num`,
    }, { file: 'addDigits' }),
    time: 'O(log n) loop · O(1) formula', space: 'O(1)',
    test: { fn: 'addDigits', starter: 'function addDigits(num) {\n  \n}\n', cases: [[[38], 2], [[0], 0], [[9], 9], [[10], 1], [[999999999], 9]] },
  },
  {
    title: 'Palindrome number', lvl: 'E', pattern: 'Reverse half the digits', source: 'LeetCode 9',
    prompt: 'Return `true` if the integer reads the same backwards. Solve it without converting to a string.',
    examples: [{ in: 'x = 121', out: 'true' }, { in: 'x = -121', out: 'false' }, { in: 'x = 10', out: 'false' }],
    hints: ['Negative numbers are never palindromes; neither are numbers ending in 0 (except 0).', 'Reverse only the second half and compare with the first half.'],
    approach: ['Pop digits from `x` and push them onto `half` until `half ≥ x`. For even lengths `x === half`; for odd lengths the middle digit sits in `half`, so compare `x === floor(half / 10)`. O(log n), no overflow.'],
    code: code3({
      js: `
function isPalindrome(x) {
  if (x < 0 || (x % 10 === 0 && x !== 0)) return false;
  let half = 0;
  while (x > half) { half = half * 10 + (x % 10); x = Math.floor(x / 10); }
  return x === half || x === Math.floor(half / 10);
}`,
      ts: `
function isPalindrome(x: number): boolean {
  if (x < 0) return false;
  let rev = 0;
  for (let n = x; n > 0; n = Math.floor(n / 10)) rev = rev * 10 + (n % 10);   // full reverse
  return rev === x;
}`,
      py: `
def is_palindrome(x):
    if x < 0 or (x % 10 == 0 and x != 0):
        return False
    half = 0
    while x > half:
        x, d = divmod(x, 10)
        half = half * 10 + d
    return x == half or x == half // 10`,
    }, { file: 'palindromeNumber' }),
    time: 'O(log n)', space: 'O(1)',
    test: { fn: 'isPalindrome', starter: 'function isPalindrome(x) {\n  \n}\n', cases: [[[121], true], [[-121], false], [[10], false], [[0], true], [[1221], true], [[12321], true], [[123], false]] },
  },
  {
    title: 'Reverse integer (32-bit)', lvl: 'M', pattern: 'Digit loop + overflow check', source: 'LeetCode 7',
    prompt: 'Reverse the digits of a signed 32-bit integer. If the result is outside `[−2³¹, 2³¹ − 1]`, return 0.',
    examples: [{ in: 'x = 123', out: '321' }, { in: 'x = -123', out: '-321' }, { in: 'x = 120', out: '21' }, { in: 'x = 1534236469', out: '0' }],
    hints: ['Handle the sign separately.', 'Check the range at the end (or before each step in strict 32-bit languages).'],
    approach: ['Pop digits with `% 10`, push with `r * 10 + d`, restore the sign, then return 0 if out of range. O(digits).'],
    code: code3({
      js: `
function reverse(x) {
  let n = Math.abs(x), r = 0;
  while (n > 0) { r = r * 10 + (n % 10); n = Math.floor(n / 10); }
  r = x < 0 ? -r : r;
  return r < -(2 ** 31) || r > 2 ** 31 - 1 ? 0 : r;
}`,
      ts: `
function reverse(x: number): number {
  const r = Number(String(Math.abs(x)).split('').reverse().join('')) * Math.sign(x);
  return Math.abs(r) > 2 ** 31 - (r < 0 ? 0 : 1) ? 0 : r || 0;
}`,
      py: `
def reverse(x):
    r = int(str(abs(x))[::-1]) * (-1 if x < 0 else 1)
    return r if -2 ** 31 <= r <= 2 ** 31 - 1 else 0`,
    }, { file: 'reverseInteger' }),
    time: 'O(log n)', space: 'O(1)',
    test: { fn: 'reverse', starter: 'function reverse(x) {\n  \n}\n', cases: [[[123], 321], [[-123], -321], [[120], 21], [[0], 0], [[1534236469], 0], [[-2147483412], -2143847412]] },
  },
  {
    title: 'Count primes', lvl: 'M', pattern: 'Sieve of Eratosthenes', source: 'LeetCode 204',
    prompt: 'Return how many prime numbers are strictly less than `n`.',
    examples: [{ in: 'n = 10', out: '4', why: '2, 3, 5, 7' }, { in: 'n = 0', out: '0' }],
    hints: ['Testing each number separately is too slow for large n.', 'Cross out multiples of each prime, starting at p × p.'],
    approach: ['Sieve: a byte array of size n; for every p with `p × p < n` that is not crossed out, cross out `p², p² + p, …`. Count what remains from 2 upwards. O(n log log n).'],
    code: code3({
      js: `
function countPrimes(n) {
  if (n < 3) return 0;
  const comp = new Uint8Array(n);
  for (let p = 2; p * p < n; p++) if (!comp[p]) for (let m = p * p; m < n; m += p) comp[m] = 1;
  let c = 0;
  for (let i = 2; i < n; i++) if (!comp[i]) c++;
  return c;
}`,
      ts: `
function countPrimes(n: number): number {
  const isPrime = new Array<boolean>(Math.max(n, 2)).fill(true);
  isPrime[0] = isPrime[1] = false;
  for (let p = 2; p * p < n; p++) if (isPrime[p]) for (let m = p * p; m < n; m += p) isPrime[m] = false;
  return isPrime.slice(0, n).filter(Boolean).length;
}`,
      py: `
import math

def count_primes(n):
    if n < 3:
        return 0
    is_p = bytearray([1]) * n
    is_p[0] = is_p[1] = 0
    for p in range(2, math.isqrt(n - 1) + 1):
        if is_p[p]:
            is_p[p * p::p] = bytes(len(range(p * p, n, p)))
    return sum(is_p)`,
    }, { file: 'countPrimes' }),
    time: 'O(n log log n)', space: 'O(n)',
    test: { fn: 'countPrimes', starter: 'function countPrimes(n) {\n  \n}\n', cases: [[[10], 4], [[0], 0], [[1], 0], [[2], 0], [[3], 1], [[100], 25], [[10000], 1229]] },
  },
  {
    title: 'GCD and LCM of an array', lvl: 'E', pattern: 'Euclid',
    prompt: 'Return `[gcd, lcm]` of all positive integers in `nums` (the LCM fits in a safe integer).',
    examples: [{ in: 'nums = [12, 18, 30]', out: '[6, 180]' }, { in: 'nums = [7]', out: '[7, 7]' }],
    hints: ['gcd(a, b) = gcd(b, a % b); gcd(a, 0) = a.', 'Fold the array: gcd of the first two, then with the third…', 'lcm(a, b) = a / gcd(a, b) × b.'],
    approach: ['Reduce with Euclid’s gcd, and separately reduce with `lcm(a, b) = a / gcd(a, b) * b` (dividing first keeps numbers small). O(n log max).'],
    code: code3({
      js: `
function gcdLcm(nums) {
  const gcd = (a, b) => (b === 0 ? a : gcd(b, a % b));
  const lcm = (a, b) => (a / gcd(a, b)) * b;
  return [nums.reduce(gcd), nums.reduce(lcm)];
}`,
      ts: `
function gcdLcm(nums: number[]): [number, number] {
  const gcd = (a: number, b: number): number => { while (b) [a, b] = [b, a % b]; return a; };
  let g = nums[0], l = nums[0];
  for (const x of nums.slice(1)) { g = gcd(g, x); l = (l / gcd(l, x)) * x; }
  return [g, l];
}`,
      py: `
import math
from functools import reduce

def gcd_lcm(nums):
    return [reduce(math.gcd, nums), reduce(math.lcm, nums)]`,
    }, { file: 'gcdLcm' }),
    time: 'O(n log max)', space: 'O(1)',
    test: { fn: 'gcdLcm', starter: 'function gcdLcm(nums) {\n  \n}\n', cases: [[[[12, 18, 30]], [6, 180]], [[[7]], [7, 7]], [[[4, 6]], [2, 12]], [[[5, 7, 11]], [1, 385]], [[[8, 8, 8]], [8, 8]]] },
  },
  {
    title: 'Pow(x, n)', lvl: 'M', pattern: 'Fast exponentiation', source: 'LeetCode 50',
    prompt: 'Implement `myPow(x, n)` = xⁿ for a float `x` and an integer `n` (possibly negative) **without** `**` or `Math.pow`, in O(log |n|).',
    examples: [{ in: 'x = 2, n = 10', out: '1024' }, { in: 'x = 2, n = -2', out: '0.25' }, { in: 'x = 2.1, n = 3', out: '9.261' }],
    hints: ['xⁿ = (x²)^(n/2) when n is even.', 'Negative n: compute (1/x)^|n|.'],
    approach: ['Square-and-multiply: while `n > 0`, if the lowest bit of n is 1 multiply the result by x; square x; halve n. For negative n, invert x first. O(log |n|) multiplications.'],
    code: code3({
      js: `
function myPow(x, n) {
  if (n < 0) { x = 1 / x; n = -n; }
  let result = 1;
  while (n > 0) {
    if (n % 2 === 1) result *= x;
    x *= x;
    n = Math.floor(n / 2);
  }
  return result;
}`,
      ts: `
function myPow(x: number, n: number): number {
  if (n === 0) return 1;
  if (n < 0) return 1 / myPow(x, -n);
  const half = myPow(x, Math.floor(n / 2));        // recursive halving
  return n % 2 === 0 ? half * half : half * half * x;
}`,
      py: `
def my_pow(x, n):
    if n < 0:
        x, n = 1 / x, -n
    result = 1.0
    while n:
        if n & 1:
            result *= x
        x *= x
        n >>= 1
    return result`,
    }, { file: 'myPow' }),
    time: 'O(log n)', space: 'O(1)',
    test: { fn: 'myPow', approx: true, starter: 'function myPow(x, n) {\n  \n}\n', cases: [[[2, 10], 1024], [[2, -2], 0.25], [[2.1, 3], 9.261], [[1, 2147483647], 1], [[3, 0], 1], [[-2, 3], -8]] },
  },
  {
    title: 'Integer square root', lvl: 'E', pattern: 'Binary search on the answer', source: 'LeetCode 69',
    prompt: 'Return ⌊√x⌋ for a non-negative integer x **without** `Math.sqrt`, `**` or `math.isqrt`.',
    examples: [{ in: 'x = 8', out: '2' }, { in: 'x = 16', out: '4' }],
    hints: ['The answer is the largest k with k × k ≤ x.', 'k × k grows with k — so you can binary-search k.'],
    approach: ['Binary search k in `[0, x]`: if `mid × mid ≤ x` the answer is at least mid (move lo up and remember mid), otherwise move hi down. O(log x). Newton’s method converges even faster.'],
    code: code3({
      js: `
function mySqrt(x) {
  let lo = 0, hi = x, ans = 0;
  while (lo <= hi) {
    const mid = Math.floor((lo + hi) / 2);
    if (mid * mid <= x) { ans = mid; lo = mid + 1; } else hi = mid - 1;
  }
  return ans;
}`,
      ts: `
// Newton's method on integers: r = (r + x / r) / 2
function mySqrt(x: number): number {
  if (x < 2) return x;
  let r = x;
  while (r * r > x) r = Math.floor((r + Math.floor(x / r)) / 2);
  return r;
}`,
      py: `
def my_sqrt(x):
    lo, hi, ans = 0, x, 0
    while lo <= hi:
        mid = (lo + hi) // 2
        if mid * mid <= x:
            ans, lo = mid, mid + 1
        else:
            hi = mid - 1
    return ans`,
    }, { file: 'mySqrt' }),
    time: 'O(log x)', space: 'O(1)',
    test: { fn: 'mySqrt', starter: 'function mySqrt(x) {\n  \n}\n', cases: [[[8], 2], [[16], 4], [[0], 0], [[1], 1], [[2147395599], 46339]] },
  },
  {
    title: 'Power of three', lvl: 'E', pattern: 'Repeated division', source: 'LeetCode 326',
    prompt: 'Return `true` if `n` is a power of three (1, 3, 9, 27, …).',
    examples: [{ in: 'n = 27', out: 'true' }, { in: 'n = 0', out: 'false' }, { in: 'n = 45', out: 'false' }],
    hints: ['Keep dividing by 3 while it divides evenly; what must be left?'],
    approach: ['If `n ≤ 0` return false. Divide by 3 while `n % 3 === 0`; it is a power of three exactly when you end at 1. O(log n). Trick: the largest 32-bit power of 3 is 3¹⁹ = 1162261467, and a positive n is a power of 3 iff it divides that number.'],
    code: code3({
      js: `
function isPowerOfThree(n) {
  if (n <= 0) return false;
  while (n % 3 === 0) n /= 3;
  return n === 1;
}`,
      ts: `
const isPowerOfThree = (n: number): boolean => n > 0 && 1162261467 % n === 0;`,
      py: `
def is_power_of_three(n):
    if n <= 0:
        return False
    while n % 3 == 0:
        n //= 3
    return n == 1`,
    }, { file: 'powerOfThree' }),
    time: 'O(log n)', space: 'O(1)',
    test: { fn: 'isPowerOfThree', starter: 'function isPowerOfThree(n) {\n  \n}\n', cases: [[[27], true], [[0], false], [[45], false], [[1], true], [[-3], false], [[1162261467], true]] },
  },
  {
    title: 'Plus one', lvl: 'E', pattern: 'Carry from the right', source: 'LeetCode 66',
    prompt: 'A large integer is given as an array of digits (most significant first). Add one and return the digits.',
    examples: [{ in: 'digits = [1,2,3]', out: '[1,2,4]' }, { in: 'digits = [9,9]', out: '[1,0,0]' }],
    hints: ['Walk from the last digit; a 9 becomes 0 and carries.', 'If every digit was 9, add a leading 1.'],
    approach: ['From the right: if the digit is below 9, increment it and return. Otherwise set it to 0 and continue (carry). If the loop finishes, prepend 1. O(n). (Converting to a number would overflow for long arrays.)'],
    code: code3({
      js: `
function plusOne(digits) {
  const d = [...digits];
  for (let i = d.length - 1; i >= 0; i--) {
    if (d[i] < 9) { d[i]++; return d; }
    d[i] = 0;
  }
  return [1, ...d];
}`,
      ts: `
const plusOne = (digits: number[]): number[] =>
  String(BigInt(digits.join('')) + 1n).split('').map(Number);   // BigInt shortcut`,
      py: `
def plus_one(digits):
    d = list(digits)
    for i in range(len(d) - 1, -1, -1):
        if d[i] < 9:
            d[i] += 1
            return d
        d[i] = 0
    return [1] + d`,
    }, { file: 'plusOne' }),
    time: 'O(n)', space: 'O(n)',
    test: { fn: 'plusOne', starter: 'function plusOne(digits) {\n  \n}\n', cases: [[[[1, 2, 3]], [1, 2, 4]], [[[9, 9]], [1, 0, 0]], [[[0]], [1]], [[[4, 3, 2, 1]], [4, 3, 2, 2]], [[[9, 8, 9]], [9, 9, 0]]] },
  },
  {
    title: 'Add binary strings', lvl: 'E', pattern: 'Carry addition', source: 'LeetCode 67',
    prompt: 'Given two binary strings, return their sum as a binary string — without converting the whole strings to numbers.',
    examples: [{ in: 'a = "11", b = "1"', out: '"100"' }, { in: 'a = "1010", b = "1011"', out: '"10101"' }],
    hints: ['Add from the right with a carry, like on paper.', 'digit = sum % 2, carry = floor(sum / 2).'],
    approach: ['Two indexes from the ends and a carry. Each step: `sum = carry + bitA + bitB`, push `sum % 2`, `carry = sum >> 1`. Continue while either string or the carry remains, then reverse. O(max(m, n)).'],
    code: code3({
      js: `
function addBinary(a, b) {
  let i = a.length - 1, j = b.length - 1, carry = 0;
  const out = [];
  while (i >= 0 || j >= 0 || carry) {
    const sum = carry + (i >= 0 ? +a[i--] : 0) + (j >= 0 ? +b[j--] : 0);
    out.push(sum % 2);
    carry = sum >> 1;
  }
  return out.reverse().join('');
}`,
      ts: `
const addBinary = (a: string, b: string): string => (BigInt('0b' + a) + BigInt('0b' + b)).toString(2);`,
      py: `
def add_binary(a, b):
    i, j, carry, out = len(a) - 1, len(b) - 1, 0, []
    while i >= 0 or j >= 0 or carry:
        s = carry + (int(a[i]) if i >= 0 else 0) + (int(b[j]) if j >= 0 else 0)
        out.append(str(s % 2))
        carry = s // 2
        i, j = i - 1, j - 1
    return "".join(reversed(out))
# shortcut: bin(int(a, 2) + int(b, 2))[2:]`,
    }, { file: 'addBinary' }),
    time: 'O(max(m, n))', space: 'O(max(m, n))',
    test: { fn: 'addBinary', starter: 'function addBinary(a, b) {\n  \n}\n', cases: [[['11', '1'], '100'], [['1010', '1011'], '10101'], [['0', '0'], '0'], [['1', '111'], '1000']] },
  },
  {
    title: 'Excel column number', lvl: 'E', pattern: 'Base conversion', source: 'LeetCode 171',
    prompt: 'Convert an Excel column title to its number: A → 1, Z → 26, AA → 27, AB → 28, ZY → 701.',
    examples: [{ in: 'columnTitle = "AB"', out: '28' }, { in: 'columnTitle = "ZY"', out: '701' }],
    hints: ['It is base 26, with digits A=1 … Z=26.', 'value = value × 26 + digit, from left to right.'],
    approach: ['For each letter: `v = v * 26 + (code − 64)`. O(length).'],
    code: code3({
      js: `
function titleToNumber(columnTitle) {
  let v = 0;
  for (const ch of columnTitle) v = v * 26 + (ch.charCodeAt(0) - 64);
  return v;
}`,
      ts: `
const titleToNumber = (t: string): number => [...t].reduce((v, ch) => v * 26 + ch.charCodeAt(0) - 64, 0);`,
      py: `
def title_to_number(column_title):
    v = 0
    for ch in column_title:
        v = v * 26 + ord(ch) - 64
    return v`,
    }, { file: 'excelColumn' }),
    time: 'O(n)', space: 'O(1)',
    test: { fn: 'titleToNumber', starter: 'function titleToNumber(columnTitle) {\n  \n}\n', cases: [[['A'], 1], [['AB'], 28], [['ZY'], 701], [['FXSHRXW'], 2147483647]] },
  },
  {
    title: 'Happy number', lvl: 'E', pattern: 'Cycle detection', source: 'LeetCode 202',
    prompt: 'Replace a number by the sum of the squares of its digits, repeatedly. It is happy if this reaches 1; otherwise it loops forever. Return whether `n` is happy.',
    examples: [{ in: 'n = 19', out: 'true', why: '1+81=82 → 68 → 100 → 1' }, { in: 'n = 2', out: 'false' }],
    hints: ['Either you reach 1, or a number repeats (a cycle).', 'Remember seen numbers in a Set — or use two pointers moving at different speeds.'],
    approach: ['Compute the next value with a digit loop. Stop at 1 (happy) or when a value repeats (cycle → not happy), tracked with a Set. Floyd’s “tortoise and hare” detects the cycle with O(1) memory.'],
    code: code3({
      js: `
function isHappy(n) {
  const next = (x) => { let s = 0; for (; x > 0; x = Math.floor(x / 10)) s += (x % 10) ** 2; return s; };
  const seen = new Set();
  while (n !== 1 && !seen.has(n)) { seen.add(n); n = next(n); }
  return n === 1;
}`,
      ts: `
function isHappy(n: number): boolean {
  const next = (x: number): number => [...String(x)].reduce((s, d) => s + Number(d) ** 2, 0);
  let slow = n, fast = next(n);
  while (fast !== 1 && slow !== fast) { slow = next(slow); fast = next(next(fast)); }   // Floyd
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
    time: 'O(log n) per step', space: 'O(1) with Floyd',
    test: { fn: 'isHappy', starter: 'function isHappy(n) {\n  \n}\n', cases: [[[19], true], [[2], false], [[1], true], [[7], true], [[4], false]] },
  },
  {
    title: 'Factorial trailing zeroes', lvl: 'M', pattern: 'Count factors of 5', source: 'LeetCode 172',
    prompt: 'Return how many zeros `n!` ends with — without computing n! (it is astronomically large).',
    examples: [{ in: 'n = 5', out: '1', why: '120' }, { in: 'n = 25', out: '6' }],
    hints: ['Each trailing zero is a factor 10 = 2 × 5.', 'There are always more 2s than 5s — count the 5s, including 25 = 5², 125 = 5³…'],
    approach: ['Answer = ⌊n/5⌋ + ⌊n/25⌋ + ⌊n/125⌋ + … Loop dividing by 5 and summing. O(log₅ n).'],
    code: code3({
      js: `
function trailingZeroes(n) {
  let count = 0;
  while (n >= 5) { n = Math.floor(n / 5); count += n; }
  return count;
}`,
      ts: `
function trailingZeroes(n: number): number {
  let count = 0;
  for (let p = 5; p <= n; p *= 5) count += Math.floor(n / p);
  return count;
}`,
      py: `
def trailing_zeroes(n):
    count = 0
    while n >= 5:
        n //= 5
        count += n
    return count`,
    }, { file: 'trailingZeroes' }),
    time: 'O(log n)', space: 'O(1)',
    test: { fn: 'trailingZeroes', starter: 'function trailingZeroes(n) {\n  \n}\n', cases: [[[3], 0], [[5], 1], [[25], 6], [[0], 0], [[100], 24], [[1000], 249]] },
  },
  {
    title: 'Split a bill fairly (integer cents)', lvl: 'M', pattern: 'Integer arithmetic for money',
    prompt: 'Split `totalCents` (an integer number of cents) among `people` as evenly as possible. Return an array of integers (cents) whose sum is exactly `totalCents`; the first people get the extra cents.',
    examples: [{ in: 'totalCents = 1000, people = 3', out: '[334, 333, 333]' }, { in: 'totalCents = 5, people = 2', out: '[3, 2]' }],
    hints: ['Never divide money as floats.', 'Each person gets ⌊total / people⌋; the remainder r = total % people goes 1 cent each to the first r people.'],
    approach: ['`base = Math.floor(total / people)`, `r = total % people`. Person i gets `base + (i < r ? 1 : 0)`. The sum is always exact — the rounding-error-free way to split bills, taxes or discounts.'],
    code: code3({
      js: `
function splitCents(totalCents, people) {
  const base = Math.floor(totalCents / people), r = totalCents % people;
  return Array.from({ length: people }, (_, i) => base + (i < r ? 1 : 0));
}`,
      ts: `
function splitCents(totalCents: number, people: number): number[] {
  const out: number[] = new Array(people).fill(Math.floor(totalCents / people));
  for (let i = 0; i < totalCents % people; i++) out[i]++;
  return out;
}`,
      py: `
def split_cents(total_cents, people):
    base, r = divmod(total_cents, people)
    return [base + (1 if i < r else 0) for i in range(people)]`,
    }, { file: 'splitCents' }),
    time: 'O(people)', space: 'O(people)',
    test: { fn: 'splitCents', starter: 'function splitCents(totalCents, people) {\n  \n}\n', cases: [[[1000, 3], [334, 333, 333]], [[5, 2], [3, 2]], [[0, 4], [0, 0, 0, 0]], [[99, 1], [99]], [[10, 4], [3, 3, 2, 2]]] },
  },
];
