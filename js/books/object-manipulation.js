import { code3 } from '../engine/build.js';

export default {
  title: 'Objects and dictionaries: finding things by name',
  intro: 'Arrays find things by position. Most real data is found by name: a user by id, a price by product, a setting by key. This book builds that idea from zero — labels, hash tables, copies, nesting — until you can solve the hash-map problems interviewers love.',
  chapters: [
    {
      level: 1, title: 'Labels instead of positions',
      text: [
        'An **object** (JavaScript) or **dictionary** (Python `dict`) stores **key → value** pairs. The key is a label, the value is the data: `name → "Ali"`, `age → 30`.',
        'You read a value by its key: `user.name` or `user["name"]`. There are two big uses: describing **one thing** with several properties (a user), and a **lookup table** (word → count, id → user).',
      ],
      code: code3({ js: `const user = { name: 'Ali', age: 30 };\nuser.name;        // 'Ali'\nuser.city = 'Karachi';   // add a key`, ts: `interface User { name: string; age: number }\nconst user: User = { name: 'Ali', age: 30 };`, py: `user = {"name": "Ali", "age": 30}\nuser["name"]       # 'Ali'\nuser["city"] = "Karachi"` }, { file: 'user' }),
      words: [['Key', 'The label used to find a value.'], ['Value', 'The data stored under a key.'], ['Property', 'Another name for a key–value pair on an object.'], ['Dictionary', 'Python’s name for a key–value table.']],
      example: 'A contact in your phone: “Mum → 0300-1234567”. You search by name, never by position.',
      remember: 'Arrays: by position. Objects: by name.',
      check: ['Which suits “the price of each product” better, an array or an object?', 'An object/dict keyed by product name (or id).'],
    },
    {
      level: 1, title: 'Reading safely',
      text: [
        'Asking for a key that does not exist gives `undefined` in JavaScript and an error (`KeyError`) in Python. Reading *deeper* through a missing key crashes JavaScript too.',
        'Safe tools: `user.address?.city` stops at the first missing link; `value ?? "default"` fills in a default for `null`/`undefined`; Python’s `d.get("k", default)` never raises.',
      ],
      words: [['undefined', 'JavaScript’s “no value here”.'], ['Optional chaining `?.`', 'Read deeper only if the left side exists.'], ['Nullish `??`', 'Use the right side only when the left is null or undefined.']],
      example: 'Calling a friend’s office and asking for an extension that does not exist: you want “no such extension”, not a dropped call.',
      remember: '`?.` to go deeper safely, `??` for defaults, `.get()` in Python.',
      check: ['Why is `score || 10` wrong when score can be 0?', '`||` treats 0 as “missing” and returns 10; `??` keeps 0.'],
    },
    {
      level: 1, title: 'Adding, changing, removing',
      text: [
        'Writing to a key creates it if it is new and replaces it if it exists. Merging two objects with spread `{ ...a, ...b }` (or Python `a | b`) copies keys left to right — **the last one wins**.',
        'Remove with `delete obj.key` / `del d[key]`, or make a copy without some keys: `const { password, ...safe } = user`.',
      ],
      words: [['Spread `...`', 'Copy all keys of an object into a new one.'], ['Merge', 'Combine several objects into one.'], ['Rest destructuring', 'Take some keys out and collect “the rest” in a new object.']],
      example: 'Phone settings: factory defaults first, then your choices on top — your choices win.',
      remember: 'Later keys win in a merge.',
      check: ['What is `{ ...{ a: 1 }, ...{ a: 2 } }.a`?', '2 — the later object wins.'],
    },
    {
      level: 2, title: 'The magic behind instant lookup: hashing',
      text: [
        'How can a dictionary find one key among a million instantly? It keeps an internal array of slots. A **hash function** turns the key into a number, and that number (modulo the number of slots) says which slot to look in. No searching — just a calculation.',
        'Sometimes two keys land in the same slot (a **collision**); the table handles it, and keeps itself roomy by growing when it gets full. On average, reading, writing and deleting a key cost **O(1)**.',
      ],
      words: [['Hash function', 'A function that turns a key into a number, always the same number for the same key.'], ['Bucket / slot', 'A place in the internal array.'], ['Collision', 'Two keys wanting the same slot.'], ['Load factor', 'How full the table is; when too full, it grows.']],
      example: 'A cloakroom: your ticket number tells the attendant exactly which hook holds your coat.',
      remember: 'Hash → slot → value: O(1) on average.',
      check: ['Why must Python dict keys be unchangeable (hashable)?', 'If a key changed after insertion, its hash would change and the table would look in the wrong slot.'],
    },
    {
      level: 2, title: 'Looping and transforming',
      text: [
        '`Object.keys`, `Object.values` and `Object.entries` turn an object into arrays you can loop over. Python gives you `d.keys()`, `d.values()`, `d.items()`.',
        'To transform an object, go through entries: `Object.fromEntries(Object.entries(o).map(([k, v]) => [k, v * 2]))`. Python does it in one dict comprehension: `{k: v * 2 for k, v in d.items()}`.',
      ],
      code: code3({ js: `const prices = { tea: 2, cake: 5 };\nconst doubled = Object.fromEntries(\n  Object.entries(prices).map(([k, v]) => [k, v * 2]));`, ts: `const prices: Record<string, number> = { tea: 2, cake: 5 };\nfor (const [item, p] of Object.entries(prices)) console.log(item, p);`, py: `prices = {"tea": 2, "cake": 5}\ndoubled = {k: v * 2 for k, v in prices.items()}` }, { file: 'transform' }),
      words: [['Entries', 'A list of [key, value] pairs.'], ['Comprehension', 'Python’s short syntax for building a dict or list.']],
      example: 'Raising every price on a menu by 10%: read each line, write a new line.',
      remember: 'entries → array tools → fromEntries.',
      check: ['How do you keep only the keys whose value is above 3 in Python?', '`{k: v for k, v in d.items() if v > 3}`.'],
    },
    {
      level: 2, title: 'Object, Map, and friends',
      text: [
        'Plain **objects** are best for records with known fields and for JSON. A **Map** is a real lookup table: any key type, guaranteed order, `.size`, no inherited keys. A **WeakMap** attaches data to objects without stopping them from being freed. Python has one `dict`, plus `defaultdict` (auto-creates missing values) and `Counter` (counts).',
      ],
      words: [['Map', 'A JavaScript key–value table built for lookups.'], ['WeakMap', 'A Map whose object keys do not keep their objects alive.'], ['Counter', 'A Python dict specialised for counting.']],
      example: 'A form you fill in (object) vs a phone book where entries come and go (Map).',
      remember: 'Record → object. Dynamic table → Map. Counting → Counter / Map.',
      check: ['Why can a word counter break if one of the words is "constructor"?', 'A plain object inherits a `constructor` property, so the count starts from a function instead of 0. Use a Map.'],
    },
    {
      level: 2, title: 'References, equality and copies',
      text: [
        'Like arrays, objects are stored by **reference**: `b = a` is a second name for the same object, and `{x:1} === {x:1}` is false. Python `==` compares contents; `is` compares identity.',
        'A **shallow copy** (`{...o}`, `dict(d)`) copies the top level only; nested objects are shared. A **deep copy** (`structuredClone`, `copy.deepcopy`) copies everything. JSON round-trips lose Dates, `undefined`, Maps and cycles.',
      ],
      words: [['Shallow equality', 'Same keys and each value identical.'], ['Deep equality', 'Same structure and values at every level.'], ['Structured clone', 'The browser/Node built-in deep copy.']],
      example: 'Two people sharing a cloud folder (reference) vs each downloading their own copy (deep copy).',
      remember: 'Spread is shallow. Nested + edited → deep copy or copy the path.',
      check: ['Is `{ x: 1 } === { x: 1 }` true?', 'No — two different objects. Compare contents with a deep-equality function (or `==` in Python).'],
    },
    {
      level: 3, title: 'Nested data: paths, recursion, flattening',
      text: [
        'Real objects nest: an order has a customer with an address. When a path is known, use `?.`. When it comes from data (`"customer.address.city"`), split it and walk key by key — O(depth).',
        'A **recursive walk** visits every value at any depth: base case = a primitive; recursive case = an object or array. With it you can count, search, mask passwords, deep-freeze, compare, copy, **flatten** to dot-paths and **unflatten** back.',
      ],
      code: code3({ js: `function flatten(o, pre = '', out = {}) {\n  for (const [k, v] of Object.entries(o)) {\n    const p = pre ? pre + '.' + k : k;\n    v && typeof v === 'object' ? flatten(v, p, out) : (out[p] = v);\n  }\n  return out;\n}\nflatten({ a: { b: 1 } });   // { 'a.b': 1 }`, ts: `const get = (o: any, path: string) =>\n  path.split('.').reduce((cur, k) => cur?.[k], o);`, py: `def flatten(o, pre="", out=None):\n    out = {} if out is None else out\n    for k, v in o.items():\n        p = f"{pre}.{k}" if pre else k\n        flatten(v, p, out) if isinstance(v, dict) else out.__setitem__(p, v)\n    return out` }, { file: 'nested' }),
      words: [['Path', 'A list of keys leading to a value, e.g. "a.b.c".'], ['Leaf', 'A value with nothing inside it (a primitive).'], ['Tree', 'Nested data seen as a root with branches and leaves.']],
      example: 'Folder paths on your computer: Documents/Work/2026/report.pdf is a flattened path.',
      remember: 'Recursive walk = base case (primitive) + recurse (object/array).',
      check: ['What is the base case when walking nested data?', 'A primitive value (number, string, boolean, null) — there is nothing inside to visit.'],
    },
    {
      level: 3, title: 'Normalizing: one source of truth',
      text: [
        'APIs often repeat the same entity inside many objects (the same author in every post). **Normalizing** stores each entity once in a table keyed by id, and replaces nested copies with ids. Updates happen in one place; lookups are O(1).',
        '**Denormalizing** rebuilds the nested view when you need to display it. This is how front-end stores and caches keep data consistent — and how database tables work.',
      ],
      words: [['Entity', 'A thing with an identity, like a user or a post.'], ['Normalize', 'Store each entity once, refer to it by id.'], ['Denormalize', 'Rebuild nested data from the tables.']],
      example: 'A school keeps one record per student; class lists only contain student numbers.',
      remember: 'Store once by id; join when displaying.',
      check: ['A user changes their name. How many places change in a normalized store?', 'One: `users[id]`.'],
    },
    {
      level: 3, title: 'Immutability and JSON',
      text: [
        '`Object.freeze` stops changes (one level deep); `seal` stops adding/removing keys; TypeScript `readonly` checks at compile time. The everyday technique is the **immutable update**: copy only the objects along the path you change, reuse the rest.',
        '**JSON** turns objects into text and back. Only strings, numbers, booleans, null, arrays and plain objects survive. Use a replacer/reviver (or Python `default=` / `object_hook=`) for Dates and other types.',
      ],
      words: [['Freeze', 'Make an object read-only (shallow).'], ['Structural sharing', 'A new version reusing unchanged parts of the old one.'], ['Reviver', 'A function that fixes up values while parsing JSON.']],
      example: 'Editing a contract by signing an amended copy that references the unchanged pages.',
      remember: 'Copy the path, share the rest. JSON forgets types.',
      check: ['Does `Object.freeze` protect nested objects?', 'No, it is shallow. Deep-freeze recursively, or use TypeScript `readonly` types.'],
    },
    {
      level: 3, title: 'Hash-map patterns that solve interviews',
      text: [
        '**Frequency map**: count things (anagrams, majority, first unique, top-k). **Group by key**: put items under a computed key (group anagrams by sorted letters). **Two-way map**: enforce a one-to-one mapping (isomorphic strings, word pattern). **Seen map**: remember what you passed to find a partner in O(1) (Two Sum). **Prefix sum + map**: count sub-arrays with a given sum.',
        'Whenever your solution scans a list *inside* a loop, ask: could a map built once replace that inner scan? That single question turns O(n²) into O(n) more often than any other trick.',
      ],
      words: [['Canonical form', 'A standard version of a value so that equivalent values look identical (e.g. sorted letters).'], ['Prefix sum', 'The running total up to each position.']],
      example: 'A librarian who keeps an index card per author instead of walking every shelf for each question.',
      remember: 'Inner scan? Replace it with a map.',
      check: ['Which key groups “listen” and “silent” together?', 'Their sorted letters: "eilnst".'],
    },
  ],
};
