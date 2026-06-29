import Hero from "@/components/Hero";
import Projects from "@/components/Projects";
import Skills from "@/components/Skills";
import Contact from "@/components/Contact";
import ChatWidget from "@/components/ChatWidget";
import ThemeToggle from "@/components/ThemeToggle";
import { profile } from "@/data/profile";

export default function Home() {
  return (
    <main className="mx-auto max-w-3xl px-5 py-10 sm:py-16">
      <nav className="mb-12 flex items-center justify-between">
        <span className="font-semibold">{profile.name}</span>
        <div className="flex items-center gap-4">
          <a href="#projects" className="hidden text-sm hover:text-accent sm:inline">
            Projects
          </a>
          <a href="#skills" className="hidden text-sm hover:text-accent sm:inline">
            Skills
          </a>
          <a href="#contact" className="hidden text-sm hover:text-accent sm:inline">
            Contact
          </a>
          <ThemeToggle />
        </div>
      </nav>

      <div className="space-y-16">
        <Hero />
        <Projects />
        <Skills />
        <Contact />
      </div>

      <footer
        className="mt-20 border-t pt-6 text-center text-xs"
        style={{ borderColor: "var(--border)", color: "var(--text-muted)" }}
      >
        Built with Next.js, TypeScript &amp; the Anthropic API · ask the 💬 assistant anything
      </footer>

      <ChatWidget />
    </main>
  );
}
