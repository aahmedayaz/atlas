// String Manipulation — part 2: formatting, regex, conversions, Unicode pitfalls, practice steps, cost sheet.
import { n, e, f, z, merge, arr, code3 } from '../../../engine/build.js';

const row = (vals, o = {}) => arr(vals, { id: o.id || 'a', x: o.x ?? 170, y: o.y ?? 210, gap: o.gap ?? 80, ...o });
const note = (id, x, y, text) => n(id, x, y, text, { kind: 'note', icon: false });

export const steps2 = [
  // 11 ────────────────────────────────────────────────────────────
  {
    short: 'Formatting', title: 'Formatting values into text: templates, f-strings, numbers, dates', tag: 'code',
    scene: { nodes: [
      n('v', 150, 210, '1234.5', { kind: 'cell', mono: true }),
      n('f1', 520, 90, 'toFixed(2) → "1234.50"', { kind: 'code', mono: true }),
      n('f2', 520, 210, 'Intl.NumberFormat → "$1,234.50"', { kind: 'code', mono: true, state: 'ok' }),
      n('f3', 520, 330, 'f"{x:,.2f}" → "1,234.50"', { kind: 'code', mono: true })],
      edges: [e('v', 'f1'), e('v', 'f2'), e('v', 'f3')], flows: [], h: 420 },
    facts: [['JS', 'template literals · Intl'], ['Python', 'f-strings with format specs'], ['money', 'Intl.NumberFormat / Decimal'], ['dates', 'Intl.DateTimeFormat / strftime']],
    body: [
      '**Template literals** (JS) and **f-strings** (Python) put values into text: `` `Total: ${total}` ``, `f"Total: {total}"`. Python f-strings also take a **format spec** after a colon: `{x:.2f}` (2 decimals), `{x:,}` (thousands separator), `{x:>8}` (right-align in 8 columns), `{x:08.3f}`, `{x:%}`, `{x:b}` (binary), `{x!r}` (debug repr), and `{x=}` prints the expression too.',
      'JavaScript formats numbers with `toFixed(digits)`, `toPrecision`, `toString(radix)` and — for anything shown to people — **`Intl.NumberFormat`**, which handles currencies, percentages, compact forms (“1.2K”) and local separators. Dates use `Intl.DateTimeFormat` or `toLocaleDateString`; Python uses `strftime`.',
      '**Tagged templates** (JS) let a function process a template before it becomes a string — used for safe SQL, HTML escaping, and CSS-in-JS.',
    ],
    code: code3({
      js: `
const total = 1234.5, qty = 3;
\`Total: \${total}, items: \${qty}\`;                          // 'Total: 1234.5, items: 3'
total.toFixed(2);                                          // '1234.50'
(255).toString(16);                                        // 'ff'
(0.1 + 0.2).toFixed(2);                                    // '0.30'

const money = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(total);
const pkr = new Intl.NumberFormat('en-PK', { style: 'currency', currency: 'PKR', maximumFractionDigits: 0 }).format(250000);
const compact = new Intl.NumberFormat('en', { notation: 'compact' }).format(1234567);   // '1.2M'
const pct = new Intl.NumberFormat('en', { style: 'percent' }).format(0.256);            // '26%'
const date = new Intl.DateTimeFormat('en-GB', { dateStyle: 'medium', timeZone: 'UTC' }).format(new Date(Date.UTC(2026, 10, 28)));

// tagged template: escape every inserted value
const escapeHtml = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const html = (strings, ...vals) => strings.reduce((out, s, i) => out + s + (i < vals.length ? escapeHtml(vals[i]) : ''), '');
const userInput = '<script>x</script>';
console.log(money, compact, pct, date, html\`<p>\${userInput}</p>\`);
// $1,234.50 1.2M 26% 28 Nov 2026 <p>&lt;script&gt;x&lt;/script&gt;</p>`,
      ts: `
const fmtMoney = (amount: number, currency = 'USD', locale = 'en-US'): string =>
  new Intl.NumberFormat(locale, { style: 'currency', currency }).format(amount);

const plural = new Intl.PluralRules('en');
const items = (n: number): string => \`\${n} \${plural.select(n) === 'one' ? 'item' : 'items'}\`;

const rtf = new Intl.RelativeTimeFormat('en', { numeric: 'auto' });
console.log(fmtMoney(9.5), items(1), items(3), rtf.format(-1, 'day'));   // $9.50 1 item 3 items yesterday`,
      py: `
total, qty = 1234.5, 3
from datetime import date

print(f"Total: {total}, items: {qty}")      # Total: 1234.5, items: 3
print(f"{total:.2f}")                       # 1234.50
print(f"{total:,.2f}")                      # 1,234.50
print(f"{qty:03d}|{'ab':>5}|{'ab':<5}|")    # 003|   ab|ab   |
print(f"{0.256:.0%}", f"{255:x}", f"{5:b}")  # 26% ff 101
print(f"{total=}")                          # total=1234.5
print(date(2026, 11, 28).strftime("%d %b %Y"))   # 28 Nov 2026
print("{} has {:d} items".format("cart", 3))    # cart has 3 items   (older style)`,
    }, { file: 'formatting' }),
  },
  // 12 ────────────────────────────────────────────────────────────
  {
    short: 'Regex', title: 'Regular expressions: patterns that search, validate and extract', tag: 'concept',
    scene: { nodes: [
      n('re', 160, 90, '/(\\d{4})-(\\d{2})-(\\d{2})/', { kind: 'search', mono: true }),
      n('txt', 160, 300, '"Due 2026-11-28, paid 2026-12-01"', { kind: 'code', mono: true }),
      n('m1', 620, 130, 'match 1 → 2026 · 11 · 28', { kind: 'cell', mono: true, state: 'ok' }),
      n('m2', 620, 270, 'match 2 → 2026 · 12 · 01', { kind: 'cell', mono: true, state: 'ok' })],
      edges: [e('re', 'm1', 'matchAll'), e('txt', 'm2', '')], flows: [f('re>m1', '', { kind: 'search', every: 2.6 })], h: 400 },
    facts: [['\\d \\w \\s', 'digit · word char · space'], ['+ * ? {n,m}', 'how many'], ['( ) / (?<name> )', 'capture groups'], ['flags', 'g i m s u y']],
    body: [
      'A **[[regex|regular expression]]** is a tiny language for describing text patterns. The building blocks: literal characters (`cat`), **classes** (`\\d` digit, `\\w` letter/digit/underscore, `\\s` whitespace, `[aeiou]` any of these, `[^0-9]` anything but), **quantifiers** (`+` one or more, `*` zero or more, `?` optional, `{2,4}` between 2 and 4), **anchors** (`^` start, `$` end, `\\b` word boundary), **alternation** `a|b`, and **groups** `( )` that capture parts of the match (`(?<year>\\d{4})` names them).',
      'JavaScript: `re.test(s)` (yes/no), `s.match(re)` (first match, or all with `/g`), `s.matchAll(re)` (every match with its groups), `s.replace(re, …)`, `s.split(re)`. Flags: `g` global, `i` ignore case, `m` multi-line `^`/`$`, `s` dot matches newline, `u` Unicode, `y` sticky. Python: `re.search` (anywhere), `re.match` (at the start), `re.fullmatch` (whole string), `re.findall`, `re.finditer`, `re.sub`, `re.split`, and `re.compile` to reuse a pattern.',
      'Regex is powerful but easy to over-use. Simple checks (`startsWith`, `includes`, `split`) are clearer. And badly written patterns such as `(a+)+$` can take **exponential** time on some inputs (“catastrophic backtracking”, a real denial-of-service risk called ReDoS) — avoid nested quantifiers on user input.',
    ],
    code: code3({
      js: `
const text = 'Due 2026-11-28, paid 2026-12-01';
const dateRe = /(?<y>\\d{4})-(?<m>\\d{2})-(?<d>\\d{2})/g;

/^\\d+$/.test('12345');                  // true  — only digits
text.match(/\\d{4}-\\d{2}-\\d{2}/)[0];      // '2026-11-28'  (first)
text.match(dateRe);                      // ['2026-11-28', '2026-12-01']  (all, no groups)
for (const m of text.matchAll(dateRe)) console.log(m.groups.y, m.groups.m, m.groups.d);

// validate (simple, practical patterns — not full RFCs)
const isEmail = (s) => /^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$/.test(s);
const isPkPhone = (s) => /^(\\+92|0)3\\d{2}-?\\d{7}$/.test(s);
// extract all hashtags, all numbers
const tags = 'Learning #js and #python'.match(/#\\w+/g);         // ['#js', '#python']
const nums = 'a1 b22 c333'.match(/\\d+/g).map(Number);            // [1, 22, 333]
// split on several separators
const parts = 'a, b;c  d'.split(/[,;\\s]+/);                    // ['a', 'b', 'c', 'd']
console.log(isEmail('ali@x.pk'), isPkPhone('0300-1234567'), tags, nums, parts);
// true true [ '#js', '#python' ] [ 1, 22, 333 ] [ 'a', 'b', 'c', 'd' ]`,
      ts: `
// typed extraction with named groups
interface Ymd { y: number; m: number; d: number }
function parseDates(text: string): Ymd[] {
  const re = /(?<y>\\d{4})-(?<m>\\d{2})-(?<d>\\d{2})/g;
  return [...text.matchAll(re)].map((m) => {
    const g = m.groups!;
    return { y: +g.y, m: +g.m, d: +g.d };
  });
}
// build a regex from user text safely: escape special characters
const escapeRe = (s: string): string => s.replace(/[.*+?^\${}()|[\\]\\\\]/g, '\\\\$&');
const findWord = (text: string, word: string): boolean => new RegExp(\`\\\\b\${escapeRe(word)}\\\\b\`, 'i').test(text);
console.log(parseDates('2026-11-28 and 2027-01-02'), findWord('Price is $5.00', '$5.00'));
// [ { y: 2026, m: 11, d: 28 }, { y: 2027, m: 1, d: 2 } ] false`,
      py: `
import re

text = "Due 2026-11-28, paid 2026-12-01"
date_re = re.compile(r"(?P<y>\\d{4})-(?P<m>\\d{2})-(?P<d>\\d{2})")

print(bool(re.fullmatch(r"\\d+", "12345")))         # True
print(date_re.search(text).group(0))               # 2026-11-28
print(date_re.findall(text))                       # [('2026', '11', '28'), ('2026', '12', '01')]
for m in date_re.finditer(text):
    print(m["y"], m["m"], m["d"])

print(re.findall(r"#\\w+", "Learning #js and #python"))   # ['#js', '#python']
print(re.split(r"[,;\\s]+", "a, b;c  d"))                  # ['a', 'b', 'c', 'd']
print(re.sub(r"\\s+", " ", "too    many   spaces"))        # too many spaces
print(re.escape("$5.00"))                                  # \\$5\\.00`,
    }, { file: 'regex' }),
    callout: { kind: 'bad', title: 'ReDoS', text: 'Patterns with nested repetition like `(a+)+`, `(\\w+\\s?)*$` can take seconds or hours on a crafted 30-character string. Keep user-facing patterns simple, anchored, and test them against long non-matching input.' },
  },
  // 13 ────────────────────────────────────────────────────────────
  {
    short: 'Conversions', title: 'Converting between strings, numbers, arrays and bytes', tag: 'code',
    scene: { nodes: [
      n('s', 160, 210, '"42"', { kind: 'code', mono: true }),
      n('n', 520, 90, 'Number("42") → 42', { kind: 'cell', mono: true, state: 'ok' }),
      n('bad', 520, 210, 'parseInt("42px") → 42', { kind: 'cell', mono: true, sub: 'stops at first non-digit', state: 'upd' }),
      n('nan', 520, 330, 'Number("42px") → NaN', { kind: 'cell', mono: true, state: 'bad' })],
      edges: [e('s', 'n'), e('s', 'bad'), e('s', 'nan')], flows: [], h: 420 },
    facts: [['strict parse', 'Number() · int() / float()'], ['lenient parse', 'parseInt · parseFloat'], ['always pass', 'parseInt(s, 10)'], ['invalid', 'NaN (JS) · ValueError (Python)']],
    body: [
      '**String → number.** `Number(s)` (or unary `+s`) converts the whole string or gives `NaN`; empty string gives `0` (a trap). `parseInt(s, 10)` / `parseFloat(s)` read as many digits as they can from the start and ignore the rest (`"42px"` → 42) — handy for CSS values, risky for validation. Always pass the radix 10 to `parseInt`. Python: `int(s)`, `float(s)` raise `ValueError` on bad input; `int("ff", 16)` parses other bases.',
      '**Number → string.** `String(n)`, `n.toString(radix)`, template literals, `toFixed`. Python: `str(n)`, `format`, `bin`/`hex`/`oct`.',
      '**String ⇄ array.** `[...s]` / `list(s)` for characters, `split` / `join` for parts, `Array.from(s, fn)`. A very common interview move: `[...s].sort().join("")` (sorted letters, for anagrams). **String ⇄ bytes:** `TextEncoder` / `TextDecoder` in JS, `s.encode()` / `b.decode()` in Python; Base64 with `btoa`/`atob` (ASCII only) or `Buffer` in Node, `base64` in Python.',
    ],
    code: code3({
      js: `
Number('42');        // 42
Number('4.2e3');     // 4200
Number('');          // 0     ← trap
Number('42px');      // NaN
+'7';                // 7
parseInt('42px', 10);   // 42
parseInt('0x1f', 16);   // 31
parseFloat('3.14abc');  // 3.14
parseInt('08');         // 8 (always pass 10 anyway)

// strict integer check for user input
const toInt = (s) => (/^-?\\d+$/.test(s.trim()) ? Number(s) : null);

(255).toString(2);      // '11111111'
(255).toString(16);     // 'ff'
String(null);           // 'null'

const sortedLetters = [...'listen'].sort().join('');      // 'eilnst'
const codes = Array.from('abc', (c) => c.charCodeAt(0));  // [97, 98, 99]
const b64 = btoa('hello');                                // 'aGVsbG8='
console.log(toInt(' 12 '), toInt('12a'), sortedLetters, codes, b64, atob(b64));
// 12 null eilnst [ 97, 98, 99 ] aGVsbG8= hello`,
      ts: `
// a parser that returns a result instead of NaN
type ParseResult = { ok: true; value: number } | { ok: false; error: string };
function parseNumber(s: string): ParseResult {
  const t = s.trim();
  if (t === '') return { ok: false, error: 'empty' };
  const v = Number(t);
  return Number.isFinite(v) ? { ok: true, value: v } : { ok: false, error: \`not a number: "\${s}"\` };
}
console.log(parseNumber('3.5'), parseNumber(''), parseNumber('3,5'));
// { ok: true, value: 3.5 } { ok: false, error: 'empty' } { ok: false, error: 'not a number: "3,5"' }`,
      py: `
import base64

print(int("42"), float("4.2e3"), int(" 7 "))   # 42 4200.0 7
try:
    int("42px")
except ValueError as e:
    print("ValueError")                        # ValueError
print(int("ff", 16), int("1010", 2), int("0x1f", 0))   # 255 10 31
print(bin(255), hex(255), str(3.5))            # 0b11111111 0xff 3.5

def to_int(s):
    s = s.strip()
    return int(s) if s.lstrip("-").isdigit() else None

print(to_int(" 12 "), to_int("12a"))           # 12 None
print("".join(sorted("listen")), [ord(c) for c in "abc"])   # eilnst [97, 98, 99]
print(base64.b64encode(b"hello").decode())     # aGVsbG8=`,
    }, { file: 'conversions' }),
  },
  // 14 ────────────────────────────────────────────────────────────
  {
    short: 'Practice: palindrome', title: 'Practice — Valid Palindrome with two pointers', tag: 'practice',
    scene: merge(row(['r', 'a', 'c', 'e', 'c', 'a', 'r'], { x: 170, states: { 0: 'ok', 6: 'ok', 1: 'active', 5: 'active' }, ptrs: { lo: 1, hi: 5 }, ptrKind: { lo: 'cdn', hi: 'cache' } }), {
      nodes: [n('in', 430, 70, '"Race car!" → keep letters & digits, lower-case', { kind: 'code', mono: true })], h: 430 }),
    facts: [['two pointers', 'O(n) time, O(1) space'], ['clean + reverse', 'O(n) time, O(n) space'], ['skip', 'non-alphanumeric characters'], ['LeetCode', '#125']],
    body: [
      '**Problem (LeetCode 125):** after removing every character that is not a letter or digit and ignoring case, does the string read the same forwards and backwards? `"A man, a plan, a canal: Panama"` → true.',
      '**Simple way:** clean the string (lower-case, keep `[a-z0-9]`), then compare it with its reverse. Clear, O(n) time, but it builds two new strings: O(n) memory.',
      '**Two pointers:** `lo` from the left, `hi` from the right. Skip characters that are not alphanumeric; compare the two characters case-insensitively; if they differ, it is not a palindrome; otherwise move both inwards. O(n) time and **O(1)** extra memory — the answer interviewers want after the simple one.',
    ],
    code: code3({
      js: `
// Way 1: clean + reverse — O(n) memory
function isPalindromeSimple(s) {
  const clean = s.toLowerCase().replace(/[^a-z0-9]/g, '');
  return clean === [...clean].reverse().join('');
}

// Way 2: two pointers — O(1) memory
const isAlnum = (c) => /[a-z0-9]/i.test(c);
function isPalindrome(s) {
  let lo = 0, hi = s.length - 1;
  while (lo < hi) {
    while (lo < hi && !isAlnum(s[lo])) lo++;
    while (lo < hi && !isAlnum(s[hi])) hi--;
    if (s[lo].toLowerCase() !== s[hi].toLowerCase()) return false;
    lo++; hi--;
  }
  return true;
}
console.log(isPalindrome('A man, a plan, a canal: Panama'), isPalindrome('race a car'), isPalindromeSimple(' '));
// true false true`,
      ts: `
function isPalindrome(s: string): boolean {
  const ok = (c: string) => (c >= 'a' && c <= 'z') || (c >= '0' && c <= '9');
  let lo = 0, hi = s.length - 1;
  while (lo < hi) {
    const a = s[lo].toLowerCase(), b = s[hi].toLowerCase();
    if (!ok(a)) lo++;
    else if (!ok(b)) hi--;
    else if (a !== b) return false;
    else { lo++; hi--; }
  }
  return true;
}
console.log(isPalindrome('No lemon, no melon'));   // true`,
      py: `
def is_palindrome_simple(s):
    clean = [c.lower() for c in s if c.isalnum()]
    return clean == clean[::-1]

def is_palindrome(s):
    lo, hi = 0, len(s) - 1
    while lo < hi:
        if not s[lo].isalnum():
            lo += 1
        elif not s[hi].isalnum():
            hi -= 1
        elif s[lo].lower() != s[hi].lower():
            return False
        else:
            lo, hi = lo + 1, hi - 1
    return True

print(is_palindrome("A man, a plan, a canal: Panama"), is_palindrome("race a car"))   # True False`,
    }, { file: 'palindrome' }),
  },
  // 15 ────────────────────────────────────────────────────────────
  {
    short: 'Practice: transform', title: 'Practice — case conversions: camelCase, snake_case, kebab-case, Title Case', tag: 'practice',
    scene: { nodes: [
      n('w', 150, 210, '["user", "first", "name"]', { kind: 'cell', mono: true, sub: 'split into words first' }),
      n('c', 560, 70, 'userFirstName', { kind: 'code', mono: true }), n('s', 560, 170, 'user_first_name', { kind: 'code', mono: true }),
      n('k', 560, 270, 'user-first-name', { kind: 'code', mono: true }), n('t', 560, 370, 'User First Name', { kind: 'code', mono: true })],
      edges: [e('w', 'c'), e('w', 's'), e('w', 'k'), e('w', 't')], flows: [f('w>c', '', { kind: 'cell', every: 2.6 })], h: 450 },
    facts: [['strategy', 'any case → words → any case'], ['time', 'O(n)'], ['tool', 'split on boundaries + join'], ['used for', 'APIs, CSS, file names, URLs']],
    body: [
      '**Problem:** convert identifiers between styles: API fields come as `snake_case`, JavaScript uses `camelCase`, CSS and URLs use `kebab-case`, headings use `Title Case`.',
      '**Plan:** do not write a converter for every pair. First turn *any* input into a list of lower-case **words** — split on `_`, `-`, spaces, and on the boundary where a lower-case letter is followed by an upper-case one (`userFirst` → `user|First`). Then each output style is one `join`: camel = first word + capitalised rest, snake = join with `_`, kebab = join with `-`, title = capitalise all and join with spaces.',
      'This **normalise → transform** approach (convert to a neutral form first) keeps the code small and is useful far beyond strings.',
    ],
    code: code3({
      js: `
// any style → words
const words = (s) => s
  .replace(/([a-z0-9])([A-Z])/g, '$1 $2')     // camel boundary
  .replace(/([A-Z])([A-Z][a-z])/g, '$1 $2')   // "XMLParser" → "XML Parser"
  .split(/[\\s_\\-]+/)
  .filter(Boolean)
  .map((w) => w.toLowerCase());

const cap = (w) => w[0].toUpperCase() + w.slice(1);
const toCamel = (s) => words(s).map((w, i) => (i ? cap(w) : w)).join('');
const toPascal = (s) => words(s).map(cap).join('');
const toSnake = (s) => words(s).join('_');
const toKebab = (s) => words(s).join('-');
const toTitle = (s) => words(s).map(cap).join(' ');

console.log(toCamel('user_first_name'), toSnake('userFirstName'), toKebab('XMLHttpRequest'), toTitle('hello-big world'), toPascal('to do'));
// userFirstName user_first_name xml-http-request Hello Big World ToDo`,
      ts: `
type Style = 'camel' | 'snake' | 'kebab' | 'title';

function convert(s: string, to: Style): string {
  const ws = s.replace(/([a-z0-9])([A-Z])/g, '$1 $2').split(/[\\s_\\-]+/).filter(Boolean).map((w) => w.toLowerCase());
  const cap = (w: string) => w.charAt(0).toUpperCase() + w.slice(1);
  switch (to) {
    case 'camel': return ws.map((w, i) => (i ? cap(w) : w)).join('');
    case 'snake': return ws.join('_');
    case 'kebab': return ws.join('-');
    case 'title': return ws.map(cap).join(' ');
  }
}
// convert every key of an API object
const keysToCamel = (o: Record<string, unknown>) =>
  Object.fromEntries(Object.entries(o).map(([k, v]) => [convert(k, 'camel'), v]));
console.log(keysToCamel({ first_name: 'Ali', last_login_at: 0 }));   // { firstName: 'Ali', lastLoginAt: 0 }`,
      py: `
import re

def words(s):
    s = re.sub(r"([a-z0-9])([A-Z])", r"\\1 \\2", s)
    s = re.sub(r"([A-Z])([A-Z][a-z])", r"\\1 \\2", s)
    return [w.lower() for w in re.split(r"[\\s_\\-]+", s) if w]

def to_camel(s):
    ws = words(s)
    return ws[0] + "".join(w.capitalize() for w in ws[1:]) if ws else ""

to_snake = lambda s: "_".join(words(s))
to_kebab = lambda s: "-".join(words(s))
to_title = lambda s: " ".join(w.capitalize() for w in words(s))

print(to_camel("user_first_name"), to_snake("userFirstName"), to_kebab("XMLHttpRequest"), to_title("hello-big world"))
# userFirstName user_first_name xml-http-request Hello Big World`,
    }, { file: 'caseConvert' }),
  },
  // 16 ────────────────────────────────────────────────────────────
  {
    short: 'Practice: window', title: 'Practice — Longest substring without repeating characters (sliding window)', tag: 'practice',
    scene: merge(row(['a', 'b', 'c', 'a', 'b', 'c', 'b', 'b'], { x: 140, gap: 80, states: { 1: 'ok', 2: 'ok', 3: 'ok' }, ptrs: { left: 1, right: 3 }, ptrKind: { left: 'cdn', right: 'cache' } }), {
      nodes: [n('m', 450, 70, 'window "bca" · last seen { a:3, b:1, c:2 } · best = 3', { kind: 'cache', mono: true })], h: 430 }),
    facts: [['brute force', 'O(n³) / O(n²)'], ['sliding window', 'O(n) time'], ['memory', 'O(alphabet)'], ['LeetCode', '#3']],
    body: [
      '**Problem (LeetCode 3):** find the length of the longest substring with **no repeated character**. `"abcabcbb"` → 3 (`"abc"`), `"pwwkew"` → 3 (`"wke"`).',
      '**Brute force:** check every substring for duplicates — O(n²) substrings × O(n) check. Too slow for long strings.',
      '**[[sliding-window|Sliding window]]:** keep a window `[left, right]` that never contains a duplicate. Move `right` forward one character at a time. If the new character was already seen *inside the window*, jump `left` to just after its previous position. Remember each character’s last index in a map. Each character enters and leaves the window at most once: **O(n)**. The best window length seen is the answer.',
      'This is the first appearance of a pattern that solves dozens of string problems (minimum window substring, permutation in string, longest repeating replacement). The Logic Building Arsenal has a full lesson on it.',
    ],
    code: code3({
      js: `
function lengthOfLongestSubstring(s) {
  const last = new Map();         // char → last index seen
  let left = 0, best = 0;
  for (let right = 0; right < s.length; right++) {
    const ch = s[right];
    if (last.has(ch) && last.get(ch) >= left) left = last.get(ch) + 1;   // shrink past the duplicate
    last.set(ch, right);
    best = Math.max(best, right - left + 1);
  }
  return best;
}
console.log(lengthOfLongestSubstring('abcabcbb'), lengthOfLongestSubstring('pwwkew'), lengthOfLongestSubstring(''));
// 3 3 0`,
      ts: `
// variant: return the substring itself, using a Set and a shrinking loop
function longestUniqueSubstring(s: string): string {
  const inWindow = new Set<string>();
  let left = 0, bestStart = 0, bestLen = 0;
  for (let right = 0; right < s.length; right++) {
    while (inWindow.has(s[right])) inWindow.delete(s[left++]);   // shrink until unique
    inWindow.add(s[right]);
    if (right - left + 1 > bestLen) { bestLen = right - left + 1; bestStart = left; }
  }
  return s.slice(bestStart, bestStart + bestLen);
}
console.log(longestUniqueSubstring('pwwkew'));   // wke`,
      py: `
def length_of_longest_substring(s):
    last = {}
    left = best = 0
    for right, ch in enumerate(s):
        if last.get(ch, -1) >= left:
            left = last[ch] + 1
        last[ch] = right
        best = max(best, right - left + 1)
    return best

print(length_of_longest_substring("abcabcbb"), length_of_longest_substring("pwwkew"))   # 3 3`,
    }, { file: 'longestUnique' }),
  },
  // 17 ────────────────────────────────────────────────────────────
  {
    short: 'Practice: compress', title: 'Practice — run-length compression ("aaabcc" → "a3bc2")', tag: 'practice',
    scene: merge(row(['a', 'a', 'a', 'b', 'c', 'c'], { x: 170, states: { 0: 'ok', 1: 'ok', 2: 'ok', 3: 'active' }, ptrs: { start: 0, i: 3 }, ptrKind: { start: 'cdn', i: 'cache' } }), {
      nodes: [n('out', 450, 70, 'out = ["a3"] → next run starts at "b"', { kind: 'code', mono: true })], h: 430 }),
    facts: [['pattern', 'group consecutive runs'], ['time', 'O(n)'], ['build output', 'array + join'], ['decode', 'regex or a digit loop']],
    body: [
      '**Problem:** compress runs of the same character: `"aaabcc"` → `"a3bc2"` (a count is written only when the run is longer than 1). Then write the reverse, `decode`.',
      '**Plan:** walk the string, remembering where the current **run** started. When the next character differs (or the string ends), emit the character plus the run length if it is more than 1, and start a new run. Collect pieces in an array and `join` once: O(n).',
      'Grouping **consecutive** equal items is a pattern of its own — Python even has `itertools.groupby` for it. For decoding, read a letter, then read all the digits after it as the count.',
    ],
    code: code3({
      js: `
function compress(s) {
  const out = [];
  let start = 0;
  for (let i = 1; i <= s.length; i++) {
    if (i === s.length || s[i] !== s[start]) {     // the run [start, i) ended
      const len = i - start;
      out.push(s[start] + (len > 1 ? len : ''));
      start = i;
    }
  }
  return out.join('');
}

function decode(s) {
  return s.replace(/(\\D)(\\d*)/g, (_, ch, n) => ch.repeat(n ? Number(n) : 1));
}

// with a regex: (.)\\1* matches a whole run
const compressRe = (s) => s.replace(/(.)\\1*/g, (run, ch) => ch + (run.length > 1 ? run.length : ''));
console.log(compress('aaabcc'), decode('a3bc2'), compressRe('zzzzy'), compress(''));
// a3bc2 aaabcc z4y`,
      ts: `
function compress(s: string): string {
  let out = '';
  for (let i = 0; i < s.length; ) {
    let j = i;
    while (j < s.length && s[j] === s[i]) j++;   // extend the run
    out += s[i] + (j - i > 1 ? String(j - i) : '');
    i = j;
  }
  return out;
}
console.log(compress('aaabcc'));   // a3bc2`,
      py: `
from itertools import groupby
import re

def compress(s):
    return "".join(ch + (str(n) if (n := len(list(g))) > 1 else "") for ch, g in groupby(s))

def decode(s):
    return "".join(ch * int(n or 1) for ch, n in re.findall(r"(\\D)(\\d*)", s))

print(compress("aaabcc"), decode("a3bc2"), compress(""))   # a3bc2 aaabcc`,
    }, { file: 'compress' }),
  },
  // 18 ────────────────────────────────────────────────────────────
  {
    short: 'Unicode pitfalls', title: 'Unicode pitfalls: reversing, length limits, normalisation, case', tag: 'internals',
    scene: { nodes: [
      n('r', 200, 100, '"ab😀".split("").reverse()', { kind: 'code', mono: true, sub: '→ broken emoji', state: 'bad' }),
      n('r2', 200, 300, '[..."ab😀"].reverse()', { kind: 'code', mono: true, sub: '→ "😀ba"', state: 'ok' }),
      n('n', 650, 100, '"é" !== "é"', { kind: 'code', mono: true, sub: 'composed vs decomposed' }),
      n('n2', 650, 300, '.normalize("NFC")', { kind: 'code', mono: true, sub: 'then compare', state: 'ok' })],
      edges: [e('r', 'r2', 'fix'), e('n', 'n2', 'fix')], flows: [], h: 420 },
    facts: [['reverse safely', '[...s] (JS) · s[::-1] (Py, code points)'], ['compare safely', 'normalize("NFC")'], ['limit length', 'by graphemes'], ['case-insensitive', 'casefold / sensitivity']],
    body: [
      'Code that works for English often breaks for real users. **Reversing** with `split("")` cuts emoji into broken halves; `[...s]` keeps code points together (but still splits family emoji and flag pairs — use `Intl.Segmenter` for those).',
      '**Equality:** `"é"` can be one code point (U+00E9) or two (`e` + combining accent U+0301). They look identical but are not equal until you normalise both with `normalize("NFC")`. Do this before comparing, hashing, or storing user input such as usernames.',
      '**Length limits** (“max 280 characters”) should count graphemes, not `length`. **Case:** `toLowerCase` is not enough for case-insensitive comparison in every language — use `casefold()` in Python and `localeCompare(..., { sensitivity: "base" })` in JS.',
    ],
    code: code3({
      js: `
const s = 'ab😀';
console.log(s.split('').reverse().join('') === '😀ba');   // false (broken surrogates)
console.log([...s].reverse().join(''));                   // 😀ba

const a = '\\u00e9', b = 'e\\u0301';
console.log(a === b, a.length, b.length);                  // false 1 2
console.log(a.normalize('NFC') === b.normalize('NFC'));    // true

// remove accents: decompose, then delete the combining marks
const plain = 'Café Crème'.normalize('NFD').replace(/\\p{M}/gu, '');   // 'Cafe Creme'

// grapheme-safe reverse
const seg = new Intl.Segmenter('en', { granularity: 'grapheme' });
const reverseGraphemes = (t) => [...seg.segment(t)].map((x) => x.segment).reverse().join('');
console.log(plain, reverseGraphemes('a👍🏽b'));             // Cafe Creme b👍🏽a`,
      ts: `
// a username normaliser: NFC, trim, case-fold-ish, collapse spaces
function normalizeUsername(raw: string): string {
  return raw.normalize('NFKC').trim().toLocaleLowerCase('en').replace(/\\s+/g, ' ');
}
console.log(normalizeUsername('  ＡＬＩ   Khan '));   // ali khan   (NFKC turns full-width letters into ASCII)`,
      py: `
import unicodedata

s = "ab😀"
print(s[::-1])                                   # 😀ba  (Python slices by code point)

a, b = "\\u00e9", "e\\u0301"
print(a == b, len(a), len(b))                     # False 1 2
nfc = lambda x: unicodedata.normalize("NFC", x)
print(nfc(a) == nfc(b))                           # True

plain = "".join(c for c in unicodedata.normalize("NFD", "Café Crème") if not unicodedata.combining(c))
print(plain, "Straße".casefold() == "STRASSE".casefold())   # Cafe Creme True`,
    }, { file: 'unicodePitfalls' }),
  },
  // 19 ────────────────────────────────────────────────────────────
  {
    short: 'Cost sheet', title: 'The cost sheet: time and memory of every string operation', tag: 'internals',
    scene: { zones: [z('c1', 40, 50, 260, 330, 'O(1)', 'build'), z('cn', 330, 50, 330, 330, 'O(n)', 'cache'), z('cm', 690, 50, 230, 330, 'O(n·m) / O(n log n)', 'net')], nodes: [
      n('a1', 170, 140, 's[i] · at · length', { kind: 'code', mono: true }), n('a2', 170, 270, 'charCodeAt · ord', { kind: 'code', mono: true }),
      n('b1', 495, 110, 'slice · concat · trim · case', { kind: 'code', mono: true }), n('b2', 495, 210, 'split · join · replace', { kind: 'code', mono: true }), n('b3', 495, 310, '=== · reverse · iterate', { kind: 'code', mono: true }),
      n('c1n', 805, 160, 'indexOf · includes (worst)', { kind: 'code', mono: true }), n('c2n', 805, 280, 'sort characters', { kind: 'code', mono: true })], edges: [], flows: [], h: 420 },
    facts: [['every "change"', 'new string: O(n) memory'], ['build in a loop', 'join once'], ['letter counts', '26-slot array: O(1) space'], ['regex', 'usually O(n), beware backtracking']],
    body: [
      `<table class="t"><tr><th>Operation</th><th>JavaScript</th><th>Python</th><th>Time</th><th>Extra memory</th></tr>
<tr><td>Length, read a character</td><td><code>s.length</code>, <code>s[i]</code></td><td><code>len(s)</code>, <code>s[i]</code></td><td>O(1)</td><td>O(1)</td></tr>
<tr><td>Slice a part</td><td><code>slice(a, b)</code></td><td><code>s[a:b]</code></td><td>O(b − a)</td><td>O(b − a)</td></tr>
<tr><td>Concatenate</td><td><code>a + b</code>, template</td><td><code>a + b</code>, f-string</td><td>O(n + m)</td><td>O(n + m)</td></tr>
<tr><td>Build from k pieces</td><td><code>parts.join("")</code></td><td><code>"".join(parts)</code></td><td>O(total)</td><td>O(total)</td></tr>
<tr><td>Search a substring</td><td><code>indexOf</code>, <code>includes</code></td><td><code>in</code>, <code>find</code></td><td>O(n·m) worst</td><td>O(1)</td></tr>
<tr><td>Starts / ends with</td><td><code>startsWith</code></td><td><code>startswith</code></td><td>O(m)</td><td>O(1)</td></tr>
<tr><td>Case, trim, pad, replace</td><td>methods</td><td>methods</td><td>O(n)</td><td>O(n)</td></tr>
<tr><td>Split / join</td><td><code>split</code> / <code>join</code></td><td><code>split</code> / <code>join</code></td><td>O(n)</td><td>O(n)</td></tr>
<tr><td>Compare</td><td><code>===</code>, <code>localeCompare</code></td><td><code>==</code>, <code>&lt;</code></td><td>O(n)</td><td>O(1)</td></tr>
<tr><td>Reverse</td><td><code>[...s].reverse().join("")</code></td><td><code>s[::-1]</code></td><td>O(n)</td><td>O(n)</td></tr>
<tr><td>Sort characters</td><td><code>[...s].sort().join("")</code></td><td><code>"".join(sorted(s))</code></td><td>O(n log n)</td><td>O(n)</td></tr>
<tr><td>Count characters</td><td>Map / 26-array</td><td><code>Counter</code></td><td>O(n)</td><td>O(k)</td></tr></table>`,
      'Two habits fix most string performance bugs: **build once** (collect pieces, `join` at the end), and **work with indexes** instead of slicing inside loops. For letter-only problems, a 26-slot counter array beats a hash map.',
      'Next: the **Practice** tab has 15 classic string problems with a test runner and solutions in all three languages.',
    ],
    code: code3({
      js: `
// O(n²) vs O(n): checking "is s a prefix-repeat?" by slicing inside a loop vs comparing indexes
const n = 5;
const s = 'ab'.repeat(n);

let slow = true;
for (let i = 2; i < s.length; i += 2) if (s.slice(i, i + 2) !== s.slice(0, 2)) slow = false;   // a new string per step

let fast = true;
for (let i = 2; i < s.length; i++) if (s[i] !== s[i % 2]) { fast = false; break; }            // no allocations
console.log(slow, fast);   // true true`,
      ts: `
// 26-slot counter: fixed memory, no hashing
function counts(s: string): Uint16Array {
  const c = new Uint16Array(26);
  for (let i = 0; i < s.length; i++) {
    const k = s.charCodeAt(i) - 97;
    if (k >= 0 && k < 26) c[k]++;
  }
  return c;
}
console.log(counts('hello')[11]);   // 2  (the letter l)`,
      py: `
# build once with join
pieces = [str(i) for i in range(5)]
s = ",".join(pieces)           # O(total)

# counting with a fixed array vs Counter
from collections import Counter
fixed = [0] * 26
for ch in "hello":
    fixed[ord(ch) - 97] += 1
print(s, fixed[11], Counter("hello")["l"])   # 0,1,2,3,4 2 2`,
    }, { file: 'costStrings' }),
  },
];
