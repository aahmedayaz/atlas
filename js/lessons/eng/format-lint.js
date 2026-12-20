import { n, e, f, z, note } from './node/parts.js';

// ---------------------------------------------------------------- scenes
const twoJobs = (hot) => ({
  zones: [z('zf', 40, 50, 430, 400, 'Formatter: how the code LOOKS', 'paint'), z('zl', 530, 50, 430, 400, 'Linter: whether the code is RIGHT', 'search')],
  nodes: [
    n('f1', 255, 120, 'spaces, tabs, line breaks', { kind: 'paint', icon: false, w: 330, state: hot === 'f' ? 'active' : '' }),
    n('f2', 255, 200, 'quotes, semicolons, commas', { kind: 'paint', icon: false, w: 330 }),
    n('f3', 255, 280, 'wrapping at 80 columns', { kind: 'paint', icon: false, w: 330 }),
    n('f4', 255, 380, 'Prettier · Oxfmt · Biome format', { kind: 'build', w: 330, state: 'ok' }),
    n('l1', 745, 120, 'unused variables, dead code', { kind: 'search', icon: false, w: 330, state: hot === 'l' ? 'active' : '' }),
    n('l2', 745, 200, 'x === NaN, duplicate keys', { kind: 'search', icon: false, w: 330 }),
    n('l3', 745, 280, 'React hook rules, unsafe any', { kind: 'search', icon: false, w: 330 }),
    n('l4', 745, 380, 'ESLint · Oxlint · Biome lint', { kind: 'build', w: 330, state: 'ok' }),
  ],
  h: 480,
});

const pipe = (kind) => {
  const fmt = kind === 'fmt';
  return {
    nodes: [
      n('src', 110, 110, fmt ? 'messy.js' : 'bugs.js', { kind: 'file', sub: 'your text' }),
      n('parse', 330, 110, 'Parser', { kind: 'code', sub: 'text → tokens → tree' }),
      n('ast', 560, 110, 'AST', { kind: 'tree', sub: fmt ? 'original spacing is gone' : 'every node + its scope' }),
      ...(fmt ? [
        n('print', 560, 290, 'Printer', { kind: 'paint', sub: 'fits each line in 80 columns', w: 260, state: 'active' }),
        n('out', 860, 290, 'formatted.js', { kind: 'file', sub: 'one canonical layout', state: 'ok' }),
        note('nt', 330, 410, 'It does not edit your code — it throws your layout away and prints the tree again.', { w: 420 }),
      ] : [
        n('scope', 860, 110, 'Scope analysis', { kind: 'search', sub: 'who declares / reads what' }),
        n('rules', 560, 290, 'Rules (visitors)', { kind: 'search', sub: 'no-dupe-keys · use-isnan · …', w: 280, state: 'active' }),
        n('rep', 860, 290, 'Report + fixes', { kind: 'warn', sub: 'file:line · rule · message', state: 'bad' }),
        note('nt', 330, 410, 'Each rule walks the tree and complains about one specific pattern. Some rules can auto-fix.', { w: 420 }),
      ]),
    ],
    edges: fmt ? [e('src', 'parse', ''), e('parse', 'ast', ''), e('ast', 'print', ''), e('print', 'out', '')]
      : [e('src', 'parse', ''), e('parse', 'ast', ''), e('ast', 'scope', ''), e('ast', 'rules', ''), e('scope', 'rules', '', { bend: 20 }), e('rules', 'rep', '')],
    flows: [f('parse>ast', 'tree', { kind: 'tree', every: 2.4 }), f(fmt ? 'print>out' : 'rules>rep', fmt ? 'text' : 'issue', { kind: fmt ? 'paint' : 'bad', every: 2.4, delay: 1.2 })],
    h: 470,
  };
};

const editor = (hot) => ({
  zones: [z('zr', 380, 40, 580, 430, 'Your project (in git)', 'git')],
  nodes: [
    n('ed', 150, 120, 'VS Code', { kind: 'code', sub: 'you press Ctrl+S', state: hot === 'ed' ? 'active' : '' }),
    n('ext', 150, 280, 'Prettier extension', { kind: 'paint', sub: 'only a TRIGGER / bridge', w: 230, state: hot === 'ext' ? 'active' : '' }),
    n('pkg', 560, 140, 'node_modules/prettier', { kind: 'build', sub: 'the ENGINE · exact version', w: 260, state: hot === 'pkg' ? 'active' : '' }),
    n('cfg', 820, 140, '.prettierrc', { kind: 'file', sub: 'the RULES', w: 180 }),
    n('ci', 560, 300, 'npm run format:check', { kind: 'cli', sub: 'terminal · pre-commit · CI', w: 260 }),
    n('team', 820, 300, 'Teammates & CI', { kind: 'user', sub: 'same engine, same rules', w: 200 }),
    note('nb', 670, 420, 'No local Prettier? the extension falls back to its bundled copy (risky: versions drift).', { w: 520 }),
  ],
  edges: [e('ed', 'ext', 'on save'), e('ext', 'pkg', 'loads local copy'), e('pkg', 'cfg', 'reads', { dir: 'none', style: 'dashed' }), e('ci', 'pkg', 'runs'), e('team', 'ci', '', { dir: 'none', style: 'dashed' })],
  flows: [f('ed>ext', 'save', { kind: 'code', every: 2.6 }), f('ext>pkg', 'format', { kind: 'paint', every: 2.6, delay: 0.9 })],
  h: 500,
});

const gates = (hot) => {
  const S = (id) => (hot === id ? 'active' : '');
  return {
    nodes: [
      n('g1', 130, 200, 'Editor', { kind: 'code', sub: 'format on save\nsquiggles as you type', h: 76, state: S('g1') }),
      n('g2', 390, 200, 'pre-commit', { kind: 'git', sub: 'husky + lint-staged\nstaged files only', h: 76, state: S('g2') }),
      n('g3', 650, 200, 'CI', { kind: 'build', sub: 'format --check\nlint --max-warnings 0', h: 76, state: S('g3') }),
      n('g4', 890, 200, 'main', { kind: 'git', sub: 'always clean', state: 'ok' }),
      note('gn', 390, 360, 'Editor = fast feedback (optional, per person). CI = the rule (cannot be skipped).', { w: 520 }),
    ],
    edges: [e('g1', 'g2', 'git commit'), e('g2', 'g3', 'git push'), e('g3', 'g4', 'merge')],
    flows: [f('g1>g2', 'change', { kind: 'code', every: 3 }), f('g2>g3', 'change', { kind: 'code', every: 3, delay: 1 }), f('g3>g4', 'change', { kind: 'code', every: 3, delay: 2 })],
    h: 420,
  };
};

// measured on Excalidraw: 746 TS/TSX files, 256,305 lines, 2 vCPU, cold runs, median of 3
const BENCH = {
  fmt: [['Prettier 3.10', 16881, 'paint'], ['Biome 2.6 format', 649, 'build'], ['Oxfmt 0.83', 256, 'bolt']],
  lint: [['ESLint 10 (js+ts recommended)', 18253, 'search'], ['Biome 2.6 lint', 1247, 'build'], ['Oxlint 1.98', 153, 'bolt']],
  both: [['ESLint + Prettier', 36719, 'warn'], ['Biome check', 1679, 'build'], ['Oxlint + Oxfmt', 442, 'bolt']],
};
const bars = (group, title) => {
  const rows = BENCH[group], max = rows[0][1];
  return {
    nodes: [
      note('bt', 500, 70, title, { w: 640 }),
      ...rows.flatMap(([label, ms, kind], i) => {
        const w = Math.max(64, Math.round((640 * ms) / max));
        const secs = ms >= 10000 ? (ms / 1000).toFixed(1) + ' s' : ms >= 1000 ? (ms / 1000).toFixed(2) + ' s' : ms + ' ms';
        return [
          n(`bl${i}`, 150, 160 + i * 110, label, { kind, icon: false, w: 250, h: 44 }),
          n(`bb${i}`, 300 + w / 2, 160 + i * 110, i === 0 ? secs : `${secs} · ${Math.round(max / ms)}× faster`, { kind, icon: false, mono: true, w: Math.max(w, 200), h: 44, state: i === rows.length - 1 ? 'ok' : i === 0 ? 'warn' : '' }),
        ];
      }),
    ],
    h: 500,
  };
};

const oneBinary = (name, parts, hot) => ({
  zones: [z('zb', 60, 60, 880, 380, name, 'build')],
  nodes: parts.map(([id, label, sub, kind], i) => n(id, 220 + (i % 3) * 280, 150 + Math.floor(i / 3) * 170, label, { kind, sub, w: 240, h: 66, state: hot === id ? 'active' : '' })),
  h: 470,
});

const decision = {
  nodes: [
    n('q', 500, 70, 'What do you need?', { kind: 'search', w: 280 }),
    n('a', 180, 220, 'Fastest possible', { kind: 'bolt', sub: 'Oxlint + Oxfmt\n0.44 s here', w: 250, h: 70, state: 'ok' }),
    n('b', 500, 220, 'One tool, one config', { kind: 'build', sub: 'Biome\n1.7 s here', w: 250, h: 70, state: 'ok' }),
    n('c', 820, 220, 'Every ESLint plugin', { kind: 'search', sub: 'ESLint + Prettier\n(36.7 s here)', w: 250, h: 70 }),
    n('d', 500, 380, 'Big existing ESLint setup?', { kind: 'git', sub: 'Oxlint first + ESLint for the rest\n(eslint-plugin-oxlint turns off duplicates)', w: 420, h: 70 }),
  ],
  edges: [e('q', 'a', ''), e('q', 'b', ''), e('q', 'c', ''), e('c', 'd', 'speed it up', { style: 'dashed' })],
  h: 460,
};

export default {
  id: 'format-lint',
  title: 'Formatters vs linters: Prettier, ESLint, Biome, Oxlint — and the fastest setup',
  level: 'Beginner → Intermediate',
  minutes: 40,
  tags: ['Tooling', 'Prettier', 'ESLint', 'Biome', 'Oxlint', 'Oxfmt', 'VS Code', 'CI'],
  summary: 'Two tools that people constantly mix up. A formatter decides how code looks; a linter decides whether it is likely to be wrong. Learn what each does internally, why they are separate tools, how to set up Prettier and ESLint (configs, commands, VS Code, pre-commit, CI), why you install the Prettier extension even though Prettier is in package.json, and how the Rust tools Biome, Oxlint and Oxfmt change the picture — with a real benchmark on a 256,000-line codebase and a clear answer for the fastest setup.',
  learn: [
    'What a formatter does (parse → reprint) and what a linter does (parse → rules)',
    'Why formatting and linting are separate tools — and what happens when they overlap',
    'Prettier and ESLint 10: install, config files, every command you need',
    'Why the VS Code extension AND the npm package — who does what',
    'Enforcing it: format on save, pre-commit hooks and CI',
    'Biome, Oxlint and Oxfmt — measured: 36.7 s vs 1.7 s vs 0.44 s',
  ],
  steps: [
    {
      short: 'Two different jobs', title: 'Two different jobs: how code looks vs whether code is right', tag: 'concept',
      scene: twoJobs(),
      facts: [['formatter', 'layout only — never changes behaviour'], ['linter', 'finds likely bugs and bad patterns'], ['formatter output', 'one canonical style, few options'], ['linter output', 'a list of problems, some auto-fixable']],
      body: [
        'A **[[formatter]]** answers “how should this code *look*?” — indentation, spaces, quotes, semicolons, where long lines break. It changes only layout; the program behaves exactly the same afterwards.',
        'A **[[linter]]** answers “is this code *likely to be wrong*?” — an unused variable, `x === NaN` (always false), a duplicate object key, a React hook called inside an `if`, unreachable code. It reports problems and can automatically fix some of them.',
        'Most teams use one of each: **Prettier** (formatter) + **ESLint** (linter) is the classic pair. Newer Rust tools do the same jobs much faster: **Oxfmt** and **Oxlint**, or **Biome**, which does both in one program.',
      ],
      code: { file: 'two-files.txt', lang: 'out', src: `
// messy.js — correct code, ugly layout  → a FORMATTER problem
const user={name:'Ada',age:36,  roles:["admin","dev"]}
function greet( u ){
if(u.age>18){return "Hello, "+u.name}
  else { return 'Hi '+u.name }
}

// bugs.js — neat layout, broken logic   → a LINTER problem
const config = { port: 3000, host: "localhost", port: 8080 };
if (value === NaN) return "not a number";` },
      interview: '“What is the difference between a linter and a formatter?” → a formatter rewrites layout deterministically and never changes behaviour; a linter statically analyses code against rules to catch bugs and risky patterns, and can fix some of them.',
    },
    {
      short: 'How a formatter works', title: 'A formatter throws your layout away and prints the code again', tag: 'internals',
      scene: pipe('fmt'),
      facts: [['step 1', 'parse into an AST (whitespace is not kept)'], ['step 2', 'print the tree, fitting lines into printWidth'], ['same input tree', '→ always the same output'], ['idempotent', 'formatting twice = formatting once']],
      body: [
        'Prettier does not “fix spacing here and there”. It **parses** your file into an [[ast]] — a tree that has no memory of your spaces or line breaks — and then **prints** that tree from scratch, choosing line breaks so each line fits in `printWidth` (80 by default).',
        'That is why the output is identical no matter how the input was laid out, and why running it twice changes nothing the second time. It also explains the few things it does keep: comments, blank lines between statements, and some choices like the line break after `{` in an object literal.',
        'Because it reprints everything, a formatter needs very few options. Prettier deliberately has only a handful (`printWidth`, `semi`, `singleQuote`, `trailingComma`, `tabWidth`…) — fewer options means fewer debates.',
      ],
      code: { file: 'terminal', lang: 'out', src: `
$ npx prettier messy.js
const user = { name: "Ada", age: 36, roles: ["admin", "dev"] };
function greet(u) {
  if (u.age > 18) {
    return "Hello, " + u.name;
  } else {
    return "Hi " + u.name;
  }
}
console.log(greet(user));`, hl: [2, 3, 4] },
    },
    {
      short: 'How a linter works', title: 'A linter walks the tree with hundreds of small rules', tag: 'internals',
      scene: pipe('lint'),
      facts: [['each rule', 'looks for one pattern (a visitor)'], ['scope analysis', 'knows where every variable is declared and used'], ['severity', 'off · warn · error, per rule'], ['--fix', 'applies safe automatic fixes']],
      body: [
        'ESLint also parses your code into an AST, then adds **scope analysis**: which variables are declared where, and which are read. Each **rule** is a small program that visits certain node types and reports a problem — `no-dupe-keys` looks at object literals, `use-isnan` at comparisons, `no-unused-vars` at the scope information.',
        'Rules are configurable one by one (`"off"`, `"warn"`, `"error"`, plus options), and plugins add more: React hooks, accessibility, imports, TypeScript-specific rules. Some rules can fix their problem automatically with `--fix`; others need a human.',
        'The output is not a new file but a **list of problems**, each with file, line, column, message and rule name — so you can look the rule up and learn why it exists.',
      ],
      code: { file: 'terminal', lang: 'out', src: `
$ npx eslint bugs.js

bugs.js
  1:49  error  Duplicate key 'port'                                 no-dupe-keys
  2:7   error  'unused' is assigned a value but never used          no-unused-vars
  4:7   error  Use the isNaN function to compare with NaN           use-isnan
  5:8   error  Unexpected constant condition                        no-constant-condition
  5:8   error  The value assigned to 'value' is not used in …       no-useless-assignment
  7:3   error  Unreachable code                                     no-unreachable

✖ 6 problems (6 errors, 0 warnings)`, hl: [4, 6, 9] },
      interview: '“How does ESLint know a variable is unused?” → after parsing, it builds a scope tree (eslint-scope) recording every declaration and every reference; no-unused-vars reports declarations with no reads.',
    },
    {
      short: 'Neither can do the other’s job', title: 'Proof: Prettier says the buggy file is perfect', tag: 'code',
      scene: twoJobs('l'),
      facts: [['prettier --check bugs.js', '“All matched files use Prettier code style!”'], ['eslint bugs.js', '6 errors'], ['formatter', 'cannot see logic'], ['linter (without style rules)', 'does not care about layout']],
      body: [
        '`bugs.js` is neatly formatted, so Prettier is happy — exit code 0. Yet the same file has six real problems: a duplicated key silently overwrites `port`, `value === NaN` is always false, an assignment sits where a comparison was meant, and the last line can never run.',
        'This is the clearest way to see that the two tools are not alternatives. A formatter makes code **consistent**; a linter makes it **less likely to be wrong**. You want both.',
      ],
      code: { file: 'terminal', lang: 'out', src: `
$ npx prettier --check bugs.js
Checking formatting...
All matched files use Prettier code style!
$ echo $?
0

$ npx eslint bugs.js
✖ 6 problems (6 errors, 0 warnings)
$ echo $?
1`, hl: [3, 8] },
    },
    {
      short: 'Why separate tools', title: 'Why formatting and linting are separate tools', tag: 'concept',
      scene: {
        nodes: [
          n('h1', 250, 80, 'Formatter', { kind: 'paint', w: 340, state: 'active' }), n('h2', 750, 80, 'Linter', { kind: 'search', w: 340, state: 'active' }),
          n('a1', 250, 160, 'reprints the WHOLE file', { kind: 'paint', icon: false, w: 340 }), n('b1', 750, 160, 'checks one pattern at a time', { kind: 'search', icon: false, w: 340 }),
          n('a2', 250, 230, 'global problem: line fitting', { kind: 'paint', icon: false, w: 340 }), n('b2', 750, 230, 'local rules + scopes (+ types)', { kind: 'search', icon: false, w: 340 }),
          n('a3', 250, 300, 'almost no options', { kind: 'paint', icon: false, w: 340 }), n('b3', 750, 300, 'hundreds of rules, per-team config', { kind: 'search', icon: false, w: 340 }),
          n('a4', 250, 370, 'always safe, run on every save', { kind: 'paint', icon: false, w: 340 }), n('b4', 750, 370, 'some fixes need a human', { kind: 'search', icon: false, w: 340 }),
          note('nn', 500, 450, 'ESLint 10: 93 of its 292 core rules are deprecated — 66 of them are layout rules, left to formatters.', { w: 620 }),
        ],
        h: 490,
      },
      facts: [['algorithm', 'reprint everything vs inspect patterns'], ['configuration', 'opinionated vs highly configurable'], ['when it runs', 'every keystroke/save vs edit + commit + CI'], ['history', 'linters used to format — it caused fights']],
      body: [
        '**Different algorithms.** Good layout is a *global* problem: whether a call fits on one line depends on everything inside it. A formatter solves it by reprinting the whole file. Lint rules are *local*: each looks for one pattern, using scope (and sometimes type) information. Doing layout with hundreds of independent rules produced inconsistent, fragile results — which is how ESLint used to do it.',
        '**Different philosophies.** Formatting should be boring and the same everywhere, so formatters have very few options and end style debates. Linting depends on the project — React or not, strict TypeScript or not — so linters have hundreds of configurable rules and plugins.',
        '**Different workflows.** Formatting is always safe and instant, so it runs on every save. Lint fixes can change behaviour and some problems need a decision, so linting reports and lets you choose. Because the jobs separated so cleanly, ESLint **deprecated its own formatting rules** in v8.53 (2023) and now recommends using a formatter for layout.',
      ],
      interview: 'Strong answer: “Formatting is a global, deterministic transformation with no configuration debates; linting is local, rule-based analysis that needs per-project configuration and human judgement. Keeping them separate keeps each fast and avoids the two fighting over the same characters.”',
    },
    {
      short: 'The fight', title: 'What happens when a linter also formats: an endless fight', tag: 'code',
      scene: {
        nodes: [
          n('p', 230, 150, 'prettier --write', { kind: 'paint', sub: 'writes "hi";', w: 260, state: 'active' }),
          n('l', 770, 150, 'eslint --fix', { kind: 'search', sub: "quotes: single · semi: never", w: 280, state: 'bad' }),
          n('f1', 500, 330, "const greeting = 'hi'", { kind: 'code', icon: false, mono: true, w: 280 }),
          n('f2', 500, 70, 'const greeting = "hi";', { kind: 'code', icon: false, mono: true, w: 280 }),
          note('nf', 500, 440, 'Fix: turn off every lint rule that touches layout → eslint-config-prettier.', { w: 560 }),
        ],
        edges: [e('p', 'f2', 'rewrites'), e('f2', 'l', '3 errors'), e('l', 'f1', 'rewrites back'), e('f1', 'p', '“not formatted”')],
        flows: [f('p>f2', 'fix', { kind: 'paint', every: 3 }), f('l>f1', 'fix', { kind: 'bad', every: 3, delay: 1.5 })],
        h: 480,
      },
      facts: [['prettier', 'double quotes + semicolons (its defaults)'], ['eslint style rules', 'single quotes, no semicolons'], ['result', 'each tool undoes the other'], ['fix', 'eslint-config-prettier, placed last']],
      body: [
        'Here is the problem, reproduced for real. A config turns on ESLint’s old `quotes: single` and `semi: never` style rules. Prettier writes double quotes and semicolons; ESLint reports 3 errors; `eslint --fix` rewrites the file back; now Prettier reports the file as unformatted. Forever.',
        'The fix is **`eslint-config-prettier`**: a config that simply **turns off** every ESLint rule (core and popular plugins) that is about layout. Put it **last** in your config so it overrides anything earlier. ESLint then exits 0 on the formatted file.',
      ],
      code: { file: 'terminal', lang: 'out', src: `
$ npx prettier --write app.js        # → const greeting = "hi";
$ npx eslint app.js
  1:18  error  Strings must use singlequote  quotes
  1:22  error  Extra semicolon               semi
  2:22  error  Extra semicolon               semi
✖ 3 problems (3 errors, 0 warnings)
$ npx eslint --fix app.js            # → const greeting = 'hi'
$ npx prettier --check app.js
[warn] Code style issues found in the above file.

# after adding eslint-config-prettier LAST in eslint.config.js:
$ npx eslint app.js ; echo "exit $?"
exit 0`, hl: [3, 9, 13] },
    },
    {
      short: 'Prettier setup', title: 'Setting up Prettier: install, config, ignore, commands', tag: 'code',
      scene: editor('pkg'),
      facts: [['install', 'npm i -D -E prettier (exact version)'], ['config', '.prettierrc (JSON/YAML) or prettier.config.js'], ['ignore', '.prettierignore (+ .gitignore by default)'], ['latest', 'Prettier 3.10 (Dec 2026)']],
      body: [
        'Install Prettier as a **dev dependency with an exact version** (`-E`). Prettier’s own docs strongly recommend pinning the exact version, because even a patch release can change formatting — and a version mismatch between two developers turns every commit into formatting noise.',
        'Add a `.prettierrc` with only the options you really want to change (an empty `{}` is fine), and a `.prettierignore` for generated files. Then two scripts: **`prettier . --write`** to format everything and **`prettier . --check`** to verify (exits 1 if anything is unformatted — that one goes into CI).',
        'Useful flags: `--cache` (only re-check changed files), `--list-different` (just file names), `--log-level warn`. Prettier formats JS, TS, JSX, CSS, SCSS, JSON, Markdown, YAML, HTML, Vue, GraphQL and more.',
      ],
      code: { file: 'package.json + .prettierrc', lang: 'json', src: `
// package.json
{
  "scripts": {
    "format": "prettier . --write",
    "format:check": "prettier . --check"
  },
  "devDependencies": { "prettier": "3.10.3" }
}

// .prettierrc  — only what you want to change from the defaults
{ "singleQuote": true, "printWidth": 100 }

// .prettierignore
dist
coverage
*.min.js`, hl: [4, 5, 7, 11] },
    },
    {
      short: 'ESLint setup', title: 'Setting up ESLint 10: one flat config file', tag: 'code',
      scene: pipe('lint'),
      facts: [['ESLint 10 (Feb 2026)', 'only eslint.config.js (flat config)'], ['removed', '.eslintrc.*, .eslintignore, --env'], ['config lookup', 'starts from each linted file’s folder'], ['CI flags', '--max-warnings 0 · --cache']],
      body: [
        'ESLint 10, released in February 2026, removed the old `.eslintrc` system completely: the only format is **flat config**, an `eslint.config.js` that exports an array of config objects applied in order. ESLint 9 reached end of life in August 2026.',
        'A typical TypeScript project combines `@eslint/js` recommended rules, `typescript-eslint` recommended rules, the right globals, any plugins (React hooks, imports…) and **`eslint-config-prettier` last**. Rules are set to `"off"`, `"warn"` or `"error"`.',
        'Commands: **`eslint .`** to lint, **`eslint . --fix`** to auto-fix, **`--max-warnings 0`** so warnings fail CI too, **`--cache`** so unchanged files are skipped. Measured here: a warm cached re-run of the 746-file benchmark took 0.75 s instead of 18 s.',
      ],
      code: { file: 'eslint.config.js', lang: 'js', src: `
import js from '@eslint/js';
import tseslint from 'typescript-eslint';
import reactHooks from 'eslint-plugin-react-hooks';
import globals from 'globals';
import prettier from 'eslint-config-prettier';

export default [
  { ignores: ['dist/**', 'coverage/**'] },
  js.configs.recommended,
  ...tseslint.configs.recommended,
  reactHooks.configs.flat.recommended,
  {
    languageOptions: { globals: { ...globals.browser } },
    rules: { 'no-console': 'warn', '@typescript-eslint/no-explicit-any': 'error' },
  },
  prettier,                                   // ALWAYS last: turns off layout rules
];
// package.json → "lint": "eslint . --max-warnings 0", "lint:fix": "eslint . --fix"`, hl: [9, 10, 14, 16] },
    },
    {
      short: 'Together, not inside', title: 'Prettier + ESLint together: side by side, not one inside the other', tag: 'concept',
      scene: {
        nodes: [
          n('ok', 260, 130, 'Recommended', { kind: 'tip', sub: 'prettier --check  +  eslint\n(with eslint-config-prettier)', w: 380, h: 76, state: 'ok' }),
          n('bad', 740, 130, 'Avoid', { kind: 'warn', sub: 'eslint-plugin-prettier\n(Prettier run as an ESLint rule)', w: 380, h: 76, state: 'bad' }),
          n('o1', 260, 270, 'each tool does one job', { kind: 'tip', icon: false, w: 340 }), n('o2', 260, 340, 'formatter runs on save, instantly', { kind: 'tip', icon: false, w: 340 }),
          n('b1', 740, 270, 'red squiggles for every space', { kind: 'warn', icon: false, w: 340 }), n('b2', 740, 340, 'slower: Prettier inside every lint run', { kind: 'warn', icon: false, w: 340 }),
        ],
        h: 420,
      },
      facts: [['eslint-config-prettier', 'turns rules OFF (a config)'], ['eslint-plugin-prettier', 'runs Prettier AS a rule (a plugin)'], ['Prettier docs', 'recommend the first, not the second'], ['why', 'faster, quieter editor, clear separation']],
      body: [
        'Two packages with confusingly similar names. **`eslint-config-prettier`** is a *config*: it only turns off conflicting ESLint rules. Use it. **`eslint-plugin-prettier`** is a *plugin* that runs Prettier inside ESLint and reports every formatting difference as a lint error.',
        'The plugin approach is slower (Prettier runs as part of every lint pass), fills the editor with red squiggles for spacing that format-on-save would silently fix, and blurs the line between the two jobs. Prettier’s own documentation recommends running Prettier directly and using `eslint-config-prettier`.',
      ],
    },
    {
      short: 'VS Code: why the extension', title: 'Prettier is in package.json — so why install the VS Code extension too?', tag: 'concept',
      scene: editor('ext'),
      facts: [['npm package', 'the engine + the pinned version'], ['.prettierrc', 'the rules'], ['VS Code extension', 'a trigger: format on save'], ['without the package', 'extension uses its bundled copy']],
      body: [
        'They are different things. The **npm package** (`node_modules/prettier`) *is* Prettier — the engine — at an exact version that everyone on the team and the CI server shares. **`.prettierrc`** holds the rules. The **VS Code extension** is only a **bridge**: when you save, it asks the project’s Prettier to format the file and puts the result in your editor.',
        'The extension deliberately **uses your project’s local Prettier** from `node_modules` when there is one, and your project’s config file. Only when the project has no Prettier does it fall back to the copy bundled inside the extension — which is exactly how teams end up with “works on my machine” formatting differences. VS Code’s own Prettier settings are only a fallback when no config file exists.',
        'So: without the extension you would only format when you remember to run `npm run format`; without the package, every developer and CI would format with whatever version they happen to have. You want both: **package = source of truth, extension = convenience**. The same split applies to ESLint (`dbaeumer.vscode-eslint`), Biome (`biomejs.biome`) and Oxc (`oxc.oxc-vscode`).',
      ],
      code: { file: '.vscode/settings.json + extensions.json', lang: 'json', src: `
// .vscode/settings.json  (commit it, so the whole team gets it)
{
  "editor.defaultFormatter": "esbenp.prettier-vscode",
  "editor.formatOnSave": true,
  "editor.codeActionsOnSave": { "source.fixAll.eslint": "explicit" },
  "prettier.requireConfig": true
}

// .vscode/extensions.json  (VS Code suggests these on open)
{ "recommendations": ["esbenp.prettier-vscode", "dbaeumer.vscode-eslint"] }`, hl: [3, 4, 5, 6] },
      interview: '“Why have both the Prettier extension and the prettier dependency?” → the dependency pins the formatter version and config for everyone and for CI; the extension is just an editor integration that calls that local Prettier on save. `prettier.requireConfig` stops it formatting projects that never opted in.',
    },
    {
      short: 'Editor, hook, CI', title: 'Enforcing it: editor for speed, pre-commit for habit, CI for the rule', tag: 'code',
      scene: gates('g3'),
      facts: [['editor', 'optional, per developer'], ['pre-commit', 'husky + lint-staged: staged files only'], ['CI', 'format:check + lint — cannot be skipped'], ['why CI', 'not everyone uses VS Code; AI and web edits too']],
      body: [
        'Format-on-save is a convenience, not a guarantee: a teammate might use another editor, disable the extension, edit on GitHub, or paste AI-generated code. So the same commands run in two more places.',
        '**Pre-commit:** `husky` installs a git hook and `lint-staged` runs the tools only on the files being committed, so it stays fast. **CI:** every pull request runs `prettier . --check` and `eslint . --max-warnings 0`; if either fails, the PR cannot merge. CI is the actual rule; everything earlier just helps you pass it.',
      ],
      code: { file: 'package.json · .husky/pre-commit · CI', lang: 'bash', src: `
# package.json
#   "lint-staged": {
#     "*.{js,jsx,ts,tsx}": ["eslint --fix --max-warnings 0", "prettier --write"],
#     "*.{json,md,css,yml}": ["prettier --write"]
#   }

# one-time setup
npm i -D husky lint-staged
npx husky init
echo "npx lint-staged" > .husky/pre-commit

# CI job (e.g. GitHub Actions step)
npm ci
npm run format:check
npm run lint`, hl: [3, 10, 14, 15] },
    },
    {
      short: 'Biome', title: 'Biome: formatter + linter + import sorting in one Rust binary', tag: 'concept',
      scene: oneBinary('@biomejs/biome — one binary, one biome.json', [
        ['bf', 'Formatter', '~Prettier-compatible', 'paint'], ['bl', 'Linter', 'hundreds of rules', 'search'], ['bi', 'Import sorting', '“assist” actions', 'layers'],
        ['bt', 'Type-aware rules', 'own inference, no tsc', 'cpu'], ['bp', 'GritQL plugins', 'custom rules', 'code'], ['bs', 'LSP / VS Code', 'biomejs.biome', 'code'],
      ], 'bl'),
      facts: [['version', 'Biome 2.6 (Dec 2026)'], ['one command', 'biome check --write = format + lint + imports'], ['default indent', 'tabs (Prettier uses 2 spaces)'], ['migrate', 'biome migrate eslint / prettier --write']],
      body: [
        '**Biome** (the successor of Rome) is written in Rust and ships as one binary that formats, lints and sorts imports for JS, TS, JSX, JSON, CSS, GraphQL and more, configured by one `biome.json`. Biome 2 added type-aware rules that use Biome’s own type inference instead of the TypeScript compiler, plus plugins written in GritQL.',
        'Day to day you need one command: **`biome check --write`** (format + lint + organize imports, applying safe fixes), and **`biome ci`** in CI (read-only, fails on problems). Migration from an existing setup is automated: `biome migrate eslint --write` and `biome migrate prettier --write` translate your old configs (verified for this lesson).',
        'On the benchmark Biome’s formatter matched Prettier’s output on 701 of 746 files and its linter found the same bugs as ESLint in `bugs.js`. The trade-off: fewer rules and plugins than the ESLint ecosystem.',
      ],
      code: { file: 'biome.json + terminal', lang: 'bash', src: `
# npm i -D -E @biomejs/biome && npx biome init     → biome.json (trimmed;
# init picks TABS — set "space" to match Prettier):
# {
#   "formatter": { "enabled": true, "indentStyle": "space" },
#   "linter":    { "enabled": true, "rules": { "preset": "recommended" } },
#   "assist":    { "actions": { "source": { "organizeImports": "on" } } }
# }

$ npx biome check --write .      # format + lint + imports, apply safe fixes
$ npx biome ci .                 # CI: check only, exit 1 on any problem

$ npx biome lint bugs.js
bugs.js:1:18 lint/suspicious/noDuplicateObjectKeys
bugs.js:4:7  lint/correctness/useIsNan
bugs.js:7:3  lint/correctness/noUnreachable
Found 5 errors.`, hl: [9, 10] },
    },
    {
      short: 'Oxlint', title: 'Oxlint: an ESLint-compatible linter, written in Rust', tag: 'concept',
      scene: oneBinary('Oxc toolchain (VoidZero) — oxlint', [
        ['op', 'Oxc parser', 'shared, very fast', 'tree'], ['ol', 'Oxlint', '889 rules · 111 on by default', 'search'], ['ot', 'Type-aware', 'tsgolint · stable 2026', 'cpu'],
        ['oe', 'ESLint rule names', 'eslint, typescript, react…', 'code'], ['oj', 'JS plugins', 'ESLint-style API', 'js'], ['ov', 'VS Code', 'oxc.oxc-vscode', 'code'],
      ], 'ol'),
      facts: [['version', 'Oxlint 1.98 (stable since v1.0, June 2025)'], ['rules', '889 total, 111 enabled by default'], ['default severity', 'warn → use --deny-warnings in CI'], ['config', '.oxlintrc.json (or none at all)']],
      body: [
        '**Oxlint** is part of the Oxc project (VoidZero, the company behind Vite). It re-implements ESLint rules in Rust under their original names — core ESLint, typescript-eslint, React, jsx-a11y, import, unicorn, jest and more: the installed version lists **889 rules, 111 enabled by default** (the “correctness” category: things that are almost certainly bugs).',
        'It runs with zero config: `npx oxlint`. Note one surprise: findings default to **warnings and exit code 0**, so CI must use **`oxlint --deny-warnings`** (verified: exit 1). Type-aware rules (powered by the Go port of TypeScript) became stable in 2026, and `@oxlint/migrate` converts an existing `eslint.config.js` into `.oxlintrc.json`.',
        'It can also run **in front of ESLint**: Oxlint first for speed, ESLint only for plugins Oxlint lacks, with `eslint-plugin-oxlint` turning off the ESLint rules Oxlint already covers.',
      ],
      code: { file: 'terminal', lang: 'out', src: `
$ npx oxlint bugs.js
bugs.js:7:3: warning eslint(no-unreachable): Unreachable code.
bugs.js:2:7: warning eslint(no-unused-vars): Variable 'unused' is declared but never used.
bugs.js:1:18: warning eslint(no-dupe-keys): Duplicate key 'port'
bugs.js:4:17: warning eslint(use-isnan): Checking equality with NaN will always return false
bugs.js:5:7: warning eslint(no-constant-condition): Unexpected constant condition
$ echo $?
0                     # warnings only → passes!
$ npx oxlint --deny-warnings bugs.js ; echo $?
1                     # use this in CI

$ npx @oxlint/migrate          # eslint.config.js → .oxlintrc.json`, hl: [8, 9] },
    },
    {
      short: 'Oxfmt', title: 'Oxfmt: a Prettier-compatible formatter, still in beta', tag: 'concept',
      scene: oneBinary('Oxc toolchain — oxfmt', [
        ['fp', 'Prettier-compatible', 'same output goal', 'paint'], ['fc', '.oxfmtrc.json', 'Prettier option names', 'file'], ['fm', '--migrate prettier', 'converts your config', 'code'],
        ['fs', 'Import sorting', 'built in', 'layers'], ['fw', 'writes by default', 'like cargo fmt', 'bolt'], ['fe', 'Editors', 'via oxfmt --lsp', 'code'],
      ], 'fp'),
      facts: [['status', 'beta since Feb 2026 (v0.83, not 1.0 yet)'], ['command', 'oxfmt (writes) · oxfmt --check (CI)'], ['default printWidth', '100 — set 80 to match Prettier'], ['matched Prettier 3.10', '705 of 746 files here']],
      body: [
        '**Oxfmt** is Oxc’s formatter. It follows Prettier’s option names and aims to produce the same output, so migrating is one command: `oxfmt --migrate prettier` reads your `.prettierrc` and writes `.oxfmtrc.json` (verified — it even warns that Oxfmt’s default `printWidth` is 100 while Prettier’s is 80).',
        'Unlike Prettier, plain `oxfmt` **writes** files (like `cargo fmt`); use `oxfmt --check` in CI. It reached beta in February 2026 and is still pre-1.0 (v0.83 at the time of writing). Prettier plugins are not fully supported yet, so stay on Prettier if you depend on one.',
        'On the benchmark its output matched Prettier 3.10 on **705 of 746 files**. Most differences were one construct — multi-line union types — where Prettier 3.10 itself changed its style recently (Biome differs in exactly the same places).',
      ],
      code: { file: 'terminal', lang: 'bash', src: `
npm i -D oxfmt
npx oxfmt --migrate prettier     # .prettierrc → .oxfmtrc.json
#   Please review:
#   - "printWidth" is not set in Prettier config, defaulting to 80 (Oxfmt default: 100)

npx oxfmt                        # format everything (writes files)
npx oxfmt --check                # CI: exit 1 if anything is unformatted

# VS Code: install oxc.oxc-vscode, then in .vscode/settings.json
#   "editor.defaultFormatter": "oxc.oxc-vscode", "editor.formatOnSave": true`, hl: [2, 6, 7] },
    },
    {
      short: 'Benchmark: formatters', title: 'Measured: formatting 256,000 lines of TypeScript', tag: 'code',
      scene: bars('fmt', 'Format check · Excalidraw (746 TS files, 256k lines) · 2 vCPU · median of 3 cold runs'),
      facts: [['Prettier 3.10', '16.9 s'], ['Biome 2.6', '0.65 s (26×)'], ['Oxfmt 0.83', '0.26 s (66×)'], ['codebase', 'Excalidraw, cloned Dec 18 2026']],
      body: [
        'Real numbers, measured for this lesson on the Excalidraw repository (746 TypeScript files, 256,305 lines) on a 2-vCPU machine, each tool checking formatting without writing, median of three cold runs.',
        '**Prettier: 16.9 s. Biome: 0.65 s. Oxfmt: 0.26 s.** The Rust formatters parse with fast native parsers and use all CPU cores; Prettier runs in single-threaded JavaScript.',
        'Caches change the picture on your laptop: Prettier’s experimental CLI (`--experimental-cli`) took 14.9 s on the first run but 0.14 s on repeat runs because nothing had changed. CI machines and fresh clones, however, usually start cold.',
      ],
      code: { file: 'benchmark.txt', lang: 'out', src: `
prettier --check packages            median  16881 ms   (16881 14332 17274)
biome format packages                median    649 ms   (653 649 619)
oxfmt --check packages               median    256 ms   (294 256 252)

prettier --experimental-cli --check  first run 14850 ms, then 141 / 135 ms (cached)`, hl: [1, 3] },
    },
    {
      short: 'Benchmark: linters', title: 'Measured: linting the same 256,000 lines', tag: 'code',
      scene: bars('lint', 'Lint · same codebase · ESLint with @eslint/js + typescript-eslint recommended (no type info)'),
      facts: [['ESLint 10', '18.3 s'], ['Biome 2.6', '1.25 s (15×)'], ['Oxlint 1.98', '0.15 s (119×)'], ['ESLint --cache (warm)', '0.75 s']],
      body: [
        '**ESLint: 18.3 s. Biome lint: 1.25 s. Oxlint: 0.15 s** — over a hundred times faster. ESLint’s `--concurrency auto` (multi-threaded linting) gave no gain on this 2-core machine; it helps more on bigger machines. A warm `--cache` re-run, where nothing changed, took 0.75 s.',
        'A fairness note: the rule sets are not identical. ESLint ran the JavaScript and TypeScript recommended rules, Oxlint its 111 default correctness rules, Biome its recommended set. They overlap heavily (all three caught the same bugs in `bugs.js`), but these are realistic defaults, not a rule-for-rule race.',
      ],
      code: { file: 'benchmark.txt', lang: 'out', src: `
eslint packages                      median  18253 ms   (17210 18253 20079)
eslint --concurrency auto packages   median  18897 ms
eslint --cache packages (warm)       median    753 ms
biome lint packages                  median   1247 ms   (1230 1331 1247)
oxlint packages                      median    153 ms   (146 153 164)`, hl: [1, 5] },
    },
    {
      short: 'Benchmark: together', title: 'Format + lint together: 36.7 s vs 1.7 s vs 0.44 s', tag: 'code',
      scene: bars('both', 'Format check + lint · what a CI job or pre-push hook actually runs'),
      facts: [['ESLint + Prettier', '36.7 s'], ['Biome check', '1.68 s (22×)'], ['Oxlint + Oxfmt', '0.44 s (83×)'], ['what it buys', 'instant hooks, cheaper CI, faster editors']],
      body: [
        'What a CI job or a pre-push hook really runs is both. **ESLint + Prettier: 36.7 s. `biome check` (format + lint + imports): 1.68 s. Oxlint + Oxfmt: 0.44 s.**',
        'The difference matters beyond CI minutes: when checks are instant, people run them on every save and every commit instead of skipping them, and editor feedback appears as you type even in large monorepos.',
      ],
      code: { file: 'benchmark.txt', lang: 'out', src: `
eslint packages; prettier --check packages      median  36719 ms
biome check packages                            median   1679 ms
oxlint packages; oxfmt --check packages         median    442 ms`, hl: [3] },
    },
    {
      short: 'The fastest setup', title: 'The answer: fastest combination, single tool, or keep ESLint?', tag: 'concept',
      scene: decision,
      facts: [['fastest', 'Oxlint + Oxfmt (two tools, one family)'], ['single tool', 'Biome (one binary, one config, stable)'], ['richest ecosystem', 'ESLint + Prettier'], ['migrate gradually', 'Oxlint in front of ESLint']],
      body: [
        '**Fastest combination: Oxlint + Oxfmt.** 0.44 s on the benchmark — two binaries from the same Oxc family with ESLint-named rules and Prettier-compatible output. The caveat in late 2026: Oxfmt is still beta, so pin its version and review the first big reformat.',
        '**Best single tool: Biome.** One dependency, one `biome.json`, one command (`biome check --write`), a stable 2.x formatter, 1.7 s on the benchmark. Choose it when simplicity matters more than the last second.',
        '**Keep ESLint (+ Prettier)** when you rely on plugins with no equivalent yet — framework-specific rules, custom company rules, some type-aware checks. You can still get most of the speed by running Oxlint first and ESLint only for the remaining rules (`eslint-plugin-oxlint` switches off the duplicates).',
      ],
      code: { file: 'package.json (pick ONE setup)', lang: 'json', src: `
// A) fastest: Oxlint + Oxfmt
"scripts": {
  "format": "oxfmt", "format:check": "oxfmt --check",
  "lint": "oxlint --deny-warnings", "check": "oxfmt --check && oxlint --deny-warnings"
}

// B) single tool: Biome
"scripts": { "check": "biome check --write .", "ci": "biome ci ." }

// C) classic: ESLint + Prettier (eslint-config-prettier last)
"scripts": {
  "format": "prettier . --write", "format:check": "prettier . --check",
  "lint": "eslint . --max-warnings 0 --cache"
}`, hl: [3, 4, 8] },
      interview: '“Which would you pick for a new TypeScript project?” → a defensible answer: Biome for one simple, stable tool; Oxlint + Oxfmt for maximum speed (accepting a beta formatter); ESLint + Prettier when specific plugins are required — with the formatter in CI as a check and eslint-config-prettier if both are used.',
    },
    {
      short: 'Migrating', title: 'Migrating an existing project in one afternoon', tag: 'code',
      scene: gates('g2'),
      facts: [['Prettier → Oxfmt', 'oxfmt --migrate prettier'], ['ESLint → Oxlint', 'npx @oxlint/migrate'], ['both → Biome', 'biome migrate eslint/prettier --write'], ['do it in', 'one dedicated commit, then .git-blame-ignore-revs']],
      body: [
        'All three migrations are automated and were verified for this lesson. Run the migration command, run the new tool over the whole repo **in one dedicated commit** (a pure reformat), then add that commit’s hash to **`.git-blame-ignore-revs`** so `git blame` skips it.',
        'Update the same four places every time: `package.json` scripts, the pre-commit hook (lint-staged), the CI job, and `.vscode/settings.json` / `extensions.json`. Then uninstall the old packages so nobody keeps using them by accident.',
      ],
      code: { file: 'terminal', lang: 'bash', src: `
# Prettier → Oxfmt
npm i -D oxfmt && npx oxfmt --migrate prettier && npx oxfmt

# ESLint → Oxlint
npm i -D oxlint && npx @oxlint/migrate && npx oxlint --deny-warnings

# ESLint + Prettier → Biome
npm i -D -E @biomejs/biome && npx biome init
npx biome migrate eslint --write && npx biome migrate prettier --write
npx biome check --write .

# keep git blame useful after the big reformat
git commit -am "style: reformat with new formatter"
git rev-parse HEAD >> .git-blame-ignore-revs
git config blame.ignoreRevsFile .git-blame-ignore-revs`, hl: [2, 5, 9, 14] },
    },
  ],
  interview: [
    { lvl: 'J', q: 'What is the difference between a formatter and a linter?', a: ['A formatter (Prettier, Oxfmt, Biome format) only changes layout — it parses code and reprints it in one consistent style, never changing behaviour. A linter (ESLint, Oxlint, Biome lint) analyses code against rules to find likely bugs and bad patterns (unused variables, NaN comparisons, hook misuse), reporting them and auto-fixing some.'] },
    { lvl: 'J', q: 'Why install the Prettier VS Code extension if Prettier is already a dev dependency?', a: ['The dependency is the engine, pinned at one version for the whole team and CI, with the project’s config. The extension is just an editor bridge that runs that local Prettier on save. Without the extension you format only when you run a command; without the dependency, each developer formats with whatever version their extension bundles.'] },
    { lvl: 'M', q: 'Why are formatting and linting separate tools?', a: ['Formatting is a global layout problem best solved by reprinting the whole file deterministically, with almost no options; linting is local, rule-based analysis needing scope/type info and project-specific configuration. Mixing them made linters fight formatters; ESLint deprecated its formatting rules in v8.53 for this reason.'] },
    { lvl: 'M', q: 'eslint-config-prettier vs eslint-plugin-prettier?', a: ['The config only disables ESLint rules that conflict with Prettier — recommended. The plugin runs Prettier as an ESLint rule and reports formatting as lint errors — slower and noisier; Prettier’s docs recommend running Prettier separately.'] },
    { lvl: 'M', q: 'How do you make sure formatting and lint rules are actually enforced?', a: ['Editor integration for fast feedback, a pre-commit hook (husky + lint-staged on staged files), and CI running prettier --check (or oxfmt --check / biome ci) and eslint --max-warnings 0 (or oxlint --deny-warnings), blocking merges on failure.'] },
    { lvl: 'S', q: 'A large monorepo’s lint step takes 6 minutes in CI. What are your options?', a: ['Use caching (eslint --cache with a persisted cache), lint only changed packages, enable --concurrency on bigger runners, and move to native tools: Oxlint in front of ESLint (eslint-plugin-oxlint disables duplicates) or a full switch to Oxlint/Biome. Measured here: 18.3 s → 0.15 s for the same 256k lines with Oxlint.'] },
  ],
  history: {
    intro: 'From hand-written style guides to formatters that end the debate — and native tools that make it instant.',
    timeline: [
      { yr: '2002', title: 'JSLint', text: 'Douglas Crockford’s strict, opinionated JavaScript checker — style and bugs mixed together.' },
      { yr: '2011', title: 'JSHint', text: 'A configurable fork of JSLint.' },
      { yr: '2013', title: 'ESLint', text: 'Nicholas Zakas makes every rule a pluggable module — the model all later linters copy.', c: 'g' },
      { yr: '2009', title: 'gofmt shows the way', text: 'Go ships one official formatter with no options; Rob Pike later sums it up: “Gofmt’s style is no one’s favorite, yet gofmt is everyone’s favorite.”' },
      { yr: '2017', title: 'Prettier 1.0', text: 'James Long’s reprinting formatter for JavaScript; style debates move out of code review.', c: 'g' },
      { yr: '2023', title: 'ESLint deprecates formatting rules', text: 'v8.53 deprecates its layout rules; Biome forks from Rome.' },
      { yr: '2024–2025', title: 'Flat config, Oxlint 1.0, Biome 2', text: 'ESLint 9 makes flat config default; Oxlint 1.0 stable (June 2025); Biome 2 adds type-aware rules and plugins.' },
      { yr: '2026', title: 'ESLint 10, Oxfmt beta', text: 'ESLint 10 removes .eslintrc entirely (Feb); Oxfmt reaches beta (Feb); Oxlint type-aware linting becomes stable.', c: 'g' },
    ],
    alts: { cols: ['Tool', 'Job', 'Written in', 'Measured (256k lines)'], rows: [
      ['Prettier 3.10', 'format', 'JavaScript', '16.9 s'],
      ['ESLint 10', 'lint', 'JavaScript', '18.3 s'],
      ['Biome 2.6', 'format + lint + imports', 'Rust', '0.65 s + 1.25 s (1.68 s together)'],
      ['Oxfmt 0.83 (beta)', 'format', 'Rust', '0.26 s'],
      ['Oxlint 1.98', 'lint', 'Rust', '0.15 s'],
      ['dprint', 'format', 'Rust', 'not measured'],
    ] },
  },
  quiz: [
    { q: 'Which tool would catch `if (x === NaN)`?', o: ['Prettier', 'A linter (ESLint use-isnan)', 'Both', 'Neither'], a: 1, why: 'Formatters only change layout; linters analyse logic.' },
    { q: 'Where should eslint-config-prettier go in eslint.config.js?', o: ['First', 'Last', 'Anywhere', 'In .prettierrc'], a: 1, why: 'Later configs override earlier ones; it must switch rules off after everything else turned them on.' },
    { q: 'The Prettier VS Code extension, in a project that has prettier in node_modules, uses…', o: ['its bundled Prettier', 'the project’s local Prettier', 'a global Prettier', 'ESLint'], a: 1, why: 'Local node_modules wins; the bundled copy is only a fallback.' },
    { q: 'What does `oxlint bugs.js` exit with when it only finds warnings?', o: ['0', '1', '2', 'It crashes'], a: 0, why: 'Findings default to warnings; use --deny-warnings in CI.' },
    { q: 'Fastest measured format+lint combination on the benchmark?', o: ['ESLint + Prettier', 'Biome check', 'Oxlint + Oxfmt', 'ESLint + Oxfmt'], a: 2, why: '0.44 s vs 1.68 s (Biome) vs 36.7 s (ESLint + Prettier).' },
    { q: 'Which config format does ESLint 10 support?', o: ['.eslintrc.json only', 'Both', 'Only flat config (eslint.config.js)', 'package.json only'], a: 2, why: 'ESLint 10 removed eslintrc completely.' },
  ],
  cheat: `<h3>Formatter vs linter</h3><table class="t"><tr><th></th><th>Formatter</th><th>Linter</th></tr><tr><td>Job</td><td>layout</td><td>likely bugs, bad patterns</td></tr><tr><td>How</td><td>parse → reprint</td><td>parse → scope → rules</td></tr><tr><td>Options</td><td>very few</td><td>hundreds of rules</td></tr><tr><td>Runs</td><td>on save</td><td>as you type, commit, CI</td></tr></table>
  <h3>Commands</h3><table class="t"><tr><th>Tool</th><th>Fix / write</th><th>CI check</th></tr><tr><td>Prettier</td><td>prettier . --write</td><td>prettier . --check</td></tr><tr><td>ESLint</td><td>eslint . --fix</td><td>eslint . --max-warnings 0</td></tr><tr><td>Biome</td><td>biome check --write .</td><td>biome ci .</td></tr><tr><td>Oxfmt</td><td>oxfmt</td><td>oxfmt --check</td></tr><tr><td>Oxlint</td><td>oxlint --fix</td><td>oxlint --deny-warnings</td></tr></table>
  <h3>Config files</h3><p>.prettierrc · .prettierignore · eslint.config.js (flat only, ESLint 10) · biome.json · .oxlintrc.json · .oxfmtrc.json · .vscode/settings.json + extensions.json</p>
  <h3>VS Code</h3><p>"editor.defaultFormatter": esbenp.prettier-vscode | biomejs.biome | oxc.oxc-vscode · "editor.formatOnSave": true · "editor.codeActionsOnSave": { "source.fixAll.eslint": "explicit" }. The extension is a trigger; node_modules + config are the source of truth.</p>
  <h3>Measured (Excalidraw, 256k lines, 2 vCPU)</h3><p>ESLint + Prettier 36.7 s · Biome check 1.68 s · Oxlint + Oxfmt 0.44 s.</p>
  <h3>Pick</h3><ul><li>Fastest: Oxlint + Oxfmt (Oxfmt still beta).</li><li>Single tool: Biome.</li><li>Need ESLint plugins: ESLint + Prettier, or Oxlint in front of ESLint.</li></ul>`,
};
