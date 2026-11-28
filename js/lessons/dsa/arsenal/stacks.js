// Arsenal 6 — Stacks, queues and monotonic stacks: LIFO/FIFO, matching, cancellation, expression evaluation, nested decoding, paths, next greater, circular, span, histogram, remove-k-digits, queue via stacks.
import { n, e, f, z, arr, code3 } from '../../../engine/build.js';

const note = (id, x, y, text) => n(id, x, y, text, { kind: 'note', icon: false });
const C = (id, x, y, label, o = {}) => n(id, x, y, label, { kind: 'cell', mono: true, ...o });
const K = (id, x, y, label, o = {}) => n(id, x, y, label, { kind: 'code', mono: true, ...o });
const stack = (id, x, yTop, items, states = {}) => items.map((v, i) => C(`${id}${i}`, x, yTop + (items.length - 1 - i) * 52, String(v), { w: 120, h: 44, state: states[i] }));

export const steps = [
  // 1 ─────────────────────────────────────────────────────────────
  {
    short: 'Stack & queue', title: 'Stack (last in, first out) and queue (first in, first out)', tag: 'concept',
    scene: { nodes: [
      ...stack('s', 220, 90, ['a', 'b', 'c'], { 2: 'active' }), note('ls', 220, 40, 'stack: push/pop at the top'),
      ...arr(['a', 'b', 'c'], { id: 'q', x: 560, y: 170, gap: 110, states: { 0: 'active' } }).nodes, note('lq', 670, 90, 'queue: in at the back, out at the front'),
      note('c', 560, 300, 'JS shift() is O(n) → use a head index or a deque')], edges: [], flows: [], h: 360 },
    facts: [['stack', 'push / pop / peek — O(1)'], ['queue', 'enqueue / dequeue — O(1) with a deque'], ['JS', 'array push/pop; shift is O(n)'], ['Python', 'list for stacks, collections.deque for queues']],
    body: [
      'A **[[stack]]** is a pile: you add (**push**) and remove (**pop**) only at the **top**, so the last item in is the first out (LIFO). A **queue** is a line: you add at the back and remove at the front, first in first out (FIFO). Both are just rules about which end you use — and those rules make certain problems trivial.',
      'Stacks remember “**what is still open / pending**” in the order you must close it: brackets, function calls, undo history, nested structures, “the nearest bigger value to the left”. Queues process things **in arrival order**: tasks, breadth-first search levels, sliding windows.',
      'In JavaScript an array is a fast stack (`push`, `pop`, `at(-1)`), but `shift()` is O(n) — for queues keep a **head index** or write a small deque. In Python use a list as a stack and `collections.deque` (`append`, `popleft`) as a queue.',
    ],
    code: code3({
      js: `
const stack = [];
stack.push('a'); stack.push('b'); stack.push('c');
console.log(stack.pop(), stack.at(-1), stack.length);   // c b 2

// queue with a head index: O(1) dequeue without shift()
class Queue {
  #items = []; #head = 0;
  enqueue(x) { this.#items.push(x); }
  dequeue() { const x = this.#items[this.#head++]; if (this.#head > 1024 && this.#head * 2 > this.#items.length) { this.#items = this.#items.slice(this.#head); this.#head = 0; } return x; }
  get size() { return this.#items.length - this.#head; }
}
const q = new Queue();
q.enqueue(1); q.enqueue(2); q.enqueue(3);
console.log(q.dequeue(), q.dequeue(), q.size);   // 1 2 1`,
      ts: `
// typed generic stack
class Stack<T> {
  private items: T[] = [];
  push(x: T): void { this.items.push(x); }
  pop(): T | undefined { return this.items.pop(); }
  peek(): T | undefined { return this.items[this.items.length - 1]; }
  get size(): number { return this.items.length; }
}
const s = new Stack<number>();
s.push(1); s.push(2);
console.log(s.peek(), s.pop(), s.size);   // 2 2 1`,
      py: `
from collections import deque

stack = ["a", "b", "c"]
print(stack.pop(), stack[-1])          # c b
q = deque([1, 2, 3])
q.append(4)
print(q.popleft(), list(q))            # 1 [2, 3, 4]`,
    }, { file: 'stackQueue' }),
  },
  // 2 ─────────────────────────────────────────────────────────────
  {
    short: 'Matching', title: 'Matching and nesting: brackets that must close in order', tag: 'code',
    scene: { nodes: [
      ...arr([...'(a)(b))('], { id: 's', x: 170, y: 90, gap: 85, states: { 6: 'bad', 7: 'bad' } }).nodes,
      ...stack('st', 280, 190, ['( @3'], { 0: 'active' }), note('n', 640, 220, 'unmatched ")" at 6 and "(" at 7 → remove both')], edges: [], flows: [], h: 330 },
    facts: [['open', 'push (its index if you need to remove it)'], ['close', 'must match the top → pop'], ['unmatched close', 'stack empty when it arrives'], ['unmatched open', 'left on the stack at the end']],
    body: [
      'Brackets are the classic stack problem: an opening bracket is pushed; a closing bracket must match the **most recent unclosed** one — the top — or the string is invalid. At the end the stack must be empty. (Valid Parentheses was in the Strings lesson.)',
      'Variants change what you do with mismatches. **Minimum Remove to Make Valid** (LeetCode 1249): push the **indexes** of `(`; a `)` with an empty stack is unmatched — mark it; `(`s still on the stack at the end are unmatched — mark them; rebuild without marked characters. **Minimum Add to Make Valid** (921): count unmatched `)` plus leftover `(`.',
      'With only one bracket type, a **counter** replaces the stack (depth +1 / −1); with several types or when positions matter, use a real stack.',
    ],
    code: code3({
      js: `
function minRemoveToMakeValid(s) {
  const chars = [...s], open = [];
  for (let i = 0; i < chars.length; i++) {
    if (chars[i] === '(') open.push(i);
    else if (chars[i] === ')') {
      if (open.length) open.pop();
      else chars[i] = '';                 // unmatched ')'
    }
  }
  for (const i of open) chars[i] = '';     // unmatched '('
  return chars.join('');
}
console.log(minRemoveToMakeValid('lee(t(c)o)de)'), minRemoveToMakeValid('))(('), minRemoveToMakeValid('(a)(b))('));   // lee(t(c)o)de  (a)(b)

function minAddToMakeValid(s) {
  let depth = 0, adds = 0;
  for (const ch of s) {
    if (ch === '(') depth++;
    else if (depth > 0) depth--;
    else adds++;                          // a ')' with nothing to close
  }
  return adds + depth;
}
console.log(minAddToMakeValid('())'), minAddToMakeValid('((('), minAddToMakeValid('()))(('));   // 1 3 4`,
      ts: `
// maximum nesting depth with a counter
const maxDepth = (s: string): number => { let d = 0, best = 0; for (const ch of s) { if (ch === '(') best = Math.max(best, ++d); else if (ch === ')') d--; } return best; };
console.log(maxDepth('(1+(2*3)+((8)/4))+1'));   // 3`,
      py: `
def min_remove_to_make_valid(s):
    chars, open_ = list(s), []
    for i, ch in enumerate(chars):
        if ch == "(":
            open_.append(i)
        elif ch == ")":
            if open_:
                open_.pop()
            else:
                chars[i] = ""
    for i in open_:
        chars[i] = ""
    return "".join(chars)

print(min_remove_to_make_valid("lee(t(c)o)de)"))   # lee(t(c)o)de`,
    }, { file: 'matching' }),
  },
  // 3 ─────────────────────────────────────────────────────────────
  {
    short: 'Cancellation', title: 'Cancellation: things that destroy the previous thing', tag: 'code',
    scene: { nodes: [
      ...arr(['5', '10', '−5'], { id: 'a', x: 230, y: 100, gap: 120, states: { 1: 'ok', 2: 'bad' } }).nodes,
      ...stack('st', 640, 70, [5, 10], { 1: 'active' }), note('n', 400, 260, '−5 moves left, hits 10 → 10 wins, −5 explodes')], edges: [], flows: [], h: 320 },
    facts: [['top', 'the most recent survivor'], ['new item', 'may cancel the top, repeatedly'], ['result', 'what remains on the stack'], ['cost', 'O(n): each item pushed/popped once']],
    body: [
      'Many problems are about a new item **cancelling the most recent survivor**: a backspace deletes the last typed character, two equal adjacent letters vanish (LeetCode 1047), a star removes the closest non-star to its left (2390), a left-moving asteroid smashes right-moving ones until it is destroyed or survives (735). The stack holds the survivors; the top is the “previous thing”.',
      'Cancellations can chain: after removing `bb` from `abba`, the two `a`s become adjacent and vanish too. A stack handles this naturally — after a pop, the **new top** is compared next. Rescanning the string repeatedly would be O(n²).',
      'Each item is pushed once and popped at most once, so even a `while` loop inside the main loop gives O(n) total — an *amortized* argument you will use for every monotonic stack.',
    ],
    code: code3({
      js: `
function removeAdjacentDuplicates(s) {
  const st = [];
  for (const ch of s) st.at(-1) === ch ? st.pop() : st.push(ch);
  return st.join('');
}
console.log(removeAdjacentDuplicates('abbaca'), removeAdjacentDuplicates('azxxzy'));   // ca ay

function asteroidCollision(asteroids) {
  const st = [];
  for (const a of asteroids) {
    let alive = true;
    while (alive && a < 0 && st.length && st.at(-1) > 0) {   // collision: top moves right, a moves left
      if (st.at(-1) < -a) st.pop();                          // top explodes, keep checking
      else { if (st.at(-1) === -a) st.pop(); alive = false; } // a explodes (both if equal)
    }
    if (alive) st.push(a);
  }
  return st;
}
console.log(asteroidCollision([5, 10, -5]), asteroidCollision([8, -8]), asteroidCollision([10, 2, -5]), asteroidCollision([-2, -1, 1, 2]));
// [ 5, 10 ] [] [ 10 ] [ -2, -1, 1, 2 ]`,
      ts: `
// removing stars: each '*' removes the closest character to its left
const removeStars = (s: string): string => { const st: string[] = []; for (const ch of s) ch === '*' ? st.pop() : st.push(ch); return st.join(''); };
console.log(removeStars('leet**cod*e'));   // lecoe`,
      py: `
def remove_adjacent_duplicates(s):
    st = []
    for ch in s:
        if st and st[-1] == ch:
            st.pop()
        else:
            st.append(ch)
    return "".join(st)

print(remove_adjacent_duplicates("abbaca"))   # ca`,
    }, { file: 'cancellation' }),
  },
  // 4 ─────────────────────────────────────────────────────────────
  {
    short: 'Evaluate', title: 'Evaluating expressions: postfix (RPN) with an operand stack', tag: 'code',
    scene: { nodes: [
      ...arr(['2', '1', '+', '3', '*'], { id: 't', x: 220, y: 90, gap: 110, states: { 2: 'active' } }).nodes,
      ...stack('st', 330, 190, [2, 1]), C('r', 680, 230, 'pop 1, pop 2 → push 2 + 1 = 3 … then 3 × 3 = 9', { w: 380 })], edges: [], flows: [], h: 360 },
    facts: [['number', 'push'], ['operator', 'pop right, pop left, push result'], ['order', 'second pop is the LEFT operand'], ['end', 'exactly one value left']],
    body: [
      'In **Reverse Polish Notation** (postfix), operators come after their operands: `2 1 + 3 *` means `(2 + 1) × 3`. No parentheses are needed. Evaluate with a stack: push numbers; on an operator, pop the **right** operand, then the **left** one, apply, push the result. **Evaluate RPN** (LeetCode 150).',
      'Order matters for `−` and `/`: the first pop is the right-hand side. Integer division in this problem truncates toward zero: `Math.trunc(a / b)` in JS, `int(a / b)` in Python (not `//`, which floors negatives).',
      'Normal (infix) expressions with precedence and parentheses — Basic Calculator I/II/III — use the same idea with a second stack for operators (Dijkstra’s shunting-yard), or a stack of partial sums with the sign of each term.',
    ],
    code: code3({
      js: `
function evalRPN(tokens) {
  const st = [];
  const ops = { '+': (a, b) => a + b, '-': (a, b) => a - b, '*': (a, b) => a * b, '/': (a, b) => Math.trunc(a / b) };
  for (const t of tokens) {
    if (t in ops) { const b = st.pop(), a = st.pop(); st.push(ops[t](a, b)); }
    else st.push(Number(t));
  }
  return st[0];
}
console.log(evalRPN(['2', '1', '+', '3', '*']), evalRPN(['4', '13', '5', '/', '+']), evalRPN(['10', '6', '9', '3', '+', '-11', '*', '/', '*', '17', '+', '5', '+']));   // 9 6 22

// baseball game: "+" sum of last two, "D" double last, "C" cancel last
function calPoints(ops) {
  const st = [];
  for (const op of ops) {
    if (op === '+') st.push(st.at(-1) + st.at(-2));
    else if (op === 'D') st.push(2 * st.at(-1));
    else if (op === 'C') st.pop();
    else st.push(Number(op));
  }
  return st.reduce((a, b) => a + b, 0);
}
console.log(calPoints(['5', '2', 'C', 'D', '+']));   // 30`,
      ts: `
// calculator with + - * / and no parentheses: push signed terms, fold * and / immediately
function calculate(s: string): number {
  const st: number[] = [];
  let num = 0, op = '+';
  for (let i = 0; i <= s.length; i++) {
    const ch = s[i] ?? '+';
    if (ch >= '0' && ch <= '9') num = num * 10 + Number(ch);
    else if (ch !== ' ') {
      if (op === '+') st.push(num); else if (op === '-') st.push(-num);
      else if (op === '*') st.push(st.pop()! * num); else st.push(Math.trunc(st.pop()! / num));
      op = ch; num = 0;
    }
  }
  return st.reduce((a, b) => a + b, 0);
}
console.log(calculate('3+2*2'), calculate(' 3/2 '), calculate('14-3/2'));   // 7 1 13`,
      py: `
def eval_rpn(tokens):
    st = []
    for t in tokens:
        if t in "+-*/":
            b, a = st.pop(), st.pop()
            st.append(a + b if t == "+" else a - b if t == "-" else a * b if t == "*" else int(a / b))
        else:
            st.append(int(t))
    return st[0]

print(eval_rpn(["4", "13", "5", "/", "+"]), eval_rpn(["-7", "2", "/"]))   # 6 -3`,
    }, { file: 'evaluate' }),
  },
  // 5 ─────────────────────────────────────────────────────────────
  {
    short: 'Nested decoding', title: 'Nested structures: decode “3[a2[c]]” with a stack of contexts', tag: 'code',
    scene: { nodes: [
      K('in', 170, 90, '3[a2[c]]'), ...stack('st', 450, 60, ['("", 3)', '("a", 2)'], { 1: 'active' }),
      C('cur', 760, 120, 'cur = "c"'), C('r', 470, 290, ']' + ' → cur = "a" + "c"×2 = "acc" … → "accaccacc"', { state: 'ok', w: 480 })], edges: [], flows: [], h: 360 },
    facts: [['[', 'push (string so far, repeat count); reset'], [']', 'pop → prev + cur × count'], ['digits', 'may be multi-digit'], ['same idea', 'nested lists, JSON, directories']],
    body: [
      '**Decode String** (LeetCode 394): `k[encoded]` means repeat `encoded` k times, and brackets nest. When you enter a bracket, the work outside it is **suspended** — exactly what a stack stores. On `[`, push the pair (string built so far, repeat count) and start a fresh current string. On `]`, pop the pair and set `current = previous + current.repeat(count)`.',
      'Counts can have several digits (`12[ab]`), so build the number digit by digit. Letters simply append to the current string.',
      'This “push the outer context, work on the inner one, combine on the way out” pattern parses any nested format: arithmetic with parentheses, nested lists (`[1,[2,[3]]]`), file paths, HTML tags. It is also exactly what recursion does with the call stack.',
    ],
    code: code3({
      js: `
function decodeString(s) {
  const st = [];
  let cur = '', num = 0;
  for (const ch of s) {
    if (ch >= '0' && ch <= '9') num = num * 10 + Number(ch);
    else if (ch === '[') { st.push([cur, num]); cur = ''; num = 0; }
    else if (ch === ']') { const [prev, k] = st.pop(); cur = prev + cur.repeat(k); }
    else cur += ch;
  }
  return cur;
}
console.log(decodeString('3[a]2[bc]'), decodeString('3[a2[c]]'), decodeString('2[abc]3[cd]ef'), decodeString('10[x]').length);   // aaabcbc accaccacc abcabccdcdcdef 10`,
      ts: `
// the recursive version — the call stack plays the role of the explicit stack
function decodeRec(s: string): string {
  let i = 0;
  const parse = (): string => {
    let out = '';
    while (i < s.length && s[i] !== ']') {
      if (/\\d/.test(s[i])) {
        let k = 0;
        while (/\\d/.test(s[i])) k = k * 10 + Number(s[i++]);
        i++;                                  // skip '['
        const inner = parse();
        i++;                                  // skip ']'
        out += inner.repeat(k);
      } else out += s[i++];
    }
    return out;
  };
  return parse();
}
console.log(decodeRec('3[a2[c]]'));   // accaccacc`,
      py: `
def decode_string(s):
    st, cur, num = [], "", 0
    for ch in s:
        if ch.isdigit():
            num = num * 10 + int(ch)
        elif ch == "[":
            st.append((cur, num))
            cur, num = "", 0
        elif ch == "]":
            prev, k = st.pop()
            cur = prev + cur * k
        else:
            cur += ch
    return cur

print(decode_string("3[a2[c]]"))   # accaccacc`,
    }, { file: 'decodeString' }),
  },
  // 6 ─────────────────────────────────────────────────────────────
  {
    short: 'Paths', title: 'Simplify a Unix path: a stack of directory names', tag: 'code',
    scene: { nodes: [
      K('in', 200, 90, '/a/./b/../../c/'), ...stack('st', 560, 60, ['a', 'b'], { 1: 'bad' }),
      C('r', 400, 280, '"." stay · ".." pop · name push → "/c"', { state: 'ok', w: 420 })], edges: [], flows: [], h: 340 },
    facts: [['split', 'on "/" and skip empties'], ['"."', 'ignore'], ['".."', 'pop if possible'], ['join', '"/" + stack.join("/")']],
    body: [
      '**Simplify Path** (LeetCode 71): turn `/a/./b/../../c/` into the canonical `/c`. Split on `/`; skip empty parts (from `//` or trailing slashes) and `.` (current directory); `..` goes **up** one level — pop, if there is anything to pop (you can’t go above root); any other name is a directory to enter — push.',
      'The result is `/` followed by the stack joined with `/`. This is the same logic as browser history (back = pop) and undo stacks.',
      'Edge cases worth testing: `/../` (stays `/`), `/home//foo/` (double slash), names like `...` (a valid directory name, not special).',
    ],
    code: code3({
      js: `
function simplifyPath(path) {
  const st = [];
  for (const part of path.split('/')) {
    if (part === '' || part === '.') continue;
    if (part === '..') st.pop();          // pop on empty is harmless in JS
    else st.push(part);
  }
  return '/' + st.join('/');
}
console.log(simplifyPath('/a/./b/../../c/'), simplifyPath('/../'), simplifyPath('/home//foo/'), simplifyPath('/a/.../b'));   // /c / /home/foo /a/.../b`,
      ts: `
// browser history: visit pushes and clears "forward"; back/forward move between two stacks
class History {
  private back: string[]; private fwd: string[] = [];
  constructor(home: string) { this.back = [home]; }
  visit(url: string): void { this.back.push(url); this.fwd = []; }
  goBack(): string { if (this.back.length > 1) this.fwd.push(this.back.pop()!); return this.back[this.back.length - 1]; }
  goForward(): string { if (this.fwd.length) this.back.push(this.fwd.pop()!); return this.back[this.back.length - 1]; }
}
const h = new History('a.com'); h.visit('b.com'); h.visit('c.com');
console.log(h.goBack(), h.goBack(), h.goForward());   // b.com a.com b.com`,
      py: `
def simplify_path(path):
    st = []
    for part in path.split("/"):
        if part in ("", "."):
            continue
        if part == "..":
            if st:
                st.pop()
        else:
            st.append(part)
    return "/" + "/".join(st)

print(simplify_path("/a/./b/../../c/"), simplify_path("/../"))   # /c /`,
    }, { file: 'simplifyPath' }),
  },
  // 7 ─────────────────────────────────────────────────────────────
  {
    short: 'Next greater', title: 'Monotonic stack: the next greater element for everyone in O(n)', tag: 'concept',
    scene: { nodes: [
      ...arr([73, 74, 75, 71, 69, 72, 76, 73], { id: 't', x: 160, y: 90, gap: 90, states: { 5: 'active' } }).nodes,
      ...stack('st', 330, 190, ['75 @2', '71 @3', '69 @4'], { 1: 'bad', 2: 'bad' }),
      C('r', 700, 250, '72 arrives: pops 69 (ans 1 day) and 71 (ans 2 days)', { w: 380 })], edges: [], flows: [], h: 380 },
    facts: [['stack holds', 'indexes still waiting for an answer'], ['invariant', 'values decreasing from bottom to top'], ['new value', 'answers every smaller top, then is pushed'], ['cost', 'O(n): each index pushed/popped once']],
    body: [
      '“For each element, find the **next element to the right that is bigger**” — brute force scans right from every position, O(n²). A **[[monotonic-stack|monotonic stack]]** does it in one pass: the stack holds indexes that are **still waiting** for a bigger value, and their values are decreasing from bottom to top.',
      'When a new value arrives, it is the answer for **every waiting index with a smaller value** — and those are exactly at the top of the stack. Pop them all, record the answer (the new index, or the distance), then push the new index. Anything left at the end has no greater element (−1 or 0).',
      '**Daily Temperatures** (LeetCode 739) asks for the distance; **Next Greater Element I** (496) uses a map from value to answer. Flip the comparison for next **smaller**; scan from the right (or keep popped info) for **previous** greater/smaller.',
    ],
    code: code3({
      js: `
function dailyTemperatures(t) {
  const ans = new Array(t.length).fill(0), st = [];   // st: indexes with decreasing temperatures
  for (let i = 0; i < t.length; i++) {
    while (st.length && t[st.at(-1)] < t[i]) {
      const j = st.pop();
      ans[j] = i - j;                                  // i is j's next warmer day
    }
    st.push(i);
  }
  return ans;
}
console.log(dailyTemperatures([73, 74, 75, 71, 69, 72, 76, 73]));   // [ 1, 1, 4, 2, 1, 1, 0, 0 ]

// next greater VALUE for a subset of numbers (LeetCode 496)
function nextGreaterElement(nums1, nums2) {
  const next = new Map(), st = [];
  for (const x of nums2) { while (st.length && st.at(-1) < x) next.set(st.pop(), x); st.push(x); }
  return nums1.map((x) => next.get(x) ?? -1);
}
console.log(nextGreaterElement([4, 1, 2], [1, 3, 4, 2]));   // [ -1, 3, -1 ]`,
      ts: `
// previous smaller element (scan left to right, keep increasing stack)
function previousSmaller(a: number[]): number[] {
  const out: number[] = [], st: number[] = [];
  for (const x of a) {
    while (st.length && st[st.length - 1] >= x) st.pop();
    out.push(st.length ? st[st.length - 1] : -1);
    st.push(x);
  }
  return out;
}
console.log(previousSmaller([3, 7, 8, 4, 6]));   // [ -1, 3, 7, 3, 4 ]`,
      py: `
def daily_temperatures(t):
    ans, st = [0] * len(t), []
    for i, x in enumerate(t):
        while st and t[st[-1]] < x:
            j = st.pop()
            ans[j] = i - j
        st.append(i)
    return ans

print(daily_temperatures([30, 40, 50, 60]), daily_temperatures([30, 60, 90]))   # [1, 1, 1, 0] [1, 1, 0]`,
    }, { file: 'nextGreater' }),
  },
  // 8 ─────────────────────────────────────────────────────────────
  {
    short: 'Circular & span', title: 'Variations: circular arrays and the stock span', tag: 'code',
    scene: { nodes: [
      ...arr([1, 2, 1], { id: 'a', x: 200, y: 90, gap: 100 }).nodes, ...arr([1, 2, 1], { id: 'b', x: 500, y: 90, gap: 100, states: { 0: 'warn', 1: 'warn', 2: 'warn' } }).nodes,
      note('c', 400, 200, 'circular: walk the array twice (i % n)'),
      ...arr([100, 80, 60, 70, 60, 75, 85], { id: 's', x: 170, y: 300, gap: 95, states: { 6: 'active' } }).nodes],
      edges: [], flows: [], h: 380 },
    facts: [['circular', 'loop i from 0 to 2n − 1, use i % n'], ['push', 'only during the first pass'], ['span', 'days back with price ≤ today'], ['span stack', '(price, span) pairs, decreasing prices']],
    body: [
      '**Next Greater Element II** (LeetCode 503): the array is circular — after the last element you continue at the first. Simulate going around twice: loop `i` from 0 to `2n − 1` and use `i % n`. Only push indexes during the first lap; the second lap just answers the ones still waiting.',
      '**Online Stock Span** (901): for each day, how many consecutive days up to today had a price ≤ today’s? That is “distance to the previous **greater** price”. Keep a stack of `(price, span)` with decreasing prices; when today’s price arrives, pop every smaller-or-equal price and **add its span** to today’s — the popped days are all covered. Push `(price, span)`.',
      'Folding the popped spans into today is what keeps it O(1) amortized: each day is popped once, carrying its whole block with it.',
    ],
    code: code3({
      js: `
function nextGreaterElements(nums) {
  const n = nums.length, ans = new Array(n).fill(-1), st = [];
  for (let i = 0; i < 2 * n; i++) {
    const x = nums[i % n];
    while (st.length && nums[st.at(-1)] < x) ans[st.pop()] = x;
    if (i < n) st.push(i);
  }
  return ans;
}
console.log(nextGreaterElements([1, 2, 1]), nextGreaterElements([1, 2, 3, 4, 3]));   // [ 2, -1, 2 ] [ 2, 3, 4, -1, 4 ]

function stockSpan(prices) {
  const st = [], out = [];                 // st: [price, span] with decreasing prices
  for (const p of prices) {
    let span = 1;
    while (st.length && st.at(-1)[0] <= p) span += st.pop()[1];
    st.push([p, span]);
    out.push(span);
  }
  return out;
}
console.log(stockSpan([100, 80, 60, 70, 60, 75, 85]));   // [ 1, 1, 1, 2, 1, 4, 6 ]`,
      ts: `
// class form, as LeetCode asks (one price at a time)
class StockSpanner {
  private st: [number, number][] = [];
  next(price: number): number {
    let span = 1;
    while (this.st.length && this.st[this.st.length - 1][0] <= price) span += this.st.pop()![1];
    this.st.push([price, span]);
    return span;
  }
}
const sp = new StockSpanner();
console.log([100, 80, 60, 70].map((p) => sp.next(p)));   // [ 1, 1, 1, 2 ]`,
      py: `
def next_greater_elements(nums):
    n = len(nums)
    ans, st = [-1] * n, []
    for i in range(2 * n):
        x = nums[i % n]
        while st and nums[st[-1]] < x:
            ans[st.pop()] = x
        if i < n:
            st.append(i)
    return ans

print(next_greater_elements([1, 2, 1]))   # [2, -1, 2]`,
    }, { file: 'circularSpan' }),
  },
  // 9 ─────────────────────────────────────────────────────────────
  {
    short: 'Histogram', title: 'Largest rectangle in a histogram: how far can each bar stretch?', tag: 'internals',
    scene: { nodes: [
      ...arr([2, 1, 5, 6, 2, 3], { id: 'h', x: 220, y: 90, gap: 105, states: { 2: 'ok', 3: 'ok' } }).nodes,
      C('r', 420, 230, 'bar 5 stretches over [5, 6] → 5 × 2 = 10', { state: 'ok', w: 400 }),
      note('n', 470, 320, 'a bar’s rectangle ends where a SHORTER bar appears on either side')], edges: [], flows: [], h: 370 },
    facts: [['for each bar', 'height × (right smaller − left smaller − 1)'], ['stack', 'indexes with increasing heights'], ['pop', 'when a shorter bar arrives → its rectangle is final'], ['sentinel', 'a 0 at the end flushes the stack']],
    body: [
      '**Largest Rectangle in Histogram** (LeetCode 84, hard): the best rectangle uses some bar as its **lowest** bar and stretches left and right until a **shorter** bar blocks it. So for each bar we need its previous-smaller and next-smaller indexes — two monotonic-stack questions.',
      'One pass does both: keep indexes with **increasing** heights. When a shorter bar arrives at i, every taller bar on top has found its next-smaller (i); pop it, and its previous-smaller is the new top of the stack. Width = `i − newTop − 1` (or `i` if the stack is empty). Append a **0-height sentinel** so everything gets popped at the end.',
      'This is the toughest classic stack problem, and it unlocks **Maximal Rectangle** in a binary matrix (85: run it on each row’s column heights) and **Sum of Subarray Minimums** (907: each element’s contribution uses the same previous/next smaller bounds).',
    ],
    code: code3({
      js: `
function largestRectangleArea(heights) {
  const st = [];
  let best = 0;
  for (let i = 0; i <= heights.length; i++) {
    const h = i === heights.length ? 0 : heights[i];       // sentinel flushes the stack
    while (st.length && heights[st.at(-1)] > h) {
      const height = heights[st.pop()];
      const left = st.length ? st.at(-1) : -1;              // previous smaller
      best = Math.max(best, height * (i - left - 1));       // i is next smaller
    }
    st.push(i);
  }
  return best;
}
console.log(largestRectangleArea([2, 1, 5, 6, 2, 3]), largestRectangleArea([2, 4]), largestRectangleArea([3, 3, 3]));   // 10 4 9`,
      ts: `
// maximal rectangle of 1s in a binary matrix: histogram per row
function maximalRectangle(m: string[][]): number {
  if (!m.length) return 0;
  const h = new Array<number>(m[0].length).fill(0);
  let best = 0;
  for (const row of m) {
    row.forEach((v, c) => { h[c] = v === '1' ? h[c] + 1 : 0; });
    const st: number[] = [];
    for (let i = 0; i <= h.length; i++) {
      const cur = i === h.length ? 0 : h[i];
      while (st.length && h[st[st.length - 1]] > cur) { const ht = h[st.pop()!]; best = Math.max(best, ht * (i - (st.length ? st[st.length - 1] : -1) - 1)); }
      st.push(i);
    }
  }
  return best;
}
console.log(maximalRectangle(['10100', '10111', '11111', '10010'].map((r) => r.split(''))));   // 6`,
      py: `
def largest_rectangle_area(heights):
    st, best = [], 0
    for i, h in enumerate(heights + [0]):
        while st and heights[st[-1]] > h:
            height = heights[st.pop()]
            left = st[-1] if st else -1
            best = max(best, height * (i - left - 1))
        st.append(i)
    return best

print(largest_rectangle_area([2, 1, 5, 6, 2, 3]))   # 10`,
    }, { file: 'histogram' }),
  },
  // 10 ────────────────────────────────────────────────────────────
  {
    short: 'Greedy stack', title: 'Monotonic stack as a greedy: remove k digits for the smallest number', tag: 'concept',
    scene: { nodes: [
      ...arr([...'1432219'], { id: 'd', x: 180, y: 90, gap: 95, states: { 1: 'bad', 2: 'bad', 4: 'bad' } }).nodes,
      ...stack('st', 330, 180, ['1', '2', '1', '9']), C('r', 700, 240, 'k = 3 → "1219"', { state: 'ok' }),
      note('n', 640, 330, 'a bigger digit before a smaller one should go first')], edges: [], flows: [], h: 400 },
    facts: [['rule', 'while k > 0 and top > digit: pop'], ['stack', 'digits kept so far, non-decreasing'], ['leftover k', 'remove from the end'], ['cleanup', 'strip leading zeros, "" → "0"']],
    body: [
      '**Remove K Digits** (LeetCode 402): delete k digits from a number string to make it as small as possible. The leftmost digits matter most, so whenever a digit is **bigger than the next one**, deleting it helps. Keep a stack of chosen digits; for each new digit, while you still may delete and the top is **bigger**, pop it. Then push.',
      'If deletions remain at the end, the stack is non-decreasing, so remove from the **end**. Strip leading zeros; an empty result means "0".',
      'The same “pop while the new item makes the top a worse choice” greedy builds the **smallest subsequence of distinct characters** (316/1081: also check the popped letter appears again later), the **most competitive subsequence** (1673), and **create maximum number** (321).',
    ],
    code: code3({
      js: `
function removeKdigits(num, k) {
  const st = [];
  for (const d of num) {
    while (k > 0 && st.length && st.at(-1) > d) { st.pop(); k--; }
    st.push(d);
  }
  st.length -= k;                                  // still need to delete → drop from the end
  const s = st.join('').replace(/^0+/, '');
  return s === '' ? '0' : s;
}
console.log(removeKdigits('1432219', 3), removeKdigits('10200', 1), removeKdigits('10', 2), removeKdigits('112', 1));   // 1219 200 0 11`,
      ts: `
// smallest subsequence containing every distinct letter once (LeetCode 316/1081)
function smallestSubsequence(s: string): string {
  const last = new Map<string, number>(), st: string[] = [], inSt = new Set<string>();
  [...s].forEach((ch, i) => last.set(ch, i));
  [...s].forEach((ch, i) => {
    if (inSt.has(ch)) return;
    while (st.length && st[st.length - 1] > ch && last.get(st[st.length - 1])! > i) inSt.delete(st.pop()!);
    st.push(ch); inSt.add(ch);
  });
  return st.join('');
}
console.log(smallestSubsequence('bcabc'), smallestSubsequence('cbacdcbc'));   // abc acdb`,
      py: `
def remove_kdigits(num, k):
    st = []
    for d in num:
        while k and st and st[-1] > d:
            st.pop()
            k -= 1
        st.append(d)
    if k:
        st = st[:-k]
    return "".join(st).lstrip("0") or "0"

print(remove_kdigits("1432219", 3), remove_kdigits("10200", 1))   # 1219 200`,
    }, { file: 'removeKdigits' }),
  },
  // 11 ────────────────────────────────────────────────────────────
  {
    short: 'Queues', title: 'Queues from stacks, and checking push/pop sequences', tag: 'code',
    scene: { nodes: [
      ...stack('in', 260, 80, [1, 2, 3]), note('li', 260, 40, 'in-stack'), ...stack('out', 620, 80, [3, 2, 1], { 2: 'active' }), note('lo', 620, 40, 'out-stack'),
      C('r', 440, 300, 'out empty? pour everything from in → order reverses → FIFO', { w: 520 })], edges: [e('in2', 'out2', 'pour')], flows: [], h: 360 },
    facts: [['push', 'onto in'], ['pop', 'from out; refill from in when empty'], ['amortized', 'O(1): each item moved once'], ['simulate', 'replay pushes, pop greedily']],
    body: [
      '**Implement Queue using Stacks** (LeetCode 232): keep an **in** stack for pushes and an **out** stack for pops. When `out` is empty and you need the front, pour everything from `in` into `out` — the order reverses, so the oldest item ends up on top. Each item is moved at most once: O(1) **amortized** per operation.',
      '**Validate Stack Sequences** (946): given the order items were pushed and a claimed pop order, could it happen? **Simulate**: push items in order, and after each push pop greedily while the top equals the next expected pop. Valid if everything gets popped.',
      'Simulation with a real stack is often the clearest proof — and it is how you check claims about any LIFO process (call stacks, train shunting yards, undo logs).',
    ],
    code: code3({
      js: `
class MyQueue {
  #in = []; #out = [];
  push(x) { this.#in.push(x); }
  #refill() { if (!this.#out.length) while (this.#in.length) this.#out.push(this.#in.pop()); }
  pop() { this.#refill(); return this.#out.pop(); }
  peek() { this.#refill(); return this.#out.at(-1); }
  empty() { return !this.#in.length && !this.#out.length; }
}
const q = new MyQueue();
q.push(1); q.push(2);
console.log(q.peek(), q.pop(), q.empty(), q.pop(), q.empty());   // 1 1 false 2 true

function validateStackSequences(pushed, popped) {
  const st = [];
  let j = 0;
  for (const x of pushed) {
    st.push(x);
    while (st.length && st.at(-1) === popped[j]) { st.pop(); j++; }
  }
  return j === popped.length;
}
console.log(validateStackSequences([1, 2, 3, 4, 5], [4, 5, 3, 2, 1]), validateStackSequences([1, 2, 3, 4, 5], [4, 3, 5, 1, 2]));   // true false`,
      ts: `
// stack using one queue: rotate after each push so the newest is at the front
class MyStack {
  private q: number[] = [];
  push(x: number): void { this.q.push(x); for (let i = 1; i < this.q.length; i++) this.q.push(this.q.shift()!); }
  pop(): number | undefined { return this.q.shift(); }
  top(): number | undefined { return this.q[0]; }
}
const ms = new MyStack(); ms.push(1); ms.push(2);
console.log(ms.top(), ms.pop(), ms.top());   // 2 2 1`,
      py: `
def validate_stack_sequences(pushed, popped):
    st, j = [], 0
    for x in pushed:
        st.append(x)
        while st and st[-1] == popped[j]:
            st.pop()
            j += 1
    return j == len(popped)

print(validate_stack_sequences([1, 2, 3, 4, 5], [4, 5, 3, 2, 1]))   # True`,
    }, { file: 'queuesFromStacks' }),
  },
  // 12 ────────────────────────────────────────────────────────────
  {
    short: 'Stack sheet', title: 'The stack cheat sheet: signals and templates', tag: 'internals',
    scene: { zones: [z('s', 40, 40, 880, 360, 'signal → stack template', 'build')], nodes: [
      K('a', 250, 110, 'brackets / nesting → push open, match close'), K('b', 700, 110, 'undo / cancels previous → pop on cancel'),
      K('c', 250, 200, 'postfix / calculator → operand stack'), K('d', 700, 200, 'k[...] / nested → stack of contexts'),
      K('e2', 250, 290, 'next/prev greater/smaller → monotonic'), K('f2', 700, 290, 'how far can it extend → bounds from stack'),
      K('g', 470, 370, 'smallest/largest subsequence → greedy pop')], edges: [], flows: [], h: 430 },
    facts: [['every op', 'O(1) push/pop'], ['monotonic loops', 'O(n) amortized'], ['store', 'indexes when you need distances'], ['JS queues', 'avoid shift() on big arrays']],
    body: [
      `<table class="t"><tr><th>Signal</th><th>Stack holds</th><th>On a new item</th><th>Classics</th></tr>
<tr><td>brackets, tags, nesting</td><td>open items (or indexes)</td><td>close → must match top</td><td>20, 1249, 921</td></tr>
<tr><td>cancels the previous one</td><td>survivors</td><td>pop while it cancels</td><td>1047, 2390, 735, 844</td></tr>
<tr><td>postfix / calculator</td><td>operands</td><td>operator → pop 2, push result</td><td>150, 227, 682</td></tr>
<tr><td>nested encoding / paths</td><td>outer contexts</td><td><code>[</code> push, <code>]</code> pop + combine</td><td>394, 71</td></tr>
<tr><td>next greater / warmer</td><td>indexes waiting, decreasing</td><td>pop smaller → answer them</td><td>739, 496, 503</td></tr>
<tr><td>span / previous greater</td><td>(value, span), decreasing</td><td>pop ≤, add spans</td><td>901</td></tr>
<tr><td>how far a bar extends</td><td>indexes, increasing</td><td>pop taller → width from new top</td><td>84, 85, 907</td></tr>
<tr><td>smallest result by deleting</td><td>chosen digits/letters</td><td>pop bigger while allowed</td><td>402, 316</td></tr></table>`,
      'The monotonic-stack question to ask: **“for each element, who is the nearest element to the left/right that is bigger/smaller?”** If the problem can be phrased that way, it is O(n) with a stack.',
      'The **Practice** tab has 15 problems: removing duplicates and stars, valid parentheses repairs, baseball game, RPN, asteroids, decode string, simplify path, daily temperatures, circular next greater, stock span, histogram, remove k digits and stack sequences.',
    ],
    code: code3({
      js: `
// generic "next greater to the right" — returns indexes (-1 if none)
function nextGreaterIndex(a) {
  const ans = new Array(a.length).fill(-1), st = [];
  a.forEach((x, i) => { while (st.length && a[st.at(-1)] < x) ans[st.pop()] = i; st.push(i); });
  return ans;
}
console.log(nextGreaterIndex([2, 1, 2, 4, 3]));   // [ 3, 2, 3, -1, -1 ]`,
      ts: `
// generic: nearest index to the LEFT whose value is strictly smaller
function prevSmallerIndex(a: number[]): number[] {
  const st: number[] = [], out: number[] = [];
  a.forEach((x, i) => {
    while (st.length && a[st[st.length - 1]] >= x) st.pop();
    out.push(st.length ? st[st.length - 1] : -1);
    st.push(i);
  });
  return out;
}
console.log(prevSmallerIndex([3, 1, 4, 2]));   // [ -1, -1, 1, 1 ]`,
      py: `
def next_greater_index(a):
    ans, st = [-1] * len(a), []
    for i, x in enumerate(a):
        while st and a[st[-1]] < x:
            ans[st.pop()] = i
        st.append(i)
    return ans

print(next_greater_index([2, 1, 2, 4, 3]))   # [3, 2, 3, -1, -1]`,
    }, { file: 'stackSheet' }),
  },
];
