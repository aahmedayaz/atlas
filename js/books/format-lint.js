export default {
  title: 'Formatters and linters',
  intro: 'Why every serious codebase runs two kinds of tools on every change, how they work, and how to choose and set them up.',
  chapters: [
    {
      level: 1, title: 'Two questions about every line of code',
      text: [
        'Every line can be judged in two ways: **does it look consistent?** and **is it probably correct?** A **formatter** answers the first, a **linter** the second.',
        'Formatters never change what the program does. Linters do not care how it looks (once you turn their old style rules off).',
      ],
      words: [['Formatter', 'A tool that rewrites code into one consistent layout.'], ['Linter', 'A tool that checks code against rules to find likely bugs.']],
      example: 'A typesetter makes every page look the same; a proofreader finds the wrong numbers.',
      remember: 'Formatter = looks. Linter = logic.',
      check: ['Which tool notices an unused variable?', 'The linter.'],
    },
    {
      level: 1, title: 'How a formatter works',
      text: [
        'It parses the file into a tree (AST), forgetting your spaces and line breaks, then prints the tree again, fitting lines into a width (80 by default in Prettier).',
        'So the same code always comes out the same way, and formatting twice changes nothing.',
      ],
      words: [['AST', 'Abstract syntax tree: the structure of code without its layout.'], ['printWidth', 'The line length the formatter tries to fit.']],
      example: 'Retyping a letter in the company template instead of fixing spaces.',
      remember: 'Reprint, not repair.',
      check: ['Why does Prettier have so few options?', 'Reprinting makes one canonical style possible; fewer options mean fewer debates.'],
    },
    {
      level: 1, title: 'How a linter works',
      text: [
        'It parses the file, works out scopes (which variable is declared and used where), then runs many small rules, each looking for one pattern.',
        'Each problem comes with a rule name you can look up. Some rules can fix themselves with `--fix`.',
      ],
      words: [['Rule', 'A check for one pattern, e.g. no-unused-vars.'], ['Severity', 'off, warn or error.']],
      example: 'A building inspector with a checklist.',
      remember: 'Linters report; some problems need a human.',
      check: ['What does `--max-warnings 0` do?', 'Makes warnings fail the run, for CI.'],
    },
    {
      level: 2, title: 'Why they are separate',
      text: [
        'Layout is a global problem (does this whole call fit on one line?), solved by reprinting. Lint rules are local checks using scopes and types. Formatting is safe to run on every save; lint fixes sometimes need judgement.',
        'When linters also formatted, the two fought. ESLint deprecated its layout rules in 2023; 66 of the 93 deprecated core rules in ESLint 10 are layout rules.',
      ],
      words: [['eslint-config-prettier', 'A config that turns off ESLint rules that conflict with Prettier.']],
      example: 'Two people fighting over one thermostat.',
      remember: 'One owner per job.',
      check: ['Where must eslint-config-prettier go?', 'Last in eslint.config.js.'],
    },
    {
      level: 2, title: 'Package, config and editor extension',
      text: [
        'The npm package is the engine, pinned to an exact version for the whole team and CI. The config file is the rules. The editor extension is only a trigger that runs the project’s local engine on save.',
        'Without a local package, the extension uses its own bundled version — the source of “different on my machine”.',
      ],
      words: [['Dev dependency', 'A package needed only for development, listed in devDependencies.'], ['Format on save', 'The editor runs the formatter every time you save.']],
      example: 'The printing press everyone shares vs the button on your desk.',
      remember: 'Package = truth, extension = convenience.',
      check: ['Which wins: .prettierrc or VS Code’s Prettier settings?', '.prettierrc.'],
    },
    {
      level: 2, title: 'Three gates: editor, pre-commit, CI',
      text: [
        'The editor gives instant feedback. A pre-commit hook (husky + lint-staged) checks the files you are committing. CI runs the check commands on every pull request and blocks merging on failure.',
        'Only CI is a real rule: people can use other editors or skip hooks.',
      ],
      words: [['Pre-commit hook', 'A script git runs before creating a commit.'], ['lint-staged', 'Runs tools only on staged files.']],
      example: 'Seatbelt reminder, door check, gate guard.',
      remember: 'Check commands in CI: format --check, lint with warnings as errors.',
      check: ['Why check formatting in CI if everyone formats on save?', 'Not everyone uses the same editor or settings; web edits and AI-generated code skip the editor.'],
    },
    {
      level: 3, title: 'The Rust generation: Biome, Oxlint, Oxfmt',
      text: [
        'Biome does formatting, linting and import sorting in one binary with one config. Oxlint is an ESLint-compatible linter (889 rules, 111 on by default) that reports warnings unless you pass `--deny-warnings`. Oxfmt is a Prettier-compatible formatter, still in beta.',
        'All three ship migration commands from ESLint/Prettier configs.',
      ],
      words: [['Native tool', 'A program compiled to machine code (here, Rust) rather than running in Node.'], ['Prettier-compatible', 'Aims to produce the same output as Prettier.']],
      example: 'The same checklist, done by someone a hundred times faster.',
      remember: 'Same jobs, much faster.',
      check: ['What does plain `oxfmt` do, unlike plain `prettier`?', 'It writes files; use --check to only check.'],
    },
    {
      level: 3, title: 'Measured, and the choice',
      text: [
        'On 256,000 lines of TypeScript (2 vCPU, cold): ESLint + Prettier 36.7 s, Biome check 1.68 s, Oxlint + Oxfmt 0.44 s.',
        'Fastest: Oxlint + Oxfmt. Simplest single tool: Biome. Keep ESLint when you need plugins without equivalents, ideally with Oxlint in front of it.',
      ],
      words: [['Cold run', 'A run with no cache, like a fresh CI machine.'], ['eslint-plugin-oxlint', 'Turns off ESLint rules that Oxlint already checks.']],
      example: 'Choose the fastest pair, the all-in-one, or the one with every accessory.',
      remember: 'Measure on your own repo before switching.',
      check: ['How do you keep git blame useful after a mass reformat?', 'Put the reformat in one commit and list it in .git-blame-ignore-revs.'],
    },
  ],
};
