// Number Manipulation — part 2: digits, primes & factors, gcd/lcm/powers/modular arithmetic, random, bases by hand, practice, cost sheet.
import { n, e, f, z, merge, arr, code3 } from '../../../engine/build.js';

const note = (id, x, y, text) => n(id, x, y, text, { kind: 'note', icon: false });
const C = (id, x, y, label, o = {}) => n(id, x, y, label, { kind: 'cell', mono: true, ...o });

export const steps2 = [
  // 9 ─────────────────────────────────────────────────────────────
  {
    short: 'Digits', title: 'Working with digits: % 10 and ÷ 10', tag: 'concept',
    scene: { nodes: [
      C('n0', 140, 110, '4721'), C('n1', 340, 110, '472'), C('n2', 540, 110, '47'), C('n3', 740, 110, '4'), C('n4', 900, 110, '0', { state: 'dim' }),
      C('d0', 140, 300, '1', { state: 'ok', sub: '4721 % 10' }), C('d1', 340, 300, '2', { state: 'ok' }), C('d2', 540, 300, '7', { state: 'ok' }), C('d3', 740, 300, '4', { state: 'ok' })],
      edges: [e('n0', 'n1', '÷10'), e('n1', 'n2', '÷10'), e('n2', 'n3', '÷10'), e('n3', 'n4', '÷10'), e('n0', 'd0', '%10'), e('n1', 'd1'), e('n2', 'd2'), e('n3', 'd3')],
      flows: [f('n0>n1', '', { kind: 'cell', every: 3 }), f('n0>d0', '', { kind: 'cell', every: 3, delay: 0.3 })], h: 400 },
    facts: [['last digit', 'n % 10'], ['drop last digit', 'floor(n / 10) · n // 10'], ['loop runs', 'number of digits = O(log₁₀ n)'], ['alternative', 'String(n) and back']],
    body: [
      'Many problems are about the **digits** of a number: sum of digits, reverse a number, is it a palindrome, digital root, Armstrong numbers. Two operations do all the work: `n % 10` gives the **last digit**, and `Math.floor(n / 10)` (`n // 10`) **removes** it. Repeat until `n` is 0.',
      'Building a number from digits goes the other way: `result = result * 10 + digit`. Reversing 4721: 1 → 12 → 127 → 1274.',
      'The loop runs once per digit, so it is **O(number of digits) = O(log₁₀ n)** — a 10-digit number takes 10 steps. The string route (`String(n).split("")`, `str(n)`) is shorter to write and fine in practice, but interviewers often ask for the arithmetic version, and it avoids allocating strings. Handle negative numbers and 0 explicitly.',
    ],
    code: code3({
      js: `
function digits(n) {                       // most significant first
  n = Math.abs(n);
  if (n === 0) return [0];
  const out = [];
  while (n > 0) { out.push(n % 10); n = Math.floor(n / 10); }
  return out.reverse();
}
const digitSum = (n) => { let s = 0; for (n = Math.abs(n); n > 0; n = Math.floor(n / 10)) s += n % 10; return s; };
function reverseNumber(n) {
  let r = 0, x = Math.abs(n);
  while (x > 0) { r = r * 10 + (x % 10); x = Math.floor(x / 10); }
  return Math.sign(n) * r;
}
const countDigits = (n) => (n === 0 ? 1 : Math.floor(Math.log10(Math.abs(n))) + 1);
const isArmstrong = (n) => { const d = digits(n); return d.reduce((s, x) => s + x ** d.length, 0) === n; };

// the string way
const digitSumStr = (n) => [...String(Math.abs(n))].reduce((s, c) => s + Number(c), 0);
console.log(digits(4721), digitSum(4721), reverseNumber(-4721), countDigits(98765), isArmstrong(153), digitSumStr(999));
// [ 4, 7, 2, 1 ] 14 -1274 5 true 27`,
      ts: `
// digital root: keep summing digits until one digit remains — O(1) formula!
const digitalRoot = (n: number): number => (n === 0 ? 0 : 1 + ((n - 1) % 9));
function digitalRootLoop(n: number): number {
  while (n >= 10) { let s = 0; while (n > 0) { s += n % 10; n = Math.floor(n / 10); } n = s; }
  return n;
}
console.log(digitalRoot(38), digitalRootLoop(38), digitalRoot(123456789));   // 2 2 9`,
      py: `
def digits(n):
    n = abs(n)
    if n == 0:
        return [0]
    out = []
    while n:
        n, d = divmod(n, 10)     # quotient and last digit in one step
        out.append(d)
    return out[::-1]

def reverse_number(n):
    r, x = 0, abs(n)
    while x:
        x, d = divmod(x, 10)
        r = r * 10 + d
    return r if n >= 0 else -r

print(digits(4721), sum(digits(4721)), reverse_number(-4721), len(str(98765)))   # [4, 7, 2, 1] 14 -1274 5
print(sum(map(int, str(999))), int(str(4721)[::-1]))                            # 27 1274  (string way)`,
    }, { file: 'digits' }),
  },
  // 10 ────────────────────────────────────────────────────────────
  {
    short: 'Primes & factors', title: 'Divisibility, factors and primes: trial division to √n and the sieve', tag: 'concept',
    scene: { nodes: [
      ...Array.from({ length: 20 }, (_, i) => i + 1).map((k, i) => C(`p${k}`, 120 + (i % 10) * 80, i < 10 ? 120 : 260, String(k), { state: [2, 3, 5, 7, 11, 13, 17, 19].includes(k) ? 'ok' : k === 1 ? 'dim' : 'del' })),
      note('nt', 480, 380, 'sieve: cross out multiples of 2, 3 (and stop at √20 ≈ 4.5)')], edges: [], flows: [], h: 430 },
    facts: [['is n prime?', 'O(√n)'], ['all factors', 'O(√n) — pairs (d, n/d)'], ['primes ≤ n', 'sieve O(n log log n)'], ['prime factorisation', 'O(√n)']],
    body: [
      'A **prime** is a whole number above 1 divisible only by 1 and itself (2, 3, 5, 7, 11…). To test `n`, you only need to try divisors up to **√n**: if `n = a × b` and both were bigger than √n, their product would exceed n. So **trial division** is O(√n), not O(n) — for n = 10¹², a million checks instead of a trillion.',
      'The same pairing trick lists all **factors** in O(√n): every divisor `d ≤ √n` comes with a partner `n / d`. **Prime factorisation** divides out each factor while it divides: 360 = 2³ × 3² × 5.',
      'To find **all primes up to n**, the **Sieve of Eratosthenes** is far faster than testing each number: mark every number as possibly prime, then for each prime p from 2 to √n cross out its multiples starting at p². What remains is prime. Time O(n log log n) — practically linear — and memory O(n) (a byte or bit per number).',
    ],
    code: code3({
      js: `
function isPrime(n) {
  if (n < 2) return false;
  if (n % 2 === 0) return n === 2;
  for (let d = 3; d * d <= n; d += 2) if (n % d === 0) return false;   // odd divisors up to √n
  return true;
}
function factors(n) {
  const small = [], large = [];
  for (let d = 1; d * d <= n; d++) if (n % d === 0) { small.push(d); if (d !== n / d) large.push(n / d); }
  return [...small, ...large.reverse()];
}
function primeFactors(n) {
  const out = [];
  for (let p = 2; p * p <= n; p++) while (n % p === 0) { out.push(p); n /= p; }
  if (n > 1) out.push(n);                    // what is left is prime
  return out;
}
function sieve(n) {
  const isP = new Uint8Array(n + 1).fill(1);
  isP[0] = isP[1] = 0;
  for (let p = 2; p * p <= n; p++) if (isP[p]) for (let m = p * p; m <= n; m += p) isP[m] = 0;
  return [...isP.keys()].filter((i) => isP[i]);
}
console.log(isPrime(97), factors(36), primeFactors(360), sieve(30));
// true [ 1, 2, 3, 4, 6, 9, 12, 18, 36 ] [ 2, 2, 2, 3, 3, 5 ] [ 2, 3, 5, 7, 11, 13, 17, 19, 23, 29 ]`,
      ts: `
// count of divisors from the prime factorisation: (e1+1)(e2+1)…
function divisorCount(n: number): number {
  let count = 1;
  for (let p = 2; p * p <= n; p++) {
    let e = 0;
    while (n % p === 0) { n /= p; e++; }
    count *= e + 1;
  }
  return n > 1 ? count * 2 : count;
}
console.log(divisorCount(360), divisorCount(97));   // 24 2`,
      py: `
import math

def is_prime(n):
    if n < 2:
        return False
    if n % 2 == 0:
        return n == 2
    return all(n % d for d in range(3, math.isqrt(n) + 1, 2))

def prime_factors(n):
    out, p = [], 2
    while p * p <= n:
        while n % p == 0:
            out.append(p)
            n //= p
        p += 1
    if n > 1:
        out.append(n)
    return out

def sieve(n):
    is_p = bytearray([1]) * (n + 1)
    is_p[0:2] = b"\\x00\\x00"
    for p in range(2, math.isqrt(n) + 1):
        if is_p[p]:
            is_p[p * p::p] = bytes(len(range(p * p, n + 1, p)))   # cross out multiples in one slice
    return [i for i, v in enumerate(is_p) if v]

print(is_prime(97), prime_factors(360), sieve(30))   # True [2, 2, 2, 3, 3, 5] [2, 3, 5, 7, 11, 13, 17, 19, 23, 29]`,
    }, { file: 'primes' }),
  },
  // 11 ────────────────────────────────────────────────────────────
  {
    short: 'GCD, powers, mod', title: 'GCD and LCM (Euclid), fast exponentiation, and modular arithmetic', tag: 'concept',
    scene: { nodes: [
      C('g0', 160, 90, 'gcd(48, 18)'), C('g1', 160, 190, 'gcd(18, 12)'), C('g2', 160, 290, 'gcd(12, 6)'), C('g3', 160, 390, 'gcd(6, 0) = 6', { state: 'ok' }),
      C('p0', 600, 120, '3¹³ = 3⁸ · 3⁴ · 3¹', { sub: '13 = 1101₂' }), C('p1', 600, 260, 'square & multiply', { sub: 'O(log e) multiplications', state: 'ok' }),
      C('m', 600, 380, '(a × b) % M', { sub: 'keep numbers small' })],
      edges: [e('g0', 'g1', '48 % 18'), e('g1', 'g2', '18 % 12'), e('g2', 'g3', '12 % 6')], flows: [f('g0>g1', '', { kind: 'cell', every: 3 })], h: 450 },
    facts: [['gcd (Euclid)', 'O(log min(a, b))'], ['lcm', 'a / gcd(a, b) × b'], ['power by squaring', 'O(log e)'], ['mod 10⁹ + 7', 'keeps answers small']],
    body: [
      'The **greatest common divisor** uses Euclid’s 2,300-year-old rule: `gcd(a, b) = gcd(b, a % b)`, and `gcd(a, 0) = a`. It takes O(log) steps. The **least common multiple** follows: `lcm(a, b) = a / gcd(a, b) × b` (divide first to avoid overflow). Uses: simplifying fractions, aligning repeating schedules, grid problems.',
      '**Fast exponentiation** computes `a^e` with O(log e) multiplications instead of e: look at e in binary; square the base at each step and multiply it into the result when the current bit is 1. With a modulus it never grows huge.',
      '**Modular arithmetic:** many problems say “return the answer modulo 10⁹ + 7” because the true answer is astronomically large. The rules: `(a + b) % M` and `(a × b) % M` can be reduced at every step. In JavaScript, `a × b` of two 10⁹-sized numbers exceeds 2⁵³ — use **BigInt** for the multiplication. Python handles it natively, and `pow(a, e, M)` does fast modular exponentiation for you.',
    ],
    code: code3({
      js: `
const gcd = (a, b) => (b === 0 ? Math.abs(a) : gcd(b, a % b));
const lcm = (a, b) => (a / gcd(a, b)) * b;
console.log(gcd(48, 18), lcm(4, 6), [12, 18, 30].reduce(gcd));      // 6 12 6

// fast power (exact while results stay below 2^53)
function power(base, exp) {
  let result = 1;
  while (exp > 0) {
    if (exp & 1) result *= base;   // current bit is 1
    base *= base;                  // square for the next bit
    exp >>= 1;
  }
  return result;
}
// modular power with BigInt (safe for any size)
function powMod(base, exp, mod) {
  let r = 1n, b = BigInt(base) % BigInt(mod), e = BigInt(exp);
  const M = BigInt(mod);
  while (e > 0n) { if (e & 1n) r = (r * b) % M; b = (b * b) % M; e >>= 1n; }
  return Number(r);
}
const MOD = 1_000_000_007;
console.log(power(3, 13), powMod(2, 1000, MOD), (123456789 * 987654321) % MOD);
// 1594323 688423210 259106854   ← ✗ WRONG (should end …859): the product exceeded 2^53
console.log(Number((123456789n * 987654321n) % BigInt(MOD)));   // 259106859 ✓ (BigInt)`,
      ts: `
// extended Euclid: finds x, y with a·x + b·y = gcd(a, b)  → modular inverse
function extGcd(a: number, b: number): [number, number, number] {
  if (b === 0) return [a, 1, 0];
  const [g, x, y] = extGcd(b, a % b);
  return [g, y, x - Math.floor(a / b) * y];
}
const modInverse = (a: number, m: number): number => {
  const [g, x] = extGcd(a, m);
  if (g !== 1) throw new Error('no inverse');
  return ((x % m) + m) % m;
};
console.log(modInverse(3, 11));   // 4   (3 × 4 = 12 ≡ 1 mod 11)`,
      py: `
import math

print(math.gcd(48, 18), math.lcm(4, 6), math.gcd(12, 18, 30))   # 6 12 6

def power(base, exp):
    result = 1
    while exp:
        if exp & 1:
            result *= base
        base *= base
        exp >>= 1
    return result

MOD = 10 ** 9 + 7
print(power(3, 13), pow(2, 1000, MOD), (123456789 * 987654321) % MOD)   # 1594323 688423210 259106859
print(pow(3, -1, 11))                                                 # 4   modular inverse (3.8+)`,
    }, { file: 'gcdPowMod' }),
  },
  // 12 ────────────────────────────────────────────────────────────
  {
    short: 'Random numbers', title: 'Random numbers: ranges, shuffling, sampling, and secure randomness', tag: 'code',
    scene: { nodes: [
      C('r', 160, 210, 'Math.random()', { sub: '0 ≤ x < 1' }),
      C('int', 560, 90, 'floor(random × (max − min + 1)) + min', { sub: 'integer in [min, max]', state: 'ok' }),
      C('fy', 560, 210, 'Fisher–Yates shuffle', { sub: 'O(n), unbiased', state: 'ok' }),
      C('sec', 560, 330, 'crypto.getRandomValues · secrets', { sub: 'tokens, passwords' })],
      edges: [e('r', 'int'), e('r', 'fy'), e('r', 'sec', 'NOT for security', { style: 'dashed' })], flows: [], h: 420 },
    facts: [['Math.random', 'not cryptographically secure'], ['shuffle', 'Fisher–Yates, never sort(random)'], ['Python', 'random.randint · shuffle · sample'], ['secrets', 'secrets · crypto API']],
    body: [
      '`Math.random()` returns a float in `[0, 1)`. To get an **integer between min and max inclusive**: `Math.floor(Math.random() * (max - min + 1)) + min`. Python: `random.randint(a, b)` (inclusive), `random.randrange(a, b)` (exclusive end), `random.random()`, `random.uniform(a, b)`.',
      'To **shuffle**, use **Fisher–Yates**: walk from the end, swap each position with a random earlier-or-same position. O(n) and every order equally likely. The popular `arr.sort(() => Math.random() - 0.5)` is **biased** and O(n log n). Python: `random.shuffle(lst)` (in place) or `random.sample(lst, k)` (k distinct items).',
      'These generators are predictable — fine for games and simulations, **never** for passwords, tokens or anything security-related. Use `crypto.getRandomValues` / `crypto.randomUUID()` in JS and the `secrets` module in Python. For reproducible tests, Python’s `random.seed(42)` fixes the sequence (JS has no built-in seed; use a small seeded generator).',
    ],
    code: code3({
      js: `
const randInt = (min, max) => Math.floor(Math.random() * (max - min + 1)) + min;
const dice = randInt(1, 6);

function shuffle(arr) {                 // Fisher–Yates, in place
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));   // 0..i
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}
const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];

// secure: tokens and ids
const token = crypto.randomUUID();
const bytes = crypto.getRandomValues(new Uint8Array(16));

// a tiny seeded generator for reproducible tests (mulberry32)
function seeded(seed) {
  return () => { seed |= 0; seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
const rng = seeded(42);
console.log(dice >= 1 && dice <= 6, shuffle([1, 2, 3, 4]).length, token.length, bytes.length, rng() === seeded(42)());
// true 4 36 16 true`,
      ts: `
// weighted random choice: e.g. 70% common, 25% rare, 5% epic
function weightedPick<T>(items: readonly T[], weights: readonly number[], r = Math.random()): T {
  const total = weights.reduce((a, b) => a + b, 0);
  let x = r * total;
  for (let i = 0; i < items.length; i++) { x -= weights[i]; if (x < 0) return items[i]; }
  return items[items.length - 1];
}
console.log(weightedPick(['common', 'rare', 'epic'], [70, 25, 5], 0.8));   // rare`,
      py: `
import random, secrets

random.seed(42)                      # reproducible sequence (tests, simulations)
dice = random.randint(1, 6)
deck = list(range(10))
random.shuffle(deck)                 # Fisher–Yates in place
hand = random.sample(range(52), 5)   # 5 distinct cards
choice = random.choices(["common", "rare", "epic"], weights=[70, 25, 5], k=3)

token = secrets.token_urlsafe(16)    # secure
pin = secrets.randbelow(10 ** 6)
print(1 <= dice <= 6, len(deck), len(hand), len(choice), len(token) > 10, 0 <= pin < 10 ** 6)
# True 10 5 3 True True`,
    }, { file: 'random' }),
    callout: { kind: 'bad', title: '`sort(() => Math.random() - 0.5)`', text: 'A comparator must be consistent; a random one produces a biased shuffle (some orders far more likely) and is slower. Use Fisher–Yates.' },
  },
  // 13 ────────────────────────────────────────────────────────────
  {
    short: 'Bases by hand', title: 'Number bases by hand: decimal ⇄ binary ⇄ hex', tag: 'concept',
    scene: { nodes: [
      C('d0', 140, 90, '13 ÷ 2 = 6 r 1'), C('d1', 140, 180, '6 ÷ 2 = 3 r 0'), C('d2', 140, 270, '3 ÷ 2 = 1 r 1'), C('d3', 140, 360, '1 ÷ 2 = 0 r 1'),
      C('res', 520, 230, '13 = 1101₂', { sub: 'read remainders bottom-up', state: 'ok' }),
      C('back', 850, 230, '1·8 + 1·4 + 0·2 + 1·1 = 13', { sub: 'place values' })],
      edges: [e('d0', 'd1'), e('d1', 'd2'), e('d2', 'd3'), e('d3', 'res', 'reverse'), e('res', 'back')], flows: [f('d0>d1', '', { kind: 'cell', every: 3 })], h: 450 },
    facts: [['to base b', 'repeat: % b, ÷ b'], ['from base b', 'value = value × b + digit'], ['hex digit', '4 bits'], ['built-ins', 'toString(b) · parseInt(s, b) · int(s, b)']],
    body: [
      'Our numbers are **base 10**: each place is worth 10× the one to its right (1, 10, 100…). **Base 2 (binary)** uses only 0 and 1 with places worth 1, 2, 4, 8, 16… **Base 16 (hex)** uses 0–9 and a–f (10–15), with places worth 1, 16, 256… One hex digit is exactly 4 bits, which is why colours (`#ff8800`) and memory addresses are written in hex.',
      '**Decimal → base b:** repeatedly take `n % b` (the next digit, from the right) and `n = floor(n / b)`, until n is 0; then read the digits in reverse. It is exactly the digit loop from step 9 with b instead of 10.',
      '**Base b → decimal:** start at 0 and for each digit from the left do `value = value × b + digit`. Built-ins do both directions, but interviewers ask for the by-hand version (e.g. “Excel column title”, “add binary strings”, “convert to base 7”).',
    ],
    code: code3({
      js: `
const DIGITS = '0123456789abcdefghijklmnopqrstuvwxyz';
function toBase(n, b) {
  if (n === 0) return '0';
  let out = '', x = Math.abs(n);
  while (x > 0) { out = DIGITS[x % b] + out; x = Math.floor(x / b); }
  return (n < 0 ? '-' : '') + out;
}
function fromBase(s, b) {
  let v = 0;
  for (const ch of s.toLowerCase()) v = v * b + DIGITS.indexOf(ch);
  return v;
}
console.log(toBase(13, 2), toBase(255, 16), toBase(-100, 7), fromBase('1101', 2), fromBase('FF', 16));
// 1101 ff -202 13 255
console.log((13).toString(2), parseInt('ff', 16), (255).toString(36));   // 1101 255 73

// Excel columns are "bijective base 26": A=1 … Z=26, AA=27
const excelToNumber = (col) => [...col].reduce((v, ch) => v * 26 + (ch.charCodeAt(0) - 64), 0);
console.log(excelToNumber('A'), excelToNumber('Z'), excelToNumber('AA'), excelToNumber('ZY'));   // 1 26 27 701`,
      ts: `
// colours: "#ff8800" ⇄ [255, 136, 0]
const hexToRgb = (hex: string): [number, number, number] => {
  const n = parseInt(hex.replace('#', ''), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
};
const rgbToHex = (r: number, g: number, b: number): string =>
  '#' + [r, g, b].map((x) => x.toString(16).padStart(2, '0')).join('');
console.log(hexToRgb('#ff8800'), rgbToHex(255, 136, 0));   // [ 255, 136, 0 ] #ff8800`,
      py: `
DIGITS = "0123456789abcdefghijklmnopqrstuvwxyz"

def to_base(n, b):
    if n == 0:
        return "0"
    out, x = [], abs(n)
    while x:
        x, d = divmod(x, b)
        out.append(DIGITS[d])
    return ("-" if n < 0 else "") + "".join(reversed(out))

def from_base(s, b):
    v = 0
    for ch in s.lower():
        v = v * b + DIGITS.index(ch)
    return v

print(to_base(13, 2), to_base(255, 16), to_base(-100, 7), from_base("1101", 2), int("ff", 16))
# 1101 ff -202 13 255
print(format(13, "b"), format(255, "x"), format(255, "08b"))   # 1101 ff 11111111`,
    }, { file: 'bases' }),
  },
  // 14 ────────────────────────────────────────────────────────────
  {
    short: 'Practice: reverse int', title: 'Practice — Reverse Integer with a 32-bit overflow check', tag: 'practice',
    scene: { nodes: [
      C('x', 150, 120, '-123', { sub: 'input' }), C('r', 450, 120, 'r = r × 10 + digit', { sub: '3 → 32 → 321' }), C('o', 780, 120, '-321', { state: 'ok' }),
      C('big', 150, 320, '1534236469'), C('rb', 450, 320, '9646324351', { sub: '> 2³¹ − 1', state: 'bad' }), C('z', 780, 320, '0', { sub: 'return 0 on overflow', state: 'ok' })],
      edges: [e('x', 'r'), e('r', 'o'), e('big', 'rb'), e('rb', 'z')], flows: [], h: 420 },
    facts: [['time', 'O(digits)'], ['space', 'O(1)'], ['overflow rule', 'outside [−2³¹, 2³¹ − 1] → 0'], ['LeetCode', '#7']],
    body: [
      '**Problem (LeetCode 7):** reverse the digits of a 32-bit signed integer; if the result falls outside `[−2³¹, 2³¹ − 1]`, return 0. `123 → 321`, `-123 → -321`, `120 → 21`.',
      '**Plan:** remember the sign and work with the absolute value. Pop digits with `% 10` and push them with `r = r * 10 + digit`. After the loop, check the range. In JavaScript and Python numbers do not overflow, so a final check is enough; in C/Java (or if the problem forbids 64-bit values) you check **before** each push: `r > (INT_MAX − digit) / 10`.',
      'A neighbour problem, **Palindrome Number** (LeetCode 9), reverses only the second half of the digits and compares it with the first half — no string conversion, no overflow risk.',
    ],
    code: code3({
      js: `
function reverse(x) {
  const sign = Math.sign(x);
  let n = Math.abs(x), r = 0;
  while (n > 0) { r = r * 10 + (n % 10); n = Math.floor(n / 10); }
  r *= sign;
  return r < -(2 ** 31) || r > 2 ** 31 - 1 ? 0 : r;
}

// Palindrome Number: reverse half the digits
function isPalindromeNumber(x) {
  if (x < 0 || (x % 10 === 0 && x !== 0)) return false;   // negatives and 10, 120… are not
  let half = 0;
  while (x > half) { half = half * 10 + (x % 10); x = Math.floor(x / 10); }
  return x === half || x === Math.floor(half / 10);       // even or odd length
}
console.log(reverse(-123), reverse(120), reverse(1534236469), isPalindromeNumber(12321), isPalindromeNumber(10));
// -321 21 0 true false`,
      ts: `
// strict 32-bit version: check BEFORE overflowing (what C/Java need)
function reverse32(x: number): number {
  const MAX = 2 ** 31 - 1, MIN = -(2 ** 31);
  let r = 0;
  while (x !== 0) {
    const d = x % 10;                 // keeps the sign in JS (-123 % 10 = -3)
    x = Math.trunc(x / 10);
    if (r > Math.trunc(MAX / 10) || (r === Math.trunc(MAX / 10) && d > 7)) return 0;
    if (r < Math.trunc(MIN / 10) || (r === Math.trunc(MIN / 10) && d < -8)) return 0;
    r = r * 10 + d;
  }
  return r;
}
console.log(reverse32(-123), reverse32(1534236469));   // -321 0`,
      py: `
def reverse(x):
    sign = -1 if x < 0 else 1
    r = int(str(abs(x))[::-1]) * sign          # the string way
    return r if -2 ** 31 <= r <= 2 ** 31 - 1 else 0

def is_palindrome_number(x):
    if x < 0 or (x % 10 == 0 and x != 0):
        return False
    half = 0
    while x > half:
        x, d = divmod(x, 10)
        half = half * 10 + d
    return x == half or x == half // 10

print(reverse(-123), reverse(120), reverse(1534236469), is_palindrome_number(12321))   # -321 21 0 True`,
    }, { file: 'reverseInteger' }),
  },
  // 15 ────────────────────────────────────────────────────────────
  {
    short: 'Practice: count primes', title: 'Practice — Count Primes below n with a sieve', tag: 'practice',
    scene: merge(arr([2, 3, 4, 5, 6, 7, 8, 9], { id: 's', x: 140, y: 210, gap: 92, states: { 0: 'ok', 1: 'ok', 2: 'del', 3: 'ok', 4: 'del', 5: 'ok', 6: 'del', 7: 'del' } }), {
      nodes: [n('t', 450, 70, 'n = 10 → primes 2, 3, 5, 7 → 4', { kind: 'code', mono: true })], h: 400 }),
    facts: [['trial division each', 'O(n √n)'], ['sieve', 'O(n log log n)'], ['memory', 'O(n) bytes'], ['LeetCode', '#204']],
    body: [
      '**Problem (LeetCode 204):** count the primes **strictly less than** n (n up to 5 × 10⁶).',
      'Testing every number with trial division costs O(n √n) — around 10¹⁰ steps for n = 5 × 10⁶. The **sieve** costs O(n log log n), essentially linear: one pass to cross out multiples, one pass to count.',
      'Details that matter: start crossing out at `p × p` (smaller multiples were already crossed out by smaller primes), only loop p while `p × p < n`, and use a compact array (`Uint8Array`, `bytearray`) rather than an array of booleans. Skipping even numbers halves time and memory again.',
    ],
    code: code3({
      js: `
function countPrimes(n) {
  if (n < 3) return 0;
  const composite = new Uint8Array(n);
  let count = 0;
  for (let p = 2; p < n; p++) {
    if (composite[p]) continue;
    count++;
    for (let m = p * p; m < n; m += p) composite[m] = 1;   // p*p may exceed n: loop simply does not run
  }
  return count;
}
console.log(countPrimes(10), countPrimes(0), countPrimes(100), countPrimes(1_000_000));   // 4 0 25 78498`,
      ts: `
// odd-only sieve: index i represents the number 2i + 1
function countPrimesOdd(n: number): number {
  if (n < 3) return 0;
  const half = n >> 1;                         // odd numbers below n: 1, 3, 5, …
  const composite = new Uint8Array(half);
  let count = 1;                               // the prime 2
  for (let i = 1; i < half; i++) {
    if (composite[i]) continue;
    count++;
    const p = 2 * i + 1;
    if (p * p >= n) continue;                  // (don't use >> here: it truncates p*p to 32 bits!)
    for (let m = (p * p - 1) / 2; m < half; m += p) composite[m] = 1;
  }
  return count;
}
console.log(countPrimesOdd(10), countPrimesOdd(1_000_000));   // 4 78498`,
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
    return sum(is_p)

print(count_primes(10), count_primes(100), count_primes(1_000_000))   # 4 25 78498`,
    }, { file: 'countPrimes' }),
  },
  // 16 ────────────────────────────────────────────────────────────
  {
    short: 'Cost sheet', title: 'The cost sheet: time and memory of number operations', tag: 'internals',
    scene: { zones: [z('c1', 40, 50, 270, 330, 'O(1)', 'build'), z('cl', 340, 50, 280, 330, 'O(log n) / O(√n)', 'cache'), z('cn', 650, 50, 270, 330, 'O(n log log n)+', 'net')], nodes: [
      n('a1', 175, 130, '+ − × ÷ % ** (small)', { kind: 'code', mono: true }), n('a2', 175, 230, 'round · floor · abs', { kind: 'code', mono: true }), n('a3', 175, 320, 'random · compare', { kind: 'code', mono: true }),
      n('b1', 480, 110, 'digits · gcd · base convert', { kind: 'code', mono: true, sub: 'O(log n)' }), n('b2', 480, 210, 'fast power', { kind: 'code', mono: true, sub: 'O(log e)' }), n('b3', 480, 310, 'isPrime · factors', { kind: 'code', mono: true, sub: 'O(√n)' }),
      n('c1n', 785, 160, 'sieve to n', { kind: 'code', mono: true }), n('c2n', 785, 280, 'BigInt / big int ops', { kind: 'code', mono: true, sub: 'O(digits) and up' })], edges: [], flows: [], h: 420 },
    facts: [['JS number', '8 bytes (small ints stored compactly)'], ['Python int', '28+ bytes, grows with size'], ['BigInt / big int ×', '~O(digits^1.58) (Karatsuba)'], ['sieve memory', '1 byte or 1 bit per number']],
    body: [
      `<table class="t"><tr><th>Operation</th><th>Time</th><th>Notes</th></tr>
<tr><td>Arithmetic on normal numbers</td><td>O(1)</td><td>fixed 64-bit size</td></tr>
<tr><td>Arithmetic on BigInt / huge Python ints</td><td>O(d) add, ~O(d^1.58) multiply</td><td>d = number of digits</td></tr>
<tr><td>Digit loop, count digits, base conversion</td><td>O(log n)</td><td>one step per digit</td></tr>
<tr><td>gcd / lcm (Euclid)</td><td>O(log min(a, b))</td><td></td></tr>
<tr><td>Power by squaring</td><td>O(log e)</td><td>use mod to keep numbers small</td></tr>
<tr><td>Primality by trial division, factors</td><td>O(√n)</td><td>only test up to √n</td></tr>
<tr><td>All primes up to n (sieve)</td><td>O(n log log n)</td><td>O(n) memory</td></tr>
<tr><td>Sum 1..n</td><td>O(1)</td><td>formula n(n+1)/2 beats a loop</td></tr>
<tr><td>Shuffle (Fisher–Yates)</td><td>O(n)</td><td>in place</td></tr></table>`,
      'Two lessons from this table: **look for a formula** (sum of 1..n, digital root, Gauss tricks) before writing a loop, and **cut the search space** (√n for divisors, log n for powers) before optimising code. The **Practice** tab has 14 number problems with tests and solutions in all three languages.',
    ],
    code: code3({
      js: `
// O(n) loop vs O(1) formula
const n = 1_000_000;
let s = 0;
for (let i = 1; i <= n; i++) s += i;
console.log(s === (n * (n + 1)) / 2);   // true

// O(n) vs O(√n): count divisors of 10^12
const N = 1e12;
let divs = 0;
for (let d = 1; d * d <= N; d++) if (N % d === 0) divs += d * d === N ? 1 : 2;
console.log(divs);                       // 169 — after 10^6 steps instead of 10^12`,
      ts: `
// sum of squares / cubes formulas
const sumSquares = (n: number): number => (n * (n + 1) * (2 * n + 1)) / 6;
const sumCubes = (n: number): number => ((n * (n + 1)) / 2) ** 2;
console.log(sumSquares(10), sumCubes(10));   // 385 3025`,
      py: `
import sys
n = 10 ** 6
print(sum(range(1, n + 1)) == n * (n + 1) // 2)        # True
print(sys.getsizeof(1), sys.getsizeof(2 ** 100), sys.getsizeof(2 ** 10000))   # 28 40 1360   (bytes)`,
    }, { file: 'costNumbers' }),
  },
];
