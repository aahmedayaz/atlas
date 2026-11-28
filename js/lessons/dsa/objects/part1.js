// Object Manipulation — part 1: what an object is, keys, memory & hashing, CRUD, iterating, first practice.
import { n, e, f, z, code3 } from '../../../engine/build.js';

const note = (id, x, y, text) => n(id, x, y, text, { kind: 'note', icon: false });
const kv = (id, x, y, k, v, o = {}) => n(id, x, y, `${k}: ${v}`, { kind: 'cell', mono: true, ...o });

export const steps1 = [
  // 1 ─────────────────────────────────────────────────────────────
  {
    short: 'What is an object', title: 'An object is a set of labelled boxes (key → value)', tag: 'concept',
    scene: { zones: [z('obj', 300, 50, 360, 360, 'user', 'cache')], nodes: [
      n('code', 120, 230, 'const user = {…}', { kind: 'code', mono: true }),
      kv('k1', 480, 120, 'name', '"Ali"'), kv('k2', 480, 210, 'age', '30'), kv('k3', 480, 300, 'admin', 'true', { state: 'active' }),
      note('nt', 800, 230, 'read: user.age → 30')],
      edges: [e('code', 'k2', 'reference'), e('k2', 'nt', '', { style: 'dashed' })], flows: [f('code>k2', '', { kind: 'cache', every: 2.6 })], h: 440 },
    facts: [['JS', 'object { } · Map'], ['TS', 'interface · type · Record'], ['Python', 'dict { }'], ['lookup by key', 'O(1) average']],
    body: [
      'An array finds things by **position** (0, 1, 2…). An **[[object]]** finds things by **name**. Each entry is a **key → value** pair: `name → "Ali"`, `age → 30`. The key is the label on the box; the value is what is inside. Python calls this a **dictionary** (`dict`).',
      'Objects describe *one thing with several properties* (a user, a product, a config) or act as a *lookup table* (word → count, id → user). Reading a value by its key is **O(1)** on average — you do not search, you jump straight to it (the next steps show how).',
      'There are many ways to create one: a literal `{ }`, from a list of pairs, with computed key names, with no prototype at all, or from a class. TypeScript describes the **shape** with an `interface` or `type`, and `Record<K, V>` for lookup tables.',
    ],
    code: code3({
      js: `
// Way 1: object literal
const user = { name: 'Ali', age: 30, admin: true };

// Way 2: shorthand — variable name becomes the key
const name = 'Sara', age = 25;
const u2 = { name, age };                     // { name: 'Sara', age: 25 }

// Way 3: computed key names
const field = 'email';
const u3 = { [field]: 'a@b.c', [\`is_\${field}_ok\`]: true };

// Way 4: from a list of [key, value] pairs
const u4 = Object.fromEntries([['x', 1], ['y', 2]]);   // { x: 1, y: 2 }

// Way 5: empty lookup table with NO prototype (no inherited keys like "toString")
const dict = Object.create(null);
dict.apple = 3;

// Way 6: a class (a template for many objects of the same shape)
class Point { constructor(x, y) { this.x = x; this.y = y; } }
const p = new Point(1, 2);

// Way 7: a Map — keys of any type, built for lookups
const m = new Map([['a', 1], [42, 'number key']]);

// values can be anything, including functions (then we call them "methods")
const counter = { n: 0, inc() { this.n++; return this.n; } };
console.log(user.name, u2, u4, p.x, m.get(42), counter.inc());
// Ali { name: 'Sara', age: 25 } { x: 1, y: 2 } 1 number key 1`,
      ts: `
// describe the shape once, reuse it everywhere
interface User {
  name: string;
  age: number;
  admin?: boolean;          // optional
  readonly id: number;      // cannot be reassigned
}
const user: User = { id: 1, name: 'Ali', age: 30 };

// "type" works too, and can express unions
type Status = 'active' | 'banned';
type Account = { user: User; status: Status };

// lookup table: any string key → number
const stock: Record<string, number> = { apple: 3, pear: 0 };

// index signature: same idea inside an interface
interface Scores { [player: string]: number }
const s: Scores = { ali: 10 };

// keys limited to a known set
type Role = 'admin' | 'user';
const perms: Record<Role, string[]> = { admin: ['*'], user: ['read'] };

// Map with typed keys and values
const byId = new Map<number, User>([[1, user]]);
console.log(byId.get(1)?.name, perms.user);   // Ali [ 'read' ]`,
      py: `
# Python: dict
user = {"name": "Ali", "age": 30, "admin": True}

u2 = dict(name="Sara", age=25)              # keyword style (keys must be valid names)
u3 = dict([("x", 1), ("y", 2)])             # from pairs
u4 = dict(zip(["a", "b"], [1, 2]))          # from two lists
squares = {n: n * n for n in range(4)}      # dict comprehension {0: 0, 1: 1, 2: 4, 3: 9}
blank = dict.fromkeys(["a", "b"], 0)        # {'a': 0, 'b': 0}

# keys can be any HASHABLE value: str, int, float, bool, tuple…
grid = {(0, 0): "start", (2, 3): "goal"}

# a typed "shape" (optional): TypedDict or dataclass
from dataclasses import dataclass

@dataclass
class Point:
    x: int
    y: int

p = Point(1, 2)
print(user["name"], u3, squares[3], grid[(2, 3)], p.x)   # Ali {'x': 1, 'y': 2} 9 goal 1`,
    }, { file: 'createObjects' }),
  },
  // 2 ─────────────────────────────────────────────────────────────
  {
    short: 'Keys & order', title: 'Keys: what can be a key, and in what order keys come back', tag: 'internals',
    scene: { nodes: [
      n('src', 170, 120, "{ b: 1, 2: 'x', a: 3, 1: 'y' }", { kind: 'code', mono: true }),
      n('out', 640, 120, "keys → ['1', '2', 'b', 'a']", { kind: 'code', mono: true, state: 'upd' }),
      n('r1', 400, 280, '1. integer-like keys, ascending', { kind: 'note', icon: false }),
      n('r2', 400, 350, '2. other strings, in insertion order', { kind: 'note', icon: false }),
      n('r3', 400, 420, '3. symbols, in insertion order', { kind: 'note', icon: false })],
      edges: [e('src', 'out', 'Object.keys')], flows: [f('src>out', '', { kind: 'code', every: 2.6 })], h: 470 },
    facts: [['JS object keys', 'strings & symbols'], ['obj[1] and obj["1"]', 'the same key'], ['Map keys', 'any value'], ['Python dict keys', 'any hashable value']],
    body: [
      'In a JavaScript **object**, keys are always **strings** (or Symbols). A number key is converted: `obj[1]` and `obj["1"]` are the same slot, and `obj[{}]` uses the key `"[object Object]"` — a classic bug. If you need real numbers, objects or arrays as keys, use a **Map**.',
      'Key **order** is defined: integer-like keys come first in ascending order, then the other string keys in the order you added them. So `{ b: 1, 2: "x", a: 3, 1: "y" }` lists `1, 2, b, a`. A **Map** always keeps pure insertion order, whatever the key type.',
      'In **Python**, keys can be any **[[hashable]]** value: strings, numbers, booleans, tuples (but not lists or dicts, because they can change). Since Python 3.7 a dict always keeps **insertion order**. Note `1`, `1.0` and `True` are equal in Python, so they count as the same key.',
    ],
    code: code3({
      js: `
const o = { b: 1, 2: 'x', a: 3, 1: 'y' };
console.log(Object.keys(o));   // [ '1', '2', 'b', 'a' ]

o[1] === o['1'];               // true — number keys become strings
const k = {};
o[k] = 'oops';                 // key becomes "[object Object]"
console.log(Object.keys(o).at(-1));   // [object Object]

// Map: any key, insertion order kept
const m = new Map();
m.set(2, 'two').set('2', 'string two').set(k, 'object key');
console.log(m.size, m.get(2), m.get('2'), m.get(k));   // 3 two string two object key

// Symbol keys: hidden from keys/JSON, good for "private-ish" metadata
const ID = Symbol('id');
const rec = { [ID]: 7, name: 'x' };
console.log(Object.keys(rec), rec[ID]);    // [ 'name' ] 7`,
      ts: `
// TS knows object keys are strings: keyof gives the literal names
type User = { name: string; age: number };
type UserKey = keyof User;                 // 'name' | 'age'

function pluck<T, K extends keyof T>(obj: T, key: K): T[K] {
  return obj[key];
}
const age: number = pluck({ name: 'Ali', age: 30 }, 'age');
// pluck({ name: 'Ali', age: 30 }, 'email');  ✗ not a key of the object

// Object.keys returns string[], not (keyof T)[] — because objects may have extra keys
const u: User = { name: 'Ali', age: 30 };
for (const key of Object.keys(u) as (keyof User)[]) console.log(key, u[key]);

// Map with object keys
const visits = new Map<object, number>();
visits.set(u, 1);
console.log(age, visits.get(u));   // 30 1`,
      py: `
d = {"b": 1, 2: "x", "a": 3, 1: "y"}
print(list(d))                # ['b', 2, 'a', 1]   pure insertion order

d2 = {1: "int", 1.0: "float", True: "bool"}
print(d2)                     # {1: 'bool'}  — 1 == 1.0 == True, same key!

ok = {(1, 2): "tuple keys are fine"}
# bad = {[1, 2]: "x"}         # TypeError: unhashable type: 'list'

# frozenset works as a key (immutable set)
pairs = {frozenset({"a", "b"}): 1}
print(pairs[frozenset({"b", "a"})])   # 1`,
    }, { file: 'keys' }),
  },
  // 3 ─────────────────────────────────────────────────────────────
  {
    short: 'Hashing & memory', title: 'How O(1) lookup works: hash tables, shapes and memory', tag: 'internals',
    scene: { nodes: [
      n('key', 120, 220, 'key "age"', { kind: 'key', mono: true }),
      n('hash', 340, 220, 'hash("age") % 8 = 5', { kind: 'cpu', mono: true, state: 'active' }),
      ...[0, 1, 2, 3, 4, 5, 6, 7].map((i) => n(`b${i}`, 560 + (i % 4) * 92, i < 4 ? 140 : 300, i === 5 ? 'age:30' : i === 2 ? 'name:Ali' : '·', { kind: 'cell', sub: `bucket ${i}`, state: i === 5 ? 'ok' : i === 2 ? undefined : 'dim' }))],
      edges: [e('key', 'hash'), e('hash', 'b5', 'jump straight here')], flows: [f('key>hash', '', { kind: 'key', every: 2.4 }), f('hash>b5', '', { kind: 'cpu', every: 2.4, delay: 0.6 })], h: 420 },
    facts: [['get / set / has', 'O(1) average'], ['worst case', 'O(n) (all keys collide)'], ['grows', 'when ~2/3 full → rehash'], ['memory', 'more per item than an array']],
    body: [
      'A dictionary is built on a **[[hash-map|hash table]]**: an array of slots (“buckets”). A **hash function** turns the key into a number; `number % slots` picks the bucket. To read `age`, compute the hash and jump straight to its bucket — no scanning. That is why get, set, delete and “has” are **O(1) on average**.',
      'Two keys can land in the same bucket — a **collision**. The table then tries another slot (or chains entries). Good hash functions make collisions rare, so lookups stay O(1) on average; the theoretical worst case is O(n). When the table gets about two-thirds full it **grows** (allocates more buckets and re-inserts everything) — O(n) once in a while, amortised O(1) per insert, just like array push.',
      '**JavaScript engines** add another trick for objects: V8 gives objects with the same keys added in the same order a shared **[[hidden-class|hidden class]]** (“shape”) and reads properties at fixed offsets, like a C struct. Adding keys in different orders, or using `delete`, can push an object into slower **dictionary mode**. For lookup tables with keys added and removed at runtime, a **Map** is designed for exactly that.',
      'Memory: a hash table keeps spare slots and stores each key, so it costs noticeably more memory per item than an array. CPython’s dict uses a compact layout (a small index array plus a dense entries array) which also preserves insertion order.',
    ],
    code: code3({
      js: `
// a toy hash table, to see the idea (real engines are far more optimised)
class HashTable {
  constructor(size = 8) { this.buckets = Array.from({ length: size }, () => []); this.count = 0; }
  #hash(key) {                       // string → bucket index
    let h = 0;
    for (const ch of String(key)) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
    return h % this.buckets.length;
  }
  set(key, value) {
    const bucket = this.buckets[this.#hash(key)];
    const entry = bucket.find((e) => e[0] === key);
    if (entry) entry[1] = value; else { bucket.push([key, value]); this.count++; }
    if (this.count > this.buckets.length * 0.75) this.#grow();   // keep buckets short
  }
  get(key) { return this.buckets[this.#hash(key)].find((e) => e[0] === key)?.[1]; }
  #grow() {
    const old = this.buckets.flat();
    this.buckets = Array.from({ length: this.buckets.length * 2 }, () => []);
    this.count = 0;
    for (const [k, v] of old) this.set(k, v);
  }
}
const t = new HashTable();
t.set('name', 'Ali'); t.set('age', 30);
console.log(t.get('age'), t.get('nope'));   // 30 undefined

// V8 tip: same keys in the same order → shared shape → fast
const a = { x: 1, y: 2 }, b = { x: 3, y: 4 };   // same shape
const c = { y: 2, x: 1 };                        // different shape (order differs)`,
      ts: `
// A typed toy hash map with separate chaining
class HashMap<K extends string | number, V> {
  private buckets: [K, V][][] = Array.from({ length: 8 }, () => []);
  private hash(key: K): number {
    let h = 0;
    for (const ch of String(key)) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
    return h % this.buckets.length;
  }
  set(key: K, value: V): void {
    const b = this.buckets[this.hash(key)];
    const e = b.find(([k]) => k === key);
    e ? (e[1] = value) : b.push([key, value]);
  }
  get(key: K): V | undefined { return this.buckets[this.hash(key)].find(([k]) => k === key)?.[1]; }
}
const hm = new HashMap<string, number>();
hm.set('a', 1);
console.log(hm.get('a'));   // 1`,
      py: `
import sys

# Python exposes the hash function directly
print(hash("age") == hash("age"))      # True  — same key, same hash (within one run)
print(hash((1, 2)) == hash((1, 2)))    # True  — tuples are hashable

# a custom class can be a key if it defines __hash__ and __eq__ consistently
class Point:
    def __init__(self, x, y): self.x, self.y = x, y
    def __eq__(self, o): return (self.x, self.y) == (o.x, o.y)
    def __hash__(self): return hash((self.x, self.y))

seen = {Point(1, 2): "visited"}
print(seen[Point(1, 2)])               # visited

# memory: dicts reserve spare room
print(sys.getsizeof({}), sys.getsizeof({i: i for i in range(10)}))   # grows in steps`,
    }, { file: 'hashing' }),
    interview: '“How does a hash map give O(1) lookups?” → hash the key to a bucket index, handle collisions (chaining or open addressing), resize when the load factor passes a threshold. Mention the O(n) worst case and why good hashing avoids it.',
  },
  // 4 ─────────────────────────────────────────────────────────────
  {
    short: 'Read', title: 'CRUD part 1 — Read: dot, brackets, optional chaining, defaults', tag: 'code',
    scene: { zones: [z('obj', 300, 50, 360, 370, 'user', 'cache')], nodes: [
      kv('k1', 480, 120, 'name', '"Ali"', { state: 'ok' }), kv('k2', 480, 220, 'address', '{ city }'), kv('k3', 480, 320, 'tags', '[ ]'),
      n('q1', 120, 120, 'user.name', { kind: 'code', mono: true }), n('q2', 120, 300, 'user.phone?.number ?? "n/a"', { kind: 'code', mono: true, state: 'upd' }),
      note('nt', 800, 300, 'missing → undefined, not a crash')],
      edges: [e('q1', 'k1', '"Ali"'), e('q2', 'nt', 'safe')], flows: [f('q1>k1', '', { kind: 'code', every: 2.6 })], h: 460 },
    facts: [['obj.key / obj[key]', 'O(1)'], ['missing key (JS)', 'undefined'], ['missing key (Python d[k])', 'KeyError'], ['safe read', '?. · ?? · d.get(k, default)']],
    body: [
      '**Dot notation** `user.name` is for keys you know while writing the code. **Bracket notation** `user[key]` is for keys stored in a variable, or keys that are not valid names (`obj["first-name"]`, `obj["2"]`).',
      'Reading a missing key in JavaScript gives `undefined` — and reading *a property of* that undefined crashes (`Cannot read properties of undefined`). **Optional chaining** `a?.b?.c` stops and returns `undefined` at the first missing link. **Nullish coalescing** `x ?? fallback` supplies a default only for `null`/`undefined` (unlike `||`, which also replaces `0`, `""` and `false`).',
      'Python is stricter: `d["missing"]` raises `KeyError`. Use `d.get("k")` (returns `None`) or `d.get("k", default)`. To test for a key: `"k" in d` (Python), `"k" in obj` or `Object.hasOwn(obj, "k")` (JS). The difference: `in` also finds *inherited* keys such as `toString`.',
      '**Destructuring** reads several keys at once, with renames and defaults.',
    ],
    code: code3({
      js: `
const user = { name: 'Ali', 'first-name': 'Ali', address: { city: 'Karachi' }, tags: [], score: 0 };

user.name;                    // 'Ali'
user['first-name'];           // brackets: key is not a valid identifier
const key = 'name';
user[key];                    // brackets: key in a variable

user.phone;                   // undefined (no error)
// user.phone.number;         // ✗ TypeError: Cannot read properties of undefined
user.phone?.number;           // undefined  — optional chaining
user.address?.city;           // 'Karachi'
user.tags?.[0];               // undefined  — also works with [] and ()
user.notify?.();              // calls only if it exists

user.score || 10;             // 10  ✗ 0 is falsy, replaced!
user.score ?? 10;             // 0   ✓ only null/undefined are replaced

// does the key exist?
'name' in user;               // true
'toString' in user;           // true  ← inherited from Object.prototype
Object.hasOwn(user, 'toString'); // false ← own keys only (ES2022)

// destructuring: several reads, rename, default, nested
const { name, address: { city }, role = 'guest', score: points } = user;
console.log(name, city, role, points);   // Ali Karachi guest 0`,
      ts: `
interface User { name: string; address?: { city: string }; nick?: string }
const user: User = { name: 'Ali' };

// TS forces you to handle the optional parts
const city: string = user.address?.city ?? 'unknown';
// const bad = user.address.city;   ✗ 'user.address' is possibly 'undefined'

// dynamic keys: index with keyof to stay type-safe
function read<T extends object, K extends keyof T>(o: T, k: K): T[K] { return o[k]; }
const n: string = read(user, 'name');

// Record lookups may be missing at runtime — say so in the type
const prices: Record<string, number | undefined> = { tea: 2 };
const coffee = prices['coffee'] ?? 0;
console.log(city, n, coffee);   // unknown Ali 0`,
      py: `
user = {"name": "Ali", "address": {"city": "Karachi"}, "score": 0}

user["name"]                       # 'Ali'
# user["phone"]                    # KeyError: 'phone'
user.get("phone")                  # None
user.get("phone", "n/a")           # 'n/a'
user.get("address", {}).get("city")   # 'Karachi' — safe nested read

"name" in user                     # True  (keys only, O(1))
"Ali" in user.values()             # True  (values: O(n) scan)

score = user.get("score") or 10    # 10  ✗ 0 is falsy
score = user.get("score", 10)      # 0   ✓ default only if the key is missing

# unpacking specific keys
name, city = user["name"], user["address"]["city"]
match user:                        # structural pattern matching (3.10+)
    case {"name": str(n), "address": {"city": c}}:
        print(n, c)                # Ali Karachi`,
    }, { file: 'readObject' }),
  },
  // 5 ─────────────────────────────────────────────────────────────
  {
    short: 'Create & update', title: 'CRUD part 2 — Create and Update keys (and merge order)', tag: 'code',
    scene: { nodes: [
      n('a', 150, 110, '{ theme: "light", size: 12 }', { kind: 'code', mono: true, sub: 'defaults' }),
      n('b', 150, 300, '{ size: 16 }', { kind: 'code', mono: true, sub: 'user choice' }),
      n('m', 620, 205, '{ theme: "light", size: 16 }', { kind: 'code', mono: true, state: 'ok', sub: '{ ...defaults, ...choice }' })],
      edges: [e('a', 'm', '1st'), e('b', 'm', '2nd wins')], flows: [f('b>m', 'size', { kind: 'code', every: 2.6 })], h: 400 },
    facts: [['add / update one key', 'O(1) average'], ['spread / assign k keys', 'O(k)'], ['later key', 'wins'], ['Python 3.9+', 'd1 | d2']],
    body: [
      'Adding and updating are the same operation: `obj.key = value`. If the key exists, it is replaced; if not, it is created. Both are O(1) on average.',
      'To combine objects, **spread** `{ ...a, ...b }` or `Object.assign(target, a, b)`. When both have the same key, the **later one wins**. That gives the classic defaults pattern: `{ ...defaults, ...userOptions }`. Spread creates a new object; `Object.assign(target, …)` mutates `target`. Both are shallow and cost O(total keys).',
      'Python: `d[k] = v`, `d.update(other)` (mutates), `d1 | d2` (new dict, 3.9+), `d |= other`. For “add only if missing” use `d.setdefault(k, default)`; for counting and grouping, `defaultdict` and `Counter` remove the boilerplate.',
    ],
    code: code3({
      js: `
const cfg = { theme: 'light' };

cfg.size = 12;                   // create
cfg.size = 16;                   // update
cfg['font-family'] = 'mono';     // brackets for odd names
const k = 'lang';
cfg[k] = 'en';                   // computed key

// merge: later wins
const defaults = { theme: 'light', size: 12, debug: false };
const choice = { size: 16 };
const merged = { ...defaults, ...choice };              // new object
Object.assign(defaults, choice);                        // mutates defaults

// add only if missing
cfg.retries ??= 3;               // logical nullish assignment (ES2021)
cfg.retries ??= 9;               // stays 3

// counting pattern
const count = {};
for (const w of ['a', 'b', 'a']) count[w] = (count[w] ?? 0) + 1;

// conditional keys without if-statements
const isAdmin = true;
const user = { name: 'Ali', ...(isAdmin && { role: 'admin' }) };
console.log(merged, cfg.retries, count, user);
// { theme: 'light', size: 16, debug: false } 3 { a: 2, b: 1 } { name: 'Ali', role: 'admin' }`,
      ts: `
interface Options { theme: 'light' | 'dark'; size: number; debug: boolean }
const defaults: Options = { theme: 'light', size: 12, debug: false };

// Partial<T>: every key optional — perfect for "overrides"
function withDefaults(choice: Partial<Options>): Options {
  return { ...defaults, ...choice };
}
const o = withDefaults({ size: 16 });

// adding a key that is not in the type is an error
// o.colour = 'red';     ✗ Property 'colour' does not exist on type 'Options'

// a growing lookup table
const count: Record<string, number> = {};
for (const w of ['a', 'b', 'a']) count[w] = (count[w] ?? 0) + 1;
console.log(o, count);   // { theme: 'light', size: 16, debug: false } { a: 2, b: 1 }`,
      py: `
from collections import defaultdict, Counter

cfg = {"theme": "light"}
cfg["size"] = 12          # create
cfg["size"] = 16          # update
cfg.update({"lang": "en", "size": 18})    # several at once (mutates)

defaults = {"theme": "light", "size": 12}
choice = {"size": 16}
merged = defaults | choice                # new dict, later wins (3.9+)
merged2 = {**defaults, **choice}          # works on older Pythons

cfg.setdefault("retries", 3)              # only if missing → 3
cfg.setdefault("retries", 9)              # stays 3

count = {}
for w in ["a", "b", "a"]:
    count[w] = count.get(w, 0) + 1

groups = defaultdict(list)                # missing key → automatically []
groups["fruit"].append("apple")

print(merged, cfg["retries"], count, Counter("abca"))
# {'theme': 'light', 'size': 16} 3 {'a': 2, 'b': 1} Counter({'a': 2, 'b': 1, 'c': 1})`,
    }, { file: 'updateObject' }),
  },
  // 6 ─────────────────────────────────────────────────────────────
  {
    short: 'Delete', title: 'CRUD part 3 — Delete keys: delete, rest-omit, pop', tag: 'code',
    scene: { zones: [z('obj', 300, 50, 360, 370, 'user', 'cache')], nodes: [
      kv('k1', 480, 120, 'name', '"Ali"'), kv('k2', 480, 220, 'password', '"••••"', { state: 'del' }), kv('k3', 480, 320, 'email', '"a@b.c"'),
      n('omit', 820, 220, 'const { password, ...safe } = user', { kind: 'code', mono: true, state: 'ok' })],
      edges: [e('k2', 'omit', 'leave out')], flows: [], h: 440 },
    facts: [['delete obj.k', 'O(1), mutates'], ['rest omit', 'O(n), new object'], ['del d[k] / d.pop(k)', 'O(1)'], ['clear all', 'd.clear() · new {}']],
    body: [
      '`delete obj.key` removes the key from the object (mutating it) and returns `true`. It works, but in V8 it can switch the object into slower dictionary mode — fine for occasional use; avoid it in hot loops over many objects. Setting a value to `undefined` is **not** deleting: the key still exists (`"key" in obj` is true).',
      'The immutable way is **rest destructuring**: `const { password, ...safe } = user` creates `safe` with every key except `password`. Perfect for stripping secrets before sending data to a client.',
      'Python: `del d[k]` (KeyError if missing), `d.pop(k, default)` (returns the value, safe with a default), `d.popitem()` (removes the last inserted pair), `d.clear()`. To omit keys immutably, use a comprehension.',
    ],
    code: code3({
      js: `
const user = { name: 'Ali', password: 'secret', email: 'a@b.c', temp: 1 };

delete user.temp;                       // mutates, returns true
console.log('temp' in user);            // false

const u2 = { a: 1 };
u2.a = undefined;
console.log('a' in u2, Object.keys(u2)); // true [ 'a' ]  ← still there!

// immutable omit with rest destructuring
const { password, ...safe } = user;
console.log(safe);                      // { name: 'Ali', email: 'a@b.c' }

// omit several keys by list
const omit = (obj, keys) => Object.fromEntries(Object.entries(obj).filter(([k]) => !keys.includes(k)));
const pick = (obj, keys) => Object.fromEntries(keys.filter((k) => k in obj).map((k) => [k, obj[k]]));
console.log(omit(user, ['password']), pick(user, ['name']));
// { name: 'Ali', email: 'a@b.c' } { name: 'Ali' }

// Map deletes are cheap and designed for it
const m = new Map([['a', 1]]);
m.delete('a'); m.clear();`,
      ts: `
interface User { name: string; password: string; email: string }

// Omit<T, K> and Pick<T, K> describe the result types
type PublicUser = Omit<User, 'password'>;

function toPublic({ password, ...rest }: User): PublicUser {
  return rest;
}
function omit<T extends object, K extends keyof T>(obj: T, ...keys: K[]): Omit<T, K> {
  const out = { ...obj };
  for (const k of keys) delete out[k];
  return out;
}
const u: User = { name: 'Ali', password: 'x', email: 'a@b.c' };
console.log(toPublic(u), omit(u, 'email', 'password'));
// { name: 'Ali', email: 'a@b.c' } { name: 'Ali' }`,
      py: `
user = {"name": "Ali", "password": "secret", "email": "a@b.c", "temp": 1}

del user["temp"]                       # KeyError if missing
pw = user.pop("password")              # returns 'secret'
user.pop("missing", None)              # safe with a default
last = user.popitem()                  # ('email', 'a@b.c') — last inserted

full = {"name": "Ali", "password": "x", "email": "a@b.c"}
safe = {k: v for k, v in full.items() if k != "password"}   # immutable omit
picked = {k: full[k] for k in ("name",) if k in full}
print(safe, picked, last)
# {'name': 'Ali', 'email': 'a@b.c'} {'name': 'Ali'} ('email', 'a@b.c')`,
    }, { file: 'deleteKeys' }),
  },
  // 7 ─────────────────────────────────────────────────────────────
  {
    short: 'Iterating', title: 'Iterating over keys, values and entries', tag: 'code',
    scene: { nodes: [
      n('o', 140, 220, '{ a: 1, b: 2 }', { kind: 'code', mono: true }),
      n('k', 520, 100, "Object.keys → ['a', 'b']", { kind: 'cell', mono: true }), n('v', 520, 220, 'Object.values → [1, 2]', { kind: 'cell', mono: true }),
      n('en', 520, 340, "Object.entries → [['a',1], ['b',2]]", { kind: 'cell', mono: true, state: 'ok' })],
      edges: [e('o', 'k'), e('o', 'v'), e('o', 'en')], flows: [f('o>en', '', { kind: 'code', every: 2.4 })], h: 430 },
    facts: [['keys / values / entries', 'O(n), new array'], ['for…in', 'includes inherited keys'], ['Python .items()', 'live view, no copy'], ['change size while looping', '✗ error / bugs']],
    body: [
      'Objects are not directly iterable with `for…of`. Turn them into arrays first: `Object.keys(o)` (keys), `Object.values(o)` (values), or `Object.entries(o)` (`[key, value]` pairs — the most useful, because you can destructure: `for (const [k, v] of Object.entries(o))`). Each builds a new array: O(n) time and memory.',
      '`for (const k in o)` also works but visits **inherited** enumerable keys too (from the prototype chain). Guard it with `Object.hasOwn(o, k)` or just use `Object.keys`. A **Map** is directly iterable and yields `[key, value]` pairs in insertion order.',
      'Python: `for k in d` (keys), `d.values()`, `d.items()` (pairs). These are **views**: they do not copy, and they reflect later changes. Adding or removing keys while looping raises `RuntimeError: dictionary changed size during iteration` — loop over `list(d)` instead.',
    ],
    code: code3({
      js: `
const prices = { tea: 2, coffee: 3, cake: 5 };

for (const k of Object.keys(prices)) console.log(k);
for (const v of Object.values(prices)) console.log(v);
for (const [item, price] of Object.entries(prices)) console.log(item, price);

// for...in: careful with inherited keys
const base = { inherited: true };
const child = Object.create(base);
child.own = 1;
for (const k in child) console.log(k);                       // own, inherited
for (const k in child) if (Object.hasOwn(child, k)) console.log(k); // own

// Map is iterable directly
const m = new Map(Object.entries(prices));
for (const [k, v] of m) console.log(k, v);

// sum of values, count of keys
const total = Object.values(prices).reduce((a, b) => a + b, 0);
const size = Object.keys(prices).length;     // O(n) — a Map has m.size in O(1)
console.log(total, size, m.size);            // 10 3 3`,
      ts: `
const prices: Record<string, number> = { tea: 2, coffee: 3, cake: 5 };

// entries are typed [string, number][]
for (const [item, price] of Object.entries(prices)) {
  console.log(item.toUpperCase(), price.toFixed(2));
}

// typed entries helper for objects with known keys
type Entries<T> = { [K in keyof T]: [K, T[K]] }[keyof T][];
const typedEntries = <T extends object>(o: T) => Object.entries(o) as Entries<T>;
const user = { name: 'Ali', age: 30 };
for (const [k, v] of typedEntries(user)) console.log(k, v);   // k: 'name' | 'age'`,
      py: `
prices = {"tea": 2, "coffee": 3, "cake": 5}

for k in prices:                  # keys
    print(k)
for v in prices.values():
    print(v)
for item, price in prices.items():
    print(item, price)
for i, (k, v) in enumerate(prices.items()):   # with a counter
    print(i, k, v)

# views are live
keys = prices.keys()
prices["juice"] = 4
print(list(keys))                 # ['tea', 'coffee', 'cake', 'juice']

# ✗ changing size while iterating
# for k in prices: del prices[k]  → RuntimeError
for k in list(prices):            # ✓ iterate over a copy of the keys
    if prices[k] > 3:
        del prices[k]
print(prices, sum(prices.values()))   # {'tea': 2, 'coffee': 3} 5`,
    }, { file: 'iterateObject' }),
  },
  // 8 ─────────────────────────────────────────────────────────────
  {
    short: 'Practice: counting', title: 'Practice — count words: the frequency-map pattern', tag: 'practice',
    scene: { nodes: [
      n('txt', 150, 210, '"the cat and the hat"', { kind: 'code', mono: true }),
      kv('c1', 560, 90, 'the', '2', { state: 'upd' }), kv('c2', 560, 170, 'cat', '1'), kv('c3', 560, 250, 'and', '1'), kv('c4', 560, 330, 'hat', '1'),
      note('top', 820, 210, 'most common: the (2)')],
      edges: [e('txt', 'c1', 'count[w]++')], flows: [f('txt>c1', 'the', { kind: 'code', every: 2.2 })], h: 430 },
    facts: [['time', 'O(n) words'], ['space', 'O(unique words)'], ['pattern', 'frequency map'], ['used in', 'anagrams, top-k, majority']],
    body: [
      '**Problem:** given a sentence, count how many times each word appears and find the most common one.',
      '**Plan:** split into words; for each word, add 1 to its counter in a map (start at 0 if missing); then scan the map once for the biggest count. Every word is touched once: O(n) time; the map holds one entry per *distinct* word.',
      'This **frequency map** is the most reused pattern after “running best”. It answers: is this an anagram? which item is the majority? what are the top-k? are there duplicates? Learn to write it in your sleep — the code shows four ways.',
    ],
    code: code3({
      js: `
const text = 'the cat and the hat';
const words = text.split(' ');

// Way 1: plain object + ??
const count = {};
for (const w of words) count[w] = (count[w] ?? 0) + 1;

// Way 2: Map (any key type, has .size, no prototype surprises)
const m = new Map();
for (const w of words) m.set(w, (m.get(w) ?? 0) + 1);

// Way 3: reduce
const count3 = words.reduce((acc, w) => ({ ...acc, [w]: (acc[w] ?? 0) + 1 }), {});
// ✗ the spread copies acc every time → O(n²). Mutate acc instead:
const count4 = words.reduce((acc, w) => { acc[w] = (acc[w] ?? 0) + 1; return acc; }, {});

// most common: one pass over the entries
let best = null, bestN = 0;
for (const [w, c] of m) if (c > bestN) { best = w; bestN = c; }

// top 2 by count
const top2 = [...m].sort((a, b) => b[1] - a[1]).slice(0, 2);
console.log(count, best, bestN, top2);
// { the: 2, cat: 1, and: 1, hat: 1 } the 2 [ [ 'the', 2 ], [ 'cat', 1 ] ]`,
      ts: `
function wordCount(text: string): Map<string, number> {
  const m = new Map<string, number>();
  for (const w of text.toLowerCase().match(/[a-z']+/g) ?? []) m.set(w, (m.get(w) ?? 0) + 1);
  return m;
}
function mostCommon<K>(m: Map<K, number>): [K, number] | undefined {
  let best: [K, number] | undefined;
  for (const e of m) if (!best || e[1] > best[1]) best = e;
  return best;
}
const m = wordCount('The cat and the hat.');
console.log(mostCommon(m));   // [ 'the', 2 ]`,
      py: `
from collections import Counter, defaultdict

words = "the cat and the hat".split()

count = {}
for w in words:
    count[w] = count.get(w, 0) + 1

dd = defaultdict(int)
for w in words:
    dd[w] += 1

c = Counter(words)                   # the built-in tool for this
print(count, c.most_common(1), c.most_common(2))
# {'the': 2, 'cat': 1, 'and': 1, 'hat': 1} [('the', 2)] [('the', 2), ('cat', 1)]

best = max(count, key=count.get)     # key with the largest value
print(best)                          # the`,
    }, { file: 'wordCount' }),
    callout: { kind: 'bad', title: 'The O(n²) reduce', text: '`reduce((acc, w) => ({ ...acc, [w]: … }), {})` looks elegant but copies the whole accumulator on every word. Mutating the accumulator you created inside `reduce` is safe and O(n).' },
  },
];
