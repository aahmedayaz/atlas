import { steps } from './booleans/steps.js';
import practice from '../../practice/booleans.js';

export default {
  id: 'boolean-manipulation',
  title: 'Boolean Manipulation: logic, truthiness and conditions',
  level: 'Beginner → Intermediate',
  minutes: 60,
  tags: ['Booleans', 'Logic', 'Truthy', 'Short-circuit', 'De Morgan', 'JavaScript', 'TypeScript', 'Python'],
  summary: 'True and false in JavaScript, TypeScript and Python: where booleans come from, === vs == and is vs ==, truthy and falsy values in each language, AND/OR/NOT with truth tables and precedence, short-circuit evaluation for guards and defaults (|| vs ??), De Morgan’s laws, clean conditionals and lookup tables, booleans in collections, parsing "false" safely, memory and branch prediction — plus rule-to-expression problems.',
  learn: [
    'Where booleans come from and how to name them',
    '=== vs == in JS, == vs is in Python, chained comparisons',
    'The exact truthy/falsy rules of each language (empty array!)',
    'AND, OR, NOT, XOR, truth tables and operator precedence',
    'Short-circuiting: guards, defaults, || vs ?? and logical assignment',
    'De Morgan’s laws, guard clauses and simplifying conditions',
    'if/else, ternary, switch/match and lookup tables',
    'Booleans in arrays, parsing "false" from text, and bitsets for memory',
  ],
  steps,
  practice,
  interview: [
    { lvl: 'J', q: 'List the falsy values in JavaScript and Python.', a: ['JavaScript: `false`, `0`, `-0`, `0n`, `""`, `null`, `undefined`, `NaN` (plus the legacy `document.all` in browsers). Everything else, including `[]`, `{}` and `"false"`, is truthy. Python: `False`, `None`, numeric zeros and every empty container (`""`, `[]`, `()`, `{}`, `set()`, `range(0)`), plus objects whose `__bool__` returns False or `__len__` returns 0.'] },
    { lvl: 'J', q: 'Why use `===` instead of `==` in JavaScript?', a: ['`==` converts types before comparing, with surprising results (`0 == ""`, `"1" == 1`, `[] == false` are all true). `===` compares without conversion, so bugs are visible. The one common exception is `x == null` to test for null or undefined.'] },
    { lvl: 'J', q: 'What does `a || b` return?', a: ['`a` if `a` is truthy, otherwise `b` — the operand itself, not necessarily a boolean. `b` is not evaluated when `a` is truthy (short-circuit). `a && b` returns `a` if falsy, else `b`. Python’s `or`/`and` behave the same way.'] },
    { lvl: 'M', q: 'When is `??` better than `||`?', a: ['When `0`, `""` or `false` are valid values. `count || 10` replaces 0 with 10; `count ?? 10` only replaces null/undefined. Use `??` for defaults of optional settings, `||` only when every falsy value should fall back.'] },
    { lvl: 'M', q: 'Rewrite `if (!(user && user.isActive && !user.isBanned)) return;` more readably.', a: ['By De Morgan: `if (!user || !user.isActive || user.isBanned) return;` — a guard clause listing each reason to stop. Even better, name the condition: `const canProceed = user?.isActive && !user.isBanned; if (!canProceed) return;`.'] },
    { lvl: 'M', q: 'Why is `Boolean("false")` true, and how do you parse booleans from config?', a: ['Any non-empty string is truthy. Parse explicitly: normalise case and whitespace, map a fixed set (`true/1/yes/on`, `false/0/no/off`) and treat anything else as invalid (error or explicit default), so a typo in an env var does not silently enable a feature.'] },
    { lvl: 'S', q: 'How would you store 10⁸ boolean flags (e.g. a prime sieve) efficiently?', a: ['Not as an array of booleans (pointers: hundreds of MB). Use a byte array (`Uint8Array`/`bytearray`, 100 MB) or a bitset (12.5 MB) with `word[i >> 5] & (1 << (i & 31))`. Skip even numbers to halve it again.'] },
  ],
  history: {
    intro: 'Boolean logic predates computers by a century — and then became the foundation of every chip.',
    timeline: [
      { yr: '1847–1854', title: 'George Boole', text: '“The Laws of Thought” treats logic as algebra with two values.' },
      { yr: '1860s', title: 'De Morgan', text: 'Augustus De Morgan formalises the laws for negating AND and OR.' },
      { yr: '1937', title: 'Shannon', text: 'Claude Shannon’s master’s thesis shows Boolean algebra can design switching circuits — the basis of digital logic.', c: 'g' },
      { yr: '1958–1972', title: 'Booleans in languages', text: 'ALGOL has a boolean type; C (1972) uses integers (0 false, non-zero true) — the origin of “truthiness”.' },
      { yr: '1995', title: 'JavaScript', text: 'JS inherits C-style truthiness plus loose `==` coercion, later regretted; `===` is the fix.' },
      { yr: '2002', title: 'Python bool', text: 'Python 2.3 adds `True`/`False` as a subclass of int (PEP 285).' },
      { yr: '2020–2021', title: '?? and logical assignment', text: 'ES2020 adds `??` and `?.`; ES2021 adds `&&=`, `||=`, `??=`.', c: 'g' },
    ],
    alts: { cols: ['Need', 'Use', 'Avoid'], rows: [
      ['Default for optional value', '`??` (JS), `x if x is not None else d` (Py)', '`||` / `or` when 0 or "" are valid'],
      ['Many cases on one value', 'lookup table, switch/match', 'long if/else chains'],
      ['Several conditions', 'named booleans + guard clauses', 'deep nesting'],
      ['Many flags', 'bitset / byte array / Set of ids', 'huge arrays of booleans'],
      ['Flag from text', 'explicit parser', '`Boolean(text)` / `bool(text)`'],
    ] },
  },
  quiz: [
    { q: 'Which is truthy in JavaScript?', o: ['0', '""', '[]', 'NaN'], a: 2, why: 'Every object, including an empty array, is truthy in JS.' },
    { q: 'Which is falsy in Python?', o: ['"0"', '[0]', '[]', '" "'], a: 2, why: 'Empty containers are falsy in Python.' },
    { q: '`0 || "x"` and `0 ?? "x"` are…', o: ['"x" and "x"', '"x" and 0', '0 and "x"', '0 and 0'], a: 1, why: '`||` falls through on any falsy value; `??` only on null/undefined.' },
    { q: 'By De Morgan, `!(a || b)` equals…', o: ['!a || !b', '!a && !b', 'a && b', '!a && b'], a: 1, why: 'Flip each part and swap OR → AND.' },
    { q: 'In JavaScript, `1 < 10 < 5` is…', o: ['false', 'true', 'error', 'NaN'], a: 1, why: '`(1 < 10)` is true, and `true < 5` is `1 < 5`.' },
    { q: '`[].every(x => x > 0)` returns…', o: ['true', 'false', 'undefined', 'error'], a: 0, why: 'Vacuous truth: no element breaks the rule.' },
    { q: 'Python `True + True`?', o: ['True', '2', 'TypeError', '"TrueTrue"'], a: 1, why: 'bool is a subclass of int; True is 1.' },
  ],
  cheat: `<h3>Falsy</h3><table class="t"><tr><td>JS</td><td><code>false 0 -0 0n "" null undefined NaN</code></td></tr><tr><td>Python</td><td><code>False None 0 0.0 "" [] () {} set() range(0)</code></td></tr></table>
  <h3>Operators</h3><p><code>&& || ! ??</code> · py <code>and or not</code> · precedence: NOT > AND > OR · XOR: <code>a !== b</code></p>
  <h3>Short-circuit values</h3><p><code>a && b</code> → a if falsy else b · <code>a || b</code> → a if truthy else b · <code>a ?? b</code> → b only if a is null/undefined</p>
  <h3>De Morgan</h3><p><code>!(a && b) = !a || !b</code> · <code>!(a || b) = !a && !b</code> · <code>!(x < y) = x >= y</code></p>
  <h3>Collections</h3><p><code>some / every</code> · <code>any / all</code> · <code>filter(Boolean)</code> · <code>sum(flags)</code> · empty: some=false, every=true</p>
  <h3>Traps</h3><ul><li><code>==</code> coercion; use <code>===</code></li><li>JS <code>1 < x < 5</code>; write <code>x > 1 && x < 5</code></li><li><code>Boolean("false") === true</code></li><li><code>[]</code> truthy in JS, falsy in Python</li><li><code>||</code> defaults erase valid 0 and ""</li></ul>`,
};
