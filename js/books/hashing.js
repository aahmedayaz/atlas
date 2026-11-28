import { code3 } from '../engine/build.js';

export default {
  title: 'Hashing: finding things without searching',
  intro: 'Searching a list means looking at items one by one. Hashing skips the search: it computes where a key lives and goes straight there. This single idea turns many slow solutions into fast ones, and it is the first tool to reach for when a problem says “pair”, “duplicate”, “count” or “group”.',
  chapters: [
    {
      level: 1, title: 'Straight to the right shelf',
      text: [
        'A **hash function** turns a key — a word, a number — into a number, and that number picks a **bucket**. To find the key later, compute the same number and look only in that bucket.',
        'That makes adding, finding and removing **O(1) on average**. Two keys sometimes land in the same bucket (a **collision**); the table keeps a short list there.',
      ],
      code: code3({ js: `const ages = new Map([['ann', 31], ['bo', 25]]);\nconsole.log(ages.get('bo'), ages.has('cy'));   // 25 false`, ts: `const ages = new Map<string, number>([['ann', 31]]);`, py: `ages = {"ann": 31, "bo": 25}\nprint(ages["bo"], "cy" in ages)   # 25 False` }, { file: 'lookup' }),
      words: [['Hash function', 'Turns a key into a number.'], ['Bucket', 'A slot in the table.'], ['Collision', 'Two keys in the same bucket.']],
      example: 'A cloakroom: ticket 42 means hook 42 — nobody searches every hook.',
      remember: 'Map / dict for key → value; Set / set for “is it here?”.',
      check: ['How long does `set.has(x)` take on average?', 'O(1).'],
    },
    {
      level: 1, title: 'The right container',
      text: [
        'JavaScript: **Map** for key → value (any key type), **Set** for unique values. Plain objects turn keys into strings and inherit keys like `constructor`.',
        'Python: **dict** and **set**; `Counter` counts, `defaultdict(list)` groups. Keys must be unchangeable (strings, numbers, tuples).',
      ],
      code: code3({ js: `const s = new Set([3, 1, 3]);\nconsole.log(s.size, [...s]);   // 2 [ 3, 1 ]`, ts: `const groups = new Map<number, string[]>();`, py: `from collections import Counter\nprint(Counter("hello")["l"], len({3, 1, 3}))   # 2 2` }, { file: 'containers' }),
      words: [['Map', 'Key → value store (JS).'], ['Set', 'Collection of unique values.'], ['Hashable', 'Can be used as a key (Python).']],
      example: 'A phone book (map) vs a guest list (set).',
      remember: 'Algorithms in JS: Map and Set, not objects.',
      check: ['Can a Python list be a dict key?', 'No — use a tuple.'],
    },
    {
      level: 1, title: 'Have I seen my partner?',
      text: [
        'Walk the list once. For each number x, ask the map whether the number you need (`target − x`) has appeared; then store x. This finds a pair in **one pass** instead of checking every pair.',
        'Check **before** storing x, so x can’t pair with itself.',
      ],
      code: code3({ js: `const seen = new Map();\nconst nums = [2, 7, 11], target = 9;\nlet ans = null;\nnums.forEach((x, i) => { if (seen.has(target - x)) ans = [seen.get(target - x), i]; seen.set(x, i); });\nconsole.log(ans);   // [ 0, 1 ]`, ts: `const need = (target: number, x: number): number => target - x;`, py: `seen, ans = {}, None\nfor i, x in enumerate([2, 7, 11]):\n    if 9 - x in seen:\n        ans = [seen[9 - x], i]\n    seen[x] = i\nprint(ans)   # [0, 1]` }, { file: 'partner' }),
      words: [['Complement', 'The value you need to complete a pair.']],
      example: 'At a dance, each new arrival asks: is my partner already here?',
      remember: 'Check, then add.',
      check: ['Why check before adding?', 'So an element doesn’t pair with itself (e.g. target 6, x = 3).'],
    },
    {
      level: 2, title: 'Count, then answer',
      text: [
        'Count each value once. Then “most common”, “appears once”, “can I build this word from those letters?” and “do counts repeat?” are quick questions about the counts.',
        'For the k most frequent values, put values into buckets by their count and read the fullest buckets first — no sorting needed.',
      ],
      code: code3({ js: `const c = new Map();\nfor (const x of [1, 1, 2, 3, 3, 3]) c.set(x, (c.get(x) ?? 0) + 1);\nconsole.log([...c].sort((a, b) => b[1] - a[1])[0][0]);   // 3`, ts: `const counts = new Map<string, number>();`, py: `from collections import Counter\nprint(Counter([1, 1, 2, 3, 3, 3]).most_common(1))   # [(3, 3)]` }, { file: 'count' }),
      words: [['Frequency', 'How many times a value appears.'], ['Bucket by count', 'Grouping values by how often they appear.']],
      example: 'Counting votes, then announcing the winner.',
      remember: 'One counting pass answers many questions.',
      check: ['How can you check two words are anagrams with counts?', 'Their letter counts are identical.'],
    },
    {
      level: 2, title: 'Group by a signature',
      text: [
        'To group equivalent items, give each a **signature** that is the same exactly when the items are equivalent, and use it as the key.',
        'Anagrams → the sorted letters. Strings that are shifts of each other → the gaps between letters. Grid diagonals → row − column.',
      ],
      code: code3({ js: `const groups = Map.groupBy(['eat', 'tea', 'tan'], (w) => [...w].sort().join(''));\nconsole.log([...groups.values()]);   // [ [ 'eat', 'tea' ], [ 'tan' ] ]`, ts: `const signature = (w: string): string => [...w].sort().join('');`, py: `from collections import defaultdict\ng = defaultdict(list)\nfor w in ["eat", "tea", "tan"]:\n    g["".join(sorted(w))].append(w)\nprint(list(g.values()))   # [['eat', 'tea'], ['tan']]` }, { file: 'group' }),
      words: [['Signature', 'A key shared exactly by equivalent items.']],
      example: 'Sorting socks into drawers by colour.',
      remember: 'Equal signature ⇔ same group.',
      check: ['Why is “sum of letter codes” a bad anagram signature?', 'Different words can have the same sum ("ad" and "bc").'],
    },
    {
      level: 2, title: 'Running totals in a map',
      text: [
        'The sum of a stretch of an array equals the difference of two running totals. So to count stretches that add up to k, store how often each running total has appeared and, at each step, look up `total − k`.',
        'Start the map with total 0 seen once, so stretches starting at the very beginning count. This works even with negative numbers.',
      ],
      code: code3({ js: `const seen = new Map([[0, 1]]);\nlet total = 0, count = 0;\nfor (const x of [1, 1, 1]) { total += x; count += seen.get(total - 2) ?? 0; seen.set(total, (seen.get(total) ?? 0) + 1); }\nconsole.log(count);   // 2`, ts: `const seed = new Map<number, number>([[0, 1]]);`, py: `seen, total, count = {0: 1}, 0, 0\nfor x in [1, 1, 1]:\n    total += x\n    count += seen.get(total - 2, 0)\n    seen[total] = seen.get(total, 0) + 1\nprint(count)   # 2` }, { file: 'running' }),
      words: [['Prefix sum', 'Running total up to a position.']],
      example: 'Odometer readings: the distance between two stops is the difference of the readings.',
      remember: 'Seed {0: 1}.',
      check: ['Why doesn’t a sliding window work when numbers can be negative?', 'The sum no longer only grows when you extend the window.'],
    },
    {
      level: 3, title: 'Sets for runs and keys with parts',
      text: [
        'With all numbers in a set, a run of consecutive numbers can be measured from its first number only (the one whose predecessor is missing). That keeps the whole job O(n).',
        'Keys made of several parts — a grid cell, a pair — need care in JavaScript: arrays are compared by identity, so use a string like `"4,7"` or a number `r * COLS + c`. Python tuples just work.',
      ],
      code: code3({ js: `const s = new Set([100, 4, 200, 1, 3, 2]);\nlet best = 0;\nfor (const x of s) if (!s.has(x - 1)) { let n = 1; while (s.has(x + n)) n++; best = Math.max(best, n); }\nconsole.log(best);   // 4`, ts: `const key = (r: number, c: number): string => \`\${r},\${c}\`;`, py: `visited = {(0, 0), (0, 1)}\nprint((0, 1) in visited)   # True` }, { file: 'runs' }),
      words: [['Composite key', 'A key built from several values.']],
      example: 'A theatre seat “Row 4, Seat 7” is one label made from two numbers.',
      remember: 'JS: encode tuples as strings or numbers.',
      check: ['Does `new Set([[1,2]]).has([1,2])` return true?', 'No — they are different arrays.'],
    },
    {
      level: 3, title: 'When not to hash',
      text: [
        'Hashing costs memory (tens of bytes per entry) and keeps no order. If the follow-up asks for O(1) extra memory, think of sorting + two pointers, or — when values are 1..n — using the array’s own indexes as the table.',
        'If you need keys in sorted order or “the next larger key”, sort once or use a sorted structure instead.',
      ],
      code: code3({ js: `// values 1..n: mark "seen v" by negating index v - 1\nconst a = [3, 1, 3, 2];\nconst dups = [];\nfor (const x of a) { const i = Math.abs(x) - 1; if (a[i] < 0) dups.push(i + 1); else a[i] = -a[i]; }\nconsole.log(dups);   // [ 3 ]`, ts: `const sortedKeys = (m: Map<number, unknown>): number[] => [...m.keys()].sort((a, b) => a - b);`, py: `print(sorted({3: "c", 1: "a"}))   # [1, 3]` }, { file: 'whenNot' }),
      words: [['Index as hash', 'Using array positions as the lookup table.'], ['Trade-off', 'Gaining speed by spending memory, or the reverse.']],
      example: 'A filing cabinet is fast but takes a whole room; sometimes a sorted shelf is enough.',
      remember: 'Hashing = speed for memory.',
      check: ['Name an O(1)-memory alternative for finding a pair sum.', 'Sort, then two pointers.'],
    },
  ],
};
