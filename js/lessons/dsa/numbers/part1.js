// Number Manipulation — part 1: number types, floats, integer limits, arithmetic & modulo, rounding, special values, conversions, Math tour.
import { n, e, f, z, merge, arr, code3 } from '../../../engine/build.js';

const note = (id, x, y, text) => n(id, x, y, text, { kind: 'note', icon: false });
const C = (id, x, y, label, o = {}) => n(id, x, y, label, { kind: 'cell', mono: true, ...o });

export const steps1 = [
  // 1 ─────────────────────────────────────────────────────────────
  {
    short: 'Number types', title: 'Number types: one Number (plus BigInt) in JS, int + float in Python', tag: 'concept',
    scene: { zones: [z('js', 40, 50, 420, 360, 'JavaScript / TypeScript', 'cache'), z('py', 500, 50, 420, 360, 'Python', 'net')], nodes: [
      C('jn', 250, 140, 'number', { sub: '64-bit float: 42, 3.14, -7' }), C('jb', 250, 290, 'bigint', { sub: 'any size integer: 42n' }),
      C('pi', 710, 120, 'int', { sub: 'any size: 2 ** 100' }), C('pf', 710, 220, 'float', { sub: '64-bit: 3.14' }), C('pc', 710, 320, 'complex · Decimal · Fraction', { sub: 'special purposes' })], edges: [], flows: [], h: 440 },
    facts: [['JS number', 'IEEE-754 double'], ['JS bigint', 'exact, any size'], ['Python int', 'exact, any size'], ['Python float', 'IEEE-754 double']],
    body: [
      'JavaScript has one main numeric type, **`number`**: every value — `42`, `3.14`, `-7` — is a 64-bit floating-point number (an IEEE-754 “double”). For integers bigger than about 9 quadrillion there is **`bigint`** (`42n`). TypeScript calls them `number` and `bigint`.',
      'Python separates **`int`** (whole numbers of **any** size — `2 ** 1000` is exact) from **`float`** (the same 64-bit double as JavaScript). It also ships `Decimal` (exact decimal fractions, for money), `Fraction` (exact ratios) and `complex`.',
      'Number **literals** are the same in both: `1_000_000` (underscores for readability), `0b1010` (binary), `0o17` (octal), `0xff` (hex), `1e6` (scientific). In Python `7 / 2` is `3.5` and `7 // 2` is `3`; in JavaScript `7 / 2` is `3.5` and you need `Math.floor` or `Math.trunc` for integer division.',
    ],
    code: code3({
      js: `
const a = 42, b = 3.14, c = -7;
const big = 1_000_000;          // underscores are just for reading
const bin = 0b1010, oct = 0o17, hex = 0xff, sci = 1.5e3;
console.log(typeof a, typeof b, bin, oct, hex, sci);   // number number 10 15 255 1500

console.log(7 / 2, Math.floor(7 / 2), Math.trunc(-7 / 2));   // 3.5 3 -3

// BigInt: exact integers of any size, written with n
const huge = 2n ** 100n;
console.log(huge, typeof huge);   // 1267650600228229401496703205376n bigint
// 1n + 1                         ✗ TypeError: cannot mix BigInt and other types
console.log(1n + BigInt(1), Number(10n) + 1);   // 2n 11`,
      ts: `
const price: number = 9.99;
const id: bigint = 9007199254740993n;
// const bad: number = 1n;        ✗ Type 'bigint' is not assignable to type 'number'

// literal number types
type Dice = 1 | 2 | 3 | 4 | 5 | 6;
const roll: Dice = 4;

// branded type to stop mixing units
type Cents = number & { readonly __unit: 'cents' };
const toCents = (rupees: number): Cents => Math.round(rupees * 100) as Cents;
console.log(price, id, roll, toCents(12.5));   // 9.99 9007199254740993n 4 1250`,
      py: `
from decimal import Decimal
from fractions import Fraction

a, b = 42, 3.14
print(type(a).__name__, type(b).__name__)      # int float
print(0b1010, 0o17, 0xff, 1_000_000, 1.5e3)    # 10 15 255 1000000 1500.0
print(7 / 2, 7 // 2, -7 // 2)                  # 3.5 3 -4   (// floors toward -∞)
print(2 ** 100)                                # 1267650600228229401496703205376  exact
print(Decimal("0.1") + Decimal("0.2"))         # 0.3   exact decimal
print(Fraction(1, 3) + Fraction(1, 6))         # 1/2   exact ratio`,
    }, { file: 'numberTypes' }),
  },
  // 2 ─────────────────────────────────────────────────────────────
  {
    short: 'Floating point', title: 'Floating point: why 0.1 + 0.2 is not 0.3', tag: 'internals',
    scene: { nodes: [
      C('q', 160, 110, '0.1 + 0.2', { sub: 'decimal fractions' }),
      C('bin', 480, 110, '0.0001100110011…₂', { sub: 'binary cannot store 0.1 exactly' }),
      C('r', 800, 110, '0.30000000000000004', { state: 'bad' }),
      C('fix1', 300, 300, 'Math.abs(a − b) < 1e-9', { sub: 'compare with a tolerance', state: 'ok' }),
      C('fix2', 680, 300, 'integer cents / Decimal', { sub: 'money', state: 'ok' })],
      edges: [e('q', 'bin'), e('bin', 'r')], flows: [f('q>bin', '', { kind: 'cell', every: 2.6 })], h: 420 },
    facts: [['precision', '~15–17 significant digits'], ['0.1 in binary', 'repeats forever'], ['compare floats', 'with a tolerance'], ['money', 'integer cents or Decimal']],
    body: [
      'A **[[floating-point]]** number stores a value as a binary fraction with about 53 bits of precision (~15–17 decimal digits). Just as 1/3 = 0.3333… never ends in decimal, **0.1 never ends in binary**, so it is stored rounded. Add two rounded values and the tiny errors show: `0.1 + 0.2` is `0.30000000000000004`. This is the same in JavaScript, Python, Java and every language that uses IEEE-754.',
      'Consequences: **never compare floats with `===`** after arithmetic — check that the difference is tiny (`Math.abs(a - b) < 1e-9`, Python `math.isclose`). Never store **money** as floats: use whole **cents** (integers) or a decimal type (Python `Decimal`, JS libraries like `big.js`). Large and small numbers lose precision too: `9007199254740993` cannot be stored exactly.',
      'Format for display with `toFixed(2)` / `f"{x:.2f}"`, but keep calculating with the full value or with integers.',
    ],
    code: code3({
      js: `
console.log(0.1 + 0.2);                    // 0.30000000000000004
console.log(0.1 + 0.2 === 0.3);            // false

const nearlyEqual = (a, b, eps = 1e-9) => Math.abs(a - b) <= eps * Math.max(1, Math.abs(a), Math.abs(b));
console.log(nearlyEqual(0.1 + 0.2, 0.3));  // true
console.log(Number.EPSILON);               // 2.220446049250313e-16  (gap between 1 and the next float)

// money: work in integer cents
const priceCents = 1999, qty = 3;
const totalCents = priceCents * qty;       // 5997, exact
console.log((totalCents / 100).toFixed(2));   // 59.97

// summing many floats: order matters slightly
const xs = Array(10).fill(0.1);
console.log(xs.reduce((a, b) => a + b, 0));   // 0.9999999999999999`,
      ts: `
// a tiny Money type that never uses floats internally
class Money {
  private constructor(readonly cents: number) {}
  static of(text: string): Money {               // "12.34" → 1234 cents, parsed as text, not float math
    const [whole, frac = ''] = text.split('.');
    return new Money(Number(whole) * 100 + Number((frac + '00').slice(0, 2)) * Math.sign(Number(whole) || 1));
  }
  add(o: Money): Money { return new Money(this.cents + o.cents); }
  times(k: number): Money { return new Money(Math.round(this.cents * k)); }
  toString(): string { return (this.cents / 100).toFixed(2); }
}
console.log(Money.of('0.10').add(Money.of('0.20')).toString(), Money.of('19.99').times(3).toString());   // 0.30 59.97`,
      py: `
import math
from decimal import Decimal, ROUND_HALF_UP

print(0.1 + 0.2, 0.1 + 0.2 == 0.3)            # 0.30000000000000004 False
print(math.isclose(0.1 + 0.2, 0.3))           # True
total = 0.0
for x in [0.1] * 10:
    total += x
print(total, math.fsum([0.1] * 10))           # 0.9999999999999999 1.0  (fsum, and sum() since 3.12, compensate)

price = Decimal("19.99")                      # build Decimals from STRINGS, not floats
print(price * 3)                              # 59.97
print(Decimal(0.1))                           # 0.1000000000000000055511151231257827021181583404541015625
print((Decimal("2.675")).quantize(Decimal("0.01"), rounding=ROUND_HALF_UP))   # 2.68`,
    }, { file: 'floats' }),
    callout: { kind: 'bad', title: 'Never use floats for money', text: '`0.1 + 0.2 !== 0.3` turns into real bugs on invoices. Store integer cents (paisa) or use Decimal, and round only when displaying.' },
  },
  // 3 ─────────────────────────────────────────────────────────────
  {
    short: 'Integer limits', title: 'Integer limits: safe integers, BigInt, and overflow in other languages', tag: 'internals',
    scene: { nodes: [
      C('safe', 200, 100, 'Number.MAX_SAFE_INTEGER', { sub: '2⁵³ − 1 = 9,007,199,254,740,991' }),
      C('bad', 200, 230, '2⁵³ + 1 → 9007199254740992', { sub: 'silently wrong!', state: 'bad' }),
      C('big', 200, 360, '2n ** 64n', { sub: 'BigInt: exact', state: 'ok' }),
      C('i32', 680, 160, '32-bit int', { sub: '−2,147,483,648 … 2,147,483,647' }), C('py', 680, 300, 'Python int', { sub: 'grows as needed', state: 'ok' })], edges: [], flows: [], h: 430 },
    facts: [['JS safe integers', '±(2⁵³ − 1)'], ['32-bit range', '±2.1 × 10⁹'], ['64-bit range', '±9.2 × 10¹⁸'], ['Python int', 'unlimited (slower when huge)']],
    body: [
      'A JS `number` stores integers **exactly** only up to `Number.MAX_SAFE_INTEGER` = 2⁵³ − 1 ≈ 9 × 10¹⁵. Beyond that, neighbouring integers collapse: `2 ** 53 + 1 === 2 ** 53`. Database ids (64-bit), Twitter/X ids and cryptographic values exceed this — keep them as **strings** or **BigInt**. `Number.isSafeInteger(x)` checks.',
      'Python `int` never overflows: it grows to as many digits as needed (each operation gets slower as numbers get huge — O(digits) for addition, more for multiplication).',
      'Interview problems often say “assume a 32-bit signed integer” (range −2³¹ … 2³¹ − 1). In languages like Java and C++, going past it **wraps around** (2147483647 + 1 = −2147483648). In JS/Python you must check the range yourself, as in “Reverse Integer” (LeetCode 7). Bitwise operators in JS convert to 32-bit integers — `2 ** 31 | 0` is negative.',
    ],
    code: code3({
      js: `
console.log(Number.MAX_SAFE_INTEGER);              // 9007199254740991
console.log(2 ** 53 === 2 ** 53 + 1);              // true  ✗ precision lost
console.log(Number.isSafeInteger(2 ** 53));        // false

// ids from APIs: keep as strings or BigInt
const id = BigInt('9007199254740993');
console.log(id + 1n);                              // 9007199254740994n

// 32-bit behaviour of bitwise operators
console.log(2 ** 31 | 0, 2147483647 + 1);          // -2147483648 2147483648

// check a 32-bit range like interview problems require
const INT_MIN = -(2 ** 31), INT_MAX = 2 ** 31 - 1;
const fits32 = (x) => x >= INT_MIN && x <= INT_MAX;
console.log(fits32(2147483648));                   // false

// JSON.parse loses precision on big numbers
console.log(JSON.parse('{"id": 9007199254740993}').id);   // 9007199254740992`,
      ts: `
// parse a 64-bit id safely from JSON text by keeping it a string
type ApiUser = { id: string; name: string };
const raw = '{"id":"1234567890123456789","name":"Ali"}';
const u: ApiUser = JSON.parse(raw);
const next: bigint = BigInt(u.id) + 1n;
console.log(next.toString());   // 1234567890123456790`,
      py: `
print(2 ** 53 + 1)                    # 9007199254740993   exact in Python
print(2 ** 64)                        # 18446744073709551616
print((2 ** 10000).bit_length())      # 10001  — no overflow, ever

INT_MIN, INT_MAX = -2 ** 31, 2 ** 31 - 1
fits32 = lambda x: INT_MIN <= x <= INT_MAX
print(fits32(2 ** 31))                # False

# simulate 32-bit wrap-around (what Java/C would do)
wrap32 = lambda x: (x + 2 ** 31) % 2 ** 32 - 2 ** 31
print(wrap32(INT_MAX + 1))            # -2147483648`,
    }, { file: 'intLimits' }),
  },
  // 4 ─────────────────────────────────────────────────────────────
  {
    short: 'Arithmetic & modulo', title: 'Arithmetic, integer division and modulo (negative numbers differ!)', tag: 'code',
    scene: { nodes: [
      C('js', 220, 110, '-7 % 3 → -1', { sub: 'JS: sign of the dividend' }), C('py', 220, 300, '-7 % 3 → 2', { sub: 'Python: sign of the divisor', state: 'ok' }),
      C('fix', 660, 110, '((a % n) + n) % n', { sub: 'always 0..n-1 in JS', state: 'ok' }), C('div', 660, 300, 'Math.floor(-7 / 3) = -3 · -7 // 3 = -3', { sub: 'floor division' })],
      edges: [e('js', 'fix', 'fix')], flows: [], h: 400 },
    facts: [['+ − * / **', 'same in both'], ['integer division', 'Math.floor(a / b) · a // b'], ['% with negatives', 'JS −1 · Python 2'], ['divmod', 'Python: quotient and remainder']],
    body: [
      'The basic operators are shared: `+ - * /`, `**` for powers, `%` for remainder. `++`/`--` exist in JS only; Python uses `+= 1`.',
      '**Integer division:** Python’s `//` floors (rounds toward −∞): `7 // 2 = 3`, `-7 // 2 = -4`. JavaScript has no `//`; use `Math.floor(a / b)` for the same result, or `Math.trunc(a / b)` to round toward zero (−3) like C and Java.',
      '**Modulo with negatives** is a classic cross-language bug. JavaScript’s `%` keeps the sign of the left number: `-7 % 3 = -1`. Python’s `%` keeps the sign of the right number: `-7 % 3 = 2`. For wrap-around indexes (circular arrays, clock arithmetic, Caesar ciphers) you want 0…n−1, so in JS write `((a % n) + n) % n`. Python’s `divmod(a, b)` returns both quotient and remainder.',
    ],
    code: code3({
      js: `
console.log(7 / 2, 2 ** 10, 7 % 3);                  // 3.5 1024 1
console.log(Math.floor(7 / 2), Math.floor(-7 / 2));  // 3 -4   (like Python //)
console.log(Math.trunc(-7 / 2));                     // -3      (toward zero)
console.log(-7 % 3);                                 // -1

const mod = (a, n) => ((a % n) + n) % n;             // always 0..n-1
console.log(mod(-7, 3), mod(-1, 5));                 // 2 4

// circular index: step backwards from 0 in an array of 5
const arr = ['a', 'b', 'c', 'd', 'e'];
console.log(arr[mod(0 - 1, arr.length)]);            // e

// even / odd / divisible
const isEven = (x) => x % 2 === 0;                   // works for negatives too (-3 % 2 is -1, not 1!)
const isOdd = (x) => x % 2 !== 0;                    // ✓   (x % 2 === 1 fails for negatives)
console.log(isOdd(-3), -3 % 2 === 1);                // true false`,
      ts: `
const divmod = (a: number, b: number): [number, number] => {
  const q = Math.floor(a / b);
  return [q, a - q * b];                 // Python-style: remainder has the sign of b
};
const clamp = (x: number, lo: number, hi: number): number => Math.min(hi, Math.max(lo, x));
console.log(divmod(-7, 3), divmod(17, 5), clamp(120, 0, 100));   // [ -3, 2 ] [ 3, 2 ] 100`,
      py: `
print(7 / 2, 7 // 2, -7 // 2, 2 ** 10)    # 3.5 3 -4 1024
print(7 % 3, -7 % 3, 7 % -3)              # 1 2 -2
print(divmod(17, 5), divmod(-7, 3))       # (3, 2) (-3, 2)

import math
print(math.fmod(-7, 3))                   # -1.0   (C-style remainder, like JS)
print(int(-7 / 2))                        # -3     (truncate toward zero)

arr = ["a", "b", "c", "d", "e"]
print(arr[(0 - 1) % len(arr)])            # e   — Python % already wraps
print(-3 % 2 == 1)                        # True (unlike JS)`,
    }, { file: 'arithmetic' }),
  },
  // 5 ─────────────────────────────────────────────────────────────
  {
    short: 'Rounding', title: 'Rounding: round, floor, ceil, trunc, toFixed — and banker’s rounding', tag: 'code',
    scene: { nodes: [
      C('x', 160, 210, '-2.5', { sub: 'and 2.5' }),
      C('r', 520, 70, 'Math.round → -2 · 3', { sub: 'half rounds UP (toward +∞)' }),
      C('py', 520, 170, 'round() → -2 · 2', { sub: 'Python: half to EVEN', state: 'upd' }),
      C('fl', 520, 270, 'floor → -3 · 2   ceil → -2 · 3', { sub: 'down / up' }),
      C('tr', 520, 370, 'trunc → -2 · 2', { sub: 'toward zero' })],
      edges: [e('x', 'r'), e('x', 'py'), e('x', 'fl'), e('x', 'tr')], flows: [], h: 450 },
    facts: [['Math.round(2.5)', '3'], ['Python round(2.5)', '2 (banker’s)'], ['(1.005).toFixed(2)', '"1.00" (float error)'], ['exact rounding', 'Decimal / integer math']],
    body: [
      'Four basic directions: **floor** (down, toward −∞), **ceil** (up, toward +∞), **trunc** (toward zero, drop the fraction), and **round** (nearest). They differ on negatives: `floor(-2.5) = -3`, `trunc(-2.5) = -2`.',
      'Ties (exactly .5) are the trap. JavaScript’s `Math.round` sends halves **up** toward +∞: `Math.round(2.5) = 3` but `Math.round(-2.5) = -2`. Python’s `round` uses **banker’s rounding** — halves go to the nearest **even** number: `round(2.5) = 2`, `round(3.5) = 4` — which avoids bias when summing many rounded values.',
      'Rounding to decimals: `x.toFixed(2)` returns a **string** and suffers from float error (`(1.005).toFixed(2)` is `"1.00"` because 1.005 is really 1.00499999…). `Math.round(x * 100) / 100` has similar edge cases. For exact “half up” rounding of money use integers or Python `Decimal.quantize(..., ROUND_HALF_UP)`.',
    ],
    code: code3({
      js: `
console.log(Math.floor(2.7), Math.ceil(2.1), Math.trunc(-2.7), Math.round(2.5), Math.round(-2.5));
// 2 3 -2 3 -2

console.log((2.345).toFixed(2), typeof (2.345).toFixed(2));   // 2.35 string
console.log((1.005).toFixed(2));                             // 1.00   ← 1.005 is stored as 1.00499…

// round to n decimals (with an epsilon nudge for the common .5 cases)
const roundTo = (x, d) => { const k = 10 ** d; return Math.round((x + Number.EPSILON) * k) / k; };
console.log(roundTo(1.005, 2), roundTo(2.675, 2));           // 1.01 2.68

// round to the nearest 5, or to significant digits
const toNearest = (x, step) => Math.round(x / step) * step;
console.log(toNearest(17, 5), Number((123456).toPrecision(2)));   // 15 120000`,
      ts: `
// banker's rounding (half to even) in JS, like Python's round()
function roundHalfEven(x: number): number {
  const r = Math.round(x);
  return Math.abs(x % 1) === 0.5 && r % 2 !== 0 ? r - 1 : r;
}
console.log([0.5, 1.5, 2.5, -2.5].map(roundHalfEven));   // [ 0, 2, 2, -2 ]`,
      py: `
import math
from decimal import Decimal, ROUND_HALF_UP

print(math.floor(2.7), math.ceil(2.1), math.trunc(-2.7))     # 2 3 -2
print(round(2.5), round(3.5), round(-2.5))                   # 2 4 -2   (half to even)
print(round(2.675, 2))                                       # 2.67    (2.675 is really 2.67499…)

def round_half_up(x, places=0):
    q = Decimal(1).scaleb(-places)                           # 10 ** -places
    return float(Decimal(str(x)).quantize(q, rounding=ROUND_HALF_UP))

print(round_half_up(2.5), round_half_up(2.675, 2))           # 3.0 2.68`,
    }, { file: 'rounding' }),
  },
  // 6 ─────────────────────────────────────────────────────────────
  {
    short: 'NaN, Infinity, -0', title: 'Special values: NaN, Infinity, −0 and division by zero', tag: 'internals',
    scene: { nodes: [
      C('nan', 180, 100, 'NaN', { sub: '0/0 · Number("x") · NaN !== NaN', state: 'bad' }),
      C('inf', 180, 230, 'Infinity', { sub: '1/0 in JS · overflow' }),
      C('nz', 180, 360, '−0', { sub: 'Object.is(-0, 0) is false' }),
      C('pyz', 640, 230, 'Python: 1 / 0', { sub: 'ZeroDivisionError', state: 'upd' })], edges: [], flows: [], h: 440 },
    facts: [['NaN === NaN', 'false'], ['test NaN', 'Number.isNaN · math.isnan'], ['JS 1 / 0', 'Infinity'], ['Python 1 / 0', 'ZeroDivisionError']],
    body: [
      '**NaN** (“Not a Number”) is what invalid arithmetic produces: `0 / 0`, `Math.sqrt(-1)`, `Number("abc")`, `undefined + 1`. It spreads — any arithmetic with NaN gives NaN — and it is **not equal to itself**, so `x === NaN` is always false. Test with `Number.isNaN(x)` (not the old global `isNaN`, which converts first: `isNaN("abc")` is true). Python: `math.isnan(x)`.',
      '**Infinity** comes from overflow (`1e308 * 10`) and, in JavaScript, from dividing by zero (`1 / 0`). Python raises **`ZeroDivisionError`** for `1 / 0` with ints and floats — check divisors before dividing. `Number.isFinite(x)` / `math.isfinite(x)` rejects NaN and both infinities in one test.',
      '**−0** exists in floating point: `-0 === 0` is true, but `1 / -0` is `-Infinity` and `Object.is(-0, 0)` is false. It rarely matters, except in sorting, `Math.sign`, and displaying “-0”.',
    ],
    code: code3({
      js: `
console.log(0 / 0, Number('abc'), Math.sqrt(-1), undefined + 1);   // NaN NaN NaN NaN
console.log(NaN === NaN, Number.isNaN(NaN), isNaN('abc'), Number.isNaN('abc'));   // false true true false
console.log(1 / 0, -1 / 0, 1e308 * 10);                           // Infinity -Infinity Infinity
console.log(Number.isFinite(1 / 0), Number.isFinite('5'), isFinite('5'));   // false false true

console.log(-0 === 0, Object.is(-0, 0), 1 / -0);                  // true false -Infinity

// safe average: avoid NaN from an empty list
const avg = (xs) => (xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : null);
console.log(avg([]), avg([2, 4]));                                // null 3

// NaN breaks sorting and max
console.log(Math.max(1, NaN, 3), [3, NaN, 1].sort((a, b) => a - b));   // NaN [ 3, NaN, 1 ]`,
      ts: `
function safeDivide(a: number, b: number): number | null {
  if (b === 0 || !Number.isFinite(a) || !Number.isFinite(b)) return null;
  return a / b;
}
const parsed = Number('12.5kg');
if (Number.isNaN(parsed)) console.log('invalid number');   // invalid number
console.log(safeDivide(10, 0), safeDivide(10, 4));          // null 2.5`,
      py: `
import math

print(math.nan == math.nan, math.isnan(float("nan")))     # False True
print(math.inf > 10 ** 300, -math.inf)                     # True -inf
try:
    1 / 0
except ZeroDivisionError as e:
    print("ZeroDivisionError:", e)                          # ZeroDivisionError: division by zero
print(math.isfinite(1e308 * 10), 1e308 * 10)               # False inf
print(-0.0 == 0.0, math.copysign(1, -0.0))                 # True -1.0`,
    }, { file: 'specialValues' }),
  },
  // 7 ─────────────────────────────────────────────────────────────
  {
    short: 'Checking & converting', title: 'Checking and converting numbers safely', tag: 'code',
    scene: { nodes: [
      C('in', 150, 210, '" 42.5 "', { sub: 'user input' }),
      C('n', 520, 90, 'Number() → 42.5', { state: 'ok', sub: 'whole string or NaN' }),
      C('pi', 520, 210, 'parseInt(_, 10) → 42', { sub: 'reads leading digits' }),
      C('chk', 520, 330, 'Number.isInteger · isFinite', { sub: 'then validate' })],
      edges: [e('in', 'n'), e('in', 'pi'), e('in', 'chk')], flows: [], h: 420 },
    facts: [['integer?', 'Number.isInteger · x.is_integer()'], ['finite?', 'Number.isFinite · math.isfinite'], ['float → int', 'Math.trunc · int()'], ['to base k', 'toString(k) · int(s, k)']],
    body: [
      '**Validate before you calculate.** `Number(text)` converts the whole string or returns NaN (but `""` → 0); `parseInt(text, 10)` and `parseFloat(text)` read leading digits and ignore the rest. Python’s `int(text)` and `float(text)` raise `ValueError` on anything invalid — wrap them in `try`. (Details are in the String lesson’s conversions step.)',
      '**Checks:** `Number.isInteger(x)`, `Number.isFinite(x)`, `Number.isSafeInteger(x)`; Python `isinstance(x, int)` (careful: `True` is an int too), `x.is_integer()` on floats, `math.isfinite(x)`.',
      '**Float → int:** `Math.trunc` / `int()` drop the fraction; `Math.floor` / `math.floor` round down; never use `parseInt` on numbers (`parseInt(0.0000005)` is 5, because the number is first turned into the string `"5e-7"`). **Bases:** `n.toString(2)`, `parseInt("ff", 16)`; Python `bin`, `hex`, `int("ff", 16)`.',
    ],
    code: code3({
      js: `
console.log(Number.isInteger(5.0), Number.isInteger(5.5), Number.isFinite('5'));   // true false false
console.log(Math.trunc(-4.9), Math.floor(-4.9), parseInt(0.0000005));             // -4 -5 5  ← parseInt trap

// strict, reusable parsers
const parseIntStrict = (s) => (/^[+-]?\\d+$/.test(String(s).trim()) ? Number(s) : NaN);
const parseFloatStrict = (s) => { const t = String(s).trim(); return t === '' ? NaN : Number(t); };
console.log(parseIntStrict(' 42 '), parseIntStrict('42.0'), parseFloatStrict(''), parseFloatStrict('1e3'));
// 42 NaN NaN 1000

// bases
console.log((255).toString(2), (255).toString(16), parseInt('11111111', 2), parseInt('ff', 16));
// 11111111 ff 255 255`,
      ts: `
// validate a quantity from a form: integer, 1..99
function parseQty(input: string): number | Error {
  const n = Number(input.trim());
  if (input.trim() === '' || !Number.isInteger(n)) return new Error('enter a whole number');
  if (n < 1 || n > 99) return new Error('between 1 and 99');
  return n;
}
console.log(parseQty('3'), parseQty('2.5') instanceof Error, parseQty('100') instanceof Error);   // 3 true true`,
      py: `
import math

print(isinstance(5, int), isinstance(True, int), (5.0).is_integer())   # True True True
print(int(-4.9), math.floor(-4.9), math.trunc(-4.9))                  # -4 -5 -4

def parse_int(s):
    try:
        return int(s.strip())
    except ValueError:
        return None

print(parse_int(" 42 "), parse_int("42.0"), parse_int("x"))           # 42 None None
print(bin(255), hex(255), oct(8), int("11111111", 2), int("ff", 16))   # 0b11111111 0xff 0o10 255 255`,
    }, { file: 'convertNumbers' }),
  },
  // 8 ─────────────────────────────────────────────────────────────
  {
    short: 'Math library', title: 'The math toolbox: Math.* and Python’s math module', tag: 'code',
    scene: { nodes: [
      n('basic', 170, 80, 'abs · min · max · sign · clamp', { kind: 'cpu', sub: 'everyday' }),
      n('pow', 620, 80, 'pow · sqrt · cbrt · hypot · exp · log', { kind: 'cpu', sub: 'powers & logs' }),
      n('trig', 170, 230, 'sin · cos · atan2 · PI', { kind: 'cpu', sub: 'angles in radians' }),
      n('py', 620, 230, 'gcd · lcm · isqrt · comb · perm · factorial · prod', { kind: 'cpu', sub: 'Python math extras', state: 'ok' }),
      n('rnd', 400, 370, 'random', { kind: 'cpu', sub: 'next steps' })], edges: [], flows: [], h: 440 },
    facts: [['Math.max(...arr)', 'fails on huge arrays'], ['log base b', 'log(x) / log(b)'], ['angles', 'radians: deg × π / 180'], ['Python ints', 'math.isqrt, comb are exact']],
    body: [
      'JavaScript’s `Math` object and Python’s `math` module cover the same ground: absolute value, min/max, powers and roots, logarithms, trigonometry (angles in **radians**), constants π and e.',
      'Python adds integer-exact helpers that are gold in interviews: `math.gcd`, `math.lcm`, `math.isqrt` (integer square root, exact for huge numbers), `math.comb(n, k)` (combinations), `math.perm`, `math.factorial`, `math.prod`, and `math.fsum` (accurate float sums). JavaScript has none of these; you write them (next steps show how).',
      'Useful identities: `log_b(x) = log(x) / log(b)` (`Math.log2`, `Math.log10` exist); the number of digits of a positive integer is `floor(log10(n)) + 1`; distance between two points is `Math.hypot(dx, dy)`; the angle of a vector is `Math.atan2(dy, dx)`.',
    ],
    code: code3({
      js: `
console.log(Math.abs(-5), Math.sign(-3), Math.max(2, 9, 4), Math.min(...[3, 1]));   // 5 -1 9 1
console.log(Math.sqrt(16), Math.cbrt(27), 2 ** 0.5, Math.hypot(3, 4));             // 4 3 1.4142135623730951 5
console.log(Math.log(Math.E), Math.log2(1024), Math.log10(1000));                  // 1 10 3
console.log(Math.floor(Math.log10(98765)) + 1);                                    // 5 digits

const deg = 90, rad = (deg * Math.PI) / 180;
console.log(Math.sin(rad), Math.round(Math.cos(rad) * 1e12) / 1e12);               // 1 0
console.log((Math.atan2(1, 1) * 180) / Math.PI);                                   // 45

// clamp and lerp (linear interpolation) — common in UI and games
const clamp = (x, lo, hi) => Math.min(hi, Math.max(lo, x));
const lerp = (a, b, t) => a + (b - a) * t;
console.log(clamp(150, 0, 100), lerp(0, 10, 0.25));                                // 100 2.5`,
      ts: `
// integer helpers JS lacks (exact for safe integers)
const factorial = (n: number): number => (n <= 1 ? 1 : n * factorial(n - 1));
function comb(n: number, k: number): number {
  k = Math.min(k, n - k);
  let r = 1;
  for (let i = 1; i <= k; i++) r = (r * (n - k + i)) / i;   // stays an integer at every step
  return r;
}
const isqrt = (n: number): number => Math.floor(Math.sqrt(n));   // fine below 2^52
console.log(factorial(5), comb(5, 2), comb(52, 5), isqrt(99));    // 120 10 2598960 9`,
      py: `
import math

print(abs(-5), max(2, 9, 4), min([3, 1]), pow(2, 10), math.sqrt(16))   # 5 9 1 1024 4.0
print(math.log(math.e), math.log2(1024), math.log10(1000), math.log(8, 2))   # 1.0 10.0 3.0 3.0
print(math.gcd(12, 18), math.lcm(4, 6), math.isqrt(99))               # 6 12 9
print(math.comb(52, 5), math.perm(5, 2), math.factorial(20))          # 2598960 20 2432902008176640000
print(math.prod([1, 2, 3, 4]), math.hypot(3, 4), math.degrees(math.atan2(1, 1)))   # 24 5.0 45.0`,
    }, { file: 'mathTools' }),
  },
];
