import { profile } from "@/data/profile";

/**
 * Deterministic keyword-based responder used when no ANTHROPIC_API_KEY is set,
 * so the site stays useful (and deployable) without a key. This is intentionally
 * simple — the real experience uses the LLM.
 */
export function offlineAnswer(question: string): string {
  const q = question.toLowerCase();

  const mentions = (...keys: string[]) => keys.some((k) => q.includes(k));

  if (mentions("contact", "email", "reach", "hire", "επικοιν", "mail")) {
    return `You can reach ${profile.name} by email at ${profile.email} or on LinkedIn: ${profile.linkedin}.`;
  }

  if (mentions("study", "studi", "university", "education", "school", "σπουδ", "πανεπιστ")) {
    return `${profile.name} studies ${profile.education.degree} at ${profile.education.school} (${profile.education.period}).`;
  }

  if (mentions("language", "speak", "γλωσσ", "english", "greek", "αγγλ")) {
    return `${profile.name} speaks: ${profile.languages.join(", ")}.`;
  }

  if (mentions("skill", "tech", "stack", "python", "know", "δεξιο", "γλωσσες προγρ")) {
    const lines = profile.skills.map((s) => `${s.group}: ${s.items.join(", ")}`);
    return `Here are ${profile.name}'s main skills —\n${lines.join("\n")}`;
  }

  if (mentions("trading", "quant", "bot", "crypto", "donchian", "backtest")) {
    const p = profile.projects.find((x) => x.title.includes("Trading"));
    if (p) return `${p.description}\nHighlights:\n- ${p.highlights.join("\n- ")}`;
  }

  if (mentions("biomed", "medical", "health", "ecg", "crispr", "βιοϊατ", "υγει")) {
    const p = profile.projects.find((x) => x.title.includes("Biomedical"));
    if (p) return `${p.description}\nProjects: ${p.highlights.join(", ")}.`;
  }

  if (mentions("project", "built", "work", "portfolio", "εργα", "projects")) {
    const list = profile.projects.map((p) => `- ${p.title}: ${p.blurb}`).join("\n");
    return `${profile.name} has built:\n${list}\n\nAsk me about any one for more detail.`;
  }

  // Default: summary + nudge.
  return `${profile.summary}\n\n(The live AI assistant isn't configured right now, so this is a quick canned reply. ` +
    `Ask about Mario's projects, skills, education, or how to contact him — or email ${profile.email}.)`;
}
