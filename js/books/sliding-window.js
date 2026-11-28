import { code3 } from '../engine/build.js';

export default {
  title: 'Sliding windows: looking at the data through a moving frame',
  intro: 'Many questions are about stretches of consecutive items: the best 7 days, the longest word without repeated letters, the shortest stretch containing every ingredient. Instead of examining every stretch from scratch, slide one frame across the data and adjust it as items enter and leave.',
  chapters: [
    {
      level: 1, title: 'Update, don’t recompute',
      text: [
        'A **window** is a stretch of consecutive items. When it slides one step right, one item enters and one leaves — so a sum changes by `+ new − old`, in one step.',
        'Checking every window from scratch costs about n × k steps; sliding costs n.',
      ],
      code: code3({ js: `const a = [2, 1, 5, 1, 3, 2], k = 3;\nlet sum = 0, best = 0;\nfor (let r = 0; r < a.length; r++) { sum += a[r]; if (r >= k) sum -= a[r - k]; if (r >= k - 1) best = Math.max(best, sum); }\nconsole.log(best);   // 9`, ts: `const windowSum = (a: number[], i: number, k: number): number => a.slice(i, i + k).reduce((x, y) => x + y, 0);`, py: `a, k = [2, 1, 5, 1, 3, 2], 3\ns = best = sum(a[:k])\nfor r in range(k, len(a)):\n    s += a[r] - a[r - k]\n    best = max(best, s)\nprint(best)   # 9` }, { file: 'slide' }),
      words: [['Window', 'A run of consecutive items.'], ['Slide', 'Move the window one step: one in, one out.']],
      example: 'A 7-day rolling step count: each morning add today, drop the day a week ago.',
      remember: 'One in, one out.',
      check: ['How many operations to slide a sum window across n items?', 'About n.'],
    },
    {
      level: 1, title: 'Fixed windows',
      text: [
        'For windows of exactly k items: add the new item; once more than k have been added, remove the one k places back; once the window is full, record the answer.',
        'The record can be a sum, a count of vowels, or a comparison of letter counts (are these k letters an anagram of the word?).',
      ],
      code: code3({ js: `const s = 'abciiidef', V = new Set('aeiou');\nlet c = 0, best = 0;\nfor (let r = 0; r < s.length; r++) { c += V.has(s[r]); if (r >= 3) c -= V.has(s[r - 3]); best = Math.max(best, c); }\nconsole.log(best);   // 3`, ts: `const isVowel = (ch: string): boolean => 'aeiou'.includes(ch);`, py: `s = "abciiidef"\nprint(max(sum(ch in "aeiou" for ch in s[i:i + 3]) for i in range(len(s) - 2)))   # 3` }, { file: 'fixed' }),
      words: [['Fixed window', 'A window whose size never changes.']],
      example: 'Counting how many of the last 3 customers paid by card.',
      remember: 'Add r, drop r − k, record when full.',
      check: ['When is the window first full?', 'When r = k − 1.'],
    },
    {
      level: 2, title: 'Longest: grow, then shrink while broken',
      text: [
        'For the **longest** stretch that follows a rule, keep extending the right edge. Whenever the rule breaks, move the left edge forward until it holds again, then measure.',
        'This works when a broken window can’t be fixed by growing it — for example “at most k zeros”: more items never mean fewer zeros.',
      ],
      code: code3({ js: `const a = [1, 1, 0, 0, 1, 1, 1, 0, 1];\nlet l = 0, zeros = 0, best = 0;\nfor (let r = 0; r < a.length; r++) { zeros += a[r] === 0; while (zeros > 2) zeros -= a[l++] === 0; best = Math.max(best, r - l + 1); }\nconsole.log(best);   // 7`, ts: `const valid = (zeros: number, k: number): boolean => zeros <= k;`, py: `a, l, zeros, best = [1, 1, 0, 0, 1, 1, 1, 0, 1], 0, 0, 0\nfor r, x in enumerate(a):\n    zeros += x == 0\n    while zeros > 2:\n        zeros -= a[l] == 0\n        l += 1\n    best = max(best, r - l + 1)\nprint(best)   # 7` }, { file: 'longest' }),
      words: [['Variable window', 'A window whose size changes.'], ['Monotone rule', 'Once broken, extending the window can’t fix it.']],
      example: 'Letting passengers on a bus; when it is too full, the earliest ones get off.',
      remember: 'Longest → shrink while invalid, record after.',
      check: ['Why does this fail for “sum equals k” with negative numbers?', 'Adding a negative number can fix a too-big sum, so shrinking isn’t the only option.'],
    },
    {
      level: 2, title: 'Shortest: shrink while it still works',
      text: [
        'For the **shortest** stretch that satisfies a rule, extend until it works, then — while it still works — record its length and drop items from the left.',
        'Record **inside** the shrinking loop. Recording after it is the most common window bug.',
      ],
      code: code3({ js: `const a = [2, 3, 1, 2, 4, 3];\nlet l = 0, sum = 0, best = Infinity;\nfor (let r = 0; r < a.length; r++) { sum += a[r]; while (sum >= 7) { best = Math.min(best, r - l + 1); sum -= a[l++]; } }\nconsole.log(best);   // 2`, ts: `const shorter = (a: number, b: number): number => Math.min(a, b);`, py: `a, l, s, best = [2, 3, 1, 2, 4, 3], 0, 0, float("inf")\nfor r, x in enumerate(a):\n    s += x\n    while s >= 7:\n        best = min(best, r - l + 1)\n        s -= a[l]\n        l += 1\nprint(best)   # 2` }, { file: 'shortest' }),
      words: [['Valid', 'The window satisfies the rule.']],
      example: 'Trimming a rope a little at a time while it still reaches the hook.',
      remember: 'Shortest → record inside “while valid”.',
      check: ['What is the shortest stretch of [1, 4, 4] with sum ≥ 4?', 'Length 1.'],
    },
    {
      level: 2, title: 'Counting inside the window',
      text: [
        'A map from value to count describes the window’s contents. “How many different values?” is the number of keys — so delete a key when its count drops to 0.',
        'To find the shortest stretch containing all letters of a word, track how many letters are still **missing**; when none are, shrink.',
      ],
      code: code3({ js: `const fruits = [1, 2, 3, 2, 2], c = new Map();\nlet l = 0, best = 0;\nfor (let r = 0; r < fruits.length; r++) {\n  c.set(fruits[r], (c.get(fruits[r]) ?? 0) + 1);\n  while (c.size > 2) { const f = fruits[l++]; c.set(f, c.get(f) - 1); if (c.get(f) === 0) c.delete(f); }\n  best = Math.max(best, r - l + 1);\n}\nconsole.log(best);   // 4`, ts: `const counts = new Map<number, number>();`, py: `from collections import Counter\nprint(len(Counter([2, 3, 2, 2])))   # 2` }, { file: 'counts' }),
      words: [['Distinct', 'Different values.'], ['Missing', 'Required items not yet in the window.']],
      example: 'Picking fruit along a row with only two baskets, one per type.',
      remember: 'Delete keys at zero.',
      check: ['Why must zero-count keys be deleted?', 'Otherwise the number of keys overstates how many kinds are in the window.'],
    },
    {
      level: 3, title: 'Counting windows and “exactly k”',
      text: [
        'When a window is valid, every shorter window ending at the same place is valid too. So for each right edge, the number of valid stretches ending there is `right − left + 1`.',
        '“Exactly k kinds” isn’t monotone, but it equals “at most k” minus “at most k − 1”.',
      ],
      code: code3({ js: `const atMost = (a, m) => { const c = new Map(); let l = 0, n = 0; for (let r = 0; r < a.length; r++) { c.set(a[r], (c.get(a[r]) ?? 0) + 1); while (c.size > m) { const x = a[l++]; c.set(x, c.get(x) - 1); if (!c.get(x)) c.delete(x); } n += r - l + 1; } return n; };\nconsole.log(atMost([1, 2, 1, 2, 3], 2) - atMost([1, 2, 1, 2, 3], 1));   // 7`, ts: `const endingHere = (l: number, r: number): number => r - l + 1;`, py: `print(sum(range(1, 4)))   # 6   (a valid window of 3 contains 6 sub-windows)` }, { file: 'counting' }),
      words: [['At most k', 'k or fewer.'], ['Exactly k', 'At most k minus at most k − 1.']],
      example: 'Adding a song to a playlist creates new playlists that end with that song.',
      remember: 'count += r − l + 1.',
      check: ['How many sub-windows end at the last item of a valid window of length 4?', '4.'],
    },
    {
      level: 3, title: 'Biggest in every window',
      text: [
        'A maximum can’t be updated by subtraction. Instead keep a line of candidates whose values decrease: when a new value arrives, everyone smaller at the back leaves (they can never win again). The front is the maximum; drop it when it slides out.',
        'Every index joins and leaves the line once, so the whole pass is O(n).',
      ],
      code: code3({ js: `const a = [1, 3, -1, -3, 5, 3, 6, 7], k = 3, dq = [], out = [];\nfor (let i = 0; i < a.length; i++) {\n  while (dq.length && a[dq[dq.length - 1]] <= a[i]) dq.pop();\n  dq.push(i);\n  if (dq[0] <= i - k) dq.shift();\n  if (i >= k - 1) out.push(a[dq[0]]);\n}\nconsole.log(out);   // [ 3, 3, 5, 5, 6, 7 ]`, ts: `const front = (dq: number[]): number | undefined => dq[0];`, py: `from collections import deque\nd = deque([3, 1])\nd.popleft()\nprint(list(d))   # [1]` }, { file: 'maxWindow' }),
      words: [['Deque', 'A queue you can add to or remove from at both ends.'], ['Monotonic', 'Always increasing or always decreasing.']],
      example: 'A queue to see the tallest person: anyone shorter than a newcomer gives up and leaves.',
      remember: 'Pop smaller from the back, expired from the front.',
      check: ['Why can a value smaller than a newer value be dropped?', 'The newer one is bigger and stays in the window longer.'],
    },
  ],
};
