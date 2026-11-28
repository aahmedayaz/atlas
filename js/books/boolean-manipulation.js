import { code3 } from '../engine/build.js';

export default {
  title: 'Booleans: how programs make decisions',
  intro: 'Every decision a program makes — show this button, retry that request, stop this loop — comes down to a value that is either true or false. This book builds boolean logic from zero, shows the traps each language sets, and teaches you to write conditions that are easy to read and hard to get wrong.',
  chapters: [
    {
      level: 1, title: 'Yes or no',
      text: [
        'A **boolean** is a value that is either **true** or **false** (`True`/`False` in Python). It answers a yes/no question: is the user logged in? is the list empty? is the number even?',
        'Booleans usually come from **comparisons** such as `age >= 18` or checks such as `name.startsWith("A")`. Programs use them in `if` statements and loops to choose what to do.',
      ],
      code: code3({ js: `const age = 20;\nconst isAdult = age >= 18;   // true\nif (isAdult) console.log('Welcome');`, ts: `const isAdult: boolean = 20 >= 18;`, py: `age = 20\nis_adult = age >= 18   # True\nif is_adult:\n    print("Welcome")` }, { file: 'adult' }),
      words: [['Boolean', 'A true/false value.'], ['Condition', 'An expression whose result is used as true or false.'], ['Comparison', 'An operator like ==, <, >= that produces a boolean.']],
      example: 'A bouncer’s question “are you 18 or older?” has only two answers.',
      remember: 'Name booleans like questions: isX, hasX, canX.',
      check: ['What is `5 > 3`?', 'true.'],
    },
    {
      level: 1, title: 'Equal is harder than it looks',
      text: [
        'JavaScript has two equality operators. `===` compares without converting types; `==` converts first and gives strange results (`0 == ""` is true). Always use `===`.',
        'Python’s `==` compares values; `is` checks whether two names point to the very same object, used for `None`. Python also allows `1 < x < 5`; in JavaScript that expression is always true — write `x > 1 && x < 5`.',
      ],
      words: [['Strict equality', 'Same type and same value (===).'], ['Coercion', 'Automatic conversion of one type into another.'], ['Identity', 'Being the very same object.']],
      example: 'Two identical twins are “equal” but not the same person — that is == versus is.',
      remember: 'JS: ===. Python: == for values, is for None.',
      check: ['What is `"5" === 5`?', 'false — a string is not a number.'],
    },
    {
      level: 1, title: 'Truthy and falsy',
      text: [
        'In a condition, every value counts as true or false. JavaScript’s **falsy** values are `false, 0, -0, 0n, "", null, undefined, NaN`; everything else is truthy — even `[]`, `{}` and `"false"`.',
        'Python’s falsy values are `False, None`, zeros and **every empty collection** (`""`, `[]`, `{}`, `set()`). So `if items:` means “not empty” in Python, but in JavaScript you must write `items.length > 0`.',
      ],
      words: [['Truthy', 'A value treated as true in a condition.'], ['Falsy', 'A value treated as false in a condition.']],
      example: 'An empty gift box: Python says “nothing here”, JavaScript says “there is a box”.',
      remember: 'Empty array: truthy in JS, falsy in Python.',
      check: ['Is the string "0" truthy in JavaScript?', 'Yes — it is a non-empty string.'],
    },
    {
      level: 1, title: 'AND, OR, NOT',
      text: [
        '**AND** is true only if both sides are true. **OR** is true if at least one side is true. **NOT** flips a value. A **truth table** lists every combination; four rows cover two variables.',
        'NOT binds tightest, then AND, then OR: `a || b && c` means `a || (b && c)`. Add parentheses when mixing them — for the reader.',
      ],
      words: [['Truth table', 'A table of results for every combination of inputs.'], ['Precedence', 'Which operator is applied first.'], ['XOR', 'True when exactly one side is true; for booleans write a !== b.']],
      example: 'You can rent a car if you have a licence AND a credit card; you can pay if you have cash OR a card.',
      remember: 'NOT > AND > OR.',
      check: ['What is `true || false && false`?', 'true — AND first: false && false is false, then true || false.'],
    },
    {
      level: 2, title: 'Short-circuiting',
      text: [
        '`&&` and `||` stop as soon as the answer is known. `a && b` never evaluates `b` if `a` is falsy; `a || b` never evaluates `b` if `a` is truthy. They return one of the operands, which gives two idioms: **guards** (`user && user.name`) and **defaults** (`name || "guest"`).',
        '`||` replaces every falsy value, including valid `0` and `""`. JavaScript’s `??` replaces only `null`/`undefined`, which is usually what “default” means.',
      ],
      code: code3({ js: `const volume = 0;\nvolume || 50;   // 50  (0 was lost)\nvolume ?? 50;   // 0   (kept)`, ts: `const port: number = config.port ?? 3000;`, py: `volume = 0\nvolume or 50                                  # 50\nvolume if volume is not None else 50          # 0` }, { file: 'defaults' }),
      words: [['Short-circuit', 'Stopping evaluation early once the result is certain.'], ['Guard', 'A check that prevents an error, like testing for null before reading a property.'], ['Nullish', 'null or undefined.']],
      example: 'If the shop is closed you do not check your wallet.',
      remember: 'Defaults: ?? when 0 or "" are valid.',
      check: ['What is `0 ?? 5`?', '0 — `??` only replaces null and undefined.'],
    },
    {
      level: 2, title: 'De Morgan and clean conditions',
      text: [
        'To negate a combined condition, flip each part and swap AND/OR: `!(a && b)` is `!a || !b`; `!(a || b)` is `!a && !b`.',
        'Use it to write **guard clauses**: handle the “stop” cases first with an early return, instead of nesting the “happy path” deeper and deeper. Name sub-conditions, and return booleans directly (`return age >= 18`).',
      ],
      words: [['Guard clause', 'An early return that handles a special case first.'], ['Negate', 'Turn a condition into its opposite.']],
      example: '“Not (rich and famous)” means “not rich, or not famous” — not “neither rich nor famous”.',
      remember: 'Flip each part, swap && ↔ ||.',
      check: ['Negate `x > 0 && x < 10`.', '`x <= 0 || x >= 10`.'],
    },
    {
      level: 2, title: 'Choosing between many paths',
      text: [
        '`if/else` and the ternary `c ? a : b` choose between a few paths. `switch` (JS) and `match` (Python) choose among many values. When a chain only maps a value to a result, a **lookup table** (object, Map, dict) is shorter and faster.',
      ],
      words: [['Ternary', 'An inline if/else that produces a value.'], ['Lookup table', 'A map from input values to results, used instead of branches.']],
      example: 'A price list on the wall replaces a conversation for every size of coffee.',
      remember: 'Value → result? Use a table, not a chain.',
      check: ['Rewrite `if (s === "a") x = 1; else if (s === "b") x = 2;` as a lookup.', '`x = { a: 1, b: 2 }[s]`.'],
    },
    {
      level: 3, title: 'Booleans in data and memory',
      text: [
        'Lists of booleans answer “any?”, “all?” and “how many?” with `some/every` or `any/all/sum`. A boolean array indexed by number (`visited[i]`) is a fast set of small integers.',
        'Text such as `"false"` is truthy — parse flags from config explicitly. For millions of flags, pack them into bytes or bits: a bitset is 8× smaller than a byte array and far smaller than an array of boolean objects.',
      ],
      words: [['Vacuous truth', '“All” is true for an empty list, because nothing breaks the rule.'], ['Bitset', 'Flags stored as individual bits.']],
      example: 'Ticking boxes on a register sheet instead of writing “present” in every row.',
      remember: 'Parse text flags. Pack big flag sets into bits.',
      check: ['What does `[].every(x => x)` return?', 'true (vacuous truth).'],
    },
    {
      level: 3, title: 'From rules to code',
      text: [
        'Real requirements arrive in words: “a leap year is divisible by 4, except centuries, unless divisible by 400”. Translate word by word — “and” → AND, “except” → AND NOT, “unless” → OR — name the pieces, and test every boundary.',
        'To be sure two conditions are equivalent, check all 2ⁿ combinations of their n inputs: count from 0 to 2ⁿ − 1 in binary, and each number’s bits are one row of the truth table.',
      ],
      words: [['Boundary case', 'An input right at the edge of a rule (1900, 2000).'], ['Exhaustive test', 'Trying every possible input combination.']],
      example: 'A lawyer turning a contract clause into a checklist.',
      remember: 'Name each rule, combine, test the edges.',
      check: ['Is 1900 a leap year?', 'No: divisible by 100 and not by 400.'],
    },
  ],
};
