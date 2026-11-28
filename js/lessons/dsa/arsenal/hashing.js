// Arsenal 2 — Hashing: how hash tables work, Map/Set/dict, seen-before, counting, grouping, last-seen index, prefix-sum maps, sets for sequences, composite keys, internals and traps.
import { n, e, f, z, arr, code3 } from '../../../engine/build.js';

const note = (id, x, y, text) => n(id, x, y, text, { kind: 'note', icon: false });
const C = (id, x, y, label, o = {}) => n(id, x, y, label, { kind: 'cell', mono: true, ...o });
const K = (id, x, y, label, o = {}) => n(id, x, y, label, { kind: 'code', mono: true, ...o });

export const steps = [
  // 1 ─────────────────────────────────────────────────────────────
  {
    short: 'How hashing works', title: 'A hash table: turn a key into a bucket number, jump straight there', tag: 'internals',
    scene: { nodes: [
      K('k1', 140, 80, '"tea"'), K('k2', 140, 200, '"jam"'), K('k3', 140, 320, '"egg"'),
      K('h', 400, 200, 'hash(key) % 8', { sub: 'a number → bucket' }),
      ...['0', '1', '2 · "tea" → "egg"', '3', '4 · "jam"', '5', '6', '7'].map((label, i) => C(`b${i}`, 780, 34 + i * 46, label, { w: 250, h: 36, state: i === 2 ? 'warn' : i === 4 ? 'ok' : undefined })),
      note('col', 400, 380, '"tea" and "egg" share bucket 2 = collision → short list')],
      edges: [e('k1', 'h'), e('k2', 'h'), e('k3', 'h'), e('h', 'b2'), e('h', 'b4')], flows: [f('k2>h', '', { kind: 'code', every: 2.4 }), f('h>b4', '', { kind: 'code', every: 2.4 })], h: 420 },
    facts: [['get / set / has', 'O(1) on average'], ['worst case', 'O(n) if everything collides'], ['order', 'JS Map & Python dict keep insertion order'], ['cost', 'extra memory per entry']],
    body: [
      'An array finds item i instantly because it computes where i lives. A **[[hash-map|hash table]]** does the same for **any key**: a **hash function** turns the key (a string, a number, a tuple) into a big number, and `% bucketCount` picks a slot. Looking up, inserting and deleting then take **O(1) on average** — no scanning.',
      'Two different keys can land in the same bucket — a **collision**. Tables keep a short list (chaining) or probe the next free slot (open addressing). When the table gets full, it **resizes** (doubles and re-inserts everything) — an occasional O(n) step that averages out to O(1) per insert (*amortized*).',
      'Why this matters for problem solving: whenever brute force does “**search the array for x**” inside a loop (O(n) each time), replacing that search with a hash lookup turns O(n²) into **O(n)**. That single move solves a huge share of interview problems.',
    ],
    code: code3({
      js: `
// a tiny hash table with chaining — to see the idea (use Map in real code)
class HashTable {
  constructor(size = 8) { this.buckets = Array.from({ length: size }, () => []); }
  hash(key) { let h = 0; for (const ch of String(key)) h = (h * 31 + ch.charCodeAt(0)) >>> 0; return h % this.buckets.length; }
  set(key, value) {
    const b = this.buckets[this.hash(key)];
    const hit = b.find((pair) => pair[0] === key);
    hit ? (hit[1] = value) : b.push([key, value]);
  }
  get(key) { return this.buckets[this.hash(key)].find((pair) => pair[0] === key)?.[1]; }
}
const t = new HashTable();
t.set('tea', 2); t.set('jam', 4); t.set('tea', 3);
console.log(t.get('tea'), t.get('jam'), t.get('egg'));   // 3 4 undefined`,
      ts: `
// how much faster is a Set lookup than array.includes?
const ids: number[] = Array.from({ length: 20000 }, (_, i) => i);
const set = new Set<number>(ids);
let a = 0, b = 0;
const t0 = performance.now(); for (let i = 0; i < 20000; i++) if (ids.includes(i)) a++; const arrMs = performance.now() - t0;
const t1 = performance.now(); for (let i = 0; i < 20000; i++) if (set.has(i)) b++; const setMs = performance.now() - t1;
console.log(a === b, setMs < arrMs);   // true true`,
      py: `
print(hash("tea") % 8 in range(8), hash(42), hash((1, 2)) == hash((1, 2)))   # True 42 True
try:
    hash([1, 2])
except TypeError as e:
    print("unhashable:", e)   # unhashable: unhashable type: 'list'`,
    }, { file: 'hashTable' }),
  },
  // 2 ─────────────────────────────────────────────────────────────
  {
    short: 'Map, Set, dict', title: 'The tools: Map, Set and objects in JS · dict, set, Counter, defaultdict in Python', tag: 'code',
    scene: { zones: [z('js', 40, 40, 420, 340, 'JavaScript / TypeScript', 'build'), z('py', 500, 40, 420, 340, 'Python', 'cache')], nodes: [
      K('m', 250, 110, 'new Map()', { sub: 'any key, ordered, .size' }), K('s', 250, 200, 'new Set()', { sub: 'unique values' }), K('o', 250, 290, '{ } object', { sub: 'string keys only' }),
      K('d', 710, 110, 'dict / {}', { sub: 'hashable keys, ordered' }), K('ps', 710, 200, 'set()', { sub: '& | - set algebra' }), K('c', 710, 290, 'Counter · defaultdict', { sub: 'counting, grouping' })], edges: [], flows: [], h: 410 },
    facts: [['JS keys', 'Map: any value · object: strings'], ['Py keys', 'hashable: str, int, tuple, frozenset'], ['default value', 'map.get(k) ?? 0 · dict.get(k, 0)'], ['set algebra', 'Py & | - ^ · JS 2025: union, intersection…']],
    body: [
      'JavaScript: **`Map`** accepts any key (numbers stay numbers, objects by identity), remembers insertion order, has `.size`, and is optimised for frequent adds/deletes — use it for algorithm work. **`Set`** stores unique values. Plain objects work for string keys but turn every key into a string and carry prototype keys like `toString`. Newer engines (2024+) add `Set.prototype.union`, `intersection`, `difference`, and `Map.groupBy` / `Object.groupBy`.',
      'Python: **`dict`** and **`set`** are built in, ordered (dict since 3.7), and very fast. Keys must be **hashable** (immutable): strings, numbers, tuples, frozensets — not lists or dicts. `collections.Counter` counts, `defaultdict(list)` groups without “if key not in” checks, and sets support `&`, `|`, `-`, `^`.',
      'Default values are the everyday idiom: JS `map.set(k, (map.get(k) ?? 0) + 1)`, Python `d[k] = d.get(k, 0) + 1` or a `Counter`.',
    ],
    code: code3({
      js: `
const m = new Map([[1, 'one']]);
m.set('1', 'string one');
console.log(m.get(1), m.get('1'), m.size);   // one string one 2

const obj = {};
obj[1] = 'one'; obj['1'] = 'string one';
console.log(Object.keys(obj));                // [ '1' ]  — keys became the same string

const a = new Set([1, 2, 3]), b = new Set([2, 3, 4]);
console.log([...a].filter((x) => b.has(x)), [...new Set([...a, ...b])]);   // [ 2, 3 ] [ 1, 2, 3, 4 ]

const byLen = Map.groupBy(['tea', 'jam', 'bread'], (w) => w.length);
console.log(byLen);   // Map(2) { 3 => [ 'tea', 'jam' ], 5 => [ 'bread' ] }`,
      ts: `
// typed counting and grouping helpers
const countBy = <T, K>(xs: T[], key: (x: T) => K): Map<K, number> => {
  const m = new Map<K, number>();
  for (const x of xs) m.set(key(x), (m.get(key(x)) ?? 0) + 1);
  return m;
};
console.log(countBy(['apple', 'avocado', 'banana'], (w) => w[0]));   // Map(2) { 'a' => 2, 'b' => 1 }`,
      py: `
from collections import Counter, defaultdict

a, b = {1, 2, 3}, {2, 3, 4}
print(a & b, a | b, a - b, a ^ b)          # {2, 3} {1, 2, 3, 4} {1} {1, 4}

groups = defaultdict(list)
for w in ["tea", "jam", "bread"]:
    groups[len(w)].append(w)
print(dict(groups), Counter("banana").most_common(2))   # {3: ['tea', 'jam'], 5: ['bread']} [('a', 3), ('n', 2)]`,
    }, { file: 'mapsSets' }),
  },
  // 3 ─────────────────────────────────────────────────────────────
  {
    short: 'Seen before', title: 'Pattern A — “have I seen what I need?”: complements and duplicates', tag: 'concept',
    scene: { nodes: [
      ...arr([2, 7, 11, 15], { id: 'a', x: 220, y: 100, gap: 110, states: { 1: 'active' } }).nodes,
      C('seen', 360, 270, 'seen = { 2 → 0 }'), C('q', 660, 270, 'need 9 − 7 = 2 → found at 0', { state: 'ok' })],
      edges: [e('a1', 'q')], flows: [], h: 360 },
    facts: [['question', 'does target − x exist?'], ['store', 'value → index (or count)'], ['order', 'check first, then add'], ['cost', 'O(n) time, O(n) space']],
    body: [
      'Walk the array once and, for each element, ask the map whether the **partner** you need has already appeared: `target − x` for pair sums, `x − k` and `x + k` for pairs with difference k, `x` itself for duplicates. Then add the current element. Checking **before** adding stops an element from pairing with itself.',
      'What you store depends on the question: a **Set** if you only need “exists”, value → **index** if you must return positions, value → **count** if you count pairs.',
      'This is the idea behind Two Sum (LeetCode 1), Contains Duplicate, pairs with difference k, “jewels and stones”, and checking if a word’s reverse is in a dictionary.',
    ],
    code: code3({
      js: `
function twoSum(nums, target) {
  const indexOf = new Map();
  for (let i = 0; i < nums.length; i++) {
    const need = target - nums[i];
    if (indexOf.has(need)) return [indexOf.get(need), i];
    indexOf.set(nums[i], i);              // add AFTER checking
  }
  return [];
}
console.log(twoSum([2, 7, 11, 15], 9), twoSum([3, 3], 6));   // [ 0, 1 ] [ 0, 1 ]

// count pairs with difference k (k > 0)
function countDiffPairs(nums, k) {
  const count = new Map();
  let pairs = 0;
  for (const x of nums) {
    pairs += (count.get(x - k) ?? 0) + (count.get(x + k) ?? 0);
    count.set(x, (count.get(x) ?? 0) + 1);
  }
  return pairs;
}
console.log(countDiffPairs([1, 2, 2, 1], 1));   // 4`,
      ts: `
// "jewels and stones": how many stones are jewels?
const numJewelsInStones = (jewels: string, stones: string): number => {
  const j = new Set(jewels);
  return [...stones].filter((s) => j.has(s)).length;
};
console.log(numJewelsInStones('aA', 'aAAbbbb'));   // 3`,
      py: `
def two_sum(nums, target):
    index_of = {}
    for i, x in enumerate(nums):
        if target - x in index_of:
            return [index_of[target - x], i]
        index_of[x] = i
    return []

print(two_sum([2, 7, 11, 15], 9), two_sum([3, 2, 4], 6))   # [0, 1] [1, 2]`,
    }, { file: 'seenBefore' }),
  },
  // 4 ─────────────────────────────────────────────────────────────
  {
    short: 'Count & bucket', title: 'Pattern B — count, then answer: majority, top k, unique counts', tag: 'code',
    scene: { nodes: [
      C('c', 200, 110, '{ 1: 3, 2: 2, 3: 1 }', { sub: 'counts' }),
      ...arr(['', '[3]', '[2]', '[1]'], { id: 'bk', x: 520, y: 110, gap: 100 }).nodes,
      note('l', 670, 210, 'bucket[i] = values that appear i times'), C('top', 520, 320, 'top 2 = scan buckets from the end → [1, 2]', { state: 'ok' })],
      edges: [e('c', 'bk1')], flows: [], h: 380 },
    facts: [['count', 'Map / Counter in O(n)'], ['top k', 'sort counts O(n log n) · buckets O(n)'], ['unique counts', 'Set of the counts'], ['letters', 'array of 26 is faster']],
    body: [
      'Many problems become easy once you have the **counts**: “appears more than n/2 times”, “k most frequent”, “do all values appear a different number of times?”, “can you build word A from the letters of word B?”, “how many balloons can be formed?”. Count once (O(n)), then answer from the counts.',
      '**Top k by frequency** in O(n): make buckets indexed by frequency (`bucket[c]` = values seen c times) and walk from the highest bucket down until you have k values — no sorting. Sorting the counts (O(n log n)) or a heap (O(n log k)) also works.',
      'For a fixed small alphabet (lowercase letters), an **array of 26 counts** beats a Map: no hashing at all.',
    ],
    code: code3({
      js: `
function topKFrequent(nums, k) {
  const count = new Map();
  for (const x of nums) count.set(x, (count.get(x) ?? 0) + 1);
  const buckets = Array.from({ length: nums.length + 1 }, () => []);
  for (const [x, c] of count) buckets[c].push(x);
  const out = [];
  for (let c = buckets.length - 1; c > 0 && out.length < k; c--) out.push(...buckets[c]);
  return out.slice(0, k);
}
console.log(topKFrequent([1, 1, 1, 2, 2, 3], 2));   // [ 1, 2 ]

// how many times can "balloon" be built from text?
function maxBalloons(text) {
  const c = {};
  for (const ch of text) c[ch] = (c[ch] ?? 0) + 1;
  return Math.min(c.b ?? 0, c.a ?? 0, Math.floor((c.l ?? 0) / 2), Math.floor((c.o ?? 0) / 2), c.n ?? 0);
}
console.log(maxBalloons('loonbalxballpoon'));   // 2`,
      ts: `
// do all values occur a different number of times?
const uniqueOccurrences = (arr: number[]): boolean => {
  const c = new Map<number, number>();
  for (const x of arr) c.set(x, (c.get(x) ?? 0) + 1);
  return new Set(c.values()).size === c.size;
};
console.log(uniqueOccurrences([1, 2, 2, 1, 1, 3]), uniqueOccurrences([1, 2]));   // true false`,
      py: `
from collections import Counter

print(Counter([1, 1, 1, 2, 2, 3]).most_common(2))          # [(1, 3), (2, 2)]
need, have = Counter("balloon"), Counter("loonbalxballpoon")
print(min(have[ch] // need[ch] for ch in need))            # 2
print(not (Counter("aab") - Counter("ab")))                 # False  ("aab" needs more letters than "ab" has)`,
    }, { file: 'countAndBucket' }),
  },
  // 5 ─────────────────────────────────────────────────────────────
  {
    short: 'Group by signature', title: 'Pattern C — group by a signature key', tag: 'concept',
    scene: { nodes: [
      K('w1', 160, 70, '"eat"'), K('w2', 160, 150, '"tea"'), K('w3', 160, 230, '"tan"'), K('w4', 160, 310, '"nat"'),
      C('k1', 470, 110, 'key "aet"'), C('k2', 470, 270, 'key "ant"'),
      C('g1', 780, 110, '[eat, tea]', { state: 'ok' }), C('g2', 780, 270, '[tan, nat]', { state: 'ok' })],
      edges: [e('w1', 'k1'), e('w2', 'k1'), e('w3', 'k2'), e('w4', 'k2'), e('k1', 'g1'), e('k2', 'g2')], flows: [], h: 380 },
    facts: [['idea', 'equal things → equal key'], ['anagrams', 'sorted letters or 26 counts'], ['shifted strings', 'differences between letters'], ['cost', 'O(n · cost of key)']],
    body: [
      'To put “equivalent” items together, compute a **signature** that is identical for equivalent items and different otherwise, and use it as the map key: `groups[key].push(item)`. One pass, no pairwise comparisons.',
      'Signatures by problem: anagrams → sorted letters (`"eat"` → `"aet"`) or a 26-count string; strings that are shifts of each other (`abc`, `bcd`) → the gaps between letters; points on the same line through a point → the reduced slope; cells on the same diagonal → `r − c`; isomorphic words (`egg`, `add`) → the pattern of first occurrences (`0.1.1`).',
      'Keys must be hashable: in JS build a string (join with a separator that cannot appear in the data); in Python use a tuple.',
    ],
    code: code3({
      js: `
function groupAnagrams(words) {
  const groups = new Map();
  for (const w of words) {
    const key = [...w].sort().join('');
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key).push(w);
  }
  return [...groups.values()];
}
console.log(groupAnagrams(['eat', 'tea', 'tan', 'ate', 'nat', 'bat']));
// [ [ 'eat', 'tea', 'ate' ], [ 'tan', 'nat' ], [ 'bat' ] ]

// shifted strings: "abc", "bcd", "xyz" share the gap pattern 1,1
const shiftKey = (s) => [...s].slice(1).map((ch, i) => (ch.charCodeAt(0) - s.charCodeAt(i) + 26) % 26).join(',');
console.log(shiftKey('abc'), shiftKey('xyz'), shiftKey('az'), shiftKey('ba'));   // 1,1 1,1 25 25`,
      ts: `
// word pattern signature: "egg" → "0.1.1", "add" → "0.1.1"
const pattern = (s: string): string => { const first = new Map<string, number>(); return [...s].map((ch) => (first.has(ch) ? first.get(ch)! : (first.set(ch, first.size), first.size - 1))).join('.'); };
console.log(pattern('egg'), pattern('add'), pattern('foo') === pattern('bar'));   // 0.1.1 0.1.1 false`,
      py: `
from collections import defaultdict

def group_anagrams(words):
    groups = defaultdict(list)
    for w in words:
        groups[tuple(sorted(w))].append(w)
    return list(groups.values())

print(group_anagrams(["eat", "tea", "tan", "ate", "nat", "bat"]))
# [['eat', 'tea', 'ate'], ['tan', 'nat'], ['bat']]`,
    }, { file: 'groupBySignature' }),
  },
  // 6 ─────────────────────────────────────────────────────────────
  {
    short: 'Prefix sum + map', title: 'Pattern D — prefix sums in a map: count subarrays by their sum', tag: 'concept',
    scene: { nodes: [
      ...arr([1, 2, 3, -2, 2], { id: 'a', x: 220, y: 70, gap: 100 }).nodes,
      ...arr([0, 1, 3, 6, 4, 6], { id: 'p', x: 170, y: 190, gap: 100, showIdx: false, states: { 2: 'ok', 5: 'active' } }).nodes,
      note('lp', 60, 190, 'prefix'), note('nt', 470, 320, 'sum(i..j) = p[j+1] − p[i] = k  ⇔  p[i] = p[j+1] − k  → look it up!')], edges: [], flows: [], h: 380 },
    facts: [['subarray sum = k', 'count of (prefix − k) seen'], ['divisible by k', 'count of equal prefix % k'], ['equal 0s and 1s', '0 → −1, first index of each prefix'], ['seed', 'map {0: 1} or {0: −1}']],
    body: [
      'A subarray sum is a difference of two prefix sums: `sum(i..j) = prefix[j + 1] − prefix[i]`. So “**how many subarrays sum to k?**” becomes, at each position, “how many earlier prefixes equal `currentPrefix − k`?” — a hash-map lookup. One pass, O(n), and it works with negative numbers (where sliding windows fail).',
      'Variations change only the key: **divisible by k** → count earlier prefixes with the same `prefix % k` (normalise negatives); **longest subarray with sum k** → store the **first index** of each prefix; **equal number of 0s and 1s** → treat 0 as −1 and look for a repeated prefix (sum 0).',
      'Seed the map with prefix 0 before the loop (`{0: 1}` for counting, `{0: −1}` for lengths) so subarrays that start at index 0 are found.',
    ],
    code: code3({
      js: `
function subarraySum(nums, k) {
  const seen = new Map([[0, 1]]);
  let prefix = 0, count = 0;
  for (const x of nums) {
    prefix += x;
    count += seen.get(prefix - k) ?? 0;
    seen.set(prefix, (seen.get(prefix) ?? 0) + 1);
  }
  return count;
}
console.log(subarraySum([1, 2, 3, -2, 2], 3), subarraySum([1, 1, 1], 2));   // 4 2

// longest subarray with equal 0s and 1s
function findMaxLength(nums) {
  const first = new Map([[0, -1]]);
  let bal = 0, best = 0;
  nums.forEach((x, i) => {
    bal += x === 1 ? 1 : -1;
    if (first.has(bal)) best = Math.max(best, i - first.get(bal));
    else first.set(bal, i);
  });
  return best;
}
console.log(findMaxLength([0, 1, 1, 0, 1, 1, 1, 0]));   // 4`,
      ts: `
// count subarrays whose sum is divisible by k (works with negatives)
function subarraysDivByK(nums: number[], k: number): number {
  const seen = new Map<number, number>([[0, 1]]);
  let prefix = 0, count = 0;
  for (const x of nums) {
    prefix = (((prefix + x) % k) + k) % k;      // normalise to 0..k-1
    count += seen.get(prefix) ?? 0;
    seen.set(prefix, (seen.get(prefix) ?? 0) + 1);
  }
  return count;
}
console.log(subarraysDivByK([4, 5, 0, -2, -3, 1], 5));   // 7`,
      py: `
from collections import defaultdict

def subarray_sum(nums, k):
    seen = defaultdict(int, {0: 1})
    prefix = count = 0
    for x in nums:
        prefix += x
        count += seen[prefix - k]
        seen[prefix] += 1
    return count

print(subarray_sum([1, 2, 3, -2, 2], 3), subarray_sum([1, -1, 0], 0))   # 4 3`,
    }, { file: 'prefixMap' }),
  },
  // 7 ─────────────────────────────────────────────────────────────
  {
    short: 'Set for sequences', title: 'Pattern E — a set as an O(1) “is it there?”: longest consecutive run', tag: 'code',
    scene: { nodes: [
      ...arr([100, 4, 200, 1, 3, 2], { id: 'a', x: 200, y: 90, gap: 100, states: { 3: 'ok' } }).nodes,
      C('s', 260, 260, '1 has no 0 → start'), C('r', 620, 260, '1 → 2 → 3 → 4 : length 4', { state: 'ok' }),
      note('nt', 460, 350, 'only count up from numbers whose predecessor is missing')], edges: [e('s', 'r')], flows: [], h: 400 },
    facts: [['membership', 'set.has(x) in O(1)'], ['start of a run', 'x − 1 not in the set'], ['each number', 'visited at most twice'], ['total', 'O(n) without sorting']],
    body: [
      '**Longest consecutive sequence** (LeetCode 128): the obvious solution sorts (O(n log n)). With a Set you can do O(n): put all numbers in a set; a number **starts** a run only if `x − 1` is **not** in the set; from each start, count up while `x + 1` is present.',
      'Why is that O(n) and not O(n²)? The inner `while` only runs from run starts, so every number is stepped over once in total. Without the “is it a start?” check, a long run would be re-counted from each of its members — quadratic.',
      'Sets also give O(1) answers to: “is this word in the dictionary?”, “has this state been visited?” (graph search, cycle detection — see the Happy Number problem), and “which numbers 1..n are missing?”.',
    ],
    code: code3({
      js: `
function longestConsecutive(nums) {
  const set = new Set(nums);
  let best = 0;
  for (const x of set) {
    if (set.has(x - 1)) continue;          // not the start of a run
    let len = 1;
    while (set.has(x + len)) len++;
    best = Math.max(best, len);
  }
  return best;
}
console.log(longestConsecutive([100, 4, 200, 1, 3, 2]), longestConsecutive([0, 3, 7, 2, 5, 8, 4, 6, 0, 1]));   // 4 9`,
      ts: `
// missing numbers from 1..n
const findMissing = (nums: number[], n: number): number[] => {
  const have = new Set(nums);
  return Array.from({ length: n }, (_, i) => i + 1).filter((x) => !have.has(x));
};
console.log(findMissing([4, 3, 2, 7, 8, 2, 3, 1], 8));   // [ 5, 6 ]`,
      py: `
def longest_consecutive(nums):
    s, best = set(nums), 0
    for x in s:
        if x - 1 not in s:
            length = 1
            while x + length in s:
                length += 1
            best = max(best, length)
    return best

print(longest_consecutive([100, 4, 200, 1, 3, 2]))   # 4`,
    }, { file: 'longestConsecutive' }),
  },
  // 8 ─────────────────────────────────────────────────────────────
  {
    short: 'Composite keys', title: 'Keys made of several parts: tuples, strings and encoded numbers', tag: 'code',
    scene: { nodes: [
      C('rc', 180, 110, '(row 4, col 7)'), K('js', 520, 60, 'JS: "4,7" or 4 * COLS + 7'), K('py', 520, 160, 'Python: (4, 7) tuple'),
      C('sud', 300, 300, 'Sudoku: "r4:5" · "c7:5" · "b5:5"', { sub: 'one set, three facts per digit' })], edges: [e('rc', 'js'), e('rc', 'py')], flows: [], h: 380 },
    facts: [['JS Map key', 'objects compare by identity ✗'], ['JS fix', 'string `${r},${c}` or r*C + c'], ['Python', 'tuple keys work directly'], ['use', 'grids, pairs, states']],
    body: [
      'Often the key is **several values**: a grid cell `(row, col)`, a pair `(a, b)`, a state `(position, keysHeld)`. Python tuples are hashable, so `visited.add((r, c))` just works.',
      'In JavaScript, `new Set().add([4, 7]).has([4, 7])` is **false** — arrays are compared by identity. Encode the parts into one primitive: a string `` `${r},${c}` `` (simple, a bit slower) or a number `r * COLS + c` (fast, needs a known width). For unordered pairs, sort the parts first so `(a, b)` and `(b, a)` share a key.',
      'A neat use: **Valid Sudoku** — one set storing strings like `"row 4 has 5"`, `"col 7 has 5"`, `"box 5 has 5"`; if any insert finds the string already present, the board is invalid.',
    ],
    code: code3({
      js: `
const s = new Set();
s.add([4, 7]);
console.log(s.has([4, 7]));            // false — different array objects

const visited = new Set(['4,7']);
console.log(visited.has(\`\${4},\${7}\`));   // true

function isValidSudoku(board) {
  const seen = new Set();
  for (let r = 0; r < 9; r++) for (let c = 0; c < 9; c++) {
    const d = board[r][c];
    if (d === '.') continue;
    const box = Math.floor(r / 3) * 3 + Math.floor(c / 3);
    for (const key of [\`r\${r}:\${d}\`, \`c\${c}:\${d}\`, \`b\${box}:\${d}\`]) {
      if (seen.has(key)) return false;
      seen.add(key);
    }
  }
  return true;
}
const row = (s) => s.split('');
const board = ['53..7....', '6..195...', '.98....6.', '8...6...3', '4..8.3..1', '7...2...6', '.6....28.', '...419..5', '....8..79'].map(row);
console.log(isValidSudoku(board));   // true`,
      ts: `
// numeric encoding of a cell — fastest when the width is known
const COLS = 1000;
const encode = (r: number, c: number): number => r * COLS + c;
const decode = (k: number): [number, number] => [Math.floor(k / COLS), k % COLS];
console.log(encode(4, 7), decode(4007));   // 4007 [ 4, 7 ]`,
      py: `
visited = {(4, 7)}
print((4, 7) in visited, frozenset({1, 2}) == frozenset({2, 1}))   # True True

pair_count = {}
for a, b in [(1, 2), (2, 1), (3, 4)]:
    key = tuple(sorted((a, b)))        # unordered pair
    pair_count[key] = pair_count.get(key, 0) + 1
print(pair_count)                        # {(1, 2): 2, (3, 4): 1}`,
    }, { file: 'compositeKeys' }),
  },
  // 9 ─────────────────────────────────────────────────────────────
  {
    short: 'Index as hash', title: 'When the values are 1..n: use the array itself as the hash table', tag: 'internals',
    scene: { nodes: [
      ...arr([3, 4, -1, 1], { id: 'a', x: 200, y: 90, gap: 110 }).nodes,
      ...arr([1, -1, 3, 4], { id: 'b', x: 200, y: 260, gap: 110, states: { 0: 'ok', 2: 'ok', 3: 'ok', 1: 'bad' } }).nodes,
      note('l', 720, 175, 'put value v at index v − 1 → first wrong slot = 2')], edges: [], flows: [], h: 380 },
    facts: [['condition', 'values in 1..n (or 0..n)'], ['trick', 'value v ↔ index v − 1'], ['marks', 'swap into place or negate'], ['cost', 'O(n) time, O(1) extra']],
    body: [
      'When the values are known to lie in **1..n**, the array’s own indexes can act as the hash table: value `v` belongs at index `v − 1`. That gives O(n) time with **O(1) extra memory** — the follow-up interviewers love after you present a Set solution.',
      '**First missing positive** (LeetCode 41, hard): swap each value in 1..n into its home position (`nums[v − 1]`); afterwards, the first index i with `nums[i] !== i + 1` gives the answer i + 1. **Find all duplicates** (442): for each v, negate `nums[|v| − 1]`; if it is already negative, v was seen before.',
      'These tricks modify the input. Mention it, and restore or copy if the caller needs the original.',
    ],
    code: code3({
      js: `
function firstMissingPositive(nums) {
  const n = nums.length;
  for (let i = 0; i < n; i++) {
    // keep swapping nums[i] into its home until it is out of range or already home
    while (nums[i] >= 1 && nums[i] <= n && nums[nums[i] - 1] !== nums[i]) {
      const v = nums[i];
      [nums[i], nums[v - 1]] = [nums[v - 1], v];
    }
  }
  for (let i = 0; i < n; i++) if (nums[i] !== i + 1) return i + 1;
  return n + 1;
}
console.log(firstMissingPositive([3, 4, -1, 1]), firstMissingPositive([7, 8, 9]), firstMissingPositive([1, 2, 0]));   // 2 1 3`,
      ts: `
// duplicates in 1..n by negating the "home" cell
function findDuplicates(nums: number[]): number[] {
  const a = [...nums], out: number[] = [];
  for (const x of a) {
    const i = Math.abs(x) - 1;
    if (a[i] < 0) out.push(i + 1); else a[i] = -a[i];
  }
  return out;
}
console.log(findDuplicates([4, 3, 2, 7, 8, 2, 3, 1]));   // [ 2, 3 ]`,
      py: `
def first_missing_positive(nums):
    n = len(nums)
    for i in range(n):
        while 1 <= nums[i] <= n and nums[nums[i] - 1] != nums[i]:
            v = nums[i]
            nums[i], nums[v - 1] = nums[v - 1], v
    return next((i + 1 for i in range(n) if nums[i] != i + 1), n + 1)

print(first_missing_positive([3, 4, -1, 1]))   # 2`,
    }, { file: 'indexAsHash' }),
  },
  // 10 ────────────────────────────────────────────────────────────
  {
    short: 'Costs & traps', title: 'When hashing is slow or wrong: worst cases, memory and key traps', tag: 'scenario',
    scene: { nodes: [
      C('t1', 220, 80, 'all keys collide → O(n) per lookup', { state: 'bad' }), C('t2', 680, 80, 'object keys → "[object Object]"', { state: 'bad' }),
      C('t3', 220, 190, 'mutable key changed after insert', { state: 'bad' }), C('t4', 680, 190, 'obj["constructor"] already exists', { state: 'bad' }),
      C('t5', 220, 300, '10⁷ entries → hundreds of MB', { state: 'warn' }), C('t6', 680, 300, 'NaN, −0 and "1" vs 1', { state: 'warn' })], edges: [], flows: [], h: 380 },
    facts: [['average', 'O(1)'], ['adversarial', 'O(n) — e.g. anti-hash tests on Codeforces'], ['memory', '~50–100 bytes per Map entry'], ['ordered needs', 'sort keys or use a tree map']],
    body: [
      '**Time:** O(1) is an *average*. If many keys share a bucket, operations degrade toward O(n). It rarely happens by accident, but contest problems sometimes include anti-hash tests; Python randomises string hashing per process for this reason. **Memory:** every Map/dict entry costs tens of bytes; ten million entries can exceed a 256 MB limit, while a counting array of 10⁷ ints is ~40 MB.',
      '**Key traps in JavaScript:** plain objects turn keys into strings (`obj[1]` and `obj["1"]` are the same; an object key becomes `"[object Object]"`) and inherit keys like `constructor` and `toString` — use `Map`, or `Object.create(null)`. Map compares objects and arrays by identity. `NaN` works as a Map key; `-0` and `0` are the same key.',
      '**Python:** lists and dicts are unhashable — use tuples/frozensets. Never mutate an object after using it as a key. And hash maps are **unordered by value**: if you need keys sorted or “next larger key”, sort once or use a sorted structure (bisect on a list, `sortedcontainers`, a balanced tree).',
    ],
    code: code3({
      js: `
const counts = {};
for (const w of ['constructor', 'tea']) counts[w] = (counts[w] || 0) + 1;
console.log(typeof counts.constructor, counts.tea);   // string 1   — 'constructor' started as a function!

const safe = new Map();
for (const w of ['constructor', 'tea']) safe.set(w, (safe.get(w) ?? 0) + 1);
console.log(safe.get('constructor'));                 // 1

const o = {};
o[{ id: 1 }] = 'a'; o[{ id: 2 }] = 'b';
console.log(Object.keys(o));                           // [ '[object Object]' ]

const m = new Map([[NaN, 'nan'], [0, 'zero']]);
console.log(m.get(NaN), m.get(-0));                    // nan zero`,
      ts: `
// null-prototype object: no inherited keys
const dict: Record<string, number> = Object.create(null);
dict['toString'] = 1;
console.log(dict['toString'], 'hasOwnProperty' in dict);   // 1 false`,
      py: `
key = (1, 2)
d = {key: "ok"}
try:
    d[[1, 2]] = "bad"
except TypeError as e:
    print(type(e).__name__)      # TypeError
print(d[(1, 2)], sorted({3: "c", 1: "a", 2: "b"}))   # ok [1, 2, 3]`,
    }, { file: 'hashTraps' }),
  },
  // 11 ────────────────────────────────────────────────────────────
  {
    short: 'Hashing sheet', title: 'The hashing cheat sheet: signals and templates', tag: 'internals',
    scene: { zones: [z('h', 40, 40, 880, 360, 'signal → hashing template', 'build')], nodes: [
      K('a', 250, 100, 'pair / complement → value→index map'), K('b', 700, 100, 'duplicates / visited → Set'),
      K('c', 250, 180, 'how many / most frequent → counts'), K('d', 700, 180, 'group equivalent → signature key'),
      K('e2', 250, 260, 'subarray sum / divisible → prefix map'), K('f2', 700, 260, 'consecutive values → set + run starts'),
      K('g', 250, 340, 'cells / pairs / states → composite key'), K('h2', 700, 340, 'values in 1..n → index as hash')], edges: [], flows: [], h: 420 },
    facts: [['default', 'Map / dict, Set / set'], ['counting', 'Counter · map.get(k) ?? 0'], ['grouping', 'defaultdict(list) · Map.groupBy'], ['complexity', 'O(n) time, O(n) space']],
    body: [
      `<table class="t"><tr><th>Signal</th><th>Store</th><th>Lookup per item</th><th>Example</th></tr>
<tr><td>find a partner / complement</td><td>value → index</td><td><code>target − x</code></td><td>Two Sum, pairs with diff k</td></tr>
<tr><td>seen before? visited?</td><td>Set</td><td><code>has(x)</code></td><td>duplicates, cycle detection</td></tr>
<tr><td>how many / most frequent</td><td>value → count</td><td>after counting</td><td>top k, majority, anagram check</td></tr>
<tr><td>group equivalent items</td><td>signature → list</td><td><code>key(x)</code></td><td>group anagrams, shifted strings</td></tr>
<tr><td>subarray sum / divisible / balanced</td><td>prefix → count or first index</td><td><code>prefix − k</code></td><td>subarray sum = k, 0/1 balance</td></tr>
<tr><td>consecutive values</td><td>Set</td><td><code>x − 1</code>, <code>x + 1</code></td><td>longest consecutive</td></tr>
<tr><td>several-part keys</td><td>tuple / encoded string</td><td><code>(r, c)</code></td><td>Sudoku, grid visited</td></tr>
<tr><td>values 1..n, O(1) memory</td><td>the array itself</td><td>index <code>v − 1</code></td><td>first missing positive</td></tr></table>`,
      'Hashing trades **memory for time**. If the follow-up asks for O(1) extra space, think of sorting + two pointers, the index-as-hash trick, or bit tricks (XOR). If it asks for keys in order, think of sorting or a balanced tree.',
      'The **Practice** tab has 12 hashing problems from easy to hard, including Longest Consecutive Sequence, 4Sum II, Contiguous Array, Subarrays Divisible by K, Valid Sudoku and First Missing Positive.',
    ],
    code: code3({
      js: `
// the four lines you will write most often
const xs = ['a', 'b', 'a'];
const count = new Map();
for (const x of xs) count.set(x, (count.get(x) ?? 0) + 1);        // counting
const groups = Map.groupBy(xs, (x) => x);                          // grouping
const seen = new Set(xs);                                          // membership
const firstIndex = new Map(); xs.forEach((x, i) => { if (!firstIndex.has(x)) firstIndex.set(x, i); });   // first index
console.log(count.get('a'), groups.get('a').length, seen.size, firstIndex.get('b'));   // 2 2 2 1`,
      ts: `
const freq = (s: string): Map<string, number> => [...s].reduce((m, ch) => m.set(ch, (m.get(ch) ?? 0) + 1), new Map<string, number>());
console.log(freq('aab').get('a'));   // 2`,
      py: `
from collections import Counter, defaultdict
xs = ["a", "b", "a"]
first = {}
for i, x in enumerate(xs):
    first.setdefault(x, i)
print(Counter(xs)["a"], len(set(xs)), first["b"])   # 2 2 1`,
    }, { file: 'hashingSheet' }),
  },
];
