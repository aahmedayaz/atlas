import { code3 } from '../engine/build.js';

export default {
  title: 'Numbers: what computers really store',
  intro: 'Numbers look simple until a total is off by a cent, an id changes its last digits, or a remainder comes out negative. This book explains how computers store whole numbers and decimals, the traps that follow, and the number tricks — digits, primes, GCD, fast powers — that appear in every coding interview.',
  chapters: [
    {
      level: 1, title: 'Two kinds of numbers',
      text: [
        '**Integers** are whole numbers (−3, 0, 42). **Floats** have a fractional part (3.14). Python keeps them as separate types, `int` and `float`; JavaScript uses one `number` type for both (a 64-bit float) and adds `bigint` for huge integers.',
        'Division shows the difference: `7 / 2` is 3.5 in both languages; Python’s `7 // 2` gives the integer 3, and JavaScript uses `Math.floor(7 / 2)`.',
      ],
      code: code3({ js: `7 / 2;              // 3.5\nMath.floor(7 / 2);  // 3\n2n ** 100n;         // huge exact integer`, ts: `const n: number = 3.5;\nconst big: bigint = 2n ** 100n;`, py: `7 / 2     # 3.5\n7 // 2    # 3\n2 ** 100  # exact` }, { file: 'types' }),
      words: [['Integer', 'A whole number.'], ['Float', 'A number with a fractional part, stored approximately.'], ['BigInt', 'JavaScript’s exact integer type of any size.']],
      example: 'Counting people uses integers; measuring height uses decimals.',
      remember: 'Python: int and float. JS: number (+ bigint).',
      check: ['What is `9 // 2` in Python?', '4.'],
    },
    {
      level: 1, title: 'Why 0.1 + 0.2 is not 0.3',
      text: [
        'Floats are stored in binary. Some simple decimals, like 0.1, never end in binary (like 1/3 never ends in decimal), so they are rounded. Adding rounded numbers gives `0.30000000000000004`.',
        'So: compare floats with a small tolerance, and never store money as floats — use whole cents (integers) or a Decimal type.',
      ],
      words: [['Floating point', 'Storing a number as digits plus an exponent, with limited precision.'], ['Tolerance (epsilon)', 'A tiny allowed difference when comparing floats.']],
      example: 'Writing 1/3 as 0.333: three of them make 0.999, not 1.',
      remember: 'Money in cents. Floats compared with a tolerance.',
      check: ['How should a shop store Rs 19.99?', 'As 1999 paisa (an integer), or as a Decimal.'],
    },
    {
      level: 2, title: 'Limits and overflow',
      text: [
        'A JS number stores integers exactly only up to 2⁵³ − 1 (about 9 × 10¹⁵). Beyond that, digits are lost — a problem for 64-bit ids. Use strings or BigInt. Python integers grow as large as needed.',
        'Interview problems often limit you to 32-bit integers (about ±2.1 billion). In languages like Java, going past the limit wraps around to negative; in JS and Python you must check the range yourself.',
      ],
      words: [['Overflow', 'A result too big for the storage size.'], ['Safe integer', 'An integer a JS number can store exactly.']],
      example: 'A 6-digit odometer rolling from 999,999 back to 000,000.',
      remember: 'JS: beyond 2⁵³, use BigInt or strings.',
      check: ['Is `Number.isSafeInteger(2 ** 53)` true?', 'No — the largest safe integer is 2⁵³ − 1.'],
    },
    {
      level: 1, title: 'Division, remainders and rounding',
      text: [
        '`%` gives the remainder. With negative numbers the languages disagree: JavaScript `-7 % 3` is −1, Python’s is 2. For wrap-around indexes in JS use `((a % n) + n) % n`.',
        'Rounding has four directions: floor (down), ceil (up), trunc (toward zero) and round (nearest). Ties differ: JS `Math.round(2.5)` is 3; Python `round(2.5)` is 2 (to the nearest even, “banker’s rounding”).',
      ],
      words: [['Remainder / modulo', 'What is left after division.'], ['Floor / ceil', 'Round down / up to a whole number.'], ['Banker’s rounding', 'Ties go to the nearest even number.']],
      example: 'Clock arithmetic: 3 hours before 1 o’clock is 10 o’clock, not −2.',
      remember: 'Wrap-around in JS: ((a % n) + n) % n.',
      check: ['What is `Math.floor(-2.5)`?', '−3 (down, toward −∞).'],
    },
    {
      level: 1, title: 'Not-a-number and infinity',
      text: [
        'Invalid maths produces **NaN** (`0 / 0`, `Number("abc")`). NaN is not equal to anything, even itself — test with `Number.isNaN`. JavaScript gives `Infinity` for `1 / 0`; Python raises `ZeroDivisionError`.',
        'Validate input before calculating, and handle empty lists before dividing by their length.',
      ],
      words: [['NaN', '“Not a Number” — the result of invalid arithmetic.'], ['Infinity', 'A value larger than any number.']],
      example: 'Averaging the scores of a class with no students.',
      remember: 'Use Number.isNaN / math.isnan — never === NaN.',
      check: ['What does `1 / 0` give in Python?', 'A ZeroDivisionError (JavaScript gives Infinity).'],
    },
    {
      level: 2, title: 'Playing with digits',
      text: [
        '`n % 10` is the last digit; `Math.floor(n / 10)` (`n // 10`) removes it. Loop until n is 0 to visit every digit — that solves digit sums, reversing numbers, palindromic numbers and more. Build a number back with `r = r * 10 + digit`.',
        'The same loop with 2 or 16 instead of 10 converts to binary or hex.',
      ],
      code: code3({ js: `let n = 4721, sum = 0;\nwhile (n > 0) { sum += n % 10; n = Math.floor(n / 10); }\n// sum = 14`, ts: `const sumDigits = (n: number): number => [...String(n)].reduce((s, d) => s + Number(d), 0);`, py: `n, total = 4721, 0\nwhile n:\n    n, d = divmod(n, 10)\n    total += d   # 14` }, { file: 'digits' }),
      words: [['Digit', 'One symbol 0–9 of a number.'], ['Base', 'How many digit symbols a number system uses (2, 10, 16…).']],
      example: 'Reading an electricity meter from right to left.',
      remember: '% 10 takes a digit, ÷ 10 drops it.',
      check: ['How many loop steps for a 7-digit number?', '7 — one per digit.'],
    },
    {
      level: 2, title: 'Primes and the sieve',
      text: [
        'A prime has no divisors except 1 and itself. To test n, try divisors only up to √n — a larger factor would pair with a smaller one you already tried. To find all primes up to n, the **sieve** crosses out multiples of each prime: nearly linear time.',
      ],
      words: [['Prime', 'A number above 1 divisible only by 1 and itself.'], ['Square root bound', 'Trying divisors only up to √n.'], ['Sieve', 'Marking multiples to leave only primes.']],
      example: 'To check 97, you only need to try 2, 3, 5 and 7 (since 10 × 10 > 97).',
      remember: 'Test up to √n. Many primes → sieve.',
      check: ['Largest divisor you must try for n = 121?', '11 (√121).'],
    },
    {
      level: 3, title: 'GCD, powers and modular arithmetic',
      text: [
        '**Euclid:** `gcd(a, b) = gcd(b, a % b)` until b is 0 — very fast. `lcm(a, b) = a / gcd(a, b) × b`.',
        '**Fast power:** square the base and use the bits of the exponent: aⁿ needs only about log₂ n multiplications. **Modular arithmetic** keeps numbers small by reducing after each step; answers “modulo 10⁹ + 7” are common. In JS use BigInt for products of large numbers.',
      ],
      words: [['GCD', 'Greatest common divisor.'], ['LCM', 'Least common multiple.'], ['Modular arithmetic', 'Arithmetic that keeps only remainders after dividing by m.']],
      example: 'Two buses every 12 and 18 minutes meet again every lcm(12, 18) = 36 minutes.',
      remember: 'gcd(a, b) = gcd(b, a % b). Powers by squaring.',
      check: ['gcd(20, 8)?', '4.'],
    },
    {
      level: 3, title: 'Randomness',
      text: [
        '`Math.random()` and Python’s `random` are fine for games and simulations. An integer in [min, max]: `Math.floor(Math.random() * (max − min + 1)) + min`. Shuffle with **Fisher–Yates**, never with a random sort comparator.',
        'For passwords, tokens and anything security-related, use `crypto.getRandomValues` / `crypto.randomUUID` or Python’s `secrets`.',
      ],
      words: [['Pseudo-random', 'Looks random but follows a predictable formula.'], ['Fisher–Yates', 'The standard fair shuffle.']],
      example: 'A lottery draw must use certified randomness; a board game can use dice.',
      remember: 'Games: random. Secrets: crypto/secrets.',
      check: ['Why is `sort(() => Math.random() - 0.5)` a bad shuffle?', 'It is biased (not every order is equally likely) and slower than Fisher–Yates.'],
    },
  ],
};
