import { steps } from './arsenal/sliding-window.js';
import practice from '../../practice/sliding-window.js';

export default {
  id: 'sliding-window',
  title: 'Sliding Window: fixed and variable windows over subarrays and substrings',
  level: 'Beginner → Advanced',
  minutes: 75,
  tags: ['Sliding window', 'Subarray', 'Substring', 'Frequency map', 'Monotonic deque', 'At most k', 'JavaScript', 'TypeScript', 'Python'],
  summary: 'Answer questions about contiguous pieces in O(n): fixed windows (averages, thresholds, vowels, anagram positions), variable windows for the longest and the shortest valid piece, frequency-map windows with at most k distinct values, the window − maxFreq ≤ k trick, counting subarrays with right − left + 1, exactly-k via atMost(k) − atMost(k − 1), Minimum Window Substring with need/have counters, Sliding Window Maximum with a monotonic deque — and when a window cannot work — with 13 practice problems.',
  learn: [
    'Why updating a window beats recomputing it',
    'The fixed-size template: add, drop, record',
    'Fixed windows with letter counts (anagrams)',
    'Longest valid window: shrink while invalid',
    'Shortest valid window: shrink while valid',
    'Frequency-map windows and the maxFreq trick',
    'Counting windows and exactly-k',
    'Need/have counters and the monotonic deque',
  ],
  steps,
  practice,
  interview: [
    { lvl: 'J', q: 'How do you compute every window sum of size k in O(n)?', a: ['Keep a running sum: add the entering element, subtract the one at r − k. Each step is O(1), so all windows take O(n) instead of O(n·k).'] },
    { lvl: 'M', q: 'What is the difference between the “longest” and “shortest” variable-window templates?', a: ['Longest: after adding a[right], shrink while the window is invalid, then record. Shortest: after adding, while the window is valid, record then shrink. Both are O(n) because each index enters and leaves once.'] },
    { lvl: 'M', q: 'When does a sliding window not work?', a: ['When validity is not monotone in window size — e.g. sum equals k with negative numbers, where extending can fix an invalid window. Use prefix sums with a hash map, or a monotonic deque over prefix sums for “shortest with sum ≥ k” with negatives.'] },
    { lvl: 'M', q: 'How do you count subarrays with exactly k distinct values?', a: ['exactly(k) = atMost(k) − atMost(k − 1). atMost(m) uses a longest-window loop and adds right − left + 1 at each step (all subarrays ending at right that start inside the window).'] },
    { lvl: 'S', q: 'Explain the sliding window maximum in O(n).', a: ['Maintain a deque of indexes with decreasing values. Before pushing i, pop back indexes whose values are ≤ nums[i] (they can never be maxima again). Pop the front when it leaves the window. The front is the max. Each index is pushed and popped once.'] },
    { lvl: 'S', q: 'In Longest Repeating Character Replacement, why can maxFreq stay stale?', a: ['The answer only grows when a window with a larger max frequency appears. A stale maxFreq never lets the window exceed the best valid size found so far, so the reported maximum stays correct while each step remains O(1).'] },
  ],
  history: {
    intro: 'Window techniques come from signal processing and networking long before interview problems.',
    timeline: [
      { yr: '1940s', title: 'Moving averages', text: 'Statisticians smooth time series with running averages over fixed windows.' },
      { yr: '1974', title: 'TCP sliding window', text: 'Cerf and Kahn’s TCP design uses a sliding window of unacknowledged bytes for flow control.', c: 'g' },
      { yr: '1990s', title: 'Streaming algorithms', text: 'Window maxima, counts and sketches over data streams become a research field.' },
      { yr: '2010s', title: 'Interview canon', text: '“Longest substring without repeating characters” and “minimum window substring” become classics.', c: 'g' },
    ],
    alts: { cols: ['Situation', 'Use', 'Avoid'], rows: [
      ['contiguous + monotone condition', 'sliding window O(n)', 'all subarrays O(n²)'],
      ['sum = k with negatives', 'prefix sums + hash map', 'a window'],
      ['max/min of each window', 'monotonic deque', 'Math.max on each slice'],
      ['exactly k', 'atMost(k) − atMost(k − 1)', 'a single window'],
      ['many arbitrary range queries', 'prefix sums / sparse table', 'a window per query'],
    ] },
  },
  quiz: [
    { q: 'A sliding window applies to problems about…', o: ['any subsets', 'contiguous subarrays/substrings', 'sorted pairs only', 'trees'], a: 1, why: 'The window is a contiguous range.' },
    { q: 'Longest valid window: when do you record the length?', o: ['before adding', 'inside the shrink loop', 'after shrinking until valid', 'only at the end'], a: 2, why: 'After shrinking the window is valid.' },
    { q: 'Shortest valid window: record…', o: ['after the loop', 'inside “while valid”, before shrinking', 'before adding', 'never'], a: 1, why: 'Each valid window is a candidate; then try shorter.' },
    { q: 'For each right, the number of valid subarrays ending there is…', o: ['1', 'right − left + 1', 'k', 'left'], a: 1, why: 'Any start in [left, right] works.' },
    { q: 'Exactly k distinct =', o: ['atMost(k) + atMost(k−1)', 'atMost(k) − atMost(k−1)', 'atLeast(k)', 'k · n'], a: 1, why: 'Subtract those with fewer than k.' },
    { q: 'Sliding Window Maximum keeps a deque with values…', o: ['increasing', 'decreasing', 'random', 'sorted by index only'], a: 1, why: 'The front is the max; smaller older values are dropped.' },
  ],
  cheat: `<h3>Fixed (size k)</h3><p>add <code>a[r]</code> · if <code>r ≥ k</code> drop <code>a[r−k]</code> · if <code>r ≥ k−1</code> record</p>
  <h3>Longest valid</h3><p><code>add(a[r]); while (invalid) remove(a[l++]); best = max(best, r−l+1)</code></p>
  <h3>Shortest valid</h3><p><code>add(a[r]); while (valid) { best = min(best, r−l+1); remove(a[l++]) }</code></p>
  <h3>Count</h3><p><code>count += r − l + 1</code> · exactly k = atMost(k) − atMost(k−1)</p>
  <h3>State</h3><p>sum · zeros · Map counts (delete at 0) · 26-array + matches · need/missing · monotonic deque</p>
  <h3>Don’t slide when</h3><ul><li>sums with negatives</li><li>“equals k” on non-monotone measures → prefix sums + map</li></ul>`,
};
