export type NodeId = "you" | "dns" | "edge" | "app" | "db";

export type Step = {
  id: string;
  short: string;
  tag: "Problem" | "Concept" | "Case" | "Recap";
  title: string;
  body: string[];
  idea: string;
  active: NodeId[];
  packet: { from: NodeId; to: NodeId; kind: "request" | "response" | "handshake" } | null;
  // milliseconds added to each stat bucket at this step
  add: { dns: number; connect: number; server: number; download: number };
  slowDb?: boolean;
  far?: boolean;
};

export const steps: Step[] = [
  {
    id: "enter",
    short: "Press Enter",
    tag: "Problem",
    title: "A tester says checkout feels slow",
    body: [
      "Before fixing a slow page, find out where the time goes. So we follow one page load from start to finish.",
      "You type a shop address and press Enter. The page shows up in a blink, but a lot of machines talked to each other first.",
    ],
    idea: "A page load is a conversation between machines. Every hop costs time, and the costs add up.",
    active: ["you"],
    packet: null,
    add: { dns: 0, connect: 0, server: 0, download: 0 },
  },
  {
    id: "dns",
    short: "Look up",
    tag: "Concept",
    title: "Names are not addresses",
    body: [
      "Your browser only knows a name. Network hardware needs a number. So it asks a directory service to translate the name into an IP address.",
      "Answers are cached on your device and by the resolver, so the second visit skips most of this wait.",
    ],
    idea: "Name lookup is slow once and nearly free after that, because of caching.",
    active: ["you", "dns"],
    packet: { from: "you", to: "dns", kind: "request" },
    add: { dns: 24, connect: 0, server: 0, download: 0 },
  },
  {
    id: "connect",
    short: "Connect",
    tag: "Concept",
    title: "Say hello before talking",
    body: [
      "With the address in hand, the browser opens a connection. TCP needs one round trip to agree, and TLS needs another to set up encryption.",
      "Nothing useful has been sent yet. This is pure setup, and it grows with distance.",
    ],
    idea: "Each round trip is a full there-and-back. Fewer round trips means a faster start.",
    active: ["you", "edge"],
    packet: { from: "you", to: "edge", kind: "handshake" },
    add: { dns: 0, connect: 38, server: 0, download: 0 },
  },
  {
    id: "request",
    short: "Ask",
    tag: "Concept",
    title: "The request goes out",
    body: [
      "Now the browser sends a small message: GET this page, here is who I am, here are my cookies.",
      "A load balancer picks a healthy app server and forwards the message to it.",
    ],
    idea: "Requests are tiny. Their cost is mostly waiting, not size.",
    active: ["you", "edge", "app"],
    packet: { from: "edge", to: "app", kind: "request" },
    add: { dns: 0, connect: 0, server: 6, download: 0 },
  },
  {
    id: "data",
    short: "Get data",
    tag: "Concept",
    title: "The server asks the database",
    body: [
      "The app code needs products, prices and the user's cart. It runs a query against the database and waits for rows.",
      "While it waits, the browser can only wait too.",
    ],
    idea: "Server time is mostly time spent waiting on other systems.",
    active: ["app", "db"],
    packet: { from: "app", to: "db", kind: "request" },
    add: { dns: 0, connect: 0, server: 28, download: 0 },
  },
  {
    id: "response",
    short: "Reply",
    tag: "Concept",
    title: "HTML travels back",
    body: [
      "The server builds the page and sends it back along the same path. The browser starts drawing as soon as the first bytes arrive.",
      "Bigger responses take longer to download, which is why compression matters.",
    ],
    idea: "Download time depends on size and bandwidth. Shrink the payload and it drops.",
    active: ["app", "edge", "you"],
    packet: { from: "app", to: "you", kind: "response" },
    add: { dns: 0, connect: 0, server: 0, download: 22 },
  },
  {
    id: "assets",
    short: "More files",
    tag: "Concept",
    title: "One page, many requests",
    body: [
      "The HTML points to scripts, styles and images. Each one is another request. A nearby edge cache can answer these without bothering the app server.",
      "Most of a real page load is this crowd of small files.",
    ],
    idea: "Caching static files close to users removes whole hops from the path.",
    active: ["you", "edge"],
    packet: { from: "edge", to: "you", kind: "response" },
    add: { dns: 0, connect: 0, server: 0, download: 46 },
  },
  {
    id: "slow",
    short: "Slow query",
    tag: "Case",
    title: "Case: one query eats the budget",
    body: [
      "A new report widget runs an unindexed query. The database scans every row, and the whole page now waits on it.",
      "Look at the server bucket jump. Nothing about the network changed. The fix is an index, or a cache in front of the query.",
    ],
    idea: "Measure first. The slow part is often one query, not the network.",
    active: ["app", "db"],
    packet: { from: "app", to: "db", kind: "request" },
    add: { dns: 0, connect: 0, server: 420, download: 0 },
    slowDb: true,
  },
  {
    id: "far",
    short: "Far away",
    tag: "Case",
    title: "Case: the user is on another continent",
    body: [
      "Same page, same code, but the user is far from the server. Every round trip now costs about ten times more.",
      "The connect bucket balloons because setup needs several round trips. Serving from a nearby region or edge fixes it.",
    ],
    idea: "Distance multiplies every round trip. Move the content closer to the user.",
    active: ["you", "edge"],
    packet: { from: "you", to: "edge", kind: "handshake" },
    add: { dns: 0, connect: 190, server: 0, download: 0 },
    far: true,
  },
  {
    id: "recap",
    short: "Recap",
    tag: "Recap",
    title: "Where the time went",
    body: [
      "Lookup, connect, server work and download. Four buckets, and each one has its own fix: caching, fewer round trips, faster queries and smaller payloads.",
      "For a QA engineer this is a useful map. When a performance test fails, ask which bucket grew.",
    ],
    idea: "Split the total into buckets before you try to fix anything.",
    active: ["you", "dns", "edge", "app", "db"],
    packet: null,
    add: { dns: 0, connect: 0, server: 0, download: 0 },
  },
];

export const learn = [
  "Why name lookups are cached",
  "Why a connection costs round trips",
  "The path: browser, edge, app, database and back",
  "How to split a page load into buckets",
  "Two cases: a slow query and a distant user",
];

export const course = [
  { name: "Foundations", color: "#4d9a55", lessons: ["How a request travels", "What a status code tells you", "Cookies and sessions"] },
  { name: "Speed", color: "#d9824f", lessons: ["Caching layers", "Indexes and slow queries", "CDNs and edge", "Compression", "Load testing basics"] },
  { name: "Data", color: "#7a5fc7", lessons: ["SQL or NoSQL", "Transactions", "Replication"] },
  { name: "Reliability", color: "#3b82c4", lessons: ["Timeouts and retries", "Rate limits", "Health checks", "Chaos drills"] },
  { name: "Test strategy", color: "#2a9d8f", lessons: ["Contract tests", "Flaky test triage", "Quality gates", "Observability for QA"] },
];
