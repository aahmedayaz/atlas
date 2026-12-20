// The curriculum: tabs → chapters → lessons.
// A lesson module with `steps` is built; a soon(...) entry shows on the roadmap as "coming soon".
// To add a lesson: write js/lessons/<tab>/<id>.js, import it here, and put it in a chapter.
import browserPipeline from './lessons/eng/browser-pipeline.js';
import domVsVdom from './lessons/eng/dom-vs-vdom.js';
import renderCommit from './lessons/eng/render-commit.js';
import diffingKeys from './lessons/eng/diffing-keys.js';
import fiberLanes from './lessons/eng/fiber-lanes.js';
import effectTiming from './lessons/eng/effect-timing.js';
import rerenders from './lessons/eng/rerenders.js';
import buildDeploy from './lessons/eng/build-deploy.js';
import csrSsr from './lessons/eng/csr-ssr.js';
import renderingStrategies from './lessons/eng/rendering-strategies.js';
import jsRuntime from './lessons/eng/js-runtime.js';
import jsRuntimesCompared from './lessons/eng/js-runtimes-compared.js';
import nodeProcess from './lessons/eng/node-process.js';
import callStack from './lessons/eng/call-stack.js';
import eventLoop from './lessons/eng/event-loop.js';
import eventLoopMastery from './lessons/eng/event-loop-mastery.js';
import formatLint from './lessons/eng/format-lint.js';
import binarySearch from './lessons/dsa/binary-search.js';
import arrayManipulation from './lessons/dsa/array-manipulation.js';
import objectManipulation from './lessons/dsa/object-manipulation.js';
import stringManipulation from './lessons/dsa/string-manipulation.js';
import booleanManipulation from './lessons/dsa/boolean-manipulation.js';
import numberManipulation from './lessons/dsa/number-manipulation.js';
import bitManipulation from './lessons/dsa/bit-manipulation.js';
import loops from './lessons/dsa/loops.js';
import loopPatterns from './lessons/dsa/loop-patterns.js';
import problemSolving from './lessons/dsa/problem-solving.js';
import hashing from './lessons/dsa/hashing.js';
import twoPointers from './lessons/dsa/two-pointers.js';
import slidingWindow from './lessons/dsa/sliding-window.js';
import prefixIntervals from './lessons/dsa/prefix-intervals.js';
import stackQueue from './lessons/dsa/stack-queue.js';
import backtracking from './lessons/dsa/backtracking.js';
import greedy from './lessons/dsa/greedy.js';
import loadBalancing from './lessons/sd/load-balancing.js';
import awsRootIam from './lessons/aws/aws-root-iam.js';
import awsRegions from './lessons/aws/aws-regions.js';
import awsCliCredentials from './lessons/aws/aws-cli-credentials.js';
import cdkBootstrapDeploy from './lessons/aws/cdk-bootstrap-deploy.js';
import iamPolicies from './lessons/aws/iam-policies.js';
import iamRoles from './lessons/aws/iam-roles.js';
import s3Basics from './lessons/aws/s3-basics.js';
import s3Code from './lessons/aws/s3-code.js';
import s3Security from './lessons/aws/s3-security.js';
import s3VersioningReplication from './lessons/aws/s3-versioning-replication.js';
import s3EventsAutomation from './lessons/aws/s3-events-automation.js';
import scenEngReact from './scenarios/eng-react.js';
import scenShipDsaSd from './scenarios/ship-dsa-sd.js';
import scenAws from './scenarios/aws.js';
import scenDsaTypes from './scenarios/dsa-types.js';
import scenNode from './scenarios/node.js';
import scenTooling from './scenarios/tooling.js';
import simpleEng from './simple/eng.js';
import simpleShip from './simple/ship.js';
import simpleAws from './simple/aws.js';
import simpleDsaTypes from './simple/dsa-types.js';
import simpleNode from './simple/node.js';
import simpleTooling from './simple/tooling.js';

// Scenario labs live in their own files; attach them to their lessons.
const SCENARIOS = { ...scenEngReact, ...scenShipDsaSd, ...scenAws, ...scenDsaTypes, ...scenNode, ...scenTooling };
// "In plain words" + "Real example" per step
const SIMPLE = { ...simpleEng, ...simpleShip, ...simpleAws, ...simpleDsaTypes, ...simpleNode, ...simpleTooling };
// lessons that have a Magic Book (js/books/<id>.js, loaded only when opened)
const BOOKS = new Set(['format-lint', 'js-runtime', 'js-runtimes-compared', 'node-process', 'call-stack', 'event-loop', 'event-loop-mastery', 'browser-pipeline', 'dom-vs-vdom', 'render-commit', 'diffing-keys', 'fiber-lanes', 'effect-timing', 'rerenders', 'build-deploy', 'csr-ssr', 'rendering-strategies', 'binary-search', 'load-balancing', 'array-manipulation', 'object-manipulation', 'string-manipulation', 'boolean-manipulation', 'number-manipulation', 'bit-manipulation', 'loops', 'loop-patterns', 'problem-solving', 'hashing', 'two-pointers', 'sliding-window', 'prefix-intervals', 'stack-queue', 'backtracking', 'greedy',
  'aws-root-iam', 'aws-regions', 'aws-cli-credentials', 'cdk-bootstrap-deploy', 'iam-policies', 'iam-roles', 's3-basics', 's3-code', 's3-security', 's3-versioning-replication', 's3-events-automation']);
const NODE_LESSONS = [jsRuntime, jsRuntimesCompared, nodeProcess, callStack, eventLoop, eventLoopMastery, formatLint];
const DSA_TYPES = [arrayManipulation, objectManipulation, stringManipulation, booleanManipulation, numberManipulation, bitManipulation, loops, loopPatterns, problemSolving, hashing, twoPointers, slidingWindow, prefixIntervals, stackQueue, backtracking, greedy];
const AWS_LESSONS = [awsRootIam, awsRegions, awsCliCredentials, cdkBootstrapDeploy, iamPolicies, iamRoles, s3Basics, s3Code, s3Security, s3VersioningReplication, s3EventsAutomation];
for (const L of [...NODE_LESSONS, browserPipeline, domVsVdom, renderCommit, diffingKeys, fiberLanes, effectTiming, rerenders, buildDeploy, csrSsr, renderingStrategies, binarySearch, loadBalancing, ...DSA_TYPES, ...AWS_LESSONS]) {
  if (SCENARIOS[L.id]) L.scenarios = SCENARIOS[L.id];
  L.book = BOOKS.has(L.id);
  (SIMPLE[L.id] || []).forEach((pair, k) => { if (L.steps[k] && pair) L.steps[k].simple = pair; });
}

const soon = (id, title, summary) => ({ id, title, summary });

// RAW keeps the roadmap; TABS (what the app shows) drops unbuilt lessons and empty chapters.
const RAW = [
  {
    id: 'eng', title: 'Engineering', short: 'Eng',
    headline: 'How the web actually works — from the browser’s pixels to React’s internals to how Vercel serves your app.',
    blurb: 'Start with the browser, then React’s rendering engine, then how apps are built, deployed and rendered on servers. Every step shows <b>what</b> happens, <b>where</b> it happens and <b>why</b> — with code, interview reasoning, history and today’s alternatives.',
    chapters: [
      { id: 'browser', title: 'Browser & Web Platform', blurb: 'What the browser does on its own, before any framework is involved.', lessons: [
        browserPipeline, domVsVdom,
        soon('http-tls', 'HTTP, DNS & TLS: the network trip', 'From typing a URL to the first byte: DNS, TCP, TLS 1.3, HTTP/2 vs HTTP/3, caching headers.'),
        soon('event-loop', 'The JavaScript event loop', 'Call stack, tasks, microtasks, rendering opportunities, and why `await` doesn’t block.'),
        soon('web-vitals', 'Core Web Vitals in practice', 'Measuring and fixing LCP, INP and CLS with field data.'),
      ] },
      { id: 'react', title: 'React Rendering Internals', blurb: 'What React does inside your browser’s memory, from a click to a committed DOM change.', lessons: [
        renderCommit, diffingKeys, fiberLanes, effectTiming, rerenders,
        soon('react-state-data', 'State, data fetching & caching', 'useReducer, external stores, TanStack Query, Suspense for data, Actions.'),
      ] },
      { id: 'ship', title: 'Shipping React: Build, Deploy & Render', blurb: 'From `npm run build` to bytes on a CDN and HTML from a Function.', lessons: [
        buildDeploy, csrSsr, renderingStrategies,
      ] },
      { id: 'node', title: 'Node.js Runtime', blurb: 'How JavaScript actually runs outside the browser: the runtime and its layers, browser vs Node, the node binary and every thread in the process, the call stack, and the event loop with all of its queues — then puzzles, starvation, blocking and the fixes. Every code output was produced by running it.', lessons: [
        jsRuntime, jsRuntimesCompared, nodeProcess, callStack, eventLoop, eventLoopMastery,
      ] },
      { id: 'tooling', title: 'Developer Tooling', blurb: 'The tools around your code that keep it consistent and correct: formatters and linters (Prettier, ESLint, Biome, Oxlint, Oxfmt), editor setup, pre-commit hooks and CI checks — with real benchmarks.', lessons: [
        formatLint,
      ] },
      { id: 'backend', title: 'Backend & APIs', blurb: 'Planned next.', lessons: [
        soon('node-streams', 'Node.js streams & backpressure', 'Readable, Writable, pipeline() and why memory stays flat.'),
        soon('api-styles', 'REST vs GraphQL vs gRPC', 'Shapes of APIs, versioning, pagination, idempotency.'),
        soon('auth', 'Authentication: sessions, JWT, OAuth & passkeys', 'Who you are, how it is proven, and where it is stored.'),
        soon('databases', 'Databases, indexes & ORMs', 'What a query really does, and why indexes matter.'),
      ] },
      { id: 'devops', title: 'DevOps & AWS', blurb: 'Planned.', lessons: [
        soon('docker', 'Containers & Docker', 'Images, layers, and why “works on my machine” went away.'),
        soon('cicd', 'CI/CD pipelines', 'From pull request to production safely.'),
        soon('aws-core', 'AWS core services', 'EC2, S3, Lambda, CloudFront, RDS, DynamoDB, SQS — when to use which.'),
        soon('iac', 'Infrastructure as code', 'Terraform, CDK and reproducible environments.'),
      ] },
      { id: 'seo', title: 'SEO for Engineers', blurb: 'Planned.', lessons: [
        soon('crawl-index', 'Crawling, rendering & indexing', 'How Googlebot sees CSR vs SSR pages.'),
        soon('structured-data', 'Metadata & structured data', 'Titles, canonical URLs, Open Graph, JSON-LD.'),
      ] },
      { id: 'ai', title: 'AI, ML & Agentic AI', blurb: 'Planned.', lessons: [
        soon('ml-basics', 'Machine learning fundamentals', 'Training, inference, loss, overfitting — visually.'),
        soon('llm-inference', 'How an LLM generates text', 'Tokens, attention, sampling, context windows.'),
        soon('rag', 'Embeddings & RAG', 'Vector search and grounding answers in your data.'),
        soon('agents', 'Agents & tool use', 'Loops, tools, memory, evaluation and guardrails.'),
      ] },
      { id: 'automation', title: 'Automation', blurb: 'Planned.', lessons: [
        soon('jobs-queues', 'Cron jobs, queues & workflows', 'Background work that survives failures.'),
      ] },
    ],
  },
  {
    id: 'dsa', title: 'DSA',
    headline: 'Data structures and algorithms, traced line by line — in JavaScript, TypeScript and Python.',
    blurb: 'Watch the pointers move while the code runs. Every pattern comes with the <b>invariant</b> that proves it correct, its complexity, and the interview variations.',
    chapters: [
      { id: 'datatypes', title: 'Data Types & Manipulation', blurb: 'Master each data type completely — create, read, update, delete, copy, transform, search and sort — in JavaScript, TypeScript and Python, with the cost of every operation.', lessons: [
        arrayManipulation,
        objectManipulation,
        stringManipulation,
        booleanManipulation,
        numberManipulation,
        bitManipulation,
      ] },
      { id: 'loops', title: 'Loops & Iteration', blurb: 'Repeat work correctly and fast: every kind of loop, iterators and generators, the recurring loop patterns, and how to count a loop’s cost.', lessons: [
        loops,
        loopPatterns,
      ] },
      { id: 'arsenal', title: 'Logic Building Arsenal', blurb: 'The method and the dozen patterns that crack most LeetCode and HackerRank problems — each with the signals that reveal it, its invariant, its cost and many solved problems in JavaScript, TypeScript and Python.', lessons: [
        problemSolving,
        hashing,
        twoPointers,
        slidingWindow,
        prefixIntervals,
        stackQueue,
        backtracking,
        greedy,
      ] },
      { id: 'foundations', title: 'Foundations & Searching', blurb: 'The building blocks every pattern relies on.', lessons: [
        soon('big-o', 'Big-O without the hand-waving', 'Counting work, amortized cost, and space.'),
        binarySearch,
      ] },
      { id: 'structures', title: 'Core Data Structures', blurb: 'Planned.', lessons: [
        soon('linked-list', 'Linked lists', ''), soon('trees', 'Trees & BST', ''), soon('heaps', 'Heaps & priority queues', ''), soon('graphs', 'Graphs: BFS & DFS', ''),
      ] },
      { id: 'patterns', title: 'Advanced Patterns', blurb: 'Planned.', lessons: [
        soon('dp', 'Dynamic programming', ''), soon('union-find', 'Union-find', ''),
      ] },
    ],
  },
  {
    id: 'sd', title: 'System Design', short: 'Design',
    headline: 'Design systems that scale — one building block at a time.',
    blurb: 'Each building block is animated with live traffic, then stress-tested with failure scenarios and the trade-offs interviewers probe.',
    chapters: [
      { id: 'scaling', title: 'Scaling Basics', blurb: 'From one server to many.', lessons: [
        loadBalancing,
        soon('caching', 'Caching layers', 'Browser, CDN, application and database caches; invalidation.'),
        soon('cdn', 'CDNs & edge', 'Serving the world from nearby.'),
        soon('estimation', 'Back-of-the-envelope estimation', 'QPS, storage and bandwidth in an interview.'),
      ] },
      { id: 'data', title: 'Data at Scale', blurb: 'Planned.', lessons: [
        soon('replication', 'Replication', ''), soon('sharding', 'Sharding & consistent hashing', ''), soon('cap', 'CAP & consistency models', ''), soon('queues', 'Message queues & pub/sub', ''),
      ] },
      { id: 'cases', title: 'Whole-System Designs', blurb: 'Planned.', lessons: [
        soon('url-shortener', 'Design a URL shortener', ''), soon('news-feed', 'Design a news feed', ''), soon('chat', 'Design a chat system', ''),
      ] },
    ],
  },
  {
    id: 'aws', title: 'AWS', short: 'AWS',
    headline: 'AWS from the account up — every click in the console, every line of CDK, every CLI flag explained.',
    blurb: 'Start with the account itself, where AWS physically runs (Regions and AZs) and how you prove who you are, then IAM permissions, then Amazon S3 in depth. Each step shows the <b>console</b> path, the <b>CLI</b> command and the <b>CDK (TypeScript)</b> code, with the reasoning interviewers and real incidents test.',
    chapters: [
      { id: 'access', title: 'Accounts, Regions & Tooling', blurb: 'Root user, IAM users, Regions and Availability Zones, credentials, the AWS CLI and the CDK toolchain.', lessons: [
        awsRootIam, awsRegions, awsCliCredentials, cdkBootstrapDeploy,
      ] },
      { id: 'iam', title: 'IAM: Roles & Permissions', blurb: 'Policies, evaluation logic, roles and STS — in the console and in CDK.', lessons: [
        iamPolicies, iamRoles,
      ] },
      { id: 's3', title: 'Amazon S3', blurb: 'Buckets and objects, code, security, versioning, replication, events and scheduling.', lessons: [
        s3Basics, s3Code, s3Security, s3VersioningReplication, s3EventsAutomation,
      ] },
    ],
  },
];

export const TABS = RAW.map((t) => ({
  ...t,
  chapters: t.chapters.map((c) => ({ ...c, lessons: c.lessons.filter((l) => l.steps) })).filter((c) => c.lessons.length),
}));

export const LESSONS = {};
for (const t of TABS) for (const c of t.chapters) for (const l of c.lessons) LESSONS[l.id] = l;
