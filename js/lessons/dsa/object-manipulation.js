import { steps1 } from './objects/part1.js';
import { steps2 } from './objects/part2.js';
import { steps3 } from './objects/part3.js';
import practice from '../../practice/objects.js';

export default {
  id: 'object-manipulation',
  title: 'Object Manipulation: objects, dicts and Maps mastered',
  level: 'Beginner → Advanced',
  minutes: 120,
  tags: ['Objects', 'Dictionaries', 'Map', 'Hash table', 'JSON', 'Immutability', 'JavaScript', 'TypeScript', 'Python'],
  summary: 'Key → value data in JavaScript, TypeScript and Python: creating objects every way, key rules and order, how hash tables give O(1) lookups, CRUD, iterating, transforming with entries, every Object/dict method, Map vs Object vs WeakMap, references and equality, shallow/deep copy and merge, nested paths, recursion, flatten/unflatten, normalizing entities, immutability, searching, sorting, JSON — and the hash-map interview patterns.',
  learn: [
    'Every way to create an object/dict, and the rules for keys and their order',
    'How a hash table works and why lookups are O(1) on average',
    'CRUD with optional chaining, defaults, rest-omit and merge order',
    'Iterating keys/values/entries and transforming with entries → fromEntries',
    'Every Object.* / dict method, and when to use Map, WeakMap, defaultdict, Counter',
    'References, shallow vs deep equality, copies and merges',
    'Nested data: paths, recursion, flatten/unflatten, normalize/denormalize',
    'Immutability, searching, sorting and JSON round-trips',
    'Frequency maps and grouping — the patterns behind dozens of interview problems',
  ],
  steps: [...steps1, ...steps2, ...steps3],
  practice,
  interview: [
    { lvl: 'J', q: 'Dot notation vs bracket notation?', a: ['Dot (`o.name`) works when the key is a valid identifier known while coding. Brackets (`o[key]`) accept any expression: a variable, a computed string, keys with dashes or spaces, or numbers (which become strings).'] },
    { lvl: 'J', q: 'What is the difference between `in` and `Object.hasOwn`?', a: ['`"k" in o` is true for own **and inherited** properties (e.g. `"toString" in {}` is true). `Object.hasOwn(o, "k")` checks only the object’s own properties. Use `hasOwn` for lookup tables, or a Map / `Object.create(null)` to avoid inherited keys entirely.'] },
    { lvl: 'M', q: 'When would you choose a Map over a plain object?', a: ['When keys are not strings (numbers, objects), when entries are added and removed frequently at runtime, when you need the size in O(1), guaranteed insertion order and direct iteration, or when keys come from users (no `__proto__` / inherited-key surprises). Plain objects are better for fixed records and JSON.'] },
    { lvl: 'M', q: 'How does a hash map achieve O(1) average lookup, and when does it degrade?', a: ['A hash function maps the key to a bucket index in an array; lookup computes the hash and checks that bucket. Collisions are handled by chaining or probing, and the table resizes when its load factor passes a threshold so buckets stay short. With a poor hash function or adversarial keys, many keys share a bucket and operations degrade to O(n).'] },
    { lvl: 'M', q: 'Why does `{ ...defaults, ...options }` sometimes lose settings?', a: ['Spread is a shallow merge: a nested object in `options` replaces the whole nested object from `defaults`. Use a deep merge for nested config (recursing only into plain objects, and deciding how arrays merge), and guard against `__proto__` keys from untrusted input.'] },
    { lvl: 'M', q: 'Implement deep equality. What edge cases matter?', a: ['Same reference / equal primitives → true; null and type mismatches → false; arrays vs objects never equal; compare lengths or key counts, then recurse per key. Edge cases: NaN (use `Object.is`), key order (must not matter), Dates and Maps (compare by value if required), and cycles (track visited pairs).'] },
    { lvl: 'S', q: 'Why normalize state in a front-end store?', a: ['Nested API data duplicates entities (the same user inside many posts). Normalizing stores each entity once in a table keyed by id and references it by id, so updates happen in one place, lookups are O(1), components re-render precisely, and data cannot drift out of sync. Denormalize with selectors at render time.'] },
    { lvl: 'S', q: 'What is prototype pollution and how do you prevent it?', a: ['Merging untrusted JSON such as `{"__proto__": {"isAdmin": true}}` into an object with a naive deep merge writes to `Object.prototype`, giving every object an `isAdmin` property. Prevent it by skipping `__proto__`, `constructor` and `prototype` keys, by merging into `Object.create(null)` objects or Maps, by validating input with a schema, and by freezing `Object.prototype` where feasible.'] },
  ],
  history: {
    intro: 'Key → value tables are as old as computing: “associative arrays” are built into almost every modern language.',
    timeline: [
      { yr: '1953', title: 'Hashing invented', text: 'Hans Peter Luhn at IBM describes hashing for fast lookup; hash tables spread through compilers’ symbol tables.' },
      { yr: '1987', title: 'Perl hashes', text: 'Perl makes the associative array (“hash”) a core type for everyday scripting.' },
      { yr: '1991', title: 'Python dict', text: 'Python ships `dict`; it later powers every module, class and object attribute lookup inside the interpreter.' },
      { yr: '1995', title: 'JavaScript objects', text: 'Every JS object is a dynamic bag of string keys with a prototype chain; JSON (2001) is literally the object literal syntax.', c: 'g' },
      { yr: '2008', title: 'V8 hidden classes', text: 'Chrome’s V8 speeds up objects with hidden classes and inline caches, making property access close to a C struct.' },
      { yr: '2015', title: 'Map, Set, WeakMap', text: 'ES2015 adds real hash maps with any-type keys, plus weak versions for metadata.' },
      { yr: '2016–2017', title: 'Ordered compact dicts', text: 'CPython 3.6 introduces the compact, insertion-ordered dict; 3.7 makes ordering a language guarantee.' },
      { yr: '2017–2024', title: 'Modern helpers', text: '`Object.entries/values` (2017), object spread (2018), `fromEntries` (2019), optional chaining and `??` (2020), `Object.hasOwn` (2022), `structuredClone` (2021–22), `Object.groupBy` (2024).', c: 'g' },
    ],
    alts: { cols: ['Structure', 'Use it for', 'Avoid when'], rows: [
      ['Object / record', 'fixed fields, JSON, config', 'keys come from users or change constantly'],
      ['Map', 'dynamic lookup tables, non-string keys', 'you need JSON directly'],
      ['WeakMap', 'per-object metadata without leaks', 'you must iterate or count entries'],
      ['Python dict', 'everything key → value', 'you need sorted keys (use sorted() or a SortedDict library)'],
      ['defaultdict / Counter', 'grouping and counting', 'missing keys should be an error'],
      ['Class / dataclass', 'records with behaviour and types', 'shape changes at runtime'],
    ] },
  },
  quiz: [
    { q: 'What is `Object.keys({ b: 1, 2: 0, a: 1, 1: 0 })`?', o: ["['b','2','a','1']", "['1','2','b','a']", "['a','b','1','2']", "['2','1','b','a']"], a: 1, why: 'Integer-like keys first (ascending), then string keys in insertion order.' },
    { q: '`const { password, ...safe } = user` does what?', o: ['deletes password from user', 'creates safe without password', 'copies password into safe', 'throws'], a: 1, why: 'Rest destructuring collects the remaining keys into a new object; user is unchanged.' },
    { q: '`user.score ?? 10` when score is 0?', o: ['10', '0', 'undefined', 'NaN'], a: 1, why: '`??` replaces only null/undefined; `||` would replace 0.' },
    { q: 'Python: `{1: "a", True: "b"}` has how many keys?', o: ['2', '1', '0', 'TypeError'], a: 1, why: '1 == True and they hash the same, so they are the same key.' },
    { q: 'After `const c = { ...u }`, `c.address.city = "X"`. Does `u.address.city` change?', o: ['No', 'Yes', 'Only in strict mode', 'It throws'], a: 1, why: 'Spread is shallow: `address` is shared.' },
    { q: 'Which keeps Dates, Maps and cycles when copying?', o: ['JSON.parse(JSON.stringify(x))', '{ ...x }', 'structuredClone(x)', 'Object.assign({}, x)'], a: 2, why: 'structuredClone handles those types and cycles; JSON loses them and spread is shallow.' },
    { q: 'Average cost of `map.get(key)`?', o: ['O(1)', 'O(log n)', 'O(n)', 'O(n log n)'], a: 0, why: 'Hash table lookup.' },
    { q: 'Which can NOT be a Python dict key?', o: ['(1, 2)', '"x"', '3.5', '[1, 2]'], a: 3, why: 'Lists are mutable and unhashable.' },
  ],
  cheat: `<h3>Create</h3><pre>{ a: 1, [key]: v }  ·  Object.fromEntries(pairs)  ·  Object.create(null)  ·  new Map(pairs)
py: {"a": 1}  ·  dict(pairs)  ·  {k: v for …}  ·  defaultdict(list)  ·  Counter(xs)</pre>
  <h3>CRUD</h3><table class="t"><tr><td>read</td><td><code>o.k · o[k] · o?.k ?? d</code></td><td><code>d[k] · d.get(k, d)</code></td></tr><tr><td>write</td><td><code>o.k = v · {...o, k: v}</code></td><td><code>d[k] = v · d | {k: v}</code></td></tr><tr><td>delete</td><td><code>delete o.k · const {k, ...rest} = o</code></td><td><code>del d[k] · d.pop(k, None)</code></td></tr><tr><td>has</td><td><code>Object.hasOwn(o, k) · m.has(k)</code></td><td><code>k in d</code></td></tr></table>
  <h3>Iterate / transform</h3><p><code>Object.entries(o).map(…)</code> → <code>Object.fromEntries</code> · py <code>{k: f(v) for k, v in d.items()}</code></p>
  <h3>Copies</h3><p>shallow <code>{...o}</code> <code>dict(d)</code> · deep <code>structuredClone</code> <code>copy.deepcopy</code> · merge: later wins; deep-merge nested config</p>
  <h3>Pick the structure</h3><p>record → object · dynamic table → Map · per-object data → WeakMap · counting → Counter / Map</p>
  <h3>Traps</h3><ul><li><code>obj[{}]</code> → key "[object Object]"; inherited keys in <code>in</code> / <code>for…in</code></li><li><code>||</code> vs <code>??</code> with 0 and ""</li><li>JSON loses Date / undefined / Map; BigInt throws</li><li>Shallow freeze and shallow spread; <code>__proto__</code> in merges</li></ul>
  <h3>Patterns</h3><p>frequency map · group by key · two-way map · prefix sum + map · normalize by id · recursive walk</p>`,
};
