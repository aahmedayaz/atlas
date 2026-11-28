// Practice problems for "Object Manipulation": hash maps, counting, grouping and nested objects.
import { code3 } from '../engine/build.js';

export default [
  {
    title: 'Count characters', lvl: 'E', pattern: 'Frequency map',
    prompt: 'Return an object mapping each character of `s` to how many times it appears.',
    examples: [{ in: 's = "hello"', out: '{ h: 1, e: 1, l: 2, o: 1 }' }],
    hints: ['Start from an empty object and add 1 per character.'],
    approach: ['Loop over the characters; `count[ch] = (count[ch] ?? 0) + 1`. O(n) time, O(distinct characters) memory.'],
    code: code3({
      js: `
function charCount(s) {
  const count = {};
  for (const ch of s) count[ch] = (count[ch] ?? 0) + 1;
  return count;
}`,
      ts: `
function charCount(s: string): Record<string, number> {
  const count: Record<string, number> = {};
  for (const ch of s) count[ch] = (count[ch] ?? 0) + 1;
  return count;
}`,
      py: `
from collections import Counter

def char_count(s):
    count = {}
    for ch in s:
        count[ch] = count.get(ch, 0) + 1
    return count
# or: dict(Counter(s))`,
    }, { file: 'charCount' }),
    time: 'O(n)', space: 'O(k) distinct characters',
    test: { fn: 'charCount', starter: 'function charCount(s) {\n  \n}\n', cases: [[['hello'], { h: 1, e: 1, l: 2, o: 1 }], [[''], {}], [['aaa'], { a: 3 }], [['a b'], { a: 1, ' ': 1, b: 1 }]] },
  },
  {
    title: 'Valid anagram', lvl: 'E', pattern: 'Frequency map', source: 'LeetCode 242',
    prompt: 'Return `true` if `t` is an anagram of `s` (same letters, same counts, any order).',
    examples: [{ in: 's = "anagram", t = "nagaram"', out: 'true' }, { in: 's = "rat", t = "car"', out: 'false' }],
    hints: ['Different lengths → not an anagram.', 'Count letters of s up, letters of t down; every count must end at 0.'],
    approach: ['If lengths differ, return false. One map: +1 for each char of `s`, −1 for each char of `t`. If any count goes negative while processing `t`, return false. O(n) time. (Sorting both strings and comparing is O(n log n).)'],
    code: code3({
      js: `
function isAnagram(s, t) {
  if (s.length !== t.length) return false;
  const count = new Map();
  for (const ch of s) count.set(ch, (count.get(ch) ?? 0) + 1);
  for (const ch of t) {
    const c = count.get(ch) ?? 0;
    if (c === 0) return false;          // t has an extra ch
    count.set(ch, c - 1);
  }
  return true;
}`,
      ts: `
function isAnagram(s: string, t: string): boolean {
  return s.length === t.length && [...s].sort().join('') === [...t].sort().join('');   // O(n log n)
}`,
      py: `
from collections import Counter

def is_anagram(s, t):
    return Counter(s) == Counter(t)`,
    }, { file: 'isAnagram' }),
    time: 'O(n)', space: 'O(k)',
    test: { fn: 'isAnagram', starter: 'function isAnagram(s, t) {\n  \n}\n', cases: [[['anagram', 'nagaram'], true], [['rat', 'car'], false], [['a', 'ab'], false], [['', ''], true], [['aacc', 'ccac'], false]] },
  },
  {
    title: 'First unique character', lvl: 'E', pattern: 'Two passes with a count map', source: 'LeetCode 387',
    prompt: 'Return the index of the first character in `s` that appears exactly once, or −1.',
    examples: [{ in: 's = "leetcode"', out: '0' }, { in: 's = "loveleetcode"', out: '2' }, { in: 's = "aabb"', out: '-1' }],
    hints: ['First pass: count. Second pass: find the first count of 1.'],
    approach: ['Pass 1 counts every character. Pass 2 walks the string again in order and returns the first index whose character has count 1. Two O(n) passes.'],
    code: code3({
      js: `
function firstUniqChar(s) {
  const count = {};
  for (const ch of s) count[ch] = (count[ch] ?? 0) + 1;
  for (let i = 0; i < s.length; i++) if (count[s[i]] === 1) return i;
  return -1;
}`,
      ts: `
function firstUniqChar(s: string): number {
  const count = new Map<string, number>();
  for (const ch of s) count.set(ch, (count.get(ch) ?? 0) + 1);
  return [...s].findIndex((ch) => count.get(ch) === 1);
}`,
      py: `
from collections import Counter

def first_uniq_char(s):
    count = Counter(s)
    for i, ch in enumerate(s):
        if count[ch] == 1:
            return i
    return -1`,
    }, { file: 'firstUniqChar' }),
    time: 'O(n)', space: 'O(k)',
    test: { fn: 'firstUniqChar', starter: 'function firstUniqChar(s) {\n  \n}\n', cases: [[['leetcode'], 0], [['loveleetcode'], 2], [['aabb'], -1], [['z'], 0], [['abcabd'], 2]] },
  },
  {
    title: 'Ransom note', lvl: 'E', pattern: 'Frequency map', source: 'LeetCode 383',
    prompt: 'Can `ransomNote` be built from the letters in `magazine`? Each magazine letter can be used once.',
    examples: [{ in: 'ransomNote = "aa", magazine = "aab"', out: 'true' }, { in: 'ransomNote = "aa", magazine = "ab"', out: 'false' }],
    hints: ['Count what the magazine offers, then spend it.'],
    approach: ['Count magazine letters. For each note letter, if its count is 0 return false, otherwise decrement. O(m + n).'],
    code: code3({
      js: `
function canConstruct(ransomNote, magazine) {
  const have = {};
  for (const ch of magazine) have[ch] = (have[ch] ?? 0) + 1;
  for (const ch of ransomNote) {
    if (!have[ch]) return false;
    have[ch]--;
  }
  return true;
}`,
      ts: `
function canConstruct(note: string, magazine: string): boolean {
  const have = new Map<string, number>();
  for (const ch of magazine) have.set(ch, (have.get(ch) ?? 0) + 1);
  for (const ch of note) {
    const c = have.get(ch) ?? 0;
    if (c === 0) return false;
    have.set(ch, c - 1);
  }
  return true;
}`,
      py: `
from collections import Counter

def can_construct(ransom_note, magazine):
    return not (Counter(ransom_note) - Counter(magazine))   # leftover need → False`,
    }, { file: 'canConstruct' }),
    time: 'O(m + n)', space: 'O(k)',
    test: { fn: 'canConstruct', starter: 'function canConstruct(ransomNote, magazine) {\n  \n}\n', cases: [[['a', 'b'], false], [['aa', 'ab'], false], [['aa', 'aab'], true], [['', 'x'], true]] },
  },
  {
    title: 'Invert an object', lvl: 'E', pattern: 'Transform entries',
    prompt: 'Return a new object whose keys are the values of `obj` and whose values are **arrays of the original keys** (several keys may share a value). Keep original key order inside each array.',
    examples: [{ in: 'obj = { a: 1, b: 2, c: 1 }', out: '{ "1": ["a", "c"], "2": ["b"] }' }],
    hints: ['Group by value.'],
    approach: ['For each `[key, value]`, push `key` into `out[value]` (creating the array if missing). O(n).'],
    code: code3({
      js: `
function invert(obj) {
  const out = {};
  for (const [k, v] of Object.entries(obj)) (out[v] ??= []).push(k);
  return out;
}`,
      ts: `
function invert(obj: Record<string, PropertyKey>): Record<string, string[]> {
  const out: Record<string, string[]> = {};
  for (const [k, v] of Object.entries(obj)) (out[String(v)] ??= []).push(k);
  return out;
}`,
      py: `
from collections import defaultdict

def invert(obj):
    out = defaultdict(list)
    for k, v in obj.items():
        out[str(v)].append(k)
    return dict(out)`,
    }, { file: 'invert' }),
    time: 'O(n)', space: 'O(n)',
    test: { fn: 'invert', starter: 'function invert(obj) {\n  \n}\n', cases: [[[{ a: 1, b: 2, c: 1 }], { 1: ['a', 'c'], 2: ['b'] }], [[{}], {}], [[{ x: 'y' }], { y: ['x'] }]] },
  },
  {
    title: 'Isomorphic strings', lvl: 'E', pattern: 'Two-way mapping', source: 'LeetCode 205',
    prompt: 'Two strings are isomorphic if the characters of `s` can be replaced to get `t`, consistently, and no two characters map to the same character.',
    examples: [{ in: 's = "egg", t = "add"', out: 'true' }, { in: 's = "foo", t = "bar"', out: 'false' }, { in: 's = "badc", t = "baba"', out: 'false', why: 'b→b and d→b collide' }],
    hints: ['One map is not enough — you need s→t AND t→s.'],
    approach: ['Keep two maps. For each position, if `s[i]` is already mapped it must map to `t[i]`, and if `t[i]` is already mapped back it must map to `s[i]`. Otherwise record both directions. O(n).'],
    code: code3({
      js: `
function isIsomorphic(s, t) {
  const st = new Map(), ts = new Map();
  for (let i = 0; i < s.length; i++) {
    const a = s[i], b = t[i];
    if ((st.has(a) && st.get(a) !== b) || (ts.has(b) && ts.get(b) !== a)) return false;
    st.set(a, b); ts.set(b, a);
  }
  return true;
}`,
      ts: `
function isIsomorphic(s: string, t: string): boolean {
  // same "first seen at" pattern ⇔ isomorphic
  const sig = (x: string) => [...x].map((ch) => x.indexOf(ch)).join(',');
  return sig(s) === sig(t);   // O(n²) because of indexOf — fine for short strings
}`,
      py: `
def is_isomorphic(s, t):
    st, ts = {}, {}
    for a, b in zip(s, t):
        if st.setdefault(a, b) != b or ts.setdefault(b, a) != a:
            return False
    return True`,
    }, { file: 'isIsomorphic' }),
    time: 'O(n)', space: 'O(k)',
    test: { fn: 'isIsomorphic', starter: 'function isIsomorphic(s, t) {\n  \n}\n', cases: [[['egg', 'add'], true], [['foo', 'bar'], false], [['paper', 'title'], true], [['badc', 'baba'], false], [['a', 'a'], true]] },
  },
  {
    title: 'Word pattern', lvl: 'E', pattern: 'Two-way mapping', source: 'LeetCode 290',
    prompt: 'Does the space-separated string `s` follow `pattern`? Each letter maps to exactly one word and each word to exactly one letter.',
    examples: [{ in: 'pattern = "abba", s = "dog cat cat dog"', out: 'true' }, { in: 'pattern = "abba", s = "dog dog dog dog"', out: 'false' }],
    hints: ['Split the string first. Different counts → false.', 'Same two-map trick as isomorphic strings.'],
    approach: ['Split `s` into words; if the count differs from the pattern length return false. Then apply the letter↔word two-map check. O(n).'],
    code: code3({
      js: `
function wordPattern(pattern, s) {
  const words = s.split(' ');
  if (words.length !== pattern.length) return false;
  const pw = new Map(), wp = new Map();
  for (let i = 0; i < words.length; i++) {
    const p = pattern[i], w = words[i];
    if ((pw.has(p) && pw.get(p) !== w) || (wp.has(w) && wp.get(w) !== p)) return false;
    pw.set(p, w); wp.set(w, p);
  }
  return true;
}`,
      ts: `
function wordPattern(pattern: string, s: string): boolean {
  const words = s.split(' ');
  if (words.length !== pattern.length) return false;
  const pw = new Map<string, string>(), wp = new Map<string, string>();
  return words.every((w, i) => {
    const p = pattern[i];
    if ((pw.get(p) ?? w) !== w || (wp.get(w) ?? p) !== p) return false;
    pw.set(p, w); wp.set(w, p);
    return true;
  });
}`,
      py: `
def word_pattern(pattern, s):
    words = s.split()
    if len(words) != len(pattern):
        return False
    return len(set(pattern)) == len(set(words)) == len(set(zip(pattern, words)))`,
    }, { file: 'wordPattern' }),
    time: 'O(n)', space: 'O(n)',
    test: { fn: 'wordPattern', starter: 'function wordPattern(pattern, s) {\n  \n}\n', cases: [[['abba', 'dog cat cat dog'], true], [['abba', 'dog cat cat fish'], false], [['aaaa', 'dog cat cat dog'], false], [['abba', 'dog dog dog dog'], false], [['abc', 'x y'], false]] },
  },
  {
    title: 'Group anagrams', lvl: 'M', pattern: 'Group by canonical key', source: 'LeetCode 49',
    prompt: 'Group the words that are anagrams of each other. Any order of groups and of words within a group is accepted.',
    examples: [{ in: 'strs = ["eat","tea","tan","ate","nat","bat"]', out: '[["bat"],["nat","tan"],["ate","eat","tea"]]' }],
    hints: ['What do all anagrams have in common once you sort their letters?'],
    approach: ['Map from the sorted letters (canonical key) to a list of words. Return the map’s values. O(n · k log k); with a 26-count key, O(n · k).'],
    code: code3({
      js: `
function groupAnagrams(strs) {
  const g = new Map();
  for (const w of strs) {
    const key = [...w].sort().join('');
    g.has(key) ? g.get(key).push(w) : g.set(key, [w]);
  }
  return [...g.values()];
}`,
      ts: `
function groupAnagrams(strs: string[]): string[][] {
  const g: Record<string, string[]> = {};
  for (const w of strs) (g[[...w].sort().join('')] ??= []).push(w);
  return Object.values(g);
}`,
      py: `
from collections import defaultdict

def group_anagrams(strs):
    g = defaultdict(list)
    for w in strs:
        g["".join(sorted(w))].append(w)
    return list(g.values())`,
    }, { file: 'groupAnagrams' }),
    time: 'O(n · k log k)', space: 'O(n · k)',
    test: { fn: 'groupAnagrams', anyOrder: 'deep', starter: 'function groupAnagrams(strs) {\n  \n}\n', cases: [[[['eat', 'tea', 'tan', 'ate', 'nat', 'bat']], [['bat'], ['nat', 'tan'], ['ate', 'eat', 'tea']]], [[['']], [['']]], [[['a']], [['a']]], [[['ab', 'ba', 'abc']], [['ab', 'ba'], ['abc']]]] },
  },
  {
    title: 'Top K frequent elements', lvl: 'M', pattern: 'Count + bucket sort', source: 'LeetCode 347',
    prompt: 'Return the `k` most frequent values (any order). The answer is unique.',
    examples: [{ in: 'nums = [1,1,1,2,2,3], k = 2', out: '[1, 2]' }],
    hints: ['Count first.', 'Sorting the counts is O(n log n). Can you put values into buckets by frequency instead?'],
    approach: ['Count with a map. Make `buckets[f]` = values that appear exactly f times (f ≤ n). Walk buckets from high to low and collect until you have k. O(n) time, O(n) memory. Sorting entries by count (O(n log n)) or a size-k heap (O(n log k)) also work.'],
    code: code3({
      js: `
function topKFrequent(nums, k) {
  const count = new Map();
  for (const x of nums) count.set(x, (count.get(x) ?? 0) + 1);
  const buckets = Array.from({ length: nums.length + 1 }, () => []);
  for (const [x, c] of count) buckets[c].push(x);
  const out = [];
  for (let f = buckets.length - 1; f > 0 && out.length < k; f--) out.push(...buckets[f]);
  return out.slice(0, k);
}`,
      ts: `
function topKFrequent(nums: number[], k: number): number[] {
  const count = new Map<number, number>();
  for (const x of nums) count.set(x, (count.get(x) ?? 0) + 1);
  return [...count].sort((a, b) => b[1] - a[1]).slice(0, k).map(([x]) => x);   // O(n log n)
}`,
      py: `
from collections import Counter

def top_k_frequent(nums, k):
    return [x for x, _ in Counter(nums).most_common(k)]`,
    }, { file: 'topKFrequent' }),
    time: 'O(n)', space: 'O(n)',
    test: { fn: 'topKFrequent', anyOrder: true, starter: 'function topKFrequent(nums, k) {\n  \n}\n', cases: [[[[1, 1, 1, 2, 2, 3], 2], [1, 2]], [[[1], 1], [1]], [[[4, 4, 5, 5, 5, 6], 1], [5]], [[[-1, -1, 2, 2, 3], 2], [-1, 2]]] },
  },
  {
    title: 'Subarray sum equals K', lvl: 'M', pattern: 'Prefix sum + hash map', source: 'LeetCode 560',
    prompt: 'Return how many contiguous sub-arrays of `nums` sum to `k`. Numbers may be negative.',
    examples: [{ in: 'nums = [1,1,1], k = 2', out: '2' }, { in: 'nums = [1,2,3], k = 3', out: '2', why: '[1,2] and [3]' }],
    hints: ['sum(i..j) = prefix[j+1] − prefix[i].', 'While walking, how many earlier prefixes equal `currentPrefix − k`?'],
    approach: ['Keep a running prefix sum and a map `prefixCount` (how many times each prefix value has appeared, starting with `{0: 1}`). At each step, every earlier prefix equal to `prefix − k` starts a sub-array ending here that sums to k, so add `prefixCount[prefix − k]`. Then record the current prefix. O(n) — the sliding window does not work because of negatives.'],
    dry: [['', 'prefix 1: need -1 → 0 · map {0:1, 1:1}'], ['ok', 'prefix 2: need 0 → +1 · map {0:1,1:1,2:1}'], ['ok', 'prefix 3: need 1 → +1 → total 2']],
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
}`,
      ts: `
function subarraySum(nums: number[], k: number): number {
  const seen: Record<number, number> = { 0: 1 };
  let prefix = 0, count = 0;
  for (const x of nums) {
    prefix += x;
    count += seen[prefix - k] ?? 0;
    seen[prefix] = (seen[prefix] ?? 0) + 1;
  }
  return count;
}`,
      py: `
from collections import defaultdict

def subarray_sum(nums, k):
    seen = defaultdict(int)
    seen[0] = 1
    prefix = count = 0
    for x in nums:
        prefix += x
        count += seen[prefix - k]
        seen[prefix] += 1
    return count`,
    }, { file: 'subarraySum' }),
    time: 'O(n)', space: 'O(n)',
    test: { fn: 'subarraySum', starter: 'function subarraySum(nums, k) {\n  \n}\n', cases: [[[[1, 1, 1], 2], 2], [[[1, 2, 3], 3], 2], [[[1, -1, 0], 0], 3], [[[3, 4, 7, 2, -3, 1, 4, 2], 7], 4], [[[1], 0], 0]] },
  },
  {
    title: 'Flatten an object to dot-paths', lvl: 'M', pattern: 'Recursion',
    prompt: 'Flatten a nested object into one level with dot-joined keys. Arrays use their indexes as keys. Empty objects/arrays are kept as leaves.',
    examples: [{ in: 'obj = { a: { b: 1, c: [2, 3] }, d: {} }', out: '{ "a.b": 1, "a.c.0": 2, "a.c.1": 3, "d": {} }' }],
    hints: ['Recursive helper `(value, prefix)`.', 'A value is a leaf if it is not an object, or it is an empty object/array.'],
    approach: ['Walk each entry. If the value is a non-empty object or array, recurse with `prefix.key`; otherwise store `out[prefix.key] = value`. O(total keys).'],
    code: code3({
      js: `
function flattenObject(obj, prefix = '', out = {}) {
  for (const [k, v] of Object.entries(obj)) {
    const p = prefix ? prefix + '.' + k : k;
    if (v !== null && typeof v === 'object' && Object.keys(v).length) flattenObject(v, p, out);
    else out[p] = v;
  }
  return out;
}`,
      ts: `
function flattenObject(obj: object, prefix = '', out: Record<string, unknown> = {}): Record<string, unknown> {
  for (const [k, v] of Object.entries(obj)) {
    const p = prefix ? \`\${prefix}.\${k}\` : k;
    if (v !== null && typeof v === 'object' && Object.keys(v).length) flattenObject(v, p, out);
    else out[p] = v;
  }
  return out;
}`,
      py: `
def flatten_object(obj, prefix="", out=None):
    out = {} if out is None else out
    items = obj.items() if isinstance(obj, dict) else enumerate(obj)
    for k, v in items:
        p = f"{prefix}.{k}" if prefix else str(k)
        if isinstance(v, (dict, list)) and len(v):
            flatten_object(v, p, out)
        else:
            out[p] = v
    return out`,
    }, { file: 'flattenObject' }),
    time: 'O(total keys)', space: 'O(total keys) + O(depth)',
    test: { fn: 'flattenObject', starter: 'function flattenObject(obj) {\n  \n}\n', cases: [[[{ a: { b: 1, c: [2, 3] }, d: {} }], { 'a.b': 1, 'a.c.0': 2, 'a.c.1': 3, d: {} }], [[{}], {}], [[{ x: null, y: { z: { w: 'deep' } } }], { x: null, 'y.z.w': 'deep' }]] },
  },
  {
    title: 'Unflatten dot-paths into an object', lvl: 'M', pattern: 'Path walking',
    prompt: 'Reverse the previous problem for **objects only**: turn `{ "a.b": 1, "a.c": 2, "d": 3 }` into `{ a: { b: 1, c: 2 }, d: 3 }`.',
    examples: [{ in: 'flat = { "a.b": 1, "a.c": 2, "d": 3 }', out: '{ a: { b: 1, c: 2 }, d: 3 }' }],
    hints: ['Split each key on ".".', 'Walk down, creating an empty object whenever a level is missing.'],
    approach: ['For each path: walk all segments except the last, doing `cur = cur[seg] ??= {}`; then set `cur[last] = value`. O(total length of all paths).'],
    code: code3({
      js: `
function unflattenObject(flat) {
  const root = {};
  for (const [path, value] of Object.entries(flat)) {
    const keys = path.split('.');
    let cur = root;
    for (const k of keys.slice(0, -1)) cur = cur[k] ??= {};
    cur[keys.at(-1)] = value;
  }
  return root;
}`,
      ts: `
type Tree = { [k: string]: unknown };
function unflattenObject(flat: Record<string, unknown>): Tree {
  const root: Tree = {};
  for (const [path, value] of Object.entries(flat)) {
    const keys = path.split('.');
    let cur: Tree = root;
    for (const k of keys.slice(0, -1)) cur = (cur[k] ??= {}) as Tree;
    cur[keys[keys.length - 1]] = value;
  }
  return root;
}`,
      py: `
def unflatten_object(flat):
    root = {}
    for path, value in flat.items():
        *parents, last = path.split(".")
        cur = root
        for k in parents:
            cur = cur.setdefault(k, {})
        cur[last] = value
    return root`,
    }, { file: 'unflattenObject' }),
    time: 'O(total path length)', space: 'O(result)',
    test: { fn: 'unflattenObject', starter: 'function unflattenObject(flat) {\n  \n}\n', cases: [[[{ 'a.b': 1, 'a.c': 2, d: 3 }], { a: { b: 1, c: 2 }, d: 3 }], [[{}], {}], [[{ 'x.y.z': true }], { x: { y: { z: true } } }]] },
  },
  {
    title: 'Deep equal', lvl: 'M', pattern: 'Recursion', source: 'LeetCode 2628 (JSON deep equal)',
    prompt: 'Return `true` if two JSON values (numbers, strings, booleans, null, arrays, plain objects) are deeply equal. Key order does not matter; an array never equals an object.',
    examples: [{ in: 'o1 = { x: 1, y: 2 }, o2 = { y: 2, x: 1 }', out: 'true' }, { in: 'o1 = [1, 2], o2 = { 0: 1, 1: 2 }', out: 'false' }],
    hints: ['Same primitive → true. Different types → false.', 'Arrays: same length and every item deeply equal. Objects: same key count and every key deeply equal.'],
    approach: ['Base cases first (`===`, null, type mismatch, array-vs-object). Then compare lengths / key counts and recurse. O(total size), O(depth) stack.'],
    code: code3({
      js: `
function areDeeplyEqual(a, b) {
  if (a === b) return true;
  if (a === null || b === null || typeof a !== 'object' || typeof b !== 'object') return false;
  if (Array.isArray(a) !== Array.isArray(b)) return false;
  const ka = Object.keys(a), kb = Object.keys(b);
  if (ka.length !== kb.length) return false;
  return ka.every((k) => Object.hasOwn(b, k) && areDeeplyEqual(a[k], b[k]));
}`,
      ts: `
function areDeeplyEqual(a: unknown, b: unknown): boolean {
  if (a === b) return true;
  if (a === null || b === null || typeof a !== 'object' || typeof b !== 'object') return false;
  if (Array.isArray(a) !== Array.isArray(b)) return false;
  const A = a as Record<string, unknown>, B = b as Record<string, unknown>;
  const ka = Object.keys(A);
  return ka.length === Object.keys(B).length && ka.every((k) => k in B && areDeeplyEqual(A[k], B[k]));
}`,
      py: `
def are_deeply_equal(a, b):
    if type(a) is not type(b):
        return False
    if isinstance(a, dict):
        return a.keys() == b.keys() and all(are_deeply_equal(a[k], b[k]) for k in a)
    if isinstance(a, list):
        return len(a) == len(b) and all(are_deeply_equal(x, y) for x, y in zip(a, b))
    return a == b`,
    }, { file: 'deepEqual' }),
    time: 'O(total size)', space: 'O(depth)',
    test: { fn: 'areDeeplyEqual', starter: 'function areDeeplyEqual(o1, o2) {\n  \n}\n', cases: [[[{ x: 1, y: 2 }, { y: 2, x: 1 }], true], [[{ y: 2, x: 1 }, { x: 1, y: 2, z: 3 }], false], [[[1, 2], { 0: 1, 1: 2 }], false], [[{ a: [1, { b: null }] }, { a: [1, { b: null }] }], true], [[1, '1'], false], [[null, {}], false]] },
  },
  {
    title: 'Deep merge two objects', lvl: 'M', pattern: 'Recursion',
    prompt: 'Return a new object: keys of `b` override keys of `a`, but when **both** values are plain objects, merge them recursively. Arrays and other values are replaced, not merged. Do not mutate the inputs.',
    examples: [{ in: 'a = { db: { host: "x", port: 1 }, v: 1 }, b = { db: { port: 2 } }', out: '{ db: { host: "x", port: 2 }, v: 1 }' }],
    hints: ['Start from a shallow copy of `a`.', 'Recurse only when both sides are plain objects (not arrays, not null).'],
    approach: ['Copy `a`. For each `[k, v]` of `b`: if both `out[k]` and `v` are plain objects, `out[k] = deepMerge(out[k], v)`; otherwise `out[k] = v`. O(keys of b, recursively).'],
    code: code3({
      js: `
const isObj = (v) => v !== null && typeof v === 'object' && !Array.isArray(v);

function deepMerge(a, b) {
  const out = { ...a };
  for (const [k, v] of Object.entries(b)) out[k] = isObj(v) && isObj(out[k]) ? deepMerge(out[k], v) : v;
  return out;
}`,
      ts: `
type Obj = Record<string, unknown>;
const isObj = (v: unknown): v is Obj => v !== null && typeof v === 'object' && !Array.isArray(v);

function deepMerge(a: Obj, b: Obj): Obj {
  const out: Obj = { ...a };
  for (const [k, v] of Object.entries(b)) out[k] = isObj(v) && isObj(out[k]) ? deepMerge(out[k] as Obj, v) : v;
  return out;
}`,
      py: `
def deep_merge(a, b):
    out = dict(a)
    for k, v in b.items():
        out[k] = deep_merge(out[k], v) if isinstance(v, dict) and isinstance(out.get(k), dict) else v
    return out`,
    }, { file: 'deepMerge' }),
    time: 'O(size of b)', space: 'O(size of a + b)',
    test: { fn: 'deepMerge', starter: 'function deepMerge(a, b) {\n  \n}\n', cases: [[[{ db: { host: 'x', port: 1 }, v: 1 }, { db: { port: 2 } }], { db: { host: 'x', port: 2 }, v: 1 }], [[{ t: [1, 2] }, { t: [3] }], { t: [3] }], [[{}, { a: { b: 1 } }], { a: { b: 1 } }], [[{ a: 1 }, { a: { b: 2 } }], { a: { b: 2 } }]] },
  },
  {
    title: 'Get a value by path', lvl: 'E', pattern: 'Path walking',
    prompt: 'Implement `get(obj, path, fallback)`: `path` is a dot-separated string ("a.b.0.c"). Return the value at that path, or `fallback` if any step is missing. Do not use optional chaining in a loop-free one-liner — walk the path.',
    examples: [{ in: 'get({ a: [{ c: 5 }] }, "a.0.c", null)', out: '5' }, { in: 'get({ a: 1 }, "a.b.c", "none")', out: '"none"' }],
    hints: ['Split the path and move `cur = cur[key]` one step at a time.', 'Stop when `cur` is null/undefined or not an object, or the key is missing.'],
    approach: ['Loop over the path segments; at each step check that `cur` is an object and has the key, else return the fallback. O(depth).'],
    code: code3({
      js: `
function get(obj, path, fallback) {
  let cur = obj;
  for (const key of path.split('.')) {
    if (cur === null || typeof cur !== 'object' || !(key in cur)) return fallback;
    cur = cur[key];
  }
  return cur;
}`,
      ts: `
function get(obj: unknown, path: string, fallback?: unknown): unknown {
  let cur: unknown = obj;
  for (const key of path.split('.')) {
    if (cur === null || typeof cur !== 'object' || !(key in cur)) return fallback;
    cur = (cur as Record<string, unknown>)[key];
  }
  return cur;
}`,
      py: `
def get(obj, path, fallback=None):
    cur = obj
    for key in path.split("."):
        if isinstance(cur, list) and key.isdigit() and int(key) < len(cur):
            cur = cur[int(key)]
        elif isinstance(cur, dict) and key in cur:
            cur = cur[key]
        else:
            return fallback
    return cur`,
    }, { file: 'getPath' }),
    time: 'O(depth)', space: 'O(1)',
    test: { fn: 'get', starter: 'function get(obj, path, fallback) {\n  \n}\n', cases: [[[{ a: [{ c: 5 }] }, 'a.0.c', null], 5], [[{ a: 1 }, 'a.b.c', 'none'], 'none'], [[{ a: { b: 0 } }, 'a.b', 9], 0], [[{ a: { b: null } }, 'a.b', 9], null], [[{}, 'x', 'd'], 'd']] },
  },
  {
    title: 'Compact an object (remove falsy values deeply)', lvl: 'M', pattern: 'Recursion', source: 'LeetCode 2705',
    prompt: 'Return a copy of `obj` (an object or array, JSON values only) with every **falsy** value removed at every depth (`false`, `0`, `""`, `null`). Arrays are re-indexed; objects lose those keys.',
    examples: [{ in: 'obj = [null, 0, false, 1]', out: '[1]' }, { in: 'obj = { a: null, b: [false, 1] }', out: '{ b: [1] }' }],
    hints: ['Recurse into arrays and objects; primitives are returned as they are.', 'Filter after compacting the children.'],
    approach: ['If the value is not an object, return it. If it is an array, compact each item and keep the truthy results. If it is an object, rebuild it from entries whose compacted value is truthy. O(total size).', 'Careful in Python: an empty list or dict is *falsy* in Python but *truthy* in JavaScript, so the Python version defines its own `truthy` helper to match the problem.'],
    code: code3({
      js: `
function compactObject(obj) {
  if (obj === null || typeof obj !== 'object') return obj;
  if (Array.isArray(obj)) return obj.map(compactObject).filter(Boolean);
  const out = {};
  for (const [k, v] of Object.entries(obj)) {
    const c = compactObject(v);
    if (c) out[k] = c;
  }
  return out;
}`,
      ts: `
type JSONValue = null | boolean | number | string | JSONValue[] | { [key: string]: JSONValue };
function compactObject(obj: JSONValue): JSONValue {
  if (obj === null || typeof obj !== 'object') return obj;
  if (Array.isArray(obj)) return obj.map(compactObject).filter(Boolean);
  return Object.fromEntries(Object.entries(obj).map(([k, v]) => [k, compactObject(v)]).filter(([, v]) => v));
}`,
      py: `
def truthy(v):
    # JavaScript truthiness: empty [] and {} count as TRUE (unlike Python)
    return isinstance(v, (list, dict)) or bool(v)

def compact_object(obj):
    if isinstance(obj, list):
        return [c for c in map(compact_object, obj) if truthy(c)]
    if isinstance(obj, dict):
        return {k: c for k, v in obj.items() if truthy(c := compact_object(v))}
    return obj`,
    }, { file: 'compactObject' }),
    time: 'O(total size)', space: 'O(total size)',
    test: { fn: 'compactObject', starter: 'function compactObject(obj) {\n  \n}\n', cases: [[[[null, 0, false, 1]], [1]], [[{ a: null, b: [false, 1] }], { b: [1] }], [[[null, 0, 5, [0], [false, 16]]], [5, [], [16]]], [[{ x: '', y: { z: 0 } }], { y: {} }]] },
  },
];
