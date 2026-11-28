// Bit Manipulation — binary, operators, two's complement, single-bit ops, tricks, counting, XOR, masks as sets, bitsets, real-world packing, practice, cost sheet.
import { n, e, f, z, merge, arr, code3 } from '../../../engine/build.js';

const note = (id, x, y, text) => n(id, x, y, text, { kind: 'note', icon: false });
const bitsRow = (value, width, o = {}) => arr([...value.toString(2).padStart(width, '0')], { id: o.id || 'b', x: o.x ?? 150, y: o.y ?? 200, gap: o.gap ?? 76, showIdx: false, states: o.states || {}, ...o });
const C = (id, x, y, label, o = {}) => n(id, x, y, label, { kind: 'cell', mono: true, ...o });

export const steps = [
  // 1 ─────────────────────────────────────────────────────────────
  {
    short: 'Binary', title: 'Binary: every number is a row of switches', tag: 'concept',
    scene: merge(bitsRow(13, 8, { states: { 4: 'ok', 5: 'ok', 7: 'ok' } }), {
      nodes: [...[128, 64, 32, 16, 8, 4, 2, 1].map((v, i) => n(`pv${i}`, 150 + i * 76, 290, String(v), { kind: 'note', icon: false, mono: true, w: 60 })),
        n('sum', 420, 80, '13 = 8 + 4 + 1 = 00001101₂', { kind: 'code', mono: true })], h: 360 }),
    facts: [['bit', '0 or 1'], ['byte', '8 bits: 0–255'], ['place values', '1, 2, 4, 8 … doubling'], ['n bits', '2ⁿ different values']],
    body: [
      'Inside the computer every number is stored as **[[bit|bits]]** — tiny switches that are either 0 (off) or 1 (on). Reading from the right, the places are worth 1, 2, 4, 8, 16… (powers of two), exactly like decimal places are worth 1, 10, 100. `13` is `8 + 4 + 1`, so its bits are `1101`.',
      '8 bits make a **byte** (0–255). With n bits you can represent 2ⁿ different values: 32 bits give about 4.3 billion. Bit `k` (counting from 0 on the right) is worth 2ᵏ, and that position number k is how every bit trick below refers to a bit.',
      '**Bit manipulation** means working on these switches directly with special operators. It is fast (one CPU instruction), compact (32 yes/no flags in one number), and the basis of many interview tricks: checking powers of two, finding the unique number, enumerating subsets.',
    ],
    code: code3({
      js: `
console.log((13).toString(2));            // 1101
console.log((13).toString(2).padStart(8, '0'));   // 00001101
console.log(parseInt('1101', 2), 0b1101);  // 13 13

// value of bit k is 2^k
for (let k = 0; k < 4; k++) console.log(k, 2 ** k, 1 << k);
// 0 1 1 · 1 2 2 · 2 4 4 · 3 8 8

// count how many bits a number needs
const bitLength = (n) => (n === 0 ? 0 : Math.floor(Math.log2(n)) + 1);
console.log(bitLength(13), 32 - Math.clz32(13));   // 4 4   (clz32 = count leading zeros in 32 bits)`,
      ts: `
// a readable binary formatter with groups of 4
const bin = (n: number, width = 8): string =>
  (n >>> 0).toString(2).padStart(width, '0').replace(/(\\d{4})(?=\\d)/g, '$1_');
console.log(bin(13), bin(255), bin(1024, 16));   // 0000_1101 1111_1111 0000_0100_0000_0000`,
      py: `
print(bin(13), format(13, "08b"), int("1101", 2), 0b1101)   # 0b1101 00001101 13 13
print((13).bit_length(), (255).bit_length())               # 4 8
for k in range(4):
    print(k, 2 ** k, 1 << k)`,
    }, { file: 'binary' }),
  },
  // 2 ─────────────────────────────────────────────────────────────
  {
    short: 'Operators', title: 'The bitwise operators: AND, OR, XOR, NOT, shifts', tag: 'concept',
    scene: { nodes: [
      ...bitsRow(12, 4, { id: 'a', x: 260, y: 70, gap: 70 }).nodes, ...bitsRow(10, 4, { id: 'c', x: 260, y: 150, gap: 70 }).nodes,
      ...bitsRow(8, 4, { id: 'and', x: 260, y: 250, gap: 70, states: { 0: 'ok' } }).nodes,
      ...bitsRow(14, 4, { id: 'or', x: 260, y: 330, gap: 70, states: { 0: 'ok', 1: 'ok', 2: 'ok' } }).nodes,
      ...bitsRow(6, 4, { id: 'x', x: 260, y: 410, gap: 70, states: { 1: 'ok', 2: 'ok' } }).nodes,
      note('la', 90, 70, 'a = 12'), note('lb', 90, 150, 'b = 10'), note('l1', 90, 250, 'a & b = 8'), note('l2', 90, 330, 'a | b = 14'), note('l3', 90, 410, 'a ^ b = 6'),
      note('rule', 720, 250, '&: both 1 · |: either 1 · ^: different')], edges: [], flows: [], h: 470 },
    facts: [['& AND', '1 if both are 1'], ['| OR', '1 if either is 1'], ['^ XOR', '1 if they differ'], ['~ NOT · << · >>', 'flip · shift left · shift right']],
    body: [
      'Bitwise operators work on every bit position at once. **`&` (AND)** keeps a 1 only where both numbers have a 1 — used to *test* and *clear* bits. **`|` (OR)** puts a 1 where either has one — used to *set* bits. **`^` (XOR)** puts a 1 where the bits *differ* — used to *toggle* bits and in many puzzles. **`~` (NOT)** flips every bit.',
      '**Shifts** move all bits: `x << k` moves them k places left (multiplying by 2ᵏ), `x >> k` moves them right (dividing by 2ᵏ and dropping the remainder). JavaScript also has `>>>`, an unsigned right shift (next step).',
      'Do not confuse them with the **logical** operators: `&&`, `||`, `!` work on true/false and short-circuit; `&`, `|`, `~` work on bits and always evaluate both sides. Python uses words for logic (`and`, `or`, `not`) and symbols for bits (`&`, `|`, `^`, `~`, `<<`, `>>`).',
    ],
    code: code3({
      js: `
const a = 0b1100, b = 0b1010;          // 12, 10
const show = (x) => x.toString(2).padStart(4, '0');
console.log(show(a & b), show(a | b), show(a ^ b));   // 1000 1110 0110
console.log(a & b, a | b, a ^ b);                     // 8 14 6
console.log(1 << 4, 13 << 1, 13 >> 1, 13 >> 2);      // 16 26 6 3
console.log(~5);                                      // -6   (two's complement, next step)

// operator precedence trap: & is LOWER than ===
console.log(6 & 1 === 0);                             // 0   (= 6 & (1 === 0) = 6 & false)
console.log((6 & 1) === 0);                           // true ✓ always parenthesise`,
      ts: `
// flags with bit values
const enum Perm { Read = 1 << 0, Write = 1 << 1, Exec = 1 << 2 }
let p: number = Perm.Read | Perm.Write;               // 0b011
const canWrite = (p & Perm.Write) !== 0;
p &= ~Perm.Write;                                     // remove Write
console.log(canWrite, p, (p & Perm.Write) !== 0);     // true 1 false`,
      py: `
a, b = 0b1100, 0b1010
print(format(a & b, "04b"), format(a | b, "04b"), format(a ^ b, "04b"))   # 1000 1110 0110
print(a & b, a | b, a ^ b, 1 << 4, 13 >> 1, ~5)                          # 8 14 6 16 6 -6
print((6 & 1) == 0, 6 & 1 == 0)     # True True   (Python: & binds TIGHTER than ==, so no trap here)`,
    }, { file: 'operators' }),
    callout: { kind: 'bad', title: 'Precedence', text: 'In JavaScript `x & 1 === 0` is parsed as `x & (1 === 0)`. Python binds `&` tighter than `==`, but parenthesising bitwise expressions is a good habit in every language.' },
  },
  // 3 ─────────────────────────────────────────────────────────────
  {
    short: 'Negatives', title: 'Negative numbers: two’s complement, >> vs >>>, and 32-bit JS', tag: 'internals',
    scene: { nodes: [
      ...bitsRow(5, 8, { id: 'p', x: 260, y: 90, gap: 66 }).nodes,
      ...arr([...'11111011'], { id: 'nn', x: 260, y: 230, gap: 66, showIdx: false, states: { 0: 'upd' } }).nodes,
      note('l1', 90, 90, '5'), note('l2', 90, 230, '-5 = ~5 + 1'), note('r', 520, 360, 'leftmost bit = sign · ~x = -x - 1')], edges: [], flows: [], h: 420 },
    facts: [['−x', '~x + 1'], ['~x', '−x − 1'], ['JS bitwise', '32-bit signed ints'], ['x >>> 0', 'unsigned 32-bit view']],
    body: [
      'Computers store negative integers in **[[twos-complement|two’s complement]]**: to negate, flip every bit and add 1. In 8 bits, 5 is `00000101` and −5 is `11111011`. The leftmost bit acts as the sign (1 = negative), addition works the same for positive and negative numbers, and there is only one zero. That is why `~x` equals `−x − 1`.',
      '**JavaScript detail:** bitwise operators first convert numbers to **32-bit signed integers** and back. So `2 ** 31 | 0` is −2147483648, `(2 ** 32 + 5) | 0` is 5, and bits above 31 are lost. `>>` is an *arithmetic* shift (copies the sign bit, so negatives stay negative); `>>>` is a *logical* shift (fills with 0) and `x >>> 0` shows a number as an unsigned 32-bit value. For more than 32 bits use **BigInt** (`1n << 40n`).',
      '**Python detail:** integers have unlimited size, so they behave as if they had infinitely many sign bits: `~5` is −6, `-1 >> 10` is still −1, and there is no `>>>`. To imitate a fixed width, mask: `x & 0xFFFFFFFF` gives the unsigned 32-bit view.',
    ],
    code: code3({
      js: `
console.log(~5, -5 >> 1, -5 >>> 28);              // -6 -3 15
console.log((-5 >>> 0).toString(2));              // 11111111111111111111111111111011
console.log(2 ** 31 | 0, (2 ** 32 + 5) | 0);      // -2147483648 5   (32-bit wrap)
console.log(Math.trunc(-7.9) === (-7.9 | 0));     // true  (x | 0 truncates — but only safe within 32 bits)

// more than 32 bits: BigInt
console.log((1n << 40n).toString(2).length, 0xffffffffffn & 0xffn);   // 41 255n`,
      ts: `
// interpret a 32-bit value as signed or unsigned
const toUint32 = (x: number): number => x >>> 0;
const toInt32 = (x: number): number => x | 0;
console.log(toUint32(-1), toInt32(4294967295));   // 4294967295 -1`,
      py: `
print(~5, -5 >> 1)                       # -6 -3
print(format(-5 & 0xFF, "08b"))          # 11111011   (8-bit two's complement view)
print(-5 & 0xFFFFFFFF)                   # 4294967291 (unsigned 32-bit view)

def to_int32(x):                         # wrap like a 32-bit signed int
    x &= 0xFFFFFFFF
    return x - (1 << 32) if x >> 31 else x
print(to_int32(2 ** 31), to_int32(2 ** 32 + 5))   # -2147483648 5`,
    }, { file: 'twosComplement' }),
  },
  // 4 ─────────────────────────────────────────────────────────────
  {
    short: 'One bit', title: 'Get, set, clear and toggle bit k with a mask', tag: 'code',
    scene: { nodes: [
      ...bitsRow(0b10100, 5, { id: 'x', x: 300, y: 80, gap: 80 }).nodes,
      ...bitsRow(0b00100, 5, { id: 'm', x: 300, y: 190, gap: 80, states: { 2: 'active' } }).nodes,
      note('lx', 120, 80, 'x = 20'), note('lm', 120, 190, 'mask = 1 << 2'),
      C('g', 220, 330, 'get: (x >> k) & 1 → 1', { state: 'ok' }), C('s', 500, 330, 'set: x | mask'), C('c', 760, 330, 'clear: x & ~mask'), C('t', 500, 410, 'toggle: x ^ mask')], edges: [], flows: [], h: 460 },
    facts: [['mask for bit k', '1 << k'], ['get', '(x >> k) & 1'], ['set / clear', 'x | m · x & ~m'], ['toggle', 'x ^ m']],
    body: [
      'Almost every bit operation starts with a **[[bitmask|mask]]**: a number with a 1 only in the positions you care about. The mask for bit k is `1 << k`.',
      '<ul><li><b>Get</b> bit k: `(x >> k) & 1` (or `(x & mask) !== 0`).</li><li><b>Set</b> it to 1: `x | mask` — OR with 1 forces a 1, OR with 0 leaves bits alone.</li><li><b>Clear</b> it to 0: `x & ~mask` — the inverted mask has a 0 only at k.</li><li><b>Toggle</b> it: `x ^ mask` — XOR with 1 flips, XOR with 0 keeps.</li><li><b>Update</b> to value v (0/1): clear, then OR `v << k`.</li></ul>',
      'Masks can cover several bits: `0b1111` keeps the lowest 4 bits (`x & 0xF` = x mod 16), `(x >> 4) & 0xF` extracts bits 4–7. This is how colour channels, network headers and file permissions are read.',
    ],
    code: code3({
      js: `
const getBit = (x, k) => (x >> k) & 1;
const setBit = (x, k) => x | (1 << k);
const clearBit = (x, k) => x & ~(1 << k);
const toggleBit = (x, k) => x ^ (1 << k);
const updateBit = (x, k, v) => (x & ~(1 << k)) | (v << k);

const x = 0b10100;   // 20
console.log(getBit(x, 2), getBit(x, 1));            // 1 0
console.log(setBit(x, 0), clearBit(x, 4), toggleBit(x, 2), updateBit(x, 1, 1));   // 21 4 16 22

// several bits at once
const low4 = 0xab & 0xf, high4 = (0xab >> 4) & 0xf;
console.log(low4.toString(16), high4.toString(16));   // b a`,
      ts: `
class Bits {
  constructor(public value = 0) {}
  has(k: number): boolean { return ((this.value >>> k) & 1) === 1; }
  set(k: number): this { this.value |= 1 << k; return this; }
  clear(k: number): this { this.value &= ~(1 << k); return this; }
  toggle(k: number): this { this.value ^= 1 << k; return this; }
  toString(): string { return (this.value >>> 0).toString(2); }
}
console.log(new Bits().set(0).set(3).toggle(0).toString());   // 1000`,
      py: `
get_bit = lambda x, k: (x >> k) & 1
set_bit = lambda x, k: x | (1 << k)
clear_bit = lambda x, k: x & ~(1 << k)
toggle_bit = lambda x, k: x ^ (1 << k)

x = 0b10100
print(get_bit(x, 2), set_bit(x, 0), clear_bit(x, 4), toggle_bit(x, 2))   # 1 21 4 16
print(hex(0xAB & 0xF), hex((0xAB >> 4) & 0xF))                          # 0xb 0xa`,
    }, { file: 'singleBit' }),
  },
  // 5 ─────────────────────────────────────────────────────────────
  {
    short: 'Classic tricks', title: 'Classic tricks: odd/even, x & (x − 1), powers of two, lowest set bit', tag: 'concept',
    scene: { nodes: [
      ...bitsRow(12, 4, { id: 'x', x: 300, y: 80, gap: 80 }).nodes, ...bitsRow(11, 4, { id: 'm', x: 300, y: 180, gap: 80 }).nodes,
      ...bitsRow(8, 4, { id: 'r', x: 300, y: 290, gap: 80, states: { 1: 'del' } }).nodes,
      note('lx', 120, 80, 'x = 12'), note('lm', 120, 180, 'x − 1 = 11'), note('lr', 120, 290, 'x & (x−1) = 8'),
      note('nt', 760, 190, 'lowest 1 removed!')], edges: [], flows: [], h: 380 },
    facts: [['odd?', '(x & 1) === 1'], ['power of two?', 'x > 0 && (x & (x − 1)) === 0'], ['drop lowest 1', 'x & (x − 1)'], ['keep lowest 1', 'x & −x']],
    body: [
      '**Odd or even:** the lowest bit is 1 exactly for odd numbers, so `(x & 1)` tests oddness — and it works for negative numbers in two’s complement, unlike `x % 2 === 1` in JS.',
      '**`x & (x − 1)` removes the lowest set bit.** Subtracting 1 turns the lowest 1 into 0 and every 0 below it into 1; AND-ing with the original wipes them all. So a positive number is a **power of two** exactly when `x & (x − 1)` is 0 (it had a single 1). Repeating it counts the 1-bits (next step).',
      '**`x & −x` keeps only the lowest set bit** (because −x = ~x + 1). Used in Fenwick trees and to iterate over set bits. Other tricks: `x << 1` doubles, `x >> 1` halves (floor for non-negatives), XOR-swap `a ^= b; b ^= a; a ^= b` (cute, but a temp variable is clearer and as fast).',
    ],
    code: code3({
      js: `
const isOdd = (x) => (x & 1) === 1;
const isPowerOfTwo = (x) => x > 0 && (x & (x - 1)) === 0;
const dropLowest = (x) => x & (x - 1);
const lowestBit = (x) => x & -x;

console.log(isOdd(-3), isPowerOfTwo(64), isPowerOfTwo(96), dropLowest(12), lowestBit(12));
// true true false 8 4

// visit every set bit of a mask, lowest first
let mask = 0b101001;
const positions = [];
while (mask) { positions.push(Math.log2(mask & -mask)); mask &= mask - 1; }
console.log(positions);   // [ 0, 3, 5 ]

// round up to the next power of two (32-bit)
const nextPow2 = (x) => (x <= 1 ? 1 : 2 ** (32 - Math.clz32(x - 1)));
console.log(nextPow2(17), nextPow2(64));   // 32 64`,
      ts: `
// swap without a temp — works, but prefer [a, b] = [b, a] for clarity
let a = 3, b = 9;
a ^= b; b ^= a; a ^= b;
// average without overflow (useful in fixed-width languages)
const avgFloor = (x: number, y: number): number => (x & y) + ((x ^ y) >> 1);
console.log(a, b, avgFloor(7, 10));   // 9 3 8`,
      py: `
is_odd = lambda x: x & 1 == 1                  # fine in Python: & binds tighter than ==
is_power_of_two = lambda x: x > 0 and x & (x - 1) == 0   # parentheses optional in Python, required in JS
print(is_odd(-3), is_power_of_two(64), is_power_of_two(96), 12 & 11, 12 & -12)   # True True False 8 4`,
    }, { file: 'bitTricks' }),
  },
  // 6 ─────────────────────────────────────────────────────────────
  {
    short: 'Counting bits', title: 'Counting set bits (popcount) and bit lengths', tag: 'code',
    scene: { nodes: [
      C('s0', 160, 120, '1011', { sub: 'count = 0' }), C('s1', 380, 120, '1010', { sub: 'count = 1' }), C('s2', 600, 120, '1000', { sub: 'count = 2' }), C('s3', 820, 120, '0000', { sub: 'count = 3', state: 'ok' }),
      note('nt', 490, 300, 'Kernighan: x &= x − 1 runs once per 1-bit')],
      edges: [e('s0', 's1', 'x & (x−1)'), e('s1', 's2'), e('s2', 's3')], flows: [f('s0>s1', '', { kind: 'cell', every: 2.4 })], h: 380 },
    facts: [['shift loop', 'O(bits)'], ['Kernighan', 'O(number of 1s)'], ['Python', 'x.bit_count() (3.10+)'], ['counts 0..n', 'DP: c[i] = c[i >> 1] + (i & 1)']],
    body: [
      '**Popcount** (Hamming weight) — how many bits are 1 — appears in permissions, chess engines, error-correcting codes and many interview problems. Three ways: check every bit with `(x >> k) & 1` (O(32)); **Brian Kernighan’s** loop `x &= x − 1` that clears one set bit per step (O(number of 1s)); or a built-in — Python `x.bit_count()`, or `bin(x).count("1")`. JavaScript has no popcount; a loop or a table is used.',
      'For counts of **every** number 0..n, reuse earlier answers: `count[i] = count[i >> 1] + (i & 1)` — i has the same bits as i/2 plus its own lowest bit. O(n) total (LeetCode 338).',
      'Related: **Hamming distance** between two numbers = popcount of `a ^ b` (positions where they differ). **Bit length** = position of the highest 1 + 1: `32 − Math.clz32(x)` in JS, `x.bit_length()` in Python.',
    ],
    code: code3({
      js: `
function popcountLoop(x) {
  let c = 0;
  for (let k = 0; k < 32; k++) c += (x >>> k) & 1;
  return c;
}
function popcount(x) {          // Kernighan
  let c = 0;
  while (x !== 0) { x &= x - 1; c++; }
  return c;
}
const countBits = (n) => { const c = [0]; for (let i = 1; i <= n; i++) c[i] = c[i >> 1] + (i & 1); return c; };
const hamming = (a, b) => popcount(a ^ b);

console.log(popcountLoop(11), popcount(11), popcount(-1), countBits(5), hamming(1, 4));
// 3 3 32 [ 0, 1, 1, 2, 1, 2 ] 2`,
      ts: `
// table lookup: precompute 8-bit counts, then add 4 bytes
const BYTE = Uint8Array.from({ length: 256 }, (_, i) => { let c = 0; for (let x = i; x; x &= x - 1) c++; return c; });
const popcount32 = (x: number): number => BYTE[x & 255] + BYTE[(x >>> 8) & 255] + BYTE[(x >>> 16) & 255] + BYTE[x >>> 24];
console.log(popcount32(0xffffffff), popcount32(0b1011));   // 32 3`,
      py: `
x = 0b1011
print(x.bit_count(), bin(x).count("1"))      # 3 3   (bit_count needs Python 3.10+)

def popcount(x):
    c = 0
    while x:
        x &= x - 1
        c += 1
    return c

count_bits = lambda n: [i.bit_count() for i in range(n + 1)]
print(popcount(11), count_bits(5), (1 ^ 4).bit_count(), (13).bit_length())   # 3 [0, 1, 1, 2, 1, 2] 2 4`,
    }, { file: 'popcount' }),
  },
  // 7 ─────────────────────────────────────────────────────────────
  {
    short: 'XOR magic', title: 'XOR magic: find the single number, the missing number, the difference', tag: 'concept',
    scene: { nodes: [
      C('a', 160, 100, '4 ^ 1 ^ 2 ^ 1 ^ 2', { sub: 'pairs cancel' }),
      C('r', 560, 100, '= 4', { state: 'ok', sub: 'the one without a twin' }),
      C('r1', 160, 300, 'a ^ a = 0', { sub: 'self-inverse' }), C('r2', 420, 300, 'a ^ 0 = a', { sub: 'identity' }), C('r3', 700, 300, 'order does not matter', { sub: 'commutative, associative' })],
      edges: [e('a', 'r')], flows: [f('a>r', '', { kind: 'cell', every: 2.6 })], h: 400 },
    facts: [['x ^ x', '0'], ['x ^ 0', 'x'], ['single number', 'XOR everything: O(n), O(1)'], ['swap / toggle', 'x ^= mask']],
    body: [
      'XOR has three properties that make it magical: **`a ^ a = 0`** (a number cancels itself), **`a ^ 0 = a`**, and the order of XORs does not matter. So XOR-ing a list in which every value appears twice except one leaves exactly that one: **Single Number** (LeetCode 136) in O(n) time and O(1) memory, no hash map.',
      'The same idea finds the **missing number** in `0..n` (XOR all indexes and all values; everything pairs up except the missing one), the **extra character** between two strings (LeetCode 389), and the **two unique numbers** in a list where all others appear twice (XOR all → `a ^ b`, then split the list by any bit where a and b differ).',
      'XOR also toggles flags (`x ^= mask`), detects differing bits (`a ^ b`), and is the core of simple checksums and ciphers.',
    ],
    code: code3({
      js: `
const singleNumber = (nums) => nums.reduce((acc, x) => acc ^ x, 0);
const missingNumber = (nums) => nums.reduce((acc, x, i) => acc ^ x ^ (i + 1), 0);
const findTheDifference = (s, t) => String.fromCharCode([...s + t].reduce((acc, ch) => acc ^ ch.charCodeAt(0), 0));

// two numbers appear once, all others twice
function singleNumberIII(nums) {
  const both = nums.reduce((a, x) => a ^ x, 0);     // = a ^ b
  const bit = both & -both;                         // a bit where a and b differ
  let a = 0;
  for (const x of nums) if (x & bit) a ^= x;        // XOR of one group = a
  return [a, both ^ a].sort((p, q) => p - q);
}
console.log(singleNumber([4, 1, 2, 1, 2]), missingNumber([3, 0, 1]), findTheDifference('abcd', 'abcde'), singleNumberIII([1, 2, 1, 3, 2, 5]));
// 4 2 e [ 3, 5 ]`,
      ts: `
// simple XOR "cipher" (NOT secure — only to see the self-inverse property)
const xorBytes = (data: Uint8Array, key: number): Uint8Array => data.map((b) => b ^ key);
const secret = xorBytes(new TextEncoder().encode('hi'), 42);
console.log(new TextDecoder().decode(xorBytes(secret, 42)));   // hi`,
      py: `
from functools import reduce
from operator import xor

single_number = lambda nums: reduce(xor, nums, 0)
missing_number = lambda nums: reduce(xor, nums, 0) ^ reduce(xor, range(len(nums) + 1), 0)
print(single_number([4, 1, 2, 1, 2]), missing_number([3, 0, 1]))   # 4 2`,
    }, { file: 'xorMagic' }),
  },
  // 8 ─────────────────────────────────────────────────────────────
  {
    short: 'Masks as sets', title: 'Bitmasks as sets: flags, permissions and every subset', tag: 'concept',
    scene: { nodes: [
      ...arr(['C', 'B', 'A'], { id: 'set', x: 300, y: 90, gap: 90, showIdx: false, states: { 0: 'ok', 2: 'ok' } }).nodes,
      note('l', 120, 90, 'mask 101 = {A, C}'),
      ...[0, 1, 2, 3, 4, 5, 6, 7].map((m) => C(`s${m}`, 130 + m * 100, 260, m.toString(2).padStart(3, '0'), { sub: ['{}', '{A}', '{B}', '{A,B}', '{C}', '{A,C}', '{B,C}', '{A,B,C}'][m] })),
      note('nt', 480, 370, 'for (mask = 0; mask < 1 << n; mask++) — all 2ⁿ subsets')], edges: [], flows: [], h: 420 },
    facts: [['set of ≤ 32 small ids', 'one integer'], ['union / intersection', 'a | b · a & b'], ['difference', 'a & ~b'], ['all subsets', '0 … 2ⁿ − 1']],
    body: [
      'A number can **be a set**: bit k is 1 when item k is in the set. Union is `a | b`, intersection `a & b`, difference `a & ~b`, “contains k” is `(a >> k) & 1`, size is popcount. Every operation is one CPU instruction, and the whole set fits in one variable — perfect for flags and permissions (Unix `rwx` = 4 + 2 + 1).',
      '**Every subset** of n items corresponds to one number from 0 to 2ⁿ − 1, so `for (let mask = 0; mask < 1 << n; mask++)` enumerates all subsets; inside, check each bit to see which items are in it. This is the simplest way to brute-force “try every combination” for n up to about 20 (a million subsets), and it is the state of **bitmask dynamic programming** (travelling salesman for small n).',
      'Iterating the **sub-masks** of a mask: `for (let s = mask; s; s = (s - 1) & mask)` — a neat trick that visits only subsets of the chosen items.',
    ],
    code: code3({
      js: `
// permissions
const READ = 4, WRITE = 2, EXEC = 1;
let perm = READ | WRITE;                     // 6 = rw-
const can = (p, flag) => (p & flag) !== 0;
perm &= ~WRITE;                              // drop write
console.log(can(perm, READ), can(perm, WRITE), perm.toString(2));   // true false 100

// all subsets of an array
function subsets(items) {
  const out = [];
  for (let mask = 0; mask < 1 << items.length; mask++) {
    const s = [];
    for (let k = 0; k < items.length; k++) if (mask & (1 << k)) s.push(items[k]);
    out.push(s);
  }
  return out;
}
console.log(subsets(['A', 'B', 'C']));
// [ [], [ 'A' ], [ 'B' ], [ 'A', 'B' ], [ 'C' ], [ 'A', 'C' ], [ 'B', 'C' ], [ 'A', 'B', 'C' ] ]

// subset sum by brute force: is there a subset of [3, 34, 4, 12, 5, 2] summing to 9?
const nums = [3, 34, 4, 12, 5, 2];
let found = false;
for (let m = 0; m < 1 << nums.length && !found; m++) found = nums.reduce((s, x, k) => s + (m >> k & 1 ? x : 0), 0) === 9;
console.log(found);   // true (4 + 5)`,
      ts: `
// a set of weekdays in one number
const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'] as const;
type Day = (typeof DAYS)[number];
const toMask = (days: Day[]): number => days.reduce((m, d) => m | (1 << DAYS.indexOf(d)), 0);
const fromMask = (m: number): Day[] => DAYS.filter((_, k) => (m >> k) & 1);

const gym = toMask(['Mon', 'Wed', 'Fri']), yoga = toMask(['Wed', 'Sat']);
console.log(fromMask(gym & yoga), fromMask(gym | yoga).length, fromMask(gym & ~yoga));
// [ 'Wed' ] 4 [ 'Mon', 'Fri' ]`,
      py: `
def subsets(items):
    n = len(items)
    return [[items[k] for k in range(n) if mask >> k & 1] for mask in range(1 << n)]

print(subsets(["A", "B", "C"]))

# sub-masks of a mask
mask, subs = 0b1011, []
s = mask
while s:
    subs.append(format(s, "04b"))
    s = (s - 1) & mask
print(subs)   # ['1011', '1010', '1001', '1000', '0011', '0010', '0001']`,
    }, { file: 'maskSets' }),
  },
  // 9 ─────────────────────────────────────────────────────────────
  {
    short: 'Bitsets & memory', title: 'Bitsets: one bit per flag for huge sets', tag: 'internals',
    scene: { nodes: [
      C('w', 160, 120, 'word i >> 5', { sub: 'which 32-bit word' }), C('b', 160, 300, 'bit i & 31', { sub: 'which bit in it' }),
      ...arr(['0…', '0…', '…1…', '0…'], { id: 'ws', x: 460, y: 210, gap: 120, showIdx: true, states: { 2: 'active' } }).nodes,
      note('nt', 650, 360, 'i = 70 → word 2, bit 6')], edges: [e('w', 'ws2', ''), e('b', 'ws2', '')], flows: [], h: 420 },
    facts: [['boolean array', '~8 bytes per flag (pointers)'], ['byte array', '1 byte per flag'], ['bitset', '1 bit per flag'], ['10⁸ flags', '~12.5 MB as bits']],
    body: [
      'A **bitset** stores n yes/no flags in n bits: an array of 32-bit words where flag i lives in word `i >> 5` (i / 32) at bit `i & 31` (i mod 32). It is 8× smaller than a byte array and far smaller than an array of booleans, and operations on 32 flags at once (union, intersection, count) are single instructions.',
      'Uses: sieves for primes up to 10⁸–10⁹, “visited” flags in huge graphs, Bloom filters, database bitmap indexes, and comparing sets of features (`popcount(a & b)` = how many shared).',
      'In JavaScript use `Uint32Array`. In Python, a single big `int` is an unlimited bitset (`bits |= 1 << i`), and `bytearray`/the `bitarray` package offer mutable alternatives.',
    ],
    code: code3({
      js: `
class BitSet {
  constructor(size) { this.words = new Uint32Array((size + 31) >>> 5); }
  add(i) { this.words[i >>> 5] |= 1 << (i & 31); }
  has(i) { return (this.words[i >>> 5] >>> (i & 31) & 1) === 1; }
  delete(i) { this.words[i >>> 5] &= ~(1 << (i & 31)); }
  count() { let c = 0; for (let w of this.words) while (w) { w &= w - 1; c++; } return c; }
}
const seen = new BitSet(1_000_000);           // 125 KB
for (const x of [70, 3, 999_999, 70]) seen.add(x);
console.log(seen.has(70), seen.has(71), seen.count(), seen.words.byteLength);   // true false 3 125000`,
      ts: `
// intersect two large sets of ids quickly with bitsets
function bitsetFrom(ids: number[], size: number): Uint32Array {
  const w = new Uint32Array((size + 31) >>> 5);
  for (const i of ids) w[i >>> 5] |= 1 << (i & 31);
  return w;
}
function intersectCount(a: Uint32Array, b: Uint32Array): number {
  let c = 0;
  for (let k = 0; k < a.length; k++) for (let x = a[k] & b[k]; x; x &= x - 1) c++;
  return c;
}
console.log(intersectCount(bitsetFrom([1, 5, 64, 900], 1000), bitsetFrom([5, 64, 77], 1000)));   // 2`,
      py: `
bits = 0
for x in (70, 3, 999_999, 70):
    bits |= 1 << x
print((bits >> 70) & 1, (bits >> 71) & 1, bits.bit_count())   # 1 0 3

a = (1 << 1) | (1 << 5) | (1 << 64)
b = (1 << 5) | (1 << 64) | (1 << 77)
print((a & b).bit_count())                                    # 2   shared ids`,
    }, { file: 'bitset' }),
  },
  // 10 ────────────────────────────────────────────────────────────
  {
    short: 'Real-world packing', title: 'Real-world bits: colours, IP addresses, flags in one number', tag: 'code',
    scene: { nodes: [
      C('hex', 160, 120, '#FF8800', { sub: 'one 24-bit number' }),
      C('r', 520, 60, 'R = (c >> 16) & 255 = 255'), C('g', 520, 160, 'G = (c >> 8) & 255 = 136'), C('b', 520, 260, 'B = c & 255 = 0'),
      C('ip', 160, 360, '192.168.1.10', { sub: '4 bytes' }), C('ipn', 560, 360, '3232235786', { sub: '(a<<24)|(b<<16)|(c<<8)|d', state: 'ok' })],
      edges: [e('hex', 'r'), e('hex', 'g'), e('hex', 'b'), e('ip', 'ipn')], flows: [], h: 430 },
    facts: [['pack', '(a << shift) | b'], ['unpack', '(x >> shift) & mask'], ['RGB', '3 × 8 bits'], ['IPv4', '4 × 8 bits']],
    body: [
      'Bits let you **pack** several small values into one number and **unpack** them again: shift each value to its own slice and OR them together; to read a slice, shift right and AND with a mask of the slice width.',
      'Everyday examples: an RGB colour `#FF8800` is 24 bits (8 per channel); an IPv4 address is 32 bits (8 per part); a subnet mask `/24` is 24 ones followed by 8 zeros, and “is this IP in the network?” is `(ip & mask) === (network & mask)`; Unix file modes pack read/write/execute for owner, group and others into 9 bits (`chmod 754`).',
      'In JavaScript remember the 32-bit signed rule: use `>>> 0` to keep results like `192 << 24` positive.',
    ],
    code: code3({
      js: `
const rgbToInt = (r, g, b) => (r << 16) | (g << 8) | b;
const intToRgb = (c) => [(c >> 16) & 255, (c >> 8) & 255, c & 255];
console.log(rgbToInt(255, 136, 0).toString(16), intToRgb(0xff8800));   // ff8800 [ 255, 136, 0 ]

const ipToInt = (ip) => ip.split('.').reduce((n, part) => ((n << 8) | Number(part)) >>> 0, 0);
const intToIp = (n) => [24, 16, 8, 0].map((s) => (n >>> s) & 255).join('.');
const inSubnet = (ip, net, bits) => {
  const mask = bits === 0 ? 0 : (~0 << (32 - bits)) >>> 0;
  return ((ipToInt(ip) & mask) >>> 0) === ((ipToInt(net) & mask) >>> 0);
};
console.log(ipToInt('192.168.1.10'), intToIp(3232235786), inSubnet('192.168.1.10', '192.168.1.0', 24), inSubnet('10.0.0.1', '192.168.1.0', 24));
// 3232235786 192.168.1.10 true false

// chmod 754 → rwxr-xr--
const mode = 0o754;
const rwx = (b) => (b & 4 ? 'r' : '-') + (b & 2 ? 'w' : '-') + (b & 1 ? 'x' : '-');
console.log([6, 3, 0].map((s) => rwx((mode >> s) & 7)).join(''));   // rwxr-xr--`,
      ts: `
// pack a game tile: type (4 bits), rotation (2 bits), flipped (1 bit)
const pack = (type: number, rot: number, flip: boolean): number => (type & 15) | ((rot & 3) << 4) | (Number(flip) << 6);
const unpack = (t: number) => ({ type: t & 15, rot: (t >> 4) & 3, flip: ((t >> 6) & 1) === 1 });
console.log(unpack(pack(9, 2, true)));   // { type: 9, rot: 2, flip: true }`,
      py: `
import ipaddress

rgb_to_int = lambda r, g, b: (r << 16) | (g << 8) | b
print(hex(rgb_to_int(255, 136, 0)))                       # 0xff8800

def ip_to_int(ip):
    n = 0
    for part in ip.split("."):
        n = (n << 8) | int(part)
    return n

print(ip_to_int("192.168.1.10"), int(ipaddress.IPv4Address("192.168.1.10")))   # 3232235786 3232235786
print(ipaddress.IPv4Address("192.168.1.10") in ipaddress.ip_network("192.168.1.0/24"))   # True`,
    }, { file: 'packing' }),
  },
  // 11 ────────────────────────────────────────────────────────────
  {
    short: 'Practice: add w/o +', title: 'Practice — add two integers without + or − (LeetCode 371)', tag: 'practice',
    scene: { nodes: [
      C('a', 160, 100, 'a = 0101 (5)'), C('b', 160, 220, 'b = 0011 (3)'),
      C('sum', 520, 100, 'a ^ b = 0110', { sub: 'sum without carries' }), C('carry', 520, 220, '(a & b) << 1 = 0010', { sub: 'the carries' }),
      C('res', 850, 160, 'repeat until carry = 0 → 1000 (8)', { state: 'ok' })],
      edges: [e('a', 'sum'), e('b', 'carry'), e('sum', 'res'), e('carry', 'res')], flows: [], h: 340 },
    facts: [['XOR', 'adds without carrying'], ['AND << 1', 'the carry bits'], ['loop', 'until no carry'], ['JS', '32-bit wrap handles negatives']],
    body: [
      '**Problem:** return `a + b` without using `+` or `-`.',
      'This is exactly how a CPU adder works. Adding two bits: the result bit is `a ^ b` (1+0 = 1, 1+1 = 0) and a carry happens when both are 1: `a & b`, which moves one place left. So: `sum = a ^ b`, `carry = (a & b) << 1`, then add `sum` and `carry` the same way until there is no carry.',
      'In JavaScript the 32-bit wrap-around makes negative numbers work automatically. In Python, integers are unlimited, so negatives would loop forever — mask to 32 bits on every step and convert back to signed at the end.',
    ],
    code: code3({
      js: `
function getSum(a, b) {
  while (b !== 0) {
    const carry = (a & b) << 1;
    a = a ^ b;          // add without carry
    b = carry;          // carry still to add
  }
  return a;
}
console.log(getSum(5, 3), getSum(-2, 3), getSum(-7, -8));   // 8 1 -15`,
      ts: `
// recursive form
const getSum = (a: number, b: number): number => (b === 0 ? a : getSum(a ^ b, (a & b) << 1));
console.log(getSum(20, 22));   // 42`,
      py: `
def get_sum(a, b):
    MASK, MAX = 0xFFFFFFFF, 0x7FFFFFFF
    while b & MASK:
        a, b = (a ^ b) & MASK, ((a & b) << 1) & MASK
    return a if a <= MAX else ~(a ^ MASK)     # back to a signed number

print(get_sum(5, 3), get_sum(-2, 3), get_sum(-7, -8))   # 8 1 -15`,
    }, { file: 'getSum' }),
  },
  // 12 ────────────────────────────────────────────────────────────
  {
    short: 'Cost sheet', title: 'The cost sheet: bit operations and when to use them', tag: 'internals',
    scene: { zones: [z('c1', 40, 50, 420, 330, 'O(1) — one instruction', 'build'), z('c2', 500, 50, 420, 330, 'O(bits) / O(n)', 'cache')], nodes: [
      n('a1', 250, 120, '& | ^ ~ << >>', { kind: 'code', mono: true }), n('a2', 250, 210, 'get/set/clear/toggle bit', { kind: 'code', mono: true }), n('a3', 250, 300, 'x & (x−1) · x & −x', { kind: 'code', mono: true }),
      n('b1', 710, 120, 'popcount: O(1s) or O(32)', { kind: 'code', mono: true }), n('b2', 710, 210, 'XOR over n items: O(n)', { kind: 'code', mono: true }), n('b3', 710, 300, 'all subsets: O(n · 2ⁿ)', { kind: 'code', mono: true })], edges: [], flows: [], h: 420 },
    facts: [['memory win', '32 flags per number'], ['readability cost', 'name your masks'], ['JS limit', '32 bits (BigInt beyond)'], ['Python', 'unlimited bits']],
    body: [
      `<table class="t"><tr><th>Task</th><th>Expression</th><th>Time</th></tr>
<tr><td>Test / set / clear / toggle bit k</td><td><code>(x>>k)&1</code> · <code>x|1&lt;&lt;k</code> · <code>x&~(1&lt;&lt;k)</code> · <code>x^1&lt;&lt;k</code></td><td>O(1)</td></tr>
<tr><td>Odd?</td><td><code>(x & 1) === 1</code></td><td>O(1)</td></tr>
<tr><td>Power of two?</td><td><code>x > 0 && (x & (x-1)) === 0</code></td><td>O(1)</td></tr>
<tr><td>Lowest set bit / remove it</td><td><code>x & -x</code> · <code>x & (x-1)</code></td><td>O(1)</td></tr>
<tr><td>Count 1-bits</td><td>Kernighan loop · <code>bit_count()</code></td><td>O(number of 1s)</td></tr>
<tr><td>Counts for 0..n</td><td><code>c[i] = c[i>>1] + (i&1)</code></td><td>O(n)</td></tr>
<tr><td>Single number among pairs</td><td>XOR everything</td><td>O(n), O(1) space</td></tr>
<tr><td>All subsets of n items</td><td><code>for mask in 0..2ⁿ−1</code></td><td>O(n · 2ⁿ)</td></tr>
<tr><td>Set of ≤ 32 small ids</td><td>one integer</td><td>O(1) union/intersection</td></tr>
<tr><td>n flags</td><td>bitset</td><td>n/8 bytes</td></tr></table>`,
      'Use bits when they make a problem **simpler or much faster** — sets of small ids, flags, subsets, XOR puzzles, packed formats. Otherwise prefer clear code: `x % 2 === 0` reads better than `(x & 1) === 0` and modern engines make them equally fast. Always name masks (`const WRITE = 1 << 1`).',
      'Next: the **Practice** tab has 15 bit problems with tests and solutions in all three languages.',
    ],
    code: code3({
      js: `
// readable vs clever — both O(1); choose the readable one unless bits ARE the point
const isEvenReadable = (x) => x % 2 === 0;
const isEvenBits = (x) => (x & 1) === 0;
console.log(isEvenReadable(10), isEvenBits(10));   // true true`,
      ts: `
// name masks instead of using magic numbers
const FLAGS = { Bold: 1 << 0, Italic: 1 << 1, Underline: 1 << 2 } as const;
const style = FLAGS.Bold | FLAGS.Underline;
console.log((style & FLAGS.Italic) !== 0);   // false`,
      py: `
from enum import IntFlag

class Style(IntFlag):          # Python's built-in named bit flags
    BOLD = 1
    ITALIC = 2
    UNDERLINE = 4

s = Style.BOLD | Style.UNDERLINE
print(Style.ITALIC in s, Style.BOLD in s, int(s))   # False True 5`,
    }, { file: 'costBits' }),
  },
];
