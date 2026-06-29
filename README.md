# Mario Shehu — Portfolio + AI Chatbot

A personal portfolio site with an integrated **AI chatbot** that answers visitors' questions about
my projects, skills, and background. Instead of scrolling a static "About Me" page, a recruiter can
just ask: *"What projects has Mario built?"*, *"Does he know Python?"*, *"Tell me about the trading bot."*

Built with **Next.js (App Router) + TypeScript + Tailwind CSS** and the **Anthropic API**, with
streaming responses, rate limiting, and a graceful offline fallback.

> _Add a screenshot or a short demo GIF here once deployed — it's the single highest-impact thing
> you can put in this README._
>
> `![Demo](docs/demo.gif)`

---

## ✨ Features

- **AI chatbot grounded in real data** — answers come from a typed knowledge base
  ([`src/data/profile.ts`](src/data/profile.ts)); the model is instructed never to invent facts.
- **Streaming responses** — replies appear token-by-token for a fast, live feel.
- **Suggested questions** — visitors can start with one click.
- **Graceful offline fallback** — with no `ANTHROPIC_API_KEY`, the bot serves canned answers from
  the knowledge base, so the site is fully deployable without a key.
- **Rate limiting** — a simple per-IP limiter protects the API budget.
- **Dark / light mode** — respects system preference, persists the choice, no flash on load.
- **Responsive** — works on mobile (recruiters open links on their phones).
- **Bilingual** — the assistant replies in Greek or English, matching the visitor.

---

## 🧱 Tech stack

| Layer       | Choice                                  |
| ----------- | --------------------------------------- |
| Framework   | Next.js 15 (App Router)                 |
| Language    | TypeScript                              |
| Styling     | Tailwind CSS                            |
| AI          | Anthropic API (`@anthropic-ai/sdk`)     |
| Default model | `claude-opus-4-8` (configurable)      |
| Deploy      | Vercel (recommended)                    |

---

## 🚀 Getting started

```bash
# 1. Install dependencies
npm install

# 2. Configure your environment
cp .env.example .env.local
#    then open .env.local and paste your Anthropic API key (optional — see below)

# 3. Run the dev server
npm run dev
#    open http://localhost:3000
```

### Without an API key

The site **runs without a key** — the chatbot falls back to deterministic answers built from the
knowledge base. Add `ANTHROPIC_API_KEY` to `.env.local` to enable the live, streaming LLM experience.

### Environment variables

| Variable                | Required | Default           | Notes                                              |
| ----------------------- | -------- | ----------------- | -------------------------------------------------- |
| `ANTHROPIC_API_KEY`     | No\*     | —                 | Enables the live LLM. Without it, offline fallback. |
| `CHAT_MODEL`            | No       | `claude-opus-4-8` | Switch to `claude-haiku-4-5` for cheaper/faster.   |
| `RATE_LIMIT_PER_MINUTE` | No       | `15`              | Per-IP request cap.                                |

\* Strongly recommended in production for the real experience.

---

## 📜 Scripts

| Command            | What it does                          |
| ------------------ | ------------------------------------- |
| `npm run dev`      | Start the dev server                  |
| `npm run build`    | Production build                      |
| `npm run start`    | Run the production build              |
| `npm run lint`     | Lint with ESLint                      |
| `npm run typecheck`| Type-check with `tsc --noEmit`        |

---

## 🗂️ Project structure

```
src/
├── app/
│   ├── api/chat/route.ts   # Streaming chat endpoint (Anthropic + fallback)
│   ├── layout.tsx          # Root layout + no-flash theme script
│   ├── page.tsx            # Portfolio page (assembles sections + chat)
│   └── globals.css         # Tailwind + theme CSS variables
├── components/             # Hero, Projects, Skills, Contact, ChatWidget, ThemeToggle
├── data/profile.ts         # Single source of truth (bio, skills, projects)
└── lib/
    ├── systemPrompt.ts     # Builds the grounded system prompt
    ├── offlineAnswer.ts    # Keyword fallback when no API key
    └── rateLimit.ts        # Per-IP sliding-window limiter
```

To update the site's content, edit **`src/data/profile.ts`** — both the page and the chatbot read
from it.

---

## ☁️ Deploy

The easiest path is [Vercel](https://vercel.com):

1. Push this folder to a GitHub repo.
2. Import it in Vercel.
3. Add `ANTHROPIC_API_KEY` (and optionally `CHAT_MODEL`) as environment variables.
4. Deploy.

---

## 🔒 Security notes

- The API key is read **server-side only** (in the route handler) and is never exposed to the browser.
- `.env.local` is git-ignored from day one.
- Inputs are validated and length-capped; requests are rate-limited per IP.
