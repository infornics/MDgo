import { Check, FileDown, Link2 } from "lucide-react";
import Reveal from "./Reveal";

const card = "lit h-full overflow-hidden rounded-3xl p-8";
const Head = ({ title, text }: { title: string; text: string }) => (
  <>
    <h3 className="text-2xl font-semibold tracking-tight">{title}</h3>
    <p className="mt-2 text-muted-foreground">{text}</p>
  </>
);

export default function Features() {
  return (
    <section id="features" className="mx-auto max-w-6xl scroll-mt-20 px-6 py-28">
      <Reveal>
        <h2 className="chrome-text mx-auto max-w-2xl text-center text-4xl md:text-6xl font-semibold tracking-[-0.035em]">
          From first line to final page.
        </h2>
      </Reveal>
      <div className="mt-16 grid gap-5 md:grid-cols-5">
        <Reveal className="md:col-span-3">
          <div className={card}>
            <Head title="Sharing you control" text="Choose who can view and who can edit." />
            <div className="mt-8 space-y-2">
              {[["You", "Owner"], ["Collaborator", "Can edit"], ["Public link", "Can view"]].map(([who, role]) => (
                <div key={who} className="flex items-center gap-3 rounded-2xl border bg-white/[0.04] p-3">
                  <span className="grid h-9 w-9 place-items-center rounded-full bg-primary text-primary-foreground text-sm">
                    {who === "Public link" ? <Link2 className="h-4 w-4" /> : who[0]}
                  </span>
                  {who}<span className="ml-auto text-sm text-muted-foreground">{role}</span>
                </div>
              ))}
            </div>
          </div>
        </Reveal>
        <Reveal className="md:col-span-2" delay={120}>
          <div className={card}>
            <Head title="PDF export" text="Your styling travels with the document." />
            <div className="mx-auto mt-10 w-44 rotate-3 rounded-lg bg-white p-5 shadow-[0_30px_80px_-20px_rgb(255_255_255/0.35)]">
              <div className="h-3 w-3/4 rounded bg-neutral-900" />
              {[100, 85, 95, 60, 90, 70].map((n, i) => (
                <div key={i} style={{ width: `${n}%` }} className="mt-3 h-1.5 rounded bg-neutral-300" />
              ))}
              <FileDown className="ml-auto mt-6 h-5 w-5 text-neutral-900" />
            </div>
          </div>
        </Reveal>
        <Reveal className="md:col-span-5">
          <div className={`${card} flex flex-wrap items-center justify-between gap-6`}>
            <div><Head title="Cloud sync" text="Documents are saved to your account, ready on your next device." /></div>
            <span className="flex items-center gap-2 rounded-full border px-5 py-3"><Check className="h-4 w-4" />Saved</span>
          </div>
        </Reveal>
      </div>
      <Reveal className="mt-28 text-center">
        <span className="keycap scale-[2]">/</span>
        <h2 className="chrome-text mt-12 text-4xl md:text-6xl font-semibold tracking-[-0.035em]">Free forever. No trackers.</h2>
        <p className="mt-4 text-muted-foreground">Open source by Infornics, with the code on GitHub.</p>
      </Reveal>
    </section>
  );
}
