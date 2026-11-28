import { code3 } from '../engine/build.js';

export default {
  title: 'Strings: how computers hold text',
  intro: 'Names, messages, URLs, JSON, code — most data a program touches is text. This book explains what a string really is (numbers in disguise), why you can never change one, how to slice, search and transform text, and the handful of patterns that solve most string interview problems.',
  chapters: [
    {
      level: 1, title: 'Text is a row of characters',
      text: [
        'A **string** is a sequence of characters: `"Hello"`. Like an array, each character has an **index** from 0, and the length tells you how many there are.',
        'Unlike an array, a string is **immutable**: you can read `s[0]`, but you cannot change it. Every operation that seems to change a string returns a **new** one.',
      ],
      code: code3({ js: `const s = 'Hello';\ns[0];             // 'H'\ns.length;         // 5\ns.toUpperCase();  // 'HELLO' (s is still 'Hello')`, ts: `const s: string = 'Hello';\nconst up: string = s.toUpperCase();`, py: `s = "Hello"\ns[0]          # 'H'\nlen(s)        # 5\ns.upper()     # 'HELLO'` }, { file: 'hello' }),
      words: [['String', 'A piece of text.'], ['Character', 'One letter, digit, symbol or space.'], ['Immutable', 'Cannot be changed after it is created.']],
      example: 'A printed name tag: to fix a typo you print a new tag.',
      remember: 'Strings never change; methods return new strings.',
      check: ['After `t = s.trim()`, is `s` trimmed?', 'No — `t` is the new trimmed string; `s` is unchanged.'],
    },
    {
      level: 1, title: 'Characters are numbers',
      text: [
        'Computers store numbers, so every character has a number: `A` is 65, `a` is 97. The table that assigns numbers to every character in every language is **Unicode**; each number is a **code point**.',
        'Because letters are numbers, you can do arithmetic with them: the position of `c` in the alphabet is `code(c) − code(a) = 2`. This trick appears in many interview problems.',
      ],
      words: [['ASCII', 'The first 128 characters: English letters, digits, punctuation.'], ['Unicode', 'One number for every character of every script and emoji.'], ['Code point', 'The Unicode number of a character, written U+0041.']],
      example: 'Phone keypads map letters to digits; Unicode maps every symbol to a number.',
      remember: 'letter index = code(ch) − code("a").',
      check: ['What is `"e".charCodeAt(0) - 97`?', '4.'],
    },
    {
      level: 2, title: 'Encodings and emoji',
      text: [
        'Code points must become bytes. **UTF-8** (web, files) uses 1–4 bytes per character. **UTF-16** (inside JavaScript) uses 2 or 4. A code point above 65,535 — most emoji — needs **two** UTF-16 units, so `"😀".length` is 2 in JavaScript, while Python’s `len` counts code points and says 1.',
        'What a person sees as one symbol (a **grapheme**) may be several code points: skin-tone emoji, flags, families, letters with separate accents. Use `Intl.Segmenter` to count what people see.',
      ],
      words: [['Encoding', 'The rule for turning code points into bytes.'], ['UTF-8', 'Variable-width encoding used by most files and the web.'], ['Surrogate pair', 'Two UTF-16 units that together encode one big code point.'], ['Grapheme', 'What a human perceives as one character.']],
      example: 'One word in a foreign script may take three times as many bytes as an English word of the same length.',
      remember: 'JS length = UTF-16 units. Python len = code points. Humans count graphemes.',
      check: ['Why can `s.split("")` break an emoji?', 'It splits into UTF-16 units, cutting a surrogate pair in half.'],
    },
    {
      level: 1, title: 'Slicing and searching',
      text: [
        '`s.slice(a, b)` (Python `s[a:b]`) copies characters from position a up to, but not including, b. Negative numbers count from the end. Python adds a step: `s[::-1]` reverses.',
        'To find text: `indexOf` / `find` return a position or −1; `includes` / `in` answer yes or no; `startsWith` / `endsWith` check the edges.',
      ],
      code: code3({ js: `const s = 'JavaScript';\ns.slice(0, 4);        // 'Java'\ns.slice(-6);          // 'Script'\ns.indexOf('Script');  // 4`, ts: `const s = 'JavaScript';\nconst has: boolean = s.includes('Script');`, py: `s = "JavaScript"\ns[:4]          # 'Java'\ns[-6:]         # 'Script'\ns.find("Script")   # 4` }, { file: 'slice' }),
      words: [['Slice', 'A copy of part of a string.'], ['Substring', 'Any contiguous part of a string.']],
      example: 'Cutting a section out of a paper strip: start mark included, end mark excluded.',
      remember: 'slice(a, b): a included, b excluded.',
      check: ['What is `"hello".slice(1, 3)`?', '"el".'],
    },
    {
      level: 1, title: 'Transforming text',
      text: [
        'Case (`toUpperCase` / `upper`), trimming spaces (`trim` / `strip`), padding (`padStart` / `zfill`), splitting into parts (`split`) and joining parts (`join`), and replacing (`replace`). Each returns a new string in O(n).',
        'Watch out: JavaScript’s `replace("x", "y")` replaces only the first match. Use `replaceAll` or a regex with the `g` flag.',
      ],
      words: [['Trim', 'Remove whitespace at both ends.'], ['Pad', 'Add characters to reach a fixed width.'], ['Split / join', 'Cut text into a list of parts / glue parts together.']],
      example: 'Turning “  ali khan ” into “Ali Khan” for a name badge: trim, split, capitalise, join.',
      remember: 'split → transform each piece → join.',
      check: ['What does `"7".padStart(3, "0")` give?', '"007".'],
    },
    {
      level: 2, title: 'Building strings efficiently',
      text: [
        'Since every change makes a new string, adding pieces one by one can copy the growing text again and again. In Python especially, collect pieces in a list and call `"".join(parts)` once — O(total length).',
        'To change several characters, convert to an array (`[...s]` / `list(s)`), edit the array, and join it back.',
      ],
      words: [['StringBuilder', 'A buffer that collects pieces and becomes a string at the end.'], ['Rope', 'An engine trick: a tree of pieces that is flattened later.']],
      example: 'Writing a draft in a notebook and copying it out once, rather than rewriting the page after every word.',
      remember: 'Collect, then join once.',
      check: ['Why can `s += piece` in a Python loop be slow?', 'Each += may copy the whole string built so far — O(n²) in total. Use join.'],
    },
    {
      level: 2, title: 'Comparing and sorting for humans',
      text: [
        '`<` compares character numbers, so `"Z" < "a"` and accented letters sort after `z`. For names, use `localeCompare` / `Intl.Collator` (JS) or `casefold` (Python). With `numeric: true`, `file2` sorts before `file10`.',
        'Two strings can look identical but be stored differently (é as one code point, or e + accent). **Normalise** both (`normalize("NFC")`) before comparing.',
      ],
      words: [['Collation', 'The rules a language uses to order words.'], ['Normalisation', 'Converting text to one standard representation.'], ['Case folding', 'Converting for case-insensitive comparison (ß → ss).']],
      example: 'A phone book sorted by character codes would put “Zara” before “ali”.',
      remember: 'Display order → Collator. Equality → normalise first.',
      check: ['Why sort file names with a numeric collator?', 'So “file2” comes before “file10” (natural order).'],
    },
    {
      level: 2, title: 'Regular expressions',
      text: [
        'A **regex** describes a pattern: `\\d{4}-\\d{2}-\\d{2}` matches dates like 2026-11-28. Classes (`\\d`, `\\w`, `[a-z]`), quantifiers (`+`, `*`, `?`, `{n}`), anchors (`^`, `$`) and groups `( )` cover most needs.',
        'Use regex to validate, extract and replace patterns. Prefer plain methods for simple checks, and avoid nested quantifiers on user input — some patterns can take exponential time.',
      ],
      code: code3({ js: `const dates = 'a 2026-11-28 b 2027-01-02'.match(/\\d{4}-\\d{2}-\\d{2}/g);\n// ['2026-11-28', '2027-01-02']`, ts: `const isDigits = (s: string): boolean => /^\\d+$/.test(s);`, py: `import re\nre.findall(r"\\d{4}-\\d{2}-\\d{2}", "a 2026-11-28 b")   # ['2026-11-28']` }, { file: 'regex' }),
      words: [['Regex', 'A pattern language for text.'], ['Quantifier', 'How many times something repeats.'], ['Capture group', 'A bracketed part of the pattern you can extract.']],
      example: 'Finding every phone number in a long email with one search.',
      remember: 'Simple check → method. Pattern → regex (keep it simple).',
      check: ['Which regex matches one or more digits?', '`\\d+`.'],
    },
    {
      level: 3, title: 'Two pointers and sliding windows on text',
      text: [
        '**Two pointers** walk from both ends towards the middle: palindromes, reversing, comparing. O(n) time and O(1) memory.',
        'A **sliding window** keeps a stretch of text `[left, right]` that obeys a rule (no repeated characters, contains these letters…). Move `right` forward; when the rule breaks, move `left` forward. Each character enters and leaves once, so problems that look O(n²) become O(n).',
      ],
      words: [['Two pointers', 'Two indexes moving through the data, often from both ends.'], ['Sliding window', 'A range that grows on the right and shrinks on the left as it moves.']],
      example: 'Reading a long password through a magnifying glass that you slide along, keeping only the part without repeats in view.',
      remember: 'Both ends → two pointers. Best stretch → sliding window.',
      check: ['Why is the window method O(n) and not O(n²)?', 'Each index is added once and removed once; the left pointer never moves backwards.'],
    },
    {
      level: 3, title: 'Counting patterns for text problems',
      text: [
        'Many string problems are about **how many of each letter**. For lower-case English, an array of 26 counters (`code − 97`) is fast and uses fixed memory. For any alphabet, use a map or `Counter`.',
        'Anagrams (equal counts), permutation in a string (equal counts in a sliding window), first unique character (count, then scan), ransom note (spend counts) — they are all the same idea.',
      ],
      words: [['Frequency count', 'How many times each value appears.'], ['Canonical form', 'A standard version, like sorted letters, so that equivalent strings look the same.']],
      example: 'Checking whether you have enough Scrabble tiles to spell a word.',
      remember: 'Letters only? 26 counters. Anything else? a map.',
      check: ['How can you tell "listen" and "silent" are anagrams in O(n)?', 'Count letters of one up, the other down; all 26 counts must end at 0.'],
    },
  ],
};
