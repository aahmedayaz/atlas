// Boolean Manipulation — true/false, comparisons, truthiness, logic operators, short-circuiting, De Morgan, conditionals, data, parsing, memory.
import { n, e, f, z, merge, arr, code3 } from '../../../engine/build.js';

const note = (id, x, y, text) => n(id, x, y, text, { kind: 'note', icon: false });
const T = (id, x, y, label, o = {}) => n(id, x, y, label, { kind: 'cell', mono: true, ...o });

export const steps = [
  // 1 ─────────────────────────────────────────────────────────────
  {
    short: 'What is a boolean', title: 'A boolean is the answer to a yes/no question', tag: 'concept',
    scene: { nodes: [
      n('q', 160, 210, 'age >= 18', { kind: 'code', mono: true, sub: 'a question' }),
      T('t', 520, 120, 'true', { state: 'ok', sub: 'yes' }), T('f', 520, 300, 'false', { state: 'bad', sub: 'no' }),
      n('use', 820, 210, 'if (isAdult) …', { kind: 'code', mono: true, sub: 'drives decisions' })],
      edges: [e('q', 't', 'age = 20'), e('q', 'f', 'age = 12'), e('t', 'use')], flows: [f('q>t', '', { kind: 'code', every: 2.6 })], h: 420 },
    facts: [['JS / TS', 'true · false · boolean'], ['Python', 'True · False · bool'], ['comes from', 'comparisons & checks'], ['naming', 'isX · hasX · canX · shouldX']],
    body: [
      'A **[[boolean]]** has only two possible values: **true** or **false** (Python capitalises them: `True`, `False`). It is the answer to a yes/no question: *is the user an adult? does the cart have items? did the payment succeed?* Every `if`, `while` and `filter` runs on booleans.',
      'You rarely type `true` yourself. Booleans **come from questions**: comparisons (`age >= 18`), checks (`list.includes(x)`, `"a" in s`), and functions that answer yes/no (`Number.isInteger(x)`, `s.startsWith("http")`).',
      'Name boolean variables like questions — `isAdult`, `hasItems`, `canEdit`, `shouldRetry` — so that `if (canEdit)` reads like English. Avoid negative names (`isNotReady`): `if (!isNotReady)` makes readers think twice.',
    ],
    code: code3({
      js: `
const age = 20;
const isAdult = age >= 18;              // true
const cart = ['tea'];
const hasItems = cart.length > 0;       // true
const isEmail = 'a@b.c'.includes('@');  // true
const isInt = Number.isInteger(4.5);    // false

console.log(typeof isAdult);            // boolean
if (isAdult && hasItems) console.log('can check out');   // can check out

// the Boolean() function / !! converts anything to true or false
console.log(Boolean('hi'), !!0);        // true false`,
      ts: `
let isLoggedIn: boolean = false;
const canEdit = (role: 'admin' | 'viewer'): boolean => role === 'admin';

// literal type: only true is allowed here
const strict: true = true;

// type guards are functions that return a boolean AND narrow the type
function isString(x: unknown): x is string { return typeof x === 'string'; }
const v: unknown = 'hi';
if (isString(v)) console.log(v.toUpperCase());   // HI  (v is a string here)
console.log(canEdit('admin'), isLoggedIn, strict);   // true false true`,
      py: `
age = 20
is_adult = age >= 18                 # True
cart = ["tea"]
has_items = len(cart) > 0            # True
is_email = "@" in "a@b.c"            # True

print(type(is_adult).__name__)       # bool
if is_adult and has_items:
    print("can check out")           # can check out

print(bool("hi"), bool(0))           # True False
print(isinstance(True, int))         # True — bool is a subclass of int!`,
    }, { file: 'booleans' }),
  },
  // 2 ─────────────────────────────────────────────────────────────
  {
    short: 'Comparisons', title: 'Comparison operators: === vs ==, is vs ==, and chained comparisons', tag: 'code',
    scene: { nodes: [
      n('l', 160, 100, '0 == ""', { kind: 'code', mono: true }), T('lr', 480, 100, 'true', { state: 'bad', sub: 'loose: converts types' }),
      n('s', 160, 230, '0 === ""', { kind: 'code', mono: true }), T('sr', 480, 230, 'false', { state: 'ok', sub: 'strict: no conversion' }),
      n('c', 160, 360, '1 < x < 5 (JS)', { kind: 'code', mono: true }), T('cr', 480, 360, 'always true!', { state: 'bad', sub: '(1 < x) is true → true < 5' })],
      edges: [e('l', 'lr'), e('s', 'sr'), e('c', 'cr')], flows: [], h: 440 },
    facts: [['JS', 'always use === and !=='], ['Python ==', 'equal values'], ['Python is', 'same object (None, True)'], ['chained a < b < c', 'Python only']],
    body: [
      'Comparisons produce booleans: `===` equal, `!==` not equal, `<`, `<=`, `>`, `>=`. In JavaScript, **always use `===` / `!==`**. The loose `==` converts types first with surprising rules: `0 == ""` is true, `"1" == 1` is true, `null == undefined` is true, `[] == false` is true. (One accepted use: `x == null` catches both null and undefined.)',
      'Python has no loose equality: `==` compares values (`1 == 1.0` is True, `"1" == 1` is False). `is` asks whether two names point to the **same object** — use it only for singletons: `x is None`, `x is True`. Never `x is 5` or `s is "hi"`.',
      'Python lets you **chain** comparisons: `1 < x < 5` means `1 < x and x < 5`. In JavaScript the same text means `(1 < x) < 5` → `true < 5` → `1 < 5` → always true. Write `x > 1 && x < 5`.',
    ],
    code: code3({
      js: `
console.log(0 == '', '1' == 1, null == undefined, [] == false);    // true true true true
console.log(0 === '', '1' === 1, null === undefined);              // false false false

const x = 10;
console.log(1 < x < 5);              // true   ✗ (true < 5)
console.log(x > 1 && x < 5);         // false  ✓

// x == null: the one useful loose check (null OR undefined)
const v = undefined;
console.log(v == null, v === null);  // true false

// NaN is not equal to anything, even itself
console.log(NaN === NaN, Number.isNaN(NaN), Object.is(NaN, NaN));   // false true true

// objects compare by reference
console.log({} === {}, [1] === [1]);  // false false`,
      ts: `
// TypeScript flags many nonsense comparisons
const n: number = 5;
// if (n === '5') {}   ✗ This comparison appears to be unintentional because the types 'number' and 'string' have no overlap

// strictness helpers
const between = (x: number, lo: number, hi: number): boolean => x >= lo && x <= hi;
const isNullish = (x: unknown): x is null | undefined => x == null;
console.log(between(n, 1, 10), isNullish(undefined), isNullish(0));   // true true false`,
      py: `
print(1 == 1.0, "1" == 1, None == False)   # True False False
x = 10
print(1 < x < 5, 1 < x <= 10)              # False True   (chained comparisons)

v = None
print(v is None, v == None)                # True True  — but write "is None"

a = [1, 2]
b = [1, 2]
print(a == b, a is b)                      # True False

import math
print(math.nan == math.nan, math.isnan(math.nan))   # False True`,
    }, { file: 'comparisons' }),
    callout: { kind: 'bad', title: 'Loose equality', text: '`if (value == false)` is true for `0`, `""`, `"0"` and `[]`. Use `===` and say exactly what you mean: `if (value === false)` or `if (!value)`.' },
  },
  // 3 ─────────────────────────────────────────────────────────────
  {
    short: 'Truthy & falsy', title: 'Truthy and falsy: every value behaves like a boolean in a condition', tag: 'internals',
    scene: { zones: [z('js', 40, 50, 420, 380, 'JavaScript falsy', 'cache'), z('py', 500, 50, 420, 380, 'Python falsy', 'net')], nodes: [
      T('j1', 150, 130, 'false · 0 · -0 · 0n'), T('j2', 150, 230, '"" · null · undefined'), T('j3', 150, 330, 'NaN'),
      note('jn', 360, 230, '[] and {} are TRUTHY'),
      T('p1', 620, 130, 'False · None · 0 · 0.0'), T('p2', 620, 230, '"" · [] · {} · set()'), T('p3', 620, 330, 'range(0) · any empty'),
      note('pn', 820, 230, '[] is FALSY')], edges: [], flows: [], h: 460 },
    facts: [['JS falsy', '8 values (incl. NaN, 0n)'], ['empty array', 'JS truthy · Python falsy'], ['convert', 'Boolean(x) · !!x · bool(x)'], ['"false"', 'truthy (non-empty string)']],
    body: [
      'In a condition, any value can stand in for a boolean. Values that act like `false` are **[[falsy]]**; everything else is **truthy**.',
      '**JavaScript falsy values:** `false`, `0`, `-0`, `0n` (BigInt zero), `""` (empty string), `null`, `undefined`, `NaN`. That’s the whole list. Everything else is truthy — including `"0"`, `"false"`, `[]` and `{}`.',
      '**Python falsy values:** `False`, `None`, zero of any number type (`0`, `0.0`, `0j`), and **every empty collection**: `""`, `[]`, `()`, `{}`, `set()`, `range(0)`. So `if items:` is the Pythonic “is the list non-empty?”, while in JavaScript `if (items)` is true even for an empty array — use `items.length > 0`. Your own classes can decide with `__bool__` or `__len__`.',
      'Convert explicitly with `Boolean(x)` or `!!x` (JS) and `bool(x)` (Python). The famous trap: the string `"false"` (from a form, a URL or an env var) is **truthy**.',
    ],
    code: code3({
      js: `
const values = [false, 0, -0, 0n, '', null, undefined, NaN, '0', 'false', [], {}, ' '];
console.log(values.map((v) => (v ? 'T' : 'F')).join(' '));
// F F F F F F F F T T T T T

const items = [];
if (items) console.log('runs!');           // runs! — [] is truthy in JS
if (items.length) {/* the real "non-empty" check */}

console.log(Boolean('false'), !!'0');      // true true
// browsers also have one legacy falsy OBJECT: document.all (a historical oddity)`,
      ts: `
// TS can warn when a check is always true
const tags: string[] = [];
// if (tags) {}        // allowed, but always true for an array — check tags.length
const hasTags: boolean = tags.length > 0;

// strict-boolean style: be explicit about what "missing" means
function label(count: number | undefined): string {
  if (count === undefined) return 'unknown';
  return count === 0 ? 'none' : String(count);   // 0 is a valid value, not "missing"
}
console.log(hasTags, label(0), label(undefined));   // false none unknown`,
      py: `
values = [False, None, 0, 0.0, "", [], (), {}, set(), range(0), "0", "False", [0], " "]
print(" ".join("T" if v else "F" for v in values))
# F F F F F F F F F F T T T T

items = []
if not items:
    print("empty")               # empty — Pythonic emptiness check

class Cart:
    def __init__(self): self.items = []
    def __len__(self): return len(self.items)   # truthiness comes from __len__

print(bool(Cart()), bool("False"))   # False True`,
    }, { file: 'truthy' }),
  },
  // 4 ─────────────────────────────────────────────────────────────
  {
    short: 'AND · OR · NOT', title: 'Logic operators: AND, OR, NOT — truth tables and precedence', tag: 'concept',
    scene: { nodes: [
      ...[['F', 'F', 'F', 'F'], ['F', 'T', 'F', 'T'], ['T', 'F', 'F', 'T'], ['T', 'T', 'T', 'T']].flatMap((r, i) => r.map((v, j) => T(`t${i}${j}`, 200 + j * 120, 110 + i * 80, v, { state: j >= 2 ? (v === 'T' ? 'ok' : 'dim') : undefined }))),
      ...['a', 'b', 'a && b', 'a || b'].map((t, j) => n(`h${j}`, 200 + j * 120, 40, t, { kind: 'note', icon: false, mono: true, w: 96 })), note('nt', 820, 230, '!true = false')], edges: [], flows: [], h: 460 },
    facts: [['a && b', 'true only if both'], ['a || b', 'true if at least one'], ['!a', 'flips'], ['precedence', '! > && > ||   ·   not > and > or']],
    body: [
      '**AND** (`&&` / `and`) is true only when **both** sides are true. **OR** (`||` / `or`) is true when **at least one** side is true. **NOT** (`!` / `not`) flips a value. The four-row **truth table** lists every combination — when a condition confuses you, write its truth table.',
      '**Precedence:** NOT binds tightest, then AND, then OR. So `a || b && c` means `a || (b && c)`, and `!a && b` means `(!a) && b`. When mixing operators, add parentheses for the reader even when they are not required.',
      '**XOR** (“exactly one is true”) has no logical operator; write `a !== b` for booleans (`a != b` in Python). Bitwise `&`, `|`, `^` also work on booleans in both languages but do not short-circuit — keep them for bits (Bit Manipulation lesson).',
    ],
    code: code3({
      js: `
const table = [[false, false], [false, true], [true, false], [true, true]];
for (const [a, b] of table) console.log(a, b, a && b, a || b, a !== b);
// false false false false false
// false true false true true
// true false false true true
// true true true true false

// precedence: && before ||
console.log(true || false && false);     // true   (= true || (false && false))
console.log((true || false) && false);   // false

const isWeekend = true, isHoliday = false, isSick = false;
const stayHome = (isWeekend || isHoliday) && !isSick;   // parentheses make intent clear
console.log(stayHome);                   // true`,
      ts: `
// logic helpers with clear names
const xor = (a: boolean, b: boolean): boolean => a !== b;
const nand = (a: boolean, b: boolean): boolean => !(a && b);
const implies = (a: boolean, b: boolean): boolean => !a || b;   // "if a then b"
const majority = (a: boolean, b: boolean, c: boolean): boolean => (a && b) || (b && c) || (a && c);
console.log(xor(true, false), nand(true, true), implies(false, false), majority(true, false, true));
// true false true true`,
      py: `
for a in (False, True):
    for b in (False, True):
        print(a, b, a and b, a or b, a != b)

print(True or False and False)       # True   (and binds tighter)
print(not True == False)             # True   (not binds LOOSER than ==: not (True == False))

is_weekend, is_holiday, is_sick = True, False, False
print((is_weekend or is_holiday) and not is_sick)   # True`,
    }, { file: 'logicOps' }),
  },
  // 5 ─────────────────────────────────────────────────────────────
  {
    short: 'Short-circuit', title: 'Short-circuit evaluation: guards, defaults and the value AND/OR return', tag: 'internals',
    scene: { nodes: [
      n('a', 150, 120, 'user && user.name', { kind: 'code', mono: true, sub: 'user is null → stop, return null' }),
      n('b', 150, 300, 'input || "guest"', { kind: 'code', mono: true, sub: 'input is "" → return "guest"' }),
      T('ra', 560, 120, 'null', { sub: 'right side never runs', state: 'dim' }), T('rb', 560, 300, '"guest"', { state: 'ok' }),
      n('c', 830, 210, 'x ?? 10', { kind: 'code', mono: true, sub: 'only null/undefined' })],
      edges: [e('a', 'ra', 'stops early'), e('b', 'rb', 'falls through')], flows: [], h: 420 },
    facts: [['a && b', 'returns a if falsy, else b'], ['a || b', 'returns a if truthy, else b'], ['a ?? b', 'b only if a is null/undefined'], ['right side', 'may never run']],
    body: [
      '`&&` and `||` evaluate left to right and **stop as soon as the answer is known** — *short-circuiting*. In `a && b`, if `a` is falsy the result is already false, so `b` is never evaluated. In `a || b`, if `a` is truthy, `b` is skipped.',
      'They also **return one of the operands**, not necessarily a boolean: `a && b` returns `a` if it is falsy, otherwise `b`; `a || b` returns `a` if it is truthy, otherwise `b`. Python’s `and`/`or` do exactly the same. That enables two idioms: **guards** (`user && user.name`, now usually `user?.name`) and **defaults** (`name || "guest"`, Python `name or "guest"`).',
      'Defaults with `||` / `or` replace *every* falsy value — including `0` and `""`, which are often valid. JavaScript’s **`??`** replaces only `null`/`undefined`. Python has no `??`; write `x if x is not None else default`. Assignment shortcuts: `a ||= b`, `a &&= b`, `a ??= b`.',
      'Short-circuiting also matters for **speed and safety**: put the cheap or protective check first (`i < arr.length && arr[i] > 0`).',
    ],
    code: code3({
      js: `
console.log(0 && 'x', 'a' && 'b', '' || 'default', 'set' || 'default');   // 0 b default set

const user = null;
console.log(user && user.name, user?.name);   // null undefined

// defaults: || vs ??
const volume = 0;
console.log(volume || 50, volume ?? 50);      // 50 0

// the right side does not run
let calls = 0;
const expensive = () => { calls++; return true; };
false && expensive();
true || expensive();
console.log(calls);                           // 0

// guard the index before reading
const arr = [3, 0];
let i = 5;
console.log(i < arr.length && arr[i] > 0);    // false (no undefined > 0 check needed)

// logical assignment
const opts = { retries: 0 };
opts.retries ||= 3;      // 0 is falsy → becomes 3
opts.timeout ??= 1000;   // missing → set
console.log(opts);       // { retries: 3, timeout: 1000 }`,
      ts: `
interface Config { port?: number; host?: string }
function resolve(c: Config): Required<Config> {
  return { port: c.port ?? 3000, host: c.host || 'localhost' };   // port 0 is kept, empty host replaced
}
console.log(resolve({ port: 0, host: '' }));   // { port: 0, host: 'localhost' }`,
      py: `
print(0 and "x", "a" and "b", "" or "default", "set" or "default")   # 0 b default set

user = None
print(user and user["name"])          # None — guard

volume = 0
print(volume or 50)                   # 50  ✗ 0 was valid
print(volume if volume is not None else 50)   # 0  ✓

calls = 0
def expensive():
    global calls
    calls += 1
    return True
False and expensive()
True or expensive()
print(calls)                          # 0`,
    }, { file: 'shortCircuit' }),
  },
  // 6 ─────────────────────────────────────────────────────────────
  {
    short: 'De Morgan', title: 'De Morgan’s laws: negating and simplifying conditions', tag: 'concept',
    scene: { nodes: [
      n('a', 200, 110, '!(a && b)', { kind: 'code', mono: true }), n('a2', 620, 110, '!a || !b', { kind: 'code', mono: true, state: 'ok' }),
      n('b', 200, 300, '!(a || b)', { kind: 'code', mono: true }), n('b2', 620, 300, '!a && !b', { kind: 'code', mono: true, state: 'ok' })],
      edges: [e('a', 'a2', '≡ flip each, swap && ↔ ||'), e('b', 'b2', '≡')], flows: [], h: 400 },
    facts: [['!(a && b)', '!a || !b'], ['!(a || b)', '!a && !b'], ['!(x < y)', 'x >= y'], ['use for', 'guard clauses, loop exits']],
    body: [
      '**De Morgan’s laws** tell you how to negate a combined condition: **flip each part and swap AND ↔ OR.** `!(a && b)` equals `!a || !b`; `!(a || b)` equals `!a && !b`. Negating a comparison flips it: `!(x < y)` is `x >= y`, `!(x === y)` is `x !== y`.',
      'You use this constantly. To exit a loop “when the queue is empty **or** we found the item”, the loop condition is `!(empty || found)` → `!empty && !found`. To write a **guard clause** (return early on bad input), negate the “happy path” condition.',
      'Other identities that simplify code: `a || true` is always true, `a && false` always false, `a && a` is `a`, `a || (a && b)` is `a` (absorption), `!!a` is `Boolean(a)`. And `if (cond) return true; else return false;` is just `return cond;`.',
    ],
    code: code3({
      js: `
// check De Morgan for every combination
for (const a of [false, true]) for (const b of [false, true])
  console.log(!(a && b) === (!a || !b), !(a || b) === (!a && !b));   // true true (×4)

// guard clause instead of nesting
function canVote(person) {
  // happy path: person exists AND is a citizen AND age >= 18
  if (!person || !person.citizen || person.age < 18) return false;   // De Morgan of the happy path
  return true;
}

// simplify: return the condition itself
const isTeen = (age) => age >= 13 && age <= 19;          // not: if (...) return true; else return false;

// loop until empty OR found  →  while NOT empty AND NOT found
const queue = [4, 7, 9];
let found = false;
while (queue.length > 0 && !found) found = queue.shift() === 7;
console.log(canVote({ citizen: true, age: 20 }), isTeen(15), found, queue);   // true true true [ 9 ]`,
      ts: `
// a readable way to combine many rules: name each one
type User = { verified: boolean; banned: boolean; plan: 'free' | 'pro'; credits: number };
function canPublish(u: User): boolean {
  const inGoodStanding = u.verified && !u.banned;
  const hasAllowance = u.plan === 'pro' || u.credits > 0;
  return inGoodStanding && hasAllowance;
}
console.log(canPublish({ verified: true, banned: false, plan: 'free', credits: 0 }));   // false`,
      py: `
for a in (False, True):
    for b in (False, True):
        assert (not (a and b)) == ((not a) or (not b))
        assert (not (a or b)) == ((not a) and (not b))
print("De Morgan holds")            # De Morgan holds

def can_vote(person):
    if person is None or not person.get("citizen") or person.get("age", 0) < 18:
        return False
    return True

print(can_vote({"citizen": True, "age": 20}), can_vote(None))   # True False`,
    }, { file: 'deMorgan' }),
  },
  // 7 ─────────────────────────────────────────────────────────────
  {
    short: 'Conditionals', title: 'Conditionals: if/else, ternary, switch/match, and lookup tables', tag: 'code',
    scene: { nodes: [
      n('ifs', 170, 110, 'if … else if … else if …', { kind: 'code', mono: true, sub: 'long chain: hard to read', state: 'bad' }),
      n('tbl', 170, 300, 'const PRICE = { s: 2, m: 3, l: 4 }', { kind: 'code', mono: true, sub: 'data instead of branches', state: 'ok' }),
      n('res', 620, 210, 'PRICE[size] ?? 0', { kind: 'cell', mono: true })],
      edges: [e('ifs', 'res', 'same result'), e('tbl', 'res', 'O(1) lookup')], flows: [], h: 400 },
    facts: [['ternary', 'expression with a value'], ['switch / match', 'many cases on one value'], ['lookup table', 'map value → result'], ['guard clauses', 'flatten nesting']],
    body: [
      '`if / else if / else` runs the first branch whose condition is true. The **ternary** `cond ? a : b` (Python `a if cond else b`) is an *expression* — it produces a value — perfect for short choices; do not nest them deeply.',
      '`switch` (JS) compares one value against many cases with `===` (remember `break`, or cases fall through). Python 3.10+ has `match`, which can also destructure data. Many long `if` chains are really a mapping from a value to a result — a **lookup table** (object / Map / dict) is shorter, O(1), and easy to extend.',
      'Deeply nested ifs are the main readability problem in beginner code. Flatten them with **guard clauses** (handle the bad cases first and `return`), name sub-conditions, and return booleans directly.',
    ],
    code: code3({
      js: `
const size = 'm';

// if / else if chain
let price;
if (size === 's') price = 2;
else if (size === 'm') price = 3;
else if (size === 'l') price = 4;
else price = 0;

// ternary (keep it short)
const label = price > 3 ? 'big' : 'regular';

// switch: remember break
switch (size) {
  case 's': case 'm': console.log('small or medium'); break;
  case 'l': console.log('large'); break;
  default: console.log('unknown');
}

// lookup table: data instead of branches
const PRICE = { s: 2, m: 3, l: 4 };
const price2 = PRICE[size] ?? 0;

// table of functions
const ops = { '+': (a, b) => a + b, '-': (a, b) => a - b, '*': (a, b) => a * b };
console.log(price, label, price2, ops['*'](6, 7));   // 3 regular 3 42`,
      ts: `
type Shape = { kind: 'circle'; r: number } | { kind: 'rect'; w: number; h: number };

// exhaustive switch: TS errors if a new kind is added and not handled
function area(s: Shape): number {
  switch (s.kind) {
    case 'circle': return Math.PI * s.r ** 2;
    case 'rect': return s.w * s.h;
    default: { const never: never = s; return never; }
  }
}
// typed lookup table: every key must be present
const PRICE: Record<'s' | 'm' | 'l', number> = { s: 2, m: 3, l: 4 };
console.log(area({ kind: 'rect', w: 2, h: 3 }), PRICE.l);   // 6 4`,
      py: `
size = "m"
price = {"s": 2, "m": 3, "l": 4}.get(size, 0)     # lookup table
label = "big" if price > 3 else "regular"          # conditional expression

match size:                                        # Python 3.10+
    case "s" | "m":
        print("small or medium")
    case "l":
        print("large")
    case _:
        print("unknown")

point = (0, 5)
match point:                                       # match can destructure
    case (0, y):
        print(f"on the y-axis at {y}")             # on the y-axis at 5
    case (x, 0):
        print(f"on the x-axis at {x}")`,
    }, { file: 'conditionals' }),
  },
  // 8 ─────────────────────────────────────────────────────────────
  {
    short: 'Booleans in data', title: 'Booleans in collections: filter, some/every, any/all, counting, toggling', tag: 'code',
    scene: merge(arr([true, false, true, true], { id: 'b', x: 200, y: 210, gap: 110 }), {
      nodes: [n('some', 760, 100, 'some → true', { kind: 'cell', mono: true }), n('every', 760, 210, 'every → false', { kind: 'cell', mono: true }), n('count', 760, 320, 'count → 3', { kind: 'cell', mono: true, state: 'ok' })], h: 420 }),
    facts: [['some / any', 'stops at first true'], ['every / all', 'stops at first false'], ['empty list', 'some/any false · every/all true'], ['count trues', 'filter(Boolean).length · sum()']],
    body: [
      '`arr.some(test)` / `any(...)` answers “is at least one true?” and stops at the first true. `arr.every(test)` / `all(...)` answers “are all true?” and stops at the first false. On an **empty** list, `some`/`any` is false and `every`/`all` is **true** (“vacuous truth” — nothing breaks the rule).',
      '`arr.filter(Boolean)` removes every falsy value in one call. To **count** trues: `arr.filter(Boolean).length` or `reduce((n, b) => n + (b ? 1 : 0), 0)`; Python’s `sum(flags)` works directly because `True` is `1`.',
      'A **boolean array** indexed by number is a compact set: `visited[node] = true` marks graph nodes, `isPrime[k]` drives the sieve. Toggle with `flag = !flag`. When you need millions of flags, a bit array uses 8× less memory (Bit Manipulation lesson).',
    ],
    code: code3({
      js: `
const flags = [true, false, true, true];
flags.some(Boolean);            // true
flags.every(Boolean);           // false
[].every(Boolean);              // true   (vacuous truth)
flags.filter(Boolean).length;   // 3

const mixed = [0, 'a', '', null, 42, undefined, 'b'];
console.log(mixed.filter(Boolean));            // [ 'a', 42, 'b' ]

// boolean array as a set of numbers 0..n-1
const n = 10, seen = new Array(n).fill(false);
for (const x of [3, 7, 3]) seen[x] = true;
console.log(seen.indexOf(true), seen.filter(Boolean).length);   // 3 2

// toggle
let darkMode = false;
darkMode = !darkMode;
console.log(darkMode);                         // true`,
      ts: `
interface Task { done: boolean; title: string }
const tasks: Task[] = [{ done: true, title: 'a' }, { done: false, title: 'b' }];

const allDone: boolean = tasks.every((t) => t.done);
const pending: Task[] = tasks.filter((t) => !t.done);
const toggled: Task[] = tasks.map((t, i) => (i === 1 ? { ...t, done: !t.done } : t));
console.log(allDone, pending.length, toggled[1].done);   // false 1 true`,
      py: `
flags = [True, False, True, True]
print(any(flags), all(flags), all([]), sum(flags))   # True False True 3

mixed = [0, "a", "", None, 42, "b"]
print([x for x in mixed if x])                       # ['a', 42, 'b']
print(list(filter(None, mixed)))                     # same

seen = [False] * 10
for x in (3, 7, 3):
    seen[x] = True
print(seen.index(True), sum(seen))                   # 3 2

dark_mode = False
dark_mode = not dark_mode
print(dark_mode)                                     # True`,
    }, { file: 'boolData' }),
  },
  // 9 ─────────────────────────────────────────────────────────────
  {
    short: 'Parsing & numbers', title: 'Booleans from text, booleans as numbers, sorting by a boolean', tag: 'code',
    scene: { nodes: [
      n('env', 150, 110, 'FEATURE_ON="false"', { kind: 'file', mono: true }),
      T('bad', 520, 110, 'Boolean("false") → true', { state: 'bad' }),
      T('good', 520, 300, 'parseBool("false") → false', { state: 'ok' }),
      n('num', 850, 210, 'true + true === 2', { kind: 'code', mono: true })],
      edges: [e('env', 'bad', 'naive'), e('env', 'good', 'explicit')], flows: [], h: 400 },
    facts: [['"false"', 'truthy string'], ['Number(true)', '1'], ['Python True + True', '2'], ['JSON', 'true / false (lower case)']],
    body: [
      'Booleans often arrive as **text**: environment variables, query strings, form fields, CSV cells. `Boolean("false")` and `bool("False")` are both **true** (non-empty strings). Parse explicitly: compare the lower-cased text with a known set (`"true"`, `"1"`, `"yes"`, `"on"`) and decide what to do with anything else.',
      'Booleans are numbers in disguise: `Number(true)` is 1, `true + true` is 2; in Python `bool` is a subclass of `int`, so `True + True == 2` and `sum(flags)` counts trues. Handy for counting — but avoid arithmetic on booleans in normal logic.',
      'Sorting by a boolean puts `false` (0) before `true` (1): `items.toSorted((a, b) => Number(b.pinned) - Number(a.pinned))` brings pinned items first. In Python: `sorted(items, key=lambda x: not x["pinned"])`. JSON booleans are lower-case `true`/`false`; `json.loads` turns them into `True`/`False`.',
    ],
    code: code3({
      js: `
Boolean('false');                         // true  ✗
const TRUE = new Set(['true', '1', 'yes', 'on']), FALSE = new Set(['false', '0', 'no', 'off', '']);
function parseBool(text, fallback = false) {
  const t = String(text ?? '').trim().toLowerCase();
  return TRUE.has(t) ? true : FALSE.has(t) ? false : fallback;
}
console.log(parseBool('False'), parseBool('YES'), parseBool('maybe', null));   // false true null

// from a URL
const params = new URLSearchParams('?debug=1&beta=false');
console.log(parseBool(params.get('debug')), parseBool(params.get('beta')));    // true false

// booleans as numbers
console.log(Number(true), true + true, [true, false, true].reduce((n, b) => n + b, 0));   // 1 2 2

// pinned first, then by name
const notes = [{ t: 'b', pinned: false }, { t: 'a', pinned: true }, { t: 'c', pinned: true }];
const sorted = notes.toSorted((x, y) => Number(y.pinned) - Number(x.pinned) || x.t.localeCompare(y.t));
console.log(sorted.map((n) => n.t));      // [ 'a', 'c', 'b' ]`,
      ts: `
function parseBool(text: string | null | undefined): boolean | undefined {
  switch (text?.trim().toLowerCase()) {
    case 'true': case '1': case 'yes': case 'on': return true;
    case 'false': case '0': case 'no': case 'off': return false;
    default: return undefined;              // caller decides what "unknown" means
  }
}
const env: Record<string, string | undefined> = { DEBUG: undefined };   // e.g. process.env in Node
const debug: boolean = parseBool(env.DEBUG) ?? false;
console.log(debug, parseBool('ON'));       // false true`,
      py: `
import json, os

print(bool("False"))                       # True  ✗

def parse_bool(text, default=False):
    t = str(text or "").strip().lower()
    if t in {"true", "1", "yes", "on"}:
        return True
    if t in {"false", "0", "no", "off", ""}:
        return False
    return default

print(parse_bool("False"), parse_bool("YES"), parse_bool(os.environ.get("DEBUG")))   # False True False
print(True + True, sum([True, False, True]), json.loads('{"ok": true}'))            # 2 2 {'ok': True}

notes = [{"t": "b", "pinned": False}, {"t": "a", "pinned": True}, {"t": "c", "pinned": True}]
print([n["t"] for n in sorted(notes, key=lambda n: (not n["pinned"], n["t"]))])     # ['a', 'c', 'b']`,
    }, { file: 'parseBool' }),
  },
  // 10 ────────────────────────────────────────────────────────────
  {
    short: 'Memory & speed', title: 'Memory and speed: how booleans are stored, and branch prediction', tag: 'internals',
    scene: { nodes: [
      n('bool', 160, 100, 'Array of 1,000,000 booleans', { kind: 'db', sub: '~8 MB (JS pointers) · ~8 MB (Python list)' }),
      n('u8', 160, 230, 'Uint8Array(1,000,000)', { kind: 'db', sub: '1 MB · 1 byte per flag', state: 'upd' }),
      n('bits', 160, 360, 'bitset: Uint32Array(31,250)', { kind: 'db', sub: '125 KB · 1 bit per flag', state: 'ok' }),
      n('cpu', 680, 230, 'CPU branch predictor', { kind: 'cpu', sub: 'guesses which way an if goes' })], edges: [], flows: [], h: 440 },
    facts: [['true / false', 'shared singletons'], ['array of booleans', 'one pointer per slot'], ['bytes / bits', '8× / 64× smaller'], ['predictable ifs', 'run faster']],
    body: [
      'A single boolean costs almost nothing: JavaScript engines and CPython keep exactly one `true` and one `false` object and every variable just points to them. But a **collection** of booleans pays per slot: an array of a million booleans holds a million pointers (several MB).',
      'For big sets of flags, use bytes or bits: a `Uint8Array` / Python `bytearray` uses 1 byte per flag; a **bitset** packs 8 flags per byte (32 per `Uint32Array` element) — 8× smaller again. That is how sieves for primes up to 10⁸ fit in memory.',
      'Speed: modern CPUs guess which way each `if` will go (**branch prediction**). Conditions that follow a pattern (sorted data, rare errors) run very fast; random 50/50 conditions in a hot loop can be several times slower. In rare hot paths, programmers replace branches with arithmetic (`count += x > 0`) — but write clear code first and measure.',
    ],
    code: code3({
      js: `
const N = 1_000_000;
const flagsArr = new Array(N).fill(false);   // pointers: several MB
const flagsU8 = new Uint8Array(N);           // 1 MB, every slot 0 or 1
const bits = new Uint32Array(Math.ceil(N / 32));   // 125 KB

// bitset helpers
const setBit = (i) => { bits[i >>> 5] |= 1 << (i & 31); };
const hasBit = (i) => (bits[i >>> 5] & (1 << (i & 31))) !== 0;
setBit(123456);
console.log(hasBit(123456), hasBit(7), bits.byteLength);   // true false 125000

// branchless counting (only for proven hot paths)
const data = [5, -2, 7, 0, -9];
let positives = 0;
for (const x of data) positives += Number(x > 0);
console.log(positives, flagsU8.byteLength, flagsArr.length);   // 2 1000000 1000000`,
      ts: `
class BitSet {
  private words: Uint32Array;
  constructor(size: number) { this.words = new Uint32Array(Math.ceil(size / 32)); }
  add(i: number): void { this.words[i >>> 5] |= 1 << (i & 31); }
  has(i: number): boolean { return (this.words[i >>> 5] & (1 << (i & 31))) !== 0; }
  delete(i: number): void { this.words[i >>> 5] &= ~(1 << (i & 31)); }
}
const s = new BitSet(100);
s.add(42); s.delete(42); s.add(7);
console.log(s.has(42), s.has(7));   // false true`,
      py: `
import sys

n = 1_000_000
as_list = [False] * n
as_bytes = bytearray(n)                 # 1 byte per flag
print(sys.getsizeof(as_list) // 1_000_000, sys.getsizeof(as_bytes) // 1_000_000)   # 8 1  (MB, roughly)

# a Python int is an unlimited bitset
bits = 0
bits |= 1 << 123456                     # set bit
print(bool(bits >> 123456 & 1), bits.bit_length())   # True 123457

print(True is (1 == 1))                 # True — one shared True object`,
    }, { file: 'boolMemory' }),
  },
  // 11 ────────────────────────────────────────────────────────────
  {
    short: 'Practice: rules', title: 'Practice — turning rules into boolean expressions (leap years, triangles)', tag: 'practice',
    scene: { nodes: [
      n('r1', 170, 90, 'divisible by 4', { kind: 'cell', mono: true }), n('r2', 170, 200, 'NOT divisible by 100', { kind: 'cell', mono: true }), n('r3', 170, 310, 'OR divisible by 400', { kind: 'cell', mono: true }),
      n('expr', 640, 200, '(y % 4 === 0 && y % 100 !== 0) || y % 400 === 0', { kind: 'code', mono: true, state: 'ok' })],
      edges: [e('r1', 'expr', '&&'), e('r2', 'expr'), e('r3', 'expr', '||')], flows: [], h: 400 },
    facts: [['2024', 'leap'], ['1900', 'not leap'], ['2000', 'leap'], ['triangle rule', 'every side < sum of the other two']],
    body: [
      '**Problem 1 — leap year:** a year is a leap year if it is divisible by 4, **except** years divisible by 100, **unless** also divisible by 400. Translate words to operators: “and” → `&&`, “except” → `&& !`, “unless” → `||`. Result: `(y % 4 === 0 && y % 100 !== 0) || y % 400 === 0`. Test the tricky cases: 2024 (leap), 1900 (not), 2000 (leap), 2023 (not).',
      '**Problem 2 — valid triangle:** three lengths form a triangle when all are positive and each is smaller than the sum of the other two: `a > 0 && b > 0 && c > 0 && a + b > c && a + c > b && b + c > a`. A shortcut: sort them and only check the largest: `x + y > z`.',
      'Method for any rule: write each condition as its own named boolean, combine them, and test every row of the truth table that matters (a few typical values and all the boundaries).',
    ],
    code: code3({
      js: `
function isLeapYear(y) {
  return (y % 4 === 0 && y % 100 !== 0) || y % 400 === 0;
}
// named sub-conditions read like the rule
function isLeapYearNamed(y) {
  const divBy4 = y % 4 === 0, divBy100 = y % 100 === 0, divBy400 = y % 400 === 0;
  return divBy400 || (divBy4 && !divBy100);
}
function isTriangle(a, b, c) {
  const [x, y, z] = [a, b, c].sort((p, q) => p - q);
  return x > 0 && x + y > z;
}
console.log([2024, 1900, 2000, 2023].map(isLeapYear), isTriangle(3, 4, 5), isTriangle(1, 2, 3));
// [ true, false, true, false ] true false`,
      ts: `
const isLeapYear = (y: number): boolean => (y % 4 === 0 && y % 100 !== 0) || y % 400 === 0;
const daysInFebruary = (y: number): 28 | 29 => (isLeapYear(y) ? 29 : 28);
console.log(daysInFebruary(2028), daysInFebruary(2100));   // 29 28`,
      py: `
import calendar

def is_leap_year(y):
    return (y % 4 == 0 and y % 100 != 0) or y % 400 == 0

def is_triangle(a, b, c):
    x, y, z = sorted((a, b, c))
    return x > 0 and x + y > z

print([is_leap_year(y) for y in (2024, 1900, 2000, 2023)], calendar.isleap(2000), is_triangle(1, 2, 3))
# [True, False, True, False] True False`,
    }, { file: 'rules' }),
  },
  // 12 ────────────────────────────────────────────────────────────
  {
    short: 'Practice: truth table', title: 'Practice — generate a truth table for any number of variables', tag: 'practice',
    scene: { nodes: [
      ...[0, 1, 2, 3, 4, 5, 6, 7].map((k) => n(`r${k}`, 200 + (k % 4) * 150, k < 4 ? 120 : 280, (k >> 2 & 1 ? 'T' : 'F') + (k >> 1 & 1 ? 'T' : 'F') + (k & 1 ? 'T' : 'F'), { kind: 'cell', mono: true, sub: `row ${k} = ${k.toString(2).padStart(3, '0')}` })),
      note('nt', 425, 380, 'n variables → 2ⁿ rows; row number in binary = the values')], edges: [], flows: [], h: 430 },
    facts: [['rows', '2ⁿ'], ['row k', 'bits of k'], ['time', 'O(n · 2ⁿ)'], ['bridge to', 'bitmasks & backtracking']],
    body: [
      '**Problem:** given `n`, list every combination of `n` booleans (2ⁿ rows), in order `FFF, FFT, FTF, …, TTT`. This is how you exhaustively test a condition, and the same idea powers “try every subset” solutions.',
      '**Insight:** count from 0 to 2ⁿ − 1 in **binary**. Each number’s bits are exactly one row: `5` = `101` → `T F T`. Bit `j` of row `k` is `(k >> (n − 1 − j)) & 1`. Two nested loops, O(n · 2ⁿ) — exponential, so only for small n (2²⁰ ≈ one million rows).',
      'Alternative without bits: recursion — choose false then true for the first variable, and recurse on the rest (that is **backtracking**, coming in the Logic Arsenal). Python’s `itertools.product([False, True], repeat=n)` does it in one line.',
    ],
    code: code3({
      js: `
function truthTable(n) {
  const rows = [];
  for (let k = 0; k < 1 << n; k++) {            // 0 .. 2^n - 1
    const row = [];
    for (let j = n - 1; j >= 0; j--) row.push(((k >> j) & 1) === 1);
    rows.push(row);
  }
  return rows;
}

// recursive version: choose false/true for each position
function truthTableRec(n, prefix = [], out = []) {
  if (prefix.length === n) { out.push([...prefix]); return out; }
  for (const v of [false, true]) { prefix.push(v); truthTableRec(n, prefix, out); prefix.pop(); }
  return out;
}

// test a rule against every row: is (a && b) || !c the same as !(!a || !b) || !c ?
const same = truthTable(3).every(([a, b, c]) => ((a && b) || !c) === (!(!a || !b) || !c));
console.log(truthTable(2), truthTableRec(2).length, same);
// [ [ false, false ], [ false, true ], [ true, false ], [ true, true ] ] 4 true`,
      ts: `
function truthTable(n: number): boolean[][] {
  return Array.from({ length: 2 ** n }, (_, k) =>
    Array.from({ length: n }, (_, j) => ((k >> (n - 1 - j)) & 1) === 1));
}
// two boolean functions are equivalent if they agree on every row
const equivalent = (n: number, f: (...v: boolean[]) => boolean, g: (...v: boolean[]) => boolean): boolean =>
  truthTable(n).every((row) => f(...row) === g(...row));
console.log(equivalent(2, (a, b) => !(a && b), (a, b) => !a || !b));   // true`,
      py: `
from itertools import product

def truth_table(n):
    return [[bool(k >> (n - 1 - j) & 1) for j in range(n)] for k in range(2 ** n)]

print(truth_table(2))                                   # [[False, False], [False, True], [True, False], [True, True]]
print(list(product([False, True], repeat=2)) == [tuple(r) for r in truth_table(2)])   # True`,
    }, { file: 'truthTable' }),
  },
];
