import { code3 } from '../engine/build.js';

export default {
  title: 'Recursion and backtracking: trying every possibility, cleverly',
  intro: 'Some problems are naturally described in terms of smaller copies of themselves; others ask for every arrangement, every team, every route. Recursion handles the first, and backtracking — choose, explore, undo — handles the second. This book builds both up gently and shows how to keep the search from exploding.',
  chapters: [
    {
      level: 1, title: 'Smaller copies',
      text: [
        'A recursive function calls itself on a **smaller** input. It needs a **base case** — an input small enough to answer directly — and a rule that builds the answer from the smaller answer.',
        'Trust the smaller call to be right; only think about one step.',
      ],
      code: code3({ js: `const sum = (xs) => (xs.length === 0 ? 0 : xs[0] + sum(xs.slice(1)));\nconsole.log(sum([3, 1, 4]));   // 8`, ts: `const fact = (n: number): number => (n <= 1 ? 1 : n * fact(n - 1));`, py: `def total(xs):\n    return 0 if not xs else xs[0] + total(xs[1:])\n\nprint(total([3, 1, 4]))   # 8` }, { file: 'smaller' }),
      words: [['Recursion', 'A function calling itself.'], ['Base case', 'The input answered directly.']],
      example: 'To count steps on a staircase: one step plus the steps of the rest of the staircase.',
      remember: 'Base case + smaller call + combine.',
      check: ['What happens without a base case?', 'The calls never stop — a stack overflow.'],
    },
    {
      level: 1, title: 'Don’t solve the same thing twice',
      text: [
        'When a function calls itself twice (like Fibonacci), the same smaller problems come up again and again and the work grows exponentially.',
        'Store each answer the first time (**memoization**) and reuse it. Fibonacci goes from hours to instant.',
      ],
      code: code3({ js: `const memo = new Map();\nconst fib = (n) => (n < 2 ? n : memo.get(n) ?? (memo.set(n, fib(n - 1) + fib(n - 2)), memo.get(n)));\nconsole.log(fib(50));   // 12586269025`, ts: `const cache = new Map<number, number>();`, py: `from functools import cache\n\n@cache\ndef fib(n):\n    return n if n < 2 else fib(n - 1) + fib(n - 2)\n\nprint(fib(50))   # 12586269025` }, { file: 'memo' }),
      words: [['Memoization', 'Caching results of function calls by their inputs.']],
      example: 'Writing a sum on a sticky note so you don’t add the same column twice.',
      remember: 'Repeated subproblems → cache them.',
      check: ['Roughly how many calls does naive fib(30) make?', 'About 2.7 million.'],
    },
    {
      level: 2, title: 'Choose, explore, undo',
      text: [
        'Backtracking builds an answer one choice at a time. At each step: if the answer is complete, **save a copy**; otherwise, for each possible choice, make it, explore further, then **undo** it and try the next.',
        'The undo step means one shared list is reused for the whole search. Saving the list itself instead of a copy is the classic bug.',
      ],
      code: code3({ js: `const out = [], path = [];\n(function go(start) {\n  if (path.length === 2) { out.push([...path]); return; }\n  for (let i = start; i <= 3; i++) { path.push(i); go(i + 1); path.pop(); }\n})(1);\nconsole.log(out);   // [ [ 1, 2 ], [ 1, 3 ], [ 2, 3 ] ]`, ts: `const snapshot = <T,>(path: T[]): T[] => [...path];`, py: `out, path = [], []\ndef go(start):\n    if len(path) == 2:\n        out.append(path[:])\n        return\n    for i in range(start, 4):\n        path.append(i)\n        go(i + 1)\n        path.pop()\ngo(1)\nprint(out)   # [[1, 2], [1, 3], [2, 3]]` }, { file: 'undo' }),
      words: [['Backtracking', 'Searching by making a choice and undoing it to try others.'], ['Decision tree', 'The tree of all choice sequences.']],
      example: 'Trying keys one by one on a ring, putting each back before trying the next.',
      remember: 'Choose → explore → un-choose. Save copies.',
      check: ['Why pop after the recursive call?', 'To restore the path for the next choice.'],
    },
    {
      level: 2, title: 'Subsets, orders and teams',
      text: [
        '**Subsets**: for each item, take it or leave it — 2ⁿ results. **Permutations**: any unused item can come next — n! results. **Combinations**: only choose items after the last chosen one, so the same team isn’t built in two orders.',
        'With duplicate items, sort first and skip a choice equal to the previous one at the same level.',
      ],
      code: code3({ js: `const out = [], path = [], a = [1, 2, 3], used = [false, false, false];\n(function go() {\n  if (path.length === 3) { out.push(path.join('')); return; }\n  for (let i = 0; i < 3; i++) if (!used[i]) { used[i] = true; path.push(a[i]); go(); path.pop(); used[i] = false; }\n})();\nconsole.log(out.join(' '));   // 123 132 213 231 312 321`, ts: `const choices = (n: number): number => 2 ** n;`, py: `from itertools import permutations, combinations\nprint(len(list(permutations([1, 2, 3]))), list(combinations([1, 2, 3], 2)))   # 6 [(1, 2), (1, 3), (2, 3)]` }, { file: 'orders' }),
      words: [['Permutation', 'An ordering of items.'], ['Combination', 'A selection where order doesn’t matter.']],
      example: 'Seating guests in a row (order matters) vs picking a team (it doesn’t).',
      remember: 'Subsets 2ⁿ · permutations n! · combinations use a start index.',
      check: ['How many ways to order 4 books?', '24.'],
    },
    {
      level: 2, title: 'Pruning',
      text: [
        'Skip branches that can’t succeed. If the candidates are sorted and one is already bigger than what remains of the target, all later ones are too — stop the loop. When generating brackets, only add a closing bracket if something is open.',
        'Pruning doesn’t change the answer, but it can shrink the search enormously.',
      ],
      code: code3({ js: `const a = [2, 3, 6, 7], out = [], path = [];\n(function go(start, rem) {\n  if (rem === 0) { out.push([...path]); return; }\n  for (let i = start; i < a.length && a[i] <= rem; i++) { path.push(a[i]); go(i, rem - a[i]); path.pop(); }\n})(0, 7);\nconsole.log(out);   // [ [ 2, 2, 3 ], [ 7 ] ]`, ts: `const canStillFit = (next: number, remaining: number): boolean => next <= remaining;`, py: `out = []\ndef go(s, o, c, n=3):\n    if len(s) == 2 * n:\n        out.append(s)\n        return\n    if o < n:\n        go(s + "(", o + 1, c)\n    if c < o:\n        go(s + ")", o, c + 1)\ngo("", 0, 0)\nprint(len(out))   # 5` }, { file: 'prune' }),
      words: [['Pruning', 'Cutting off branches that cannot lead to an answer.']],
      example: 'Not checking the rest of a shop once everything left costs more than your remaining budget.',
      remember: 'Sorted + break. Only valid moves.',
      check: ['Why sort candidates in Combination Sum?', 'So you can stop as soon as one is too big — all later ones are too.'],
    },
    {
      level: 3, title: 'Mazes and boards',
      text: [
        'On a grid, explore from a cell to its neighbours. **Mark** the cell while it is on your current path so you don’t step on it twice, and **unmark** it when you return so other paths can use it.',
        'For N-Queens, place one queen per row and keep sets of used columns and diagonals so “is this square safe?” is instant.',
      ],
      code: code3({ js: `const cols = new Set(), d1 = new Set(), d2 = new Set();\nconst place = (r, n) => { if (r === n) return 1; let c2 = 0; for (let c = 0; c < n; c++) { if (cols.has(c) || d1.has(r - c) || d2.has(r + c)) continue; cols.add(c); d1.add(r - c); d2.add(r + c); c2 += place(r + 1, n); cols.delete(c); d1.delete(r - c); d2.delete(r + c); } return c2; };\nconsole.log(place(0, 8));   // 92`, ts: `const safe = (cols: Set<number>, r: number, c: number): boolean => !cols.has(c);`, py: `def queens(n, r=0, cols=frozenset(), d1=frozenset(), d2=frozenset()):\n    if r == n:\n        return 1\n    return sum(queens(n, r + 1, cols | {c}, d1 | {r - c}, d2 | {r + c})\n               for c in range(n) if c not in cols and r - c not in d1 and r + c not in d2)\n\nprint(queens(6))   # 4` }, { file: 'boards' }),
      words: [['Visited mark', 'A temporary flag that a cell is on the current path.'], ['Constraint set', 'A quick lookup of what is already taken.']],
      example: 'Leaving breadcrumbs in a maze and picking them up when you turn back.',
      remember: 'Mark, explore, unmark.',
      check: ['How many solutions does 8-Queens have?', '92.'],
    },
  ],
};
