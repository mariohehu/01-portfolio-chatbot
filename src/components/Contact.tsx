import { profile } from "@/data/profile";

export default function Contact() {
  return (
    <section id="contact" className="scroll-mt-24">
      <h2 className="text-2xl font-bold">Get in touch</h2>
      <p className="mt-2 max-w-xl text-sm" style={{ color: "var(--text-muted)" }}>
        Open to AI / Quant internships and collaborations. The fastest way to reach me is email —
        or ask the chatbot anything about my work.
      </p>

      <div className="mt-5 flex flex-wrap gap-3">
        <a
          href={`mailto:${profile.email}`}
          className="rounded-lg bg-accent px-5 py-2.5 text-sm font-semibold text-white transition hover:opacity-90"
        >
          {profile.email}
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
        {profile.github && (
          <a
            href={profile.github}
            target="_blank"
            rel="noopener noreferrer"
            className="rounded-lg border px-5 py-2.5 text-sm font-semibold transition hover:border-accent"
            style={{ borderColor: "var(--border)" }}
          >
            GitHub
          </a>
        )}
      </div>
    </section>
  );
}
