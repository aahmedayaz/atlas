import { steps1 } from './strings/part1.js';
import { steps2 } from './strings/part2.js';
import practice from '../../practice/strings.js';

export default {
  id: 'string-manipulation',
  title: 'String Manipulation: text from characters to Unicode',
  level: 'Beginner → Advanced',
  minutes: 100,
  tags: ['Strings', 'Unicode', 'Regex', 'Two pointers', 'Sliding window', 'JavaScript', 'TypeScript', 'Python'],
  summary: 'Everything you do with text in JavaScript, TypeScript and Python: creating strings, characters and Unicode (why "😀".length is 2), immutability and building strings efficiently, slicing, searching, case/trim/pad, split/join, replace, iterating characters, comparing and sorting, formatting, regular expressions, conversions, Unicode pitfalls — plus palindrome, case-conversion, sliding-window and compression problems.',
  learn: [
    'What a string is, every way to write one, and why strings are immutable',
    'Code points, UTF-16, UTF-8 and graphemes — and what `length` really counts',
    'Building strings efficiently (join once) and slicing without surprises',
    'Searching, case, trimming, padding, split/join and replace (first vs all)',
    'Iterating characters, letter arithmetic and 26-slot counters',
    'Comparing and sorting strings for humans (locale, natural sort, normalisation)',
    'Formatting numbers and dates, regular expressions and safe conversions',
    'Two pointers, sliding window and run grouping through classic problems',
  ],
  steps: [...steps1, ...steps2],
  practice,
  interview: [
    { lvl: 'J', q: 'Why are strings immutable, and what does that mean for performance?', a: ['Immutable strings can be shared safely, used as hash keys and interned without copying. The cost is that every “change” creates a new string: editing one character is O(n). Build long strings by collecting pieces and joining once (Python `"".join`, JS array `join`; modern JS engines also optimise `+=` with ropes).'] },
    { lvl: 'J', q: 'Why does `"😀".length` return 2 in JavaScript?', a: ['JS strings are sequences of UTF-16 code units. Code points above U+FFFF are stored as two units (a surrogate pair), and `length` counts units. `[...s]` iterates code points; `Intl.Segmenter` counts user-visible graphemes. Python’s `len` counts code points.'] },
    { lvl: 'J', q: '`"a-b-c".replace("-", "+")` — what is the result?', a: ['`"a+b-c"`: a string pattern replaces only the first match in JavaScript. Use `replaceAll` or `/-/g`. Python’s `replace` replaces all occurrences by default.'] },
    { lvl: 'M', q: 'How do you check if two strings are anagrams, and what are the trade-offs?', a: ['Sort both and compare: O(n log n), simple. Count characters: O(n) with a 26-slot array for lowercase English letters (O(1) space) or a hash map for any alphabet (O(k) space). Check lengths first. For Unicode, normalise and decide whether case matters.'] },
    { lvl: 'M', q: 'Explain the sliding window technique on “longest substring without repeating characters”.', a: ['Keep a window [left, right] that satisfies the rule (no duplicates). Extend right one step at a time; when the new character breaks the rule, move left past its previous occurrence (stored in a map). Each index enters and leaves the window once, so O(n) instead of checking all O(n²) substrings.'] },
    { lvl: 'M', q: 'How would you safely compare user-entered names?', a: ['Normalise Unicode (NFC or NFKC), trim, collapse internal whitespace, and compare case-insensitively with locale-aware tools (`localeCompare(..., { sensitivity: "base" })` or Python `casefold`). Decide whether accents matter; if not, strip combining marks after NFD.'] },
    { lvl: 'S', q: 'What is catastrophic backtracking in regular expressions?', a: ['Backtracking regex engines try every way to split the input among nested quantifiers. Patterns like `(a+)+$` on `"aaaa…!"` explore exponentially many splits, freezing the process (ReDoS). Avoid nested/overlapping quantifiers, anchor patterns, limit input length, or use a linear-time engine (RE2).'] },
    { lvl: 'S', q: 'Implement substring search faster than O(n·m).', a: ['KMP precomputes for the pattern the longest proper prefix that is also a suffix (LPS) for each position; on a mismatch the pattern pointer falls back via LPS instead of restarting, so the text pointer never moves backwards: O(n + m). Rabin–Karp uses a rolling hash to compare windows in O(1) average.'] },
  ],
  history: {
    intro: 'Text in computers went from 7-bit English to every script on Earth plus emoji.',
    timeline: [
      { yr: '1963', title: 'ASCII', text: '128 characters: English letters, digits, punctuation and control codes, in 7 bits.' },
      { yr: '1980s', title: 'Code pages', text: 'Each region extends ASCII differently (Latin-1, Windows-1252, Shift-JIS…); the same byte means different letters — “mojibake”.' },
      { yr: '1991', title: 'Unicode 1.0', text: 'One number for every character in every script. Initially 16 bits — which is why Java and JavaScript strings are UTF-16.' },
      { yr: '1992', title: 'UTF-8', text: 'Ken Thompson and Rob Pike design UTF-8: ASCII-compatible, variable width. It now encodes about 98% of the web.', c: 'g' },
      { yr: '1996', title: 'Surrogates', text: 'Unicode grows past 65,536 characters; UTF-16 adds surrogate pairs — the reason `"😀".length` is 2.' },
      { yr: '2008', title: 'Python 3', text: 'Python 3 makes `str` Unicode and `bytes` a separate type, ending a decade of encoding bugs.' },
      { yr: '2010s', title: 'Emoji', text: 'Emoji enter Unicode (2010); ZWJ sequences and skin tones make one visible symbol out of several code points.' },
      { yr: '2015–2024', title: 'Modern JS strings', text: 'Template literals and `codePointAt` (ES2015), `padStart` (2017), `trimStart` and `matchAll` (2019–2020), `replaceAll` (2021), `at` (2022), `Intl.Segmenter` (2020–2024 widely available), `isWellFormed` (2023).', c: 'g' },
    ],
    alts: { cols: ['Need', 'Use', 'Avoid'], rows: [
      ['Simple contains / prefix', '`includes`, `startsWith`, `in`', 'a regex'],
      ['Patterns, validation, extraction', 'regex (anchored, simple)', 'nested quantifiers on user input'],
      ['Build long text', 'array/list + `join`', '`+=` in Python loops'],
      ['Human sorting', '`Intl.Collator`, `casefold`', '`<` on display names'],
      ['Count visible characters', '`Intl.Segmenter`', '`length` on emoji text'],
      ['Parse CSV / HTML / URLs', 'a real parser / `URL`', '`split` or regex alone'],
    ] },
  },
  quiz: [
    { q: '`"😀".length` in JavaScript?', o: ['1', '2', '4', 'undefined'], a: 1, why: 'Two UTF-16 code units (a surrogate pair).' },
    { q: '`"a-b-c".replace("-", "+")` in JS?', o: ['"a+b+c"', '"a+b-c"', '"a-b+c"', 'error'], a: 1, why: 'A string pattern replaces only the first match.' },
    { q: '`"Z" < "a"` is…', o: ['true', 'false', 'error', 'depends on locale'], a: 0, why: 'Compared by code unit: 90 < 97.' },
    { q: 'Python `"one  two".split(" ")`?', o: ["['one', 'two']", "['one', '', 'two']", "['one two']", 'error'], a: 1, why: 'An explicit separator keeps the empty string between two spaces; `split()` with no argument would not.' },
    { q: 'Most efficient way to build a long string from 100,000 pieces in Python?', o: ['`s += piece` in a loop', '`"".join(pieces)`', '`s = s + piece`', '`print` each piece'], a: 1, why: 'join computes the size once and copies each piece once.' },
    { q: '`Number("")` in JavaScript?', o: ['NaN', '0', 'undefined', 'error'], a: 1, why: 'An empty (or whitespace-only) string converts to 0 — validate first.' },
    { q: 'Time of “longest substring without repeating characters” with a sliding window?', o: ['O(n³)', 'O(n²)', 'O(n log n)', 'O(n)'], a: 3, why: 'Each character enters and leaves the window at most once.' },
    { q: 'Two strings look like "é" but `a === b` is false. Fix?', o: ['trim()', 'toLowerCase()', 'normalize("NFC") both', 'encodeURI both'], a: 2, why: 'One is precomposed, the other e + combining accent; normalisation makes them identical.' },
  ],
  cheat: `<h3>Read</h3><pre>s.length · s[i] · s.at(-1) · s.slice(a, b)        py: len(s) · s[i] · s[-1] · s[a:b] · s[::-1]</pre>
  <h3>Search</h3><p><code>indexOf includes startsWith endsWith match matchAll</code> · py <code>in find index count startswith re.*</code></p>
  <h3>Transform (new string)</h3><p><code>toUpperCase toLowerCase trim padStart repeat replace replaceAll split join normalize</code> · py <code>upper lower casefold strip zfill replace split join translate</code></p>
  <h3>Costs</h3><table class="t"><tr><td>s[i], length</td><td>O(1)</td></tr><tr><td>slice / concat / replace / split / join</td><td>O(n)</td></tr><tr><td>indexOf / includes</td><td>O(n·m) worst</td></tr><tr><td>sort characters</td><td>O(n log n)</td></tr></table>
  <h3>Traps</h3><ul><li><code>replace("x","y")</code> replaces the first only (JS)</li><li><code>"😀".length === 2</code>; never <code>split("")</code> user text</li><li><code>Number("") === 0</code>; always <code>parseInt(s, 10)</code></li><li><code>"Z" < "a"</code>; use <code>localeCompare</code> / <code>Intl.Collator</code></li><li>Python <code>+=</code> in loops → use <code>join</code></li><li>Nested regex quantifiers → ReDoS</li></ul>
  <h3>Patterns</h3><p>two pointers (palindrome) · sliding window (longest unique) · 26-slot counts (anagrams) · stack (brackets) · group runs (compression) · normalise → transform (case conversion)</p>`,
};
