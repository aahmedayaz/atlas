import { code3 } from '../engine/build.js';

export default {
  title: 'Arrays: the first data structure every programmer masters',
  intro: 'This book assumes you know nothing. We start with “what is a list of things?” and end with the patterns that solve real interview problems. Every chapter adds exactly one idea, explains every new word, and shows it in JavaScript, TypeScript and Python.',
  chapters: [
    {
      level: 1, title: 'A list of things, in order',
      text: [
        'Programs constantly deal with *many* things of the same kind: the songs in a playlist, the prices in a cart, the messages in a chat. Writing one variable per item (`song1`, `song2`, …) breaks as soon as you have a thousand songs.',
        'An **array** solves this: one variable that holds an ordered list of values. You reach each value by its position, called its **index**. The first index is **0**, so a list of 5 items has indexes 0 to 4.',
      ],
      code: code3({ js: `const songs = ['Intro', 'Rain', 'Echo'];\nsongs[0];        // 'Intro'\nsongs.length;    // 3`, ts: `const songs: string[] = ['Intro', 'Rain', 'Echo'];\nsongs[0];        // 'Intro'`, py: `songs = ["Intro", "Rain", "Echo"]\nsongs[0]         # 'Intro'\nlen(songs)       # 3` }, { file: 'songs' }),
      words: [['Array / list', 'One value that holds many values in order. Python calls it a list.'], ['Index', 'The position number of an item, starting at 0.'], ['Length', 'How many items the array holds.']],
      example: 'Seats in a cinema row are numbered. To find your friend you only need the seat number, not a walk past every seat.',
      remember: 'Index starts at 0; the last index is length − 1.',
      check: ['An array has 8 items. What is the last index?', '7.'],
    },
    {
      level: 1, title: 'Counting work: what “fast” means',
      text: [
        'To compare two solutions we count how the number of steps grows when the input grows. This is **Big-O**. If an operation takes the same time for 10 or 10 million items it is **O(1)**. If it looks at every item once it is **O(n)**. A loop inside a loop over the same items is **O(n²)**.',
        'We also count **memory**: creating a new array of n items costs O(n) extra memory; using a few variables costs O(1).',
      ],
      words: [['n', 'The size of the input — here, the number of items.'], ['O(1)', 'Constant: does not grow with n.'], ['O(n)', 'Linear: grows in step with n.'], ['O(n²)', 'Quadratic: doubles n → four times the work.']],
      example: 'Looking up a word: checking every page from the start is O(n); opening the dictionary in the middle and halving is O(log n).',
      remember: 'Count loops. One loop → O(n). Loop in a loop → O(n²). Halving → O(log n).',
      check: ['Is `arr.includes(x)` O(1)?', 'No. It scans until it finds x: O(n).'],
    },
    {
      level: 1, title: 'Where the array lives',
      text: [
        'The computer’s memory is a huge row of numbered bytes. An array reserves a block of **neighbouring** slots. The variable you use only stores the **address** of that block — a reference.',
        'Because slots are side by side and equally sized, the address of slot i is `start + i × slot size`. One multiplication, one addition: that is why `arr[i]` is O(1). Arrays also keep **spare room** so `push` is usually instant; when it runs out, the engine moves everything to a bigger block.',
      ],
      words: [['Memory address', 'The number of a place in memory.'], ['Reference', 'A value that points to where an object lives, instead of containing it.'], ['Contiguous', 'Next to each other, without gaps.'], ['Amortised O(1)', 'Usually instant, occasionally slow, instant on average.']],
      example: 'Houses on a street with equal-width plots: house 37 is exactly 36 plot widths from house 1.',
      remember: 'Contiguous slots → O(1) index access; spare capacity → cheap push.',
      check: ['Why is adding to the front O(n)?', 'Slot 0 is taken, so every item must move one slot to make room.'],
    },
    {
      level: 1, title: 'Create, Read, Update, Delete',
      text: [
        '**CRUD** is the vocabulary of every collection. **Create**: `push` / `append` at the end (cheap), `unshift` / `insert(0, x)` at the front (expensive). **Read**: `arr[i]`. **Update**: `arr[i] = x`. **Delete**: `pop` (cheap), `shift` / `pop(0)` and `splice` / `del` (expensive), or `filter` for a new array without some items.',
        'Ends are cheap, the front and the middle are expensive — because of shifting. Keep that one picture in mind and you can guess the cost of almost any array operation.',
      ],
      code: code3({ js: `const a = [1, 2];\na.push(3);       // [1, 2, 3]  O(1)\na.unshift(0);    // [0, 1, 2, 3]  O(n)\na[1] = 9;        // update O(1)\na.pop();         // remove last O(1)`, ts: `const a: number[] = [1, 2];\na.push(3);\na.splice(1, 1);  // remove index 1`, py: `a = [1, 2]\na.append(3)\na.insert(0, 0)   # O(n)\na[1] = 9\na.pop()` }, { file: 'crud' }),
      words: [['Mutate', 'Change the original array.'], ['Splice', 'Remove and/or insert items in the middle of a JS array (it mutates).']],
      example: 'A train: adding a carriage at the back is easy; adding one behind the engine means uncoupling every carriage.',
      remember: 'Ends cheap, front and middle expensive.',
      check: ['Which is cheaper on a 1,000,000-item array: pop() or shift()?', 'pop() — O(1). shift() moves every remaining item: O(n).'],
    },
    {
      level: 2, title: 'Visiting every item',
      text: [
        'A **loop** repeats code for each item. JavaScript gives you `for (let i = 0; …)` when you need the index or want to stop early, `for…of` for values, and `forEach` / `map` when you just call a function per item (no `break`). Python mostly uses `for x in arr` and `enumerate` for indexes.',
        'Every one of these is O(n). Choose by what you need: the value only, the index too, or the ability to stop.',
      ],
      words: [['Loop', 'Code that repeats.'], ['Iterate', 'Visit items one at a time.'], ['break', 'Leave a loop early.'], ['Callback', 'A function you pass to another function, which calls it for you.']],
      example: 'Checking every egg in a box for cracks — and stopping as soon as you find a cracked one (break).',
      remember: 'Need break or index → for / for…of; just transform → map.',
      check: ['Can you `break` out of `forEach`?', 'No — use `for…of`, or `some`/`every` which stop early.'],
    },
    {
      level: 2, title: 'Transforming: map, filter, reduce',
      text: [
        'Most array code turns one list into another. **map** changes every item (same length). **filter** keeps items that pass a test. **reduce** combines everything into one value. Python writes the first two as list comprehensions: `[x * 2 for x in a if x > 0]`.',
        'They return new arrays and never touch the original. Writing them yourself with a plain loop — five lines each — is the best way to understand them, and a common interview warm-up.',
      ],
      code: code3({ js: `const a = [1, 2, 3, 4];\na.map((x) => x * 2);          // [2, 4, 6, 8]\na.filter((x) => x % 2 === 0); // [2, 4]\na.reduce((s, x) => s + x, 0); // 10`, ts: `const a: number[] = [1, 2, 3, 4];\nconst total: number = a.reduce((s, x) => s + x, 0);`, py: `a = [1, 2, 3, 4]\n[x * 2 for x in a]\n[x for x in a if x % 2 == 0]\nsum(a)` }, { file: 'transform' }),
      words: [['Accumulator', 'The running result that reduce carries from item to item.'], ['Pure function', 'A function that does not change anything outside itself and always gives the same output for the same input.'], ['List comprehension', 'Python’s short syntax for building a list from another.']],
      example: 'A factory line: map paints every toy, filter removes broken toys, reduce counts how many reached the end.',
      remember: 'map = change each · filter = keep some · reduce = combine all.',
      check: ['What does `[3, 4].reduce((s, x) => s + x, 10)` return?', '17.'],
    },
    {
      level: 2, title: 'References: why arrays change “by themselves”',
      text: [
        'Copying a number copies the value. Copying an array variable copies only the **reference**, so `b = a` gives two names for one array. Change it through either name and both see it. Functions you pass an array to can change it too.',
        'Equality works the same way: `[1] === [1]` is false, because they are two different arrays. Python’s `==` compares contents, `is` compares identity.',
      ],
      words: [['Primitive', 'A simple value like a number, string or boolean, copied by value.'], ['Alias', 'A second name for the same object.'], ['Identity', 'Being the very same object in memory.']],
      example: 'Two keys to one flat: whoever rearranges the furniture, both key-holders find it rearranged.',
      remember: '`b = a` never copies an array.',
      check: ['`const b = a; b.length = 0;` — what happens to a?', 'It is emptied too; it is the same array.'],
    },
    {
      level: 2, title: 'Shallow and deep copies',
      text: [
        'A **shallow copy** (`[...a]`, `a.slice()`, `a[:]`, `list(a)`) makes a new outer array but copies references for anything nested inside. A **deep copy** (`structuredClone(a)`, `copy.deepcopy(a)`) copies every level, so nothing is shared.',
        'Shallow copies are O(n) and enough for flat arrays. Deep copies cost O(total items) and are needed for nested data you want to edit independently. `JSON.parse(JSON.stringify(x))` is a deep copy that silently breaks Dates, `undefined`, Maps and cycles.',
      ],
      words: [['Shallow copy', 'New outer container, shared insides.'], ['Deep copy', 'Everything duplicated, nothing shared.'], ['Cycle', 'An object that (directly or indirectly) contains itself.']],
      example: 'Photocopying a folder’s index page (shallow) vs photocopying every document in the folder (deep).',
      remember: 'Flat → shallow is enough. Nested and edited → deep (or copy only the path you change).',
      check: ['Is `[...grid]` enough to copy a 2-D grid safely?', 'No. Rows are shared; use `grid.map((row) => [...row])` or `structuredClone(grid)`.'],
    },
    {
      level: 2, title: 'Mutable vs immutable style',
      text: [
        '**Mutable** code edits data in place: fast and memory-cheap, but anyone holding a reference sees the change. **Immutable** code never edits; it creates new versions (`toSorted`, `with`, spread). Frameworks like React rely on immutability to notice changes.',
        '`const` does not make an array immutable — it only stops re-assignment. Use `Object.freeze` (shallow, at runtime), TypeScript `readonly` (at compile time), or Python tuples.',
      ],
      words: [['Immutable', 'Cannot be changed after creation.'], ['Freeze', 'Make an object’s own properties read-only at runtime.'], ['Tuple', 'A fixed, immutable sequence in Python.']],
      example: 'Editing a document vs “Save as new version”: the history stays intact in the second case.',
      remember: 'Know which methods mutate: push pop shift unshift splice sort reverse fill.',
      check: ['What does Python’s `x = arr.sort()` put in x?', '`None` — sort mutates and returns nothing; use `sorted(arr)`.'],
    },
    {
      level: 3, title: 'Grids, nesting, flattening and recursion',
      text: [
        'Arrays can contain arrays. A **grid** is a list of rows: `grid[r][c]`. Build each row separately — repeating one row (`fill([])`, `[[0]*3]*3`) shares it everywhere.',
        '**Flattening** turns nested arrays into one level. Recursion is natural here: “flatten each item; if it is an array, flatten it too”. A **stack** does the same without recursion limits. Recursion needs a **base case** (when to stop) and uses O(depth) memory for the call stack.',
      ],
      code: code3({ js: `function flatten(a) {\n  const out = [];\n  for (const x of a) Array.isArray(x) ? out.push(...flatten(x)) : out.push(x);\n  return out;\n}\nflatten([1, [2, [3]]]); // [1, 2, 3]`, ts: `type Nested = number | Nested[];\nconst flatten = (a: Nested[]): number[] =>\n  a.flatMap((x) => (Array.isArray(x) ? flatten(x) : [x]));`, py: `def flatten(a):\n    out = []\n    for x in a:\n        out.extend(flatten(x)) if isinstance(x, list) else out.append(x)\n    return out` }, { file: 'flatten' }),
      words: [['Matrix / grid', 'An array of rows.'], ['Recursion', 'A function that calls itself on a smaller input.'], ['Base case', 'The input small enough to answer directly.'], ['Stack', 'A pile where you add and remove only at the top.']],
      example: 'Unpacking boxes that contain smaller boxes until only items are left on the floor.',
      remember: 'Recursion = base case + smaller call.',
      check: ['What happens without a base case?', 'The function calls itself forever until the call stack overflows.'],
    },
    {
      level: 3, title: 'Searching and sorting',
      text: [
        '**Linear search** checks each item: O(n). **Binary search** halves a *sorted* array each step: O(log n). If you will search many times, build a **Set** or **Map** once (O(n)) and every lookup becomes O(1) on average.',
        'Sorting costs O(n log n). In JavaScript always give numbers a comparator `(a, b) => a - b`; the default compares text. Both languages use TimSort, which is **stable**: equal items keep their order.',
      ],
      words: [['Hash table', 'A structure that turns a key into a slot number, giving O(1) average lookups (Set, Map, dict).'], ['Comparator', 'A function that says which of two items comes first.'], ['Stable sort', 'Equal items keep their original order.']],
      example: 'Finding a contact by scrolling (linear) vs typing the name into search (indexed).',
      remember: 'Many lookups → Set/Map. Sort numbers with a comparator.',
      check: ['Can binary search work on `[5, 1, 4]`?', 'No — it needs sorted data.'],
    },
    {
      level: 3, title: 'Patterns that win interviews',
      text: [
        'Most array problems are one of a few patterns. **Running best**: keep the best answer so far (max, min, stock profit, Kadane). **Hash map**: remember what you have seen to answer “does its partner exist?” in O(1) (Two Sum). **Two pointers**: one reads, one writes (remove items in place), or one from each end (sorted pair sums, reversing). **Prefix sums**: precompute running totals to answer range sums in O(1).',
        'Approach every problem the same way: restate it, try small examples and edge cases (empty, one item, negatives, duplicates), say the brute force and its Big-O, then improve with a pattern and dry-run your code by hand.',
      ],
      words: [['Pattern', 'A reusable idea that solves a family of problems.'], ['Brute force', 'Try every possibility; correct but often slow.'], ['Dry run', 'Executing code by hand on a small example.'], ['Edge case', 'An unusual input that breaks naive code.']],
      example: 'A chef does not invent a recipe each time — they recognise “this is a stir-fry” and apply the method.',
      remember: 'Brute force first, then a pattern: running best · hash map · two pointers · prefix sums.',
      check: ['Which pattern turns “find two numbers that sum to target” from O(n²) into O(n)?', 'A hash map of values seen so far.'],
    },
  ],
};
