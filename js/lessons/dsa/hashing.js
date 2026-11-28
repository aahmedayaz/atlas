import { steps } from './arsenal/hashing.js';
import practice from '../../practice/hashing.js';

export default {
  id: 'hashing',
  title: 'Hashing: maps and sets for instant lookups',
  level: 'Beginner → Advanced',
  minutes: 70,
  tags: ['Hashing', 'Hash map', 'Set', 'Counter', 'Prefix sum', 'Two Sum', 'Grouping', 'JavaScript', 'TypeScript', 'Python'],
  summary: 'How hash tables give O(1) average lookups and when they don’t; Map/Set/objects in JavaScript and dict/set/Counter/defaultdict in Python; and the eight hashing templates behind most interview problems — complement lookup, counting and bucket top-k, grouping by signature, prefix sums in a map, sets for consecutive runs, composite keys, and using the array itself as the hash table — with 12 practice problems from easy to hard.',
  learn: [
    'How hashing, buckets, collisions and resizing work',
    'Map vs object vs Set; dict, set, Counter and defaultdict',
    'Complement lookups: Two Sum and pairs with a difference',
    'Counting, top-k with buckets and unique counts',
    'Grouping by a signature key',
    'Prefix sums stored in a map for subarray questions',
    'Set-based O(n) sequence problems and composite keys',
    'Index-as-hash for O(1) memory, and the hashing traps',
  ],
  steps,
  practice,
  interview: [
    { lvl: 'J', q: 'Why is a hash-map lookup O(1) and when is it not?', a: ['A hash function maps the key to a bucket index directly, so no scanning is needed. It is O(1) on average; if many keys collide (bad hash, adversarial input) lookups degrade toward O(n). Resizing makes some inserts O(n), but the amortized cost stays O(1).'] },
    { lvl: 'J', q: 'Map or plain object in JavaScript?', a: ['Map for algorithms: any key type (numbers stay numbers), no inherited keys, `.size`, fast inserts/deletes, insertion order. Objects stringify keys and inherit `constructor`/`toString`; use them for fixed records or JSON.'] },
    { lvl: 'M', q: 'Count subarrays with sum k when numbers can be negative.', a: ['Prefix sums with a map of how many times each prefix has occurred (seeded {0: 1}). At each position add `count[prefix − k]`. O(n). A sliding window fails because with negatives the window sum is not monotonic.'] },
    { lvl: 'M', q: 'How do you find the k most frequent elements in better than O(n log n)?', a: ['Count in a map, then bucket by frequency (`bucket[c]` = values with count c, c ≤ n) and read buckets from high to low until k values are collected: O(n). Or a size-k min-heap: O(n log k).'] },
    { lvl: 'M', q: 'Longest consecutive sequence in O(n)?', a: ['Put the numbers in a Set; only from numbers x where x − 1 is absent, count x, x+1, … while present. Each number is stepped over once overall.'] },
    { lvl: 'S', q: 'Your hash-map solution uses too much memory. What are the options?', a: ['A counting array if keys are small integers; sort + two pointers for O(1) extra space; the index-as-hash trick when values are in 1..n; bitsets for dense boolean membership; or streaming/approximate structures (Bloom filter, count-min sketch) when exactness is not required.'] },
  ],
  history: {
    intro: 'Hashing is one of the oldest ideas in computer science — and still the default tool for fast lookup.',
    timeline: [
      { yr: '1953', title: 'Hans Peter Luhn', text: 'An IBM memo describes hashing with chaining to look up records quickly.', c: 'g' },
      { yr: '1957', title: 'Open addressing', text: 'W. Wesley Peterson describes probing for free slots instead of chaining.' },
      { yr: '1968–1973', title: 'Knuth', text: '“The Art of Computer Programming” analyses hashing’s average cost rigorously.' },
      { yr: '1979', title: 'Universal hashing', text: 'Carter and Wegman show how random hash families avoid bad worst cases.' },
      { yr: '2012', title: 'Hash flooding & SipHash', text: 'Attacks on predictable hashes lead Python and others to randomise string hashing.', c: 'g' },
      { yr: '2015–2018', title: 'Ordered dicts', text: 'ES2015 Map keeps insertion order; Python 3.7 guarantees dict order.' },
    ],
    alts: { cols: ['Need', 'Use', 'Avoid'], rows: [
      ['Membership test', 'Set / set', 'array.includes / x in list in a loop'],
      ['Counting', 'Map / Counter (or int array for small keys)', 'nested count() calls'],
      ['Keys in sorted order', 'sort once / tree map / bisect', 'sorting the map on every query'],
      ['O(1) extra memory', 'sorting + two pointers / index-as-hash', 'a map of everything'],
      ['Tuple keys in JS', 'string or numeric encoding', 'arrays as Map keys'],
    ] },
  },
  quiz: [
    { q: 'Average cost of Set.has / x in set?', o: ['O(log n)', 'O(1)', 'O(n)', 'O(n log n)'], a: 1, why: 'Direct bucket lookup.' },
    { q: 'In Two Sum, why check the map before inserting the current number?', o: ['speed', 'so a number does not pair with itself', 'to keep order', 'it doesn’t matter'], a: 1, why: 'target = 2x would otherwise match x with itself.' },
    { q: 'Subarray sum = k uses a map seeded with…', o: ['{}', '{0: 1}', '{k: 1}', '{0: 0}'], a: 1, why: 'The empty prefix lets subarrays starting at index 0 count.' },
    { q: '`new Set([[1, 2]]).has([1, 2])` in JS is…', o: ['true', 'false', 'error', 'undefined'], a: 1, why: 'Arrays compare by identity; encode as "1,2".' },
    { q: 'Which can be a Python dict key?', o: ['[1, 2]', '{1: 2}', '(1, 2)', '{1, 2}'], a: 2, why: 'Tuples are immutable and hashable.' },
    { q: 'Longest consecutive sequence avoids O(n²) by…', o: ['sorting', 'only counting from numbers whose predecessor is absent', 'binary search', 'a heap'], a: 1, why: 'Each run is counted once from its start.' },
  ],
  cheat: `<h3>Tools</h3><p>JS <code>Map</code> · <code>Set</code> · <code>Map.groupBy</code> · py <code>dict</code> · <code>set</code> · <code>Counter</code> · <code>defaultdict(list)</code></p>
  <h3>Idioms</h3><p><code>m.set(k, (m.get(k) ?? 0) + 1)</code> · <code>d[k] = d.get(k, 0) + 1</code> · <code>groups[key].push(x)</code></p>
  <h3>Templates</h3><ul><li>complement: <code>if (seen.has(t - x))</code> then add x</li><li>prefix map: <code>count += seen[prefix - k]</code>, seed {0:1}</li><li>first index: seed {0:-1}, keep earliest</li><li>run starts: <code>!set.has(x - 1)</code></li><li>signature: sorted letters / counts / gaps</li><li>index as hash: value v ↔ index v − 1</li></ul>
  <h3>Keys</h3><p>JS tuples → <code>\`\${r},\${c}\`</code> or <code>r*C+c</code> · py tuples · never mutable keys</p>
  <h3>Cost</h3><p>O(1) average · O(n) worst · memory heavy · not sorted</p>`,
};
