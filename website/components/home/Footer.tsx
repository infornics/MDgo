import Link from "next/link";

export default function Footer() {
  return (
    <footer className="border-t px-6 py-10">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 text-sm text-muted-foreground">
        <span className="flex items-center gap-3">
          <span className="keycap">/</span>© 2026 MDgo, by Infornics
        </span>
        <span className="flex gap-6">
          <a href="https://github.com/infornics/MDgo" target="_blank" className="hover:text-foreground">GitHub</a>
          <Link href="/doc" className="hover:text-foreground">Open editor</Link>
        </span>
      </div>
    </footer>
  );
}
