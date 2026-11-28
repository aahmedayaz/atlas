import { code3 } from '../engine/build.js';

export default {
  title: 'Stacks and queues: what to deal with next',
  intro: 'A stack and a queue are just rules about which item comes out next — the newest, or the oldest. Those two rules quietly solve brackets, undo, calculators, nested data and the surprisingly powerful “nearest bigger value” family of problems.',
  chapters: [
    {
      level: 1, title: 'Plates and lines',
      text: [
        'A **stack** is a pile of plates: you put on and take off the top, so the newest leaves first. A **queue** is a line: people join at the back and leave from the front, so the oldest leaves first.',
        'In JavaScript an array is a fine stack (`push`, `pop`); for a queue avoid `shift()` on big arrays, which moves every element. In Python use a list for stacks and `deque` for queues.',
      ],
      code: code3({ js: `const st = [1, 2];\nst.push(3);\nconsole.log(st.pop(), st);   // 3 [ 1, 2 ]`, ts: `const peekTop = <T,>(s: T[]): T | undefined => s[s.length - 1];`, py: `from collections import deque\nq = deque([1, 2])\nq.append(3)\nprint(q.popleft(), list(q))   # 1 [2, 3]` }, { file: 'plates' }),
      words: [['LIFO', 'Last in, first out (stack).'], ['FIFO', 'First in, first out (queue).']],
      example: 'Undo in an editor is a stack; a printer’s job list is a queue.',
      remember: 'Stack: newest first. Queue: oldest first.',
      check: ['Push 1, 2, 3 then pop twice — what is left?', '[1].'],
    },
    {
      level: 1, title: 'Brackets',
      text: [
        'Every closing bracket must match the **most recently opened** one that is still open — the top of a stack. Push openers; when a closer arrives, the top must be its partner.',
        'At the end, anything still on the stack was never closed.',
      ],
      code: code3({ js: `const ok = (s) => { const st = []; const pair = { ')': '(', ']': '[' }; for (const c of s) { if (c in pair) { if (st.pop() !== pair[c]) return false; } else st.push(c); } return st.length === 0; };\nconsole.log(ok('([])'), ok('([)]'));   // true false`, ts: `const pairs: Record<string, string> = { ')': '(', ']': '[', '}': '{' };`, py: `def ok(s):\n    st, pair = [], {")": "(", "]": "["}\n    for c in s:\n        if c in pair:\n            if not st or st.pop() != pair[c]:\n                return False\n        else:\n            st.append(c)\n    return not st\n\nprint(ok("([])"), ok("([)]"))   # True False` }, { file: 'brackets' }),
      words: [['Match', 'A closer paired with its opener.'], ['Nesting', 'Structures inside structures.']],
      example: 'Russian dolls must be closed in the reverse order they were opened.',
      remember: 'Open → push. Close → must match the top.',
      check: ['Is "(]" valid?', 'No — ] does not match (.'],
    },
    {
      level: 2, title: 'Cancel the previous one',
      text: [
        'When a new item can destroy the most recent survivor — a backspace, two equal letters touching, asteroids colliding — keep survivors on a stack and let the new item pop the top as long as it cancels it.',
        'Each item is pushed and popped at most once, so even with an inner loop the total work is proportional to the input.',
      ],
      code: code3({ js: `const st = [];\nfor (const ch of 'abbaca') st.at(-1) === ch ? st.pop() : st.push(ch);\nconsole.log(st.join(''));   // ca`, ts: `const typed = (s: string): string => { const st: string[] = []; for (const c of s) c === '#' ? st.pop() : st.push(c); return st.join(''); };`, py: `st = []\nfor ch in "abbaca":\n    if st and st[-1] == ch:\n        st.pop()\n    else:\n        st.append(ch)\nprint("".join(st))   # ca` }, { file: 'cancel' }),
      words: [['Amortized', 'Averaged over all operations — occasional expensive steps balance out.']],
      example: 'Backspace deletes the last letter typed, and the one before if pressed again.',
      remember: 'Survivors live on the stack.',
      check: ['What does "abba" become after removing adjacent duplicates?', 'An empty string.'],
    },
    {
      level: 2, title: 'Calculators and nesting',
      text: [
        'In postfix notation (`2 1 + 3 *`), push numbers; an operator pops two, combines them (the first pop is the right side) and pushes the result.',
        'For nested formats like `3[a2[c]]`, push what you were building when a bracket opens, work on the inside, then combine with the saved part when it closes.',
      ],
      code: code3({ js: `const st = [];\nfor (const t of ['2', '1', '+', '3', '*']) {\n  if ('+-*/'.includes(t)) { const b = st.pop(), a = st.pop(); st.push(t === '+' ? a + b : t === '-' ? a - b : t === '*' ? a * b : Math.trunc(a / b)); }\n  else st.push(Number(t));\n}\nconsole.log(st[0]);   // 9`, ts: `type Frame = [prefix: string, times: number];`, py: `st = []\nfor t in ["2", "1", "+", "3", "*"]:\n    if t in "+-*/":\n        b, a = st.pop(), st.pop()\n        st.append(a + b if t == "+" else a * b)\n    else:\n        st.append(int(t))\nprint(st[0])   # 9` }, { file: 'calc' }),
      words: [['Postfix', 'Operators written after their operands.'], ['Context', 'The work in progress you save when going one level deeper.']],
      example: 'Putting one phone call on hold to answer another, then returning to the first.',
      remember: 'Operator: pop right, pop left, push result.',
      check: ['What is "5 3 −" in postfix?', '2.'],
    },
    {
      level: 3, title: 'Who is the next one bigger than me?',
      text: [
        'To find, for every item, the next item to its right that is bigger: keep the items still **waiting** on a stack. Their values decrease from bottom to top. When a new item arrives, it is the answer for every smaller waiting item at the top — pop them all, then wait yourself.',
        'Flip the comparison for “next smaller”; read the top after popping for “previous greater/smaller”.',
      ],
      code: code3({ js: `const t = [73, 74, 75, 71, 69, 72, 76, 73], ans = new Array(t.length).fill(0), st = [];\nt.forEach((x, i) => { while (st.length && t[st.at(-1)] < x) { const j = st.pop(); ans[j] = i - j; } st.push(i); });\nconsole.log(ans);   // [ 1, 1, 4, 2, 1, 1, 0, 0 ]`, ts: `const waiting: number[] = [];`, py: `t = [73, 74, 75, 71, 69, 72, 76, 73]\nans, st = [0] * len(t), []\nfor i, x in enumerate(t):\n    while st and t[st[-1]] < x:\n        j = st.pop()\n        ans[j] = i - j\n    st.append(i)\nprint(ans)   # [1, 1, 4, 2, 1, 1, 0, 0]` }, { file: 'nextBigger' }),
      words: [['Monotonic stack', 'A stack kept in increasing or decreasing order.']],
      example: 'People in a line each waiting for someone taller to show up behind them.',
      remember: 'Pop the smaller ones — the newcomer answers them.',
      check: ['Why is this O(n) despite the inner while?', 'Each item is pushed once and popped at most once.'],
    },
    {
      level: 3, title: 'How far can each bar stretch?',
      text: [
        'In a histogram, the biggest rectangle that uses a bar as its lowest point stretches left and right until a shorter bar blocks it. A stack of increasing heights finds both blockers in one pass: when a shorter bar arrives, the taller bars on top are finished.',
        'Add a zero-height bar at the end so every bar gets finished.',
      ],
      code: code3({ js: `const h = [2, 1, 5, 6, 2, 3], st = [];\nlet best = 0;\nfor (let i = 0; i <= h.length; i++) {\n  const cur = i === h.length ? 0 : h[i];\n  while (st.length && h[st.at(-1)] > cur) { const ht = h[st.pop()]; best = Math.max(best, ht * (i - (st.length ? st.at(-1) : -1) - 1)); }\n  st.push(i);\n}\nconsole.log(best);   // 10`, ts: `const width = (i: number, left: number): number => i - left - 1;`, py: `h = [2, 1, 5, 6, 2, 3]\nst, best = [], 0\nfor i, cur in enumerate(h + [0]):\n    while st and h[st[-1]] > cur:\n        ht = h[st.pop()]\n        best = max(best, ht * (i - (st[-1] if st else -1) - 1))\n    st.append(i)\nprint(best)   # 10` }, { file: 'histogram' }),
      words: [['Sentinel', 'An extra value added to make the algorithm finish cleanly.']],
      example: 'How long a flat shelf can be under a row of uneven ceiling beams.',
      remember: 'Shorter bar arrives → taller bars are done.',
      check: ['What is the largest rectangle in [2, 4]?', '4.'],
    },
  ],
};
