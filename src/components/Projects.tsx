import { profile } from "@/data/profile";

export default function Projects() {
  return (
    <section id="projects" className="scroll-mt-24">
      <h2 className="text-2xl font-bold">Projects</h2>
      <p className="mt-2 text-sm" style={{ color: "var(--text-muted)" }}>
        End-to-end systems with real results — not toy demos.
      </p>

      <div className="mt-6 grid gap-5 sm:grid-cols-2">
        {profile.projects.map((p) => (
          <article
            key={p.title}
            className="rounded-xl border p-5 transition hover:border-accent"
            style={{ borderColor: "var(--border)", background: "var(--bg-card)" }}
          >
            <h3 className="text-lg font-semibold">{p.title}</h3>
            <p className="mt-2 text-sm" style={{ color: "var(--text-muted)" }}>
              {p.blurb}
            </p>

            <ul className="mt-4 space-y-1.5 text-sm">
              {p.highlights.slice(0, 4).map((h) => (
                <li key={h} className="flex gap-2">
                  <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-accent" />
                  <span>{h}</span>
                </li>
              ))}
            </ul>

            <div className="mt-4 flex flex-wrap gap-2">
              {p.tags.map((t) => (
                <span
                  key={t}
                  className="rounded-md px-2 py-0.5 text-xs font-medium text-accent"
                  style={{ background: "var(--bg)" }}
                >
                  {t}
                </span>
              ))}
            </div>

            {p.link && (
              <a
                href={p.link}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-4 inline-block text-sm font-semibold text-accent hover:underline"
              >
                View on GitHub →
              </a>
            )}
          </article>
        ))}
      </div>
    </section>
  );
}
