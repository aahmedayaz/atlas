import { steps } from './bits/steps.js';
import practice from '../../practice/bits.js';

export default {
  id: 'bit-manipulation',
  title: 'Bit Manipulation: binary, masks and the classic tricks',
  level: 'Beginner → Advanced',
  minutes: 75,
  tags: ['Bits', 'Binary', 'Bitwise', 'XOR', 'Bitmask', 'Two’s complement', 'JavaScript', 'TypeScript', 'Python'],
  summary: 'Numbers as rows of switches: binary and place values, the operators `&` `|` `^` `~` `<<` `>>` `>>>`, two’s complement and why JavaScript bitwise is 32-bit while Python is unlimited, get/set/clear/toggle with masks, x & (x − 1) and x & −x, popcount, XOR puzzles, bitmasks as sets and subset enumeration, bitsets for memory, packing colours and IP addresses, adding without + — and 15 practice problems.',
  learn: [
    'Read and write binary; know what bit k is worth',
    'AND, OR, XOR, NOT and shifts — and their precedence trap',
    'Two’s complement, >> vs >>>, 32-bit JS vs unlimited Python ints',
    'Get, set, clear, toggle and update bit k with masks',
    'The classic tricks: odd/even, power of two, lowest set bit',
    'Popcount three ways and the counting-bits DP',
    'XOR to find the single, missing or extra element',
    'Bitmasks as sets, enumerating all subsets, bitsets and packed formats',
  ],
  steps,
  practice,
  interview: [
    { lvl: 'J', q: 'How do you check if a number is a power of two with bits?', a: ['`n > 0 && (n & (n - 1)) === 0`. A power of two has exactly one 1-bit; `n - 1` flips that bit to 0 and all lower bits to 1, so AND gives 0. The `n > 0` check excludes 0 and negatives.'] },
    { lvl: 'J', q: 'What is the difference between `&` and `&&`?', a: ['`&` is bitwise AND: it combines every bit of two numbers and always evaluates both sides. `&&` is logical AND: it works on truthiness, returns one of its operands and short-circuits. Python spells them `&` and `and`.'] },
    { lvl: 'J', q: 'Find the number that appears once when every other number appears twice, in O(1) extra space.', a: ['XOR all numbers. `a ^ a = 0` and `a ^ 0 = a`, and XOR order does not matter, so all pairs cancel and the single number remains. O(n) time, O(1) space.'] },
    { lvl: 'M', q: 'Why is `~5` equal to −6?', a: ['Negative numbers use two’s complement, where `-x = ~x + 1`. Rearranged: `~x = -x - 1`, so `~5 = -6`. Python behaves the same even though its integers are unlimited.'] },
    { lvl: 'M', q: 'What is the difference between `>>` and `>>>` in JavaScript?', a: ['`>>` is an arithmetic shift: it copies the sign bit, so negative numbers stay negative (`-8 >> 1 === -4`). `>>>` is a logical shift that fills with zeros and produces an unsigned 32-bit result (`-1 >>> 0 === 4294967295`). Python has no `>>>`; mask with `& 0xFFFFFFFF` instead.'] },
    { lvl: 'M', q: 'Count the 1-bits of every number from 0 to n in O(n).', a: ['`bits[i] = bits[i >> 1] + (i & 1)`: i has the same bits as i/2 shifted left, plus its lowest bit. Alternatively `bits[i] = bits[i & (i - 1)] + 1` (i with its lowest 1 removed, plus one).'] },
    { lvl: 'M', q: 'Generate all subsets of a list of n items without recursion.', a: ['Loop `mask` from 0 to 2ⁿ − 1. Bit k of mask says whether item k is included. O(n · 2ⁿ) time — the same as any algorithm that outputs all subsets.'] },
    { lvl: 'S', q: 'Why can bit tricks break in JavaScript for large numbers?', a: ['Bitwise operators convert operands to 32-bit signed integers, so anything above 2³¹ − 1 wraps or loses bits (`2 ** 32 | 0 === 0`). Use `Math.floor`/`%` for arithmetic on big values, `>>> 0` for unsigned 32-bit results, and BigInt (`1n << 40n`) when you genuinely need wide bit operations.'] },
  ],
  history: {
    intro: 'Bits are the oldest idea in computing — and bit tricks were once essential for speed.',
    timeline: [
      { yr: '1679–1703', title: 'Leibniz', text: 'Gottfried Leibniz describes the binary number system.' },
      { yr: '1937–1948', title: 'Shannon', text: 'Claude Shannon links Boolean logic to circuits and coins the word “bit” (credited to John Tukey) in his 1948 paper.', c: 'g' },
      { yr: '1945', title: 'Two’s complement', text: 'John von Neumann’s EDVAC report proposes two’s complement for negative numbers; it becomes universal.' },
      { yr: '1960', title: 'Kernighan’s trick', text: 'Peter Wegner publishes the x & (x − 1) loop for counting bits, later popularised by Brian Kernighan.' },
      { yr: '1972', title: 'C operators', text: 'C introduces the `& | ^ ~ << >>` operators that JavaScript and Python later copy.' },
      { yr: '2002', title: 'Hacker’s Delight', text: 'Henry Warren’s book collects hundreds of bit tricks.', c: 'g' },
      { yr: '2021', title: 'int.bit_count()', text: 'Python 3.10 adds a built-in popcount.' },
    ],
    alts: { cols: ['Need', 'Use', 'Avoid'], rows: [
      ['Set of small ids (≤ 32/64)', 'bitmask in one integer', 'array of booleans'],
      ['Huge set of flags', 'bitset (Uint32Array / big int)', 'Set of numbers'],
      ['Readable even/odd test', '`x % 2 === 0`', 'bit tricks without comments'],
      ['Values above 2³¹ in JS', 'BigInt or plain arithmetic', '`| 0`, `~~x`, `<<`'],
      ['Named flags', '`const enum` / `IntFlag`', 'magic numbers like 4 | 16'],
    ] },
  },
  quiz: [
    { q: '`0b1100 & 0b1010` is…', o: ['0b1110', '0b1000', '0b0110', '0b0010'], a: 1, why: 'AND keeps a 1 only where both have one.' },
    { q: '`x & (x - 1)` does what?', o: ['Doubles x', 'Removes the lowest 1-bit', 'Keeps the lowest 1-bit', 'Flips all bits'], a: 1, why: 'Subtracting 1 flips the lowest 1 and the zeros below it.' },
    { q: '`~7` equals…', o: ['-7', '-8', '8', '0'], a: 1, why: '`~x = -x - 1`.' },
    { q: 'In JavaScript, `2 ** 32 | 0` is…', o: ['4294967296', '0', '-1', 'Infinity'], a: 1, why: 'Bitwise ops work on 32 bits; bit 32 is dropped.' },
    { q: 'XOR of `[5, 3, 5]` is…', o: ['13', '3', '5', '0'], a: 1, why: 'The two 5s cancel.' },
    { q: 'How many subsets does a 10-item set have?', o: ['100', '1000', '1024', '20'], a: 2, why: '2¹⁰ = 1024 masks from 0 to 1023.' },
    { q: 'To clear bit k of x you write…', o: ['x | (1 << k)', 'x ^ (1 << k)', 'x & ~(1 << k)', 'x >> k'], a: 2, why: 'AND with a mask that has a 0 only at k.' },
  ],
  cheat: `<h3>Operators</h3><p><code>&</code> both · <code>|</code> either · <code>^</code> differ · <code>~x = -x-1</code> · <code>x&lt;&lt;k = x·2ᵏ</code> · <code>x>>k = ⌊x/2ᵏ⌋</code> · JS <code>>>></code> unsigned</p>
  <h3>Bit k</h3><p>get <code>(x>>k)&1</code> · set <code>x|1&lt;&lt;k</code> · clear <code>x&~(1&lt;&lt;k)</code> · toggle <code>x^1&lt;&lt;k</code></p>
  <h3>Tricks</h3><p>odd <code>x&1</code> · pow2 <code>x>0 && !(x&(x-1))</code> · drop lowest <code>x&(x-1)</code> · keep lowest <code>x&-x</code> · popcount: Kernighan / <code>bit_count()</code></p>
  <h3>XOR</h3><p><code>a^a=0</code> · <code>a^0=a</code> · single number = XOR all · missing = XOR indexes and values</p>
  <h3>Sets</h3><p>union <code>a|b</code> · intersect <code>a&b</code> · minus <code>a&~b</code> · subsets <code>0..(1&lt;&lt;n)-1</code> · sub-masks <code>s=(s-1)&m</code></p>
  <h3>Traps</h3><ul><li>JS <code>x & 1 === 0</code> → parenthesise</li><li>JS bitwise = 32-bit signed; use <code>>>>0</code> or BigInt</li><li>Python ints unlimited: mask with <code>&0xFFFFFFFF</code></li><li><code>1 &lt;&lt; 31</code> is negative in JS</li></ul>`,
};
