import { profile } from "@/data/profile";

export default function Hero() {
  return (
    <section className="animate-fade-up">
      <p className="mb-3 text-sm font-medium uppercase tracking-widest text-accent">
        {profile.location}
      </p>
      <h1 className="text-4xl font-bold leading-tight sm:text-5xl">
        {profile.name}
      </h1>
      <p className="mt-3 text-xl" style={{ color: "var(--text-muted)" }}>
        {profile.tagline}
      </p>
      <p className="mt-6 max-w-2xl text-base leading-relaxed">{profile.summary}</p>

      <div className="mt-8 flex flex-wrap gap-3">
        <a
          href="#projects"
          className="rounded-lg bg-accent px-5 py-2.5 text-sm font-semibold text-white transition hover:opacity-90"
        >
          View projects
        </a>
        <a
          href={`mailto:${profile.email}`}
          className="rounded-lg border px-5 py-2.5 text-sm font-semibold transition hover:border-accent"
          style={{ borderColor: "var(--border)" }}
        >
          Get in touch
        </a>
        <a
          href={profile.linkedin}
          target="_blank"
          rel="noopener noreferrer"
          className="rounded-lg border px-5 py-2.5 text-sm font-semibold transition hover:border-accent"
          style={{ borderColor: "var(--border)" }}
        >
          LinkedIn
        </a>
      </div>
    </section>
  );
}
