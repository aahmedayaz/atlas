// Practice problems for "Greedy & Sorting".
import { code3 } from '../engine/build.js';

export default [
  {
    title: 'Assign cookies', lvl: 'E', pattern: 'Sort both, smallest sufficient', source: 'LeetCode 455',
    prompt: 'Child i is content with a cookie of size ≥ `g[i]`; each child gets at most one cookie. Maximise the number of content children.',
    examples: [{ in: 'g = [1,2,3], s = [1,1]', out: '1' }, { in: 'g = [1,2], s = [1,2,3]', out: '2' }],
    constraints: ['1 ≤ |g| ≤ 3·10⁴', '0 ≤ |s| ≤ 3·10⁴'],
    hints: ['Sort both lists.', 'Give the least greedy child the smallest cookie that works.'],
    approach: ['Two pointers over sorted greed and sizes; a cookie that is too small for the current child is too small for all later ones — skip it.'],
    code: code3({
      js: `
function findContentChildren(g, s) {
  const greed = [...g].sort((a, b) => a - b), size = [...s].sort((a, b) => a - b);
  let child = 0;
  for (let j = 0; j < size.length && child < greed.length; j++) {
    if (size[j] >= greed[child]) child++;
  }
  return child;
}`,
      ts: `
// biggest cookie to the greediest child that it can satisfy (also optimal)
function findContentChildren(g: number[], s: number[]): number {
  const greed = [...g].sort((a, b) => b - a), size = [...s].sort((a, b) => b - a);
  let j = 0, content = 0;
  for (const need of greed) if (j < size.length && size[j] >= need) { content++; j++; }
  return content;
}`,
      py: `
def find_content_children(g, s):
    g, s = sorted(g), sorted(s)
    child = 0
    for size in s:
        if child < len(g) and size >= g[child]:
            child += 1
    return child`,
    }, { file: 'findContentChildren' }),
    time: 'O(n log n)', space: 'O(n)',
    test: { fn: 'findContentChildren', starter: 'function findContentChildren(g, s) {\n  \n}\n', cases: [[[[1, 2, 3], [1, 1]], 1], [[[1, 2], [1, 2, 3]], 2], [[[10, 9, 8, 7], [5, 6, 7, 8]], 2], [[[1], []], 0]] },
  },
  {
    title: 'Maximum units on a truck', lvl: 'E', pattern: 'Sort by value, fill', source: 'LeetCode 1710',
    prompt: '`boxTypes[i] = [count, unitsPerBox]`. Put at most `truckSize` boxes on the truck; maximise total units.',
    examples: [{ in: 'boxTypes = [[1,3],[2,2],[3,1]], truckSize = 4', out: '8' }],
    constraints: ['1 ≤ types ≤ 1000'],
    hints: ['Every box takes one slot — prefer boxes with more units.'],
    approach: ['Sort by units per box descending; take as many as fit from each type.'],
    code: code3({
      js: `
function maximumUnits(boxTypes, truckSize) {
  let units = 0;
  for (const [count, per] of [...boxTypes].sort((a, b) => b[1] - a[1])) {
    const take = Math.min(count, truckSize);
    units += take * per;
    truckSize -= take;
    if (truckSize === 0) break;
  }
  return units;
}`,
      ts: `
// bucket by units (≤ 1000) instead of sorting
function maximumUnits(boxTypes: number[][], truckSize: number): number {
  const byUnits = new Array<number>(1001).fill(0);
  for (const [c, u] of boxTypes) byUnits[u] += c;
  let units = 0;
  for (let u = 1000; u > 0 && truckSize > 0; u--) { const t = Math.min(byUnits[u], truckSize); units += t * u; truckSize -= t; }
  return units;
}`,
      py: `
def maximum_units(box_types, truck_size):
    units = 0
    for count, per in sorted(box_types, key=lambda b: -b[1]):
        take = min(count, truck_size)
        units += take * per
        truck_size -= take
        if truck_size == 0:
            break
    return units`,
    }, { file: 'maximumUnits' }),
    time: 'O(n log n)', space: 'O(n)',
    test: { fn: 'maximumUnits', starter: 'function maximumUnits(boxTypes, truckSize) {\n  \n}\n', cases: [[[[[1, 3], [2, 2], [3, 1]], 4], 8], [[[[5, 10], [2, 5], [4, 7], [3, 9]], 10], 91], [[[[1, 1]], 5], 1]] },
  },
  {
    title: 'Maximum ice cream bars', lvl: 'M', pattern: 'Cheapest first', source: 'LeetCode 1833',
    prompt: 'With `coins`, buy as many ice cream bars as possible (each bar at most once).',
    examples: [{ in: 'costs = [1,3,2,4,1], coins = 7', out: '4' }, { in: 'costs = [10,6,8,7,7,8], coins = 5', out: '0' }],
    constraints: ['1 ≤ n ≤ 10⁵', 'costs ≤ 10⁵'],
    hints: ['To maximise the count, buy the cheapest bars first.'],
    approach: ['Sort ascending (or counting sort) and buy while coins last.'],
    code: code3({
      js: `
function maxIceCream(costs, coins) {
  let count = 0;
  for (const c of [...costs].sort((a, b) => a - b)) {
    if (c > coins) break;
    coins -= c;
    count++;
  }
  return count;
}`,
      ts: `
function maxIceCream(costs: number[], coins: number): number {
  const cnt = new Array<number>(Math.max(...costs) + 1).fill(0);
  for (const c of costs) cnt[c]++;
  let bought = 0;
  for (let p = 1; p < cnt.length && coins >= p; p++) { const k = Math.min(cnt[p], Math.floor(coins / p)); bought += k; coins -= k * p; }
  return bought;
}`,
      py: `
def max_ice_cream(costs, coins):
    count = 0
    for c in sorted(costs):
        if c > coins:
            break
        coins -= c
        count += 1
    return count`,
    }, { file: 'maxIceCream' }),
    time: 'O(n log n) or O(n + max)', space: 'O(n)',
    test: { fn: 'maxIceCream', starter: 'function maxIceCream(costs, coins) {\n  \n}\n', cases: [[[[1, 3, 2, 4, 1], 7], 4], [[[10, 6, 8, 7, 7, 8], 5], 0], [[[1, 6, 3, 1, 2, 5], 20], 6]] },
  },
  {
    title: 'Largest perimeter triangle', lvl: 'E', pattern: 'Sort descending, first valid triple', source: 'LeetCode 976',
    prompt: 'Return the largest perimeter of a triangle with non-zero area formed from three of the lengths, or 0.',
    examples: [{ in: '[2,1,2]', out: '5' }, { in: '[1,2,1,10]', out: '0' }],
    constraints: ['3 ≤ n ≤ 10⁴'],
    hints: ['Sides a ≥ b ≥ c form a triangle iff a < b + c.', 'If the largest side fails with the next two largest, it fails with any smaller pair.'],
    approach: ['Sort descending; return the first consecutive triple with `a[i] < a[i+1] + a[i+2]`.'],
    code: code3({
      js: `
function largestPerimeter(nums) {
  const a = [...nums].sort((x, y) => y - x);
  for (let i = 0; i + 2 < a.length; i++) {
    if (a[i] < a[i + 1] + a[i + 2]) return a[i] + a[i + 1] + a[i + 2];
  }
  return 0;
}`,
      ts: `
// brute force reference for small inputs — O(n³)
function largestPerimeter(nums: number[]): number {
  let best = 0;
  for (let i = 0; i < nums.length; i++) for (let j = i + 1; j < nums.length; j++) for (let k = j + 1; k < nums.length; k++) {
    const [a, b, c] = [nums[i], nums[j], nums[k]].sort((x, y) => y - x);
    if (a < b + c) best = Math.max(best, a + b + c);
  }
  return best;
}`,
      py: `
def largest_perimeter(nums):
    a = sorted(nums, reverse=True)
    for i in range(len(a) - 2):
        if a[i] < a[i + 1] + a[i + 2]:
            return a[i] + a[i + 1] + a[i + 2]
    return 0`,
    }, { file: 'largestPerimeter' }),
    time: 'O(n log n)', space: 'O(n)',
    test: { fn: 'largestPerimeter', starter: 'function largestPerimeter(nums) {\n  \n}\n', cases: [[[[2, 1, 2]], 5], [[[1, 2, 1, 10]], 0], [[[3, 6, 2, 3]], 8], [[[3, 2, 3, 4]], 10]] },
  },
  {
    title: 'Best time to buy and sell stock II', lvl: 'M', pattern: 'Collect every rise', source: 'LeetCode 122',
    prompt: 'You may complete as many transactions as you like (hold at most one share). Return the maximum profit.',
    examples: [{ in: '[7,1,5,3,6,4]', out: '7' }, { in: '[1,2,3,4,5]', out: '4' }, { in: '[7,6,4,3,1]', out: '0' }],
    constraints: ['1 ≤ n ≤ 3·10⁴'],
    hints: ['A long rise equals the sum of its daily rises.'],
    approach: ['Add `max(0, p[i] − p[i−1])` for every day.'],
    code: code3({
      js: `
function maxProfit(prices) {
  let profit = 0;
  for (let i = 1; i < prices.length; i++) if (prices[i] > prices[i - 1]) profit += prices[i] - prices[i - 1];
  return profit;
}`,
      ts: `
// state machine DP: best cash and best holding value per day
function maxProfit(prices: number[]): number {
  let cash = 0, hold = -prices[0];
  for (const p of prices) { cash = Math.max(cash, hold + p); hold = Math.max(hold, cash - p); }
  return cash;
}`,
      py: `
def max_profit(prices):
    return sum(max(0, b - a) for a, b in zip(prices, prices[1:]))`,
    }, { file: 'maxProfit' }),
    time: 'O(n)', space: 'O(1)',
    test: { fn: 'maxProfit', starter: 'function maxProfit(prices) {\n  \n}\n', cases: [[[[7, 1, 5, 3, 6, 4]], 7], [[[1, 2, 3, 4, 5]], 4], [[[7, 6, 4, 3, 1]], 0], [[[5]], 0], [[[2, 1, 2, 0, 1]], 2]] },
  },
  {
    title: 'Jump game', lvl: 'M', pattern: 'Track farthest reach', source: 'LeetCode 55',
    prompt: '`nums[i]` is the maximum jump length from index i. Starting at index 0, can you reach the last index?',
    examples: [{ in: '[2,3,1,1,4]', out: 'true' }, { in: '[3,2,1,0,4]', out: 'false' }],
    constraints: ['1 ≤ n ≤ 10⁴'],
    hints: ['Keep the farthest index reachable so far.', 'If the current index is beyond it, you’re stuck.'],
    approach: ['For each i ≤ farthest, update `farthest = max(farthest, i + nums[i])`; succeed when farthest ≥ n − 1.'],
    code: code3({
      js: `
function canJump(nums) {
  let farthest = 0;
  for (let i = 0; i < nums.length; i++) {
    if (i > farthest) return false;
    farthest = Math.max(farthest, i + nums[i]);
  }
  return true;
}`,
      ts: `
// backwards: move the goal left whenever an index can reach it
function canJump(nums: number[]): boolean {
  let goal = nums.length - 1;
  for (let i = nums.length - 2; i >= 0; i--) if (i + nums[i] >= goal) goal = i;
  return goal === 0;
}`,
      py: `
def can_jump(nums):
    farthest = 0
    for i, x in enumerate(nums):
        if i > farthest:
            return False
        farthest = max(farthest, i + x)
    return True`,
    }, { file: 'canJump' }),
    time: 'O(n)', space: 'O(1)',
    test: { fn: 'canJump', starter: 'function canJump(nums) {\n  \n}\n', cases: [[[[2, 3, 1, 1, 4]], true], [[[3, 2, 1, 0, 4]], false], [[[0]], true], [[[0, 1]], false], [[[2, 0, 0]], true]] },
  },
  {
    title: 'Jump game II', lvl: 'M', pattern: 'BFS levels without a queue', source: 'LeetCode 45',
    prompt: 'Return the minimum number of jumps to reach the last index (it is always reachable).',
    examples: [{ in: '[2,3,1,1,4]', out: '2' }, { in: '[2,3,0,1,4]', out: '2' }],
    constraints: ['1 ≤ n ≤ 10⁴'],
    hints: ['Indexes reachable with k jumps form a contiguous range.', 'When you pass the end of the current range, you must jump.'],
    approach: ['Track `curEnd` and `farthest`; for i < n − 1 update farthest; when i reaches curEnd, jumps++ and curEnd = farthest.'],
    code: code3({
      js: `
function jump(nums) {
  let jumps = 0, curEnd = 0, farthest = 0;
  for (let i = 0; i < nums.length - 1; i++) {
    farthest = Math.max(farthest, i + nums[i]);
    if (i === curEnd) { jumps++; curEnd = farthest; }
  }
  return jumps;
}`,
      ts: `
// DP reference — O(n²)
function jump(nums: number[]): number {
  const best = new Array<number>(nums.length).fill(Infinity);
  best[0] = 0;
  for (let i = 0; i < nums.length; i++) for (let j = i + 1; j <= i + nums[i] && j < nums.length; j++) best[j] = Math.min(best[j], best[i] + 1);
  return best[nums.length - 1];
}`,
      py: `
def jump(nums):
    jumps = cur_end = farthest = 0
    for i in range(len(nums) - 1):
        farthest = max(farthest, i + nums[i])
        if i == cur_end:
            jumps += 1
            cur_end = farthest
    return jumps`,
    }, { file: 'jump' }),
    time: 'O(n)', space: 'O(1)',
    test: { fn: 'jump', starter: 'function jump(nums) {\n  \n}\n', cases: [[[[2, 3, 1, 1, 4]], 2], [[[2, 3, 0, 1, 4]], 2], [[[0]], 0], [[[1, 2]], 1], [[[1, 1, 1, 1]], 3]] },
  },
  {
    title: 'Gas station', lvl: 'M', pattern: 'Total check + reset on failure', source: 'LeetCode 134',
    prompt: 'Return the starting station index to travel the circle once, or −1. The answer is unique if it exists.',
    examples: [{ in: 'gas = [1,2,3,4,5], cost = [3,4,5,1,2]', out: '3' }, { in: 'gas = [2,3,4], cost = [3,4,3]', out: '-1' }],
    constraints: ['1 ≤ n ≤ 10⁵'],
    hints: ['If total gas < total cost, it’s impossible.', 'If the tank goes negative at i, no start up to i works.'],
    approach: ['One pass: accumulate total and tank; when tank < 0, set start = i + 1 and tank = 0. Answer start if total ≥ 0.'],
    code: code3({
      js: `
function canCompleteCircuit(gas, cost) {
  let total = 0, tank = 0, start = 0;
  for (let i = 0; i < gas.length; i++) {
    const d = gas[i] - cost[i];
    total += d;
    tank += d;
    if (tank < 0) { start = i + 1; tank = 0; }
  }
  return total >= 0 ? start : -1;
}`,
      ts: `
// the start is right after the lowest point of the running balance
function canCompleteCircuit(gas: number[], cost: number[]): number {
  let run = 0, lowest = Infinity, start = 0;
  for (let i = 0; i < gas.length; i++) {
    run += gas[i] - cost[i];
    if (run < lowest) { lowest = run; start = (i + 1) % gas.length; }
  }
  return run >= 0 ? start : -1;
}`,
      py: `
def can_complete_circuit(gas, cost):
    if sum(gas) < sum(cost):
        return -1
    tank = start = 0
    for i in range(len(gas)):
        tank += gas[i] - cost[i]
        if tank < 0:
            start, tank = i + 1, 0
    return start`,
    }, { file: 'canCompleteCircuit' }),
    time: 'O(n)', space: 'O(1)',
    test: { fn: 'canCompleteCircuit', starter: 'function canCompleteCircuit(gas, cost) {\n  \n}\n', cases: [[[[1, 2, 3, 4, 5], [3, 4, 5, 1, 2]], 3], [[[2, 3, 4], [3, 4, 3]], -1], [[[5], [4]], 0], [[[3, 1, 1], [1, 2, 2]], 0], [[[5, 1, 2, 3, 4], [4, 4, 1, 5, 1]], 4]] },
  },
  {
    title: 'Partition labels', lvl: 'M', pattern: 'Extend to last occurrence', source: 'LeetCode 763',
    prompt: 'Split `s` into as many parts as possible so each letter appears in at most one part. Return the part sizes.',
    examples: [{ in: '"ababcbacadefegdehijhklij"', out: '[9,7,8]' }, { in: '"eccbbbbdec"', out: '[10]' }],
    constraints: ['1 ≤ n ≤ 500, lowercase'],
    hints: ['Record the last index of each letter.', 'A part can end only when you reach the furthest last-index of its letters.'],
    approach: ['`end = max(end, last[ch])`; when `i === end`, close the part.'],
    code: code3({
      js: `
function partitionLabels(s) {
  const last = new Array(26).fill(0);
  for (let i = 0; i < s.length; i++) last[s.charCodeAt(i) - 97] = i;
  const out = [];
  let start = 0, end = 0;
  for (let i = 0; i < s.length; i++) {
    end = Math.max(end, last[s.charCodeAt(i) - 97]);
    if (i === end) { out.push(end - start + 1); start = i + 1; }
  }
  return out;
}`,
      ts: `
function partitionLabels(s: string): number[] {
  const last = new Map<string, number>();
  [...s].forEach((ch, i) => last.set(ch, i));
  const out: number[] = [];
  let start = 0, end = 0;
  [...s].forEach((ch, i) => { end = Math.max(end, last.get(ch)!); if (i === end) { out.push(i - start + 1); start = i + 1; } });
  return out;
}`,
      py: `
def partition_labels(s):
    last = {ch: i for i, ch in enumerate(s)}
    out, start, end = [], 0, 0
    for i, ch in enumerate(s):
        end = max(end, last[ch])
        if i == end:
            out.append(end - start + 1)
            start = i + 1
    return out`,
    }, { file: 'partitionLabels' }),
    time: 'O(n)', space: 'O(1)',
    test: { fn: 'partitionLabels', starter: 'function partitionLabels(s) {\n  \n}\n', cases: [[['ababcbacadefegdehijhklij'], [9, 7, 8]], [['eccbbbbdec'], [10]], [['abc'], [1, 1, 1]], [['aaa'], [3]]] },
  },
  {
    title: 'Largest number', lvl: 'M', pattern: 'Custom comparator a+b vs b+a', source: 'LeetCode 179',
    prompt: 'Arrange non-negative integers to form the largest number; return it as a string.',
    examples: [{ in: '[10,2]', out: '"210"' }, { in: '[3,30,34,5,9]', out: '"9534330"' }, { in: '[0,0]', out: '"0"' }],
    constraints: ['1 ≤ n ≤ 100', '0 ≤ nums[i] ≤ 10⁹'],
    hints: ['Compare two numbers by which concatenation is bigger.', 'All zeros → "0".'],
    approach: ['Sort strings with `(a, b) => (b + a).localeCompare(a + b)`; join; fix the all-zero case.'],
    code: code3({
      js: `
function largestNumber(nums) {
  const s = nums.map(String).sort((a, b) => (b + a > a + b ? 1 : b + a < a + b ? -1 : 0));
  return s[0] === '0' ? '0' : s.join('');
}`,
      ts: `
// compare digit sequences numerically with BigInt (same rule)
function largestNumber(nums: number[]): string {
  const s = nums.map(String).sort((a, b) => { const x = BigInt(b + a), y = BigInt(a + b); return x > y ? 1 : x < y ? -1 : 0; });
  return s[0] === '0' ? '0' : s.join('');
}`,
      py: `
from functools import cmp_to_key

def largest_number(nums):
    s = sorted(map(str, nums), key=cmp_to_key(lambda a, b: (b + a > a + b) - (b + a < a + b)))
    return "0" if s[0] == "0" else "".join(s)`,
    }, { file: 'largestNumber' }),
    time: 'O(n log n · L)', space: 'O(n · L)',
    test: { fn: 'largestNumber', starter: 'function largestNumber(nums) {\n  \n}\n', cases: [[[[10, 2]], '210'], [[[3, 30, 34, 5, 9]], '9534330'], [[[0, 0]], '0'], [[[1]], '1'], [[[432, 43243]], '43243432']] },
  },
  {
    title: 'Two city scheduling', lvl: 'M', pattern: 'Sort by difference', source: 'LeetCode 1029',
    prompt: '`costs[i] = [toA, toB]` for 2n people. Send exactly n to each city with minimum total cost.',
    examples: [{ in: '[[10,20],[30,200],[400,50],[30,20]]', out: '110' }],
    constraints: ['2 ≤ 2n ≤ 100'],
    hints: ['What matters is how much cheaper A is than B for each person.'],
    approach: ['Sort by `toA − toB`; first n go to A, last n to B.'],
    code: code3({
      js: `
function twoCitySchedCost(costs) {
  const s = [...costs].sort((x, y) => (x[0] - x[1]) - (y[0] - y[1]));
  const n = s.length / 2;
  let total = 0;
  for (let i = 0; i < s.length; i++) total += i < n ? s[i][0] : s[i][1];
  return total;
}`,
      ts: `
// DP reference: best[i][a] = min cost for first i people with a sent to A — O(n²)
function twoCitySchedCost(costs: number[][]): number {
  const N = costs.length, n = N / 2;
  let dp = new Array<number>(n + 1).fill(Infinity); dp[0] = 0;
  for (let i = 0; i < N; i++) {
    const next = new Array<number>(n + 1).fill(Infinity);
    for (let a = 0; a <= Math.min(i, n); a++) {
      if (dp[a] === Infinity) continue;
      const b = i - a;
      if (a < n) next[a + 1] = Math.min(next[a + 1], dp[a] + costs[i][0]);
      if (b < n) next[a] = Math.min(next[a], dp[a] + costs[i][1]);
    }
    dp = next;
  }
  return dp[n];
}`,
      py: `
def two_city_sched_cost(costs):
    s = sorted(costs, key=lambda c: c[0] - c[1])
    n = len(s) // 2
    return sum(c[0] for c in s[:n]) + sum(c[1] for c in s[n:])`,
    }, { file: 'twoCitySchedCost' }),
    time: 'O(n log n)', space: 'O(n)',
    test: { fn: 'twoCitySchedCost', starter: 'function twoCitySchedCost(costs) {\n  \n}\n', cases: [[[[[10, 20], [30, 200], [400, 50], [30, 20]]], 110], [[[[259, 770], [448, 54], [926, 667], [184, 139], [840, 118], [577, 469]]], 1859], [[[[515, 563], [451, 713], [537, 709], [343, 819], [855, 779], [457, 60], [650, 359], [631, 42]]], 3086]] },
  },
  {
    title: 'Task scheduler', lvl: 'M', pattern: 'Most frequent decides the frame', source: 'LeetCode 621',
    prompt: 'Each task takes 1 unit; the same task needs at least `n` units between runs (idle allowed). Return the minimum total time.',
    examples: [{ in: 'tasks = ["A","A","A","B","B","B"], n = 2', out: '8' }, { in: 'n = 0', out: '6' }],
    constraints: ['1 ≤ tasks ≤ 10⁴', '0 ≤ n ≤ 100'],
    hints: ['Arrange the most frequent task first: m − 1 gaps of size n.', 'If there are enough tasks to fill every gap, no idle is needed.'],
    approach: ['`max(tasks.length, (maxCount − 1)(n + 1) + numberWithMaxCount)`.'],
    code: code3({
      js: `
function leastInterval(tasks, n) {
  const count = new Array(26).fill(0);
  for (const t of tasks) count[t.charCodeAt(0) - 65]++;
  const m = Math.max(...count);
  const withMax = count.filter((c) => c === m).length;
  return Math.max(tasks.length, (m - 1) * (n + 1) + withMax);
}`,
      ts: `
// count idle slots: start with (m − 1)·n and let other tasks fill them
function leastInterval(tasks: string[], n: number): number {
  const count = new Array<number>(26).fill(0);
  for (const t of tasks) count[t.charCodeAt(0) - 65]++;
  count.sort((a, b) => b - a);
  const m = count[0];
  let idle = (m - 1) * n;
  for (let i = 1; i < 26; i++) idle -= Math.min(count[i], m - 1);
  return tasks.length + Math.max(0, idle);
}`,
      py: `
from collections import Counter

def least_interval(tasks, n):
    c = Counter(tasks)
    m = max(c.values())
    with_max = sum(1 for v in c.values() if v == m)
    return max(len(tasks), (m - 1) * (n + 1) + with_max)`,
    }, { file: 'leastInterval' }),
    time: 'O(T)', space: 'O(1)',
    test: { fn: 'leastInterval', starter: 'function leastInterval(tasks, n) {\n  \n}\n', cases: [[[['A', 'A', 'A', 'B', 'B', 'B'], 2], 8], [[['A', 'A', 'A', 'B', 'B', 'B'], 0], 6], [[['A', 'A', 'A', 'A', 'A', 'A', 'B', 'C', 'D', 'E', 'F', 'G'], 2], 16], [[['A', 'C', 'A', 'B', 'D', 'B'], 1], 6], [[['A'], 5], 1]] },
  },
  {
    title: 'Candy', lvl: 'H', pattern: 'Two-pass greedy', source: 'LeetCode 135',
    prompt: 'Each child gets at least one candy; a child with a higher rating than a neighbour gets more than that neighbour. Return the minimum total.',
    examples: [{ in: '[1,0,2]', out: '5' }, { in: '[1,2,2]', out: '4' }],
    constraints: ['1 ≤ n ≤ 2·10⁴'],
    hints: ['Handle the left neighbour rule in one pass and the right neighbour rule in another.', 'In the second pass take the max with what you already have.'],
    approach: ['Left→right: `c[i] = c[i−1] + 1` if rating rises. Right→left: `c[i] = max(c[i], c[i+1] + 1)` if rating[i] > rating[i+1]. Sum.'],
    code: code3({
      js: `
function candy(ratings) {
  const n = ratings.length, c = new Array(n).fill(1);
  for (let i = 1; i < n; i++) if (ratings[i] > ratings[i - 1]) c[i] = c[i - 1] + 1;
  for (let i = n - 2; i >= 0; i--) if (ratings[i] > ratings[i + 1]) c[i] = Math.max(c[i], c[i + 1] + 1);
  return c.reduce((a, b) => a + b, 0);
}`,
      ts: `
// O(1) memory: count up-slopes and down-slopes
function candy(r: number[]): number {
  if (r.length <= 1) return r.length;
  let total = 1, up = 0, down = 0, peak = 0;
  for (let i = 1; i < r.length; i++) {
    if (r[i] > r[i - 1]) { up++; peak = up; down = 0; total += 1 + up; }
    else if (r[i] === r[i - 1]) { up = down = peak = 0; total += 1; }
    else { up = 0; down++; total += 1 + down - (peak >= down ? 1 : 0); }
  }
  return total;
}`,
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
    return sum(c)`,
    }, { file: 'candy' }),
    time: 'O(n)', space: 'O(n) (O(1) slope version)',
    test: { fn: 'candy', starter: 'function candy(ratings) {\n  \n}\n', cases: [[[[1, 0, 2]], 5], [[[1, 2, 2]], 4], [[[1, 3, 4, 5, 2]], 11], [[[5]], 1], [[[1, 2, 87, 87, 87, 2, 1]], 13], [[[4, 3, 2, 1]], 10]] },
  },
  {
    title: 'Maximize sum after K negations', lvl: 'E', pattern: 'Flip the smallest (sort / heap)', source: 'LeetCode 1005',
    prompt: 'Negate exactly `k` elements (the same index may be chosen repeatedly). Return the largest possible sum.',
    examples: [{ in: 'nums = [4,2,3], k = 1', out: '5' }, { in: '[3,-1,0,2], k = 3', out: '6' }, { in: '[2,-3,-1,5,-4], k = 2', out: '13' }],
    constraints: ['1 ≤ n ≤ 10⁴', '1 ≤ k ≤ 10⁴'],
    hints: ['Flip the most negative numbers first.', 'Leftover flips: only their parity matters — use them on the smallest absolute value.'],
    approach: ['Sort; flip negatives from the smallest while k > 0; if k is still odd, subtract twice the smallest absolute value.'],
    code: code3({
      js: `
function largestSumAfterKNegations(nums, k) {
  const a = [...nums].sort((x, y) => x - y);
  for (let i = 0; i < a.length && k > 0 && a[i] < 0; i++, k--) a[i] = -a[i];
  const sum = a.reduce((s, x) => s + x, 0);
  return k % 2 === 1 ? sum - 2 * Math.min(...a) : sum;
}`,
      ts: `
// heap-style simulation: always negate the current minimum (fine for small k)
function largestSumAfterKNegations(nums: number[], k: number): number {
  const a = [...nums];
  while (k-- > 0) { let m = 0; for (let i = 1; i < a.length; i++) if (a[i] < a[m]) m = i; a[m] = -a[m]; }
  return a.reduce((s, x) => s + x, 0);
}`,
      py: `
import heapq

def largest_sum_after_k_negations(nums, k):
    h = list(nums)
    heapq.heapify(h)
    for _ in range(k):
        heapq.heapreplace(h, -h[0])
    return sum(h)`,
    }, { file: 'largestSumAfterKNegations' }),
    time: 'O(n log n)', space: 'O(n)',
    test: { fn: 'largestSumAfterKNegations', starter: 'function largestSumAfterKNegations(nums, k) {\n  \n}\n', cases: [[[[4, 2, 3], 1], 5], [[[3, -1, 0, 2], 3], 6], [[[2, -3, -1, 5, -4], 2], 13], [[[-8, 3, -5, -3, -5, -2], 6], 22], [[[1], 4], 1]] },
  },
  {
    title: 'Last stone weight', lvl: 'E', pattern: 'Heap greedy', source: 'LeetCode 1046',
    prompt: 'Repeatedly smash the two heaviest stones: equal weights both vanish, otherwise the difference remains. Return the last stone’s weight, or 0.',
    examples: [{ in: '[2,7,4,1,8,1]', out: '1' }, { in: '[1]', out: '1' }],
    constraints: ['1 ≤ n ≤ 30'],
    hints: ['You always need the two largest — a max-heap.', 'With n ≤ 30, re-sorting each round is also fine.'],
    approach: ['Max-heap: pop y, x; push y − x if non-zero; repeat while two or more stones remain.'],
    code: code3({
      js: `
function lastStoneWeight(stones) {
  const a = [...stones];
  while (a.length > 1) {
    a.sort((x, y) => x - y);              // fine for n ≤ 30; use a heap for big inputs
    const y = a.pop(), x = a.pop();
    if (y !== x) a.push(y - x);
  }
  return a.length ? a[0] : 0;
}`,
      ts: `
// binary max-heap
function lastStoneWeight(stones: number[]): number {
  const h: number[] = [];
  const up = (i: number) => { while (i > 0 && h[(i - 1) >> 1] < h[i]) { [h[i], h[(i - 1) >> 1]] = [h[(i - 1) >> 1], h[i]]; i = (i - 1) >> 1; } };
  const down = (i: number) => { for (;;) { const l = 2 * i + 1, r = l + 1; let m = i; if (l < h.length && h[l] > h[m]) m = l; if (r < h.length && h[r] > h[m]) m = r; if (m === i) return; [h[i], h[m]] = [h[m], h[i]]; i = m; } };
  const push = (x: number) => { h.push(x); up(h.length - 1); };
  const pop = (): number => { const t = h[0], last = h.pop()!; if (h.length) { h[0] = last; down(0); } return t; };
  stones.forEach(push);
  while (h.length > 1) { const y = pop(), x = pop(); if (y !== x) push(y - x); }
  return h.length ? h[0] : 0;
}`,
      py: `
import heapq

def last_stone_weight(stones):
    h = [-s for s in stones]
    heapq.heapify(h)
    while len(h) > 1:
        y, x = -heapq.heappop(h), -heapq.heappop(h)
        if y != x:
            heapq.heappush(h, x - y)
    return -h[0] if h else 0`,
    }, { file: 'lastStoneWeight' }),
    time: 'O(n log n)', space: 'O(n)',
    test: { fn: 'lastStoneWeight', starter: 'function lastStoneWeight(stones) {\n  \n}\n', cases: [[[[2, 7, 4, 1, 8, 1]], 1], [[[1]], 1], [[[3, 3]], 0], [[[10, 4, 2, 10]], 2]] },
  },
];
