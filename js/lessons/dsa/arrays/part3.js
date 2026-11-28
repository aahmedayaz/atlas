// Array Manipulation — part 3: recursion, searching, sorting, normalising, recipes, practice, the cost sheet.
import { n, e, f, z, merge, arr, code3 } from '../../../engine/build.js';

const row = (vals, o = {}) => arr(vals, { id: o.id || 'a', x: o.x ?? 170, y: o.y ?? 210, gap: o.gap ?? 92, ...o });
const note = (id, x, y, text) => n(id, x, y, text, { kind: 'note', icon: false });

export const steps3 = [
  // 17 ────────────────────────────────────────────────────────────
  {
    short: 'Recursion', title: 'Recursion on arrays: solve a smaller copy of the same problem', tag: 'concept',
    scene: { nodes: [
      n('c1', 200, 70, 'sum([4, 2, 7])', { kind: 'func', mono: true }), n('c2', 200, 170, 'sum([2, 7])', { kind: 'func', mono: true }),
      n('c3', 200, 270, 'sum([7])', { kind: 'func', mono: true }), n('c4', 200, 370, 'sum([]) = 0', { kind: 'func', mono: true, state: 'ok' }),
      n('r3', 620, 270, '7 + 0 = 7', { kind: 'code', mono: true }), n('r2', 620, 170, '2 + 7 = 9', { kind: 'code', mono: true }), n('r1', 620, 70, '4 + 9 = 13', { kind: 'code', mono: true, state: 'ok' })],
      edges: [e('c1', 'c2', 'call'), e('c2', 'c3', 'call'), e('c3', 'c4', 'call'), e('c4', 'r3', 'return 0'), e('r3', 'r2', 'return 7'), e('r2', 'r1', 'return 9')],
      flows: [f('c1>c2', '', { kind: 'func', every: 3 }), f('c3>c4', '', { kind: 'func', every: 3, delay: 0.6 }), f('r3>r2', '', { kind: 'code', every: 3, delay: 1.2 })], h: 430 },
    facts: [['base case', 'the smallest input, answered directly'], ['recursive case', 'shrink + call yourself'], ['stack memory', 'O(depth)'], ['JS / Python limit', '~10k frames / 1,000 frames']],
    body: [
      '**[[recursion|Recursion]]** is when a function calls itself on a smaller piece of the problem. “The sum of `[4, 2, 7]` is `4` plus the sum of `[2, 7]`.” Keep shrinking until the answer is obvious — the **[[base-case|base case]]** (the sum of `[]` is 0).',
      'Every recursive function has exactly two parts: **1. base case** — stop and return directly; **2. recursive case** — do a little work and call yourself on a smaller input. Forget the base case (or never get smaller) and the calls go on until the program crashes with a *stack overflow*.',
      'Each call waits on the **call stack** until the inner call returns, so recursion uses **O(depth)** extra memory. JavaScript allows roughly ten thousand nested calls and Python 1,000 by default, so loops are safer for long flat arrays. Recursion shines for **nested** data (trees, nested arrays, JSON) where the depth is small.',
      'Careful with copies: `sum(arr.slice(1))` copies the rest of the array on every call, which turns an O(n) idea into O(n²). Pass an **index** instead.',
    ],
    code: code3({
      js: `
// sum: base case + recursive case
function sum(arr, i = 0) {
  if (i === arr.length) return 0;          // base case: nothing left
  return arr[i] + sum(arr, i + 1);         // recursive case: one item + the rest
}

// max of an array
function maxOf(arr, i = 0) {
  if (i === arr.length - 1) return arr[i];
  return Math.max(arr[i], maxOf(arr, i + 1));
}

// reverse in place with two indexes
function reverse(arr, lo = 0, hi = arr.length - 1) {
  if (lo >= hi) return arr;
  [arr[lo], arr[hi]] = [arr[hi], arr[lo]];
  return reverse(arr, lo + 1, hi - 1);
}

// nested data: sum every number at any depth
function deepSum(x) {
  if (!Array.isArray(x)) return x;                  // a number
  return x.reduce((acc, item) => acc + deepSum(item), 0);
}

// how deep is the nesting?
const depth = (x) => (Array.isArray(x) ? 1 + Math.max(0, ...x.map(depth)) : 0);

console.log(sum([4, 2, 7]), maxOf([3, 9, 1]), reverse([1, 2, 3]), deepSum([1, [2, [3]]]), depth([1, [2, [3]]]));
// 13 9 [ 3, 2, 1 ] 6 3`,
      ts: `
function sum(arr: readonly number[], i = 0): number {
  return i === arr.length ? 0 : arr[i] + sum(arr, i + 1);
}

type Nested = number | Nested[];
function deepSum(x: Nested): number {
  return Array.isArray(x) ? x.reduce<number>((acc, item) => acc + deepSum(item), 0) : x;
}

// count items matching a test, recursively (binary split: depth O(log n))
function countIf<T>(arr: readonly T[], test: (x: T) => boolean, lo = 0, hi = arr.length): number {
  if (hi - lo === 0) return 0;
  if (hi - lo === 1) return test(arr[lo]) ? 1 : 0;
  const mid = (lo + hi) >> 1;
  return countIf(arr, test, lo, mid) + countIf(arr, test, mid, hi);
}
console.log(sum([4, 2, 7]), deepSum([1, [2, [3]]]), countIf([1, 2, 3, 4], (x) => x % 2 === 0)); // 13 6 2`,
      py: `
import sys

def total(arr, i=0):
    if i == len(arr):          # base case
        return 0
    return arr[i] + total(arr, i + 1)

def deep_sum(x):
    if not isinstance(x, list):
        return x
    return sum(deep_sum(item) for item in x)

def depth(x):
    if not isinstance(x, list):
        return 0
    return 1 + max((depth(i) for i in x), default=0)

print(total([4, 2, 7]), deep_sum([1, [2, [3]]]), depth([1, [2, [3]]]))   # 13 6 3

print(sys.getrecursionlimit())   # 1000 by default
# total(list(range(5000)))       # RecursionError → use a loop for long lists`,
    }, { file: 'recursion' }),
  },
  // 18 ────────────────────────────────────────────────────────────
  {
    short: 'Searching', title: 'Searching: linear scan, binary search, and the Set shortcut', tag: 'code',
    scene: merge(row([8, 3, 5, 1, 9, 6], { x: 160, states: { 0: 'dim', 1: 'dim', 2: 'ok' }, ptrs: { i: 2 } }), {
      nodes: [n('t', 300, 70, 'target = 5', { kind: 'search', mono: true }), n('set', 700, 70, 'Set {8,3,5,1,9,6}', { kind: 'cache', sub: 'has(5): O(1)', mono: true })], h: 420 }),
    facts: [['linear search', 'O(n), any order'], ['binary search', 'O(log n), sorted only'], ['Set / dict lookup', 'O(1) average'], ['build a Set', 'O(n) once']],
    body: [
      '**Linear search** checks items one by one until it finds a match: `indexOf`, `includes`, `find`, Python `in` / `.index()`. It works on any array and costs **O(n)**. Fine once — slow if you do it inside another loop (O(n²)).',
      '**Binary search** works only on **sorted** data: look at the middle, throw away the half that cannot contain the target, repeat. **O(log n)** — about 20 steps for a million items. (It has its own lesson in this tab.) Python ships it as the `bisect` module; JavaScript has no built-in.',
      'The most important trick: if you will search **many times**, first put the items in a **Set** (or a Map / dict keyed by what you search for). Building it is O(n) once; every lookup after that is **O(1)** on average, because sets use a [[hash-map|hash table]]. This single idea turns many O(n²) solutions into O(n).',
    ],
    code: code3({
      js: `
const arr = [8, 3, 5, 1, 9, 6];

// linear search — by hand
function linearSearch(list, target) {
  for (let i = 0; i < list.length; i++) if (list[i] === target) return i;
  return -1;
}
// linear search — built-ins
arr.indexOf(5); arr.includes(5); arr.find((x) => x > 7); arr.findIndex((x) => x > 7);

// binary search — sorted input only
function binarySearch(sorted, target) {
  let lo = 0, hi = sorted.length - 1;
  while (lo <= hi) {
    const mid = (lo + hi) >> 1;
    if (sorted[mid] === target) return mid;
    if (sorted[mid] < target) lo = mid + 1; else hi = mid - 1;
  }
  return -1;
}

// many lookups → build a Set once
const other = [5, 7, 9, 11];
const slow = other.filter((x) => arr.includes(x));   // O(n·m)
const seen = new Set(arr);                           // O(n)
const fast = other.filter((x) => seen.has(x));       // O(m)

// search objects by a field → index them in a Map
const users = [{ id: 7, name: 'Ali' }, { id: 9, name: 'Sara' }];
const byId = new Map(users.map((u) => [u.id, u]));
console.log(linearSearch(arr, 9), binarySearch([1, 3, 5, 8, 9], 8), fast, byId.get(9).name);
// 4 3 [ 5, 9 ] Sara`,
      ts: `
// generic binary search with a comparator
function binarySearch<T>(sorted: readonly T[], target: T, cmp: (a: T, b: T) => number): number {
  let lo = 0, hi = sorted.length - 1;
  while (lo <= hi) {
    const mid = lo + ((hi - lo) >> 1);
    const c = cmp(sorted[mid], target);
    if (c === 0) return mid;
    if (c < 0) lo = mid + 1; else hi = mid - 1;
  }
  return -1;
}

const words = ['ant', 'bee', 'cat', 'dog'];
console.log(binarySearch(words, 'cat', (a, b) => a.localeCompare(b)));   // 2

// Set typed by its contents
const allowed: Set<string> = new Set(['admin', 'editor']);
const can = (role: string): boolean => allowed.has(role);
console.log(can('editor'), can('guest'));   // true false`,
      py: `
from bisect import bisect_left

arr = [8, 3, 5, 1, 9, 6]

5 in arr                 # O(n)
arr.index(5)             # 2 (ValueError if missing)

def linear_search(lst, target):
    for i, x in enumerate(lst):
        if x == target:
            return i
    return -1

def binary_search(sorted_lst, target):
    i = bisect_left(sorted_lst, target)          # first position where target could go
    return i if i < len(sorted_lst) and sorted_lst[i] == target else -1

seen = set(arr)          # O(n) once
other = [5, 7, 9, 11]
fast = [x for x in other if x in seen]           # O(1) per lookup

users = [{"id": 7, "name": "Ali"}, {"id": 9, "name": "Sara"}]
by_id = {u["id"]: u for u in users}
print(linear_search(arr, 9), binary_search([1, 3, 5, 8, 9], 8), fast, by_id[9]["name"])
# 4 3 [5, 9] Sara`,
    }, { file: 'search' }),
  },
  // 19 ────────────────────────────────────────────────────────────
  {
    short: 'Sorting', title: 'Sorting: the default-sort trap, comparators, keys and stability', tag: 'code',
    scene: { nodes: [
      ...row([10, 1, 2], { id: 'in', x: 150, y: 100, gap: 90, showIdx: false }).nodes,
      ...row([1, 10, 2], { id: 'bad', x: 520, y: 100, gap: 90, showIdx: false, states: { 0: 'bad', 1: 'bad', 2: 'bad' } }).nodes,
      ...row([1, 2, 10], { id: 'ok', x: 520, y: 290, gap: 90, showIdx: false, states: { 0: 'ok', 1: 'ok', 2: 'ok' } }).nodes,
      note('l1', 610, 180, '.sort() compares as TEXT: "10" < "2"'), note('l2', 610, 370, '.sort((a, b) => a − b) compares numbers')],
      edges: [e('in2', 'bad0', 'sort()'), e('in2', 'ok0', 'sort((a,b) => a − b)')], flows: [], h: 420 },
    facts: [['built-in sort', 'O(n log n) time'], ['algorithm', 'TimSort (V8 & CPython)'], ['stable', 'yes, equal items keep order'], ['extra memory', 'O(n) worst case']],
    body: [
      '**The trap:** JavaScript’s `sort()` with no argument turns items into **strings** and sorts them alphabetically, so `[10, 1, 2].sort()` gives `[1, 10, 2]`. Always pass a **[[comparator]]** for numbers: `(a, b) => a - b`. It returns a negative number if `a` should come first, positive if `b` should, 0 if they are equal. `b - a` sorts descending.',
      'Python sorts numbers correctly by default. Instead of a comparator it takes a **key** function: `sorted(users, key=lambda u: u["age"])`. For several fields return a tuple: `key=lambda u: (u["city"], -u["age"])`.',
      'Both languages use **TimSort**: O(n log n) time, very fast on partly sorted data, and **stable** — items that compare equal keep their original order. Stability lets you sort by a second field first and then by the main field.',
      'Remember: `arr.sort()` and `list.sort()` **mutate**. `toSorted()` and `sorted()` return a new array. And for interviews, know at least one sort by hand — insertion sort (below) is short and is what TimSort uses on small runs.',
    ],
    code: code3({
      js: `
[10, 1, 2].sort();                     // [1, 10, 2]  ✗ text order
[10, 1, 2].sort((a, b) => a - b);      // [1, 2, 10]  ✓ ascending
[10, 1, 2].sort((a, b) => b - a);      // [10, 2, 1]  descending

// strings: localeCompare handles accents and case properly
['éclair', 'apple', 'Zebra'].sort((a, b) => a.localeCompare(b));   // ['apple', 'éclair', 'Zebra']

// objects by a field, then by a second field
const people = [
  { name: 'Sara', city: 'Lahore', age: 30 },
  { name: 'Ali', city: 'Karachi', age: 25 },
  { name: 'Omar', city: 'Lahore', age: 22 },
];
const byCityThenAge = people.toSorted((a, b) => a.city.localeCompare(b.city) || a.age - b.age);
// Karachi/Ali, Lahore/Omar, Lahore/Sara   (|| moves to the next field on a tie)

// insertion sort by hand: O(n²) worst, O(n) if almost sorted, in place, stable
function insertionSort(a) {
  for (let i = 1; i < a.length; i++) {
    const cur = a[i];
    let j = i - 1;
    while (j >= 0 && a[j] > cur) { a[j + 1] = a[j]; j--; }   // shift bigger items right
    a[j + 1] = cur;
  }
  return a;
}
console.log(insertionSort([5, 2, 4, 1]), byCityThenAge.map((p) => p.name));
// [ 1, 2, 4, 5 ] [ 'Ali', 'Omar', 'Sara' ]`,
      ts: `
type Person = { name: string; city: string; age: number };

// reusable comparator builders
const by = <T>(key: (x: T) => number | string) => (a: T, b: T): number => {
  const ka = key(a), kb = key(b);
  return ka < kb ? -1 : ka > kb ? 1 : 0;
};
const thenBy = <T>(...cmps: ((a: T, b: T) => number)[]) => (a: T, b: T): number => {
  for (const c of cmps) { const r = c(a, b); if (r !== 0) return r; }
  return 0;
};

const people: Person[] = [
  { name: 'Sara', city: 'Lahore', age: 30 },
  { name: 'Ali', city: 'Karachi', age: 25 },
  { name: 'Omar', city: 'Lahore', age: 22 },
];
const sorted = people.toSorted(thenBy(by((p) => p.city), by((p) => p.age)));
console.log(sorted.map((p) => p.name));     // [ 'Ali', 'Omar', 'Sara' ]`,
      py: `
print(sorted([10, 1, 2]))                     # [1, 2, 10]  numbers sort correctly
print(sorted([10, 1, 2], reverse=True))       # [10, 2, 1]
print(sorted(["b", "A", "c"], key=str.lower)) # ['A', 'b', 'c']  case-insensitive

people = [
    {"name": "Sara", "city": "Lahore", "age": 30},
    {"name": "Ali", "city": "Karachi", "age": 25},
    {"name": "Omar", "city": "Lahore", "age": 22},
]
by_city_age = sorted(people, key=lambda p: (p["city"], p["age"]))   # tuple = several fields
oldest_first = sorted(people, key=lambda p: -p["age"])

from operator import itemgetter
by_name = sorted(people, key=itemgetter("name"))

def insertion_sort(a):
    for i in range(1, len(a)):
        cur, j = a[i], i - 1
        while j >= 0 and a[j] > cur:
            a[j + 1] = a[j]
            j -= 1
        a[j + 1] = cur
    return a

print([p["name"] for p in by_city_age], insertion_sort([5, 2, 4, 1]))
# ['Ali', 'Omar', 'Sara'] [1, 2, 4, 5]`,
    }, { file: 'sorting' }),
    callout: { kind: 'bad', title: 'Never `sort()` numbers without a comparator', text: 'It passes small tests by luck (`[3, 1, 2]` sorts fine) and fails as soon as a number has more digits. Interviewers know this trap.' },
  },
  // 20 ────────────────────────────────────────────────────────────
  {
    short: 'Normalize', title: 'Normalizing and denormalizing: from a list to a lookup table and back', tag: 'concept',
    scene: { nodes: [
      n('list', 180, 110, '[ {id:7, name:"Ali"}, {id:9, name:"Sara"} ]', { kind: 'code', mono: true }),
      n('byId', 640, 90, 'byId { 7: {…Ali}, 9: {…Sara} }', { kind: 'cache', mono: true, state: 'ok' }),
      n('ids', 640, 210, 'allIds [7, 9]', { kind: 'cell', mono: true }),
      n('back', 180, 330, 'allIds.map(id => byId[id])', { kind: 'code', mono: true })],
      edges: [e('list', 'byId', 'normalize'), e('list', 'ids', ''), e('ids', 'back', 'denormalize'), e('byId', 'back', '', { style: 'dashed' })],
      flows: [f('list>byId', '', { kind: 'cache', every: 2.6 }), f('ids>back', '', { kind: 'cell', every: 2.6, delay: 1 })], h: 420 },
    facts: [['normalize', 'list → { byId, allIds }'], ['lookup by id', 'O(n) → O(1)'], ['keeps', 'order in allIds'], ['denormalize', 'back to a list for display']],
    body: [
      'APIs usually return **lists**: `[{id: 7, …}, {id: 9, …}]`. Finding one item by id in a list is O(n). **[[normalize|Normalizing]]** converts the list into a lookup table keyed by id — `{ byId: {7: …, 9: …}, allIds: [7, 9] }` — so every lookup and update is O(1), and each item is stored exactly once.',
      '`allIds` keeps the original **order** (objects and Maps keep insertion order too, but a separate list makes ordering explicit and cheap to re-sort). **Denormalizing** goes back: `allIds.map(id => byId[id])` gives the list again, ready to render.',
      'Related everyday conversions: **index by key** (one item per key), **group by key** (many items per key, e.g. orders per customer), and **pairs ⇄ object** with `Object.entries` / `Object.fromEntries` (Python `dict.items()` / `dict(pairs)`). The Object Manipulation lesson goes deeper, with nested entities that reference each other.',
    ],
    code: code3({
      js: `
const users = [
  { id: 7, name: 'Ali', city: 'Karachi' },
  { id: 9, name: 'Sara', city: 'Lahore' },
  { id: 4, name: 'Omar', city: 'Karachi' },
];

// normalize: O(n) once
function normalize(list, key = 'id') {
  const byId = {}, allIds = [];
  for (const item of list) { byId[item[key]] = item; allIds.push(item[key]); }
  return { byId, allIds };
}
const state = normalize(users);
state.byId[9].name;                       // 'Sara'  — O(1)

// update one item immutably
const next = { ...state, byId: { ...state.byId, 9: { ...state.byId[9], city: 'Islamabad' } } };

// denormalize: back to an ordered list
const list = state.allIds.map((id) => state.byId[id]);

// index with a Map (keys can be any type)
const byIdMap = new Map(users.map((u) => [u.id, u]));

// group by (ES2024): many items per key
const byCity = Object.groupBy(users, (u) => u.city);
// { Karachi: [Ali, Omar], Lahore: [Sara] }

// group by, by hand (works everywhere)
const groups = {};
for (const u of users) (groups[u.city] ??= []).push(u.name);
console.log(groups, next.byId[9].city, list.length, byIdMap.get(4).name);
// { Karachi: [ 'Ali', 'Omar' ], Lahore: [ 'Sara' ] } Islamabad 3 Omar`,
      ts: `
interface User { id: number; name: string; city: string }
interface Normalized<T> { byId: Record<number, T>; allIds: number[] }

function normalize<T extends { id: number }>(list: readonly T[]): Normalized<T> {
  const byId: Record<number, T> = {};
  const allIds: number[] = [];
  for (const item of list) { byId[item.id] = item; allIds.push(item.id); }
  return { byId, allIds };
}
const denormalize = <T>({ byId, allIds }: Normalized<T>): T[] => allIds.map((id) => byId[id]);

function groupBy<T, K extends PropertyKey>(list: readonly T[], key: (x: T) => K): Record<K, T[]> {
  const out = {} as Record<K, T[]>;
  for (const x of list) (out[key(x)] ??= []).push(x);
  return out;
}

const users: User[] = [{ id: 7, name: 'Ali', city: 'Karachi' }, { id: 9, name: 'Sara', city: 'Lahore' }];
const st = normalize(users);
console.log(denormalize(st).map((u) => u.name), Object.keys(groupBy(users, (u) => u.city)));
// [ 'Ali', 'Sara' ] [ 'Karachi', 'Lahore' ]`,
      py: `
from collections import defaultdict
from itertools import groupby

users = [
    {"id": 7, "name": "Ali", "city": "Karachi"},
    {"id": 9, "name": "Sara", "city": "Lahore"},
    {"id": 4, "name": "Omar", "city": "Karachi"},
]

def normalize(lst, key="id"):
    return {"by_id": {x[key]: x for x in lst}, "all_ids": [x[key] for x in lst]}

def denormalize(st):
    return [st["by_id"][i] for i in st["all_ids"]]

st = normalize(users)
print(st["by_id"][9]["name"])          # Sara  O(1)

# group by with defaultdict (any order of input)
by_city = defaultdict(list)
for u in users:
    by_city[u["city"]].append(u["name"])
print(dict(by_city))                   # {'Karachi': ['Ali', 'Omar'], 'Lahore': ['Sara']}

# itertools.groupby only groups NEIGHBOURS → sort by the same key first
srt = sorted(users, key=lambda u: u["city"])
print({k: [u["name"] for u in g] for k, g in groupby(srt, key=lambda u: u["city"])})`,
    }, { file: 'normalize' }),
  },
  // 21 ────────────────────────────────────────────────────────────
  {
    short: 'Recipes', title: 'Everyday recipes: unique, count, chunk, zip, partition, set operations', tag: 'code',
    scene: { nodes: [
      ...row([1, 2, 3, 4, 5, 6, 7], { id: 'in', x: 120, y: 100, gap: 80, showIdx: false }).nodes,
      n('c1', 200, 280, '[1, 2, 3]', { kind: 'cell', mono: true, state: 'ok' }), n('c2', 440, 280, '[4, 5, 6]', { kind: 'cell', mono: true, state: 'ok' }), n('c3', 660, 280, '[7]', { kind: 'cell', mono: true, state: 'ok' })],
      edges: [e('in1', 'c1', 'chunk(3)'), e('in4', 'c2'), e('in6', 'c3')], flows: [f('in4>c2', '', { kind: 'cell', every: 2.4 })], h: 400 },
    facts: [['unique (Set)', 'O(n)'], ['frequency count', 'O(n)'], ['intersection with Set', 'O(n + m)'], ['chunk / zip / partition', 'O(n)']],
    body: [
      'These small transformations appear in real code and in interview problems again and again. Learn each as a pattern, with its cost:',
      '<ul><li><b>Unique</b> — `[...new Set(arr)]`: O(n), keeps first-seen order.</li><li><b>Unique by a field</b> — keep a Set of seen keys.</li><li><b>Frequency count</b> — a Map / dict from value → count. The heart of anagrams, majority element, top-k.</li><li><b>Chunk</b> — split into groups of size k (pagination, batching API calls).</li><li><b>Zip</b> — pair up two arrays by index.</li><li><b>Partition</b> — split into two arrays by a test (passed / failed).</li><li><b>Set operations</b> — union, intersection, difference. With a Set: O(n + m) instead of O(n·m). Modern JS has `a.union(b)`, `a.intersection(b)`, `a.difference(b)` on Sets (ES2025).</li><li><b>Range</b> and <b>sliding pairs</b> — generate `0..n-1`, or walk neighbours `(arr[i], arr[i+1])`.</li></ul>',
    ],
    code: code3({
      js: `
const a = [3, 1, 3, 2, 1, 5];

const unique = [...new Set(a)];                         // [3, 1, 2, 5]

const users = [{ id: 1 }, { id: 2 }, { id: 1 }];
const seen = new Set();
const uniqueById = users.filter((u) => !seen.has(u.id) && seen.add(u.id));

const freq = new Map();
for (const x of a) freq.set(x, (freq.get(x) ?? 0) + 1); // Map {3=>2, 1=>2, 2=>1, 5=>1}

const chunk = (arr, k) => Array.from({ length: Math.ceil(arr.length / k) }, (_, i) => arr.slice(i * k, i * k + k));
chunk([1, 2, 3, 4, 5, 6, 7], 3);                        // [[1,2,3],[4,5,6],[7]]

const zip = (x, y) => x.slice(0, Math.min(x.length, y.length)).map((v, i) => [v, y[i]]);
zip(['a', 'b'], [1, 2]);                                // [['a',1],['b',2]]

const partition = (arr, test) => arr.reduce(([yes, no], x) => (test(x) ? [[...yes, x], no] : [yes, [...no, x]]), [[], []]);
partition([1, 2, 3, 4], (x) => x % 2 === 0);            // [[2,4],[1,3]]

const A = new Set([1, 2, 3]), B = new Set([2, 3, 4]);
const union = [...new Set([...A, ...B])];               // [1,2,3,4]
const inter = [...A].filter((x) => B.has(x));           // [2,3]
const diff = [...A].filter((x) => !B.has(x));           // [1]

const range = (n) => [...Array(n).keys()];              // [0..n-1]
const pairs = a.slice(1).map((x, i) => [a[i], x]);      // neighbours
console.log(unique, uniqueById.length, freq.get(3), inter, diff, range(4));
// [ 3, 1, 2, 5 ] 2 2 [ 2, 3 ] [ 1 ] [ 0, 1, 2, 3 ]`,
      ts: `
function countBy<T, K>(list: readonly T[], key: (x: T) => K): Map<K, number> {
  const m = new Map<K, number>();
  for (const x of list) { const k = key(x); m.set(k, (m.get(k) ?? 0) + 1); }
  return m;
}
function chunk<T>(list: readonly T[], size: number): T[][] {
  if (size <= 0) throw new RangeError('size must be > 0');
  const out: T[][] = [];
  for (let i = 0; i < list.length; i += size) out.push(list.slice(i, i + size));
  return out;
}
function partition<T>(list: readonly T[], test: (x: T) => boolean): [T[], T[]] {
  const yes: T[] = [], no: T[] = [];
  for (const x of list) (test(x) ? yes : no).push(x);   // one pass, no copies
  return [yes, no];
}
function uniqueBy<T, K>(list: readonly T[], key: (x: T) => K): T[] {
  const seen = new Set<K>();
  return list.filter((x) => { const k = key(x); if (seen.has(k)) return false; seen.add(k); return true; });
}
console.log(countBy(['a', 'bb', 'cc'], (s) => s.length), chunk([1, 2, 3], 2), partition([1, 2, 3], (x) => x > 1));
// Map(2) { 1 => 1, 2 => 2 } [ [ 1, 2 ], [ 3 ] ] [ [ 2, 3 ], [ 1 ] ]`,
      py: `
from collections import Counter
from itertools import pairwise, zip_longest

a = [3, 1, 3, 2, 1, 5]

unique = list(dict.fromkeys(a))       # [3, 1, 2, 5]  order kept (set() would lose order)
freq = Counter(a)                     # Counter({3: 2, 1: 2, 2: 1, 5: 1})
print(freq.most_common(1))            # [(3, 2)]

def chunk(lst, k):
    return [lst[i:i + k] for i in range(0, len(lst), k)]

zipped = list(zip(["a", "b"], [1, 2]))                 # [('a', 1), ('b', 2)]
long = list(zip_longest([1, 2, 3], ["x"], fillvalue=None))

def partition(lst, test):
    yes, no = [], []
    for x in lst:
        (yes if test(x) else no).append(x)
    return yes, no

A, B = {1, 2, 3}, {2, 3, 4}
print(A | B, A & B, A - B, A ^ B)     # union, intersection, difference, symmetric difference
print(chunk([1, 2, 3, 4, 5, 6, 7], 3), list(pairwise([1, 2, 3])))
# [[1, 2, 3], [4, 5, 6], [7]] [(1, 2), (2, 3)]`,
    }, { file: 'recipes' }),
  },
  // 22 ────────────────────────────────────────────────────────────
  {
    short: 'Practice: Two Sum', title: 'Practice — Two Sum: from O(n²) to O(n) with a hash map', tag: 'practice',
    scene: merge(row([2, 7, 11, 15], { x: 160, states: { 0: 'ok', 1: 'active' }, ptrs: { i: 1 } }), {
      nodes: [n('t', 300, 70, 'target = 9', { kind: 'search', mono: true }), n('m', 740, 210, 'seen { 2 → 0 }', { kind: 'cache', mono: true, sub: 'need 9 − 7 = 2 → found!' })],
      edges: [e('a1', 'm', 'look up 2')], flows: [f('a1>m', '', { kind: 'cache', every: 2.4 })], h: 420 }),
    facts: [['brute force', 'O(n²) time, O(1) space'], ['hash map', 'O(n) time, O(n) space'], ['sorted + two pointers', 'O(n log n)'], ['LeetCode', '#1']],
    body: [
      '**Problem (LeetCode 1):** given `nums` and `target`, return the **indexes** of two different numbers that add up to `target`. Example: `[2, 7, 11, 15]`, target 9 → `[0, 1]`.',
      '**Brute force:** try every pair with two loops — O(n²). Correct, but slow for 10⁵ items (10¹⁰ steps). Always say the brute force first in an interview, then improve.',
      '**The key insight:** for each number `x`, the partner we need is `target − x`. Instead of scanning for it, remember every number we have seen in a **hash map** (value → index). For each new `x`, ask the map “have I seen `target − x`?” in O(1). One pass: **O(n) time, O(n) space**. We check *before* inserting `x`, so an item is never paired with itself.',
      'This is the single most important pattern in array interviews: **trade memory for speed with a hash map**. You will use it again for duplicates, anagrams, subarray sums and more. Try it yourself in the Practice tab — it has a test runner.',
    ],
    code: code3({
      js: `
// Way 1: brute force — O(n²) time, O(1) space
function twoSumBrute(nums, target) {
  for (let i = 0; i < nums.length; i++)
    for (let j = i + 1; j < nums.length; j++)
      if (nums[i] + nums[j] === target) return [i, j];
  return [];
}

// Way 2: one pass with a hash map — O(n) time, O(n) space
function twoSum(nums, target) {
  const seen = new Map();                  // value → index
  for (let i = 0; i < nums.length; i++) {
    const need = target - nums[i];
    if (seen.has(need)) return [seen.get(need), i];
    seen.set(nums[i], i);                  // remember AFTER checking
  }
  return [];
}

// Way 3: if the array is SORTED — two pointers, O(n) time, O(1) space
function twoSumSorted(sorted, target) {
  let lo = 0, hi = sorted.length - 1;
  while (lo < hi) {
    const s = sorted[lo] + sorted[hi];
    if (s === target) return [lo, hi];
    if (s < target) lo++; else hi--;       // too small → bigger left; too big → smaller right
  }
  return [];
}
console.log(twoSum([2, 7, 11, 15], 9), twoSum([3, 3], 6), twoSumSorted([1, 3, 4, 6], 7));
// [ 0, 1 ] [ 0, 1 ] [ 1, 2 ]`,
      ts: `
function twoSum(nums: readonly number[], target: number): [number, number] | [] {
  const seen = new Map<number, number>();
  for (let i = 0; i < nums.length; i++) {
    const j = seen.get(target - nums[i]);
    if (j !== undefined) return [j, i];
    seen.set(nums[i], i);
  }
  return [];
}
console.log(twoSum([2, 7, 11, 15], 9));   // [ 0, 1 ]`,
      py: `
def two_sum_brute(nums, target):
    for i in range(len(nums)):
        for j in range(i + 1, len(nums)):
            if nums[i] + nums[j] == target:
                return [i, j]
    return []

def two_sum(nums, target):
    seen = {}                       # value → index
    for i, x in enumerate(nums):
        if target - x in seen:
            return [seen[target - x], i]
        seen[x] = i
    return []

print(two_sum([2, 7, 11, 15], 9), two_sum([3, 3], 6))   # [0, 1] [0, 1]`,
    }, { file: 'twoSum' }),
  },
  // 23 ────────────────────────────────────────────────────────────
  {
    short: 'Practice: in place', title: 'Practice — Move Zeroes in place with two pointers', tag: 'practice',
    scene: merge(row([1, 3, 12, 0, 0], { x: 180, states: { 0: 'ok', 1: 'ok', 2: 'ok', 3: 'upd', 4: 'upd' }, ptrs: { w: 3, r: 4 }, ptrKind: { w: 'cache', r: 'cdn' } }), {
      nodes: [n('in', 470, 70, 'input [0, 1, 0, 3, 12]', { kind: 'code', mono: true })], h: 430 }),
    facts: [['time', 'O(n)'], ['extra space', 'O(1)'], ['pattern', 'read pointer + write pointer'], ['LeetCode', '#283']],
    body: [
      '**Problem (LeetCode 283):** move every `0` to the end **in place** (no new array), keeping the order of the other numbers. `[0, 1, 0, 3, 12]` → `[1, 3, 12, 0, 0]`.',
      '**In place** means O(1) extra memory: you may only rearrange the given array. That rules out `filter` + concat (which allocate new arrays) — even though they give the right answer.',
      '**Two pointers:** `r` (read) walks every item; `w` (write) marks where the next non-zero belongs. When `r` finds a non-zero, copy it to `w` and move `w` forward. At the end, fill from `w` to the end with zeros. Every item is read once: O(n) time, O(1) space. The same skeleton removes duplicates, removes a value, or compacts any array.',
      'A variant swaps `arr[w]` and `arr[r]` instead of copying, so no second loop is needed.',
    ],
    code: code3({
      js: `
// Way 1: copy non-zeros forward, then fill zeros
function moveZeroes(nums) {
  let w = 0;
  for (let r = 0; r < nums.length; r++)
    if (nums[r] !== 0) nums[w++] = nums[r];
  while (w < nums.length) nums[w++] = 0;
  return nums;
}

// Way 2: swap (one loop, fewer writes when there are few zeros)
function moveZeroesSwap(nums) {
  let w = 0;
  for (let r = 0; r < nums.length; r++) {
    if (nums[r] !== 0) {
      [nums[w], nums[r]] = [nums[r], nums[w]];
      w++;
    }
  }
  return nums;
}

// ✗ not in place (allocates new arrays) — fine in real code, wrong for this problem
const notInPlace = (nums) => [...nums.filter((x) => x !== 0), ...nums.filter((x) => x === 0)];

console.log(moveZeroes([0, 1, 0, 3, 12]), moveZeroesSwap([0, 0, 1]));
// [ 1, 3, 12, 0, 0 ] [ 1, 0, 0 ]`,
      ts: `
function moveZeroes(nums: number[]): void {   // LeetCode signature: mutate, return nothing
  let w = 0;
  for (let r = 0; r < nums.length; r++) {
    if (nums[r] !== 0) {
      [nums[w], nums[r]] = [nums[r], nums[w]];
      w++;
    }
  }
}
const data = [0, 1, 0, 3, 12];
moveZeroes(data);
console.log(data);      // [ 1, 3, 12, 0, 0 ]`,
      py: `
def move_zeroes(nums):
    w = 0
    for r in range(len(nums)):
        if nums[r] != 0:
            nums[w], nums[r] = nums[r], nums[w]
            w += 1
    return nums

print(move_zeroes([0, 1, 0, 3, 12]))   # [1, 3, 12, 0, 0]

# not in place, but a nice one-liner: a stable sort by "is zero"
print(sorted([0, 1, 0, 3, 12], key=lambda x: x == 0))   # [1, 3, 12, 0, 0]`,
    }, { file: 'moveZeroes' }),
  },
  // 24 ────────────────────────────────────────────────────────────
  {
    short: 'Cost sheet', title: 'The cost sheet: time and memory of every array operation', tag: 'internals',
    scene: { zones: [z('c1', 40, 50, 280, 330, 'O(1)', 'build'), z('cn', 350, 50, 280, 330, 'O(n)', 'cache'), z('cl', 660, 50, 260, 330, 'O(n log n)', 'net')], nodes: [
      n('a1', 180, 120, 'arr[i] · at · length', { kind: 'code', mono: true }), n('a2', 180, 210, 'push · pop', { kind: 'code', mono: true, sub: 'amortised' }), n('a3', 180, 300, 'Set.has · Map.get', { kind: 'code', mono: true, sub: 'average' }),
      n('b1', 490, 120, 'shift · unshift · splice', { kind: 'code', mono: true }), n('b2', 490, 210, 'indexOf · includes · find', { kind: 'code', mono: true }), n('b3', 490, 300, 'map · filter · copy · flat', { kind: 'code', mono: true }),
      n('c1n', 790, 160, 'sort · toSorted', { kind: 'code', mono: true }), n('c2n', 790, 260, 'sorted() · list.sort()', { kind: 'code', mono: true })], edges: [], flows: [], h: 420 },
    facts: [['new array', 'O(n) memory'], ['in place', 'O(1) memory'], ['recursion', '+ O(depth) stack'], ['Set from array', 'O(n) time + memory']],
    body: [
      `<table class="t"><tr><th>Operation</th><th>JavaScript</th><th>Python</th><th>Time</th><th>Extra memory</th></tr>
<tr><td>Read / write by index</td><td><code>a[i]</code>, <code>a.at(i)</code></td><td><code>a[i]</code></td><td>O(1)</td><td>O(1)</td></tr>
<tr><td>Length</td><td><code>a.length</code></td><td><code>len(a)</code></td><td>O(1)</td><td>O(1)</td></tr>
<tr><td>Add / remove at end</td><td><code>push</code> / <code>pop</code></td><td><code>append</code> / <code>pop()</code></td><td>O(1)*</td><td>O(1)</td></tr>
<tr><td>Add / remove at front</td><td><code>unshift</code> / <code>shift</code></td><td><code>insert(0,x)</code> / <code>pop(0)</code></td><td>O(n)</td><td>O(1)</td></tr>
<tr><td>Insert / delete in middle</td><td><code>splice</code></td><td><code>insert</code> / <code>del</code></td><td>O(n)</td><td>O(1)</td></tr>
<tr><td>Search by value</td><td><code>indexOf</code>, <code>includes</code>, <code>find</code></td><td><code>in</code>, <code>index</code></td><td>O(n)</td><td>O(1)</td></tr>
<tr><td>Search in sorted</td><td>binary search</td><td><code>bisect</code></td><td>O(log n)</td><td>O(1)</td></tr>
<tr><td>Membership in a Set</td><td><code>set.has</code></td><td><code>x in s</code></td><td>O(1) avg</td><td>O(n) to build</td></tr>
<tr><td>Copy (shallow)</td><td><code>[...a]</code>, <code>slice</code></td><td><code>a[:]</code>, <code>copy()</code></td><td>O(n)</td><td>O(n)</td></tr>
<tr><td>Deep copy</td><td><code>structuredClone</code></td><td><code>deepcopy</code></td><td>O(total)</td><td>O(total)</td></tr>
<tr><td>map / filter / reduce</td><td>methods</td><td>comprehensions</td><td>O(n)</td><td>O(n) / O(n) / O(1)</td></tr>
<tr><td>Concatenate</td><td><code>concat</code>, spread</td><td><code>+</code>, <code>extend</code></td><td>O(n + m)</td><td>O(n + m)</td></tr>
<tr><td>Reverse</td><td><code>reverse</code> / <code>toReversed</code></td><td><code>reverse()</code> / <code>[::-1]</code></td><td>O(n)</td><td>O(1) / O(n)</td></tr>
<tr><td>Sort</td><td><code>sort</code> / <code>toSorted</code></td><td><code>sort()</code> / <code>sorted()</code></td><td>O(n log n)</td><td>O(n)</td></tr>
<tr><td>Flatten</td><td><code>flat(Infinity)</code></td><td>recursion</td><td>O(total)</td><td>O(total)</td></tr>
<tr><td>Join to string</td><td><code>join</code></td><td><code>"".join</code></td><td>O(total chars)</td><td>O(total chars)</td></tr></table>`,
      '* Amortised: usually O(1), with an occasional O(n) resize. **Memory rules of thumb:** anything that returns a *new* array costs O(n) memory; in-place work is O(1); recursion adds O(depth) for the call stack; building a Set or Map to speed up lookups costs O(n) memory — usually a great trade.',
      'You now have the full toolkit. Next: the **Practice** tab has 16 classic problems with a test runner and solutions in all three languages, then the scenario lab tests the traps from this lesson.',
    ],
    code: code3({
      js: `
// Same task, three costs: "does arr contain any duplicate?"

// O(n²) time, O(1) memory
const dupBrute = (a) => a.some((x, i) => a.indexOf(x) !== i);

// O(n log n) time, O(n) memory (sorted copy)
const dupSort = (a) => { const s = a.toSorted((x, y) => x - y); return s.some((x, i) => i > 0 && x === s[i - 1]); };

// O(n) time, O(n) memory — the usual best answer
const dupSet = (a) => new Set(a).size !== a.length;

console.log(dupBrute([1, 2, 1]), dupSort([1, 2, 3]), dupSet([4, 4]));   // true false true`,
      ts: `
// Choose the version by constraints:
//  n ≤ 1,000         → anything works
//  n ≤ 100,000       → need O(n log n) or better
//  memory is tight   → sort in place (O(1) extra) instead of a Set
function hasDuplicate(a: number[], lowMemory = false): boolean {
  if (lowMemory) {
    a.sort((x, y) => x - y);              // mutates, O(n log n)
    for (let i = 1; i < a.length; i++) if (a[i] === a[i - 1]) return true;
    return false;
  }
  return new Set(a).size !== a.length;    // O(n) time and memory
}
console.log(hasDuplicate([3, 1, 3]), hasDuplicate([3, 1, 2], true));   // true false`,
      py: `
def dup_brute(a):            # O(n²)
    return any(a[i] == a[j] for i in range(len(a)) for j in range(i + 1, len(a)))

def dup_sort(a):             # O(n log n)
    s = sorted(a)
    return any(s[i] == s[i - 1] for i in range(1, len(s)))

def dup_set(a):              # O(n)
    return len(set(a)) != len(a)

print(dup_brute([1, 2, 1]), dup_sort([1, 2, 3]), dup_set([4, 4]))   # True False True`,
    }, { file: 'costSheet' }),
  },
];
