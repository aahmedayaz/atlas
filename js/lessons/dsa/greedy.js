import { steps } from './arsenal/greedy.js';
import practice from '../../practice/greedy.js';

export default {
  id: 'greedy',
  title: 'Greedy & Sorting: local choices that are provably right',
  level: 'Beginner → Advanced',
  minutes: 75,
  tags: ['Greedy', 'Sorting', 'Exchange argument', 'Jump game', 'Intervals', 'Heap', 'Comparator', 'JavaScript', 'TypeScript', 'Python'],
  summary: 'When the best-looking choice now is also the best overall: what greedy means and where it fails (coin change), proving it with exchange and stays-ahead arguments or killing it with counterexamples and stress tests, sort-then-sweep assignments, collecting every rise, jump games as BFS levels, the gas station reset, partition labels, custom comparators for the largest number, sorting by difference, the task scheduler formula, two-pass candy, and heap-driven greedy — with 15 practice problems.',
  learn: [
    'What a greedy algorithm is and why it can fail',
    'Exchange arguments, stays-ahead proofs and counterexamples',
    'Sort-then-sweep assignment problems',
    'Collecting every rise and tracking the farthest reach',
    'Gas station and “restart after failure”',
    'Partition labels and custom comparators',
    'Sorting by difference and the task scheduler formula',
    'Two-pass greedy and greedy with a heap',
  ],
  steps,
  practice,
  interview: [
    { lvl: 'J', q: 'What is a greedy algorithm?', a: ['One that builds a solution by repeatedly taking the locally best option and never revisiting choices — typically sort by a key and sweep once. It is correct only for problems with the greedy-choice property; otherwise use DP or backtracking.'] },
    { lvl: 'M', q: 'How do you convince an interviewer your greedy is correct?', a: ['An exchange argument (any optimal solution can be transformed into the greedy one without getting worse), or a stays-ahead argument (greedy is never behind after each step). Also show you tried small counterexamples, and mention a brute-force stress test.'] },
    { lvl: 'M', q: 'Why does Jump Game II’s greedy give the minimum number of jumps?', a: ['It is BFS by levels: indexes reachable with k jumps form a contiguous range; the next range ends at the farthest reach from the current one. Jumping when the current range ends counts levels, and no strategy reaches farther with the same number of jumps.'] },
    { lvl: 'M', q: 'Gas Station in O(n)?', a: ['If total gas < total cost, return −1. Otherwise walk once with a tank; when it goes negative at i, no start in the failed stretch can work (they would arrive with less fuel), so restart at i + 1. The last restart is the answer.'] },
    { lvl: 'S', q: 'Why is the comparator a+b vs b+a valid for Largest Number?', a: ['It defines a total order: comparing concatenations is equivalent to comparing a/(10^len(a)−1) vs b/(10^len(b)−1), which is transitive. So sorting with it yields the arrangement where every adjacent pair is in the best order, which is globally best.'] },
    { lvl: 'S', q: 'Give a problem where greedy fails and what you use instead.', a: ['Coin change with arbitrary denominations ({1,3,4} for 6), 0/1 knapsack, longest path in general graphs. Use dynamic programming (coin change, knapsack) or search; greedy only works for special structures (canonical coin systems, fractional knapsack).'] },
  ],
  history: {
    intro: 'Greedy algorithms gave some of the first provably optimal algorithms — and some famous counterexamples.',
    timeline: [
      { yr: '1926', title: 'Borůvka', text: 'Otakar Borůvka’s greedy minimum spanning tree for Moravia’s power network.' },
      { yr: '1952', title: 'Huffman coding', text: 'David Huffman merges the two least frequent symbols repeatedly — optimal prefix codes.', c: 'g' },
      { yr: '1956–1957', title: 'Kruskal & Prim', text: 'Greedy edge choices build minimum spanning trees; Dijkstra’s shortest paths follow in 1959.' },
      { yr: '1971', title: 'Matroids', text: 'Jack Edmonds characterises exactly when greedy is optimal (matroid structure).', c: 'g' },
      { yr: '1970s', title: 'Coin systems', text: 'Studies of “canonical” coin systems explain when greedy change-making works.' },
    ],
    alts: { cols: ['Situation', 'Use', 'Avoid'], rows: [
      ['provable local choice', 'greedy O(n log n)', 'exhaustive search'],
      ['choices interact (0/1 knapsack, coins)', 'dynamic programming', 'greedy by ratio'],
      ['need all solutions', 'backtracking', 'greedy'],
      ['best item changes each step', 'heap', 're-sorting every step'],
      ['unsure', 'stress test greedy vs brute force', 'trusting intuition'],
    ] },
  },
  quiz: [
    { q: 'Greedy coin change with coins {4, 3, 1} for amount 6 gives…', o: ['2 coins', '3 coins', '1 coin', 'no answer'], a: 1, why: '4 + 1 + 1; optimal is 3 + 3.' },
    { q: 'An exchange argument shows…', o: ['greedy is fast', 'an optimal solution can be changed into the greedy one without loss', 'greedy fails', 'sorting is required'], a: 1, why: 'That proves greedy is optimal.' },
    { q: 'Stock II (unlimited trades) profit equals…', o: ['max − min', 'sum of all positive daily changes', 'last − first', 'number of rises'], a: 1, why: 'Any rise splits into daily rises.' },
    { q: 'Jump Game fails as soon as…', o: ['a 0 appears', 'i > farthest reachable', 'nums[i] < i', 'never'], a: 1, why: 'You can’t stand on an unreachable index.' },
    { q: 'Largest Number puts a before b when…', o: ['a > b', 'a + b > b + a as strings', 'a is shorter', 'a starts with 9'], a: 1, why: 'Compare the two concatenations.' },
    { q: 'Task scheduler time with counts A:3, B:3 and n = 2 is…', o: ['6', '7', '8', '9'], a: 2, why: '(3 − 1)·3 + 2 = 8.' },
  ],
  cheat: `<h3>Recipe</h3><p>find the key → sort → sweep, take if feasible · prove (exchange / stays ahead) or stress-test</p>
  <h3>Rules</h3><ul><li>assignments: sort both, smallest sufficient</li><li>scheduling: sort by end</li><li>stock II: sum positive diffs</li><li>reach: farthest so far · min jumps: levels</li><li>circle: total ≥ 0, reset start after failure</li><li>parts: extend to last occurrence</li><li>concatenation: a+b vs b+a</li><li>two options: sort by difference</li><li>cooldowns: (m−1)(n+1) + #max</li><li>both neighbours: two passes with max</li><li>changing best: heap</li></ul>
  <h3>When greedy fails</h3><p>coin change (arbitrary coins), 0/1 knapsack → DP · all solutions → backtracking</p>`,
};
