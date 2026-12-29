/*
 * Model Router Data Schema — Single Source of Truth
 * Last updated: 2026-12-29
 *
 * HOW TO UPDATE:
 * - Add/edit entries inside `models`.
 * - Each model has `efforts`: array of thinking/tier objects.
 * - Set `verified: true` on scores backed directly by published benchmarks.
 * - Set `verified: false` (default for interpolated tiers) to show a hollow marker / "~".
 * - `platforms`: array of ids matching `platforms` keys ("antigravity" | "cursor" | "codex").
 * - `videoMode`: "native" | "sampled" | "none" (used in Video task scoring & badges).
 * - `costPerTask`: approximate blended USD per typical multi-step agent task at that effort.
 */
window.MODEL_ROUTER_DATA = {
  meta: {
    updated: "2026-12-29",
    version: "1.0.0",
    benchmarkNotes: {
      intelligence: "Artificial Analysis Intelligence Index (v5.1 / composite, 0–100)",
      terminalBench: "Terminal-Bench 4.1 resolution rate (%). Composer 2.5 & Grok 4.7 mapped from TB 2.x/4.0.",
      frontierCode: "FrontierCode-AA 2.0 repo engineering (%). Unlisted models marked est.",
      videoVision: "Composite Video/MMMU/GUI perception score (native video weighted in Video mode).",
      reliability: "Composite consistency, low hallucination, self-verification & tool reliability (0–100)."
    }
  },

  tasks: [
    {
      id: "coding",
      label: "Coding",
      short: "UE5 C++ · BP · Plugins",
      weights: { intelligence: 0.22, terminalBench: 0.34, frontierCode: 0.30, videoVision: 0.00, reliability: 0.14 },
      planWeights: { intelligence: 0.34, terminalBench: 0.20, frontierCode: 0.26, videoVision: 0.00, reliability: 0.20 },
      planPair: {
        planner: "Opus 5.6 (high) or Neon (xhigh)",
        executor: "Helium (high), Composer 2.5, or Sol (med)",
        tip: "Use Plan Mode for architecture, plugin APIs & replication. Drop to fast executor for boilerplate edits."
      }
    },
    {
      id: "video",
      label: "Video",
      short: "Clips · Hooks · Temporal",
      weights: { intelligence: 0.16, terminalBench: 0.00, frontierCode: 0.00, videoVision: 0.68, reliability: 0.16 },
      planWeights: { intelligence: 0.26, terminalBench: 0.00, frontierCode: 0.00, videoVision: 0.56, reliability: 0.18 },
      planPair: {
        planner: "Neon (high)",
        executor: "Helium (medium/high)",
        tip: "Native video ingestion beats 1fps frame sampling for cut pacing, SFX sync, and gameplay timing."
      }
    },
    {
      id: "writing",
      label: "Writing / Docs",
      short: "Docs · Scripts · Steam",
      weights: { intelligence: 0.44, terminalBench: 0.04, frontierCode: 0.06, videoVision: 0.04, reliability: 0.42 },
      planWeights: { intelligence: 0.50, terminalBench: 0.02, frontierCode: 0.04, videoVision: 0.04, reliability: 0.40 },
      planPair: {
        planner: "Opus 5.6 (medium) or Astra (medium)",
        executor: "Sonnet 5.6 (low/med) or Terra (medium)",
        tip: "Claude 5.6 low/med effort writes crisp technical docs and humor with minimal token burn."
      }
    },
    {
      id: "testing",
      label: "Game Test & QA",
      short: "Vision · Loops · Plugins",
      weights: { intelligence: 0.16, terminalBench: 0.24, frontierCode: 0.06, videoVision: 0.34, reliability: 0.20 },
      planWeights: { intelligence: 0.24, terminalBench: 0.22, frontierCode: 0.08, videoVision: 0.28, reliability: 0.18 },
      planPair: {
        planner: "Neon (high) or Opus 5.6 (medium)",
        executor: "Terra (medium) or Helium (high)",
        tip: "Terra gives near-Astra GUI/screenshot checking at ~1/15th cost. Pair with Helium for video capture review."
      }
    }
  ],

  platforms: {
    antigravity: {
      id: "antigravity",
      label: "Antigravity",
      color: "#38bdf8",
      tiers: {
        pro: { label: "AI Pro ($20/mo)", weeklyBudgetUsd: 18, note: "5h rolling refresh + weekly cap; overage $0.01/credit" },
        max: { label: "AI Ultra 5x ($100/mo)", weeklyBudgetUsd: 90, note: "5x rolling pool; Neon, Helium & partner models" },
        ultra: { label: "AI Ultra 20x ($200/mo)", weeklyBudgetUsd: 220, note: "Max rolling pool + Orchestrator" }
      }
    },
    cursor: {
      id: "cursor",
      label: "Cursor",
      color: "#a78bfa",
      tiers: {
        pro: { label: "Premium ($30/mo)", weeklyBudgetUsd: 16, note: "4x Plus pool; 3rd-party billed at API list price" },
        max: { label: "Super ($100/mo)", weeklyBudgetUsd: 65, note: "15x Plus pool for native Composer & Grok" },
        ultra: { label: "Ultra ($200/mo)", weeklyBudgetUsd: 180, note: "50x Plus pool; heavy background agents" }
      }
    },
    codex: {
      id: "codex",
      label: "Codex",
      color: "#34d399",
      tiers: {
        pro: { label: "Plus ($20/mo)", weeklyBudgetUsd: 15, note: "Standard Astra/Sol/Terra rolling cap" },
        max: { label: "Pro 5x ($100/mo)", weeklyBudgetUsd: 75, note: "5x pool; persistent mode & CLI loops" },
        ultra: { label: "Pro 20x ($200/mo)", weeklyBudgetUsd: 210, note: "20x pool for long-horizon Astra runs" }
      }
    }
  },

  models: [
    {
      id: "helium",
      name: "Helium",
      fullName: "Gemini Helium",
      provider: "Google",
      color: "#38bdf8",
      contextK: 1000,
      speedTps: 251,
      videoMode: "native",
      videoLabel: "Native video",
      priceIn: 1.50,
      priceOut: 7.50,
      cacheRead: 0.15,
      platforms: ["antigravity"],
      platformBilling: {
        antigravity: { poolMultiplier: 0.5, mode: "Included · Low draw" }
      },
      summary: "Fastest frontier worker · 2x speed, half price of Neon · Native video",
      bestFor: ["video", "testing", "coding"],
      baseScores: {
        videoVision: 84,   // Native video + strong temporal parsing
        writing: 73,
        guiUse: 72,
        reliability: 78
      },
      efforts: [
        { level: "low",    label: "Low",   intelligence: 43, terminalBench: 45, frontierCode: 30, videoVision: 74, writing: 66, reliability: 71, costPerTask: 0.18, latencySec: 28,  verified: false },
        { level: "medium", label: "Med",   intelligence: 47, terminalBench: 52, frontierCode: 34, videoVision: 80, writing: 70, reliability: 75, costPerTask: 0.30, latencySec: 48,  verified: false },
        { level: "high",   label: "High",  intelligence: 50, terminalBench: 57, frontierCode: 38, videoVision: 84, writing: 73, reliability: 78, costPerTask: 0.48, latencySec: 75,  verified: true  },
        { level: "xhigh",  label: "Extra", intelligence: 55, terminalBench: 60.6, frontierCode: 40.2, videoVision: 87, writing: 76, reliability: 80, costPerTask: 0.78, latencySec: 120, verified: true  }
      ]
    },
    {
      id: "neon",
      name: "Neon",
      fullName: "Gemini 4 Neon",
      provider: "Google",
      color: "#60a5fa",
      contextK: 1000,
      speedTps: 123,
      videoMode: "native",
      videoLabel: "Native video",
      priceIn: 3.00,
      priceOut: 15.00,
      cacheRead: 0.30,
      platforms: ["antigravity"],
      platformBilling: {
        antigravity: { poolMultiplier: 1.0, mode: "Included · Med draw" }
      },
      summary: "Balanced planner + top native video reasoning · Orchestrator lead",
      bestFor: ["video", "testing", "coding"],
      baseScores: {
        videoVision: 94,
        writing: 82,
        guiUse: 86,
        reliability: 86
      },
      efforts: [
        { level: "low",    label: "Low",   intelligence: 49, terminalBench: 49, frontierCode: 35, videoVision: 84, writing: 75, reliability: 79, costPerTask: 0.45, latencySec: 55,  verified: false },
        { level: "medium", label: "Med",   intelligence: 53, terminalBench: 54, frontierCode: 39, videoVision: 89, writing: 79, reliability: 82, costPerTask: 0.78, latencySec: 95,  verified: false },
        { level: "high",   label: "High",  intelligence: 57, terminalBench: 59, frontierCode: 42.5, videoVision: 93, writing: 82, reliability: 86, costPerTask: 1.25, latencySec: 155, verified: true  },
        { level: "xhigh",  label: "Extra", intelligence: 59, terminalBench: 61.2, frontierCode: 44.4, videoVision: 95, writing: 84, reliability: 87, costPerTask: 1.95, latencySec: 240, verified: true  }
      ]
    },
    {
      id: "composer",
      name: "Composer",
      fullName: "Composer 2.5",
      provider: "Cursor",
      color: "#a78bfa",
      contextK: 200,
      speedTps: 165,
      videoMode: "none",
      videoLabel: "Text / code only",
      priceIn: 0.50,
      priceOut: 2.50,
      cacheRead: 0.20,
      platforms: ["cursor"],
      platformBilling: {
        cursor: { poolMultiplier: 0.25, mode: "1st-party pool · Ultra cheap" }
      },
      summary: "Pareto cost king for repo edits · Dynamic effort · No video",
      bestFor: ["coding"],
      baseScores: {
        videoVision: 18,
        writing: 64,
        guiUse: 24,
        reliability: 75
      },
      efforts: [
        { level: "standard", label: "Std",  intelligence: 44, terminalBench: 49, frontierCode: 37, videoVision: 18, writing: 62, reliability: 73, costPerTask: 0.07, latencySec: 520, verified: true, priceOverride: [0.50, 2.50], note: "SWE-Multi 79.8% · TB 2.x 69.3% · AA Coding Agent 62" },
        { level: "fast",     label: "Fast", intelligence: 45, terminalBench: 51, frontierCode: 38.5, videoVision: 18, writing: 64, reliability: 75, costPerTask: 0.44, latencySec: 390, verified: true, priceOverride: [3.00, 15.00], note: "~30% faster wall-time · $3/$15 per 1M" }
      ]
    },
    {
      id: "grok",
      name: "Grok",
      fullName: "Grok 4.7",
      provider: "xAI",
      color: "#f472b6",
      contextK: 500,
      speedTps: 110,
      videoMode: "sampled",
      videoLabel: "Image / sampled",
      priceIn: 2.00,
      priceOut: 6.00,
      cacheRead: 0.50,
      platforms: ["cursor"],
      platformBilling: {
        cursor: { poolMultiplier: 0.55, mode: "1st-party / low API draw" }
      },
      summary: "Long-horizon RL & cheap output ($6/M) · Live web · Weaker TB 4.1",
      bestFor: ["writing", "coding"],
      baseScores: {
        videoVision: 52,
        writing: 76,
        guiUse: 48,
        reliability: 68
      },
      efforts: [
        { level: "low",    label: "Low",   intelligence: 34, terminalBench: 24, frontierCode: 24, videoVision: 44, writing: 68, reliability: 60, costPerTask: 0.19, latencySec: 42,  verified: false },
        { level: "medium", label: "Med",   intelligence: 39, terminalBench: 29, frontierCode: 28, videoVision: 48, writing: 72, reliability: 64, costPerTask: 0.34, latencySec: 78,  verified: false },
        { level: "high",   label: "High",  intelligence: 43, terminalBench: 33, frontierCode: 32, videoVision: 52, writing: 76, reliability: 68, costPerTask: 0.58, latencySec: 130, verified: false, note: "Senior SWE pass@3: 40.0%" },
        { level: "xhigh",  label: "Extra", intelligence: 46, terminalBench: 35, frontierCode: 34, videoVision: 54, writing: 78, reliability: 69, costPerTask: 0.96, latencySec: 210, verified: false, note: "TB 4.0: 38.0% · est. TB 4.1 ~35%" }
      ]
    },
    {
      id: "sonnet",
      name: "Sonnet",
      fullName: "Claude Sonnet 5.6",
      provider: "Anthropic",
      color: "#fb923c",
      contextK: 1000,
      speedTps: 105,
      videoMode: "sampled",
      videoLabel: "1fps frames",
      priceIn: 2.00,
      priceOut: 10.00,
      cacheRead: 0.10,
      platforms: ["antigravity", "cursor"],
      platformBilling: {
        antigravity: { poolMultiplier: 0.85, mode: "Included · Partner cap" },
        cursor: { poolMultiplier: 1.35, mode: "API list price ($2/$10)" }
      },
      summary: "Everyday workhorse · Huge TB 4.1 & writing per dollar · Flattened effort curve",
      bestFor: ["coding", "writing"],
      baseScores: {
        videoVision: 62,
        writing: 88,
        guiUse: 76,
        reliability: 86
      },
      efforts: [
        { level: "low",    label: "Low",   intelligence: 46, terminalBench: 53, frontierCode: 39, videoVision: 54, writing: 80, reliability: 79, costPerTask: 0.30, latencySec: 38,  verified: true  },
        { level: "medium", label: "Med",   intelligence: 49, terminalBench: 59, frontierCode: 43.5, videoVision: 58, writing: 85, reliability: 83, costPerTask: 0.52, latencySec: 68,  verified: true  },
        { level: "high",   label: "High",  intelligence: 54, terminalBench: 64, frontierCode: 47.5, videoVision: 62, writing: 88, reliability: 86, costPerTask: 0.92, latencySec: 125, verified: true  },
        { level: "xhigh",  label: "Extra", intelligence: 57, terminalBench: 67.2, frontierCode: 50.2, videoVision: 64, writing: 90, reliability: 87, costPerTask: 1.48, latencySec: 195, verified: true  },
        { level: "max",    label: "Max",   intelligence: 59, terminalBench: 69.4, frontierCode: 52.4, videoVision: 66, writing: 91, reliability: 88, costPerTask: 2.35, latencySec: 310, verified: true  }
      ]
    },
    {
      id: "opus",
      name: "Opus",
      fullName: "Claude Opus 5.6",
      provider: "Anthropic",
      color: "#f59e0b",
      contextK: 1000,
      speedTps: 68,
      videoMode: "sampled",
      videoLabel: "1fps + 3D spatial",
      priceIn: 4.00,
      priceOut: 20.00,
      cacheRead: 0.20,
      platforms: ["antigravity", "cursor"],
      platformBilling: {
        antigravity: { poolMultiplier: 1.9, mode: "Included · High draw" },
        cursor: { poolMultiplier: 2.8, mode: "API list price ($4/$20)" }
      },
      summary: "#1 overall intelligence & coding · Spatial/3D strong · Low effort already hits 59",
      bestFor: ["coding", "writing", "testing"],
      baseScores: {
        videoVision: 68,
        writing: 95,
        guiUse: 86,
        reliability: 94
      },
      efforts: [
        { level: "low",    label: "Low",   intelligence: 59, terminalBench: 61, frontierCode: 46, videoVision: 60, writing: 90, reliability: 89, costPerTask: 0.90, latencySec: 68,  verified: true  },
        { level: "medium", label: "Med",   intelligence: 59, terminalBench: 64, frontierCode: 48.8, videoVision: 64, writing: 93, reliability: 92, costPerTask: 1.45, latencySec: 120, verified: true  },
        { level: "high",   label: "High",  intelligence: 61, terminalBench: 67, frontierCode: 51.2, videoVision: 67, writing: 95, reliability: 94, costPerTask: 2.25, latencySec: 195, verified: true  },
        { level: "xhigh",  label: "Extra", intelligence: 62, terminalBench: 68.8, frontierCode: 53.0, videoVision: 68, writing: 96, reliability: 94, costPerTask: 3.30, latencySec: 285, verified: true  },
        { level: "max",    label: "Max",   intelligence: 65, terminalBench: 70.3, frontierCode: 54.3, videoVision: 70, writing: 96, reliability: 95, costPerTask: 4.85, latencySec: 430, verified: true, note: "Anthropic FC 2.0: 57.6% · AA Stirrup: 54.3%" }
      ]
    },
    {
      id: "astra",
      name: "Astra",
      fullName: "GPT-6.3 Astra",
      provider: "OpenAI",
      color: "#34d399",
      contextK: 1050,
      speedTps: 62,
      videoMode: "sampled",
      videoLabel: "High-freq frames",
      priceIn: 8.00,
      priceOut: 40.00,
      cacheRead: 0.40,
      platforms: ["codex", "cursor"],
      platformBilling: {
        codex: { poolMultiplier: 3.0, mode: "Included · Very high draw" },
        cursor: { poolMultiplier: 5.5, mode: "API list price ($8/$40)" }
      },
      summary: "Heavyweight Persistent mode · Top OSWorld/UI perception · Steepest price",
      bestFor: ["coding", "testing", "writing"],
      baseScores: {
        videoVision: 80,
        writing: 91,
        guiUse: 94,
        reliability: 92
      },
      efforts: [
        { level: "low",    label: "Low",   intelligence: 50, terminalBench: 52, frontierCode: 34, videoVision: 70, writing: 83, reliability: 84, costPerTask: 1.55, latencySec: 85,  verified: false },
        { level: "medium", label: "Med",   intelligence: 54, terminalBench: 58, frontierCode: 37.5, videoVision: 75, writing: 87, reliability: 88, costPerTask: 2.75, latencySec: 165, verified: false },
        { level: "high",   label: "High",  intelligence: 57, terminalBench: 62.5, frontierCode: 40.5, videoVision: 78, writing: 90, reliability: 90, costPerTask: 4.40, latencySec: 265, verified: false },
        { level: "xhigh",  label: "Extra", intelligence: 59, terminalBench: 65.5, frontierCode: 42.5, videoVision: 80, writing: 91, reliability: 91, costPerTask: 6.50, latencySec: 380, verified: false },
        { level: "max",    label: "Max",   intelligence: 61, terminalBench: 68.2, frontierCode: 44.1, videoVision: 82, writing: 92, reliability: 92, costPerTask: 9.20, latencySec: 540, verified: true, note: "AA v5.1: 61 (v5.0: ~64) · TB 4.1: 68.2%" }
      ]
    },
    {
      id: "sol",
      name: "Sol",
      fullName: "GPT-6.2 Sol",
      provider: "OpenAI",
      color: "#2dd4bf",
      contextK: 1050,
      speedTps: 118,
      videoMode: "sampled",
      videoLabel: "High-freq frames",
      priceIn: 2.00,
      priceOut: 10.00,
      cacheRead: 0.10,
      platforms: ["codex", "cursor"],
      platformBilling: {
        codex: { poolMultiplier: 0.75, mode: "Included · Default agent" },
        cursor: { poolMultiplier: 1.35, mode: "API list price ($2/$10)" }
      },
      summary: "Codex daily driver · 1/4 cost of Astra · Strong terminal & repo loops",
      bestFor: ["coding", "testing"],
      baseScores: {
        videoVision: 72,
        writing: 82,
        guiUse: 82,
        reliability: 84
      },
      efforts: [
        { level: "low",    label: "Low",   intelligence: 42, terminalBench: 45, frontierCode: 30, videoVision: 62, writing: 74, reliability: 76, costPerTask: 0.28, latencySec: 36,  verified: false },
        { level: "medium", label: "Med",   intelligence: 46, terminalBench: 50, frontierCode: 33.5, videoVision: 67, writing: 78, reliability: 80, costPerTask: 0.50, latencySec: 65,  verified: false },
        { level: "high",   label: "High",  intelligence: 49, terminalBench: 55, frontierCode: 36.5, videoVision: 70, writing: 81, reliability: 83, costPerTask: 0.88, latencySec: 118, verified: false },
        { level: "xhigh",  label: "Extra", intelligence: 52, terminalBench: 58.5, frontierCode: 38.5, videoVision: 72, writing: 82, reliability: 84, costPerTask: 1.35, latencySec: 185, verified: false },
        { level: "max",    label: "Max",   intelligence: 54, terminalBench: 61.5, frontierCode: 40.0, videoVision: 74, writing: 84, reliability: 85, costPerTask: 2.05, latencySec: 270, verified: true, note: "AA Intel: 54 · TB 4.1: 61.5%" }
      ]
    },
    {
      id: "terra",
      name: "Terra",
      fullName: "GPT-6.1 Terra",
      provider: "OpenAI",
      color: "#eab308",
      contextK: 400,
      speedTps: 185,
      videoMode: "sampled",
      videoLabel: "GUI / screenshot",
      priceIn: 1.00,
      priceOut: 5.00,
      cacheRead: 0.05,
      platforms: ["codex", "cursor"],
      platformBilling: {
        codex: { poolMultiplier: 0.35, mode: "Included · Very low draw" },
        cursor: { poolMultiplier: 0.65, mode: "API list price ($1/$5)" }
      },
      summary: "Screenshot & GUI QA specialist · ~1/15th Astra cost for computer-use",
      bestFor: ["testing", "writing"],
      baseScores: {
        videoVision: 78,
        writing: 79,
        guiUse: 90,
        reliability: 80
      },
      efforts: [
        { level: "low",    label: "Low",   intelligence: 37, terminalBench: 38, frontierCode: 24, videoVision: 68, writing: 72, reliability: 73, costPerTask: 0.11, latencySec: 22,  verified: false },
        { level: "medium", label: "Med",   intelligence: 41, terminalBench: 43, frontierCode: 27, videoVision: 76, writing: 77, reliability: 78, costPerTask: 0.18, latencySec: 40,  verified: false, note: "GUI eval matches Astra (med) at ~1/15 cost" },
        { level: "high",   label: "High",  intelligence: 43, terminalBench: 47, frontierCode: 29, videoVision: 79, writing: 79, reliability: 80, costPerTask: 0.32, latencySec: 72,  verified: false },
        { level: "xhigh",  label: "Extra", intelligence: 45, terminalBench: 50.5, frontierCode: 31, videoVision: 81, writing: 80, reliability: 81, costPerTask: 0.50, latencySec: 112, verified: false },
        { level: "max",    label: "Max",   intelligence: 47, terminalBench: 53.3, frontierCode: 32.5, videoVision: 82, writing: 81, reliability: 82, costPerTask: 0.76, latencySec: 168, verified: true, note: "AA Intel: 47 · TB 4.1: 53.3%" }
      ]
    }
  ]
};
