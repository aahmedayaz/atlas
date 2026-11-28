import { code3 } from '../engine/build.js';

export default {
  title: 'Loops: making the computer repeat itself',
  intro: 'Computers are useful because they repeat simple steps millions of times without getting bored. A loop is how you ask for that. This book starts with the simplest counting loop and ends with generators, lazy pipelines and loops that wait for the network — and it shows how to tell whether a loop will be fast enough.',
  chapters: [
    {
      level: 1, title: 'The four parts of a loop',
      text: [
        'Every loop has a **start** (set a counter), a **check** (should we go again?), a **body** (the work) and an **update** (move one step on). `for (let i = 0; i < 3; i++)` packs all four in one line; the body runs for i = 0, 1 and 2.',
        'When the check becomes false, the loop ends. If the update never makes it false, the loop runs forever — an **infinite loop**. Always ask: what changes each pass, and why must it stop?',
      ],
      code: code3({ js: `for (let i = 0; i < 3; i++) console.log('lap', i);`, ts: `let laps: number = 0;\nfor (let i = 0; i < 3; i++) laps++;`, py: `for i in range(3):\n    print("lap", i)` }, { file: 'laps' }),
      words: [['Loop', 'Code that repeats.'], ['Iteration', 'One pass through the loop body.'], ['Infinite loop', 'A loop whose condition never becomes false.']],
      example: 'Running laps: start at the line, check if you have done enough, run a lap, count it.',
      remember: 'Start · check · do · update.',
      check: ['How many times does `for (let i = 0; i < 5; i++)` run?', '5 times (i = 0 to 4).'],
    },
    {
      level: 1, title: 'Counting: ranges and steps',
      text: [
        'Count up with `i++`, down with `i--`, in steps with `i += 2`. Python uses `range(start, stop, step)`, and the **stop is not included**: `range(0, 5)` gives 0, 1, 2, 3, 4.',
        'This “start included, stop excluded” habit (a half-open range) means `range(a, b)` has exactly `b − a` numbers. With arrays, loop with `i < arr.length`, never `<=` — that one character is the most common loop bug.',
      ],
      code: code3({ js: `for (let i = 10; i > 0; i -= 3) console.log(i);   // 10 7 4 1 (one per line)`, ts: `const evens: number[] = Array.from({ length: 4 }, (_, k) => k * 2);   // [0, 2, 4, 6]`, py: `print(list(range(10, 0, -3)))   # [10, 7, 4, 1]` }, { file: 'steps' }),
      words: [['Range', 'A sequence of numbers from start to stop.'], ['Half-open', 'Start included, stop excluded.'], ['Off-by-one', 'One pass too many or too few.']],
      example: 'A 10-floor building numbered from 0 has floors 0 to 9.',
      remember: 'Loop with `<` and the length.',
      check: ['What does `range(2, 6)` contain?', '2, 3, 4, 5.'],
    },
    {
      level: 1, title: 'while: until something happens',
      text: [
        'When you cannot know the number of passes in advance, use `while`: keep dividing until the number is 0, keep asking until the input is valid, keep retrying until it works.',
        '`do…while` in JavaScript runs the body once before checking. Python has no `do…while`; write `while True:` and `break` when done.',
      ],
      code: code3({ js: `let n = 4721, digits = 0;\nwhile (n > 0) { n = Math.floor(n / 10); digits++; }\nconsole.log(digits);   // 4`, ts: `let tries = 0;\nwhile (tries < 3) tries++;`, py: `n, digits = 4721, 0\nwhile n > 0:\n    n //= 10\n    digits += 1\nprint(digits)   # 4` }, { file: 'digits' }),
      words: [['while', 'Repeat while a condition is true.'], ['do…while', 'Run once, then repeat while true.']],
      example: 'Keep stirring until the sugar dissolves — you don’t know how many stirs it will take.',
      remember: 'Unknown count → while. Add a limit for outside events.',
      check: ['Which loop always runs at least once?', 'do…while.'],
    },
    {
      level: 2, title: 'Looping over things',
      text: [
        'Walk the items, not the positions: `for (const x of list)` / `for x in list`. Need the position too? `list.entries()` / `enumerate(list)`. Two lists side by side? Python’s `zip(a, b)`.',
        'JavaScript’s `for…in` gives **keys as strings** and is meant for objects — not arrays. `forEach` cannot be stopped with `break`.',
      ],
      code: code3({ js: `for (const [i, fruit] of ['apple', 'pear'].entries()) console.log(i, fruit);   // 0 apple · 1 pear`, ts: `const prices: Record<string, number> = { tea: 2 };\nfor (const [k, v] of Object.entries(prices)) console.log(k, v);`, py: `for i, fruit in enumerate(["apple", "pear"]):\n    print(i, fruit)` }, { file: 'items' }),
      words: [['for…of', 'Loop over values of an iterable (JS).'], ['enumerate', 'Pairs each item with its index (Python).'], ['zip', 'Walks several lists together (Python).']],
      example: 'Reading a guest list name by name instead of counting lines.',
      remember: 'for…of for arrays; Object.entries for objects.',
      check: ['What does `for (const k in ["a","b"])` give?', 'The strings "0" and "1".'],
    },
    {
      level: 2, title: 'break, continue and nested loops',
      text: [
        '`break` leaves the loop; `continue` skips to the next pass. Python’s `for … else` runs the else only when the loop finished **without** a break — perfect for “search, and say if not found”.',
        'A loop inside a loop visits every combination. For n items that is about n² passes — fine for 100 items, far too slow for 100,000. Start the inner loop at `i + 1` to visit each pair once.',
      ],
      code: code3({ js: `let found = -1;\nfor (const [i, x] of [4, 9, 2].entries()) { if (x > 5) { found = i; break; } }\nconsole.log(found);   // 1`, ts: `let pairs = 0;\nfor (let i = 0; i < 4; i++) for (let j = i + 1; j < 4; j++) pairs++;   // 6`, py: `for x in [4, 9, 2]:\n    if x > 5:\n        print("found", x)\n        break\nelse:\n    print("none")` }, { file: 'flow' }),
      words: [['break', 'Exit the loop now.'], ['continue', 'Skip to the next pass.'], ['Nested loop', 'A loop inside another loop.']],
      example: 'Everyone at a party shaking hands with everyone else: 10 people, 45 handshakes; 1,000 people, almost half a million.',
      remember: 'Nested over the same n → O(n²).',
      check: ['How many unique pairs do 5 items have?', '5 · 4 / 2 = 10.'],
    },
    {
      level: 2, title: 'Iterators and generators',
      text: [
        'A `for…of` loop asks the collection for an **iterator** and calls `next()` until it reports “done”. Anything that follows this protocol can be looped, spread and destructured.',
        'A **generator** (`function*` / a Python function with `yield`) pauses at each `yield` and resumes when the next value is requested. It can describe endless sequences, because values are made only on demand.',
      ],
      code: code3({ js: `function* evens() { for (let n = 0; ; n += 2) yield n; }\nconst it = evens();\nconsole.log(it.next().value, it.next().value, it.next().value);   // 0 2 4`, ts: `function* countdown(n: number): Generator<number> { while (n > 0) yield n--; }\nconsole.log([...countdown(3)]);   // [ 3, 2, 1 ]`, py: `def evens():\n    n = 0\n    while True:\n        yield n\n        n += 2\n\nit = evens()\nprint(next(it), next(it), next(it))   # 0 2 4` }, { file: 'gen' }),
      words: [['Iterator', 'An object that gives the next value on request.'], ['Generator', 'A pausable function that yields values one at a time.'], ['Lazy', 'Computed only when needed.']],
      example: 'A ticket dispenser: it prints the next number only when someone pulls a ticket.',
      remember: 'yield = pause and hand out one value.',
      check: ['Can a generator produce an infinite sequence safely?', 'Yes — as long as the consumer stops taking values.'],
    },
    {
      level: 3, title: 'Loops vs map, filter and reduce',
      text: [
        '`map` transforms every item, `filter` keeps some, `reduce` combines them into one value; Python writes most of this as comprehensions. They say *what* you want and avoid index mistakes.',
        'A plain loop is better when you need to stop early, produce several results at once, or `await` each step. Lazy versions (iterator helpers, itertools) avoid building big intermediate arrays.',
      ],
      code: code3({ js: `const total = [3, 8, 1].filter((x) => x > 2).map((x) => x * 10).reduce((s, x) => s + x, 0);\nconsole.log(total);   // 110`, ts: `const names: string[] = [{ n: 'a' }, { n: 'b' }].map((o) => o.n);`, py: `print(sum(x * 10 for x in [3, 8, 1] if x > 2))   # 110` }, { file: 'styles' }),
      words: [['map', 'Transform each item.'], ['filter', 'Keep items that pass a test.'], ['reduce', 'Combine items into one value.'], ['Comprehension', 'Python’s compact loop that builds a list, set or dict.']],
      example: 'Following a recipe card (declarative) vs cooking by hand, deciding each step (imperative).',
      remember: 'Transform/keep/combine → map/filter/reduce. Control → loop.',
      check: ['Which can stop early: forEach or some?', '`some` — it stops at the first true.'],
    },
    {
      level: 3, title: 'Loops that wait',
      text: [
        'With network calls or timers, `for…of` + `await` does one task after another (total time adds up). `Promise.all` / `asyncio.gather` start them all at once (total ≈ the slowest). For thousands of tasks, work in batches.',
        '`forEach(async …)` does **not** wait: code after it runs before the work finishes. This is one of the most common async bugs.',
      ],
      code: code3({ js: `const wait = (ms, v) => new Promise((r) => setTimeout(() => r(v), ms));\nconst all = await Promise.all([1, 2, 3].map((x) => wait(20, x * 2)));\nconsole.log(all);   // [ 2, 4, 6 ]`, ts: `async function seq(xs: number[]): Promise<number> { let s = 0; for (const x of xs) s += await Promise.resolve(x); return s; }`, py: `import asyncio\n\nasync def double(x):\n    await asyncio.sleep(0.01)\n    return x * 2\n\nasync def main():\n    print(await asyncio.gather(*(double(x) for x in (1, 2, 3))))   # [2, 4, 6]\n\nasyncio.run(main())` }, { file: 'waiting' }),
      words: [['Sequential', 'One after another.'], ['Parallel', 'Started together, finished in any order.'], ['await', 'Pause until a promise settles.']],
      example: 'Phoning five friends one by one vs sending one group message.',
      remember: 'Never `forEach(async)`. Use for…of or Promise.all.',
      check: ['Five 1-second requests: how long sequentially vs with Promise.all?', 'About 5 s vs about 1 s.'],
    },
    {
      level: 3, title: 'How fast is my loop?',
      text: [
        'Count how many times the innermost body runs. One loop over n: **O(n)**. A loop inside a loop over n: **O(n²)**. A counter that doubles or halves: **O(log n)** — a million items in about 20 passes.',
        'Look for hidden loops: `includes`, `indexOf`, `splice`, `shift`, and `in` on a Python list are each O(n). Inside another loop they make it O(n²). About 10⁸ simple steps take a second.',
      ],
      code: code3({ js: `let passes = 0;\nfor (let i = 1; i < 1_000_000; i *= 2) passes++;\nconsole.log(passes);   // 20`, ts: `const seen = new Set<number>([1, 2, 3]);\nconst fast: boolean = seen.has(2);   // O(1), unlike array.includes`, py: `passes, i = 0, 1\nwhile i < 1_000_000:\n    i *= 2\n    passes += 1\nprint(passes)   # 20` }, { file: 'cost' }),
      words: [['Big-O', 'How the work grows as the input grows.'], ['O(log n)', 'Work grows by one step each time n doubles.']],
      example: 'Looking for a name in a phone book by halving it each time vs reading every page.',
      remember: 'Nested → n². Halving → log n. Watch hidden loops.',
      check: ['Is `for x of a: if (b.includes(x))` O(n) or O(n·m)?', 'O(n·m) — includes scans b each time. Use a Set of b.'],
    },
  ],
};
