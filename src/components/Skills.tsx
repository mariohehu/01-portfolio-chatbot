import { profile } from "@/data/profile";

export default function Skills() {
  return (
    <section id="skills" className="scroll-mt-24">
      <h2 className="text-2xl font-bold">Skills &amp; Languages</h2>

      <div className="mt-6 grid gap-5 sm:grid-cols-3">
        {profile.skills.map((s) => (
          <div
            key={s.group}
            className="rounded-xl border p-5"
            style={{ borderColor: "var(--border)", background: "var(--bg-card)" }}
          >
            <h3 className="text-sm font-semibold uppercase tracking-wide text-accent">
              {s.group}
            </h3>
            <ul className="mt-3 space-y-1 text-sm">
              {s.items.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </div>
        ))}
      </div>

      <div className="mt-5 flex flex-wrap gap-2">
        {profile.languages.map((l) => (
          <span
            key={l}
            className="rounded-full border px-3 py-1 text-sm"
            style={{ borderColor: "var(--border)", background: "var(--bg-card)" }}
          >
            {l}
          </span>
        ))}
      </div>
    </section>
  );
}
