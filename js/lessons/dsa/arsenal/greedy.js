// Arsenal 8 — Greedy & Sorting: local best choices, proofs and counterexamples, sort-then-sweep, profits, reachability, gas station, partition labels, custom comparators, pairing by difference, task scheduling, two-pass greedy, heap greedy.
import { n, e, f, z, arr, code3 } from '../../../engine/build.js';

const note = (id, x, y, text) => n(id, x, y, text, { kind: 'note', icon: false });
const C = (id, x, y, label, o = {}) => n(id, x, y, label, { kind: 'cell', mono: true, ...o });
const K = (id, x, y, label, o = {}) => n(id, x, y, label, { kind: 'code', mono: true, ...o });

export const steps = [
  // 1 ─────────────────────────────────────────────────────────────
  {
    short: 'What greedy is', title: 'Greedy: take the best-looking choice now and never look back', tag: 'concept',
    scene: { nodes: [
      C('g1', 230, 80, 'coins {25, 10, 5, 1}, 30¢'), C('g2', 230, 170, '25 + 5 → 2 coins ✓', { state: 'ok' }),
      C('b1', 700, 80, 'coins {4, 3, 1}, 6¢'), C('b2', 700, 170, 'greedy 4 + 1 + 1 → 3 coins ✗', { state: 'bad' }), C('b3', 700, 260, 'best 3 + 3 → 2 coins', { state: 'ok' }),
      note('n', 470, 350, 'greedy is fast — but only correct when the problem allows it')], edges: [e('g1', 'g2'), e('b1', 'b2')], flows: [], h: 400 },
    facts: [['greedy', 'one choice per step, never undone'], ['speed', 'often O(n log n) — a sort + a sweep'], ['risk', 'can be wrong without a proof'], ['alternatives', 'backtracking (all options), DP (overlapping options)']],
    body: [
      'A **[[greedy]]** algorithm builds the answer step by step, each time taking the option that looks best **right now** — the biggest coin, the earliest-ending meeting, the cheapest edge — and never reconsiders. It is usually just “sort by the right key, then sweep”, so it is fast and short.',
      'The catch: local best is not always global best. Making 30¢ with US coins greedily (25 + 5) is optimal, but with coins {4, 3, 1} for 6¢ greedy takes 4 + 1 + 1 (3 coins) while 3 + 3 uses 2. When greedy fails, you need **dynamic programming** (coin change) or **backtracking**.',
      'So greedy problems are really two problems: find the right greedy rule, and **convince yourself it’s correct** (next step). In interviews, saying “greedy works here because…” is what separates a lucky guess from a solution.',
    ],
    code: code3({
      js: `
function greedyCoins(coins, amount) {
  const sorted = [...coins].sort((a, b) => b - a), used = [];
  for (const c of sorted) while (amount >= c) { amount -= c; used.push(c); }
  return amount === 0 ? used : null;
}
// dynamic programming: the true minimum
function minCoins(coins, amount) {
  const best = new Array(amount + 1).fill(Infinity);
  best[0] = 0;
  for (let a = 1; a <= amount; a++) for (const c of coins) if (c <= a) best[a] = Math.min(best[a], best[a - c] + 1);
  return best[amount];
}
console.log(greedyCoins([25, 10, 5, 1], 30), minCoins([25, 10, 5, 1], 30));   // [ 25, 5 ] 2
console.log(greedyCoins([4, 3, 1], 6), minCoins([4, 3, 1], 6));                // [ 4, 1, 1 ] 2`,
      ts: `
// a quick test: does greedy match DP for every amount up to a limit?
function greedyIsOptimal(coins: number[], limit: number): boolean {
  const desc = [...coins].sort((a, b) => b - a);
  const best = [0];
  for (let a = 1; a <= limit; a++) {
    best[a] = Math.min(...coins.filter((c) => c <= a).map((c) => best[a - c] + 1));
    let rem = a, cnt = 0;
    for (const c of desc) { cnt += Math.floor(rem / c); rem %= c; }
    if (cnt !== best[a]) return false;
  }
  return true;
}
console.log(greedyIsOptimal([25, 10, 5, 1], 200), greedyIsOptimal([4, 3, 1], 20));   // true false`,
      py: `
def greedy_coins(coins, amount):
    used = []
    for c in sorted(coins, reverse=True):
        k, amount = divmod(amount, c)
        used += [c] * k
    return used

print(greedy_coins([25, 10, 5, 1], 30), greedy_coins([4, 3, 1], 6))   # [25, 5] [4, 1, 1]`,
    }, { file: 'greedyIdea' }),
  },
  // 2 ─────────────────────────────────────────────────────────────
  {
    short: 'Proving it', title: 'Is greedy correct? Exchange arguments, invariants and counterexamples', tag: 'internals',
    scene: { nodes: [
      C('o', 230, 90, 'optimal: [B, …]'), C('g', 230, 200, 'greedy picks A first'), C('s', 650, 145, 'swap B → A: still valid, not worse', { state: 'ok', w: 380 }),
      note('n', 470, 320, 'repeat the swap → greedy’s answer is optimal too')], edges: [e('o', 's'), e('g', 's')], flows: [], h: 380 },
    facts: [['exchange', 'swap an optimal choice for greedy’s, prove no loss'], ['stays ahead', 'greedy is never behind at any step'], ['counterexample', 'one small input kills a wrong rule'], ['test', 'stress test against brute force']],
    body: [
      '**Exchange argument**: take any optimal solution; if its first choice differs from the greedy choice, show you can **swap** in the greedy choice without making it worse or invalid. Repeating the swap turns the optimal solution into the greedy one — so greedy is optimal. (Interval scheduling: the earliest-ending meeting can replace any optimal first meeting, because it ends no later.)',
      '**Greedy stays ahead**: show that after every step, greedy’s partial result is at least as good as any other strategy’s (Jump Game: greedy’s farthest reach is never less than any path’s).',
      'Disproving is easier: try **small counterexamples** — two or three items with tied or extreme values. If you can’t find a proof quickly, run a **stress test**: compare your greedy with a brute force (backtracking) on thousands of tiny random inputs. A mismatch means the rule is wrong; no mismatch is good evidence.',
    ],
    code: code3({
      js: `
// a wrong greedy for "max non-overlapping intervals": pick the SHORTEST first
const brute = (ivs) => {                               // try all subsets (n ≤ 10)
  let best = 0;
  for (let m = 0; m < 1 << ivs.length; m++) {
    const pick = ivs.filter((_, i) => (m >> i) & 1).sort((a, b) => a[0] - b[0]);
    if (pick.every((iv, i) => i === 0 || pick[i - 1][1] <= iv[0])) best = Math.max(best, pick.length);
  }
  return best;
};
const byShortest = (ivs) => {
  const taken = [];
  for (const iv of [...ivs].sort((a, b) => a[1] - a[0] - (b[1] - b[0])))
    if (taken.every(([s, e]) => e <= iv[0] || iv[1] <= s)) taken.push(iv);
  return taken.length;
};
const byEnd = (ivs) => { let k = 0, last = -Infinity; for (const [s, e] of [...ivs].sort((a, b) => a[1] - b[1])) if (s >= last) { k++; last = e; } return k; };
const counter = [[1, 5], [4, 7], [6, 10]];
console.log(brute(counter), byShortest(counter), byEnd(counter));   // 2 1 2`,
      ts: `
// stress test: random small inputs, compare greedy with brute force
const rnd = (n: number): number => Math.floor(Math.random() * n);
function stress(greedy: (x: number[][]) => number, brute: (x: number[][]) => number, runs = 500): boolean {
  for (let t = 0; t < runs; t++) {
    const ivs = Array.from({ length: rnd(6) + 1 }, () => { const s = rnd(10); return [s, s + 1 + rnd(5)]; });
    if (greedy(ivs) !== brute(ivs)) return false;
  }
  return true;
}
const byEnd = (ivs: number[][]): number => { let k = 0, last = -Infinity; for (const [s, e] of [...ivs].sort((a, b) => a[1] - b[1])) if (s >= last) { k++; last = e; } return k; };
console.log(stress(byEnd, byEnd));   // true   (plug in brute force from the JS tab to test for real)`,
      py: `
from itertools import combinations

def brute(ivs):
    for k in range(len(ivs), 0, -1):
        for pick in combinations(sorted(ivs), k):
            if all(pick[i - 1][1] <= pick[i][0] for i in range(1, k)):
                return k
    return 0

print(brute([[1, 5], [4, 7], [6, 10]]))   # 2`,
    }, { file: 'provingGreedy' }),
  },
  // 3 ─────────────────────────────────────────────────────────────
  {
    short: 'Sort & sweep', title: 'Sort, then sweep: cookies, trucks, ice cream and triangles', tag: 'code',
    scene: { nodes: [
      ...arr([1, 2, 3], { id: 'g', x: 250, y: 80, gap: 110 }).nodes, note('lg', 90, 80, 'greed'),
      ...arr([1, 1, 3], { id: 's', x: 250, y: 200, gap: 110, states: { 0: 'ok', 2: 'ok' } }).nodes, note('ls', 90, 200, 'cookies'),
      C('r', 690, 140, 'smallest cookie that satisfies the least greedy child → 2 children', { w: 380 })], edges: [], flows: [], h: 300 },
    facts: [['sort', 'by the key that matters'], ['sweep', 'one pass, take or skip'], ['two lists', 'two pointers'], ['cost', 'O(n log n)']],
    body: [
      'Most greedy solutions are **sort + one pass**. **Assign Cookies** (LeetCode 455): sort children by greed and cookies by size; give each child the **smallest** cookie that satisfies it (two pointers) — a bigger cookie would be wasted on an easy child.',
      '**Maximum Units on a Truck** (1710): sort box types by units per box, descending, and fill the truck with the best first. **Maximum Ice Cream Bars** (1833): buy the cheapest first. **Largest Perimeter Triangle** (976): sort descending; the first three consecutive sides with `a < b + c` form the answer — if the largest side can’t close a triangle with the next two largest, it can’t with any smaller ones.',
      'The art is choosing the **sort key**: by size, by ratio, by end time, by difference, by deadline. If two keys look plausible, look for a 2–3 item counterexample.',
    ],
    code: code3({
      js: `
function findContentChildren(g, s) {
  const greed = [...g].sort((a, b) => a - b), size = [...s].sort((a, b) => a - b);
  let child = 0;
  for (let j = 0; j < size.length && child < greed.length; j++) if (size[j] >= greed[child]) child++;
  return child;
}
console.log(findContentChildren([1, 2, 3], [1, 1]), findContentChildren([1, 2], [1, 2, 3]));   // 1 2

function maximumUnits(boxTypes, truckSize) {
  let units = 0;
  for (const [count, per] of [...boxTypes].sort((a, b) => b[1] - a[1])) {
    const take = Math.min(count, truckSize);
    units += take * per;
    truckSize -= take;
    if (truckSize === 0) break;
  }
  return units;
}
console.log(maximumUnits([[1, 3], [2, 2], [3, 1]], 4));   // 8

function largestPerimeter(nums) {
  const a = [...nums].sort((x, y) => y - x);
  for (let i = 0; i + 2 < a.length; i++) if (a[i] < a[i + 1] + a[i + 2]) return a[i] + a[i + 1] + a[i + 2];
  return 0;
}
console.log(largestPerimeter([2, 1, 2]), largestPerimeter([1, 2, 1, 10]));   // 5 0`,
      ts: `
// cheapest first — counting sort when prices are small
function maxIceCream(costs: number[], coins: number): number {
  const cnt = new Array<number>(Math.max(...costs) + 1).fill(0);
  for (const c of costs) cnt[c]++;
  let bought = 0;
  for (let price = 1; price < cnt.length && coins >= price; price++) {
    const k = Math.min(cnt[price], Math.floor(coins / price));
    bought += k; coins -= k * price;
  }
  return bought;
}
console.log(maxIceCream([1, 3, 2, 4, 1], 7), maxIceCream([10, 6, 8, 7, 7, 8], 5));   // 4 0`,
      py: `
def find_content_children(g, s):
    g, s = sorted(g), sorted(s)
    child = 0
    for size in s:
        if child < len(g) and size >= g[child]:
            child += 1
    return child

print(find_content_children([1, 2, 3], [1, 1]))   # 1`,
    }, { file: 'sortSweep' }),
  },
  // 4 ─────────────────────────────────────────────────────────────
  {
    short: 'Every rise', title: 'Collect every rise: stock profit with unlimited trades', tag: 'concept',
    scene: { nodes: [
      ...arr([7, 1, 5, 3, 6, 4], { id: 'p', x: 220, y: 100, gap: 105, states: { 1: 'ok', 2: 'ok', 3: 'ok', 4: 'ok' } }).nodes,
      C('r', 470, 250, '(5 − 1) + (6 − 3) = 7', { state: 'ok' }), note('n', 470, 330, 'any long climb = the sum of its daily steps')], edges: [], flows: [], h: 380 },
    facts: [['rule', 'add every positive day-to-day change'], ['why', 'a rise from i to j = sum of daily rises'], ['cost', 'O(n), O(1)'], ['one trade only', 'different problem: track min so far']],
    body: [
      '**Best Time to Buy and Sell Stock II** (LeetCode 122): you may buy and sell as many times as you like (one share at a time). The greedy rule: **take every upward day** — add `max(0, p[i] − p[i−1])` for each i.',
      'Why it is optimal: any profitable trade from day i to day j earns `p[j] − p[i]`, which equals the sum of the daily changes in between; the positive ones are at least that much. So no strategy beats collecting every positive step.',
      'With **one** trade (LeetCode 121, in the Arrays lesson) or with fees/cooldowns the greedy rule no longer works directly — those use running minimums or small DP state machines.',
    ],
    code: code3({
      js: `
function maxProfit(prices) {
  let profit = 0;
  for (let i = 1; i < prices.length; i++) profit += Math.max(0, prices[i] - prices[i - 1]);
  return profit;
}
console.log(maxProfit([7, 1, 5, 3, 6, 4]), maxProfit([1, 2, 3, 4, 5]), maxProfit([7, 6, 4, 3, 1]));   // 7 4 0`,
      ts: `
// valley/peak version — same answer, shows the actual trades
function trades(prices: number[]): [number, number][] {
  const out: [number, number][] = [];
  let i = 0;
  while (i < prices.length - 1) {
    while (i < prices.length - 1 && prices[i + 1] <= prices[i]) i++;   // valley
    const buy = i;
    while (i < prices.length - 1 && prices[i + 1] > prices[i]) i++;    // peak
    if (i > buy) out.push([prices[buy], prices[i]]);
  }
  return out;
}
console.log(trades([7, 1, 5, 3, 6, 4]));   // [ [ 1, 5 ], [ 3, 6 ] ]`,
      py: `
from itertools import pairwise

def max_profit(prices):
    return sum(max(0, b - a) for a, b in pairwise(prices))

print(max_profit([7, 1, 5, 3, 6, 4]))   # 7`,
    }, { file: 'everyRise' }),
  },
  // 5 ─────────────────────────────────────────────────────────────
  {
    short: 'Reach', title: 'How far can I get? Jump Game I and II', tag: 'concept',
    scene: { nodes: [
      ...arr([2, 3, 1, 1, 4], { id: 'a', x: 230, y: 100, gap: 110, states: { 0: 'active', 1: 'ok', 2: 'ok' } }).nodes,
      C('r', 330, 250, 'farthest = max(farthest, i + nums[i])'), C('l', 700, 250, 'jumps = levels of a BFS: [0] [1,2] [3,4]', { state: 'ok', w: 360 })], edges: [], flows: [], h: 330 },
    facts: [['can reach end?', 'track farthest reachable index'], ['stuck', 'i > farthest'], ['min jumps', 'expand in “levels” like BFS'], ['cost', 'O(n), O(1)']],
    body: [
      '**Jump Game** (LeetCode 55): `nums[i]` is the maximum jump from i. Walk left to right keeping `farthest` — the furthest index reachable so far. If you ever stand at `i > farthest`, you are stuck. If `farthest` reaches the last index, you can finish. No need to try paths (backtracking would be exponential).',
      '**Jump Game II** (45): minimum number of jumps. Think in **levels**: everything reachable with 1 jump, then with 2, … Track the end of the current level (`curEnd`) and the farthest index reachable from it (`farthest`). When `i` reaches `curEnd`, you must jump: `jumps++`, `curEnd = farthest`. That is a BFS without a queue.',
      'Both are “greedy stays ahead” arguments: the farthest reach after k jumps is never beaten by any other choice of k jumps.',
    ],
    code: code3({
      js: `
function canJump(nums) {
  let farthest = 0;
  for (let i = 0; i < nums.length; i++) {
    if (i > farthest) return false;                 // can't even stand here
    farthest = Math.max(farthest, i + nums[i]);
    if (farthest >= nums.length - 1) return true;
  }
  return true;
}
console.log(canJump([2, 3, 1, 1, 4]), canJump([3, 2, 1, 0, 4]));   // true false

function jump(nums) {
  let jumps = 0, curEnd = 0, farthest = 0;
  for (let i = 0; i < nums.length - 1; i++) {
    farthest = Math.max(farthest, i + nums[i]);
    if (i === curEnd) { jumps++; curEnd = farthest; }   // level finished → one more jump
  }
  return jumps;
}
console.log(jump([2, 3, 1, 1, 4]), jump([2, 3, 0, 1, 4]), jump([0]));   // 2 2 0`,
      ts: `
// backwards greedy for Jump Game: the leftmost index that can reach "goal"
function canJumpBack(nums: number[]): boolean {
  let goal = nums.length - 1;
  for (let i = nums.length - 2; i >= 0; i--) if (i + nums[i] >= goal) goal = i;
  return goal === 0;
}
console.log(canJumpBack([2, 3, 1, 1, 4]), canJumpBack([3, 2, 1, 0, 4]));   // true false`,
      py: `
def jump(nums):
    jumps = cur_end = farthest = 0
    for i in range(len(nums) - 1):
        farthest = max(farthest, i + nums[i])
        if i == cur_end:
            jumps += 1
            cur_end = farthest
    return jumps

print(jump([2, 3, 1, 1, 4]))   # 2`,
    }, { file: 'jumpGame' }),
  },
  // 6 ─────────────────────────────────────────────────────────────
  {
    short: 'Gas station', title: 'Gas station: if the total is enough, the start is after the worst point', tag: 'internals',
    scene: { nodes: [
      ...arr(['+1−3', '+2−4', '+3−5', '+4−1', '+5−2'], { id: 'g', x: 200, y: 100, gap: 140, states: { 3: 'ok' } }).nodes,
      C('t', 250, 250, 'total gas − cost = 0 ≥ 0 → a start exists'), C('s', 720, 250, 'tank negative → restart after it', { state: 'warn' })], edges: [], flows: [], h: 320 },
    facts: [['possible?', 'sum(gas) ≥ sum(cost)'], ['start', 'reset to i + 1 when the tank goes negative'], ['why', 'no start in a failed stretch can work'], ['cost', 'O(n) one pass']],
    body: [
      '**Gas Station** (LeetCode 134): stations in a circle, `gas[i]` to collect and `cost[i]` to reach the next. Find the start that completes the loop (unique if any). Brute force tries every start: O(n²).',
      'Two facts make it O(n). First, if `sum(gas) < sum(cost)`, no start works. Second, if starting at s the tank first goes negative at i, then **no station between s and i can be the start either** — each would arrive at i with even less fuel (they skip the non-negative surplus collected before them). So reset the start to `i + 1` and the tank to 0.',
      'If the total is non-negative, the last reset point is the answer. This “if a stretch fails, skip it entirely” argument appears in many greedy problems, including Kadane’s maximum subarray.',
    ],
    code: code3({
      js: `
function canCompleteCircuit(gas, cost) {
  let total = 0, tank = 0, start = 0;
  for (let i = 0; i < gas.length; i++) {
    const diff = gas[i] - cost[i];
    total += diff;
    tank += diff;
    if (tank < 0) { start = i + 1; tank = 0; }   // nothing in [start..i] can work
  }
  return total >= 0 ? start : -1;
}
console.log(canCompleteCircuit([1, 2, 3, 4, 5], [3, 4, 5, 1, 2]), canCompleteCircuit([2, 3, 4], [3, 4, 3]));   // 3 -1`,
      ts: `
// brute force for comparison: simulate from every start — O(n²)
function canCompleteCircuitBrute(gas: number[], cost: number[]): number {
  const n = gas.length;
  for (let s = 0; s < n; s++) {
    let tank = 0, ok = true;
    for (let k = 0; k < n && ok; k++) { const i = (s + k) % n; tank += gas[i] - cost[i]; if (tank < 0) ok = false; }
    if (ok) return s;
  }
  return -1;
}
console.log(canCompleteCircuitBrute([1, 2, 3, 4, 5], [3, 4, 5, 1, 2]));   // 3`,
      py: `
def can_complete_circuit(gas, cost):
    if sum(gas) < sum(cost):
        return -1
    tank = start = 0
    for i, (g, c) in enumerate(zip(gas, cost)):
        tank += g - c
        if tank < 0:
            start, tank = i + 1, 0
    return start

print(can_complete_circuit([1, 2, 3, 4, 5], [3, 4, 5, 1, 2]))   # 3`,
    }, { file: 'gasStation' }),
  },
  // 7 ─────────────────────────────────────────────────────────────
  {
    short: 'Partition labels', title: 'Partition labels: extend the piece to the last occurrence', tag: 'code',
    scene: { nodes: [
      ...arr([...'ababcbacadefegdehijhklij'].slice(0, 12), { id: 's', x: 120, y: 100, gap: 66, states: { 0: 'ok', 1: 'ok', 2: 'ok', 3: 'ok', 4: 'ok', 5: 'ok', 6: 'ok', 7: 'ok', 8: 'ok' } }).nodes,
      C('r', 450, 250, 'last["a"] = 8 → first piece ends at 8 (length 9)', { w: 440 })], edges: [], flows: [], h: 320 },
    facts: [['precompute', 'last index of each letter'], ['end', 'max(end, last[s[i]])'], ['cut', 'when i === end'], ['cost', 'O(n)']],
    body: [
      '**Partition Labels** (LeetCode 763): cut the string into as many pieces as possible so that each letter appears in only one piece. Precompute the **last occurrence** of every letter. Walk the string keeping `end` = the furthest last-occurrence of any letter seen in the current piece. When `i` reaches `end`, nothing in the piece appears later — **cut** here.',
      'Greedy works because cutting as early as allowed never hurts the rest: the next piece starts fresh with no constraints from the previous one.',
      'The same “extend to the furthest required point” idea merges overlapping intervals (each letter is an interval from its first to its last occurrence) — Partition Labels is Merge Intervals in disguise.',
    ],
    code: code3({
      js: `
function partitionLabels(s) {
  const last = {};
  for (let i = 0; i < s.length; i++) last[s[i]] = i;
  const sizes = [];
  let start = 0, end = 0;
  for (let i = 0; i < s.length; i++) {
    end = Math.max(end, last[s[i]]);
    if (i === end) { sizes.push(end - start + 1); start = i + 1; }
  }
  return sizes;
}
console.log(partitionLabels('ababcbacadefegdehijhklij'), partitionLabels('eccbbbbdec'));   // [ 9, 7, 8 ] [ 10 ]`,
      ts: `
// as intervals: [first, last] per letter, then merge
function partitionLabelsIntervals(s: string): number[] {
  const first = new Map<string, number>(), last = new Map<string, number>();
  [...s].forEach((ch, i) => { if (!first.has(ch)) first.set(ch, i); last.set(ch, i); });
  const ivs = [...first.keys()].map((ch) => [first.get(ch)!, last.get(ch)!]).sort((a, b) => a[0] - b[0]);
  const merged: number[][] = [];
  for (const [a, b] of ivs) { const top = merged[merged.length - 1]; if (top && a <= top[1]) top[1] = Math.max(top[1], b); else merged.push([a, b]); }
  return merged.map(([a, b]) => b - a + 1);
}
console.log(partitionLabelsIntervals('ababcbacadefegdehijhklij'));   // [ 9, 7, 8 ]`,
      py: `
def partition_labels(s):
    last = {ch: i for i, ch in enumerate(s)}
    sizes, start, end = [], 0, 0
    for i, ch in enumerate(s):
        end = max(end, last[ch])
        if i == end:
            sizes.append(end - start + 1)
            start = i + 1
    return sizes

print(partition_labels("ababcbacadefegdehijhklij"))   # [9, 7, 8]`,
    }, { file: 'partitionLabels' }),
  },
  // 8 ─────────────────────────────────────────────────────────────
  {
    short: 'Custom order', title: 'Greedy by a custom comparison: the largest number', tag: 'concept',
    scene: { nodes: [
      C('a', 230, 90, '"3" vs "30"'), C('b', 230, 200, '"330" > "303"', { state: 'ok' }), C('c', 230, 300, '→ "3" goes first'),
      C('r', 680, 190, '[3, 30, 34, 5, 9] → "9534330"', { state: 'ok', w: 360 })], edges: [e('a', 'b'), e('b', 'c')], flows: [], h: 360 },
    facts: [['compare', 'a + b vs b + a (as strings)'], ['sort', 'with that comparator'], ['edge', 'all zeros → "0"'], ['cost', 'O(n log n · L)']],
    body: [
      '**Largest Number** (LeetCode 179): arrange numbers to form the biggest possible number. Sorting numerically fails (`[3, 30]` → `"303"`, but `"330"` is bigger), and sorting as strings fails too (`"30" > "3"` alphabetically).',
      'The right greedy rule compares **pairs**: put `a` before `b` if the string `a + b` is larger than `b + a`. This comparison is consistent (transitive), so sorting with it orders all numbers correctly; then join. If the result starts with `"0"`, every number was 0 — return `"0"`.',
      'Custom comparators show up in many greedy problems: scheduling by ratio, “reorder data in log files”, “sort by frequency then value”. Always check the comparator is consistent, or sorting will behave unpredictably.',
    ],
    code: code3({
      js: `
function largestNumber(nums) {
  const parts = nums.map(String).sort((a, b) => (b + a).localeCompare(a + b));
  return parts[0] === '0' ? '0' : parts.join('');
}
console.log(largestNumber([10, 2]), largestNumber([3, 30, 34, 5, 9]), largestNumber([0, 0]));   // 210 9534330 0

// why plain sorts fail
console.log([3, 30].sort((a, b) => b - a).join(''), ['3', '30'].sort().reverse().join(''));   // 303 303`,
      ts: `
// sort by frequency (desc), then by value (asc) — a two-key comparator
function frequencySort(nums: number[]): number[] {
  const c = new Map<number, number>();
  for (const x of nums) c.set(x, (c.get(x) ?? 0) + 1);
  return [...nums].sort((a, b) => c.get(b)! - c.get(a)! || a - b);
}
console.log(frequencySort([1, 1, 2, 2, 2, 3]));   // [ 2, 2, 2, 1, 1, 3 ]`,
      py: `
from functools import cmp_to_key

def largest_number(nums):
    parts = sorted(map(str, nums), key=cmp_to_key(lambda a, b: (b + a > a + b) - (b + a < a + b)))
    return "0" if parts[0] == "0" else "".join(parts)

print(largest_number([3, 30, 34, 5, 9]))   # 9534330`,
    }, { file: 'largestNumber' }),
  },
  // 9 ─────────────────────────────────────────────────────────────
  {
    short: 'Sort by difference', title: 'Pairing by difference: two-city scheduling', tag: 'code',
    scene: { nodes: [
      C('p1', 200, 70, '[10, 20] diff −10'), C('p2', 200, 140, '[30, 200] diff −170', { state: 'ok' }), C('p3', 200, 210, '[400, 50] diff 350', { state: 'warn' }), C('p4', 200, 280, '[30, 20] diff 10'),
      C('r', 640, 175, 'sort by A − B: first half → A, rest → B = 110', { state: 'ok', w: 400 })], edges: [], flows: [], h: 340 },
    facts: [['key', 'how much you save by choosing A over B'], ['split', 'first n → A, last n → B'], ['why', 'exchange argument on any misplaced pair'], ['cost', 'O(n log n)']],
    body: [
      '**Two City Scheduling** (LeetCode 1029): 2n people, each with a cost to fly to city A or B; exactly n must go to each city; minimise the total. Sending everyone to their cheaper city may break the n/n split.',
      'Sort people by `costA − costB` (how much cheaper A is). The first n — those who benefit most from A — go to A, the rest to B. Exchange argument: if someone with a smaller difference went to B while someone with a larger difference went to A, swapping them can only lower the total.',
      '“Sort by the **difference** (or ratio) between two options” is a common greedy key: fractional knapsack (value/weight), scheduling to minimise weighted completion time (weight/length), assigning tasks to two machines.',
    ],
    code: code3({
      js: `
function twoCitySchedCost(costs) {
  const sorted = [...costs].sort((a, b) => (a[0] - a[1]) - (b[0] - b[1]));
  const n = costs.length / 2;
  let total = 0;
  sorted.forEach(([a, b], i) => { total += i < n ? a : b; });
  return total;
}
console.log(twoCitySchedCost([[10, 20], [30, 200], [400, 50], [30, 20]]));   // 110

// fractional knapsack: take items by value per weight
function fractionalKnapsack(items, cap) {
  let value = 0;
  for (const [v, w] of [...items].sort((a, b) => b[0] / b[1] - a[0] / a[1])) {
    const take = Math.min(w, cap);
    value += (v * take) / w;
    cap -= take;
    if (cap === 0) break;
  }
  return value;
}
console.log(fractionalKnapsack([[60, 10], [100, 20], [120, 30]], 50));   // 240`,
      ts: `
// all-to-B baseline plus the n biggest "refunds" from switching to A
function twoCitySchedCost(costs: number[][]): number {
  const n = costs.length / 2;
  const baseB = costs.reduce((s, [, b]) => s + b, 0);
  const savings = costs.map(([a, b]) => a - b).sort((x, y) => x - y);
  return baseB + savings.slice(0, n).reduce((s, d) => s + d, 0);
}
console.log(twoCitySchedCost([[259, 770], [448, 54], [926, 667], [184, 139], [840, 118], [577, 469]]));   // 1859`,
      py: `
def two_city_sched_cost(costs):
    s = sorted(costs, key=lambda c: c[0] - c[1])
    n = len(costs) // 2
    return sum(a for a, _ in s[:n]) + sum(b for _, b in s[n:])

print(two_city_sched_cost([[10, 20], [30, 200], [400, 50], [30, 20]]))   # 110`,
    }, { file: 'twoCity' }),
  },
  // 10 ────────────────────────────────────────────────────────────
  {
    short: 'Task scheduler', title: 'Task scheduler: the most frequent task decides the frame', tag: 'internals',
    scene: { nodes: [
      ...arr(['A', 'B', 'idle', 'A', 'B', 'idle', 'A', 'B'], { id: 't', x: 150, y: 100, gap: 95, states: { 2: 'warn', 5: 'warn' } }).nodes,
      C('f', 450, 250, '(maxCount − 1) × (n + 1) + tasksWithMax = 2 × 3 + 2 = 8', { state: 'ok', w: 560 })], edges: [], flows: [], h: 320 },
    facts: [['frame', '(maxCount − 1) blocks of n + 1 slots'], ['tail', '+ number of tasks with maxCount'], ['answer', 'max(formula, tasks.length)'], ['cost', 'O(n) counting']],
    body: [
      '**Task Scheduler** (LeetCode 621): run tasks (letters), each taking 1 unit; the same task needs at least n units between runs; minimise total time. The most frequent task A (count m) forces a skeleton: `A _ _ A _ _ A` — **m − 1 blocks** of size n + 1, plus a final A.',
      'Other tasks fill the gaps; tasks tied with A for the maximum count also extend the final row. So the time is `(m − 1) × (n + 1) + (number of tasks with count m)`. If there are so many tasks that no idle slot is needed, the answer is just the number of tasks — take the **max** of the two.',
      'A simulation with a max-heap (always run the most frequent available task) gives the same answer and also produces the schedule — the heap-greedy pattern of the next step.',
    ],
    code: code3({
      js: `
function leastInterval(tasks, n) {
  const count = new Array(26).fill(0);
  for (const t of tasks) count[t.charCodeAt(0) - 65]++;
  const maxCount = Math.max(...count);
  const withMax = count.filter((c) => c === maxCount).length;
  return Math.max(tasks.length, (maxCount - 1) * (n + 1) + withMax);
}
console.log(leastInterval(['A', 'A', 'A', 'B', 'B', 'B'], 2), leastInterval(['A', 'C', 'A', 'B', 'D', 'B'], 1), leastInterval(['A', 'A', 'A', 'B', 'B', 'B'], 3));   // 8 6 10`,
      ts: `
// simulation: each round of n + 1 slots runs the most frequent remaining tasks
function leastIntervalSim(tasks: string[], n: number): number {
  const counts = [...tasks.reduce((m, t) => m.set(t, (m.get(t) ?? 0) + 1), new Map<string, number>()).values()];
  let time = 0;
  while (counts.some((c) => c > 0)) {
    counts.sort((a, b) => b - a);
    let ran = 0;
    for (let k = 0; k <= n && k < counts.length; k++) if (counts[k] > 0) { counts[k]--; ran++; }
    time += counts.some((c) => c > 0) ? n + 1 : ran;
  }
  return time;
}
console.log(leastIntervalSim(['A', 'A', 'A', 'B', 'B', 'B'], 2));   // 8`,
      py: `
from collections import Counter

def least_interval(tasks, n):
    c = Counter(tasks)
    m = max(c.values())
    with_max = sum(1 for v in c.values() if v == m)
    return max(len(tasks), (m - 1) * (n + 1) + with_max)

print(least_interval(list("AAABBB"), 2), least_interval(list("AAABBB"), 0))   # 8 6`,
    }, { file: 'taskScheduler' }),
  },
  // 11 ────────────────────────────────────────────────────────────
  {
    short: 'Two passes', title: 'Two-sided rules: candy in two greedy passes', tag: 'code',
    scene: { nodes: [
      ...arr([1, 0, 2], { id: 'r', x: 300, y: 70, gap: 140 }).nodes, note('lr', 120, 70, 'ratings'),
      ...arr([1, 1, 2], { id: 'l', x: 300, y: 170, gap: 140 }).nodes, note('ll', 120, 170, 'left → right'),
      ...arr([2, 1, 2], { id: 'b', x: 300, y: 270, gap: 140, states: { 0: 'ok', 1: 'ok', 2: 'ok' } }).nodes, note('lb', 120, 270, 'right → left (max)'),
      C('t', 780, 170, 'total 5', { state: 'ok' })], edges: [], flows: [], h: 340 },
    facts: [['rule', 'higher rating than a neighbour → more candy'], ['pass 1', 'fix the left-neighbour rule'], ['pass 2', 'fix the right-neighbour rule with max'], ['cost', 'O(n)']],
    body: [
      '**Candy** (LeetCode 135, hard): children in a row, each gets at least one candy, and a child with a higher rating than a **neighbour** must get more than that neighbour. Minimise the total.',
      'Satisfy one side at a time. Left to right: if `rating[i] > rating[i−1]`, give `candy[i−1] + 1`. Right to left: if `rating[i] > rating[i+1]`, raise to `max(candy[i], candy[i+1] + 1)` — the `max` keeps the left rule satisfied. Each pass is the smallest assignment for its rule, so their combination is the smallest for both.',
      'Two-pass greedy is the greedy cousin of the prefix/suffix pattern (Loop Patterns): when a constraint involves both sides, handle each direction in its own sweep.',
    ],
    code: code3({
      js: `
function candy(ratings) {
  const n = ratings.length, c = new Array(n).fill(1);
  for (let i = 1; i < n; i++) if (ratings[i] > ratings[i - 1]) c[i] = c[i - 1] + 1;
  for (let i = n - 2; i >= 0; i--) if (ratings[i] > ratings[i + 1]) c[i] = Math.max(c[i], c[i + 1] + 1);
  return c.reduce((a, b) => a + b, 0);
}
console.log(candy([1, 0, 2]), candy([1, 2, 2]), candy([1, 3, 4, 5, 2]));   // 5 4 11`,
      ts: `
// same idea for "reward employees by score, only compared with neighbours", returning the array
function candyArray(r: number[]): number[] {
  const c = r.map(() => 1);
  for (let i = 1; i < r.length; i++) if (r[i] > r[i - 1]) c[i] = c[i - 1] + 1;
  for (let i = r.length - 2; i >= 0; i--) if (r[i] > r[i + 1]) c[i] = Math.max(c[i], c[i + 1] + 1);
  return c;
}
console.log(candyArray([1, 3, 4, 5, 2]));   // [ 1, 2, 3, 4, 1 ]`,
      py: `
def candy(ratings):
    n = len(ratings)
    c = [1] * n
    for i in range(1, n):
        if ratings[i] > ratings[i - 1]:
            c[i] = c[i - 1] + 1
    for i in range(n - 2, -1, -1):
        if ratings[i] > ratings[i + 1]:
            c[i] = max(c[i], c[i + 1] + 1)
    return sum(c)

print(candy([1, 0, 2]))   # 5`,
    }, { file: 'candy' }),
  },
  // 12 ────────────────────────────────────────────────────────────
  {
    short: 'Heap greedy', title: 'Greedy with a heap: repeatedly take the current best', tag: 'concept',
    scene: { nodes: [
      C('h', 230, 90, 'max-heap [8, 7, 4, 2, 1, 1]'), C('s1', 230, 190, 'smash 8 & 7 → push 1'), C('s2', 230, 290, '… until ≤ 1 stone left'),
      C('k', 680, 190, 'flip the k smallest numbers → min-heap', { w: 380 })], edges: [e('h', 's1'), e('s1', 's2')], flows: [], h: 360 },
    facts: [['when', 'the best choice changes after each step'], ['structure', 'priority queue (heap)'], ['cost', 'O(log n) per step'], ['JS', 'no built-in heap — write one or sort small inputs']],
    body: [
      'Sometimes the “best” option changes after every choice: after smashing the two heaviest stones (LeetCode 1046), a new stone appears; after negating the smallest number (1005), a different number may be smallest. A **heap** (priority queue) gives the current best in O(log n) per step instead of re-sorting.',
      '**Last Stone Weight**: max-heap; pop two, push the difference if non-zero. **Maximize Sum After K Negations**: always negate the current smallest (a negative becomes positive; if all are non-negative, flip the smallest repeatedly — only the parity of the remaining k matters). **Minimum cost to connect sticks**, Huffman coding, and Dijkstra’s shortest paths are the same idea.',
      'Python has `heapq` (a min-heap; negate values for a max-heap). JavaScript has no built-in heap: write a small binary heap (Prefix/Intervals lesson, meeting rooms) or, for tiny inputs, sort each time.',
    ],
    code: code3({
      js: `
// tiny max-heap
class MaxHeap {
  constructor(xs = []) { this.a = []; xs.forEach((x) => this.push(x)); }
  get size() { return this.a.length; }
  push(x) { const a = this.a; a.push(x); let i = a.length - 1; while (i > 0 && a[(i - 1) >> 1] < a[i]) { [a[i], a[(i - 1) >> 1]] = [a[(i - 1) >> 1], a[i]]; i = (i - 1) >> 1; } }
  pop() {
    const a = this.a, top = a[0], last = a.pop();
    if (a.length) { a[0] = last; let i = 0; for (;;) { const l = 2 * i + 1, r = l + 1; let m = i; if (l < a.length && a[l] > a[m]) m = l; if (r < a.length && a[r] > a[m]) m = r; if (m === i) break; [a[i], a[m]] = [a[m], a[i]]; i = m; } }
    return top;
  }
}
function lastStoneWeight(stones) {
  const h = new MaxHeap(stones);
  while (h.size > 1) { const y = h.pop(), x = h.pop(); if (y !== x) h.push(y - x); }
  return h.size ? h.pop() : 0;
}
console.log(lastStoneWeight([2, 7, 4, 1, 8, 1]), lastStoneWeight([1]), lastStoneWeight([3, 3]));   // 1 1 0`,
      ts: `
// maximize sum after k negations: sort once, flip negatives from the smallest, then use parity
function largestSumAfterKNegations(nums: number[], k: number): number {
  const a = [...nums].sort((x, y) => x - y);
  for (let i = 0; i < a.length && k > 0 && a[i] < 0; i++, k--) a[i] = -a[i];
  const sum = a.reduce((s, x) => s + x, 0), smallest = Math.min(...a);
  return k % 2 === 1 ? sum - 2 * smallest : sum;
}
console.log(largestSumAfterKNegations([4, 2, 3], 1), largestSumAfterKNegations([3, -1, 0, 2], 3), largestSumAfterKNegations([2, -3, -1, 5, -4], 2));   // 5 6 13`,
      py: `
import heapq

def last_stone_weight(stones):
    h = [-s for s in stones]
    heapq.heapify(h)
    while len(h) > 1:
        y, x = -heapq.heappop(h), -heapq.heappop(h)
        if y != x:
            heapq.heappush(h, -(y - x))
    return -h[0] if h else 0

print(last_stone_weight([2, 7, 4, 1, 8, 1]))   # 1`,
    }, { file: 'heapGreedy' }),
  },
  // 13 ────────────────────────────────────────────────────────────
  {
    short: 'Greedy sheet', title: 'The greedy cheat sheet — and the end of the Arsenal', tag: 'internals',
    scene: { zones: [z('g', 40, 40, 880, 360, 'signal → greedy key', 'build')], nodes: [
      K('a', 250, 110, 'match small to small → sort both'), K('b', 700, 110, 'max non-overlap → sort by end'),
      K('c', 250, 200, 'reach / fewest jumps → farthest so far'), K('d', 700, 200, 'circular feasibility → reset on failure'),
      K('e2', 250, 290, 'two options per item → sort by difference'), K('f2', 700, 290, 'best keeps changing → heap'),
      K('g2', 470, 370, 'no proof? → counterexample hunt + stress test')], edges: [], flows: [], h: 430 },
    facts: [['shape', 'sort by a key + one sweep'], ['proof', 'exchange argument / stays ahead'], ['fails?', 'DP or backtracking'], ['cost', 'usually O(n log n)']],
    body: [
      `<table class="t"><tr><th>Signal</th><th>Greedy rule</th><th>Classics</th></tr>
<tr><td>assign resources to demands</td><td>sort both, smallest sufficient resource</td><td>455, 881, 1710, 1833</td></tr>
<tr><td>max non-overlapping / min removals / arrows</td><td>sort by end, take earliest finish</td><td>435, 452, 646</td></tr>
<tr><td>profit from every rise</td><td>sum positive differences</td><td>122</td></tr>
<tr><td>can I reach / min jumps</td><td>track farthest reach, BFS levels</td><td>55, 45</td></tr>
<tr><td>circular route feasibility</td><td>total ≥ 0, restart after failure</td><td>134</td></tr>
<tr><td>cut into independent parts</td><td>extend to last occurrence</td><td>763</td></tr>
<tr><td>arrange to maximise a concatenation</td><td>compare a+b vs b+a</td><td>179</td></tr>
<tr><td>split between two options</td><td>sort by difference / ratio</td><td>1029, fractional knapsack</td></tr>
<tr><td>cooldowns / frequencies</td><td>most frequent first (formula or heap)</td><td>621, 767</td></tr>
<tr><td>rules involving both neighbours</td><td>two passes with max</td><td>135</td></tr>
<tr><td>best changes after each step</td><td>heap</td><td>1046, 1005, Huffman</td></tr></table>`,
      'That completes the **Logic Building Arsenal**: the method, hashing, two pointers, sliding window, prefix sums & intervals, stacks, recursion & backtracking, and greedy. Together with the data-type and loop chapters, these cover the large majority of LeetCode Easy and Medium problems. Next steps after this course: trees, graphs (BFS/DFS), binary search on answers, heaps and dynamic programming.',
      'The **Practice** tab has 15 greedy problems: cookies, truck units, ice cream, triangle perimeter, stock II, jump game I/II, gas station, partition labels, largest number, two-city scheduling, task scheduler, candy, k negations and last stone weight.',
    ],
    code: code3({
      js: `
// greedy recipe in one function: sort by key, sweep, take if feasible
function greedy(items, key, canTake, take, state) {
  for (const it of [...items].sort((a, b) => key(a) - key(b))) if (canTake(state, it)) take(state, it);
  return state;
}
// example: max non-overlapping intervals
const st = greedy([[1, 2], [2, 3], [3, 4], [1, 3]], (iv) => iv[1], (s, iv) => iv[0] >= s.end, (s, iv) => { s.count++; s.end = iv[1]; }, { count: 0, end: -Infinity });
console.log(st.count);   // 3`,
      ts: `
const byKey = <T,>(key: (x: T) => number) => (a: T, b: T): number => key(a) - key(b);
console.log([[3, 1], [1, 2]].sort(byKey((p: number[]) => p[1])));   // [ [ 3, 1 ], [ 1, 2 ] ]`,
      py: `
items = [[1, 2], [2, 3], [3, 4], [1, 3]]
count, end = 0, float("-inf")
for s, e in sorted(items, key=lambda iv: iv[1]):
    if s >= end:
        count, end = count + 1, e
print(count)   # 3`,
    }, { file: 'greedySheet' }),
  },
];
