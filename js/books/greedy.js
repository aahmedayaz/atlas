import { code3 } from '../engine/build.js';

export default {
  title: 'Greedy choices: when the obvious move is the right one',
  intro: 'Sometimes the best plan is simply to grab the best-looking option at every step. Sometimes that fails badly. This book shows the common greedy rules, how to tell whether a rule is safe, and what to do when it is not.',
  chapters: [
    {
      level: 1, title: 'Grab the best now',
      text: [
        'A greedy algorithm makes one choice at a time — the one that looks best right now — and never takes it back. It is usually “sort by the right thing, then walk through once”.',
        'With coins 25, 10, 5, 1, giving the biggest coin first always uses the fewest coins. With coins 4, 3, 1 it doesn’t: 6 = 4 + 1 + 1 (three coins) but 3 + 3 uses two.',
      ],
      code: code3({ js: `const give = (coins, amt) => { const used = []; for (const c of [...coins].sort((a, b) => b - a)) while (amt >= c) { amt -= c; used.push(c); } return used; };\nconsole.log(give([25, 10, 5, 1], 30), give([4, 3, 1], 6));   // [ 25, 5 ] [ 4, 1, 1 ]`, ts: `const biggestFirst = (coins: number[]): number[] => [...coins].sort((a, b) => b - a);`, py: `def give(coins, amt):\n    used = []\n    for c in sorted(coins, reverse=True):\n        while amt >= c:\n            amt -= c\n            used.append(c)\n    return used\n\nprint(give([4, 3, 1], 6))   # [4, 1, 1]` }, { file: 'grab' }),
      words: [['Greedy', 'Always taking the best-looking option now.'], ['Optimal', 'The best possible answer.']],
      example: 'Filling a suitcase with the most valuable items first works for sand-like goods, not always for whole objects.',
      remember: 'Fast and simple — but check it.',
      check: ['Does biggest-coin-first always work?', 'No — only for some coin systems.'],
    },
    {
      level: 1, title: 'Is it safe?',
      text: [
        'To trust a greedy rule, show that swapping the greedy choice into any best solution never makes it worse (an **exchange argument**), or that greedy is never behind at any step.',
        'Or try to break it: test tiny tricky inputs, and compare with a slow brute force on many random cases.',
      ],
      words: [['Exchange argument', 'Proof by swapping a choice for the greedy one without loss.'], ['Counterexample', 'One input where the rule gives a wrong answer.']],
      example: 'Swapping a player for a stronger one in the same position can only help the team.',
      remember: 'Prove it, or try hard to break it.',
      check: ['What does one counterexample prove?', 'That the greedy rule is wrong.'],
    },
    {
      level: 2, title: 'Sort, then walk',
      text: [
        'Many greedy problems are sorting problems in disguise. Feed children their smallest satisfying cookie; load the truck with the most valuable boxes first; buy the cheapest items first to get the most items.',
        'For the most non-clashing bookings, sort by **end time**.',
      ],
      code: code3({ js: `const greed = [1, 2, 3], cookies = [1, 1].sort((a, b) => a - b);\nlet child = 0;\nfor (const c of cookies) if (child < greed.length && c >= greed[child]) child++;\nconsole.log(child);   // 1`, ts: `const ascending = (a: number, b: number): number => a - b;`, py: `costs, coins, bought = [1, 3, 2, 4, 1], 7, 0\nfor c in sorted(costs):\n    if c > coins:\n        break\n    coins -= c\n    bought += 1\nprint(bought)   # 4` }, { file: 'sortWalk' }),
      words: [['Sort key', 'The value you sort by — the heart of the greedy rule.']],
      example: 'Buying the cheapest snacks first to get as many as possible with your pocket money.',
      remember: 'Pick the key, sort, sweep.',
      check: ['Which key maximises the number of non-clashing meetings?', 'End time.'],
    },
    {
      level: 2, title: 'Keep the best reach',
      text: [
        'For stock prices with unlimited trades, collect every daily rise — a long climb is just its steps added up.',
        'For a path of stepping stones, track the farthest stone you could reach; if you ever stand beyond it, you are stuck. Counting jumps is like counting levels in a search.',
      ],
      code: code3({ js: `const nums = [2, 3, 1, 1, 4];\nlet far = 0, ok = true;\nnums.forEach((x, i) => { if (i > far) ok = false; far = Math.max(far, i + x); });\nconsole.log(ok);   // true`, ts: `const rises = (p: number[]): number => p.slice(1).reduce((s, x, i) => s + Math.max(0, x - p[i]), 0);`, py: `p = [7, 1, 5, 3, 6, 4]\nprint(sum(max(0, b - a) for a, b in zip(p, p[1:])))   # 7` }, { file: 'reach' }),
      words: [['Reach', 'The farthest point you can get to.']],
      example: 'Crossing a river on stepping stones: always know how far you could jump.',
      remember: 'Track the frontier.',
      check: ['What profit does [1, 2, 3, 4, 5] give with unlimited trades?', '4.'],
    },
    {
      level: 3, title: 'Skip what already failed',
      text: [
        'On a circular road with fuel stops, if the tank goes negative somewhere, no station between your start and that point could have been the start either. Restart after it.',
        'Similar reasoning cuts a string into parts as soon as every letter in the part has appeared for the last time.',
      ],
      code: code3({ js: `const gas = [1, 2, 3, 4, 5], cost = [3, 4, 5, 1, 2];\nlet tank = 0, start = 0, total = 0;\ngas.forEach((g, i) => { tank += g - cost[i]; total += g - cost[i]; if (tank < 0) { start = i + 1; tank = 0; } });\nconsole.log(total >= 0 ? start : -1);   // 3`, ts: `const restartAfter = (i: number): number => i + 1;`, py: `s = "ababcbacadefegdehijhklij"\nlast = {c: i for i, c in enumerate(s)}\nout, start, end = [], 0, 0\nfor i, c in enumerate(s):\n    end = max(end, last[c])\n    if i == end:\n        out.append(i - start + 1)\n        start = i + 1\nprint(out)   # [9, 7, 8]` }, { file: 'skip' }),
      words: [['Reset', 'Starting the count again after a failure point.']],
      example: 'If you run out of fuel before town C, starting at B instead won’t help either.',
      remember: 'A failed stretch can be skipped entirely.',
      check: ['When is the gas-station trip impossible from any start?', 'When total gas is less than total cost.'],
    },
    {
      level: 3, title: 'Clever orderings',
      text: [
        'To make the biggest number from pieces, put a before b if “a then b” is bigger than “b then a”. To split people between two cities, sort by how much they save by choosing one city.',
        'When rules involve both neighbours (more candy than a lower-rated neighbour on either side), satisfy one side per pass. When the best option keeps changing, keep options in a heap.',
      ],
      code: code3({ js: `const nums = [3, 30, 34, 5, 9].map(String).sort((a, b) => (b + a > a + b ? 1 : -1));\nconsole.log(nums.join(''));   // 9534330`, ts: `const better = (a: string, b: string): number => (b + a > a + b ? 1 : -1);`, py: `r = [1, 0, 2]\nc = [1] * 3\nfor i in range(1, 3):\n    if r[i] > r[i - 1]:\n        c[i] = c[i - 1] + 1\nfor i in range(1, -1, -1):\n    if r[i] > r[i + 1]:\n        c[i] = max(c[i], c[i + 1] + 1)\nprint(sum(c))   # 5` }, { file: 'orderings' }),
      words: [['Comparator', 'A rule deciding which of two items goes first.'], ['Heap', 'A structure that always gives the current best item quickly.']],
      example: 'Lining up number cards to make the largest possible number.',
      remember: 'Compare pairs; two passes; heap when the best changes.',
      check: ['Which goes first, "3" or "30"?', '"3" — "330" > "303".'],
    },
  ],
};
