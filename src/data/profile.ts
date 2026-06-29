/**
 * Single source of truth for everything the site and the chatbot know about Mario.
 * Keep this factual — the chatbot is instructed never to invent details beyond what is here.
 */

export type Project = {
  title: string;
  blurb: string;
  description: string;
  tags: string[];
  highlights: string[];
  link?: string;
};

export type ProfileData = {
  name: string;
  tagline: string;
  location: string;
  email: string;
  linkedin: string;
  github?: string;
  summary: string;
  education: {
    school: string;
    degree: string;
    period: string;
  };
  skills: { group: string; items: string[] }[];
  languages: string[];
  interests: string[];
  projects: Project[];
};

export const profile: ProfileData = {
  name: "Mario Shehu",
  tagline: "CS & Biomedical student building real AI / Quant systems",
  location: "Trikala, Thessaly, Greece",
  email: "shehumario856@gmail.com",
  linkedin: "https://linkedin.com/in/mario-shehu-cs",
  // Set this once a public GitHub profile URL exists.
  github: undefined,
  summary:
    "I'm a Computer Science & Biomedical Engineering student at the University of Thessaly. " +
    "I build end-to-end systems rather than toy demos: an algorithmic crypto trading bot with a " +
    "realistic backtest and a paper-trading engine, a set of biomedical machine-learning projects, " +
    "and developer tooling. I care about evidence — backtests, metrics, and tests — over hype, and I'm " +
    "aiming for a career in AI / Quantitative research.",
  education: {
    school: "University of Thessaly",
    degree: "BSc Informatics & Biomedical Engineering (in progress)",
    period: "Sep 2024 – 2028 (expected)",
  },
  skills: [
    {
      group: "Languages",
      items: ["Python", "TypeScript / JavaScript", "SQL"],
    },
    {
      group: "ML & Data",
      items: ["pandas", "NumPy", "scikit-learn", "PyTorch (learning)", "backtesting / quant analysis"],
    },
    {
      group: "Web & Tooling",
      items: ["Next.js", "React", "FastAPI (learning)", "Git", "Docker (basics)", "Anthropic API"],
    },
  ],
  languages: ["Albanian (native)", "English (C2 — Certificate of Proficiency)", "Greek"],
  interests: ["AI / Quant research", "Algorithmic trading", "Biomedical ML", "Entrepreneurship"],
  projects: [
    {
      title: "Algorithmic Crypto Trading Bot",
      blurb: "Daily Donchian breakout system with a realistic backtest and a live paper-trading engine.",
      description:
        "A personal algorithmic trading bot for crypto (BTC, ETH, SOL, BNB on Binance spot). It started " +
        "as a 150-line validation script to test whether a strategy actually has an edge before any " +
        "architecture was written. After rejecting an EMA-crossover idea, the winning strategy was a " +
        "daily Donchian breakout (20-day high) with a 150-day trend filter and an ATR-based trailing stop, " +
        "risking 1% of equity per trade.",
      tags: ["Python", "pandas", "Quant", "Backtesting", "Risk management"],
      highlights: [
        "Realistic backtest (2018–2025): Sharpe 1.28, CAGR 17.3%, max drawdown 11%, profit factor 4.6",
        "Honest engineering: next-open execution (no look-ahead), shared-capital event loop, fees + slippage modelled",
        "Paper-trading engine running on live public data with a -3% daily circuit breaker",
        "Strict risk rules: 1% risk/trade, ATR stop-loss always on, no manual override of the risk manager",
      ],
    },
    {
      title: "Biomedical ML Project Suite",
      blurb: "Six applied machine-learning projects across clinical and genomic data.",
      description:
        "A portfolio of biomedical machine-learning projects, each a self-contained, tested codebase: " +
        "ECG arrhythmia classification, brain-tumour MRI segmentation, a drug–drug interaction checker, " +
        "hospital readmission prediction, a wearable-health dashboard, and CRISPR off-target prediction.",
      tags: ["Python", "Machine Learning", "Healthcare", "PyTorch", "scikit-learn"],
      highlights: [
        "ECG arrhythmia classifier",
        "Brain tumour MRI segmentation",
        "Drug–drug interaction checker",
        "Hospital readmission prediction",
        "Wearable health dashboard",
        "CRISPR off-target prediction (test-driven, Phase 0 green)",
      ],
    },
    {
      title: "Advisory Board — Claude Code Plugin",
      blurb: "A developer plugin that convenes a panel of advisor personas via a /board command.",
      description:
        "A plugin for Claude Code that lets you summon a board of distinct advisor personas to pressure-test " +
        "an idea from multiple angles, invoked with a /board command. Built with CI and an evaluation harness.",
      tags: ["TypeScript", "Developer Tooling", "LLM", "Claude Code"],
      highlights: [
        "Custom /board slash command",
        "Multiple advisor personas for multi-perspective feedback",
        "CI + evaluation harness",
      ],
    },
    {
      title: "This Portfolio + AI Chatbot",
      blurb: "The site you're on — a Next.js portfolio with a chatbot that answers questions about me.",
      description:
        "A Next.js + TypeScript portfolio with an integrated AI chatbot powered by the Anthropic API. " +
        "The bot streams answers grounded in a structured knowledge base of my real projects and skills, " +
        "with rate limiting and a graceful offline fallback so the site is deployable even without an API key.",
      tags: ["Next.js", "TypeScript", "Tailwind CSS", "Anthropic API", "Streaming"],
      highlights: [
        "Streaming chat responses for a fast, live feel",
        "Knowledge grounded in a typed profile module — no hallucinated facts",
        "Rate limiting + offline demo fallback",
        "Dark / light mode, responsive, suggested questions",
      ],
    },
  ],
};
