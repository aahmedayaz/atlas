import { code3 } from '../engine/build.js';

export default {
  title: 'Bits: the switches under every number',
  intro: 'Every number in a computer is a row of tiny on/off switches. Learning to flip, test and combine those switches directly gives you a toolbox of tricks that are short, fast and memory-friendly — and that show up again and again in interviews. This book starts from counting in binary and ends with subsets, XOR puzzles and packed data.',
  chapters: [
    {
      level: 1, title: 'Counting in binary',
      text: [
        'Decimal uses ten digits and places worth 1, 10, 100… Binary uses two digits (0 and 1) and places worth **1, 2, 4, 8, 16…** — each place is double the one to its right.',
        'To read a binary number, add the place values where there is a 1: `1101` = 8 + 4 + 0 + 1 = 13. Each 0/1 is a **bit**; 8 bits are a **byte** and can hold 0–255. With n bits there are 2ⁿ possible values.',
      ],
      code: code3({ js: `console.log((13).toString(2), parseInt('1101', 2), 0b1101);   // 1101 13 13`, ts: `const bits: string = (13).toString(2).padStart(8, '0');   // '00001101'`, py: `print(bin(13), int("1101", 2), format(13, "08b"))   # 0b1101 13 00001101` }, { file: 'binary' }),
      words: [['Bit', 'One binary digit, 0 or 1.'], ['Byte', '8 bits.'], ['Place value', 'What a digit position is worth: 2ᵏ for bit k.']],
      example: 'A row of 4 light switches can show 16 different patterns — the numbers 0 to 15.',
      remember: 'Bit k (from the right, starting at 0) is worth 2ᵏ.',
      check: ['What is `101` in decimal?', '4 + 0 + 1 = 5.'],
    },
    {
      level: 1, title: 'AND, OR, XOR, NOT',
      text: [
        'Bitwise operators combine two numbers **bit by bit**. `&` (AND) gives 1 where both bits are 1. `|` (OR) gives 1 where at least one is 1. `^` (XOR) gives 1 where the bits are different. `~` (NOT) flips every bit.',
        'They look like the logical `&&`, `||`, `!` but do something different: logical operators work on true/false and may skip the right side; bitwise operators always compute every bit. Python writes logic as `and`, `or`, `not` and bits as `&`, `|`, `^`, `~`.',
      ],
      code: code3({ js: `console.log(12 & 10, 12 | 10, 12 ^ 10);   // 8 14 6`, ts: `const both: number = 0b1100 & 0b1010;   // 0b1000`, py: `print(12 & 10, 12 | 10, 12 ^ 10)   # 8 14 6` }, { file: 'ops' }),
      words: [['AND', '1 only if both bits are 1.'], ['OR', '1 if either bit is 1.'], ['XOR', '1 if the bits differ.']],
      example: 'Two friends’ lists of favourite films: AND is films both like, OR is films either likes, XOR is films only one of them likes.',
      remember: '& tests and clears, | sets, ^ toggles.',
      check: ['What is `6 ^ 6`?', '0 — every bit equals itself, so nothing differs.'],
    },
    {
      level: 1, title: 'Shifting',
      text: [
        '`x << k` moves every bit k places left, filling with zeros — the same as multiplying by 2ᵏ. `x >> k` moves bits right, dropping the lowest k bits — dividing by 2ᵏ and rounding down for positive numbers.',
        '`1 << k` is the number with only bit k set. It is the building block of every **mask**.',
      ],
      code: code3({ js: `console.log(3 << 2, 13 >> 1, 1 << 5);   // 12 6 32`, ts: `const mask: number = 1 << 3;   // 8 = 0b1000`, py: `print(3 << 2, 13 >> 1, 1 << 5)   # 12 6 32` }, { file: 'shift' }),
      words: [['Left shift', 'Move bits toward higher places.'], ['Right shift', 'Move bits toward lower places, dropping the lowest ones.']],
      example: 'Adding a zero to the end of a decimal number multiplies it by 10; adding a zero to a binary number multiplies it by 2.',
      remember: '`1 << k` = 2ᵏ = only bit k set.',
      check: ['What is `5 << 1`?', '10.'],
    },
    {
      level: 2, title: 'Negative numbers and the 32-bit rule',
      text: [
        'Computers store negative integers in **two’s complement**: flip every bit and add one. The leftmost bit then acts as the sign. A handy consequence: `~x` equals `-x - 1`, so `~5` is −6.',
        '**JavaScript** converts numbers to 32-bit signed integers for every bitwise operation. So `1 << 31` is negative, `2 ** 32 | 0` is 0, and bits above 31 disappear. `>>` keeps the sign; `>>>` fills with zeros and `x >>> 0` shows the unsigned value. For wider values use BigInt (`1n << 40n`).',
        '**Python** integers have no fixed size, so they behave as if they had endless sign bits. To imitate 32 bits, mask: `x & 0xFFFFFFFF`.',
      ],
      code: code3({ js: `console.log(~5, 1 << 31, -1 >>> 0);   // -6 -2147483648 4294967295`, ts: `const big: bigint = 1n << 40n;   // 1099511627776n`, py: `print(~5, 1 << 31, -1 & 0xFFFFFFFF)   # -6 2147483648 4294967295` }, { file: 'negative' }),
      words: [['Two’s complement', 'The standard way to store negative integers: flip bits, add one.'], ['Sign bit', 'The highest bit; 1 means negative.'], ['Unsigned', 'Interpreting all bits as a non-negative value.']],
      example: 'A 4-digit odometer rolling back from 0000 shows 9999 — “one less than zero” wraps around to the top.',
      remember: 'JS bitwise = 32-bit signed. Python = unlimited.',
      check: ['What is `~0`?', '−1 (all bits set).'],
    },
    {
      level: 2, title: 'Masks: test, set, clear, toggle',
      text: [
        'A **mask** is a number with 1s only where you want to act. With `m = 1 << k`: test with `(x & m) !== 0`, set with `x | m`, clear with `x & ~m`, toggle with `x ^ m`.',
        'Masks can cover several bits: `x & 0xFF` keeps the lowest 8 bits; `(x >> 8) & 0xFF` extracts the next 8. This is how colours (`#RRGGBB`), IP addresses and file permissions are read.',
      ],
      code: code3({ js: `const x = 0b1010;\nconsole.log((x >> 1) & 1, x | 1, x & ~2, x ^ 8);   // 1 11 8 2`, ts: `const setBit = (x: number, k: number): number => x | (1 << k);`, py: `x = 0b1010\nprint((x >> 1) & 1, x | 1, x & ~2, x ^ 8)   # 1 11 8 2` }, { file: 'masks' }),
      words: [['Mask', 'A number whose 1-bits select positions to work on.'], ['Set', 'Make a bit 1.'], ['Clear', 'Make a bit 0.'], ['Toggle', 'Flip a bit.']],
      example: 'A stencil over a page: paint only goes through the holes.',
      remember: 'Test &, set |, clear & ~, toggle ^.',
      check: ['How do you clear bit 0 of x?', '`x & ~1`.'],
    },
    {
      level: 2, title: 'The two most useful tricks',
      text: [
        '`x & (x − 1)` **removes the lowest 1-bit**. Subtracting one turns that bit to 0 and all zeros below it to 1; AND-ing erases them. A positive number is a **power of two** exactly when this gives 0.',
        '`x & −x` **keeps only the lowest 1-bit**. Repeating `x &= x − 1` until x is 0 counts the 1-bits (popcount) in as many steps as there are 1s.',
      ],
      code: code3({ js: `const isPow2 = (x) => x > 0 && (x & (x - 1)) === 0;\nconsole.log(isPow2(64), isPow2(96), 12 & 11, 12 & -12);   // true false 8 4`, ts: `const lowest = (x: number): number => x & -x;`, py: `is_pow2 = lambda x: x > 0 and x & (x - 1) == 0\nprint(is_pow2(64), is_pow2(96), 12 & 11, 12 & -12)   # True False 8 4` }, { file: 'tricks' }),
      words: [['Power of two', '1, 2, 4, 8 … — numbers with a single 1-bit.'], ['Popcount', 'The number of 1-bits (Hamming weight).']],
      example: 'Turning off the rightmost lit bulb in a row, one at a time, and counting how many times you did it.',
      remember: 'x & (x−1) drops the lowest 1; x & −x keeps it.',
      check: ['What is `8 & 7`?', '0 — so 8 is a power of two.'],
    },
    {
      level: 2, title: 'XOR puzzles',
      text: [
        'XOR has three magic properties: `a ^ a = 0`, `a ^ 0 = a`, and order does not matter. So XOR-ing a list where everything appears twice except one value leaves that value — in one pass, with one variable.',
        'Variants: the missing number in 0..n (XOR all indexes and values), the extra letter between two strings, and two unique numbers (split by a bit where they differ).',
      ],
      code: code3({ js: `console.log([4, 1, 2, 1, 2].reduce((a, x) => a ^ x, 0));   // 4`, ts: `const single = (xs: number[]): number => xs.reduce((a, x) => a ^ x, 0);`, py: `from functools import reduce\nprint(reduce(lambda a, x: a ^ x, [4, 1, 2, 1, 2], 0))   # 4` }, { file: 'xor' }),
      words: [['Self-inverse', 'Applying it twice undoes it: a ^ b ^ b = a.']],
      example: 'Socks from the wash: pair them all up and the one without a partner is left.',
      remember: 'Pairs cancel under XOR.',
      check: ['What is `7 ^ 3 ^ 7`?', '3.'],
    },
    {
      level: 3, title: 'A number as a set',
      text: [
        'Bit k can mean “item k is in the set”. Then union is `a | b`, intersection `a & b`, difference `a & ~b`, and size is the popcount. Each operation is a single instruction.',
        'All subsets of n items are just the numbers 0 to 2ⁿ − 1. `for (let mask = 0; mask < 1 << n; mask++)` visits every subset; inside, bit k tells whether item k is included. This brute force works for n up to about 20.',
      ],
      code: code3({ js: `const items = ['A', 'B', 'C'];\nconst subs = [];\nfor (let m = 0; m < 1 << 3; m++) subs.push(items.filter((_, k) => (m >> k) & 1).join('') || '{}');\nconsole.log(subs.join(' '));   // {} A B AB C AC BC ABC`, ts: `const union = (a: number, b: number): number => a | b;`, py: `items = "ABC"\nprint([''.join(c for k, c in enumerate(items) if m >> k & 1) for m in range(8)])   # ['', 'A', 'B', 'AB', 'C', 'AC', 'BC', 'ABC']` }, { file: 'sets' }),
      words: [['Bitmask', 'An integer used as a set of flags.'], ['Power set', 'The set of all subsets: 2ⁿ of them.']],
      example: 'A pizza order form with one tick box per topping — the pattern of ticks is a number.',
      remember: 'Subsets of n items = masks 0 … 2ⁿ − 1.',
      check: ['How many subsets do 5 items have?', '2⁵ = 32.'],
    },
    {
      level: 3, title: 'Packing data and saving memory',
      text: [
        'Several small values fit in one number: shift each into its own slice and OR them together; read a slice with `(x >> shift) & mask`. An RGB colour packs three 8-bit channels into 24 bits; an IPv4 address packs four bytes into 32 bits.',
        'A **bitset** stores n yes/no flags in n bits: flag i lives in word `i >> 5` at bit `i & 31`. A hundred million flags take about 12.5 MB instead of hundreds of MB.',
      ],
      code: code3({ js: `const c = (255 << 16) | (136 << 8) | 0;\nconsole.log(c.toString(16), (c >> 8) & 255);   // ff8800 136`, ts: `const words = new Uint32Array(Math.ceil(1000 / 32));   // 1000 flags in 128 bytes`, py: `c = (255 << 16) | (136 << 8) | 0\nprint(hex(c), (c >> 8) & 255)   # 0xff8800 136` }, { file: 'packing' }),
      words: [['Pack', 'Combine several values into one integer.'], ['Bitset', 'An array of words used as one long row of flags.']],
      example: 'A seating chart with a dot per seat instead of writing “taken” or “free” in full.',
      remember: 'Pack: `(v << s) | …` · Unpack: `(x >> s) & mask`.',
      check: ['How do you read the blue channel of 0xRRGGBB?', '`c & 255`.'],
    },
    {
      level: 3, title: 'When to use bits — and when not',
      text: [
        'Use bits when they make the problem **simpler or much faster**: flags and permissions, sets of small ids, subset enumeration, XOR puzzles, packed formats, huge flag arrays.',
        'Do not use them just to look clever: `x % 2 === 0` is clearer than `(x & 1) === 0` and just as fast today. Name your masks (`const WRITE = 1 << 1`), parenthesise bitwise expressions in JavaScript, and remember the 32-bit limit.',
      ],
      words: [['Readability', 'How easily another person understands the code.']],
      example: 'A shortcut through an alley is great when you know it — but a sign helps everyone else.',
      remember: 'Bits for sets, flags and puzzles; plain arithmetic otherwise.',
      check: ['Why is `x & 1 === 0` a bug in JavaScript?', '`===` binds tighter than `&`, so it computes `x & false`. Write `(x & 1) === 0`.'],
    },
  ],
};
