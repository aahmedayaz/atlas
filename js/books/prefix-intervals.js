import { code3 } from '../engine/build.js';

export default {
  title: 'Running totals and timelines',
  intro: 'Two simple ideas solve a surprising number of problems. Running totals let you answer “how much between here and there?” instantly. Timelines of start and end events let you reason about bookings, meetings and overlaps. This book builds both from everyday examples.',
  chapters: [
    {
      level: 1, title: 'Running totals',
      text: [
        'Write down the total so far after each item, starting with 0. The amount between position l and position r is then `total[r + 1] − total[l]` — one subtraction, however long the stretch.',
        'Building the totals takes one pass; every question afterwards is instant.',
      ],
      code: code3({ js: `const sales = [3, 1, 4, 1, 5];\nconst p = [0];\nfor (const x of sales) p.push(p[p.length - 1] + x);\nconsole.log(p[4] - p[1]);   // 6  (days 1..3)`, ts: `const sumRange = (p: number[], l: number, r: number): number => p[r + 1] - p[l];`, py: `from itertools import accumulate\np = [0, *accumulate([3, 1, 4, 1, 5])]\nprint(p[4] - p[1])   # 6` }, { file: 'totals' }),
      words: [['Prefix sum', 'The running total up to a position.'], ['Range', 'A stretch from l to r.']],
      example: 'Odometer readings: the distance between two towns is one reading minus the other.',
      remember: 'sum(l..r) = p[r + 1] − p[l].',
      check: ['Why start the totals with 0?', 'So a stretch starting at the very beginning needs no special case.'],
    },
    {
      level: 1, title: 'Totals in two dimensions',
      text: [
        'For a grid, store the total of the top-left block for every corner. The sum of any rectangle is the big block, minus the strip above, minus the strip to the left, plus the corner that was removed twice.',
      ],
      code: code3({ js: `const g = [[1, 2], [3, 4]];\nconst P = [[0, 0, 0], [0, 1, 3], [0, 4, 10]];\nconsole.log(P[2][2] - P[0][2] - P[2][1] + P[0][1]);   // 6  (right column: 2 + 4)`, ts: `type Grid = number[][];`, py: `P = [[0, 0, 0], [0, 1, 3], [0, 4, 10]]\nprint(P[2][2] - P[0][2] - P[2][1] + P[0][1])   # 6` }, { file: 'grid' }),
      words: [['Inclusion–exclusion', 'Add, subtract the overlaps, add back what was subtracted twice.']],
      example: 'Counting seats in a block of a theatre from tallies of rows and columns.',
      remember: 'Big − top − left + corner.',
      check: ['How many lookups does a rectangle sum need?', 'Four.'],
    },
    {
      level: 2, title: 'Marking where changes start and stop',
      text: [
        'To add 5 to every item from l to r, don’t touch each one: write +5 at l and −5 just after r. At the end, a running total over these marks gives every item its final value.',
        'Thousands of range updates then cost almost nothing until the final pass.',
      ],
      code: code3({ js: `const diff = new Array(6).fill(0);\nfor (const [l, r, v] of [[1, 3, 5], [2, 4, 1]]) { diff[l] += v; diff[r + 1] -= v; }\nlet run = 0;\nconsole.log(diff.slice(0, 5).map((d) => (run += d)));   // [ 0, 5, 6, 6, 1 ]`, ts: `const mark = (d: number[], l: number, r: number, v: number): void => { d[l] += v; d[r + 1] -= v; };`, py: `from itertools import accumulate\nd = [0, 5, 1, 0, -5, -1]\nprint(list(accumulate(d))[:5])   # [0, 5, 6, 6, 1]` }, { file: 'marks' }),
      words: [['Difference array', 'Marks of where values start and stop changing.']],
      example: 'Switching a row of lights on at one switch and off at another.',
      remember: 'd[l] += v, d[r + 1] −= v, then a running total.',
      check: ['Where do you write the −v?', 'Just after the last affected position (r + 1).'],
    },
    {
      level: 2, title: 'Timelines of events',
      text: [
        'Turn each booking into two events: something starts (+1) and something ends (−1). Sort the events and walk along the timeline with a running count; its highest value is the busiest moment.',
        'When an end and a start happen at the same time, decide which comes first: if the room is free the moment a meeting ends, process the end first.',
      ],
      code: code3({ js: `const ev = [[1, 1], [5, -1], [3, 1], [7, -1]].sort((a, b) => a[0] - b[0] || a[1] - b[1]);\nlet cur = 0, peak = 0;\nfor (const [, d] of ev) peak = Math.max(peak, (cur += d));\nconsole.log(peak);   // 2`, ts: `type TimelineEvent = [time: number, delta: number];`, py: `ev = sorted([(1, 1), (5, -1), (3, 1), (7, -1)])\ncur = peak = 0\nfor _, d in ev:\n    cur += d\n    peak = max(peak, cur)\nprint(peak)   # 2` }, { file: 'timeline' }),
      words: [['Sweep line', 'Walking through sorted events in time order.'], ['Peak', 'The highest running count.']],
      example: 'Counting cars in a car park from the entry and exit barriers.',
      remember: 'Start +1, end −1, sort, track the max.',
      check: ['What does the peak tell you about meetings?', 'How many rooms you need.'],
    },
    {
      level: 2, title: 'Do two bookings clash?',
      text: [
        'Two intervals overlap when **each starts before the other ends**. Decide whether touching ends (one finishes at 5, the other starts at 5) count as a clash — problems differ.',
        'Their shared part, if any, runs from the later start to the earlier end.',
      ],
      code: code3({ js: `const clash = ([a, b], [c, d]) => a < d && c < b;   // touching is fine\nconsole.log(clash([1, 5], [4, 8]), clash([1, 5], [5, 8]));   // true false`, ts: `const shared = ([a, b]: number[], [c, d]: number[]): number[] | null => (Math.max(a, c) <= Math.min(b, d) ? [Math.max(a, c), Math.min(b, d)] : null);`, py: `def clash(x, y):\n    return x[0] < y[1] and y[0] < x[1]\n\nprint(clash([1, 5], [4, 8]))   # True` }, { file: 'clash' }),
      words: [['Inclusive end', 'The end point belongs to the interval.'], ['Exclusive end', 'The interval stops just before the end point.']],
      example: 'Two hotel bookings clash if each begins before the other checks out.',
      remember: 'Overlap ⇔ each starts before the other ends.',
      check: ['Do [1, 5) and [5, 8) clash?', 'No — the first ends exactly as the second starts.'],
    },
    {
      level: 3, title: 'Merging and inserting',
      text: [
        'Sort intervals by start. Walk through them: if the next one starts before the current block ends, stretch the block (to the **larger** end); otherwise start a new block.',
        'To insert one interval into an already sorted list: copy those that end before it, absorb those that overlap it, then copy the rest.',
      ],
      code: code3({ js: `const out = [];\nfor (const [s, e] of [[1, 3], [2, 6], [8, 10]].sort((a, b) => a[0] - b[0])) {\n  const last = out[out.length - 1];\n  if (last && s <= last[1]) last[1] = Math.max(last[1], e); else out.push([s, e]);\n}\nconsole.log(out);   // [ [ 1, 6 ], [ 8, 10 ] ]`, ts: `const byStart = (a: number[], b: number[]): number => a[0] - b[0];`, py: `out = []\nfor s, e in sorted([[1, 3], [2, 6], [8, 10]]):\n    if out and s <= out[-1][1]:\n        out[-1][1] = max(out[-1][1], e)\n    else:\n        out.append([s, e])\nprint(out)   # [[1, 6], [8, 10]]` }, { file: 'merge' }),
      words: [['Merge', 'Combine overlapping intervals into one.']],
      example: 'Joining overlapping strips of tape on a floor into longer strips.',
      remember: 'Sort by start; extend with max.',
      check: ['Why max(last end, new end)?', 'A short interval inside a long one must not shorten it.'],
    },
    {
      level: 3, title: 'Fitting the most bookings',
      text: [
        'To fit as many non-clashing bookings as possible into one room, sort by **end** time and always take the one that finishes first among those still possible.',
        'Finishing first leaves the most time for everything else. Sorting by start or by length can fail.',
      ],
      code: code3({ js: `const reqs = [[0, 10], [1, 2], [3, 4], [5, 6]];\nlet kept = 0, last = -Infinity;\nfor (const [s, e] of reqs.sort((a, b) => a[1] - b[1])) if (s >= last) { kept++; last = e; }\nconsole.log(kept);   // 3`, ts: `const byEnd = (a: number[], b: number[]): number => a[1] - b[1];`, py: `kept, last = 0, float("-inf")\nfor s, e in sorted([[0, 10], [1, 2], [3, 4], [5, 6]], key=lambda x: x[1]):\n    if s >= last:\n        kept, last = kept + 1, e\nprint(kept)   # 3` }, { file: 'fit' }),
      words: [['Greedy', 'Making the best local choice at each step.'], ['Exchange argument', 'Showing a greedy choice can replace any other without loss.']],
      example: 'At a film festival, to see the most films, keep choosing the one that ends earliest.',
      remember: 'Most bookings → sort by end.',
      check: ['Why does sorting by start fail for [[0, 10], [1, 2], [3, 4]]?', 'It takes [0, 10] first, which blocks the two short ones.'],
    },
  ],
};
