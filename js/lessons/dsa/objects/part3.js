// Object Manipulation — part 3: recursion, flatten/unflatten, normalize/denormalize, immutability, search & sort, JSON, practice, cost sheet.
import { n, e, f, z, code3 } from '../../../engine/build.js';

const note = (id, x, y, text) => n(id, x, y, text, { kind: 'note', icon: false });

export const steps3 = [
  // 17 ────────────────────────────────────────────────────────────
  {
    short: 'Recursion', title: 'Recursion on objects: walk every key at any depth', tag: 'concept',
    scene: { nodes: [
      n('r', 400, 60, '{ }', { kind: 'code', mono: true, sub: 'walk(obj)' }),
      n('a', 230, 160, 'a: 1', { kind: 'cell', mono: true, state: 'ok' }), n('b', 570, 160, 'b: { }', { kind: 'code', mono: true, sub: 'walk(b)' }),
      n('c', 450, 260, 'c: [ ]', { kind: 'code', mono: true, sub: 'walk(c)' }), n('d', 690, 260, 'd: 2', { kind: 'cell', mono: true, state: 'ok' }),
      n('c0', 380, 360, '3', { kind: 'cell', state: 'ok' }), n('c1', 520, 360, '4', { kind: 'cell', state: 'ok' })],
      edges: [e('r', 'a', '', { dir: 'none' }), e('r', 'b', '', { dir: 'none' }), e('b', 'c', '', { dir: 'none' }), e('b', 'd', '', { dir: 'none' }), e('c', 'c0', '', { dir: 'none' }), e('c', 'c1', '', { dir: 'none' })],
      flows: [f('r>b', '', { kind: 'code', every: 3 }), f('b>c', '', { kind: 'code', every: 3, delay: 0.8 })], h: 420 },
    facts: [['visits', 'every key once: O(total)'], ['stack memory', 'O(depth)'], ['base case', 'a primitive value'], ['uses', 'count, find, freeze, compare, clone']],
    body: [
      'Nested objects form a **tree**: the object is the root, each nested object or array is a branch, each primitive value is a leaf. One recursive function can walk the whole tree: **base case** — the value is a primitive, handle it; **recursive case** — it is an object or array, call yourself on each value.',
      'With this one skeleton you can count leaves, sum numbers, find every key called `id`, collect all paths, deep-freeze, deep-compare, deep-clone, or sanitise data (remove empty values, mask passwords). Each is O(total keys) time and O(depth) extra memory for the call stack.',
      'Cycles (an object containing itself) make naive recursion loop forever. If the data may contain cycles, keep a `WeakSet` / Python `set` of visited object ids.',
    ],
    code: code3({
      js: `
const data = { a: 1, b: { c: [3, 4], d: 2, password: 'x' }, id: 7, items: [{ id: 8 }] };

// the skeleton: visit every leaf with its path
function walk(value, visit, path = []) {
  if (value === null || typeof value !== 'object') return visit(value, path);   // base case
  for (const [k, v] of Object.entries(value)) walk(v, visit, [...path, k]);     // recursive case
}

let sum = 0;
walk(data, (v) => { if (typeof v === 'number') sum += v; });

// collect every value under a key name, at any depth
function findAll(obj, key, out = []) {
  if (obj && typeof obj === 'object') {
    for (const [k, v] of Object.entries(obj)) {
      if (k === key) out.push(v);
      findAll(v, key, out);
    }
  }
  return out;
}

// sanitise: mask secrets everywhere, returning a new structure
const mask = (v) => (Array.isArray(v) ? v.map(mask)
  : v && typeof v === 'object' ? Object.fromEntries(Object.entries(v).map(([k, x]) => [k, k === 'password' ? '***' : mask(x)]))
  : v);

// deep freeze
const deepFreeze = (o) => { Object.values(o).forEach((v) => v && typeof v === 'object' && deepFreeze(v)); return Object.freeze(o); };
console.log(sum, findAll(data, 'id'), mask(data).b.password);   // 25 [ 7, 8 ] ***`,
      ts: `
type Json = string | number | boolean | null | Json[] | { [k: string]: Json };

function countLeaves(v: Json): number {
  if (v === null || typeof v !== 'object') return 1;
  return Object.values(v).reduce<number>((n, x) => n + countLeaves(x), 0);
}
function maxDepth(v: Json): number {
  if (v === null || typeof v !== 'object') return 0;
  return 1 + Math.max(0, ...Object.values(v).map(maxDepth));
}
const doc: Json = { a: 1, b: { c: [3, 4], d: 2 } };
console.log(countLeaves(doc), maxDepth(doc));   // 4 3`,
      py: `
data = {"a": 1, "b": {"c": [3, 4], "d": 2, "password": "x"}, "id": 7, "items": [{"id": 8}]}

def walk(value, visit, path=()):
    if isinstance(value, dict):
        for k, v in value.items():
            walk(v, visit, path + (k,))
    elif isinstance(value, list):
        for i, v in enumerate(value):
            walk(v, visit, path + (i,))
    else:
        visit(value, path)

paths = []
walk(data, lambda v, p: paths.append(p))

def find_all(obj, key):
    if isinstance(obj, dict):
        for k, v in obj.items():
            if k == key:
                yield v
            yield from find_all(v, key)
    elif isinstance(obj, list):
        for v in obj:
            yield from find_all(v, key)

print(len(paths), list(find_all(data, "id")), paths[1])   # 7 [7, 8] ('b', 'c', 0)`,
    }, { file: 'walkObject' }),
  },
  // 18 ────────────────────────────────────────────────────────────
  {
    short: 'Flatten / unflatten', title: 'Flattening an object to dot-paths, and back', tag: 'code',
    scene: { nodes: [
      n('nest', 160, 210, '{ user: { name: "Ali", tags: ["a"] } }', { kind: 'code', mono: true }),
      n('flat', 640, 120, '{ "user.name": "Ali", "user.tags.0": "a" }', { kind: 'cell', mono: true, state: 'ok' }),
      n('back', 640, 310, 'unflatten → nested again', { kind: 'code', mono: true })],
      edges: [e('nest', 'flat', 'flatten'), e('flat', 'back', 'unflatten')], flows: [f('nest>flat', '', { kind: 'code', every: 2.6 }), f('flat>back', '', { kind: 'cell', every: 2.6, delay: 1 })], h: 400 },
    facts: [['flatten', 'O(total keys)'], ['unflatten', 'O(total path length)'], ['used for', 'forms, CSV, translations, diffing'], ['array keys', 'numeric segments']],
    body: [
      '**Flattening** an object turns nested keys into one level of **dot-paths**: `{ user: { name: "Ali" } }` → `{ "user.name": "Ali" }`. You meet it in form libraries (field names), CSV/spreadsheet exports, translation files (`"home.title"`), feature-flag systems and when diffing two objects.',
      'Flatten = the recursive walk from the previous step, collecting `path.join(".") → value` at each leaf. Decide what to do with empty objects/arrays (keep them as leaves, or drop them).',
      '**Unflatten** reverses it: for every `"a.b.c"` key, walk/create the nested objects (or arrays, when the next segment is a number) and set the leaf. Both directions are classic interview exercises.',
    ],
    code: code3({
      js: `
function flatten(obj, prefix = '', out = {}) {
  for (const [k, v] of Object.entries(obj)) {
    const path = prefix ? \`\${prefix}.\${k}\` : k;
    if (v && typeof v === 'object' && Object.keys(v).length) flatten(v, path, out);
    else out[path] = v;                       // leaf (or empty object/array)
  }
  return out;
}

function unflatten(flat) {
  const root = {};
  for (const [path, value] of Object.entries(flat)) {
    const keys = path.split('.');
    let cur = root;
    keys.forEach((k, i) => {
      if (i === keys.length - 1) cur[k] = value;
      else cur = cur[k] ??= /^\\d+$/.test(keys[i + 1]) ? [] : {};
    });
  }
  return root;
}

const nested = { user: { name: 'Ali', tags: ['a', 'b'], address: { city: 'Karachi' } }, active: true };
const flat = flatten(nested);
console.log(flat);
// { 'user.name': 'Ali', 'user.tags.0': 'a', 'user.tags.1': 'b', 'user.address.city': 'Karachi', active: true }
console.log(JSON.stringify(unflatten(flat)) === JSON.stringify(nested));   // true`,
      ts: `
type Flat = Record<string, unknown>;

function flatten(obj: object, prefix = ''): Flat {
  return Object.entries(obj).reduce<Flat>((out, [k, v]) => {
    const path = prefix ? \`\${prefix}.\${k}\` : k;
    if (v !== null && typeof v === 'object' && Object.keys(v).length) Object.assign(out, flatten(v, path));
    else out[path] = v;
    return out;
  }, {});
}
console.log(flatten({ a: { b: { c: 1 } }, d: [2] }));   // { 'a.b.c': 1, 'd.0': 2 }`,
      py: `
def flatten(obj, prefix="", out=None):
    out = {} if out is None else out
    items = obj.items() if isinstance(obj, dict) else enumerate(obj)
    for k, v in items:
        path = f"{prefix}.{k}" if prefix else str(k)
        if isinstance(v, (dict, list)) and v:
            flatten(v, path, out)
        else:
            out[path] = v
    return out

def unflatten(flat):
    root = {}
    for path, value in flat.items():
        keys = path.split(".")
        cur = root
        for k in keys[:-1]:
            cur = cur.setdefault(k, {})     # (lists come back as dicts with "0", "1" keys here)
        cur[keys[-1]] = value
    return root

f = flatten({"user": {"name": "Ali", "tags": ["a"]}, "active": True})
print(f, unflatten({"a.b": 1, "a.c": 2}))
# {'user.name': 'Ali', 'user.tags.0': 'a', 'active': True} {'a': {'b': 1, 'c': 2}}`,
    }, { file: 'flattenObject' }),
  },
  // 19 ────────────────────────────────────────────────────────────
  {
    short: 'Normalize', title: 'Normalizing nested API data into entities (and denormalizing back)', tag: 'concept',
    scene: { zones: [z('ent', 470, 40, 450, 390, 'entities (normalized)', 'cache')], nodes: [
      n('api', 180, 220, 'posts: [{ id, author: {…}, comments: [{…}] }]', { kind: 'code', mono: true, sub: 'nested, duplicated' }),
      n('users', 690, 110, 'users { 7: Ali }', { kind: 'db', mono: true }),
      n('posts', 690, 230, 'posts { 1: { author: 7, comments: [10] } }', { kind: 'db', mono: true, state: 'ok' }),
      n('comm', 690, 350, 'comments { 10: { by: 7 } }', { kind: 'db', mono: true })],
      edges: [e('api', 'posts', 'normalize'), e('posts', 'users', 'id ref', { style: 'dashed' }), e('posts', 'comm', 'id refs', { style: 'dashed' })],
      flows: [f('api>posts', '', { kind: 'code', every: 2.6 })], h: 460 },
    facts: [['each entity', 'stored once'], ['update a user', 'one place, O(1)'], ['references', 'by id'], ['denormalize', 'rebuild for display']],
    body: [
      'APIs return **nested** data: each post contains its author object and its comments, each comment contains *its* author. The same user appears many times. If the user changes their name, you must find and update every copy — and you will miss one.',
      '**Normalizing** stores each entity type in its own table keyed by id (`users`, `posts`, `comments`) and replaces nested objects with **ids**. Now every entity exists exactly once: updates are O(1), nothing gets out of sync, and lookups are direct. This is how Redux Toolkit (`createEntityAdapter`), Apollo and normalizr-style caches work — and it is the same idea as tables in a relational database.',
      '**Denormalizing** rebuilds the nested shape for display: for a post, look up its author by id and map its comment ids to comment objects. Do it at the edge (when rendering), not in storage.',
    ],
    code: code3({
      js: `
const api = [
  { id: 1, title: 'Hello', author: { id: 7, name: 'Ali' }, comments: [{ id: 10, text: 'Nice', by: { id: 9, name: 'Sara' } }] },
  { id: 2, title: 'Again', author: { id: 7, name: 'Ali' }, comments: [] },
];

function normalize(posts) {
  const db = { users: {}, posts: {}, comments: {} };
  for (const p of posts) {
    db.users[p.author.id] = p.author;
    for (const c of p.comments) {
      db.users[c.by.id] = c.by;
      db.comments[c.id] = { id: c.id, text: c.text, by: c.by.id };
    }
    db.posts[p.id] = { id: p.id, title: p.title, author: p.author.id, comments: p.comments.map((c) => c.id) };
  }
  return db;
}

function denormalizePost(db, id) {
  const p = db.posts[id];
  return { ...p, author: db.users[p.author], comments: p.comments.map((cid) => ({ ...db.comments[cid], by: db.users[db.comments[cid].by] })) };
}

const db = normalize(api);
db.users[7] = { ...db.users[7], name: 'Ali Khan' };       // one update…
console.log(denormalizePost(db, 1).author.name, denormalizePost(db, 2).author.name);   // Ali Khan Ali Khan
console.log(Object.keys(db.users), db.posts[1]);
// [ '7', '9' ] { id: 1, title: 'Hello', author: 7, comments: [ 10 ] }`,
      ts: `
interface User { id: number; name: string }
interface Post { id: number; title: string; author: User }
interface Db { users: Record<number, User>; posts: Record<number, Omit<Post, 'author'> & { author: number }> }

function normalize(posts: Post[]): Db {
  const db: Db = { users: {}, posts: {} };
  for (const { author, ...rest } of posts) {
    db.users[author.id] = author;
    db.posts[rest.id] = { ...rest, author: author.id };
  }
  return db;
}
const denormalize = (db: Db): Post[] =>
  Object.values(db.posts).map((p) => ({ ...p, author: db.users[p.author] }));

const db = normalize([{ id: 1, title: 'Hi', author: { id: 7, name: 'Ali' } }]);
console.log(db.posts[1].author, denormalize(db)[0].author.name);   // 7 Ali`,
      py: `
api = [
    {"id": 1, "title": "Hello", "author": {"id": 7, "name": "Ali"}},
    {"id": 2, "title": "Again", "author": {"id": 7, "name": "Ali"}},
]

def normalize(posts):
    db = {"users": {}, "posts": {}}
    for p in posts:
        db["users"][p["author"]["id"]] = p["author"]
        db["posts"][p["id"]] = {**p, "author": p["author"]["id"]}
    return db

def denormalize(db):
    return [{**p, "author": db["users"][p["author"]]} for p in db["posts"].values()]

db = normalize(api)
db["users"][7]["name"] = "Ali Khan"
print([p["author"]["name"] for p in denormalize(db)], len(db["users"]))   # ['Ali Khan', 'Ali Khan'] 1`,
    }, { file: 'normalizeEntities' }),
  },
  // 20 ────────────────────────────────────────────────────────────
  {
    short: 'Immutability', title: 'Immutability: freeze, seal, preventExtensions — and immutable updates', tag: 'internals',
    scene: { nodes: [
      n('pe', 170, 100, 'preventExtensions', { kind: 'lock', sub: 'no NEW keys' }),
      n('se', 170, 230, 'seal', { kind: 'lock', sub: 'no new keys · no delete', state: 'upd' }),
      n('fr', 170, 360, 'freeze', { kind: 'lock', sub: 'nothing changes (1 level)', state: 'ok' }),
      n('upd', 640, 230, '{ ...s, user: { ...s.user, name } }', { kind: 'code', mono: true, sub: 'immutable update: copy the path' })], edges: [], flows: [], h: 430 },
    facts: [['freeze / seal', 'shallow'], ['TS readonly', 'compile-time only'], ['Python', 'MappingProxyType · frozen dataclass'], ['immutable update', 'O(path), shares the rest']],
    body: [
      `<table class="t"><tr><th></th><th>add key</th><th>delete key</th><th>change value</th></tr>
<tr><td><code>Object.preventExtensions</code></td><td>✗</td><td>✓</td><td>✓</td></tr>
<tr><td><code>Object.seal</code></td><td>✗</td><td>✗</td><td>✓</td></tr>
<tr><td><code>Object.freeze</code></td><td>✗</td><td>✗</td><td>✗</td></tr></table>`,
      'All three are **shallow**: nested objects stay changeable unless you deep-freeze them. In strict mode / ES modules a forbidden write **throws**; in old sloppy scripts it is silently ignored. TypeScript `Readonly<T>` and `readonly` fields give the same guarantees at **compile time** with zero runtime cost.',
      'The everyday technique is the **immutable update**: never edit; copy the objects along the path you change and reuse everything else (*structural sharing*). Cost is O(length of the path + keys copied), not a full deep copy. Libraries like Immer let you write mutating-looking code that produces such copies.',
      'Python: `types.MappingProxyType(d)` is a read-only view of a dict, `@dataclass(frozen=True)` makes instances immutable, and `frozenset`/tuples are immutable containers.',
    ],
    code: code3({
      js: `
'use strict';
const cfg = Object.freeze({ api: 'x', nested: { retries: 3 } });
try { cfg.api = 'y'; } catch (e) { console.log(e.name); }        // TypeError
cfg.nested.retries = 9;                                          // ✓ shallow freeze!
console.log(Object.isFrozen(cfg), Object.isFrozen(cfg.nested)); // true false

const sealed = Object.seal({ a: 1 });
sealed.a = 2;                                                    // ✓ allowed
try { sealed.b = 1; } catch (e) { console.log('cannot add'); }  // cannot add

// immutable update with structural sharing
const state = { user: { name: 'Ali', prefs: { theme: 'dark' } }, posts: [1, 2] };
const next = { ...state, user: { ...state.user, name: 'Sara' } };
console.log(next.user.prefs === state.user.prefs, next.posts === state.posts);   // true true

// deep freeze helper
function deepFreeze(o) {
  for (const v of Object.values(o)) if (v && typeof v === 'object' && !Object.isFrozen(v)) deepFreeze(v);
  return Object.freeze(o);
}`,
      ts: `
interface State { readonly user: { readonly name: string; readonly tags: readonly string[] } }
const s: State = { user: { name: 'Ali', tags: ['a'] } };
// s.user.name = 'x';        ✗ read-only
// s.user.tags.push('b');    ✗ readonly array

// DeepReadonly for any shape
type DeepReadonly<T> = T extends (infer U)[] ? readonly DeepReadonly<U>[]
  : T extends object ? { readonly [K in keyof T]: DeepReadonly<T[K]> } : T;

const cfg: DeepReadonly<{ db: { hosts: string[] } }> = { db: { hosts: ['a'] } };
// cfg.db.hosts[0] = 'b';    ✗

// 'as const' freezes literal types too
const ROLES = { admin: 1, user: 2 } as const;   // { readonly admin: 1; readonly user: 2 }
const next: State = { ...s, user: { ...s.user, tags: [...s.user.tags, 'b'] } };
console.log(next.user.tags, ROLES.admin);   // [ 'a', 'b' ] 1`,
      py: `
from types import MappingProxyType
from dataclasses import dataclass, replace

cfg = {"api": "x"}
ro = MappingProxyType(cfg)        # read-only VIEW
try:
    ro["api"] = "y"
except TypeError as e:
    print("read-only")             # read-only
cfg["api"] = "z"                  # the original can still change; the view shows it
print(ro["api"])                  # z

@dataclass(frozen=True)
class User:
    name: str
    age: int

u = User("Ali", 30)
# u.name = "x"                    # FrozenInstanceError
u2 = replace(u, name="Sara")      # immutable update → new object
print(u, u2)                      # User(name='Ali', age=30) User(name='Sara', age=30)`,
    }, { file: 'immutableObjects' }),
  },
  // 21 ────────────────────────────────────────────────────────────
  {
    short: 'Search & sort', title: 'Searching and sorting objects and lists of objects', tag: 'code',
    scene: { nodes: [
      n('o', 150, 210, '{ ali: 82, sara: 95, omar: 70 }', { kind: 'code', mono: true }),
      n('s', 600, 120, "sorted by value → [['sara',95], ['ali',82], ['omar',70]]", { kind: 'cell', mono: true, state: 'ok' }),
      n('k', 600, 300, 'key of max value → "sara"', { kind: 'search', mono: true })],
      edges: [e('o', 's', 'entries + sort'), e('o', 'k', 'one pass')], flows: [f('o>s', '', { kind: 'code', every: 2.6 })], h: 400 },
    facts: [['find by key', 'O(1)'], ['find by value', 'O(n)'], ['sort by value', 'O(n log n)'], ['best key (max)', 'O(n), no sort needed']],
    body: [
      '**Searching:** by key is O(1) (`k in obj`). By **value** there is no shortcut: scan entries — O(n). If you search by value often, build an inverted index (`value → keys`) once. For nested data, use the recursive walk.',
      '**Sorting:** objects themselves are not “sorted” (key order follows the rules from step 2). To rank, turn entries into an array, sort it, and optionally rebuild an object with `fromEntries` (string keys keep that insertion order). Python: `sorted(d.items(), key=lambda kv: kv[1], reverse=True)`.',
      'For the single best item you never need to sort: one pass with a “running best” is O(n) instead of O(n log n). For the **top k** of n items, a heap gives O(n log k) — `heapq.nlargest` in Python.',
    ],
    code: code3({
      js: `
const scores = { ali: 82, sara: 95, omar: 70, zara: 95 };

// search by value
const firstWith95 = Object.keys(scores).find((k) => scores[k] === 95);          // 'sara'
const allWith95 = Object.entries(scores).filter(([, v]) => v === 95).map(([k]) => k);

// key of max value, one pass
let bestKey = null;
for (const [k, v] of Object.entries(scores)) if (bestKey === null || v > scores[bestKey]) bestKey = k;

// sort by value desc, then by name asc on ties
const ranked = Object.entries(scores).sort(([ka, a], [kb, b]) => b - a || ka.localeCompare(kb));
const rankedObj = Object.fromEntries(ranked);

// sort keys alphabetically (e.g. for stable output)
const byKey = Object.fromEntries(Object.entries(scores).sort(([a], [b]) => a.localeCompare(b)));

// list of objects: sort by several fields
const people = [{ n: 'Ali', age: 30 }, { n: 'Sara', age: 25 }, { n: 'Bilal', age: 30 }];
const sorted = people.toSorted((a, b) => b.age - a.age || a.n.localeCompare(b.n));
console.log(firstWith95, allWith95, bestKey, ranked[0], Object.keys(byKey), sorted.map((p) => p.n));
// sara [ 'sara', 'zara' ] sara [ 'sara', 95 ] [ 'ali', 'omar', 'sara', 'zara' ] [ 'Ali', 'Bilal', 'Sara' ]`,
      ts: `
function topK<K extends string>(scores: Record<K, number>, k: number): [K, number][] {
  return (Object.entries(scores) as [K, number][])
    .sort((a, b) => b[1] - a[1])
    .slice(0, k);
}
function keyOfMax<K extends string>(o: Record<K, number>): K | undefined {
  let best: K | undefined;
  for (const k of Object.keys(o) as K[]) if (best === undefined || o[k] > o[best]) best = k;
  return best;
}
const s = { ali: 82, sara: 95, omar: 70 };
console.log(topK(s, 2), keyOfMax(s));   // [ [ 'sara', 95 ], [ 'ali', 82 ] ] sara`,
      py: `
import heapq

scores = {"ali": 82, "sara": 95, "omar": 70, "zara": 95}

first_95 = next((k for k, v in scores.items() if v == 95), None)    # 'sara'
best = max(scores, key=scores.get)                                    # 'sara'
ranked = sorted(scores.items(), key=lambda kv: (-kv[1], kv[0]))      # value desc, name asc
by_key = dict(sorted(scores.items()))
top2 = heapq.nlargest(2, scores.items(), key=lambda kv: kv[1])       # O(n log k)

people = [{"n": "Ali", "age": 30}, {"n": "Sara", "age": 25}, {"n": "Bilal", "age": 30}]
srt = sorted(people, key=lambda p: (-p["age"], p["n"]))
print(first_95, best, ranked[0], list(by_key), top2, [p["n"] for p in srt])
# sara sara ('sara', 95) ['ali', 'omar', 'sara', 'zara'] [('sara', 95), ('zara', 95)] ['Ali', 'Bilal', 'Sara']`,
    }, { file: 'searchSortObjects' }),
  },
  // 22 ────────────────────────────────────────────────────────────
  {
    short: 'JSON', title: 'Objects ⇄ JSON: stringify, parse, replacers, revivers and gotchas', tag: 'code',
    scene: { nodes: [
      n('obj', 150, 210, '{ when: Date, n: 1n, tags: Set }', { kind: 'code', mono: true }),
      n('json', 520, 210, '"{\\"when\\":\\"2026-…\\"}"', { kind: 'file', mono: true, sub: 'text' }),
      n('back', 860, 210, '{ when: "2026-…" }', { kind: 'code', mono: true, sub: 'string, not Date!', state: 'upd' })],
      edges: [e('obj', 'json', 'stringify'), e('json', 'back', 'parse')], flows: [f('obj>json', '', { kind: 'code', every: 2.6 }), f('json>back', '', { kind: 'file', every: 2.6, delay: 1 })], h: 380 },
    facts: [['JSON types', 'string · number · bool · null · array · object'], ['lost', 'Date · undefined · Map · Set · functions'], ['BigInt', 'throws'], ['cost', 'O(size)']],
    body: [
      '**JSON** is the text format for sending objects over the network or saving them to files. `JSON.stringify(obj)` turns an object into text; `JSON.parse(text)` turns text back into an object. Python: `json.dumps` / `json.loads`.',
      'JSON only knows strings, numbers, booleans, null, arrays and plain objects. Everything else is converted or dropped: Dates become ISO strings (and stay strings when parsed back), `undefined` and functions vanish, Maps and Sets become `{}`, `NaN` becomes `null`, BigInt throws. Python refuses non-JSON types unless you pass `default=`.',
      'Control it with a **replacer** (runs on every value while stringifying), a **reviver** (runs on every value while parsing — turn date strings back into Dates), a `toJSON()` method on your class, and indentation for pretty output (`JSON.stringify(o, null, 2)`, `json.dumps(o, indent=2, sort_keys=True)`).',
    ],
    code: code3({
      js: `
const order = { id: 1, when: new Date(Date.UTC(2026, 0, 1)), tags: new Set(['x']), note: undefined, total: 9.5 };

const text = JSON.stringify(order);
console.log(text);   // {"id":1,"when":"2026-01-01T00:00:00.000Z","tags":{},"total":9.5}

// replacer: convert Sets to arrays, skip private keys
const text2 = JSON.stringify(order, (key, value) =>
  value instanceof Set ? [...value] : key.startsWith('_') ? undefined : value);

// reviver: turn ISO date strings back into Date objects
const ISO = /^\\d{4}-\\d{2}-\\d{2}T/;
const back = JSON.parse(text2, (key, value) => (typeof value === 'string' && ISO.test(value) ? new Date(value) : value));
console.log(back.when instanceof Date, back.tags);   // true [ 'x' ]

// pretty print + only some keys
console.log(JSON.stringify({ a: 1, b: { c: 2 } }, ['a'], 2));   // {\\n  "a": 1\\n}

// BigInt needs help
try { JSON.stringify({ n: 1n }); } catch (e) { console.log(e.name); }   // TypeError

// safe parse
const safeParse = (s, fallback = null) => { try { return JSON.parse(s); } catch { return fallback; } };
console.log(safeParse('{bad json}', {}));   // {}`,
      ts: `
interface Order { id: number; when: Date }

// JSON.parse returns "any" — validate before trusting it
function parseOrder(text: string): Order {
  const raw: unknown = JSON.parse(text);
  if (typeof raw !== 'object' || raw === null || typeof (raw as any).id !== 'number') throw new Error('bad order');
  const r = raw as { id: number; when: string };
  return { id: r.id, when: new Date(r.when) };
}

// a class controls its own JSON with toJSON
class Money {
  constructor(public cents: bigint, public currency: string) {}
  toJSON() { return { amount: this.cents.toString(), currency: this.currency }; }
}
console.log(JSON.stringify({ price: new Money(1999n, 'PKR') }), parseOrder('{"id":1,"when":"2026-01-01"}').when.getUTCFullYear());
// {"price":{"amount":"1999","currency":"PKR"}} 2026`,
      py: `
import json
from datetime import datetime, date

order = {"id": 1, "when": datetime(2026, 1, 1), "tags": {"x"}, "total": 9.5}

# json.dumps(order)   → TypeError: Object of type datetime is not JSON serializable
def default(o):
    if isinstance(o, (datetime, date)):
        return o.isoformat()
    if isinstance(o, set):
        return sorted(o)
    raise TypeError(type(o).__name__)

text = json.dumps(order, default=default, sort_keys=True)
print(text)   # {"id": 1, "tags": ["x"], "total": 9.5, "when": "2026-01-01T00:00:00"}

def hook(d):  # like a reviver, called for every dict
    if "when" in d:
        d["when"] = datetime.fromisoformat(d["when"])
    return d

back = json.loads(text, object_hook=hook)
print(type(back["when"]).__name__, json.dumps({"a": [1, 2]}, indent=2).count("\\n"))   # datetime 5`,
    }, { file: 'json' }),
  },
  // 23 ────────────────────────────────────────────────────────────
  {
    short: 'Practice: anagrams', title: 'Practice — Group Anagrams with a map of canonical keys', tag: 'practice',
    scene: { nodes: [
      n('in', 150, 210, '["eat","tea","tan","ate","nat","bat"]', { kind: 'code', mono: true }),
      n('g1', 640, 90, '"aet" → [eat, tea, ate]', { kind: 'cell', mono: true, state: 'ok' }),
      n('g2', 640, 210, '"ant" → [tan, nat]', { kind: 'cell', mono: true, state: 'ok' }),
      n('g3', 640, 330, '"abt" → [bat]', { kind: 'cell', mono: true, state: 'ok' })],
      edges: [e('in', 'g1', 'sort letters'), e('in', 'g2'), e('in', 'g3')], flows: [f('in>g1', 'tea → aet', { kind: 'code', every: 2.4 })], h: 420 },
    facts: [['sorted-key version', 'O(n · k log k)'], ['count-key version', 'O(n · k)'], ['space', 'O(n · k)'], ['LeetCode', '#49']],
    body: [
      '**Problem (LeetCode 49):** group words that are anagrams of each other (same letters, different order). `["eat","tea","tan","ate","nat","bat"]` → `[["eat","tea","ate"],["tan","nat"],["bat"]]`.',
      '**Key insight:** anagrams share a **canonical form**. Sort each word’s letters: `"tea"` → `"aet"`, `"eat"` → `"aet"`. Use that as a key in a map from canonical key → list of words. One pass over n words of length k: O(n · k log k).',
      '**Faster key:** count the 26 letters and use the counts as the key (`"1#0#0#…"`): O(n · k). This “group by a computed key” pattern also solves grouping shifted strings, equivalent dominoes, and more.',
    ],
    code: code3({
      js: `
function groupAnagrams(words) {
  const groups = new Map();
  for (const w of words) {
    const key = [...w].sort().join('');            // canonical form
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key).push(w);
  }
  return [...groups.values()];
}

// O(n·k) key: letter counts
function groupAnagramsCount(words) {
  const groups = {};
  for (const w of words) {
    const cnt = new Array(26).fill(0);
    for (const ch of w) cnt[ch.charCodeAt(0) - 97]++;
    (groups[cnt.join('#')] ??= []).push(w);
  }
  return Object.values(groups);
}
console.log(groupAnagrams(['eat', 'tea', 'tan', 'ate', 'nat', 'bat']));
// [ [ 'eat', 'tea', 'ate' ], [ 'tan', 'nat' ], [ 'bat' ] ]`,
      ts: `
function groupAnagrams(words: string[]): string[][] {
  const groups = new Map<string, string[]>();
  for (const w of words) {
    const key = [...w].sort().join('');
    const list = groups.get(key);
    list ? list.push(w) : groups.set(key, [w]);
  }
  return [...groups.values()];
}
console.log(groupAnagrams(['ab', 'ba', 'c']));   // [ [ 'ab', 'ba' ], [ 'c' ] ]`,
      py: `
from collections import defaultdict

def group_anagrams(words):
    groups = defaultdict(list)
    for w in words:
        groups["".join(sorted(w))].append(w)     # or: tuple(sorted(w))
    return list(groups.values())

def group_anagrams_count(words):
    groups = defaultdict(list)
    for w in words:
        cnt = [0] * 26
        for ch in w:
            cnt[ord(ch) - 97] += 1
        groups[tuple(cnt)].append(w)             # tuples are hashable keys
    return list(groups.values())

print(group_anagrams(["eat", "tea", "tan", "ate", "nat", "bat"]))
# [['eat', 'tea', 'ate'], ['tan', 'nat'], ['bat']]`,
    }, { file: 'groupAnagrams' }),
  },
  // 24 ────────────────────────────────────────────────────────────
  {
    short: 'Cost sheet', title: 'The cost sheet: time and memory of every object operation', tag: 'internals',
    scene: { zones: [z('c1', 40, 50, 280, 330, 'O(1) average', 'build'), z('cn', 350, 50, 300, 330, 'O(n)', 'cache'), z('cl', 680, 50, 240, 330, 'O(n log n)', 'net')], nodes: [
      n('a1', 180, 120, 'get · set · delete', { kind: 'code', mono: true }), n('a2', 180, 210, 'has · in · hasOwn', { kind: 'code', mono: true }), n('a3', 180, 300, 'Map.size', { kind: 'code', mono: true }),
      n('b1', 500, 120, 'keys · values · entries', { kind: 'code', mono: true }), n('b2', 500, 210, 'copy · merge · freeze', { kind: 'code', mono: true }), n('b3', 500, 300, 'find by value · JSON', { kind: 'code', mono: true }),
      n('c1n', 800, 210, 'sort entries', { kind: 'code', mono: true })], edges: [], flows: [], h: 420 },
    facts: [['hash table memory', 'more per item than arrays'], ['copy / merge', 'O(keys) new memory'], ['deep ops', 'O(total size)'], ['recursion', '+ O(depth) stack']],
    body: [
      `<table class="t"><tr><th>Operation</th><th>JavaScript</th><th>Python</th><th>Time</th><th>Extra memory</th></tr>
<tr><td>Read / write / delete a key</td><td><code>o[k]</code>, <code>m.get/set/delete</code></td><td><code>d[k]</code>, <code>del d[k]</code></td><td>O(1) avg</td><td>O(1)</td></tr>
<tr><td>Has key</td><td><code>k in o</code>, <code>Object.hasOwn</code>, <code>m.has</code></td><td><code>k in d</code></td><td>O(1) avg</td><td>O(1)</td></tr>
<tr><td>Count keys</td><td><code>Object.keys(o).length</code> / <code>m.size</code></td><td><code>len(d)</code></td><td>O(n) / O(1)</td><td>O(n) / O(1)</td></tr>
<tr><td>Keys / values / entries</td><td><code>Object.keys…</code></td><td>views</td><td>O(n)</td><td>O(n) / O(1)</td></tr>
<tr><td>Find key by value</td><td>scan entries</td><td>scan items</td><td>O(n)</td><td>O(1)</td></tr>
<tr><td>Shallow copy / merge</td><td><code>{...o}</code>, <code>assign</code></td><td><code>dict(d)</code>, <code>|</code></td><td>O(n)</td><td>O(n)</td></tr>
<tr><td>Deep copy / deep equal / deep merge</td><td><code>structuredClone</code>, recursion</td><td><code>deepcopy</code>, <code>==</code></td><td>O(total)</td><td>O(total) / O(depth)</td></tr>
<tr><td>Freeze</td><td><code>Object.freeze</code></td><td><code>MappingProxyType</code></td><td>O(n) / O(1)</td><td>O(1)</td></tr>
<tr><td>Sort by key or value</td><td>entries + sort</td><td><code>sorted(d.items())</code></td><td>O(n log n)</td><td>O(n)</td></tr>
<tr><td>Flatten / unflatten / normalize</td><td>recursion</td><td>recursion</td><td>O(total)</td><td>O(total)</td></tr>
<tr><td>JSON stringify / parse</td><td><code>JSON.*</code></td><td><code>json.*</code></td><td>O(size)</td><td>O(size)</td></tr></table>`,
      'The single most useful fact in this lesson: **a hash map turns “search” into “look up”** — from O(n) to O(1). Whenever a solution scans a list inside a loop, ask whether a map or set built once could replace the inner scan.',
      'Next: the **Practice** tab has 16 problems built on maps, counting and nested objects, each with a test runner and solutions in JavaScript, TypeScript and Python.',
    ],
    code: code3({
      js: `
// Same question, two costs: "which ids appear in both lists?"
const a = Array.from({ length: 5 }, (_, i) => i * 2);   // [0,2,4,6,8]
const b = [1, 2, 3, 4];

const slow = a.filter((x) => b.includes(x));            // O(n·m)
const setB = new Set(b);                                 // O(m) memory
const fast = a.filter((x) => setB.has(x));               // O(n + m)
console.log(slow, fast);                                 // [ 2, 4 ] [ 2, 4 ]`,
      ts: `
// counting with a Map: O(n) time, O(distinct) memory
function counts<T>(xs: readonly T[]): Map<T, number> {
  const m = new Map<T, number>();
  for (const x of xs) m.set(x, (m.get(x) ?? 0) + 1);
  return m;
}
console.log(counts(['a', 'b', 'a']));   // Map(2) { 'a' => 2, 'b' => 1 }`,
      py: `
a = [x * 2 for x in range(5)]
b = [1, 2, 3, 4]
slow = [x for x in a if x in b]      # O(n·m)
set_b = set(b)
fast = [x for x in a if x in set_b]  # O(n + m)
print(slow, fast)                    # [2, 4] [2, 4]`,
    }, { file: 'costObjects' }),
  },
];
