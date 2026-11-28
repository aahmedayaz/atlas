import { steps } from './arsenal/method.js';
import practice from '../../practice/method.js';

export default {
  id: 'problem-solving',
  title: 'Problem Solving Method: from statement to Accepted',
  level: 'Beginner → Advanced',
  minutes: 60,
  tags: ['Problem solving', 'UMPIRE', 'Constraints', 'Edge cases', 'Brute force', 'Dry run', 'Stress testing', 'LeetCode', 'HackerRank'],
  summary: 'The repeatable method behind every solved problem: how online judges grade you (WA, RE, TLE, MLE), UMPIRE, reading constraints to pick a target Big-O, edge-case checklists, brute force first, matching signal words to patterns, dry runs with trace tables, clean code, stress testing against a brute force, reading stdin for HackerRank/Codeforces, and the classic mistakes that fail hidden tests — with 10 practice problems.',
  learn: [
    'What a judge checks and what each verdict means',
    'Restate a problem precisely (UMPIRE)',
    'Turn constraints into a target time complexity',
    'Write edge cases before code',
    'Brute force first, then remove repeated work',
    'Match signal words to the right pattern',
    'Dry runs, clean code and stress tests',
    'stdin/stdout problems and the classic hidden-test traps',
  ],
  steps,
  practice,
  interview: [
    { lvl: 'J', q: 'You are stuck on a problem in an interview. What do you do?', a: ['Say so and keep talking: restate the problem, work the example by hand and describe what you do, propose the brute force with its complexity, then look for repeated work or a signal (sorted, pairs, contiguous, next greater) that points to a pattern. Interviewers grade the process, and a working brute force beats a half-finished optimal idea.'] },
    { lvl: 'J', q: 'How do constraints tell you which algorithm to use?', a: ['About 10⁸ simple operations fit in a second. n ≤ 20 allows O(2ⁿ); n ≤ 5,000 allows O(n²); n ≤ 10⁵–10⁶ needs O(n log n) or O(n); n ≤ 10⁹ needs O(log n) or O(1). Plug the max n into your Big-O and compare.'] },
    { lvl: 'M', q: 'Your solution passes the examples but fails a hidden test with Wrong Answer. How do you find the bug?', a: ['List edge cases (empty, single, duplicates, negatives, extremes, no answer) and test them. If still unclear, write a brute force and stress test both on random small inputs until they differ; dry-run that tiny failing input.'] },
    { lvl: 'M', q: 'Why might a correct O(n log n) solution still get TLE in Python or JavaScript?', a: ['Constant factors: slow I/O (input() per line, many console.log calls), repeated O(n) operations hidden inside loops (list.pop(0), in list, slicing, string +=), recursion overhead, or spreading huge arrays. Read input in bulk, use deque/set/Map, build output once.'] },
    { lvl: 'S', q: 'How would you build a habit that improves problem solving over weeks?', a: ['Practise by pattern (a few problems per pattern), time-box attempts, always write the brute force and edge cases first, and after each problem write the key insight in one sentence in a notebook. Revisit failed problems after a few days without looking at the solution.'] },
  ],
  history: {
    intro: 'Problem-solving methods are older than programming contests — and contests shaped how we practise today.',
    timeline: [
      { yr: '1945', title: 'Pólya, “How to Solve It”', text: 'Understand the problem, devise a plan, carry it out, look back — the ancestor of UMPIRE.', c: 'g' },
      { yr: '1977', title: 'ICPC', text: 'The International Collegiate Programming Contest popularises judged, timed problem solving.' },
      { yr: '1989', title: 'IOI', text: 'The International Olympiad in Informatics starts for school students.' },
      { yr: '2004–2012', title: 'Online judges', text: 'SPOJ (2004), Codeforces (2010) and HackerRank (2012, from InterviewStreet) bring judges to everyone.' },
      { yr: '2015', title: 'LeetCode', text: 'Interview-style problems with function signatures make “LeetCode prep” a standard for tech hiring.', c: 'g' },
    ],
    alts: { cols: ['Habit', 'Do', 'Avoid'], rows: [
      ['Starting', 'restate, constraints, examples', 'coding immediately'],
      ['Stuck', 'brute force, solve by hand, smaller case', 'staring at the screen'],
      ['Wrong Answer', 'edge cases, stress test', 'random changes'],
      ['TLE', 'compare Big-O with the constraint', 'micro-optimising a slow idea'],
      ['After solving', 'write the pattern + key insight', 'moving on immediately'],
    ] },
  },
  quiz: [
    { q: 'n ≤ 10⁵. Which complexity is safe?', o: ['O(n²)', 'O(n log n)', 'O(2ⁿ)', 'O(n³)'], a: 1, why: '≈ 1.7·10⁶ operations; n² would be 10¹⁰.' },
    { q: 'Correct output on examples, but “Time Limit Exceeded”. The likely issue is…', o: ['a typo', 'an edge case', 'the algorithm’s complexity', 'the output format'], a: 2, why: 'TLE means the idea is too slow for the largest inputs.' },
    { q: 'Which is an edge case for “index of maximum”?', o: ['[3, 9, 2]', '[] and all-negative arrays', '[1, 2, 3]', '[5, 1]'], a: 1, why: 'Empty input and starting from 0 with negatives break naive code.' },
    { q: 'In JS, `[10, 9, 1].sort()` gives…', o: ['[1, 9, 10]', '[1, 10, 9]', '[10, 9, 1]', 'error'], a: 1, why: 'Default sort compares strings.' },
    { q: 'A stress test compares…', o: ['two random inputs', 'a brute force and a fast solution on random inputs', 'JS and Python versions', 'time and memory'], a: 1, why: 'The first mismatch is a small failing case.' },
    { q: '“Find the longest substring with…” most likely calls for…', o: ['backtracking', 'sliding window', 'binary search', 'a stack'], a: 1, why: 'Contiguous + longest/shortest is the window signal.' },
  ],
  cheat: `<h3>UMPIRE</h3><p>Understand · Match · Plan · Implement · Review · Evaluate</p>
  <h3>Budget (~10⁸ ops/s)</h3><p>n ≤ 10 → n! · 20 → 2ⁿ · 500 → n³ · 5000 → n² · 10⁶ → n log n · 10⁹ → log n</p>
  <h3>Edge cases</h3><p>empty · one · two · all equal · negatives / 0 · duplicates · sorted / reversed · max size · max values · no answer</p>
  <h3>Signals</h3><p>pair / seen → hash · sorted → two pointers, binary search · contiguous → window, prefix · next greater → stack · all options → backtracking · local best → greedy</p>
  <h3>Debug</h3><p>dry run trace table · edge tests · stress vs brute force · time the max size</p>
  <h3>stdin</h3><p>JS <code>require('fs').readFileSync(0,'utf8').split(/\\s+/)</code> · Py <code>sys.stdin.read().split()</code> · print once</p>
  <h3>Traps</h3><ul><li>JS sort without comparator</li><li><code>!index</code> when index is 0</li><li>> 2⁵³ → BigInt / % MOD</li><li>shared rows in 2D arrays</li><li>Python recursion limit 1000</li></ul>`,
};
