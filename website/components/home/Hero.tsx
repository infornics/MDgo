"use client";

import { Button } from "@/components/ui/button";
import { parseMarkdown } from "@/lib/markdown";
import Link from "next/link";
import { useEffect, useState } from "react";

const SAMPLE = `# Project Atlas
A plan worth reading.

## This quarter
- Ship the **new editor**
- Share it with one link
- Export to PDF

> Plain text in, finished page out.`;

export default function Hero() {
  const [source, setSource] = useState("");
  const [typing, setTyping] = useState(true);

  useEffect(() => {
    if (!typing) return;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const t = setTimeout(() => {
      if (still || source.length >= SAMPLE.length) { setSource(SAMPLE); setTyping(false); }
      else setSource(SAMPLE.slice(0, source.length + 2));
    }, 40);
    return () => clearTimeout(t);
  }, [source, typing]);

  return (
    <section className="relative overflow-hidden px-6 pt-40 pb-28">
      <div aria-hidden className="spotlight" />
      <div className="relative mx-auto max-w-4xl text-center">
        <h1 className="chrome-text text-5xl sm:text-7xl md:text-8xl font-semibold tracking-[-0.045em] leading-[1.02]">
          Markdown,<br />beautifully finished.
        </h1>
        <p className="mx-auto mt-7 max-w-xl text-lg md:text-xl leading-relaxed text-muted-foreground">
          Write in plain text. Watch it become a page you can share or export.
        </p>
        <div className="mt-9 flex flex-wrap justify-center gap-3">
          <Button asChild size="lg" className="h-12 rounded-full px-8 shadow-[0_0_40px_-6px_rgb(255_255_255/0.5)]">
            <Link href="/doc">Start writing</Link>
          </Button>
          <Button asChild size="lg" variant="outline" className="h-12 rounded-full px-8">
            <Link href="https://github.com/infornics/MDgo" target="_blank">View on GitHub</Link>
          </Button>
        </div>
      </div>

      <div className="stage relative mx-auto mt-20 max-w-6xl">
        <div className="lit window overflow-hidden rounded-3xl">
          <div className="flex h-12 items-center gap-3 border-b px-5 text-sm text-muted-foreground">
            <span className="keycap scale-75">/</span>atlas.md
            <span className="ml-auto">{typing ? "Writing" : "Try typing"}</span>
          </div>
          <div className="grid md:grid-cols-2">
            <textarea
              aria-label="Try Markdown"
              value={source}
              onFocus={() => { setTyping(false); }}
              onChange={(e) => setSource(e.target.value)}
              spellCheck={false}
              className="h-64 md:h-[30rem] resize-none border-b md:border-b-0 md:border-r bg-transparent p-7 font-mono text-sm leading-7 text-muted-foreground outline-none caret-white transition-colors focus:bg-white/[0.035] focus:text-foreground"
            />
            <div className="bg-white/[0.03] h-80 md:h-[30rem] overflow-auto p-8">
              <div id="markdown-preview" dangerouslySetInnerHTML={{ __html: parseMarkdown(source) }} />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}