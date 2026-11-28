// Practice problems for "Stacks, Queues & Monotonic Stacks".
import { code3 } from '../engine/build.js';

export default [
  {
    title: 'Remove all adjacent duplicates', lvl: 'E', pattern: 'Cancellation stack', source: 'LeetCode 1047',
    prompt: 'Repeatedly remove two adjacent equal letters until none remain. Return the final string.',
    examples: [{ in: '"abbaca"', out: '"ca"' }, { in: '"azxxzy"', out: '"ay"' }],
    constraints: ['1 ≤ n ≤ 10⁵'],
    hints: ['After removing a pair, the letters around it become neighbours.', 'The top of a stack is “the letter just before”.'],
    approach: ['For each letter: if it equals the top, pop (they cancel); otherwise push. Join the stack.'],
    code: code3({
      js: `
function removeAdjacentDuplicates(s) {
  const st = [];
  for (const ch of s) {
    if (st.length && st[st.length - 1] === ch) st.pop();
    else st.push(ch);
  }
  return st.join('');
}`,
      ts: `
// two-pointer "write head" version: the output prefix acts as the stack
function removeAdjacentDuplicates(s: string): string {
  const a = [...s];
  let w = 0;
  for (const ch of a) { if (w > 0 && a[w - 1] === ch) w--; else a[w++] = ch; }
  return a.slice(0, w).join('');
}`,
      py: `
def remove_adjacent_duplicates(s):
    st = []
    for ch in s:
        if st and st[-1] == ch:
            st.pop()
        else:
            st.append(ch)
    return "".join(st)`,
    }, { file: 'removeAdjacentDuplicates' }),
    time: 'O(n)', space: 'O(n)',
    test: { fn: 'removeAdjacentDuplicates', starter: 'function removeAdjacentDuplicates(s) {\n  \n}\n', cases: [[['abbaca'], 'ca'], [['azxxzy'], 'ay'], [['aa'], ''], [['abc'], 'abc'], [['aababaab'], 'ba']] },
  },
  {
    title: 'Removing stars from a string', lvl: 'M', pattern: 'Cancellation stack', source: 'LeetCode 2390',
    prompt: 'Each `*` removes itself and the closest non-star character to its left. Return the result.',
    examples: [{ in: '"leet**cod*e"', out: '"lecoe"' }, { in: '"erase*****"', out: '""' }],
    constraints: ['1 ≤ n ≤ 10⁵', 'the operation is always possible'],
    hints: ['The closest character to the left is the stack top.'],
    approach: ['Push letters; on `*`, pop. Join.'],
    code: code3({
      js: `
function removeStars(s) {
  const st = [];
  for (const ch of s) ch === '*' ? st.pop() : st.push(ch);
  return st.join('');
}`,
      ts: `
// scan from the right, counting stars to skip
function removeStars(s: string): string {
  let skip = 0;
  const out: string[] = [];
  for (let i = s.length - 1; i >= 0; i--) {
    if (s[i] === '*') skip++;
    else if (skip > 0) skip--;
    else out.push(s[i]);
  }
  return out.reverse().join('');
}`,
      py: `
def remove_stars(s):
    st = []
    for ch in s:
        if ch == "*":
            st.pop()
        else:
            st.append(ch)
    return "".join(st)`,
    }, { file: 'removeStars' }),
    time: 'O(n)', space: 'O(n)',
    test: { fn: 'removeStars', starter: 'function removeStars(s) {\n  \n}\n', cases: [[['leet**cod*e'], 'lecoe'], [['erase*****'], ''], [['abc'], 'abc'], [['ab*c*d'], 'ad']] },
  },
  {
    title: 'Minimum remove to make valid parentheses', lvl: 'M', pattern: 'Stack of open indexes', source: 'LeetCode 1249',
    prompt: 'Remove the minimum number of `(` or `)` (anywhere) so the string becomes valid. Letters stay. Any valid answer with the minimum removals is accepted — here, return the one that removes unmatched brackets (leftmost `)` that can’t match, and `(` that are never closed).',
    examples: [{ in: '"lee(t(c)o)de)"', out: '"lee(t(c)o)de"' }, { in: '"a)b(c)d"', out: '"ab(c)d"' }, { in: '"))(("', out: '""' }],
    constraints: ['1 ≤ n ≤ 10⁵'],
    hints: ['Push indexes of `(`.', 'A `)` with an empty stack is unmatched; `(` left on the stack at the end are unmatched.'],
    approach: ['Mark unmatched `)` during the scan and leftover `(` after it; rebuild skipping marked indexes.'],
    code: code3({
      js: `
function minRemoveToMakeValid(s) {
  const chars = [...s], open = [];
  for (let i = 0; i < chars.length; i++) {
    if (chars[i] === '(') open.push(i);
    else if (chars[i] === ')') { if (open.length) open.pop(); else chars[i] = ''; }
  }
  for (const i of open) chars[i] = '';
  return chars.join('');
}`,
      ts: `
// two passes with counters, no stack
function minRemoveToMakeValid(s: string): string {
  const first: string[] = [];
  let open = 0;
  for (const ch of s) {
    if (ch === '(') { open++; first.push(ch); }
    else if (ch === ')') { if (open > 0) { open--; first.push(ch); } }
    else first.push(ch);
  }
  const out: string[] = [];
  let closes = 0;
  for (let i = first.length - 1; i >= 0; i--) {           // right-to-left: a '(' needs a ')' after it
    if (first[i] === ')') closes++;
    else if (first[i] === '(') { if (closes === 0) continue; closes--; }
    out.push(first[i]);
  }
  return out.reverse().join('');
}`,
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
    return "".join(chars)`,
    }, { file: 'minRemoveToMakeValid' }),
    time: 'O(n)', space: 'O(n)',
    test: { fn: 'minRemoveToMakeValid', starter: 'function minRemoveToMakeValid(s) {\n  \n}\n', cases: [[['lee(t(c)o)de)'], 'lee(t(c)o)de'], [['a)b(c)d'], 'ab(c)d'], [['))(('], ''], [['(a(b(c)d)'], 'a(b(c)d)'], [['abc'], 'abc']] },
  },
  {
    title: 'Minimum add to make parentheses valid', lvl: 'M', pattern: 'Depth counter', source: 'LeetCode 921',
    prompt: 'Return the minimum number of `(` or `)` to insert so the string of parentheses is valid.',
    examples: [{ in: '"())"', out: '1' }, { in: '"((("', out: '3' }],
    constraints: ['1 ≤ n ≤ 1000'],
    hints: ['One bracket type → a counter is enough.', 'A `)` at depth 0 needs an inserted `(`.'],
    approach: ['`depth` counts open brackets; a `)` at depth 0 increments `adds`; answer `adds + depth`.'],
    code: code3({
      js: `
function minAddToMakeValid(s) {
  let depth = 0, adds = 0;
  for (const ch of s) {
    if (ch === '(') depth++;
    else if (depth > 0) depth--;
    else adds++;
  }
  return adds + depth;
}`,
      ts: `
// stack version: whatever can't be matched stays on the stack
function minAddToMakeValid(s: string): number {
  const st: string[] = [];
  for (const ch of s) { if (ch === ')' && st[st.length - 1] === '(') st.pop(); else st.push(ch); }
  return st.length;
}`,
      py: `
def min_add_to_make_valid(s):
    depth = adds = 0
    for ch in s:
        if ch == "(":
            depth += 1
        elif depth:
            depth -= 1
        else:
            adds += 1
    return adds + depth`,
    }, { file: 'minAddToMakeValid' }),
    time: 'O(n)', space: 'O(1)',
    test: { fn: 'minAddToMakeValid', starter: 'function minAddToMakeValid(s) {\n  \n}\n', cases: [[['())'], 1], [['((('], 3], [['()'], 0], [['()))(('], 4], [[')('], 2]] },
  },
  {
    title: 'Baseball game', lvl: 'E', pattern: 'Stack of scores', source: 'LeetCode 682',
    prompt: 'Process operations: an integer records a score, "+" records the sum of the last two, "D" doubles the last, "C" removes the last. Return the total.',
    examples: [{ in: '["5","2","C","D","+"]', out: '30' }, { in: '["5","-2","4","C","D","9","+","+"]', out: '27' }],
    constraints: ['1 ≤ ops ≤ 1000, always valid'],
    hints: ['The “last” scores are the top of a stack.'],
    approach: ['Stack of valid scores; apply each rule to the top; sum at the end.'],
    code: code3({
      js: `
function calPoints(ops) {
  const st = [];
  for (const op of ops) {
    if (op === '+') st.push(st[st.length - 1] + st[st.length - 2]);
    else if (op === 'D') st.push(2 * st[st.length - 1]);
    else if (op === 'C') st.pop();
    else st.push(Number(op));
  }
  return st.reduce((a, b) => a + b, 0);
}`,
      ts: `
function calPoints(ops: string[]): number {
  const st: number[] = [];
  const act: Record<string, () => void> = {
    '+': () => st.push(st.at(-1)! + st.at(-2)!),
    D: () => st.push(st.at(-1)! * 2),
    C: () => { st.pop(); },
  };
  for (const op of ops) (act[op] ?? (() => st.push(Number(op))))();
  return st.reduce((a, b) => a + b, 0);
}`,
      py: `
def cal_points(ops):
    st = []
    for op in ops:
        if op == "+":
            st.append(st[-1] + st[-2])
        elif op == "D":
            st.append(2 * st[-1])
        elif op == "C":
            st.pop()
        else:
            st.append(int(op))
    return sum(st)`,
    }, { file: 'calPoints' }),
    time: 'O(n)', space: 'O(n)',
    test: { fn: 'calPoints', starter: 'function calPoints(ops) {\n  \n}\n', cases: [[[['5', '2', 'C', 'D', '+']], 30], [[['5', '-2', '4', 'C', 'D', '9', '+', '+']], 27], [[['1', 'C']], 0]] },
  },
  {
    title: 'Evaluate reverse Polish notation', lvl: 'M', pattern: 'Operand stack', source: 'LeetCode 150',
    prompt: 'Evaluate a postfix expression with + − * /. Division truncates toward zero.',
    examples: [{ in: '["2","1","+","3","*"]', out: '9' }, { in: '["4","13","5","/","+"]', out: '6' }],
    constraints: ['1 ≤ tokens ≤ 10⁴', 'always valid'],
    hints: ['Push numbers; an operator pops two.', 'The first pop is the RIGHT operand.'],
    approach: ['Stack of numbers; on an operator `b = pop`, `a = pop`, push `a op b` (truncated division).'],
    code: code3({
      js: `
function evalRPN(tokens) {
  const st = [];
  for (const t of tokens) {
    if (t === '+' || t === '-' || t === '*' || t === '/') {
      const b = st.pop(), a = st.pop();
      st.push(t === '+' ? a + b : t === '-' ? a - b : t === '*' ? a * b : Math.trunc(a / b));
    } else st.push(Number(t));
  }
  return st[0];
}`,
      ts: `
const OPS: Record<string, (a: number, b: number) => number> = { '+': (a, b) => a + b, '-': (a, b) => a - b, '*': (a, b) => a * b, '/': (a, b) => Math.trunc(a / b) };
function evalRPN(tokens: string[]): number {
  const st: number[] = [];
  for (const t of tokens) { if (t in OPS) { const b = st.pop()!, a = st.pop()!; st.push(OPS[t](a, b)); } else st.push(Number(t)); }
  return st[0];
}`,
      py: `
def eval_rpn(tokens):
    st = []
    for t in tokens:
        if t in ("+", "-", "*", "/"):
            b, a = st.pop(), st.pop()
            st.append(a + b if t == "+" else a - b if t == "-" else a * b if t == "*" else int(a / b))
        else:
            st.append(int(t))
    return st[0]`,
    }, { file: 'evalRPN' }),
    time: 'O(n)', space: 'O(n)',
    test: { fn: 'evalRPN', starter: 'function evalRPN(tokens) {\n  \n}\n', cases: [[[['2', '1', '+', '3', '*']], 9], [[['4', '13', '5', '/', '+']], 6], [[['10', '6', '9', '3', '+', '-11', '*', '/', '*', '17', '+', '5', '+']], 22], [[['-7', '2', '/']], -3], [[['42']], 42]] },
  },
  {
    title: 'Asteroid collision', lvl: 'M', pattern: 'Cancellation with a while', source: 'LeetCode 735',
    prompt: 'Positive asteroids move right, negative move left, all at the same speed. When two meet, the smaller (by absolute size) explodes; equal sizes both explode. Return the survivors.',
    examples: [{ in: '[5,10,-5]', out: '[5,10]' }, { in: '[8,-8]', out: '[]' }, { in: '[10,2,-5]', out: '[10]' }],
    constraints: ['2 ≤ n ≤ 10⁴', 'no zeros'],
    hints: ['Only a left-mover meeting right-movers on the stack collides.', 'A left-mover may destroy several right-movers in a row.'],
    approach: ['For a negative a: while the top is positive and smaller than |a|, pop. Then if the top equals |a|, pop and drop a; if the top is bigger, drop a; else push a.'],
    code: code3({
      js: `
function asteroidCollision(asteroids) {
  const st = [];
  for (const a of asteroids) {
    let alive = true;
    while (alive && a < 0 && st.length && st[st.length - 1] > 0) {
      const top = st[st.length - 1];
      if (top < -a) st.pop();
      else { if (top === -a) st.pop(); alive = false; }
    }
    if (alive) st.push(a);
  }
  return st;
}`,
      ts: `
function asteroidCollision(asteroids: number[]): number[] {
  const st: number[] = [];
  outer: for (const a of asteroids) {
    while (a < 0 && st.length && st[st.length - 1] > 0) {
      const top = st[st.length - 1];
      if (top < -a) { st.pop(); continue; }
      if (top === -a) st.pop();
      continue outer;                       // a exploded
    }
    st.push(a);
  }
  return st;
}`,
      py: `
def asteroid_collision(asteroids):
    st = []
    for a in asteroids:
        alive = True
        while alive and a < 0 and st and st[-1] > 0:
            if st[-1] < -a:
                st.pop()
            else:
                if st[-1] == -a:
                    st.pop()
                alive = False
        if alive:
            st.append(a)
    return st`,
    }, { file: 'asteroidCollision' }),
    time: 'O(n)', space: 'O(n)',
    test: { fn: 'asteroidCollision', starter: 'function asteroidCollision(asteroids) {\n  \n}\n', cases: [[[[5, 10, -5]], [5, 10]], [[[8, -8]], []], [[[10, 2, -5]], [10]], [[[-2, -1, 1, 2]], [-2, -1, 1, 2]], [[[1, -2, -2, -2]], [-2, -2, -2]]] },
  },
  {
    title: 'Decode string', lvl: 'M', pattern: 'Stack of contexts', source: 'LeetCode 394',
    prompt: 'Decode `k[encoded]` (repeat `encoded` k times); brackets can nest and k can have several digits.',
    examples: [{ in: '"3[a]2[bc]"', out: '"aaabcbc"' }, { in: '"3[a2[c]]"', out: '"accaccacc"' }],
    constraints: ['1 ≤ n ≤ 30', 'output ≤ 10⁵ characters'],
    hints: ['On `[`, save what you have built so far and the repeat count.', 'On `]`, combine the saved prefix with the repeated current string.'],
    approach: ['Stack of `[prefix, k]`. Digits build k; `[` pushes and resets; `]` pops and sets `cur = prefix + cur.repeat(k)`; letters append.'],
    code: code3({
      js: `
function decodeString(s) {
  const st = [];
  let cur = '', k = 0;
  for (const ch of s) {
    if (ch >= '0' && ch <= '9') k = k * 10 + Number(ch);
    else if (ch === '[') { st.push([cur, k]); cur = ''; k = 0; }
    else if (ch === ']') { const [prev, times] = st.pop(); cur = prev + cur.repeat(times); }
    else cur += ch;
  }
  return cur;
}`,
      ts: `
// innermost-first regex replacement until no brackets remain
function decodeString(s: string): string {
  const re = /(\\d+)\\[([a-z]*)\\]/;
  while (re.test(s)) s = s.replace(re, (_, k: string, body: string) => body.repeat(Number(k)));
  return s;
}`,
      py: `
def decode_string(s):
    st, cur, k = [], "", 0
    for ch in s:
        if ch.isdigit():
            k = k * 10 + int(ch)
        elif ch == "[":
            st.append((cur, k))
            cur, k = "", 0
        elif ch == "]":
            prev, times = st.pop()
            cur = prev + cur * times
        else:
            cur += ch
    return cur`,
    }, { file: 'decodeString' }),
    time: 'O(output)', space: 'O(output)',
    test: { fn: 'decodeString', starter: 'function decodeString(s) {\n  \n}\n', cases: [[['3[a]2[bc]'], 'aaabcbc'], [['3[a2[c]]'], 'accaccacc'], [['2[abc]3[cd]ef'], 'abcabccdcdcdef'], [['abc'], 'abc'], [['12[x]'], 'xxxxxxxxxxxx']] },
  },
  {
    title: 'Simplify path', lvl: 'M', pattern: 'Stack of directories', source: 'LeetCode 71',
    prompt: 'Convert an absolute Unix path to its canonical form: single slashes, no `.` or `..`, no trailing slash.',
    examples: [{ in: '"/home/"', out: '"/home"' }, { in: '"/a/./b/../../c/"', out: '"/c"' }, { in: '"/../"', out: '"/"' }],
    constraints: ['1 ≤ n ≤ 3000'],
    hints: ['Split on "/".', '".." pops (if possible), "." and "" are ignored.'],
    approach: ['Stack of names; push real names, pop on `..`; answer `"/" + join("/")`.'],
    code: code3({
      js: `
function simplifyPath(path) {
  const st = [];
  for (const part of path.split('/')) {
    if (part === '' || part === '.') continue;
    if (part === '..') { if (st.length) st.pop(); }
    else st.push(part);
  }
  return '/' + st.join('/');
}`,
      ts: `
const simplifyPath = (path: string): string =>
  '/' + path.split('/').reduce<string[]>((st, p) => (p === '..' ? st.slice(0, -1) : p && p !== '.' ? [...st, p] : st), []).join('/');`,
      py: `
def simplify_path(path):
    st = []
    for part in path.split("/"):
        if part == "..":
            if st:
                st.pop()
        elif part and part != ".":
            st.append(part)
    return "/" + "/".join(st)`,
    }, { file: 'simplifyPath' }),
    time: 'O(n)', space: 'O(n)',
    test: { fn: 'simplifyPath', starter: 'function simplifyPath(path) {\n  \n}\n', cases: [[['/home/'], '/home'], [['/a/./b/../../c/'], '/c'], [['/../'], '/'], [['/home//foo/'], '/home/foo'], [['/a/.../b/'], '/a/.../b']] },
  },
  {
    title: 'Daily temperatures', lvl: 'M', pattern: 'Monotonic stack (next greater)', source: 'LeetCode 739',
    prompt: 'For each day, return how many days until a warmer temperature (0 if none).',
    examples: [{ in: '[73,74,75,71,69,72,76,73]', out: '[1,1,4,2,1,1,0,0]' }],
    constraints: ['1 ≤ n ≤ 10⁵'],
    hints: ['Keep days still waiting for a warmer day.', 'A warmer day answers every cooler waiting day on top of the stack.'],
    approach: ['Stack of indexes with decreasing temperatures; for each day, pop cooler days and set `ans[j] = i − j`; push i.'],
    code: code3({
      js: `
function dailyTemperatures(t) {
  const ans = new Array(t.length).fill(0), st = [];
  for (let i = 0; i < t.length; i++) {
    while (st.length && t[st[st.length - 1]] < t[i]) {
      const j = st.pop();
      ans[j] = i - j;
    }
    st.push(i);
  }
  return ans;
}`,
      ts: `
// right-to-left with jumps: follow ans[] links instead of scanning every day
function dailyTemperatures(t: number[]): number[] {
  const n = t.length, ans = new Array<number>(n).fill(0);
  for (let i = n - 2; i >= 0; i--) {
    let j = i + 1;
    while (j < n && t[j] <= t[i]) j = ans[j] ? j + ans[j] : n;
    if (j < n) ans[i] = j - i;
  }
  return ans;
}`,
      py: `
def daily_temperatures(t):
    ans, st = [0] * len(t), []
    for i, x in enumerate(t):
        while st and t[st[-1]] < x:
            j = st.pop()
            ans[j] = i - j
        st.append(i)
    return ans`,
    }, { file: 'dailyTemperatures' }),
    time: 'O(n)', space: 'O(n)',
    test: { fn: 'dailyTemperatures', starter: 'function dailyTemperatures(t) {\n  \n}\n', cases: [[[[73, 74, 75, 71, 69, 72, 76, 73]], [1, 1, 4, 2, 1, 1, 0, 0]], [[[30, 40, 50, 60]], [1, 1, 1, 0]], [[[30, 60, 90]], [1, 1, 0]], [[[90, 80, 70]], [0, 0, 0]], [[[50, 50, 51]], [2, 1, 0]]] },
  },
  {
    title: 'Next greater element II (circular)', lvl: 'M', pattern: 'Monotonic stack, two laps', source: 'LeetCode 503',
    prompt: 'In a circular array, return for each element the next greater value going forward (wrapping around), or −1.',
    examples: [{ in: '[1,2,1]', out: '[2,-1,2]' }, { in: '[1,2,3,4,3]', out: '[2,3,4,-1,4]' }],
    constraints: ['1 ≤ n ≤ 10⁴'],
    hints: ['Walk the array twice using i % n.', 'Push indexes only on the first lap.'],
    approach: ['For i in 0..2n−1 with x = nums[i % n]: pop smaller waiting indexes and answer them with x; push i if i < n.'],
    code: code3({
      js: `
function nextGreaterElements(nums) {
  const n = nums.length, ans = new Array(n).fill(-1), st = [];
  for (let i = 0; i < 2 * n; i++) {
    const x = nums[i % n];
    while (st.length && nums[st[st.length - 1]] < x) ans[st.pop()] = x;
    if (i < n) st.push(i);
  }
  return ans;
}`,
      ts: `
// brute force reference: O(n²)
function nextGreaterElements(nums: number[]): number[] {
  const n = nums.length;
  return nums.map((x, i) => { for (let k = 1; k < n; k++) if (nums[(i + k) % n] > x) return nums[(i + k) % n]; return -1; });
}`,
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
    return ans`,
    }, { file: 'nextGreaterElements' }),
    time: 'O(n)', space: 'O(n)',
    test: { fn: 'nextGreaterElements', starter: 'function nextGreaterElements(nums) {\n  \n}\n', cases: [[[[1, 2, 1]], [2, -1, 2]], [[[1, 2, 3, 4, 3]], [2, 3, 4, -1, 4]], [[[5, 5, 5]], [-1, -1, -1]], [[[3, 1, 2]], [-1, 2, 3]]] },
  },
  {
    title: 'Stock span', lvl: 'M', pattern: 'Monotonic stack with merged spans', source: 'LeetCode 901 (array form)',
    prompt: 'For each day’s price, the span is the number of consecutive days (ending today) with price ≤ today’s. Return all spans.',
    examples: [{ in: '[100,80,60,70,60,75,85]', out: '[1,1,1,2,1,4,6]' }],
    constraints: ['1 ≤ n ≤ 10⁵'],
    hints: ['Find the previous strictly greater price.', 'When you pop a day, its span is already counted — add it.'],
    approach: ['Stack of `[price, span]` with decreasing prices. For each price, span = 1 + spans of all popped prices ≤ it; push.'],
    code: code3({
      js: `
function stockSpan(prices) {
  const st = [], out = [];
  for (const p of prices) {
    let span = 1;
    while (st.length && st[st.length - 1][0] <= p) span += st.pop()[1];
    st.push([p, span]);
    out.push(span);
  }
  return out;
}`,
      ts: `
// indexes version: span = i − previousGreaterIndex
function stockSpan(prices: number[]): number[] {
  const st: number[] = [];
  return prices.map((p, i) => {
    while (st.length && prices[st[st.length - 1]] <= p) st.pop();
    const span = st.length ? i - st[st.length - 1] : i + 1;
    st.push(i);
    return span;
  });
}`,
      py: `
def stock_span(prices):
    st, out = [], []
    for p in prices:
        span = 1
        while st and st[-1][0] <= p:
            span += st.pop()[1]
        st.append((p, span))
        out.append(span)
    return out`,
    }, { file: 'stockSpan' }),
    time: 'O(n)', space: 'O(n)',
    test: { fn: 'stockSpan', starter: 'function stockSpan(prices) {\n  \n}\n', cases: [[[[100, 80, 60, 70, 60, 75, 85]], [1, 1, 1, 2, 1, 4, 6]], [[[1, 2, 3]], [1, 2, 3]], [[[3, 2, 1]], [1, 1, 1]], [[[5, 5, 5]], [1, 2, 3]]] },
  },
  {
    title: 'Largest rectangle in histogram', lvl: 'H', pattern: 'Monotonic increasing stack + sentinel', source: 'LeetCode 84',
    prompt: 'Bars have width 1 and the given heights. Return the area of the largest rectangle inside the histogram.',
    examples: [{ in: '[2,1,5,6,2,3]', out: '10' }, { in: '[2,4]', out: '4' }],
    constraints: ['1 ≤ n ≤ 10⁵'],
    hints: ['Each bar can be the lowest bar of a rectangle stretching until a shorter bar on each side.', 'Keep increasing heights; a shorter bar finalises the taller ones.'],
    approach: ['Append a 0 sentinel. Stack of indexes with increasing heights. When height[i] is lower than the top, pop: its width is `i − newTop − 1` (or i if empty). Track the max area.'],
    code: code3({
      js: `
function largestRectangleArea(heights) {
  const st = [];
  let best = 0;
  for (let i = 0; i <= heights.length; i++) {
    const h = i === heights.length ? 0 : heights[i];
    while (st.length && heights[st[st.length - 1]] > h) {
      const height = heights[st.pop()];
      const left = st.length ? st[st.length - 1] : -1;
      best = Math.max(best, height * (i - left - 1));
    }
    st.push(i);
  }
  return best;
}`,
      ts: `
// two passes: previous smaller and next smaller, then each bar's area
function largestRectangleArea(h: number[]): number {
  const n = h.length, L = new Array<number>(n), R = new Array<number>(n);
  let st: number[] = [];
  for (let i = 0; i < n; i++) { while (st.length && h[st[st.length - 1]] >= h[i]) st.pop(); L[i] = st.length ? st[st.length - 1] : -1; st.push(i); }
  st = [];
  for (let i = n - 1; i >= 0; i--) { while (st.length && h[st[st.length - 1]] >= h[i]) st.pop(); R[i] = st.length ? st[st.length - 1] : n; st.push(i); }
  return Math.max(...h.map((x, i) => x * (R[i] - L[i] - 1)));
}`,
      py: `
def largest_rectangle_area(heights):
    st, best = [], 0
    for i, h in enumerate(heights + [0]):
        while st and heights[st[-1]] > h:
            height = heights[st.pop()]
            left = st[-1] if st else -1
            best = max(best, height * (i - left - 1))
        st.append(i)
    return best`,
    }, { file: 'largestRectangleArea' }),
    time: 'O(n)', space: 'O(n)',
    test: { fn: 'largestRectangleArea', starter: 'function largestRectangleArea(heights) {\n  \n}\n', cases: [[[[2, 1, 5, 6, 2, 3]], 10], [[[2, 4]], 4], [[[3, 3, 3]], 9], [[[1]], 1], [[[6, 2, 5, 4, 5, 1, 6]], 12], [[[0, 0]], 0]] },
  },
  {
    title: 'Remove K digits', lvl: 'M', pattern: 'Greedy monotonic stack', source: 'LeetCode 402',
    prompt: 'Remove `k` digits from the non-negative integer string `num` to make the smallest possible number. Return it without leading zeros ("0" if empty).',
    examples: [{ in: 'num = "1432219", k = 3', out: '"1219"' }, { in: 'num = "10200", k = 1', out: '"200"' }, { in: 'num = "10", k = 2', out: '"0"' }],
    constraints: ['1 ≤ k ≤ |num| ≤ 10⁵'],
    hints: ['A digit followed by a smaller digit should be removed first.', 'Leftover removals come off the end.'],
    approach: ['Stack of kept digits; pop while k > 0 and top > current digit; push. Trim k from the end, strip leading zeros.'],
    code: code3({
      js: `
function removeKdigits(num, k) {
  const st = [];
  for (const d of num) {
    while (k > 0 && st.length && st[st.length - 1] > d) { st.pop(); k--; }
    st.push(d);
  }
  while (k-- > 0) st.pop();
  let i = 0;
  while (i < st.length - 1 && st[i] === '0') i++;
  return st.length ? st.slice(i).join('') : '0';
}`,
      ts: `
// brute force for small inputs: remove the first "peak" k times — O(n·k)
function removeKdigits(num: string, k: number): string {
  let s = num;
  for (let t = 0; t < k; t++) {
    let i = 0;
    while (i + 1 < s.length && s[i] <= s[i + 1]) i++;
    s = s.slice(0, i) + s.slice(i + 1);
  }
  s = s.replace(/^0+/, '');
  return s === '' ? '0' : s;
}`,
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
    return "".join(st).lstrip("0") or "0"`,
    }, { file: 'removeKdigits' }),
    time: 'O(n)', space: 'O(n)',
    test: { fn: 'removeKdigits', starter: 'function removeKdigits(num, k) {\n  \n}\n', cases: [[['1432219', 3], '1219'], [['10200', 1], '200'], [['10', 2], '0'], [['112', 1], '11'], [['9', 1], '0'], [['123456', 3], '123']] },
  },
  {
    title: 'Validate stack sequences', lvl: 'M', pattern: 'Simulation', source: 'LeetCode 946',
    prompt: '`pushed` and `popped` are permutations of distinct values. Return `true` if `popped` could be the order of pops for pushes in the order `pushed`.',
    examples: [{ in: 'pushed = [1,2,3,4,5], popped = [4,5,3,2,1]', out: 'true' }, { in: 'popped = [4,3,5,1,2]', out: 'false' }],
    constraints: ['1 ≤ n ≤ 1000'],
    hints: ['Simulate a real stack.', 'Pop greedily whenever the top equals the next value to pop.'],
    approach: ['Push each value; while the top equals `popped[j]`, pop and advance j. Valid iff j reaches the end.'],
    code: code3({
      js: `
function validateStackSequences(pushed, popped) {
  const st = [];
  let j = 0;
  for (const x of pushed) {
    st.push(x);
    while (st.length && st[st.length - 1] === popped[j]) { st.pop(); j++; }
  }
  return j === popped.length;
}`,
      ts: `
// O(1) extra space: reuse the pushed array as the stack
function validateStackSequences(pushed: number[], popped: number[]): boolean {
  const a = [...pushed];
  let top = 0, j = 0;
  for (const x of a) {
    a[top++] = x;
    while (top > 0 && a[top - 1] === popped[j]) { top--; j++; }
  }
  return top === 0;
}`,
      py: `
def validate_stack_sequences(pushed, popped):
    st, j = [], 0
    for x in pushed:
        st.append(x)
        while st and st[-1] == popped[j]:
            st.pop()
            j += 1
    return j == len(popped)`,
    }, { file: 'validateStackSequences' }),
    time: 'O(n)', space: 'O(n)',
    test: { fn: 'validateStackSequences', starter: 'function validateStackSequences(pushed, popped) {\n  \n}\n', cases: [[[[1, 2, 3, 4, 5], [4, 5, 3, 2, 1]], true], [[[1, 2, 3, 4, 5], [4, 3, 5, 1, 2]], false], [[[1], [1]], true], [[[1, 2], [1, 2]], true], [[[2, 1, 0], [1, 2, 0]], true]] },
  },
];
