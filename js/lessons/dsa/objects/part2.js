// Object Manipulation — part 2: transform, method tour, Map vs Object, references, copies, merging, nested paths.
import { n, e, f, z, code3 } from '../../../engine/build.js';

const note = (id, x, y, text) => n(id, x, y, text, { kind: 'note', icon: false });
const kv = (id, x, y, k, v, o = {}) => n(id, x, y, `${k}: ${v}`, { kind: 'cell', mono: true, ...o });

export const steps2 = [
  // 9 ─────────────────────────────────────────────────────────────
  {
    short: 'Transform', title: 'Transforming objects: entries → map/filter → fromEntries', tag: 'concept',
    scene: { nodes: [
      n('o', 170, 100, '{ tea: 2, cake: 5 }', { kind: 'code', mono: true }),
      n('en', 600, 100, "[['tea',2], ['cake',5]]", { kind: 'cell', mono: true }),
      n('mp', 600, 290, "[['tea',2.2], ['cake',5.5]]", { kind: 'cell', mono: true, state: 'upd' }),
      n('back', 170, 290, '{ tea: 2.2, cake: 5.5 }', { kind: 'code', mono: true, state: 'ok' })],
      edges: [e('o', 'en', 'entries'), e('en', 'mp', 'map'), e('mp', 'back', 'fromEntries')],
      flows: [f('o>en', '', { kind: 'code', every: 3 }), f('en>mp', '', { kind: 'cell', every: 3, delay: 0.7 }), f('mp>back', '', { kind: 'cell', every: 3, delay: 1.4 })], h: 380 },
    facts: [['pattern', 'entries → array methods → fromEntries'], ['cost', 'O(n) time, O(n) memory'], ['Python', 'dict comprehension'], ['result', 'a new object']],
    body: [
      'Objects have no `map` or `filter`. The standard trick is a round trip through an array: **`Object.entries(obj)`** gives `[key, value]` pairs → use any array method → **`Object.fromEntries(pairs)`** turns them back into an object. Python does it directly with a **dict comprehension**: `{k: v * 1.1 for k, v in d.items() if v > 0}`.',
      'With this one pattern you can: change every value (prices + tax), filter keys (keep only in-stock items), rename keys (snake_case → camelCase), **invert** an object (value → key), or pick/omit keys. Each is one O(n) pass that returns a new object, leaving the original untouched.',
    ],
    code: code3({
      js: `
const prices = { tea: 2, cake: 5, soup: 0 };

// map values
const withTax = Object.fromEntries(Object.entries(prices).map(([k, v]) => [k, +(v * 1.1).toFixed(2)]));
// filter keys
const available = Object.fromEntries(Object.entries(prices).filter(([, v]) => v > 0));
// rename keys
const upper = Object.fromEntries(Object.entries(prices).map(([k, v]) => [k.toUpperCase(), v]));
// invert: value → key
const byPrice = Object.fromEntries(Object.entries(prices).map(([k, v]) => [v, k]));

// reusable helpers
const mapValues = (o, fn) => Object.fromEntries(Object.entries(o).map(([k, v]) => [k, fn(v, k)]));
const filterObj = (o, test) => Object.fromEntries(Object.entries(o).filter(([k, v]) => test(v, k)));

// snake_case → camelCase keys
const camel = (s) => s.replace(/_([a-z])/g, (_, c) => c.toUpperCase());
const apiRow = { user_id: 7, first_name: 'Ali' };
const clean = Object.fromEntries(Object.entries(apiRow).map(([k, v]) => [camel(k), v]));

// without any methods: a plain loop
const doubled = {};
for (const k in prices) if (Object.hasOwn(prices, k)) doubled[k] = prices[k] * 2;
console.log(withTax, available, byPrice, clean, mapValues(prices, (v) => v + 1));
// { tea: 2.2, cake: 5.5, soup: 0 } { tea: 2, cake: 5 } { '0': 'soup', '2': 'tea', '5': 'cake' } { userId: 7, firstName: 'Ali' } { tea: 3, cake: 6, soup: 1 }`,
      ts: `
// keep keys, change value type
function mapValues<T extends object, U>(o: T, fn: (v: T[keyof T], k: keyof T) => U): Record<keyof T, U> {
  const out = {} as Record<keyof T, U>;
  for (const k of Object.keys(o) as (keyof T)[]) out[k] = fn(o[k], k);
  return out;
}
const prices = { tea: 2, cake: 5 };
const labels = mapValues(prices, (v) => \`$\${v}\`);   // { tea: string; cake: string }

// invert with a typed result
function invert<K extends string, V extends PropertyKey>(o: Record<K, V>): Record<V, K> {
  const out = {} as Record<V, K>;
  for (const k of Object.keys(o) as K[]) out[o[k]] = k;
  return out;
}
console.log(labels, invert({ a: 'x', b: 'y' }));   // { tea: '$2', cake: '$5' } { x: 'a', y: 'b' }`,
      py: `
prices = {"tea": 2, "cake": 5, "soup": 0}

with_tax = {k: round(v * 1.1, 2) for k, v in prices.items()}
available = {k: v for k, v in prices.items() if v > 0}
upper = {k.upper(): v for k, v in prices.items()}
by_price = {v: k for k, v in prices.items()}          # invert

import re
def camel(s):
    return re.sub(r"_([a-z])", lambda m: m.group(1).upper(), s)
clean = {camel(k): v for k, v in {"user_id": 7, "first_name": "Ali"}.items()}

print(with_tax, available, by_price, clean)
# {'tea': 2.2, 'cake': 5.5, 'soup': 0.0} {'tea': 2, 'cake': 5} {2: 'tea', 5: 'cake', 0: 'soup'} {'userId': 7, 'firstName': 'Ali'}`,
    }, { file: 'transformObject' }),
    callout: { kind: 'warn', title: 'Inverting loses data on duplicates', text: 'If two keys share a value, the inverted object keeps only the last one. Invert into `value → [keys]` (group) when values can repeat.' },
  },
  // 10 ────────────────────────────────────────────────────────────
  {
    short: 'Method tour', title: 'The method tour: Object.* and dict methods, with their cost', tag: 'code',
    scene: { nodes: [
      n('rd', 170, 80, 'Read', { kind: 'search', sub: 'keys · values · entries · hasOwn · in' }),
      n('wr', 620, 80, 'Build / merge', { kind: 'build', sub: 'fromEntries · assign · spread · groupBy' }),
      n('lk', 170, 210, 'Lock', { kind: 'lock', sub: 'freeze · seal · preventExtensions' }),
      n('meta', 620, 210, 'Describe', { kind: 'eye', sub: 'defineProperty · getOwnPropertyDescriptor' }),
      n('pr', 170, 340, 'Prototype', { kind: 'layers', sub: 'create · getPrototypeOf · setPrototypeOf' }),
      n('cp', 620, 340, 'Copy / compare', { kind: 'code', sub: 'structuredClone · Object.is' })], edges: [], flows: [], h: 420 },
    facts: [['keys/values/entries', 'O(n)'], ['assign / spread', 'O(keys copied)'], ['freeze / seal', 'O(n), shallow'], ['Object.is', 'O(1), like === but NaN-safe']],
    body: [
      `<table class="t"><tr><th>JavaScript</th><th>Does</th><th>Mutates?</th><th>Time</th></tr>
<tr><td><code>Object.keys / values / entries(o)</code></td><td>own enumerable keys / values / pairs</td><td>no</td><td>O(n)</td></tr>
<tr><td><code>Object.fromEntries(pairs)</code></td><td>pairs → object</td><td>no</td><td>O(n)</td></tr>
<tr><td><code>Object.assign(t, ...src)</code></td><td>copy keys into t</td><td>yes (t)</td><td>O(keys)</td></tr>
<tr><td><code>{ ...a, ...b }</code></td><td>shallow merge</td><td>no</td><td>O(keys)</td></tr>
<tr><td><code>Object.hasOwn(o, k)</code> / <code>k in o</code></td><td>own key? / own or inherited?</td><td>no</td><td>O(1)</td></tr>
<tr><td><code>Object.freeze / seal / preventExtensions</code></td><td>lock (shallow)</td><td>yes</td><td>O(n)</td></tr>
<tr><td><code>Object.isFrozen / isSealed / isExtensible</code></td><td>check a lock</td><td>no</td><td>O(n) / O(1)</td></tr>
<tr><td><code>Object.defineProperty(o, k, desc)</code></td><td>add a key with options (read-only, hidden, getter)</td><td>yes</td><td>O(1)</td></tr>
<tr><td><code>Object.getOwnPropertyNames(o)</code></td><td>all own string keys, even hidden ones</td><td>no</td><td>O(n)</td></tr>
<tr><td><code>Object.create(proto)</code></td><td>new object with a chosen prototype (or null)</td><td>no</td><td>O(1)</td></tr>
<tr><td><code>Object.getPrototypeOf(o)</code></td><td>read the prototype</td><td>no</td><td>O(1)</td></tr>
<tr><td><code>Object.groupBy(list, fn)</code></td><td>list → object of groups (ES2024)</td><td>no</td><td>O(n)</td></tr>
<tr><td><code>Object.is(a, b)</code></td><td>same value? (NaN equals NaN, +0 ≠ −0)</td><td>no</td><td>O(1)</td></tr>
<tr><td><code>structuredClone(o)</code></td><td>deep copy</td><td>no</td><td>O(total)</td></tr></table>`,
      `<table class="t"><tr><th>Python dict</th><th>Does</th><th>Time</th></tr>
<tr><td><code>d[k]</code>, <code>d.get(k, default)</code></td><td>read (KeyError / default)</td><td>O(1)</td></tr>
<tr><td><code>d[k] = v</code>, <code>d.setdefault(k, v)</code></td><td>write / write if missing</td><td>O(1)</td></tr>
<tr><td><code>d.update(o)</code>, <code>d | o</code>, <code>d |= o</code></td><td>merge (later wins)</td><td>O(len(o)) / O(n + m)</td></tr>
<tr><td><code>d.pop(k, default)</code>, <code>del d[k]</code>, <code>d.popitem()</code></td><td>remove</td><td>O(1)</td></tr>
<tr><td><code>d.keys() / values() / items()</code></td><td>live views</td><td>O(1) to create</td></tr>
<tr><td><code>k in d</code></td><td>has key?</td><td>O(1)</td></tr>
<tr><td><code>d.copy()</code>, <code>dict(d)</code></td><td>shallow copy</td><td>O(n)</td></tr>
<tr><td><code>dict.fromkeys(keys, v)</code></td><td>new dict, same value</td><td>O(n)</td></tr>
<tr><td><code>d.clear()</code></td><td>empty in place</td><td>O(n)</td></tr></table>`,
    ],
    code: code3({
      js: `
const o = { a: 1 };

// defineProperty: read-only and hidden key
Object.defineProperty(o, 'secret', { value: 42, writable: false, enumerable: false });
console.log(Object.keys(o), o.secret);                    // [ 'a' ] 42
console.log(Object.getOwnPropertyNames(o));               // [ 'a', 'secret' ]

// getters and setters: computed properties
const temp = {
  celsius: 20,
  get fahrenheit() { return this.celsius * 9 / 5 + 32; },
  set fahrenheit(f) { this.celsius = (f - 32) * 5 / 9; },
};
temp.fahrenheit = 212;
console.log(temp.celsius);                                // 100

// prototypes: shared behaviour
const animal = { speak() { return \`\${this.name} makes a sound\`; } };
const dog = Object.create(animal);
dog.name = 'Rex';
console.log(dog.speak(), Object.getPrototypeOf(dog) === animal);   // Rex makes a sound true

// groupBy (ES2024)
const g = Object.groupBy([1, 2, 3, 4], (x) => (x % 2 ? 'odd' : 'even'));
console.log(g);                                           // [Object: null prototype] { odd: [ 1, 3 ], even: [ 2, 4 ] }
console.log(Object.is(NaN, NaN), NaN === NaN);            // true false`,
      ts: `
// TS utility types mirror the runtime methods
interface User { id: number; name: string; email: string }

type Draft = Partial<User>;               // every key optional
type Complete = Required<Draft>;          // every key required
type Frozen = Readonly<User>;             // every key read-only
type Preview = Pick<User, 'id' | 'name'>;
type NoEmail = Omit<User, 'email'>;
type ById = Record<number, User>;

const u: Frozen = Object.freeze({ id: 1, name: 'Ali', email: 'a@b.c' });
// u.name = 'x';   ✗ Cannot assign to 'name' because it is a read-only property

const preview: Preview = { id: 1, name: 'Ali' };
const table: ById = { 1: { id: 1, name: 'Ali', email: 'a@b.c' } };
console.log(preview, Object.keys(table));   // { id: 1, name: 'Ali' } [ '1' ]`,
      py: `
d = {"a": 1}

d.setdefault("b", []).append(1)          # create list if missing, then append
print(d)                                  # {'a': 1, 'b': [1]}

d2 = dict.fromkeys(["x", "y"], 0)         # {'x': 0, 'y': 0}
# ✗ trap: dict.fromkeys(keys, []) shares ONE list between all keys

merged = d | {"a": 99}                    # {'a': 99, 'b': [1]}
d |= {"c": 3}                             # in place

# properties (like JS getters) live on classes
class Temp:
    def __init__(self, c): self.celsius = c
    @property
    def fahrenheit(self): return self.celsius * 9 / 5 + 32

print(merged, d, Temp(100).fahrenheit)   # {'a': 99, 'b': [1]} {'a': 1, 'b': [1], 'c': 3} 212.0`,
    }, { file: 'objectMethods' }),
  },
  // 11 ────────────────────────────────────────────────────────────
  {
    short: 'Map vs Object', title: 'Object vs Map vs WeakMap (and Python’s dict family)', tag: 'concept',
    scene: { nodes: [
      n('obj', 170, 100, 'Object', { kind: 'code', sub: 'records with known fields · JSON' }),
      n('map', 620, 100, 'Map', { kind: 'cache', sub: 'lookup tables · any key · frequent add/delete' }),
      n('wm', 170, 280, 'WeakMap', { kind: 'lock', sub: 'metadata for objects · no memory leaks' }),
      n('py', 620, 280, 'dict · defaultdict · Counter', { kind: 'db', sub: 'Python: one dict type, handy subclasses' })], edges: [], flows: [], h: 380 },
    facts: [['Map.size', 'O(1)'], ['Object key count', 'O(n) via keys()'], ['Map → JSON', 'not directly'], ['WeakMap keys', 'objects only, not iterable']],
    body: [
      '<ul><li><b>Object</b> — the best for a **record** with known field names (`user.name`). Works with JSON, destructuring and spread. Keys are strings only, has a prototype (inherited keys), and counting keys is O(n).</li><li><b>Map</b> — the best for a **lookup table** whose keys are added and removed at runtime, or keys that are not strings (numbers, objects). Keeps insertion order, has `.size` in O(1), is directly iterable, never confuses user keys with built-in ones like `__proto__`.</li><li><b>WeakMap</b> — keys must be objects and are held **weakly**: when nothing else references the key object, the entry disappears and memory is freed. Use it to attach data to objects you do not own (DOM nodes, cache per object). It cannot be iterated or counted.</li><li><b>Set / WeakSet</b> — keys only, no values.</li></ul>',
      'Python has one dict type plus helpers: `defaultdict(factory)` creates missing values automatically, `Counter` counts, `OrderedDict` adds `move_to_end` (handy for an LRU cache), `ChainMap` layers several dicts, and `weakref.WeakKeyDictionary` is the WeakMap equivalent.',
    ],
    code: code3({
      js: `
// Object as a lookup table: the __proto__ / inherited-key trap
const counts = {};
for (const w of ['toString', '__proto__', 'a']) counts[w] = (counts[w] ?? 0) + 1;
console.log(counts.toString);      // function toString() { [native code] }1   ← started from the inherited function
console.log(Object.keys(counts));  // [ 'toString', 'a' ]   ← "__proto__" was silently swallowed
// fix 1: Object.create(null) · fix 2: use a Map

const m = new Map();
for (const w of ['toString', '__proto__', 'a']) m.set(w, (m.get(w) ?? 0) + 1);
console.log(m.size, m.get('__proto__'));   // 3 1

// Map ⇄ Object ⇄ JSON
const obj = Object.fromEntries(m);          // Map → object
const back = new Map(Object.entries(obj));  // object → Map
const json = JSON.stringify([...m]);        // Map → JSON (as pairs)

// WeakMap: private data per object, freed automatically
const meta = new WeakMap();
let el = { id: 'button' };
meta.set(el, { clicks: 0 });
meta.get(el).clicks++;
el = null;   // the entry can now be garbage-collected
console.log(json);   // [["toString",1],["__proto__",1],["a",1]]`,
      ts: `
// choose by the job
type User = { id: number; name: string };

const record: User = { id: 1, name: 'Ali' };                  // known fields → object type
const cache = new Map<number, User>();                         // dynamic table → Map
const lastSeen = new WeakMap<User, Date>();                     // metadata per object → WeakMap

cache.set(record.id, record);
lastSeen.set(record, new Date(0));
console.log(cache.get(1)?.name, cache.size, lastSeen.has(record));   // Ali 1 true`,
      py: `
from collections import defaultdict, Counter, OrderedDict, ChainMap

graph = defaultdict(list)            # missing key → []
graph["a"].append("b")

c = Counter("mississippi")
print(c.most_common(2))              # [('i', 4), ('s', 4)]

lru = OrderedDict()
lru["x"] = 1; lru["y"] = 2
lru.move_to_end("x")                 # mark x as recently used
lru.popitem(last=False)              # evict the oldest → ('y', 2)

defaults = {"theme": "light", "size": 12}
user = {"size": 16}
settings = ChainMap(user, defaults)  # look in user first, then defaults
print(settings["size"], settings["theme"], dict(graph))   # 16 light {'a': ['b']}`,
    }, { file: 'mapVsObject' }),
  },
  // 12 ────────────────────────────────────────────────────────────
  {
    short: 'References & equality', title: 'References and equality: same object vs same contents', tag: 'internals',
    scene: { zones: [z('st', 40, 70, 250, 330, 'Stack', 'code'), z('hp', 340, 70, 580, 330, 'Heap', 'db')], nodes: [
      n('a', 165, 150, 'a', { kind: 'code', mono: true }), n('b', 165, 240, 'b = a', { kind: 'code', mono: true, state: 'upd' }), n('c', 165, 330, 'c = { x: 1 }', { kind: 'code', mono: true }),
      n('o1', 630, 190, '{ x: 1 }', { kind: 'cell', mono: true, sub: 'object #1' }), n('o2', 630, 330, '{ x: 1 }', { kind: 'cell', mono: true, sub: 'object #2' })],
      edges: [e('a', 'o1'), e('b', 'o1', 'same'), e('c', 'o2', 'different object')], flows: [], h: 440 },
    facts: [['a === b', 'true'], ['a === c', 'false'], ['deep equal', 'compare contents recursively'], ['Python ==', 'compares contents']],
    body: [
      'Everything from the arrays lesson applies: an object variable holds a **reference**. `b = a` makes two names for one object; `===` (JS) and `is` (Python) ask “same object?”, not “same contents?”. `{ x: 1 } === { x: 1 }` is `false`.',
      'To compare contents you need **shallow equality** (same keys, and each value `===`) or **deep equality** (recursively compare nested objects and arrays). React’s memoisation uses shallow equality; tests use deep equality (`expect(a).toEqual(b)`). Python’s `==` on dicts already compares contents deeply.',
      'Deep equality is a classic interview question. The recipe: if both are the same reference or equal primitives → true; if their types differ or either is not an object → false; if arrays, compare lengths and items; otherwise compare key counts and recurse on every key.',
    ],
    code: code3({
      js: `
const a = { x: 1 };
const b = a;
const c = { x: 1 };
console.log(a === b, a === c);           // true false

// shallow equality: same keys, values ===
function shallowEqual(p, q) {
  if (p === q) return true;
  const kp = Object.keys(p), kq = Object.keys(q);
  return kp.length === kq.length && kp.every((k) => Object.hasOwn(q, k) && Object.is(p[k], q[k]));
}

// deep equality: recurse into objects and arrays
function deepEqual(p, q) {
  if (Object.is(p, q)) return true;
  if (typeof p !== 'object' || typeof q !== 'object' || p === null || q === null) return false;
  if (Array.isArray(p) !== Array.isArray(q)) return false;
  const kp = Object.keys(p), kq = Object.keys(q);
  if (kp.length !== kq.length) return false;
  return kp.every((k) => Object.hasOwn(q, k) && deepEqual(p[k], q[k]));
}
console.log(shallowEqual({ x: 1 }, { x: 1 }), shallowEqual({ x: [1] }, { x: [1] }));   // true false
console.log(deepEqual({ x: [1, { y: 2 }] }, { x: [1, { y: 2 }] }));                      // true

// quick-and-dirty: JSON (fails when key ORDER differs, or for Dates/undefined)
JSON.stringify({ a: 1, b: 2 }) === JSON.stringify({ b: 2, a: 1 });   // false!`,
      ts: `
function deepEqual(p: unknown, q: unknown): boolean {
  if (Object.is(p, q)) return true;
  if (typeof p !== 'object' || typeof q !== 'object' || p === null || q === null) return false;
  if (Array.isArray(p) !== Array.isArray(q)) return false;
  const a = p as Record<string, unknown>, b = q as Record<string, unknown>;
  const ka = Object.keys(a);
  if (ka.length !== Object.keys(b).length) return false;
  return ka.every((k) => Object.hasOwn(b, k) && deepEqual(a[k], b[k]));
}
console.log(deepEqual({ a: [1, 2] }, { a: [1, 2] }), deepEqual({ a: 1 }, { a: '1' }));   // true false`,
      py: `
a = {"x": 1}
b = a
c = {"x": 1}
print(a is b, a is c, a == c)          # True False True  (== is deep)

print({"x": [1, {"y": 2}]} == {"x": [1, {"y": 2}]})   # True
print({"a": 1, "b": 2} == {"b": 2, "a": 1})           # True  (order does not matter)

# deep equality by hand (what == does for dicts/lists)
def deep_equal(p, q):
    if type(p) is not type(q):
        return False
    if isinstance(p, dict):
        return p.keys() == q.keys() and all(deep_equal(p[k], q[k]) for k in p)
    if isinstance(p, list):
        return len(p) == len(q) and all(deep_equal(x, y) for x, y in zip(p, q))
    return p == q`,
    }, { file: 'equality' }),
  },
  // 13 ────────────────────────────────────────────────────────────
  {
    short: 'Shallow copy', title: 'Shallow copies of objects: spread, assign, dict(), copy()', tag: 'internals',
    scene: { zones: [z('hp', 40, 50, 880, 360, 'Heap', 'db')], nodes: [
      n('va', 140, 120, 'user', { kind: 'code', mono: true }), n('vb', 140, 300, 'copy = { ...user }', { kind: 'code', mono: true, state: 'upd' }),
      kv('a1', 400, 120, 'name', '"Ali"'), kv('b1', 400, 300, 'name', '"Ali"', { state: 'new' }),
      n('addr', 720, 210, '{ city: "Karachi" }', { kind: 'cell', mono: true, sub: 'shared!', state: 'upd' })],
      edges: [e('va', 'a1'), e('vb', 'b1'), e('a1', 'addr', 'address'), e('b1', 'addr', 'address')], flows: [f('b1>addr', '', { kind: 'code', every: 2.6 })], h: 430 },
    facts: [['JS', '{...o} · Object.assign({}, o)'], ['Python', 'dict(d) · d.copy() · {**d} · copy.copy(d)'], ['cost', 'O(keys)'], ['nested objects', 'shared']],
    body: [
      'A **shallow copy** of an object creates a new object with the same top-level keys. Primitive values are copied; nested objects and arrays are **shared** by reference. `copy.address.city = "Lahore"` changes `user.address.city` too.',
      'Spread `{ ...o }` copies own enumerable keys into a plain object. It does **not** keep the prototype (a class instance becomes a plain object without its methods) and runs getters once (copies their current value).',
      'For updates that should not touch the original, copy **the path you change**: `{ ...user, address: { ...user.address, city: "Lahore" } }`. Untouched branches keep their reference — cheap, and exactly what immutable state needs.',
    ],
    code: code3({
      js: `
const user = { name: 'Ali', address: { city: 'Karachi' }, tags: ['a'] };

const s1 = { ...user };
const s2 = Object.assign({}, user);

s1.name = 'Sara';                // independent
s1.address.city = 'Lahore';      // shared!
console.log(user.name, user.address.city);    // Ali Lahore

// copy the path you change instead
const user2 = { name: 'Ali', address: { city: 'Karachi' } };
const moved = { ...user2, address: { ...user2.address, city: 'Lahore' } };
console.log(user2.address.city, moved.address.city, moved.name === user2.name);   // Karachi Lahore true

// spread drops the prototype
class P { constructor() { this.x = 1; } hi() { return 'hi'; } }
const plain = { ...new P() };
console.log(typeof plain.hi);                 // undefined
const sameClass = Object.assign(Object.create(Object.getPrototypeOf(new P())), new P());
console.log(sameClass.hi());                  // hi`,
      ts: `
interface User { name: string; address: { city: string } }
const user: User = { name: 'Ali', address: { city: 'Karachi' } };

// typed immutable update of one nested field
const moved: User = { ...user, address: { ...user.address, city: 'Lahore' } };

// generic "update one key" helper
const setKey = <T, K extends keyof T>(o: T, k: K, v: T[K]): T => ({ ...o, [k]: v });
const renamed = setKey(user, 'name', 'Sara');
console.log(user.address.city, moved.address.city, renamed.name);   // Karachi Lahore Sara`,
      py: `
import copy

user = {"name": "Ali", "address": {"city": "Karachi"}}

s1 = dict(user)
s2 = user.copy()
s3 = {**user}
s4 = copy.copy(user)

s1["name"] = "Sara"
s1["address"]["city"] = "Lahore"     # shared nested dict
print(user["name"], user["address"]["city"])   # Ali Lahore

user2 = {"name": "Ali", "address": {"city": "Karachi"}}
moved = {**user2, "address": {**user2["address"], "city": "Lahore"}}
print(user2["address"]["city"], moved["address"]["city"])   # Karachi Lahore`,
    }, { file: 'shallowObject' }),
  },
  // 14 ────────────────────────────────────────────────────────────
  {
    short: 'Deep copy', title: 'Deep copies of objects — and what each method loses', tag: 'code',
    scene: { nodes: [
      n('src', 140, 210, 'original', { kind: 'code', sub: 'Date · Map · nested · cycle · class', mono: true }),
      n('sc', 560, 80, 'structuredClone', { kind: 'cell', sub: 'keeps Date/Map/Set/cycles · loses class & functions', state: 'ok' }),
      n('js', 560, 210, 'JSON.parse(JSON.stringify())', { kind: 'cell', sub: 'loses Date, undefined, Map, NaN · throws on cycles', state: 'bad' }),
      n('rec', 560, 340, 'your own deepClone', { kind: 'cell', sub: 'you decide what to keep', state: 'upd' })],
      edges: [e('src', 'sc'), e('src', 'js'), e('src', 'rec')], flows: [f('src>sc', '', { kind: 'cell', every: 2.6 })], h: 430 },
    facts: [['structuredClone', 'browsers + Node 17+'], ['Python', 'copy.deepcopy'], ['cost', 'O(total size)'], ['cycles', 'need a "seen" map']],
    body: [
      '**`structuredClone(obj)`** is the right default in JavaScript: it copies nested objects, arrays, Dates, Maps, Sets, typed arrays and even cycles. It throws on functions and DOM nodes, and class instances come back as plain objects (methods are lost).',
      '**`JSON.parse(JSON.stringify(obj))`** only works for plain JSON data: Dates become strings, `undefined` keys and functions vanish, `NaN`/`Infinity` become `null`, Maps become `{}`, and a cycle throws.',
      'Writing **your own** `deepClone` teaches recursion: primitives are returned as they are; for objects create an empty copy, **remember it in a `WeakMap`** before recursing (that is what makes cycles work), then copy each key recursively. Python’s `copy.deepcopy` does all of this, and a class can customise it with `__deepcopy__`.',
    ],
    code: code3({
      js: `
const original = { when: new Date(0), tags: new Set(['a']), nested: { n: 1 }, nothing: undefined };
original.self = original;                     // a cycle

const a = structuredClone(original);
console.log(a.when instanceof Date, a.tags.has('a'), a.self === a, 'nothing' in a);   // true true true true

const plain = { when: new Date(0), nested: { n: 1 }, nothing: undefined, n: NaN };
const b = JSON.parse(JSON.stringify(plain));
console.log(typeof b.when, 'nothing' in b, b.n);   // string false null

// handwritten deep clone: objects, arrays, Date, Map, Set, cycles
function deepClone(x, seen = new WeakMap()) {
  if (x === null || typeof x !== 'object') return x;
  if (seen.has(x)) return seen.get(x);
  let out;
  if (x instanceof Date) return new Date(x);
  if (x instanceof Map) { out = new Map(); seen.set(x, out); for (const [k, v] of x) out.set(deepClone(k, seen), deepClone(v, seen)); return out; }
  if (x instanceof Set) { out = new Set(); seen.set(x, out); for (const v of x) out.add(deepClone(v, seen)); return out; }
  out = Array.isArray(x) ? [] : Object.create(Object.getPrototypeOf(x));   // keeps the class!
  seen.set(x, out);
  for (const k of Reflect.ownKeys(x)) out[k] = deepClone(x[k], seen);
  return out;
}
const c = deepClone(original);
console.log(c.self === c, c.nested !== original.nested);   // true true`,
      ts: `
// structuredClone keeps the static type
type Doc = { title: string; meta: { tags: string[]; created: Date } };
const doc: Doc = { title: 'x', meta: { tags: ['a'], created: new Date(0) } };
const copy: Doc = structuredClone(doc);
copy.meta.tags.push('b');
console.log(doc.meta.tags, copy.meta.created.getTime());   // [ 'a' ] 0

// structuredClone throws on functions
try { structuredClone({ fn: () => 1 }); } catch (e) { console.log((e as Error).name); }   // DataCloneError`,
      py: `
import copy
from datetime import datetime

original = {"when": datetime(2026, 1, 1), "tags": {"a"}, "nested": {"n": 1}}
original["self"] = original                  # cycle

c = copy.deepcopy(original)
print(c["self"] is c, c["nested"] is not original["nested"], isinstance(c["when"], datetime))   # True True True

# customise for your own class
class Node:
    def __init__(self, val, cache=None):
        self.val, self.cache = val, cache or {}
    def __deepcopy__(self, memo):
        clone = Node(copy.deepcopy(self.val, memo))   # copy val, but start with an empty cache
        memo[id(self)] = clone
        return clone

n2 = copy.deepcopy(Node([1, 2], {"k": "big"}))
print(n2.val, n2.cache)                       # [1, 2] {}`,
    }, { file: 'deepCopyObject' }),
  },
  // 15 ────────────────────────────────────────────────────────────
  {
    short: 'Merging', title: 'Shallow merge vs deep merge', tag: 'code',
    scene: { nodes: [
      n('a', 150, 100, '{ db: { host: "x", port: 5432 } }', { kind: 'code', mono: true, sub: 'defaults' }),
      n('b', 150, 310, '{ db: { port: 6000 } }', { kind: 'code', mono: true, sub: 'override' }),
      n('sh', 640, 100, '{ db: { port: 6000 } }', { kind: 'cell', mono: true, sub: 'shallow: host lost!', state: 'bad' }),
      n('dp', 640, 310, '{ db: { host: "x", port: 6000 } }', { kind: 'cell', mono: true, sub: 'deep: merged', state: 'ok' })],
      edges: [e('a', 'sh', '{...a, ...b}'), e('b', 'dp', 'deepMerge(a, b)')], flows: [], h: 420 },
    facts: [['shallow merge', 'nested objects replaced'], ['deep merge', 'nested objects merged'], ['arrays', 'replace or concat — choose'], ['cost', 'O(total keys)']],
    body: [
      'A **shallow merge** (`{ ...a, ...b }`, `a | b`) replaces each top-level key. If `b.db` exists, it replaces `a.db` entirely — `host` disappears. That is a frequent bug with configuration objects.',
      'A **deep merge** recurses: when both sides have a plain object at the same key, merge those objects; otherwise the right-hand value wins. You must decide how to treat **arrays** (replace or concatenate) and must not merge class instances, Dates or Maps as if they were plain objects.',
      'Libraries (`lodash.merge`, `deepmerge`) exist, but writing one is short and a common interview task. Watch out for **prototype pollution**: never merge untrusted JSON keys like `__proto__` into an object.',
    ],
    code: code3({
      js: `
const isPlain = (v) => v !== null && typeof v === 'object' && Object.getPrototypeOf(v) === Object.prototype;

function deepMerge(target, source) {
  const out = { ...target };
  for (const [k, v] of Object.entries(source)) {
    if (k === '__proto__' || k === 'constructor') continue;      // prototype-pollution guard
    out[k] = isPlain(v) && isPlain(out[k]) ? deepMerge(out[k], v) : v;
  }
  return out;
}

const defaults = { db: { host: 'x', port: 5432 }, retries: 3, tags: ['a'] };
const override = { db: { port: 6000 }, tags: ['b'] };

console.log({ ...defaults, ...override }.db);         // { port: 6000 }        ← host lost
console.log(deepMerge(defaults, override));
// { db: { host: 'x', port: 6000 }, retries: 3, tags: [ 'b' ] }   (arrays replaced)

// merge many: reduce
const final = [defaults, override, { retries: 5 }].reduce(deepMerge, {});
console.log(final.retries, final.db.host);            // 5 x`,
      ts: `
type Plain = Record<string, unknown>;
const isPlain = (v: unknown): v is Plain =>
  v !== null && typeof v === 'object' && Object.getPrototypeOf(v) === Object.prototype;

function deepMerge<T extends Plain>(target: T, source: Plain): T {
  const out: Plain = { ...target };
  for (const [k, v] of Object.entries(source)) {
    if (k === '__proto__') continue;
    out[k] = isPlain(v) && isPlain(out[k]) ? deepMerge(out[k] as Plain, v) : v;
  }
  return out as T;
}
console.log(deepMerge({ a: { x: 1, y: 2 } }, { a: { y: 3 } }));   // { a: { x: 1, y: 3 } }`,
      py: `
def deep_merge(target, source):
    out = dict(target)
    for k, v in source.items():
        if isinstance(v, dict) and isinstance(out.get(k), dict):
            out[k] = deep_merge(out[k], v)
        else:
            out[k] = v
    return out

defaults = {"db": {"host": "x", "port": 5432}, "retries": 3}
override = {"db": {"port": 6000}}
print(defaults | override)            # {'db': {'port': 6000}, 'retries': 3}  ← host lost
print(deep_merge(defaults, override)) # {'db': {'host': 'x', 'port': 6000}, 'retries': 3}`,
    }, { file: 'deepMerge' }),
  },
  // 16 ────────────────────────────────────────────────────────────
  {
    short: 'Nested paths', title: 'Nested objects: read and write by path ("a.b.0.c")', tag: 'code',
    scene: { nodes: [
      n('root', 160, 80, 'order', { kind: 'code', mono: true }),
      n('cust', 160, 200, 'customer', { kind: 'code', mono: true }), n('items', 470, 200, 'items [ ]', { kind: 'code', mono: true }),
      n('addr', 160, 320, 'address.city = "Karachi"', { kind: 'cell', mono: true }), n('i0', 470, 320, '[0].sku = "A1"', { kind: 'cell', mono: true, state: 'ok' }),
      n('path', 780, 320, 'get(order, "items.0.sku")', { kind: 'search', mono: true })],
      edges: [e('root', 'cust', '', { dir: 'none' }), e('root', 'items', '', { dir: 'none' }), e('cust', 'addr', '', { dir: 'none' }), e('items', 'i0', '', { dir: 'none' }), e('path', 'i0', 'walks')],
      flows: [f('path>i0', '', { kind: 'search', every: 2.6 })], h: 420 },
    facts: [['read by path', 'O(depth)'], ['missing link', 'return a default'], ['set by path', 'create missing objects'], ['?.', 'compile-time known paths']],
    body: [
      'Real data is nested: an order has a customer, which has an address; it has items, each with a SKU. When the path is known while coding, `order.customer?.address?.city ?? "?"` is enough.',
      'When the path comes from **data** (a form field name like `"customer.address.city"`, a config key, a table column), write `get(obj, path, default)`: split the path on dots and walk one key at a time, stopping with the default when a link is missing. It costs O(depth).',
      '`set(obj, path, value)` walks the same way but **creates** missing objects (or arrays, if the next key is a number) as it goes. The immutable version copies each object along the path — the same idea as the nested spread update.',
    ],
    code: code3({
      js: `
const order = { customer: { address: { city: 'Karachi' } }, items: [{ sku: 'A1', qty: 2 }] };

// get by path
function get(obj, path, fallback) {
  let cur = obj;
  for (const key of path.split('.')) {
    if (cur == null || !(key in Object(cur))) return fallback;
    cur = cur[key];
  }
  return cur;
}

// set by path (mutating), creating missing levels
function set(obj, path, value) {
  const keys = path.split('.');
  let cur = obj;
  keys.slice(0, -1).forEach((k, i) => {
    if (cur[k] == null || typeof cur[k] !== 'object') cur[k] = /^\\d+$/.test(keys[i + 1]) ? [] : {};
    cur = cur[k];
  });
  cur[keys.at(-1)] = value;
  return obj;
}

// set by path immutably (copy only the path)
function setIn(obj, [k, ...rest], value) {
  if (k === undefined) return value;
  const base = obj ?? (/^\\d+$/.test(k) ? [] : {});
  const copy = Array.isArray(base) ? [...base] : { ...base };
  copy[k] = setIn(base[k], rest, value);
  return copy;
}

console.log(get(order, 'items.0.sku'), get(order, 'customer.phone.number', 'n/a'));   // A1 n/a
const next = setIn(order, 'customer.address.city'.split('.'), 'Lahore');
console.log(order.customer.address.city, next.customer.address.city, next.items === order.items);   // Karachi Lahore true
console.log(JSON.stringify(set({}, 'a.0.b', 1)));   // {"a":[{"b":1}]}`,
      ts: `
// typed path for known shapes: TypeScript can check "a.b.c" strings at compile time
type Path<T> = T extends object
  ? { [K in keyof T & string]: K | \`\${K}.\${Path<T[K]>}\` }[keyof T & string]
  : never;

type Order = { customer: { address: { city: string } }; total: number };
const p1: Path<Order> = 'customer.address.city';   // ✓
// const p2: Path<Order> = 'customer.phone';        ✗ not a valid path

function get(obj: unknown, path: string, fallback?: unknown): unknown {
  return path.split('.').reduce<unknown>((cur, k) =>
    cur != null && typeof cur === 'object' && k in cur ? (cur as Record<string, unknown>)[k] : fallback, obj);
}
const o: Order = { customer: { address: { city: 'Karachi' } }, total: 9 };
console.log(get(o, p1));   // Karachi`,
      py: `
order = {"customer": {"address": {"city": "Karachi"}}, "items": [{"sku": "A1"}]}

def get(obj, path, default=None):
    cur = obj
    for key in path.split("."):
        if isinstance(cur, list) and key.isdigit() and int(key) < len(cur):
            cur = cur[int(key)]
        elif isinstance(cur, dict) and key in cur:
            cur = cur[key]
        else:
            return default
    return cur

def set_path(obj, path, value):
    keys = path.split(".")
    cur = obj
    for k in keys[:-1]:
        cur = cur.setdefault(k, {})
    cur[keys[-1]] = value
    return obj

print(get(order, "items.0.sku"), get(order, "customer.phone", "n/a"), set_path({}, "a.b.c", 1))
# A1 n/a {'a': {'b': {'c': 1}}}`,
    }, { file: 'paths' }),
  },
];
