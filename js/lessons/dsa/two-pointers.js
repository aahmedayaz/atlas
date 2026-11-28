import { steps } from './arsenal/two-pointers.js';
import practice from '../../practice/two-pointers.js';

export default {
  id: 'two-pointers',
  title: 'Two Pointers: opposite ends, read/write and fast/slow',
  level: 'Beginner → Advanced',
  minutes: 70,
  tags: ['Two pointers', 'Sorted arrays', 'In place', 'Floyd cycle', 'Partition', '3Sum', 'JavaScript', 'TypeScript', 'Python'],
  summary: 'Replace nested loops with two moving indexes: opposite ends on sorted data (pair sums and the proof that each move is safe), palindromes with one allowed deletion, container with most water, 3Sum with duplicate skipping, read/write in-place compaction, fast/slow pointers for cycles and the duplicate number, walking two sequences, the Dutch national flag partition, filling from the extremes, and trapping rain water — with 13 practice problems.',
  learn: [
    'The three shapes: opposite ends, same direction, two sequences',
    'Why discarding one side is provably safe on sorted data',
    'Palindromes and the “one deletion” branch',
    'Container With Most Water and 3Sum without duplicates',
    'Read/write pointers for in-place removal',
    'Floyd’s fast/slow pointers for cycles, middles and duplicates',
    'Merging, subsequences and backspace comparison',
    'Three-way partitioning, extremes and Trapping Rain Water',
  ],
  steps,
  practice,
  interview: [
    { lvl: 'J', q: 'Why does the two-pointer pair-sum only work on sorted input?', a: ['The move rule relies on order: if the sum is too big, the largest remaining value is too big with every remaining partner, so it can be discarded. Without sorting, moving a pointer doesn’t change the sum predictably. Unsorted input → sort first (losing indexes) or use a hash map.'] },
    { lvl: 'J', q: 'How do you remove elements from an array in place in O(n)?', a: ['A read pointer scans every element; a write pointer marks where the next kept element goes. Copy kept elements to `a[write++]`. The answer is `a[0..write)`, order preserved, O(1) extra space — unlike repeated splice, which is O(n²).'] },
    { lvl: 'M', q: 'Explain Container With Most Water’s pointer move.', a: ['Area = width × shorter wall. Moving the taller wall inward shrinks width and can’t raise the limiting height, so it never helps. Therefore the shorter wall’s best container has been seen; move its pointer.'] },
    { lvl: 'M', q: 'How does 3Sum avoid duplicate triples?', a: ['Sort, skip an index i equal to the previous value, and after recording a triple advance lo and hi past equal neighbours. Sorting puts equal values together so skipping is a simple loop.'] },
    { lvl: 'M', q: 'How does Floyd’s algorithm find the start of a cycle?', a: ['Slow moves 1, fast moves 2 until they meet inside the cycle. If the start is μ steps from the head and they meet k steps into the cycle, then μ ≡ (cycle length − k). So moving one pointer from the head and one from the meeting point, one step each, they meet at the start.'] },
    { lvl: 'S', q: 'Trapping Rain Water with O(1) memory — why is it correct?', a: ['Water at i is min(maxLeft, maxRight) − h[i]. With leftMax < rightMax, the true maxRight for position lo is at least rightMax > leftMax, so leftMax decides lo’s water. Settle lo and move on; symmetric for hi.'] },
  ],
  history: {
    intro: 'Two-pointer techniques come from classic algorithms on sorted data and linked structures.',
    timeline: [
      { yr: '1945', title: 'Merge', text: 'John von Neumann’s merge sort combines two sorted runs with one pointer each.' },
      { yr: '1961', title: 'Quicksort partition', text: 'Tony Hoare partitions with two pointers moving toward each other.', c: 'g' },
      { yr: '1967', title: 'Floyd’s cycle finding', text: 'The “tortoise and hare” detects cycles in O(1) memory (attributed to Robert Floyd).' },
      { yr: '1976', title: 'Dutch national flag', text: 'Edsger Dijkstra’s three-way partition, from “A Discipline of Programming”.', c: 'g' },
      { yr: '2010s', title: 'Interview staple', text: '3Sum, Container With Most Water and Trapping Rain Water become standard interview questions.' },
    ],
    alts: { cols: ['Need', 'Use', 'Avoid'], rows: [
      ['Pair sum, sorted', 'two pointers O(n), O(1)', 'nested loops'],
      ['Pair sum, unsorted + indexes', 'hash map', 'sorting (loses indexes)'],
      ['Remove in place', 'read/write pointers', 'splice in a loop'],
      ['Cycle detection', 'fast/slow', 'visited set (O(n) memory)'],
      ['Contiguous window with a condition', 'sliding window (next lesson)', 'restarting from every start'],
    ] },
  },
  quiz: [
    { q: 'Sorted array, a[lo] + a[hi] > target. Move…', o: ['lo++', 'hi−−', 'both', 'restart'], a: 1, why: 'a[hi] is too big with every remaining partner.' },
    { q: 'Container With Most Water moves the pointer at…', o: ['the taller wall', 'the shorter wall', 'the middle', 'random'], a: 1, why: 'Only a taller replacement for the short wall can help.' },
    { q: 'Read/write removal keeps the answer in…', o: ['a[write..n)', 'a[0..write)', 'a new array', 'a[0..read)'], a: 1, why: 'Invariant: the prefix holds kept items.' },
    { q: 'In Sort Colors, after swapping a 2 to `high`, why not advance `mid`?', o: ['it is faster', 'the swapped-in value hasn’t been examined', 'mid must equal low', 'to keep it stable'], a: 1, why: 'It could be a 0 that must move left.' },
    { q: 'Fast/slow pointers find the duplicate in [1,3,4,2,2] using…', o: ['sorting', 'i → nums[i] as a linked list with a cycle', 'XOR', 'a hash set'], a: 1, why: 'Two indexes point to the duplicate value → cycle entrance.' },
    { q: 'Time complexity of 3Sum with sorting + two pointers?', o: ['O(n)', 'O(n log n)', 'O(n²)', 'O(n³)'], a: 2, why: 'n outer iterations × O(n) inner scan.' },
  ],
  cheat: `<h3>Opposite ends</h3><p><code>lo=0, hi=n-1; while (lo &lt; hi)</code> · too small → <code>lo++</code> · too big → <code>hi--</code> · needs sorted / monotone rule</p>
  <h3>Read / write</h3><p><code>for (x of a) if (keep(x)) a[w++] = x</code> · answer <code>a[0..w)</code> · at most k copies: <code>w &lt; k || x !== a[w-k]</code></p>
  <h3>Fast / slow</h3><p>slow +1, fast +2 · meet ⇒ cycle · reset one to start ⇒ entrance · fast at end ⇒ slow at middle</p>
  <h3>Partition</h3><p>low | mid | high: 0 → swap low, ++both · 1 → mid++ · 2 → swap high, high−−</p>
  <h3>Classics</h3><p>167 · 15 · 16 · 11 · 26 · 80 · 680 · 977 · 75 · 844 · 287 · 881 · 42</p>
  <h3>Proof habit</h3><ul><li>state what each pointer/region means</li><li>justify every move: “this value can’t be in the answer”</li></ul>`,
};
