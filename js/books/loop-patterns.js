import { code3 } from '../engine/build.js';

export default {
  title: 'Loop patterns: the shapes behind most problems',
  intro: 'After writing enough loops you notice that most of them have one of a dozen shapes: keep a total, count things, remember the best, stop early, compare neighbours, look left and right, walk a grid, follow a rule step by step. This book teaches each shape with a picture from everyday life, so that when you read a new problem you recognise the loop it needs.',
  chapters: [
    {
      level: 1, title: 'Keep a running total',
      text: [
        'The **accumulator** pattern keeps one variable and folds each item into it: `total += x`, `product *= x`, `count++`. After the loop, the variable is the answer.',
        'Start from a value that changes nothing: 0 for adding, 1 for multiplying, an empty string or list for joining. Starting a product at 0 makes every answer 0.',
      ],
      code: code3({ js: `let total = 0;\nfor (const price of [4, 7, 1]) total += price;\nconsole.log(total);   // 12`, ts: `const product: number = [2, 3, 4].reduce((p, x) => p * x, 1);   // 24`, py: `print(sum([4, 7, 1]))   # 12` }, { file: 'total' }),
      words: [['Accumulator', 'A variable that collects the result across passes.'], ['Identity', 'A starting value that does not change the result.']],
      example: 'A shop till adding each item to the bill.',
      remember: '0 for +, 1 for ×, "" or [] for joining.',
      check: ['What should a running maximum start at?', 'The first item, or -Infinity.'],
    },
    {
      level: 1, title: 'Count each kind',
      text: [
        'A **frequency map** counts how many times each value appears, in one pass: `counts[x] = (counts[x] ?? 0) + 1`. Python has `collections.Counter` built in.',
        'With counts you can answer “most common”, “appears once”, “is it an anagram?” and “are there duplicates?” in O(n) instead of comparing every pair.',
      ],
      code: code3({ js: `const c = {};\nfor (const ch of 'hello') c[ch] = (c[ch] ?? 0) + 1;\nconsole.log(c);   // { h: 1, e: 1, l: 2, o: 1 }`, ts: `const m = new Map<string, number>();\nfor (const w of ['a', 'b', 'a']) m.set(w, (m.get(w) ?? 0) + 1);`, py: `from collections import Counter\nprint(Counter("hello"))   # Counter({'l': 2, 'h': 1, 'e': 1, 'o': 1})` }, { file: 'tally' }),
      words: [['Frequency', 'How many times something occurs.'], ['Counter', 'Python’s ready-made frequency map.']],
      example: 'Tally marks for votes on a whiteboard.',
      remember: 'Count once, answer many questions.',
      check: ['How do you check that two words are anagrams with counts?', 'Their letter counts are equal.'],
    },
    {
      level: 1, title: 'Remember the best so far',
      text: [
        'Keep the best value seen so far and replace it when a better one appears. Keep its position too if the question asks *where*.',
        'Decide what happens on a tie: `>` keeps the first, `>=` keeps the last. For the second best, when a new best arrives the old best becomes second.',
      ],
      code: code3({ js: `const xs = [3, 9, 2, 9];\nlet best = xs[0], at = 0;\nfor (let i = 1; i < xs.length; i++) if (xs[i] > best) { best = xs[i]; at = i; }\nconsole.log(best, at);   // 9 1`, ts: `const longest: string = ['tea', 'banana'].reduce((a, b) => (b.length > a.length ? b : a));`, py: `xs = [3, 9, 2, 9]\nprint(max(xs), xs.index(max(xs)))   # 9 1` }, { file: 'best' }),
      words: [['Running best', 'The best value found so far.'], ['Tie-break', 'The rule for equal values.']],
      example: 'Holding the biggest apple from a basket and swapping only when you find a bigger one.',
      remember: 'Track value and index together.',
      check: ['With `>=`, which 9 in [3, 9, 2, 9] wins?', 'The last one, at index 3.'],
    },
    {
      level: 2, title: 'Stop as soon as you know',
      text: [
        'For “is there any…?” the first match answers yes; for “are all…?” the first failure answers no. Return immediately — there is no point looking further.',
        'Built-ins: `some`, `every`, `find`, `includes` (JS) and `any`, `all`, `next`, `in` (Python). On an empty list, *any* is false and *all* is true.',
      ],
      code: code3({ js: `const isSorted = (a) => { for (let i = 1; i < a.length; i++) if (a[i - 1] > a[i]) return false; return true; };\nconsole.log(isSorted([1, 2, 5]), isSorted([3, 1]));   // true false`, ts: `const hasNeg: boolean = [4, -1, 6].some((x) => x < 0);   // true`, py: `print(any(x < 0 for x in [4, -1, 6]), all([]))   # True True` }, { file: 'early' }),
      words: [['Early exit', 'Leaving a loop as soon as the answer is known.'], ['Flag', 'A true/false variable set during a loop.']],
      example: 'One failed item on a pre-flight checklist grounds the plane — no need to check the rest.',
      remember: 'any → first yes; all → first no.',
      check: ['What does `[].every(x => x > 0)` return?', 'true.'],
    },
    {
      level: 2, title: 'Compare with the one before',
      text: [
        'Loop from the second item and compare `a[i − 1]` with `a[i]` to count rises, find changes or check order.',
        'For **streaks**, keep the current run length (grow it or reset it) and the best run. Run-length encoding groups equal neighbours: `aaabcc` → `a3b1c2`.',
      ],
      code: code3({ js: `let run = 0, best = 0;\nfor (const day of [1, 1, 0, 1, 1, 1]) { run = day ? run + 1 : 0; best = Math.max(best, run); }\nconsole.log(best);   // 3`, ts: `const rises: number = [5, 6, 4, 7].filter((x, i, a) => i > 0 && x > a[i - 1]).length;   // 2`, py: `from itertools import groupby\nprint("".join(f"{k}{len(list(g))}" for k, g in groupby("aaabcc")))   # a3b1c2` }, { file: 'streak' }),
      words: [['Streak', 'A run of consecutive items meeting a condition.'], ['Run-length encoding', 'Writing a run as the value and its length.']],
      example: 'Counting how many days in a row you went to the gym.',
      remember: 'Start at index 1; reset the run when it breaks.',
      check: ['Longest run of 1s in [1, 0, 1, 1]?', '2.'],
    },
    {
      level: 2, title: 'Look left, then look right',
      text: [
        'When the answer at position i depends on everything before and after it, do two passes: left-to-right to gather the left side, right-to-left for the right side, then combine.',
        'A **prefix sum** array (`p[i + 1] = p[i] + a[i]`) answers any range sum instantly: `sum(i..j) = p[j + 1] − p[i]`.',
      ],
      code: code3({ js: `const a = [3, 1, 4, 1, 5], p = [0];\nfor (const x of a) p.push(p[p.length - 1] + x);\nconsole.log(p[4] - p[1]);   // 6  (1 + 4 + 1)`, ts: `const suffixMax: number[] = [1, 5, 2].reduceRight<number[]>((acc, x) => [Math.max(x, acc[0] ?? -Infinity), ...acc], []);`, py: `from itertools import accumulate\np = [0, *accumulate([3, 1, 4, 1, 5])]\nprint(p[4] - p[1])   # 6` }, { file: 'prefix' }),
      words: [['Prefix', 'Everything up to a position.'], ['Suffix', 'Everything after a position.'], ['Prefix sum', 'Running totals that make range sums O(1).']],
      example: 'Two people counting a queue, one from each end, then adding their counts at any person.',
      remember: 'Range sum = p[j + 1] − p[i].',
      check: ['Why is this faster than summing each range?', 'The additions are done once, not again for every query.'],
    },
    {
      level: 2, title: 'Drawing shapes with loops',
      text: [
        'For a star pattern, write the rows down and count each part per row. A centred pyramid of height n has, on row i, `n − i` spaces and `2i − 1` stars.',
        'The outer loop picks the row; the inner loops (or `repeat`) build it. Return the rows as an array of strings so the function is easy to test.',
      ],
      code: code3({ js: `const n = 3;\nfor (let i = 1; i <= n; i++) console.log(' '.repeat(n - i) + '*'.repeat(2 * i - 1));`, ts: `const stairs: string[] = Array.from({ length: 3 }, (_, i) => '#'.repeat(i + 1));   // ['#', '##', '###']`, py: `n = 3\nfor i in range(1, n + 1):\n    print(" " * (n - i) + "*" * (2 * i - 1))` }, { file: 'shapes' }),
      words: [['Row formula', 'How many of each character a row needs, as a function of its number.']],
      example: 'Stacking cans into a pyramid: 1 on top, then 3, then 5.',
      remember: 'Rows → outer loop. Formula per row → inner part.',
      check: ['How many stars on row 4 of a centred pyramid?', '7.'],
    },
    {
      level: 3, title: 'Grids and spirals',
      text: [
        'A grid is a list of rows: `g[r][c]`. Loop rows outside and columns inside. For neighbours, loop over a list of directions like `[[-1,0],[1,0],[0,-1],[0,1]]` and skip positions outside the grid.',
        'A spiral keeps four walls (top, bottom, left, right): walk one side, move that wall in, and repeat until the walls cross.',
      ],
      code: code3({ js: `const g = [[1, 2], [3, 4]];\nlet sum = 0;\nfor (let r = 0; r < g.length; r++) for (let c = 0; c < g[r].length; c++) sum += g[r][c];\nconsole.log(sum);   // 10`, ts: `const DIRS: [number, number][] = [[-1, 0], [1, 0], [0, -1], [0, 1]];`, py: `g = [[1, 2], [3, 4]]\nprint(sum(x for row in g for x in row), [list(c) for c in zip(*g)])   # 10 [[1, 3], [2, 4]]` }, { file: 'grid' }),
      words: [['Row-major', 'Visiting a grid row by row.'], ['Direction array', 'A list of (row, column) moves to reach neighbours.'], ['Boundary', 'A wall marking the part not yet visited.']],
      example: 'Checking the eight squares around a cell in Minesweeper.',
      remember: 'g[row][col]; bounds-check every neighbour.',
      check: ['In which order does a spiral visit [[1,2],[3,4]]?', '1, 2, 4, 3.'],
    },
    {
      level: 3, title: 'Simulations and correctness',
      text: [
        'A **simulation** applies a rule step by step: a robot following commands, cells living and dying. Read from the old state and write a new one — updating in place too early mixes old and new values.',
        'To be sure a loop is right, state its **invariant** (what is true before every pass), use half-open ranges, and test sizes 0, 1 and 2. Deep recursion can be turned into a loop with your own stack.',
      ],
      code: code3({ js: `let pos = 0;\nfor (const step of ['R', 'R', 'L', 'R']) pos += step === 'R' ? 1 : -1;\nconsole.log(pos);   // 2`, ts: `const next = (cells: number[]): number[] => cells.map((_, i) => (cells[i - 1] ?? 0) ^ (cells[i + 1] ?? 0));`, py: `pos = 0\nfor step in "RRLR":\n    pos += 1 if step == "R" else -1\nprint(pos)   # 2` }, { file: 'simulate' }),
      words: [['Simulation', 'Repeatedly applying a rule to a state.'], ['Invariant', 'A fact true before every pass of a loop.']],
      example: 'A board game where everyone reveals their move at the same time, then the board updates.',
      remember: 'Read old, write new. Say the invariant.',
      check: ['Why test with an empty input?', 'Many loops assume at least one item (a[0]) and crash or return wrong values on empty input.'],
    },
  ],
};
