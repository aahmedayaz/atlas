import { steps1 } from './numbers/part1.js';
import { steps2 } from './numbers/part2.js';
import practice from '../../practice/numbers.js';

export default {
  id: 'number-manipulation',
  title: 'Number Manipulation: integers, floats and number theory',
  level: 'Beginner → Advanced',
  minutes: 90,
  tags: ['Numbers', 'Floating point', 'BigInt', 'Modulo', 'Primes', 'GCD', 'JavaScript', 'TypeScript', 'Python'],
  summary: 'Numbers in JavaScript, TypeScript and Python: number types and literals, why 0.1 + 0.2 ≠ 0.3, safe integers and BigInt, integer division and the negative-modulo trap, every rounding rule, NaN/Infinity/−0, safe conversion, the Math toolbox, digit manipulation, primes and the sieve, GCD/LCM, fast exponentiation and modular arithmetic, random numbers and shuffling, number bases by hand — with classic number problems.',
  learn: [
    'Number types in each language, literals, and integer vs float division',
    'Why floating point is inexact, and how to compare and store money safely',
    'Safe-integer limits, BigInt, and 32-bit overflow in interview problems',
    'Modulo with negative numbers and every rounding mode (incl. banker’s rounding)',
    'NaN, Infinity, −0 and validating numeric input',
    'Digits with % 10 and ÷ 10, and base conversion by hand',
    'Primes in O(√n), the sieve, GCD/LCM, fast power and modular arithmetic',
    'Random integers, Fisher–Yates shuffling and secure randomness',
  ],
  steps: [...steps1, ...steps2],
  practice,
  interview: [
    { lvl: 'J', q: 'Why is `0.1 + 0.2 !== 0.3`?', a: ['Both are stored as binary floating-point numbers (IEEE-754 doubles). 0.1 and 0.2 have infinitely repeating binary expansions, so they are rounded; their rounded sum is 0.30000000000000004. Compare with a tolerance (`Math.abs(a − b) < ε`, `math.isclose`) and use integer cents or Decimal for money.'] },
    { lvl: 'J', q: 'What is `-7 % 3` in JavaScript and Python, and how do you get a non-negative remainder in JS?', a: ['JavaScript: −1 (the remainder takes the sign of the dividend). Python: 2 (it takes the sign of the divisor, matching floor division). In JS use `((a % n) + n) % n` for wrap-around indexes.'] },
    { lvl: 'J', q: 'How do you check whether a number is prime efficiently?', a: ['Reject n < 2, handle 2 and even numbers, then try odd divisors d while d × d ≤ n. If n had a factor larger than √n, its partner would be smaller than √n and already found. O(√n). For all primes up to N use the sieve of Eratosthenes, O(N log log N).'] },
    { lvl: 'M', q: 'What is `Number.MAX_SAFE_INTEGER` and when does it matter?', a: ['2⁵³ − 1. Above it, not every integer is representable, so `2**53 + 1 === 2**53`. It matters for 64-bit database ids, timestamps in nanoseconds and big counters; parse such values as strings or BigInt. Python ints have no such limit.'] },
    { lvl: 'M', q: 'Explain Euclid’s algorithm and its complexity.', a: ['gcd(a, b) = gcd(b, a mod b), with gcd(a, 0) = a. Every two steps the larger number at least halves, so it takes O(log min(a, b)) steps. lcm(a, b) = a / gcd(a, b) × b.'] },
    { lvl: 'M', q: 'How do you compute aᵇ mod m for huge b?', a: ['Exponentiation by squaring: process b’s bits; square the base each step and multiply it into the result when the bit is 1, reducing mod m after every multiplication. O(log b). In JS use BigInt so products of ~10⁹-sized numbers stay exact; Python has `pow(a, b, m)`.'] },
    { lvl: 'S', q: 'How do you shuffle an array uniformly, and why is sorting with a random comparator wrong?', a: ['Fisher–Yates: for i from n − 1 down to 1, swap a[i] with a[j] for a uniform random j in [0, i]. Each of the n! orders has probability 1/n!. A random comparator violates the sort’s consistency assumptions, produces biased orders that depend on the sorting algorithm, and costs O(n log n).'] },
  ],
  history: {
    intro: 'From counting stones to IEEE-754: how computers learned to store numbers.',
    timeline: [
      { yr: '~300 BC', title: 'Euclid', text: 'The GCD algorithm in Euclid’s Elements — still used unchanged.' },
      { yr: '~240 BC', title: 'Eratosthenes', text: 'The sieve for finding primes.' },
      { yr: '1940s', title: 'Binary computers', text: 'Integers stored as fixed-size binary words; overflow wraps around.' },
      { yr: '1985', title: 'IEEE-754', text: 'One standard for floating point across every CPU — the reason 0.1 + 0.2 misbehaves identically everywhere.', c: 'g' },
      { yr: '1991', title: 'Python big ints', text: 'Python’s integers grow without limit (int and long unify in Python 3).' },
      { yr: '1995', title: 'JavaScript numbers', text: 'JS ships with a single double-precision number type.' },
      { yr: '2020', title: 'BigInt', text: 'ES2020 adds arbitrary-precision integers to JavaScript.', c: 'g' },
    ],
    alts: { cols: ['Need', 'JavaScript', 'Python'], rows: [
      ['Exact whole numbers (any size)', 'BigInt', 'int'],
      ['Money', 'integer cents, or a decimal library', 'Decimal or integer cents'],
      ['Exact fractions', 'a fraction library', 'fractions.Fraction'],
      ['Fast numeric arrays', 'Float64Array / Int32Array', 'array module / NumPy'],
      ['Secure random', 'crypto.getRandomValues', 'secrets'],
    ] },
  },
  quiz: [
    { q: '`0.1 + 0.2 === 0.3` is…', o: ['true', 'false', 'NaN', 'depends on the browser'], a: 1, why: 'Floating-point rounding: the sum is 0.30000000000000004.' },
    { q: '`-7 % 3` in Python?', o: ['-1', '1', '2', '-2'], a: 2, why: 'Python’s remainder takes the sign of the divisor.' },
    { q: '`Math.round(-2.5)` in JS?', o: ['-3', '-2', '-2.5', '2'], a: 1, why: 'Ties round toward +∞.' },
    { q: 'Python `round(2.5)`?', o: ['3', '2', '2.5', 'error'], a: 1, why: 'Banker’s rounding: ties go to the even neighbour.' },
    { q: 'Fastest correct way to test if n is prime by trial division?', o: ['try 2..n−1', 'try 2..n/2', 'try 2..√n', 'try primes above n'], a: 2, why: 'Any factor above √n pairs with one below it.' },
    { q: '`NaN === NaN`?', o: ['true', 'false', 'error', 'undefined'], a: 1, why: 'NaN is not equal to anything; use Number.isNaN.' },
    { q: 'gcd(48, 18)?', o: ['3', '6', '9', '18'], a: 1, why: '48 % 18 = 12, 18 % 12 = 6, 12 % 6 = 0.' },
  ],
  cheat: `<h3>Division</h3><table class="t"><tr><td>integer division</td><td><code>Math.floor(a / b)</code> · <code>a // b</code></td></tr><tr><td>toward zero</td><td><code>Math.trunc(a / b)</code> · <code>int(a / b)</code></td></tr><tr><td>non-negative mod</td><td><code>((a % n) + n) % n</code> · <code>a % n</code></td></tr></table>
  <h3>Rounding</h3><p>floor ↓ · ceil ↑ · trunc → 0 · <code>Math.round</code> half up · Python <code>round</code> half to even · money: integers / Decimal</p>
  <h3>Checks</h3><p><code>Number.isNaN isFinite isInteger isSafeInteger</code> · py <code>math.isnan isfinite</code>, <code>x.is_integer()</code></p>
  <h3>Number theory</h3><p>digits: <code>n % 10</code>, <code>n // 10</code> · prime: up to √n · sieve O(n log log n) · gcd(a, b) = gcd(b, a % b) · lcm = a / gcd × b · pow by squaring O(log e) · mod 10⁹+7</p>
  <h3>Limits</h3><p>JS safe ints ±(2⁵³ − 1) → BigInt · 32-bit ±2,147,483,647 · Python int unlimited</p>
  <h3>Random</h3><p><code>Math.floor(Math.random() * (max - min + 1)) + min</code> · Fisher–Yates · secure: <code>crypto</code> / <code>secrets</code></p>`,
};
