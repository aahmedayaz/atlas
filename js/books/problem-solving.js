import { code3 } from '../engine/build.js';

export default {
  title: 'How to solve problems you have never seen',
  intro: 'Nobody memorises a thousand solutions. Strong problem solvers follow the same short method every time and know about a dozen patterns well. This book teaches the method; the rest of the Arsenal chapter teaches the patterns.',
  chapters: [
    {
      level: 1, title: 'How you are graded',
      text: [
        'A judge runs your code on many **hidden tests**: the examples, tricky edge cases and the largest allowed inputs. You must give the right answer on every one, fast enough.',
        'Verdicts: **Wrong Answer** (logic misses a case), **Runtime Error** (a crash), **Time Limit Exceeded** (too slow), **Memory Limit Exceeded** (too much stored).',
      ],
      words: [['Hidden tests', 'Test inputs you cannot see.'], ['TLE', 'Time Limit Exceeded: the algorithm is too slow.'], ['WA', 'Wrong Answer: some output differs.']],
      example: 'A driving test that includes rain and night driving, not just an empty car park.',
      remember: 'Passing the examples is not the finish line.',
      check: ['Your code is correct but slow on n = 10⁵. Which verdict?', 'Time Limit Exceeded.'],
    },
    {
      level: 1, title: 'Understand before you code',
      text: [
        'Say the problem back in one sentence: “Given …, return … such that …”. Decide the inputs, the output, and what to return when there is **no answer**.',
        'Check the details: can the input be empty? negative? duplicated? sorted? Return a value or an index? Modify in place?',
      ],
      code: code3({ js: `// "Return the index of the first unique character, or -1."\nconst firstUnique = (s) => { const c = {}; for (const ch of s) c[ch] = (c[ch] ?? 0) + 1; for (let i = 0; i < s.length; i++) if (c[s[i]] === 1) return i; return -1; };\nconsole.log(firstUnique('leetcode'), firstUnique('aabb'));   // 0 -1`, ts: `type Solver = (s: string) => number;   // -1 when no answer`, py: `def first_unique(s):\n    from collections import Counter\n    c = Counter(s)\n    return next((i for i, ch in enumerate(s) if c[ch] == 1), -1)\n\nprint(first_unique("leetcode"), first_unique("aabb"))   # 0 -1` }, { file: 'restate' }),
      words: [['Restate', 'Say the problem in your own words.'], ['Signature', 'The function name, inputs and output type.']],
      example: 'Repeating an order back to the customer before cooking it.',
      remember: 'Decide the “no answer” value first.',
      check: ['Name three questions to ask about an array input.', 'Can it be empty? Can it have negatives or duplicates? Is it sorted?'],
    },
    {
      level: 1, title: 'Constraints are hints',
      text: [
        'A computer does about **10⁸ simple steps per second**. Put the largest n into your algorithm’s Big-O: if the result is much bigger than 10⁸, it will be too slow.',
        'n ≤ 20 → trying all subsets is fine. n ≤ 5,000 → O(n²) works. n ≤ 10⁵ or 10⁶ → you need O(n log n) or O(n). n up to 10⁹ → O(log n) or a formula.',
      ],
      code: code3({ js: `const n = 1e5;\nconsole.log(n * n > 1e8, n * Math.log2(n) < 1e8);   // true true`, ts: `const fits = (ops: number): boolean => ops <= 1e8;`, py: `n = 10**5\nprint(n * n > 10**8)   # True` }, { file: 'limits' }),
      words: [['Constraint', 'A limit given in the problem, like n ≤ 10⁵.'], ['Budget', 'How many operations you can afford.']],
      example: 'Knowing you have ten minutes decides whether you walk or take the bus.',
      remember: '~10⁸ steps per second.',
      check: ['n ≤ 2000: is O(n²) fine?', 'Yes — 4·10⁶ steps.'],
    },
    {
      level: 2, title: 'Edge cases first',
      text: [
        'Before coding, write small tests: the examples plus **empty**, **one item**, **all equal**, **negatives and zero**, **duplicates**, **sorted or reversed**, the **largest size** and the case with **no answer**.',
        'Many bugs hide in starting values (`best = 0` with all negatives) and in checks like `if (!index)` where 0 is a valid index.',
      ],
      code: code3({ js: `const maxSum = (xs) => { let best = xs[0], cur = 0; for (const x of xs) { cur = Math.max(x, cur + x); best = Math.max(best, cur); } return best; };\nconsole.log(maxSum([-3, -1, -2]));   // -1`, ts: `const tests: [number[], number][] = [[[1, 2], 3], [[-3, -1, -2], -1]];`, py: `def max_sum(xs):\n    best, cur = xs[0], 0\n    for x in xs:\n        cur = max(x, cur + x)\n        best = max(best, cur)\n    return best\n\nprint(max_sum([-3, -1, -2]))   # -1` }, { file: 'edges' }),
      words: [['Edge case', 'An input at the limits of what is allowed.']],
      example: 'Checking that a recipe works for one guest and for twenty.',
      remember: 'Empty · one · equal · negative · duplicate · max · none.',
      check: ['Why is `[-3, -1, -2]` a good test for “max subarray sum”?', 'It breaks code that starts the best sum at 0.'],
    },
    {
      level: 2, title: 'Brute force, then improve',
      text: [
        'Write the simplest correct idea first and state its cost. Then ask: **what work is repeated?** Reusing it is usually the optimisation.',
        'Typical upgrades: an inner search loop → a **hash set**; recomputing sums → a **running total** or **prefix sums**; checking every subarray → a **sliding window**; scanning a sorted list → **two pointers** or **binary search**.',
      ],
      code: code3({ js: `// pair with sum 9: O(n²) → O(n)\nconst nums = [8, 3, 11, 1];\nconst seen = new Set();\nlet found = false;\nfor (const x of nums) { if (seen.has(9 - x)) found = true; seen.add(x); }\nconsole.log(found);   // true`, ts: `const hasPair = (xs: number[], t: number): boolean => { const s = new Set<number>(); return xs.some((x) => s.has(t - x) || (s.add(x), false)); };`, py: `nums, seen, found = [8, 3, 11, 1], set(), False\nfor x in nums:\n    found = found or (9 - x) in seen\n    seen.add(x)\nprint(found)   # True` }, { file: 'improve' }),
      words: [['Brute force', 'Trying every possibility directly.'], ['Optimisation', 'Removing repeated or unnecessary work.']],
      example: 'Walking every aisle of a shop the first time, then learning where things are.',
      remember: 'Repeated work → reuse it.',
      check: ['What replaces “search the rest of the array for x” in O(1)?', 'A hash set of values seen.'],
    },
    {
      level: 2, title: 'Signal words',
      text: [
        'Certain words point to a technique: **pair / complement / seen before** → hash map. **Sorted** → two pointers or binary search. **Subarray / substring / consecutive** → sliding window or prefix sums. **Next greater / brackets** → stack. **All combinations** → backtracking. **Minimum number of / maximise** with simple local choices → greedy.',
        'Write the signal words down as you read. They narrow a hundred possible ideas to two or three.',
      ],
      words: [['Pattern', 'A reusable way of solving a family of problems.'], ['Signal', 'A word or constraint that hints at a pattern.']],
      example: 'A mechanic who hears a particular noise and knows which part to check.',
      remember: 'Read for signals, not just for the story.',
      check: ['“Longest substring with at most k distinct characters” suggests…', 'A sliding window with a counter map.'],
    },
    {
      level: 3, title: 'Dry runs and stress tests',
      text: [
        'A **dry run** follows the code on paper with a small example, one table row per loop pass. It catches wrong starting values, wrong order of updates and off-by-one errors.',
        'A **stress test** runs a slow-but-sure brute force and your fast solution on thousands of random small inputs and stops at the first difference — a tiny failing case to dry-run.',
      ],
      code: code3({ js: `const brute = (a) => Math.max(...a.map((_, i) => a.slice(i).reduce((s, x) => s + x, 0)));\nconsole.log(brute([2, -1, 3]));   // 4`, ts: `const rand = (lo: number, hi: number): number => lo + Math.floor(Math.random() * (hi - lo + 1));`, py: `import random\na = [random.randint(-3, 3) for _ in range(5)]\nprint(len(a))   # 5` }, { file: 'verify' }),
      words: [['Trace table', 'A table of variable values per loop pass.'], ['Stress test', 'Comparing two solutions on random inputs.']],
      example: 'Checking a new calculator against long multiplication on many random sums.',
      remember: 'Dry run the example; stress test the rest.',
      check: ['Why use small random inputs in a stress test?', 'They hit edge cases often and the failing case is easy to trace.'],
    },
    {
      level: 3, title: 'stdin problems and classic traps',
      text: [
        'HackerRank and Codeforces give text on standard input and compare your printed output exactly. Read everything at once, split into tokens, solve, print once.',
        'Classic traps: JavaScript `sort()` without a comparator, numbers above 2⁵³, shared rows from `fill([])` or `[[0]*m]*n`, Python’s recursion limit of 1000, and `list.pop(0)` / `x in list` inside loops.',
      ],
      code: code3({ js: `const input = '3\\n4 5 6';\nconst [n, ...nums] = input.split(/\\s+/).map(Number);\nconsole.log(n, nums.reduce((a, b) => a + b, 0));   // 3 15`, ts: `const tokens: number[] = '1 2 3'.split(' ').map(Number);`, py: `data = "3\\n4 5 6".split()\nn, nums = int(data[0]), list(map(int, data[1:]))\nprint(n, sum(nums))   # 3 15` }, { file: 'stdin' }),
      words: [['stdin', 'Standard input: the text given to your program.'], ['stdout', 'Standard output: what your program prints.']],
      example: 'Filling a paper form: the answer must be in exactly the right boxes.',
      remember: 'Read once, print once, exact format.',
      check: ['What does `[10, 9, 1].sort()` return in JavaScript?', '[1, 10, 9] — it compares strings.'],
    },
  ],
};
