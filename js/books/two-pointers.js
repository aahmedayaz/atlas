import { code3 } from '../engine/build.js';

export default {
  title: 'Two pointers: two fingers instead of two loops',
  intro: 'Checking every pair takes n² steps. Often two fingers moving through the data — from both ends, or one chasing the other — reach the same answer in n steps, because each move rules out options for good. This book shows the shapes and, more importantly, why each move is safe.',
  chapters: [
    {
      level: 1, title: 'From both ends',
      text: [
        'On a **sorted** list, put one finger on the smallest value and one on the largest. If their sum is too big, the largest value is too big even with the smallest partner — drop it. If too small, drop the smallest. Each step removes one value; the fingers meet after at most n steps.',
        'The order is what makes this safe. On unsorted data, sort first or use a hash map.',
      ],
      code: code3({ js: `const a = [1, 3, 4, 6, 9];\nlet lo = 0, hi = a.length - 1;\nwhile (a[lo] + a[hi] !== 10) a[lo] + a[hi] < 10 ? lo++ : hi--;\nconsole.log(a[lo], a[hi]);   // 1 9`, ts: `const sorted: number[] = [3, 1, 2].sort((x, y) => x - y);`, py: `a = [1, 3, 4, 6, 9]\nlo, hi = 0, len(a) - 1\nwhile a[lo] + a[hi] != 10:\n    if a[lo] + a[hi] < 10:\n        lo += 1\n    else:\n        hi -= 1\nprint(a[lo], a[hi])   # 1 9` }, { file: 'ends' }),
      words: [['Pointer', 'An index that marks a position.'], ['Discard', 'Rule out a value for good.']],
      example: 'If the heaviest box is too heavy even with the lightest, it can never go in a pair — set it aside.',
      remember: 'Too big → hi−−. Too small → lo++.',
      check: ['Why must the list be sorted?', 'So that moving a pointer predictably makes the sum bigger or smaller.'],
    },
    {
      level: 1, title: 'Mirrors',
      text: [
        'A palindrome reads the same both ways: compare the outer pair, move both fingers inward. The same loop with a swap reverses a list in place.',
        'If one deletion is allowed, at the first mismatch try skipping the left character or the right one.',
      ],
      code: code3({ js: `const isPal = (s) => { let i = 0, j = s.length - 1; while (i < j) if (s[i++] !== s[j--]) return false; return true; };\nconsole.log(isPal('level'), isPal('lever'));   // true false`, ts: `const rev = (a: number[]): number[] => { for (let i = 0, j = a.length - 1; i < j; i++, j--) [a[i], a[j]] = [a[j], a[i]]; return a; };`, py: `s = "level"\nprint(s == s[::-1])   # True` }, { file: 'mirror' }),
      words: [['Palindrome', 'Reads the same forwards and backwards.']],
      example: 'Folding a strip of paper in half to see if the two halves match.',
      remember: 'Compare outside-in.',
      check: ['Can "abca" be a palindrome after one deletion?', 'Yes — delete "b" or "c".'],
    },
    {
      level: 2, title: 'Move the weaker side',
      text: [
        'In Container With Most Water, area = width × shorter wall. Moving the taller wall can only lose width without raising the limit, so always move the **shorter** one.',
        'In 3Sum, fix one number and run the both-ends search on the rest for the remaining sum; skip equal neighbours to avoid repeating triples.',
      ],
      code: code3({ js: `const h = [1, 8, 6, 2, 5, 4, 8, 3, 7];\nlet lo = 0, hi = h.length - 1, best = 0;\nwhile (lo < hi) { best = Math.max(best, (hi - lo) * Math.min(h[lo], h[hi])); h[lo] < h[hi] ? lo++ : hi--; }\nconsole.log(best);   // 49`, ts: `const area = (h: number[], i: number, j: number): number => (j - i) * Math.min(h[i], h[j]);`, py: `h = [1, 8, 6, 2, 5, 4, 8, 3, 7]\nlo, hi, best = 0, len(h) - 1, 0\nwhile lo < hi:\n    best = max(best, (hi - lo) * min(h[lo], h[hi]))\n    if h[lo] < h[hi]:\n        lo += 1\n    else:\n        hi -= 1\nprint(best)   # 49` }, { file: 'weaker' }),
      words: [['Limiting factor', 'The part that decides the result (the shorter wall).']],
      example: 'A bucket only holds water up to its lowest side.',
      remember: 'Move the side that can’t improve the answer.',
      check: ['Why not move the taller wall?', 'Width shrinks and the height is still capped by the shorter wall.'],
    },
    {
      level: 2, title: 'Read and write',
      text: [
        'To remove items in place, one finger **reads** every item and the other **writes** the items you keep at the front. When reading ends, the front part is the answer, in the original order.',
        'This is one pass and no shifting — far faster than deleting items one by one.',
      ],
      code: code3({ js: `const a = [0, 1, 0, 3, 12];\nlet w = 0;\nfor (const x of a) if (x !== 0) a[w++] = x;\nconsole.log(a.slice(0, w));   // [ 1, 3, 12 ]`, ts: `const keepEven = (a: number[]): number[] => { let w = 0; for (const x of a) if (x % 2 === 0) a[w++] = x; return a.slice(0, w); };`, py: `a, w = [0, 1, 0, 3, 12], 0\nfor x in a:\n    if x != 0:\n        a[w] = x\n        w += 1\nprint(a[:w])   # [1, 3, 12]` }, { file: 'readWrite' }),
      words: [['In place', 'Changing the existing array instead of creating a new one.'], ['Stable', 'Keeps the original order of kept items.']],
      example: 'Moving only the good apples to the front of the crate as you inspect each one.',
      remember: 'Kept items live in a[0..write).',
      check: ['Why is splice in a loop slow?', 'Each splice shifts all later items — O(n) each time.'],
    },
    {
      level: 2, title: 'Tortoise and hare',
      text: [
        'Move one pointer one step and another two steps along “next” links. If the path loops, the fast one laps the slow one and they meet; if not, the fast one reaches the end.',
        'It uses no extra memory. Restarting one pointer from the beginning and stepping both by one finds where the loop starts. When the fast one finishes a list, the slow one is in the middle.',
      ],
      code: code3({ js: `const nums = [1, 3, 4, 2, 2];   // values 1..n, one repeated\nlet s = 0, f = 0;\ndo { s = nums[s]; f = nums[nums[f]]; } while (s !== f);\ns = 0;\nwhile (s !== f) { s = nums[s]; f = nums[f]; }\nconsole.log(s);   // 2`, ts: `type L = { next: L | null };`, py: `nums, s, f = [1, 3, 4, 2, 2], 0, 0\nwhile True:\n    s, f = nums[s], nums[nums[f]]\n    if s == f:\n        break\ns = 0\nwhile s != f:\n    s, f = nums[s], nums[f]\nprint(s)   # 2` }, { file: 'hare' }),
      words: [['Cycle', 'A path that returns to a place it has been.'], ['Floyd’s algorithm', 'Cycle detection with slow and fast pointers.']],
      example: 'On a circular track the faster runner always catches the slower one.',
      remember: 'Meet ⇒ loop. Fast hits end ⇒ no loop.',
      check: ['How much extra memory does Floyd’s method need?', 'O(1) — just two pointers.'],
    },
    {
      level: 3, title: 'Regions and extremes',
      text: [
        'To sort 0s, 1s and 2s in one pass, keep three regions: 0s at the front, 2s at the back, 1s in between, and an unknown zone you shrink one item at a time.',
        'When the biggest results are at the ends (squares of a sorted list with negatives, the heaviest person for a boat), settle one extreme per step and fill the answer from the back.',
      ],
      code: code3({ js: `const a = [-7, -3, 2, 3, 11], out = new Array(a.length);\nlet lo = 0, hi = a.length - 1;\nfor (let w = a.length - 1; w >= 0; w--) {\n  if (Math.abs(a[lo]) > Math.abs(a[hi])) out[w] = a[lo] ** 2, lo++;\n  else out[w] = a[hi] ** 2, hi--;\n}\nconsole.log(out);   // [ 4, 9, 9, 49, 121 ]`, ts: `const colors: number[] = [2, 0, 1].sort((x, y) => x - y);`, py: `a = [-7, -3, 2, 3, 11]\nprint(sorted(x * x for x in a))   # [4, 9, 9, 49, 121]` }, { file: 'regions' }),
      words: [['Partition', 'Rearranging items into groups in place.'], ['Extreme', 'The largest or smallest remaining value.']],
      example: 'Sorting laundry into three baskets as you pick each item from the pile.',
      remember: 'Name every region; never skip the unknown one.',
      check: ['Where is the largest square of a sorted list with negatives?', 'At one of the two ends.'],
    },
    {
      level: 3, title: 'Rain between walls',
      text: [
        'Water above a bar rises to the lower of the tallest wall on its left and the tallest on its right.',
        'With one pointer from each side and the tallest wall seen on each side, the side with the lower maximum is already decided — add its water and move it inward. One pass, no extra arrays.',
      ],
      code: code3({ js: `const h = [4, 2, 0, 3, 2, 5];\nlet lo = 0, hi = h.length - 1, L = 0, R = 0, w = 0;\nwhile (lo < hi) { L = Math.max(L, h[lo]); R = Math.max(R, h[hi]); w += L < R ? L - h[lo++] : R - h[hi--]; }\nconsole.log(w);   // 9`, ts: `const water = (L: number, R: number, h: number): number => Math.min(L, R) - h;`, py: `h = [4, 2, 0, 3, 2, 5]\nprint(sum(min(max(h[:i + 1]), max(h[i:])) - x for i, x in enumerate(h)))   # 9   (O(n²) check)` }, { file: 'rain' }),
      words: [['Running maximum', 'The largest value seen so far from one side.']],
      example: 'A valley fills only up to its lower rim.',
      remember: 'Settle the side with the smaller max.',
      check: ['How much water stays on top of [3, 0, 3]?', '3.'],
    },
  ],
};
