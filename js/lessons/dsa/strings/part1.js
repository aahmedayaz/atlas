// String Manipulation — part 1: what a string is, encoding & memory, immutability, reading, searching, case/trim/pad, split/join, replace, iterating, comparing.
import { n, e, f, z, merge, arr, code3 } from '../../../engine/build.js';

const row = (vals, o = {}) => arr(vals, { id: o.id || 'a', x: o.x ?? 170, y: o.y ?? 210, gap: o.gap ?? 86, ...o });
const note = (id, x, y, text) => n(id, x, y, text, { kind: 'note', icon: false });

export const steps1 = [
  // 1 ─────────────────────────────────────────────────────────────
  {
    short: 'What is a string', title: 'A string is a read-only row of characters', tag: 'concept',
    scene: merge(row(['H', 'e', 'l', 'l', 'o'], { states: { 1: 'active' }, ptrs: { 's[1]': 1 } }), {
      nodes: [n('v', 540, 70, 'const s = "Hello"', { kind: 'code', mono: true }), note('len', 540, 390, 's.length = 5 · s[1] = "e" · cannot change in place')], h: 440 }),
    facts: [['index', 'from 0'], ['read s[i]', 'O(1)'], ['immutable', 'JS & Python'], ['type', 'string · str']],
    body: [
      'A **[[string]]** is text: a sequence of characters such as `"Hello"`. Like an array, each character has an **index** starting at 0, and `length` (`len(s)` in Python) tells you how many there are. Reading `s[i]` is O(1).',
      'The big difference from arrays: strings are **[[immutable]]**. `s[0] = "J"` does nothing in JavaScript and raises an error in Python. Every method that seems to change a string — `toUpperCase`, `replace`, `trim` — actually returns a **new** string and leaves the original untouched.',
      'JavaScript has three quote styles: `\'single\'`, `"double"` and `` `backticks` `` (template literals, which allow `${expressions}` and multiple lines). Python has `\'single\'`, `"double"`, `"""triple"""` (multi-line), raw strings `r"C:\\path"` and **f-strings** `f"{name}"`. TypeScript adds the `string` type and *literal types* such as `"GET" | "POST"`.',
    ],
    code: code3({
      js: `
const a = 'single';
const b = "double";
const name = 'Ali';
const c = \`Hello, \${name}! 2 + 3 = \${2 + 3}\`;   // template literal
const multi = \`line 1
line 2\`;
const fromNum = String(42);                      // '42'
const raw = String.raw\`C:\\new\\folder\`;          // backslashes kept as typed
const repeated = 'ab'.repeat(3);                 // 'ababab'

const s = 'Hello';
console.log(s.length, s[1], s.at(-1));           // 5 e o
try { s[0] = 'J'; } catch (e) { console.log(e.name); }   // TypeError (in modules / strict mode; silently ignored otherwise)
console.log(s);                                  // Hello — strings never change
const upper = s.toUpperCase();                   // a NEW string
console.log(c, upper, raw.length);               // Hello, Ali! 2 + 3 = 5 HELLO 13`,
      ts: `
const s: string = 'Hello';

// literal types: only these exact strings are allowed
type Method = 'GET' | 'POST' | 'DELETE';
const m: Method = 'GET';
// const bad: Method = 'PATCH';   ✗ Type '"PATCH"' is not assignable to type 'Method'

// template literal TYPES build new string types
type Lang = 'en' | 'ur';
type Key = \`title_\${Lang}\`;          // 'title_en' | 'title_ur'
const k: Key = 'title_ur';

// strings are immutable, and TS treats index access as read-only too
// s[0] = 'J';   ✗ Index signature in type 'String' only permits reading
console.log(s.length, m, k);   // 5 GET title_ur`,
      py: `
a = 'single'
b = "double"
name = "Ali"
c = f"Hello, {name}! 2 + 3 = {2 + 3}"     # f-string
multi = """line 1
line 2"""
raw = r"C:\\new\\folder"                    # raw: backslashes kept
from_num = str(42)                        # '42'
repeated = "ab" * 3                       # 'ababab'

s = "Hello"
print(len(s), s[1], s[-1])                # 5 e o
try:
    s[0] = "J"
except TypeError as e:
    print("immutable")                    # immutable
print(c, s.upper(), len(raw))             # Hello, Ali! 2 + 3 = 5 HELLO 13`,
    }, { file: 'createStrings' }),
  },
  // 2 ─────────────────────────────────────────────────────────────
  {
    short: 'Characters & Unicode', title: 'Characters, code points, UTF-16 and UTF-8 — why "😀".length is 2', tag: 'internals',
    scene: { nodes: [
      n('ch', 140, 210, '"A😀"', { kind: 'code', mono: true }),
      n('cp', 450, 100, 'code points: U+0041 · U+1F600', { kind: 'cell', mono: true, sub: 'Python len = 2' }),
      n('u16', 450, 220, 'UTF-16 units: 0041 · D83D · DE00', { kind: 'cell', mono: true, sub: 'JS .length = 3', state: 'upd' }),
      n('u8', 450, 340, 'UTF-8 bytes: 41 · F0 9F 98 80', { kind: 'cell', mono: true, sub: '5 bytes on the wire' })],
      edges: [e('ch', 'cp'), e('ch', 'u16'), e('ch', 'u8')], flows: [f('ch>u16', '', { kind: 'code', every: 2.6 })], h: 430 },
    facts: [['JS length counts', 'UTF-16 code units'], ['Python len counts', 'code points'], ['files & network', 'usually UTF-8'], ['what users see', 'graphemes']],
    body: [
      'Computers store numbers, so every character has a number: its **[[code-point|code point]]** in **Unicode** (`A` = 65 = U+0041, `😀` = U+1F600). The first 128 code points are plain **ASCII** (English letters, digits, punctuation).',
      'Code points must be stored as bytes, and there are several **encodings**. **UTF-8** (files, web pages, network) uses 1–4 bytes per character. **UTF-16** uses 2 or 4 bytes — and JavaScript strings are UTF-16 internally. Characters above U+FFFF (most emoji) need **two** UTF-16 units (a *surrogate pair*), so `"😀".length` is **2** in JavaScript but `len("😀")` is **1** in Python, which counts code points.',
      'What a human calls one character can be several code points: `"👨‍👩‍👧"` (one family emoji) is 5 code points joined by invisible “zero-width joiners”, and `"é"` can be one code point or `e` + an accent. Those visible units are **graphemes**; count them with `Intl.Segmenter` in JS (or the third-party `grapheme` package in Python).',
      'Memory: V8 stores a string as 1 byte per character when every character is Latin-1, otherwise 2 bytes. CPython picks 1, 2 or 4 bytes per character for the whole string based on its largest character — one emoji makes a long ASCII string four times bigger.',
    ],
    code: code3({
      js: `
'A'.charCodeAt(0);          // 65
String.fromCharCode(66);    // 'B'
'😀'.length;                // 2  (UTF-16 code units)
'😀'.codePointAt(0);        // 128512  (0x1F600)
[...'😀'].length;           // 1  (spread / for...of iterate CODE POINTS)
'😀'.split('');             // ['\\uD83D', '\\uDE00']  ✗ broken halves

const family = '👨‍👩‍👧';
console.log(family.length, [...family].length);       // 8 5
const seg = new Intl.Segmenter('en', { granularity: 'grapheme' });
console.log([...seg.segment(family)].length);         // 1   what a human sees

// bytes in UTF-8
console.log(new TextEncoder().encode('A😀').length);  // 5

// letter arithmetic: alphabet position
const pos = (ch) => ch.charCodeAt(0) - 'a'.charCodeAt(0);   // 'c' → 2
console.log(pos('c'), String.fromCharCode(97 + 25));         // 2 z`,
      ts: `
// count what users see (graphemes), e.g. for a "max 20 characters" rule
function visibleLength(s: string): number {
  const seg = new Intl.Segmenter(undefined, { granularity: 'grapheme' });
  let n = 0;
  for (const _ of seg.segment(s)) n++;
  return n;
}
// safe truncate that never cuts an emoji in half
function truncate(s: string, max: number): string {
  const seg = new Intl.Segmenter(undefined, { granularity: 'grapheme' });
  const parts = [...seg.segment(s)].map((x) => x.segment);
  return parts.length <= max ? s : parts.slice(0, max).join('') + '…';
}
console.log(visibleLength('héllo 👋🏽'), truncate('ab😀cd', 3));   // 7 ab😀…`,
      py: `
print(ord("A"), chr(66))                # 65 B
print(len("😀"), hex(ord("😀")))        # 1 0x1f600   (code points)
print(len("😀".encode("utf-8")))        # 4  bytes in UTF-8
print(len("😀".encode("utf-16-le")))    # 4  bytes = 2 UTF-16 units

family = "👨‍👩‍👧"
print(len(family))                      # 5  code points (3 people + 2 joiners)

# letter arithmetic
pos = lambda ch: ord(ch) - ord("a")
print(pos("c"), chr(ord("a") + 25))     # 2 z

# bytes ⇄ str
data = "salaam".encode("utf-8")         # b'salaam'
print(data.decode("utf-8"), type(data).__name__)   # salaam bytes`,
    }, { file: 'unicode' }),
    callout: { kind: 'warn', title: 'Never `split("")` user text', text: 'It splits emoji into broken halves. Use `[...s]` (code points) or `Intl.Segmenter` (graphemes) in JS. In Python, `list(s)` gives code points — fine for most emoji, but not for joined ones like families or skin tones.' },
  },
  // 3 ─────────────────────────────────────────────────────────────
  {
    short: 'Building strings', title: 'Immutability in practice: building strings efficiently', tag: 'internals',
    scene: { nodes: [
      n('bad', 200, 110, 's += piece (in a loop)', { kind: 'code', mono: true, sub: 'Python: may copy all so far → O(n²)', state: 'bad' }),
      n('good', 200, 300, 'parts.push(piece) → parts.join("")', { kind: 'code', mono: true, sub: 'one final copy → O(n)', state: 'ok' }),
      n('out', 680, 210, 'final string', { kind: 'cell', mono: true })],
      edges: [e('bad', 'out', 'copy, copy, copy…', { style: 'dashed' }), e('good', 'out', 'join once')], flows: [f('good>out', '', { kind: 'code', every: 2.4 })], h: 400 },
    facts: [['change one char', 'O(n): new string'], ['JS +=', 'fast (ropes)'], ['Python +=', 'use join instead'], ['join', 'O(total length)']],
    body: [
      'Because strings cannot change, “editing” always means **building a new string**. Changing one character in the middle of a 1 MB string copies 1 MB. To make many edits, convert to an array of characters, edit that, and `join` once at the end.',
      'Building a string piece by piece: in **JavaScript**, `s += piece` is fast in modern engines, which keep a lazy “rope” of pieces and flatten it later. In **Python**, `s += piece` in a loop may copy everything built so far on each step — O(n²) for n pieces (CPython sometimes optimises it, but you cannot rely on that). The idiom is to collect pieces in a **list** and call `"".join(parts)` once: O(total length).',
      'This is the same idea as a **StringBuilder** in Java or C#: an appendable buffer, turned into an immutable string at the end.',
    ],
    code: code3({
      js: `
// change one character: rebuild
const s = 'hello';
const fixed = 'j' + s.slice(1);                     // 'jello'
const chars = [...s]; chars[0] = 'J'; const t = chars.join('');   // many edits → array

// building: both are fine in JS
let out = '';
for (let i = 0; i < 5; i++) out += i;               // '01234'
const parts = [];
for (let i = 0; i < 5; i++) parts.push(i);
const joined = parts.join('-');                     // '0-1-2-3-4'

// build with map + join (no loop variable)
const csvRow = ['Ali', 30, 'Karachi'].map(String).join(',');
console.log(fixed, t, out, joined, csvRow);         // jello Jello 01234 0-1-2-3-4 Ali,30,Karachi`,
      ts: `
// a tiny StringBuilder (useful when porting Java/C# code)
class StringBuilder {
  private parts: string[] = [];
  append(x: string | number): this { this.parts.push(String(x)); return this; }
  appendLine(x = ''): this { return this.append(x).append('\\n'); }
  toString(): string { return this.parts.join(''); }
}
const sb = new StringBuilder();
sb.append('a').append(1).appendLine('!');
console.log(JSON.stringify(sb.toString()));   // "a1!\\n"`,
      py: `
s = "hello"
fixed = "j" + s[1:]                         # 'jello'
chars = list(s); chars[0] = "J"
t = "".join(chars)                          # 'Jello'

# ✗ O(n²) risk with many pieces
out = ""
for i in range(5):
    out += str(i)

# ✓ the idiom: collect, then join once
parts = []
for i in range(5):
    parts.append(str(i))
joined = "-".join(parts)                    # '0-1-2-3-4'
also = "".join(str(i) for i in range(5))    # generator, no list needed

import io
buf = io.StringIO()                         # file-like string builder
buf.write("a"); buf.write("b")
print(fixed, t, out, joined, buf.getvalue())   # jello Jello 01234 0-1-2-3-4 ab`,
    }, { file: 'buildStrings' }),
  },
  // 4 ─────────────────────────────────────────────────────────────
  {
    short: 'Slicing', title: 'Reading parts: index, at, slice, substring — and Python slices', tag: 'code',
    scene: merge(row(['J', 'a', 'v', 'a', 'S', 'c', 'r', 'i', 'p', 't'], { x: 110, gap: 74, states: { 4: 'ok', 5: 'ok', 6: 'ok', 7: 'ok', 8: 'ok', 9: 'ok' }, ptrs: { start: 4, end: 10 } }), {
      nodes: [n('op', 450, 70, 's.slice(4) → "Script"   ·   s[4:] in Python', { kind: 'code', mono: true })], h: 420 }),
    facts: [['slice(a, b)', 'a included, b excluded'], ['negative indexes', 'slice · at · Python'], ['cost', 'O(b − a): new string'], ['Python s[::-1]', 'reversed copy']],
    body: [
      '`s.slice(start, end)` returns the characters from `start` up to (not including) `end`. Negative numbers count from the end: `s.slice(-3)` is the last three characters. Python writes the same thing as `s[start:end]`, plus a **step**: `s[::2]` (every 2nd), `s[::-1]` (reversed).',
      'JavaScript also has `substring(a, b)`, which treats negatives as 0 and swaps the arguments if `a > b` — surprising, so prefer `slice`. `substr` is deprecated. `charAt(i)` returns `""` instead of `undefined` when out of range.',
      'Every slice **copies** the characters into a new string: O(length of the slice). Slicing inside a loop over a long string can quietly become O(n²); work with indexes instead when it matters.',
    ],
    code: code3({
      js: `
const s = 'JavaScript';

s[0];               // 'J'
s.at(-1);           // 't'
s.charAt(99);       // ''        (s[99] is undefined)
s.slice(4);         // 'Script'
s.slice(0, 4);      // 'Java'
s.slice(-6, -3);    // 'Scr'
s.substring(4, 0);  // 'Java'    (arguments swapped!)
s.slice(4, 0);      // ''        (slice does not swap)

// first / last n characters
const first3 = s.slice(0, 3), last3 = s.slice(-3);

// reverse: there is no string reverse() — go through an array
const reversed = [...s].reverse().join('');
// every 2nd character
const every2 = [...s].filter((_, i) => i % 2 === 0).join('');
console.log(first3, last3, reversed, every2);   // Jav ipt tpircSavaJ JvSrp`,
      ts: `
// typed helpers
const left = (s: string, n: number): string => s.slice(0, Math.max(0, n));
const right = (s: string, n: number): string => (n <= 0 ? '' : s.slice(-n));
const mid = (s: string, start: number, len: number): string => s.slice(start, start + len);

// safe access with noUncheckedIndexedAccess: s[i] is string | undefined
function firstChar(s: string): string {
  return s[0] ?? '';
}
console.log(left('TypeScript', 4), right('TypeScript', 6), mid('TypeScript', 4, 3), firstChar(''));
// Type Script Scr`,
      py: `
s = "Python3"

s[0]          # 'P'
s[-1]         # '3'
s[1:4]        # 'yth'
s[:2]         # 'Py'
s[-2:]        # 'n3'
s[::2]        # 'Pto3'   every 2nd
s[::-1]       # '3nohtyP' reversed
s[100:]       # ''       slicing never raises IndexError
# s[100]      # IndexError

print(s[1:4], s[::-1], s[::2], repr(s[100:]))   # yth 3nohtyP Pto3 ''`,
    }, { file: 'slicing' }),
  },
  // 5 ─────────────────────────────────────────────────────────────
  {
    short: 'Searching', title: 'Searching inside strings: indexOf, includes, startsWith, count', tag: 'code',
    scene: merge(row(['b', 'a', 'n', 'a', 'n', 'a'], { x: 220, states: { 1: 'ok', 2: 'ok', 3: 'ok' }, ptrs: { 'indexOf("ana")': 1 } }), {
      nodes: [n('q', 450, 70, '"banana".indexOf("ana") → 1', { kind: 'search', mono: true })], h: 420 }),
    facts: [['includes / indexOf', 'O(n·m) worst, fast in practice'], ['not found', '-1 (JS) · -1 / ValueError (Py)'], ['startsWith / endsWith', 'O(m)'], ['count all', 'O(n·m)']],
    body: [
      '`indexOf(sub)` returns the first position where `sub` starts, or −1. `lastIndexOf` searches from the end; both take an optional start position. `includes(sub)` just answers yes/no. `startsWith` / `endsWith` check the edges. For patterns, `search(regex)` and `match` (next steps).',
      'Python: `sub in s`, `s.find(sub)` (−1 if missing), `s.index(sub)` (raises `ValueError`), `s.rfind`, `s.startswith` / `endswith` (both accept a **tuple** of options), and `s.count(sub)` for non-overlapping occurrences. JavaScript has no `count`; split or loop with `indexOf`.',
      'Cost: a naive search compares the pattern at every position — O(n·m) in the worst case for text length n and pattern length m. Real engines use smarter algorithms and are fast in practice. Interviews sometimes ask for **KMP** or **Rabin–Karp**, which guarantee O(n + m); the Logic Arsenal covers them.',
    ],
    code: code3({
      js: `
const s = 'banana';

s.indexOf('ana');         // 1
s.indexOf('ana', 2);      // 3   (search from index 2)
s.lastIndexOf('a');       // 5
s.indexOf('x');           // -1
s.includes('nan');        // true
s.startsWith('ba');       // true
s.endsWith('na');         // true

// all positions (overlapping) — by hand with indexOf
function allIndexes(text, sub) {
  const out = [];
  for (let i = text.indexOf(sub); i !== -1; i = text.indexOf(sub, i + 1)) out.push(i);
  return out;
}
// count non-overlapping occurrences
const count = (text, sub) => text.split(sub).length - 1;

// naive search without any methods: O(n·m)
function find(text, pat) {
  outer: for (let i = 0; i + pat.length <= text.length; i++) {
    for (let j = 0; j < pat.length; j++) if (text[i + j] !== pat[j]) continue outer;
    return i;
  }
  return -1;
}
console.log(allIndexes(s, 'ana'), count(s, 'a'), find(s, 'nan'));   // [ 1, 3 ] 3 2`,
      ts: `
// case-insensitive contains
const containsCI = (text: string, sub: string): boolean =>
  text.toLocaleLowerCase().includes(sub.toLocaleLowerCase());

// does it start with ANY of these?
const startsWithAny = (s: string, prefixes: readonly string[]): boolean =>
  prefixes.some((p) => s.startsWith(p));

console.log(containsCI('Hello World', 'WORLD'), startsWithAny('https://x', ['http://', 'https://']));
// true true`,
      py: `
s = "banana"

"nan" in s              # True
s.find("ana")           # 1
s.find("ana", 2)        # 3
s.rfind("a")            # 5
s.find("x")             # -1
# s.index("x")          # ValueError: substring not found
s.count("a")            # 3
s.count("ana")          # 1  (non-overlapping)
s.startswith(("ba", "ca"))   # True — any of the tuple

import re
overlapping = [m.start() for m in re.finditer(r"(?=ana)", s)]   # lookahead finds overlaps
print(s.count("a"), overlapping)   # 3 [1, 3]`,
    }, { file: 'searchStrings' }),
  },
  // 6 ─────────────────────────────────────────────────────────────
  {
    short: 'Case, trim, pad', title: 'Case, trimming, padding and repeating', tag: 'code',
    scene: { nodes: [
      n('in', 160, 210, '"  aLi  "', { kind: 'code', mono: true }),
      n('t', 480, 90, 'trim → "aLi"', { kind: 'cell', mono: true }), n('u', 480, 210, 'toUpperCase → "  ALI  "', { kind: 'cell', mono: true }),
      n('p', 480, 330, '"7".padStart(3, "0") → "007"', { kind: 'cell', mono: true, state: 'ok' })],
      edges: [e('in', 't'), e('in', 'u'), e('in', 'p')], flows: [], h: 420 },
    facts: [['every method', 'returns a new string'], ['cost', 'O(n)'], ['Unicode case', '"ß".toUpperCase() → "SS"'], ['case-insensitive compare', 'casefold / localeCompare']],
    body: [
      '**Case:** `toUpperCase()`, `toLowerCase()` (and `toLocaleUpperCase("tr")` for languages like Turkish whose rules differ). Python: `upper()`, `lower()`, `title()`, `capitalize()`, `swapcase()` and `casefold()` — the right one for case-insensitive comparison (`"ß".casefold()` is `"ss"`).',
      '**Trimming** removes whitespace (spaces, tabs, newlines) from the ends: `trim()`, `trimStart()`, `trimEnd()`. Python’s `strip()`, `lstrip()`, `rstrip()` can also remove specific characters: `"--x--".strip("-")`. Python 3.9 adds `removeprefix` / `removesuffix`.',
      '**Padding** fixes a width: `"7".padStart(3, "0")` → `"007"` (times, invoice numbers), `padEnd` for left-aligned tables. Python: `zfill`, `rjust`, `ljust`, `center`, or format specs like `f"{n:03d}"`. `repeat(n)` / `"ab" * n` repeat a string.',
    ],
    code: code3({
      js: `
const s = '  aLi khan  ';

s.trim();                       // 'aLi khan'
s.trimStart();                  // 'aLi khan  '
s.toUpperCase();                // '  ALI KHAN  '
'ß'.toUpperCase();              // 'SS'   (length changes!)
'I'.toLocaleLowerCase('tr');    // 'ı'    Turkish dotless i

// capitalize first letter / title case
const cap = (w) => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase();
const title = s.trim().split(/\\s+/).map(cap).join(' ');       // 'Ali Khan'

// padding
'7'.padStart(3, '0');           // '007'
'ab'.padEnd(5, '.');            // 'ab...'
const time = [9, 5].map((x) => String(x).padStart(2, '0')).join(':');   // '09:05'

// remove a prefix / custom characters
const noPrefix = 'v2.1.0'.replace(/^v/, '');                    // '2.1.0'
const stripDashes = '--x--'.replace(/^-+|-+$/g, '');            // 'x'
console.log(title, time, noPrefix, stripDashes, '-'.repeat(5)); // Ali Khan 09:05 2.1.0 x -----`,
      ts: `
const titleCase = (s: string): string =>
  s.trim().toLowerCase().replace(/(^|\\s)\\p{L}/gu, (m) => m.toUpperCase());

const slugify = (s: string): string =>
  s.normalize('NFKD').replace(/[\\u0300-\\u036f]/g, '')   // strip accents
   .toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

console.log(titleCase('  hello wORLD '), slugify('Café  au Lait!'));   // Hello World cafe-au-lait`,
      py: `
s = "  aLi khan  "

s.strip()                 # 'aLi khan'
s.upper()                 # '  ALI KHAN  '
s.strip().title()         # 'Ali Khan'
s.strip().capitalize()    # 'Ali khan'
"ß".upper(), "ß".casefold()   # ('SS', 'ss')
"--x--".strip("-")        # 'x'
"v2.1.0".removeprefix("v")    # '2.1.0'  (3.9+)

"7".zfill(3)              # '007'
"ab".ljust(5, ".")        # 'ab...'
"ab".center(6, "*")       # '**ab**'
f"{7:03d}", f"{'ab':>5}"  # ('007', '   ab')
print("Ali".casefold() == "ALI".casefold(), "-" * 5)   # True -----`,
    }, { file: 'caseTrimPad' }),
  },
  // 7 ─────────────────────────────────────────────────────────────
  {
    short: 'Split & join', title: 'Split a string into parts, join parts into a string', tag: 'code',
    scene: { nodes: [
      n('s', 150, 210, '"red, green,blue"', { kind: 'code', mono: true }),
      ...arr(['red', 'green', 'blue'], { id: 'p', x: 470, y: 210, gap: 120, showIdx: true }).nodes,
      n('j', 560, 360, '"red|green|blue"', { kind: 'code', mono: true, state: 'ok' })],
      edges: [e('s', 'p0', 'split(/\\s*,\\s*/)'), e('p2', 'j', 'join("|")')], flows: [f('s>p0', '', { kind: 'code', every: 2.6 })], h: 430 },
    facts: [['split', 'O(n)'], ['join', 'O(total length)'], ['Python split()', 'any whitespace, drops empties'], ['split(" ")', 'keeps empty strings']],
    body: [
      '`split(separator)` cuts a string wherever the separator appears and returns an **array** of the pieces. The separator can be a string or a **regex** (`/\\s*,\\s*/` splits on commas with optional spaces). An optional limit caps the number of pieces. `join(separator)` does the reverse.',
      'Splitting is how you parse almost everything: words in a sentence, lines in a file, fields in a CSV row, segments of a URL or a path. Together with `join` it powers most string transformations: split → map/filter → join.',
      'Python detail: `s.split()` with **no argument** splits on any run of whitespace and drops empty strings — usually what you want for words. `s.split(" ")` keeps empty strings between double spaces. `rsplit(sep, 1)` splits from the right (file extensions), `splitlines()` handles `\\n` and `\\r\\n`, and `partition(sep)` gives `(before, sep, after)`.',
    ],
    code: code3({
      js: `
'a,b,c'.split(',');                 // ['a', 'b', 'c']
'a,b,c'.split(',', 2);              // ['a', 'b']
'red, green,blue'.split(/\\s*,\\s*/); // ['red', 'green', 'blue']
'one  two'.split(' ');              // ['one', '', 'two']  ← empty string!
'  one  two '.trim().split(/\\s+/);  // ['one', 'two']
'abc'.split('');                    // ['a', 'b', 'c']  (use [...s] for emoji safety)
'line1\\r\\nline2'.split(/\\r?\\n/);   // ['line1', 'line2']

// file extension: split from the right
const file = 'report.final.pdf';
const ext = file.slice(file.lastIndexOf('.') + 1);   // 'pdf'

// split → transform → join
const sentence = 'the quick brown fox';
const reversedWords = sentence.split(' ').reverse().join(' ');   // 'fox brown quick the'
const acronym = sentence.split(' ').map((w) => w[0].toUpperCase()).join('');   // 'TQBF'

// key=value pairs → object
const qs = 'page=2&sort=name';
const params = Object.fromEntries(qs.split('&').map((p) => p.split('=')));
console.log(ext, reversedWords, acronym, params);   // pdf fox brown quick the TQBF { page: '2', sort: 'name' }`,
      ts: `
// parse "key=value" lines into a typed record, skipping blanks and comments
function parseEnv(text: string): Record<string, string> {
  const out: Record<string, string> = {};
  for (const line of text.split(/\\r?\\n/)) {
    const t = line.trim();
    if (!t || t.startsWith('#')) continue;
    const i = t.indexOf('=');
    if (i > 0) out[t.slice(0, i).trim()] = t.slice(i + 1).trim();
  }
  return out;
}
console.log(parseEnv('# config\\nPORT=3000\\n\\nNAME = atlas = app'));   // { PORT: '3000', NAME: 'atlas = app' }`,
      py: `
"a,b,c".split(",")              # ['a', 'b', 'c']
"one  two".split(" ")           # ['one', '', 'two']
"  one  two ".split()           # ['one', 'two']  ← no-arg split
"report.final.pdf".rsplit(".", 1)   # ['report.final', 'pdf']
"a\\r\\nb".splitlines()           # ['a', 'b']
"key=value=x".partition("=")    # ('key', '=', 'value=x')

sentence = "the quick brown fox"
print(" ".join(reversed(sentence.split())))                    # fox brown quick the
print("".join(w[0].upper() for w in sentence.split()))         # TQBF
print(dict(p.split("=") for p in "page=2&sort=name".split("&")))   # {'page': '2', 'sort': 'name'}`,
    }, { file: 'splitJoin' }),
    callout: { kind: 'warn', title: 'CSV is not just split(",")', text: 'Quoted fields can contain commas (`"Khan, Ali",30`). Use a CSV parser (`csv` module in Python, a library such as Papa Parse in JS) for real data.' },
  },
  // 8 ─────────────────────────────────────────────────────────────
  {
    short: 'Replace', title: 'Replacing text: replace, replaceAll, regex and callbacks', tag: 'code',
    scene: { nodes: [
      n('in', 150, 210, '"a-b-c"', { kind: 'code', mono: true }),
      n('r1', 520, 100, 'replace("-", "+") → "a+b-c"', { kind: 'cell', mono: true, sub: 'first only', state: 'upd' }),
      n('r2', 520, 220, 'replaceAll("-", "+") → "a+b+c"', { kind: 'cell', mono: true, state: 'ok' }),
      n('r3', 520, 340, 'replace(/-/g, "+") → "a+b+c"', { kind: 'cell', mono: true, state: 'ok' })],
      edges: [e('in', 'r1'), e('in', 'r2'), e('in', 'r3')], flows: [], h: 420 },
    facts: [['replace(str, …)', 'FIRST match only'], ['replaceAll / /g', 'every match'], ['Python replace', 'all by default'], ['cost', 'O(n)']],
    body: [
      'JavaScript’s `replace("x", "y")` with a **string** pattern replaces only the **first** match — a classic surprise. Use `replaceAll("x", "y")` (ES2021) or a regex with the global flag: `replace(/x/g, "y")`. Python’s `s.replace(old, new)` replaces **all** by default; pass a count to limit it.',
      'The replacement can be a **function** that receives the match and returns the new text: perfect for capitalising, masking, or looking values up in a table. In replacement *strings*, `$` is special in JS (`$&` = the whole match, `$1` = group 1), so write `$$` for a literal dollar sign.',
      'Python’s `re.sub(pattern, repl, s)` does regex replacement (repl may be a function). For replacing many single characters at once, `str.translate` with `str.maketrans` is the fastest tool.',
    ],
    code: code3({
      js: `
'a-b-c'.replace('-', '+');          // 'a+b-c'   first only!
'a-b-c'.replaceAll('-', '+');       // 'a+b+c'
'a-b-c'.replace(/-/g, '+');         // 'a+b+c'
'Hello'.replace(/l/gi, 'L');        // 'HeLLo'   i = ignore case

// function replacement
const masked = '4111 1111 1111 1234'.replace(/\\d(?=.{4})/g, '*');     // keep last 4
const vars = 'Hi {name}, you owe {amount}';
const filled = vars.replace(/\\{(\\w+)\\}/g, (_, key) => ({ name: 'Ali', amount: '$5' })[key] ?? '');
// groups in the replacement string
const swapped = 'Khan, Ali'.replace(/(\\w+), (\\w+)/, '$2 $1');       // 'Ali Khan'
// literal $ needs $$
const price = 'cost: X'.replace('X', '$$5');                         // 'cost: $5'
console.log(masked, filled, swapped, price);
// ***************1234 Hi Ali, you owe $5 Ali Khan cost: $5`,
      ts: `
// replace many words at once from a dictionary (one regex, one pass)
function replaceMany(text: string, map: Record<string, string>): string {
  const keys = Object.keys(map).sort((a, b) => b.length - a.length)   // longest first
    .map((k) => k.replace(/[.*+?^\${}()|[\\]\\\\]/g, '\\\\$&'));        // escape regex chars
  if (keys.length === 0) return text;
  return text.replace(new RegExp(keys.join('|'), 'g'), (m) => map[m]);
}
console.log(replaceMany('I like cats and cat food', { cats: 'dogs', cat: 'dog' }));   // I like dogs and dog food`,
      py: `
import re

"a-b-c".replace("-", "+")          # 'a+b+c'   all by default
"a-b-c".replace("-", "+", 1)       # 'a+b-c'   only the first

masked = re.sub(r"\\d(?=.{4})", "*", "4111 1111 1111 1234")
filled = re.sub(r"\\{(\\w+)\\}", lambda m: {"name": "Ali"}.get(m.group(1), ""), "Hi {name}")
swapped = re.sub(r"(\\w+), (\\w+)", r"\\2 \\1", "Khan, Ali")

# many single-character replacements in one pass
table = str.maketrans({"a": "4", "e": "3", "o": "0"})
leet = "hello world".translate(table)
no_vowels = "hello".translate(str.maketrans("", "", "aeiou"))   # delete chars
print(masked, filled, swapped, leet, no_vowels)
# ***************1234 Hi Ali Ali Khan h3ll0 w0rld hll`,
    }, { file: 'replace' }),
  },
  // 9 ─────────────────────────────────────────────────────────────
  {
    short: 'Iterating chars', title: 'Iterating characters and using character codes', tag: 'code',
    scene: merge(row(['h', 'e', 'l', 'l', 'o'], { x: 200, states: { 0: 'ok', 1: 'ok', 2: 'active' }, ptrs: { i: 2 } }), {
      nodes: [n('cnt', 660, 80, 'counts[ch − "a"]++', { kind: 'code', mono: true, sub: '26 slots for a–z' })], h: 420 }),
    facts: [['for…of / for ch in s', 'O(n), code points'], ['for i / s[i]', 'UTF-16 units (JS)'], ['26-slot array', 'faster than a map for a–z'], ['ch − "a"', 'letter → 0..25']],
    body: [
      'Visit each character with `for (const ch of s)` (code points, emoji-safe) or with an index `for (let i = 0; i < s.length; i++)` when you need positions (it walks UTF-16 units, which is fine for plain text). Python: `for ch in s`, `for i, ch in enumerate(s)`.',
      'Many problems only involve lowercase English letters. Then instead of a hash map you can use an **array of 26 counters**, indexing it with `code − 97` (`ch.charCodeAt(0) - 97` / `ord(ch) - ord("a")`). It is faster and uses fixed memory — O(1) space, since 26 does not grow with the input.',
      'Character classification: `/[a-z]/i.test(ch)`, `/\\d/.test(ch)`, `ch.toUpperCase() !== ch.toLowerCase()` (is it a letter with case?). Python has methods: `ch.isalpha()`, `isdigit()`, `isalnum()`, `isspace()`, `isupper()`.',
    ],
    code: code3({
      js: `
const s = 'hello world';

for (const ch of s) {/* each character */}
for (let i = 0; i < s.length; i++) {/* s[i] with its index */}

// count letters with a 26-slot array
const counts = new Array(26).fill(0);
for (const ch of s) if (ch >= 'a' && ch <= 'z') counts[ch.charCodeAt(0) - 97]++;
const mostCommon = String.fromCharCode(97 + counts.indexOf(Math.max(...counts)));   // 'l'

// classify characters
const isLetter = (ch) => /\\p{L}/u.test(ch);
const isDigit = (ch) => ch >= '0' && ch <= '9';
const vowels = [...s].filter((ch) => 'aeiou'.includes(ch)).length;

// Caesar cipher: shift letters by k
const caesar = (text, k) => text.replace(/[a-z]/g, (ch) => String.fromCharCode(((ch.charCodeAt(0) - 97 + k) % 26 + 26) % 26 + 97));
console.log(mostCommon, vowels, isLetter('é'), isDigit('7'), caesar('xyz', 3));   // l 3 true true abc`,
      ts: `
function letterCounts(s: string): number[] {
  const c = new Array<number>(26).fill(0);
  for (const ch of s.toLowerCase()) {
    const k = ch.charCodeAt(0) - 97;
    if (k >= 0 && k < 26) c[k]++;
  }
  return c;
}
const isAnagram = (a: string, b: string): boolean =>
  letterCounts(a).every((n, i) => n === letterCounts(b)[i]);
console.log(isAnagram('Listen', 'Silent'));   // true`,
      py: `
s = "hello world"

for ch in s: pass
for i, ch in enumerate(s): pass

counts = [0] * 26
for ch in s:
    if "a" <= ch <= "z":
        counts[ord(ch) - ord("a")] += 1
most_common = chr(ord("a") + counts.index(max(counts)))   # 'l'

vowels = sum(ch in "aeiou" for ch in s)
print("é".isalpha(), "7".isdigit(), "a1".isalnum(), " ".isspace())   # True True True True

def caesar(text, k):
    return "".join(chr((ord(c) - 97 + k) % 26 + 97) if c.islower() else c for c in text)
print(most_common, vowels, caesar("xyz", 3))   # l 3 abc`,
    }, { file: 'iterateChars' }),
  },
  // 10 ────────────────────────────────────────────────────────────
  {
    short: 'Compare & sort', title: 'Comparing and sorting strings (and why "Z" < "a")', tag: 'internals',
    scene: { nodes: [
      ...arr(['file1', 'file10', 'file2'], { id: 'd', x: 160, y: 120, gap: 130, showIdx: false, states: { 1: 'bad' } }).nodes,
      ...arr(['file1', 'file2', 'file10'], { id: 'nat', x: 160, y: 300, gap: 130, showIdx: false, states: { 0: 'ok', 1: 'ok', 2: 'ok' } }).nodes,
      note('l1', 720, 120, 'default sort: character by character'), note('l2', 720, 300, 'Intl.Collator({ numeric: true })')], edges: [], flows: [], h: 420 },
    facts: [['=== / ==', 'exact equality, O(n)'], ['< and >', 'by code unit / code point'], ['human order', 'localeCompare · Intl.Collator'], ['case-insensitive', 'casefold · sensitivity: "base"']],
    body: [
      '`a === b` (JS) and `a == b` (Python) compare strings character by character — O(n). `<` and `>` compare by **character code**, so every uppercase letter sorts before every lowercase one (`"Z" < "a"` is true) and accented letters sort after `z`. That is fine for ids, wrong for names shown to people.',
      'For human order use **`localeCompare`** or an **`Intl.Collator`** (faster when sorting many items): it knows the language’s alphabet, can ignore case (`sensitivity: "base"`), and with `numeric: true` sorts `file2` before `file10` (“natural sort”). Python: `sorted(names, key=str.casefold)`, the `locale` module, or a natural-sort key that splits digits.',
      'Equality has traps too: `"é"` can be stored two ways (one code point, or `e` + accent), so visually equal strings may not be `===`. Normalise first with `s.normalize("NFC")` (Python `unicodedata.normalize("NFC", s)`).',
    ],
    code: code3({
      js: `
'Z' < 'a';                          // true  (90 < 97)
['b', 'a', 'C'].sort();             // ['C', 'a', 'b']
['b', 'a', 'C'].sort((x, y) => x.localeCompare(y));   // ['a', 'b', 'C']

// natural sort
const files = ['file10', 'file2', 'file1'];
files.toSorted();                                    // ['file1', 'file10', 'file2']
const coll = new Intl.Collator(undefined, { numeric: true, sensitivity: 'base' });
files.toSorted(coll.compare);                        // ['file1', 'file2', 'file10']

// case-insensitive equality
const sameCI = (a, b) => a.localeCompare(b, undefined, { sensitivity: 'base' }) === 0;

// Unicode normalisation
const composed = '\\u00e9', decomposed = 'e\\u0301';   // both look like é
console.log(composed === decomposed, composed.normalize('NFC') === decomposed.normalize('NFC'));   // false true
console.log(files.toSorted(coll.compare), sameCI('Ali', 'ALI'));   // [ 'file1', 'file2', 'file10' ] true`,
      ts: `
type Person = { name: string };
const people: Person[] = [{ name: 'zara' }, { name: 'Ali' }, { name: 'Émile' }];

const byName = new Intl.Collator('en', { sensitivity: 'base' });
const sorted = people.toSorted((a, b) => byName.compare(a.name, b.name));
console.log(sorted.map((p) => p.name));   // [ 'Ali', 'Émile', 'zara' ]`,
      py: `
import re, unicodedata

print("Z" < "a")                               # True
print(sorted(["b", "a", "C"]))                 # ['C', 'a', 'b']
print(sorted(["b", "a", "C"], key=str.casefold))   # ['a', 'b', 'C']

def natural_key(s):
    return [int(t) if t.isdigit() else t.casefold() for t in re.split(r"(\\d+)", s)]
print(sorted(["file10", "file2", "file1"], key=natural_key))   # ['file1', 'file2', 'file10']

a, b = "\\u00e9", "e\\u0301"
print(a == b, unicodedata.normalize("NFC", a) == unicodedata.normalize("NFC", b))   # False True`,
    }, { file: 'compareStrings' }),
  },
];
