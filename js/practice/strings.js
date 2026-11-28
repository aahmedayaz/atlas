// Practice problems for "String Manipulation".
import { code3 } from '../engine/build.js';

export default [
  {
    title: 'Reverse a string (character array, in place)', lvl: 'E', pattern: 'Two pointers', source: 'LeetCode 344',
    prompt: 'The input is an array of characters `s`. Reverse it **in place** with O(1) extra memory.',
    examples: [{ in: 's = ["h","e","l","l","o"]', out: '["o","l","l","e","h"]' }],
    hints: ['Swap the two ends and move inwards.'],
    approach: ['Two pointers `lo` and `hi`: swap, then move towards the middle. n/2 swaps.'],
    code: code3({
      js: `
function reverseString(s) {
  for (let lo = 0, hi = s.length - 1; lo < hi; lo++, hi--) [s[lo], s[hi]] = [s[hi], s[lo]];
}`,
      ts: `
function reverseString(s: string[]): void {
  let lo = 0, hi = s.length - 1;
  while (lo < hi) { const t = s[lo]; s[lo++] = s[hi]; s[hi--] = t; }
}`,
      py: `
def reverse_string(s):
    lo, hi = 0, len(s) - 1
    while lo < hi:
        s[lo], s[hi] = s[hi], s[lo]
        lo, hi = lo + 1, hi - 1`,
    }, { file: 'reverseString' }),
    time: 'O(n)', space: 'O(1)',
    test: { fn: 'reverseString', inPlace: 0, starter: 'function reverseString(s) {\n  \n}\n', cases: [[[['h', 'e', 'l', 'l', 'o']], ['o', 'l', 'l', 'e', 'h']], [[['H', 'a', 'n', 'n', 'a', 'h']], ['h', 'a', 'n', 'n', 'a', 'H']], [[['x']], ['x']], [[[]], []]] },
  },
  {
    title: 'Valid palindrome', lvl: 'E', pattern: 'Two pointers', source: 'LeetCode 125',
    prompt: 'After lower-casing and removing all non-alphanumeric characters, is `s` a palindrome?',
    examples: [{ in: 's = "A man, a plan, a canal: Panama"', out: 'true' }, { in: 's = "race a car"', out: 'false' }, { in: 's = " "', out: 'true' }],
    hints: ['Two pointers from both ends; skip characters that are not letters or digits.'],
    approach: ['Move `lo` right past non-alphanumerics, `hi` left past non-alphanumerics, compare lower-cased characters, repeat. O(n) time, O(1) space.'],
    code: code3({
      js: `
function isPalindrome(s) {
  const ok = (c) => /[a-z0-9]/i.test(c);
  let lo = 0, hi = s.length - 1;
  while (lo < hi) {
    if (!ok(s[lo])) lo++;
    else if (!ok(s[hi])) hi--;
    else if (s[lo++].toLowerCase() !== s[hi--].toLowerCase()) return false;
  }
  return true;
}`,
      ts: `
function isPalindrome(s: string): boolean {
  const clean = s.toLowerCase().replace(/[^a-z0-9]/g, '');
  return clean === [...clean].reverse().join('');
}`,
      py: `
def is_palindrome(s):
    clean = [c.lower() for c in s if c.isalnum()]
    return clean == clean[::-1]`,
    }, { file: 'isPalindrome' }),
    time: 'O(n)', space: 'O(1) (two pointers)',
    test: { fn: 'isPalindrome', starter: 'function isPalindrome(s) {\n  \n}\n', cases: [[['A man, a plan, a canal: Panama'], true], [['race a car'], false], [[' '], true], [['0P'], false], [['ab_a'], true]] },
  },
  {
    title: 'Length of last word', lvl: 'E', pattern: 'Scan from the end', source: 'LeetCode 58',
    prompt: 'Return the length of the last word (letters only, separated by spaces). There may be trailing spaces.',
    examples: [{ in: 's = "Hello World"', out: '5' }, { in: 's = "   fly me   to   the moon  "', out: '4' }],
    hints: ['Start at the end, skip spaces, then count letters until the next space.'],
    approach: ['Walk backwards: skip trailing spaces, then count non-space characters. O(n) worst case, O(1) memory — no split needed. (`s.trim().split(/\\s+/).at(-1).length` also works with O(n) memory.)'],
    code: code3({
      js: `
function lengthOfLastWord(s) {
  let i = s.length - 1, len = 0;
  while (i >= 0 && s[i] === ' ') i--;
  while (i >= 0 && s[i] !== ' ') { len++; i--; }
  return len;
}`,
      ts: `
function lengthOfLastWord(s: string): number {
  return s.trim().split(/\\s+/).at(-1)?.length ?? 0;
}`,
      py: `
def length_of_last_word(s):
    words = s.split()
    return len(words[-1]) if words else 0`,
    }, { file: 'lengthOfLastWord' }),
    time: 'O(n)', space: 'O(1)',
    test: { fn: 'lengthOfLastWord', starter: 'function lengthOfLastWord(s) {\n  \n}\n', cases: [[['Hello World'], 5], [['   fly me   to   the moon  '], 4], [['luffy is still joyboy'], 6], [['a'], 1]] },
  },
  {
    title: 'Longest common prefix', lvl: 'E', pattern: 'Vertical scan', source: 'LeetCode 14',
    prompt: 'Return the longest prefix shared by every string in `strs`, or `""`.',
    examples: [{ in: 'strs = ["flower","flow","flight"]', out: '"fl"' }, { in: 'strs = ["dog","racecar","car"]', out: '""' }],
    hints: ['Compare column by column: the i-th character of every word.', 'Stop at the first mismatch or when a word runs out.'],
    approach: ['Take the first word as the reference. For each index i, check that every other word has the same character at i. The first mismatch ends the prefix. O(total characters). Alternative: sort the words and compare only the first and the last.'],
    code: code3({
      js: `
function longestCommonPrefix(strs) {
  if (strs.length === 0) return '';
  for (let i = 0; i < strs[0].length; i++) {
    const ch = strs[0][i];
    for (const w of strs) if (i >= w.length || w[i] !== ch) return strs[0].slice(0, i);
  }
  return strs[0];
}`,
      ts: `
function longestCommonPrefix(strs: string[]): string {
  if (!strs.length) return '';
  const s = strs.toSorted();
  const a = s[0], b = s[s.length - 1];
  let i = 0;
  while (i < a.length && a[i] === b[i]) i++;
  return a.slice(0, i);
}`,
      py: `
import os

def longest_common_prefix(strs):
    if not strs:
        return ""
    prefix = []
    for chars in zip(*strs):           # column by column
        if len(set(chars)) != 1:
            break
        prefix.append(chars[0])
    return "".join(prefix)
# built-in: os.path.commonprefix(strs)`,
    }, { file: 'longestCommonPrefix' }),
    time: 'O(total characters)', space: 'O(1)',
    test: { fn: 'longestCommonPrefix', starter: 'function longestCommonPrefix(strs) {\n  \n}\n', cases: [[[['flower', 'flow', 'flight']], 'fl'], [[['dog', 'racecar', 'car']], ''], [[['a']], 'a'], [[['ab', 'a']], 'a'], [[['', 'b']], '']] },
  },
  {
    title: 'Find the first occurrence (implement indexOf)', lvl: 'E', pattern: 'Naive matching', source: 'LeetCode 28',
    prompt: 'Return the index of the first occurrence of `needle` in `haystack`, or −1 — **without** `indexOf`, `includes`, `search` or regex.',
    examples: [{ in: 'haystack = "sadbutsad", needle = "sad"', out: '0' }, { in: 'haystack = "leetcode", needle = "leeto"', out: '-1' }],
    hints: ['Try every start position i where the needle could still fit.', 'Compare character by character; stop at the first mismatch.'],
    approach: ['For each start `i` from 0 to `n − m`, compare `needle[j]` with `haystack[i + j]` for all j. Return i on a full match. O(n·m) worst case, O(1) memory. KMP brings this to O(n + m) using a prefix table.'],
    code: code3({
      js: `
function strStr(haystack, needle) {
  const n = haystack.length, m = needle.length;
  for (let i = 0; i + m <= n; i++) {
    let j = 0;
    while (j < m && haystack[i + j] === needle[j]) j++;
    if (j === m) return i;
  }
  return -1;
}`,
      ts: `
// KMP: O(n + m)
function strStr(text: string, pat: string): number {
  if (pat === '') return 0;
  const lps = new Array<number>(pat.length).fill(0);   // longest proper prefix that is also a suffix
  for (let i = 1, len = 0; i < pat.length; ) {
    if (pat[i] === pat[len]) lps[i++] = ++len;
    else if (len) len = lps[len - 1];
    else lps[i++] = 0;
  }
  for (let i = 0, j = 0; i < text.length; ) {
    if (text[i] === pat[j]) { i++; j++; if (j === pat.length) return i - j; }
    else if (j) j = lps[j - 1];
    else i++;
  }
  return -1;
}`,
      py: `
def str_str(haystack, needle):
    n, m = len(haystack), len(needle)
    for i in range(n - m + 1):
        if haystack[i:i + m] == needle:      # slice compare: O(m)
            return i
    return -1`,
    }, { file: 'strStr' }),
    time: 'O(n·m) naive · O(n + m) KMP', space: 'O(1) · O(m)',
    test: { fn: 'strStr', starter: 'function strStr(haystack, needle) {\n  \n}\n', cases: [[['sadbutsad', 'sad'], 0], [['leetcode', 'leeto'], -1], [['hello', 'll'], 2], [['aaaab', 'aab'], 2], [['a', 'a'], 0], [['abc', 'c'], 2]] },
  },
  {
    title: 'Is subsequence', lvl: 'E', pattern: 'Two pointers', source: 'LeetCode 392',
    prompt: 'Return `true` if `s` is a subsequence of `t`: you can delete some characters from `t` (keeping order) to get `s`.',
    examples: [{ in: 's = "abc", t = "ahbgdc"', out: 'true' }, { in: 's = "axc", t = "ahbgdc"', out: 'false' }],
    hints: ['One pointer in s, one in t. Advance the s-pointer only on a match.'],
    approach: ['Walk `t` with `j`; whenever `t[j] === s[i]`, advance `i`. If `i` reaches `s.length`, every character was found in order. O(|t|) time, O(1) memory.'],
    code: code3({
      js: `
function isSubsequence(s, t) {
  let i = 0;
  for (let j = 0; j < t.length && i < s.length; j++) if (t[j] === s[i]) i++;
  return i === s.length;
}`,
      ts: `
function isSubsequence(s: string, t: string): boolean {
  let i = 0;
  for (const ch of t) if (i < s.length && ch === s[i]) i++;
  return i === s.length;
}`,
      py: `
def is_subsequence(s, t):
    it = iter(t)
    return all(ch in it for ch in s)    # "in" consumes the iterator as it searches`,
    }, { file: 'isSubsequence' }),
    time: 'O(|t|)', space: 'O(1)',
    test: { fn: 'isSubsequence', starter: 'function isSubsequence(s, t) {\n  \n}\n', cases: [[['abc', 'ahbgdc'], true], [['axc', 'ahbgdc'], false], [['', 'abc'], true], [['b', ''], false], [['aaa', 'aa'], false]] },
  },
  {
    title: 'Title case', lvl: 'E', pattern: 'Split → map → join',
    prompt: 'Capitalise the first letter of every word and lower-case the rest. Words are separated by single spaces.',
    examples: [{ in: 's = "hELLO wORLD"', out: '"Hello World"' }],
    hints: ['Split on spaces, transform each word, join again.'],
    approach: ['`s.split(" ").map(w => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase()).join(" ")`. `charAt` keeps empty words safe. O(n).'],
    code: code3({
      js: `
function titleCase(s) {
  return s.split(' ').map((w) => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase()).join(' ');
}`,
      ts: `
function titleCase(s: string): string {
  let out = '', start = true;
  for (const ch of s) {
    out += start ? ch.toUpperCase() : ch.toLowerCase();
    start = ch === ' ';
  }
  return out;
}`,
      py: `
def title_case(s):
    return " ".join(w[:1].upper() + w[1:].lower() for w in s.split(" "))
# s.title() is close, but also capitalises after apostrophes: "don't" → "Don'T"`,
    }, { file: 'titleCase' }),
    time: 'O(n)', space: 'O(n)',
    test: { fn: 'titleCase', starter: 'function titleCase(s) {\n  \n}\n', cases: [[['hELLO wORLD'], 'Hello World'], [['a'], 'A'], [[''], ''], [["don't stop"], "Don't Stop"]] },
  },
  {
    title: 'camelCase → snake_case', lvl: 'E', pattern: 'Character scan',
    prompt: 'Convert a camelCase identifier to snake_case. Every upper-case letter starts a new word.',
    examples: [{ in: 's = "userFirstName"', out: '"user_first_name"' }, { in: 's = "id"', out: '"id"' }],
    hints: ['Before an upper-case letter (not at position 0), add "_".'],
    approach: ['Walk the characters; for an upper-case letter at i > 0 append "_" + lower-case letter, otherwise append the character. Or one regex: `s.replace(/[A-Z]/g, (c, i) => (i ? "_" : "") + c.toLowerCase())`.'],
    code: code3({
      js: `
function camelToSnake(s) {
  let out = '';
  for (let i = 0; i < s.length; i++) {
    const c = s[i];
    out += c >= 'A' && c <= 'Z' ? (i ? '_' : '') + c.toLowerCase() : c;
  }
  return out;
}`,
      ts: `
const camelToSnake = (s: string): string => s.replace(/[A-Z]/g, (c, i: number) => (i ? '_' : '') + c.toLowerCase());`,
      py: `
def camel_to_snake(s):
    return "".join(("_" if i else "") + c.lower() if c.isupper() else c for i, c in enumerate(s))`,
    }, { file: 'camelToSnake' }),
    time: 'O(n)', space: 'O(n)',
    test: { fn: 'camelToSnake', starter: 'function camelToSnake(s) {\n  \n}\n', cases: [[['userFirstName'], 'user_first_name'], [['id'], 'id'], [['HTML'], 'h_t_m_l'], [['aB'], 'a_b'], [['Name'], 'name']] },
  },
  {
    title: 'Run-length compression', lvl: 'E', pattern: 'Group consecutive runs',
    prompt: 'Compress runs of equal characters: write the character, then the run length **only if it is more than 1**. `"aaabcc"` → `"a3bc2"`.',
    examples: [{ in: 's = "aaabcc"', out: '"a3bc2"' }, { in: 's = "abc"', out: '"abc"' }],
    hints: ['Remember where the current run started.', 'Close the run when the next character differs or the string ends.'],
    approach: ['Loop with a run start; at each run end push `char + (len > 1 ? len : "")`. Join once at the end. O(n).'],
    code: code3({
      js: `
function compress(s) {
  const out = [];
  for (let i = 0; i < s.length; ) {
    let j = i;
    while (j < s.length && s[j] === s[i]) j++;
    out.push(s[i] + (j - i > 1 ? j - i : ''));
    i = j;
  }
  return out.join('');
}`,
      ts: `
const compress = (s: string): string => s.replace(/(.)\\1*/g, (run, c: string) => c + (run.length > 1 ? run.length : ''));`,
      py: `
from itertools import groupby

def compress(s):
    out = []
    for ch, g in groupby(s):
        n = len(list(g))
        out.append(ch + (str(n) if n > 1 else ""))
    return "".join(out)`,
    }, { file: 'compress' }),
    time: 'O(n)', space: 'O(n)',
    test: { fn: 'compress', starter: 'function compress(s) {\n  \n}\n', cases: [[['aaabcc'], 'a3bc2'], [['abc'], 'abc'], [[''], ''], [['zzzzzzzzzzzz'], 'z12'], [['aabbaa'], 'a2b2a2']] },
  },
  {
    title: 'Roman to integer', lvl: 'E', pattern: 'Lookup + look-ahead', source: 'LeetCode 13',
    prompt: 'Convert a Roman numeral (I=1, V=5, X=10, L=50, C=100, D=500, M=1000) to an integer. A smaller symbol before a larger one is subtracted (IV = 4, IX = 9, XL = 40, CM = 900).',
    examples: [{ in: 's = "III"', out: '3' }, { in: 's = "LVIII"', out: '58' }, { in: 's = "MCMXCIV"', out: '1994' }],
    hints: ['Look up each symbol’s value.', 'If the next symbol is bigger, subtract this one instead of adding it.'],
    approach: ['Walk left to right. If `value[s[i]] < value[s[i+1]]`, subtract it; otherwise add it. O(n).'],
    code: code3({
      js: `
function romanToInt(s) {
  const v = { I: 1, V: 5, X: 10, L: 50, C: 100, D: 500, M: 1000 };
  let total = 0;
  for (let i = 0; i < s.length; i++) {
    const cur = v[s[i]], next = v[s[i + 1]] ?? 0;
    total += cur < next ? -cur : cur;
  }
  return total;
}`,
      ts: `
const VAL: Record<string, number> = { I: 1, V: 5, X: 10, L: 50, C: 100, D: 500, M: 1000 };
function romanToInt(s: string): number {
  let total = 0, prev = 0;
  for (let i = s.length - 1; i >= 0; i--) {      // right to left: subtract when smaller than the previous
    const cur = VAL[s[i]];
    total += cur < prev ? -cur : cur;
    prev = cur;
  }
  return total;
}`,
      py: `
def roman_to_int(s):
    v = {"I": 1, "V": 5, "X": 10, "L": 50, "C": 100, "D": 500, "M": 1000}
    total = 0
    for i, ch in enumerate(s):
        if i + 1 < len(s) and v[ch] < v[s[i + 1]]:
            total -= v[ch]
        else:
            total += v[ch]
    return total`,
    }, { file: 'romanToInt' }),
    time: 'O(n)', space: 'O(1)',
    test: { fn: 'romanToInt', starter: 'function romanToInt(s) {\n  \n}\n', cases: [[['III'], 3], [['LVIII'], 58], [['MCMXCIV'], 1994], [['IV'], 4], [['MMXXVI'], 2026]] },
  },
  {
    title: 'Valid parentheses', lvl: 'E', pattern: 'Stack', source: 'LeetCode 20',
    prompt: 'Given a string of `()[]{}`, return `true` if every bracket is closed by the same type, in the correct order.',
    examples: [{ in: 's = "()[]{}"', out: 'true' }, { in: 's = "(]"', out: 'false' }, { in: 's = "([)]"', out: 'false' }, { in: 's = "{[]}"', out: 'true' }],
    hints: ['The most recent unclosed bracket must be closed first — last in, first out.', 'Push openers onto a stack; for a closer, pop and check it matches.'],
    approach: ['Use a **stack**. Push every opening bracket. For a closing bracket, the stack must be non-empty and its top must be the matching opener; pop it. At the end the stack must be empty. O(n) time, O(n) memory.'],
    code: code3({
      js: `
function isValid(s) {
  const pairs = { ')': '(', ']': '[', '}': '{' };
  const stack = [];
  for (const ch of s) {
    if (ch in pairs) { if (stack.pop() !== pairs[ch]) return false; }
    else stack.push(ch);
  }
  return stack.length === 0;
}`,
      ts: `
function isValid(s: string): boolean {
  const close: Record<string, string> = { '(': ')', '[': ']', '{': '}' };
  const expect: string[] = [];
  for (const ch of s) {
    if (close[ch]) expect.push(close[ch]);          // remember which closer we need
    else if (expect.pop() !== ch) return false;
  }
  return expect.length === 0;
}`,
      py: `
def is_valid(s):
    pairs = {")": "(", "]": "[", "}": "{"}
    stack = []
    for ch in s:
        if ch in pairs:
            if not stack or stack.pop() != pairs[ch]:
                return False
        else:
            stack.append(ch)
    return not stack`,
    }, { file: 'isValid' }),
    time: 'O(n)', space: 'O(n)',
    test: { fn: 'isValid', starter: 'function isValid(s) {\n  \n}\n', cases: [[['()[]{}'], true], [['(]'], false], [['([)]'], false], [['{[]}'], true], [['('], false], [[']'], false], [[''], true]] },
  },
  {
    title: 'Reverse words in a string', lvl: 'M', pattern: 'Split → reverse → join', source: 'LeetCode 151',
    prompt: 'Reverse the order of the words. Remove leading/trailing spaces and collapse multiple spaces into one.',
    examples: [{ in: 's = "  the sky  is blue "', out: '"blue is sky the"' }],
    hints: ['Split on runs of whitespace after trimming.', 'Follow-up: can you do it without split, scanning from the end?'],
    approach: ['`s.trim().split(/\\s+/).reverse().join(" ")` — O(n). Manual version: scan from the end, find each word’s boundaries, append it to the result. Python’s `s.split()` already drops empty pieces.'],
    code: code3({
      js: `
function reverseWords(s) {
  return s.trim().split(/\\s+/).reverse().join(' ');
}`,
      ts: `
function reverseWords(s: string): string {
  const words: string[] = [];
  let i = s.length - 1;
  while (i >= 0) {
    while (i >= 0 && s[i] === ' ') i--;          // skip spaces
    if (i < 0) break;
    const end = i;
    while (i >= 0 && s[i] !== ' ') i--;          // find word start
    words.push(s.slice(i + 1, end + 1));
  }
  return words.join(' ');
}`,
      py: `
def reverse_words(s):
    return " ".join(reversed(s.split()))`,
    }, { file: 'reverseWords' }),
    time: 'O(n)', space: 'O(n)',
    test: { fn: 'reverseWords', starter: 'function reverseWords(s) {\n  \n}\n', cases: [[['the sky is blue'], 'blue is sky the'], [['  hello world  '], 'world hello'], [['a good   example'], 'example good a'], [['x'], 'x']] },
  },
  {
    title: 'Longest substring without repeating characters', lvl: 'M', pattern: 'Sliding window', source: 'LeetCode 3',
    prompt: 'Return the length of the longest substring that contains no repeated character.',
    examples: [{ in: 's = "abcabcbb"', out: '3' }, { in: 's = "bbbbb"', out: '1' }, { in: 's = "pwwkew"', out: '3' }],
    hints: ['Keep a window [left, right] with no duplicates.', 'Remember each character’s last index; on a repeat inside the window, jump left past it.'],
    approach: ['Sliding window with a map `char → last index`. For each `right`, if the character was last seen at or after `left`, move `left` to that index + 1. Track the best `right − left + 1`. O(n).'],
    code: code3({
      js: `
function lengthOfLongestSubstring(s) {
  const last = new Map();
  let left = 0, best = 0;
  for (let right = 0; right < s.length; right++) {
    if ((last.get(s[right]) ?? -1) >= left) left = last.get(s[right]) + 1;
    last.set(s[right], right);
    best = Math.max(best, right - left + 1);
  }
  return best;
}`,
      ts: `
function lengthOfLongestSubstring(s: string): number {
  const seen = new Set<string>();
  let left = 0, best = 0;
  for (let right = 0; right < s.length; right++) {
    while (seen.has(s[right])) seen.delete(s[left++]);
    seen.add(s[right]);
    best = Math.max(best, seen.size);
  }
  return best;
}`,
      py: `
def length_of_longest_substring(s):
    last, left, best = {}, 0, 0
    for right, ch in enumerate(s):
        if last.get(ch, -1) >= left:
            left = last[ch] + 1
        last[ch] = right
        best = max(best, right - left + 1)
    return best`,
    }, { file: 'longestSubstring' }),
    time: 'O(n)', space: 'O(min(n, alphabet))',
    test: { fn: 'lengthOfLongestSubstring', starter: 'function lengthOfLongestSubstring(s) {\n  \n}\n', cases: [[['abcabcbb'], 3], [['bbbbb'], 1], [['pwwkew'], 3], [[''], 0], [['abba'], 2], [['dvdf'], 3]] },
  },
  {
    title: 'Permutation in string', lvl: 'M', pattern: 'Fixed-size sliding window + counts', source: 'LeetCode 567',
    prompt: 'Return `true` if any permutation of `s1` appears as a contiguous substring of `s2`. Lower-case letters only.',
    examples: [{ in: 's1 = "ab", s2 = "eidbaooo"', out: 'true', why: '"ba" is in s2' }, { in: 's1 = "ab", s2 = "eidboaoo"', out: 'false' }],
    hints: ['A permutation has exactly the same letter counts.', 'Slide a window of length |s1| over s2, updating 26 counts as one letter enters and one leaves.'],
    approach: ['Count `s1` into 26 slots. Slide a window of the same length over `s2`, adding the entering letter and removing the leaving one. When the two count arrays are equal, return true. Each step updates 2 counts and compares 26 numbers: O(26·n) = O(n).'],
    code: code3({
      js: `
function checkInclusion(s1, s2) {
  const m = s1.length;
  if (m > s2.length) return false;
  const need = new Array(26).fill(0), win = new Array(26).fill(0);
  const k = (c) => c.charCodeAt(0) - 97;
  for (const c of s1) need[k(c)]++;
  for (let i = 0; i < s2.length; i++) {
    win[k(s2[i])]++;                       // letter enters
    if (i >= m) win[k(s2[i - m])]--;       // letter leaves
    if (i >= m - 1 && win.every((x, j) => x === need[j])) return true;
  }
  return false;
}`,
      ts: `
function checkInclusion(s1: string, s2: string): boolean {
  const key = (s: string) => [...s].sort().join('');
  const target = key(s1);
  for (let i = 0; i + s1.length <= s2.length; i++) if (key(s2.slice(i, i + s1.length)) === target) return true;
  return false;   // simpler but O(n · m log m)
}`,
      py: `
from collections import Counter

def check_inclusion(s1, s2):
    m = len(s1)
    need, win = Counter(s1), Counter(s2[:m])
    if win == need:
        return True
    for i in range(m, len(s2)):
        win[s2[i]] += 1
        win[s2[i - m]] -= 1
        if win[s2[i - m]] == 0:
            del win[s2[i - m]]
        if win == need:
            return True
    return False`,
    }, { file: 'checkInclusion' }),
    time: 'O(n)', space: 'O(1) (26 counters)',
    test: { fn: 'checkInclusion', starter: 'function checkInclusion(s1, s2) {\n  \n}\n', cases: [[['ab', 'eidbaooo'], true], [['ab', 'eidboaoo'], false], [['adc', 'dcda'], true], [['abc', 'ab'], false], [['a', 'a'], true]] },
  },
  {
    title: 'Longest palindromic substring', lvl: 'M', pattern: 'Expand around centre', source: 'LeetCode 5',
    prompt: 'Return the longest substring of `s` that is a palindrome. (The test cases have a single correct answer.)',
    examples: [{ in: 's = "cbbd"', out: '"bb"' }, { in: 's = "forgeeksskeegfor"', out: '"geeksskeeg"' }],
    hints: ['Every palindrome has a centre: one character (odd length) or the gap between two (even length).', 'From each of the 2n − 1 centres, expand outwards while both ends match.'],
    approach: ['For each index, expand around `(i, i)` and `(i, i + 1)` while `s[lo] === s[hi]`. Keep the longest span found. Each expansion is O(n), so O(n²) total with O(1) memory — the standard interview answer (Manacher’s algorithm does O(n) but is rarely expected).'],
    code: code3({
      js: `
function longestPalindrome(s) {
  let start = 0, len = s.length ? 1 : 0;
  const expand = (lo, hi) => {
    while (lo >= 0 && hi < s.length && s[lo] === s[hi]) { lo--; hi++; }
    if (hi - lo - 1 > len) { start = lo + 1; len = hi - lo - 1; }
  };
  for (let i = 0; i < s.length; i++) { expand(i, i); expand(i, i + 1); }
  return s.slice(start, start + len);
}`,
      ts: `
function longestPalindrome(s: string): string {
  let best = '';
  for (let c = 0; c < 2 * s.length - 1; c++) {      // 2n − 1 centres
    let lo = Math.floor(c / 2), hi = lo + (c % 2);
    while (lo >= 0 && hi < s.length && s[lo] === s[hi]) { lo--; hi++; }
    if (hi - lo - 1 > best.length) best = s.slice(lo + 1, hi);
  }
  return best;
}`,
      py: `
def longest_palindrome(s):
    best = s[:1]
    for i in range(len(s)):
        for lo, hi in ((i, i), (i, i + 1)):
            while lo >= 0 and hi < len(s) and s[lo] == s[hi]:
                lo, hi = lo - 1, hi + 1
            if hi - lo - 1 > len(best):
                best = s[lo + 1:hi]
    return best`,
    }, { file: 'longestPalindrome' }),
    time: 'O(n²)', space: 'O(1)',
    test: { fn: 'longestPalindrome', starter: 'function longestPalindrome(s) {\n  \n}\n', cases: [[['cbbd'], 'bb'], [['forgeeksskeegfor'], 'geeksskeeg'], [['a'], 'a'], [['racecar'], 'racecar'], [['abacdfgdcaba'], 'aba']] },
  },
];
