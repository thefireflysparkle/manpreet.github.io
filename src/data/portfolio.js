// ════════════════════════════════════════════════════════════════
//  PORTFOLIO DATA — "The Geometry of Spacetime"
//
//  To add a new project: just append to the `projects` array.
//  The 3D layout is computed automatically (Fibonacci sphere) so
//  no manual coordinate tuning is needed as the list grows.
// ════════════════════════════════════════════════════════════════

export const profile = {
  name: "Manpreet Kaur",
  role: "Software Engineer",
  // Humble, technical, has the blinking cursor effect.
  // Reads like a git log entry or a status line, not a self-mythologizing one-liner.
  coreVector: "// shipping, learning, repeat.",
  location: "Bengaluru, IN",
  timezone: "Asia/Kolkata", // drives the live local time in CONTACT
  origin: "12.9716°N, 77.5946°E",
  resumePath: "Manpreet_Kaur_Resume.pdf",
};

export const socials = [
  { label: "GITHUB",   handle: "thefireflysparkle",  url: "https://github.com/thefireflysparkle" },
  { label: "LINKEDIN", handle: "kaurmanpreet013",    url: "https://www.linkedin.com/in/kaurmanpreet013/" },
  { label: "EMAIL",    handle: "kaur.exe@gmail.com", url: "mailto:kaur.exe@gmail.com" },
  { label: "SUBSTACK", handle: "thefireflysparkle",  url: "https://substack.com/@thefireflysparkle" },
];

// ── Section 0x00: MAIN ENGINE (Hero) ──
export const engine = {
  statement:
    "I design and ship full-stack systems: APIs, distributed services, and the interfaces on top of them.",
  // Smaller, factual readouts. Less "boastful spec sheet", more "git status".
  // The big chunky numbers are dialed down; the notes carry the real info.
    specs: [
    { key: "EXP",    value: "4y",        note: "production" },
    { key: "STACK",  value: "js · ts",   note: "+ py, c#, sql" },
    { key: "FOCUS",  value: "full-stack", note: "APIs · microservices" },
    { key: "STATUS", value: "shipping",  note: "open to roles" },
  ],
};

// ── Section 0x01: PROOFS & IMPLEMENTATIONS (Projects) ──
// To add a project: append a new object. Position is computed automatically.
// `id` is auto-generated from index in ProjectNodes.jsx (0x01.A, 0x01.B, ...).
export const projects = [
  {
    title: "Caffèhop",
    org: "Independent",
    subtitle: "Coffee discovery & identity",
    year: "2025",
    summary:
      "A coffee-first discovery and identity platform — sign up, verify, and build a profile around the cafés you visit.",
    architecture:
      "Next.js 14 App Router frontend, Express + MongoDB backend, email and phone OTP with refresh-token rotation. Hashed OTP storage with 10-minute TTL, httpOnly cookie sessions, JWT access tokens.",
    metrics: [
      { label: "OTP",    value: "6-digit · 10min" },
      { label: "TOKENS", value: "rotated" },
      { label: "AUTH",   value: "email + phone" },
    ],
    stack: ["Next.js 14", "React", "TypeScript", "Node.js", "Express", "MongoDB", "JWT", "Tailwind CSS"],
    links: [{ label: "GITHUB", url: "https://github.com/thefireflysparkle" }],
  },
  {
    title: "CodeLens",
    org: "Independent",
    subtitle: "Multi-agent code review CLI",
    year: "2025",
    summary:
      "A developer tool that runs code reviews through LLMs, with a pluggable provider backend.",
    architecture:
      "Provider abstraction over Ollama, Gemini, Mistral. RAG pipeline over codebase context, token-by-token SSE streaming, multi-agent orchestration (context agent + review agent). One-line install with a pre-push git hook. Published to npm.",
    metrics: [
      { label: "PROVIDERS", value: "3+" },
      { label: "STREAM",    value: "SSE" },
      { label: "AGENTS",    value: "multi" },
    ],
    stack: ["TypeScript", "Node.js", "LLM APIs", "RAG", "Vector Search", "SSE"],
    links: [
      { label: "GITHUB", url: "https://github.com/thefireflysparkle" },
      { label: "NPM", url: "https://www.npmjs.com/package/@thefireflysparkle/codelens-cli" },
    ],
  },
  {
    title: "Stellarcast",
    org: "Independent",
    subtitle: "Real-time astronomy overlay",
    year: "2025",
    summary:
      "A Chrome MV3 extension overlaying live astronomical data onto the browser.",
    architecture:
      "Service-worker pipeline syncing open APIs every 60s. 8K+ data points rendered via instanced Three.js meshes at 60fps, with spatial hashing for sub-millisecond lookups.",
    metrics: [
      { label: "POINTS", value: "8K+" },
      { label: "RENDER", value: "60fps" },
      { label: "LOOKUP", value: "<1ms" },
    ],
    stack: ["TypeScript", "Three.js", "Service Workers", "Chrome MV3"],
    links: [{ label: "GITHUB", url: "https://github.com/thefireflysparkle" }],
  },
];

// ── Section 0x02: TEMPORAL LATTICE (Experience worldline) ──
// Deloitte lives HERE, not in projects.
export const worldline = [
  {
    t: 0,
    role: "Software Engineer",
    org: "Deloitte U.S.I.",
    period: "JUL 2022 — PRESENT",
    event:
      "Production systems for US state governments, built with program staff and end users. State of Oregon, Benefits Management: turned a new payment policy into rolling dollar and count limits across daily and monthly payment runs; built an outbound SQL Server pipeline sending recipient updates to the state's claims system; wrote scoped production data fixes; cut a 3.5 GB memory grant on a search query over a 54M-row table. Maryland DOT, Frontend Platform: led the Angular Material to PrimeNG migration during an Angular 8 to 12 upgrade across 500+ screens, built a keyboard shortcut service for 15 finance screens, and used Claude and GitHub Copilot to implement, review and document features.",
    branch: null,
  },
  {
    t: 1,
    role: "Independent Engineering",
    org: "WalletX · Caffèhop · CodeLens · Stellarcast",
    period: "2025 — PRESENT",
    event:
      "Concurrent worldline of independent projects: a wealth-partitioning OS, a coffee-discovery platform, a multi-agent code review CLI, and a real-time astronomy overlay. Systems built to learn the domains and ship something real.",
    branch: "concurrent",
  },
];

// Awards — discrete events on the lattice
export const events = [
  { year: "2024",       label: "Deloitte Applause Award",     note: "sustained engineering impact" },
  { year: "2023 · 2026", label: "Deloitte Spot Award ×2",      note: "sustained engineering impact" },
  { year: "—",          label: "Deloitte Hackathon Finalist",  note: "AI-powered contract-review tool · top 5 of 300+ teams" },
];

// ── Skills (rendered in 0x00 Main Engine) ──
export const skillBasis = {
  // Mirrors TECHNICAL SKILLS on the résumé (Backend, Frontend and Tooling
  // share one row to keep the About layout at four rows).
  LANGUAGES: ["Python", "SQL (T-SQL)", "TypeScript", "JavaScript", "C#"],
  DATA:      ["SQL Server", "MongoDB", "ETL batch pipelines", "Data validation", "File-based integrations", "Query optimization"],
  AI:        ["RAG", "Vector embeddings", "Semantic retrieval", "LLM APIs (Gemini, Ollama, Mistral)", "Prompt engineering", "Claude", "GitHub Copilot"],
  "BACKEND, FRONTEND & TOOLING": ["Node.js", "Express", "FastAPI", ".NET MVC", "REST APIs", "React", "Next.js", "Angular", "Git", "GitHub Actions", "Jest", "Vercel", "Render"],
};

// ── Section 0x04: LABS (interactive experiments) ──
// Each lab is a standalone page under /labs/. To add one: append an
// object here and add its route in App.jsx. `id` is the lab's address.
export const labs = [
  {
    id: "0x04.A",
    title: "Throat Geodesic Observatory",
    topic: "general relativity", // short tag shown under the tile
    subtitle: "mapping proper distance through a Morris–Thorne wormhole",
    status: "ONLINE",
    route: "/labs/wormhole",
    summary:
      "An explorable embedding diagram of a traversable wormhole. Orbit the throat, then walk the proper-distance coordinate ℓ from one mouth to the other and watch the geometry respond in real time.",
    readouts: [
      { label: "METRIC",   value: "Morris–Thorne" },
      { label: "EMBED",    value: "z = r₀·asinh(ℓ/r₀)" },
      { label: "MODULES",  value: "explore · geometry" },
    ],
    stack: ["React Three Fiber", "GLSL", "ParametricGeometry", "General Relativity"],
  },
];

// Section registry — the coordinate map
// `title` and `intro` are the on-page heading for each section (shown by
// SectionHeader). ABOUT uses your name as its heading instead.
export const sections = [
  { addr: "0x00", label: "ABOUT",      atmos: "main engine" },
  {
    addr: "0x01", label: "PROJECTS",   atmos: "proofs",
    title: "Selected work.",
    intro: "Independent projects I've designed and built end to end. Hover a node to see how it works.",
  },
  {
    addr: "0x02", label: "EXPERIENCE", atmos: "temporal lattice",
    // no title: the timeline itself is the heading
    intro: "Full-time roles run down the main line. Independent work runs alongside on the green line.",
  },
  {
    addr: "0x03", label: "CONTACT",    atmos: "signal broadcast",
    title: "Get in touch.",
    intro: "I'm open to software engineering roles. Type a channel name below, or pick one directly.",
  },
  {
    addr: "0x04", label: "LABS",       atmos: "laboratory for experiments",
    title: "Labs.",
    intro: "Interactive physics and graphics experiments I build to learn. Open one and try it.",
  },
];
