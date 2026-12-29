import Link from "next/link";
import type { Metadata } from "next";
import { NEWSROOM_EDITORS } from "@/data/sample-content";
import { SITE_CONFIG } from "@/lib/site-config";

export const metadata: Metadata = {
  title: "About",
  description: `Learn about the editorial mission and newsroom team behind ${SITE_CONFIG.name}.`,
};

export default function AboutPage() {
  return (
    <div className="max-w-[1040px] mx-auto px-4 sm:px-6 py-10 sm:py-12">
      <header className="border-t-2 border-t-rule-strong border-b border-b-rule pt-4 pb-6 mb-10">
        <p className="font-sans text-[0.72rem] font-bold uppercase tracking-[0.16em] text-accent mb-2">
          Editorial Charter
        </p>
        <h1 className="font-masthead text-[clamp(2.1rem,1.4rem+2.4vw,3.4rem)] font-black text-ink leading-tight">
          About {SITE_CONFIG.name}
        </h1>
        <p className="font-editorial text-[1.18rem] italic text-ink-soft mt-3 max-w-[60ch]">
          {SITE_CONFIG.motto}
        </p>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-12 gap-10 mb-12">
        <div className="md:col-span-8 space-y-5 font-editorial text-[1.08rem] leading-[1.7] text-ink max-w-[65ch]">
          <p>
            <strong>{SITE_CONFIG.name}</strong> is an independent digital newsroom dedicated to calm, verified, public-interest reporting. Inspired by classic broadsheet journalism, our front page prioritizes clarity, context, and civic relevance over noise.
          </p>
          <p>
            We cover local municipal life, national policy, international diplomacy, politics, social issues, sports, and arts &amp; culture. Every article distinguishes reported fact from opinion, clearly attributes sources, and displays both publication and update timestamps.
          </p>
          <p>
            Sponsorships help sustain open access reporting. All commercial placements are clearly labelled <strong>&ldquo;Sponsored&rdquo;</strong> and remain strictly separate from editorial decision-making.
          </p>
        </div>

        <aside className="md:col-span-4 border border-rule bg-paper-bright p-6 space-y-4 font-sans">
          <h2 className="text-[0.72rem] font-bold uppercase tracking-[0.16em] text-accent border-b border-rule pb-2">
            Newsroom Principles
          </h2>
          <ul className="space-y-3 text-[0.88rem] text-ink-soft leading-snug">
            <li>
              <strong className="text-ink block">Independent Verification</strong>
              Primary documents, direct interviews, and transparent attribution.
            </li>
            <li>
              <strong className="text-ink block">Visible Corrections</strong>
              Mistakes are corrected openly in our public Corrections log.
            </li>
            <li>
              <strong className="text-ink block">Editorial Firewall</strong>
              Advertisers never review, commission, or veto newsroom coverage.
            </li>
          </ul>
          <Link
            href="/corrections-and-grievances"
            className="inline-block text-[0.76rem] font-bold uppercase tracking-[0.12em] text-accent hover:underline pt-1"
          >
            View Corrections Log →
          </Link>
        </aside>
      </div>

      <section aria-label="Editorial masthead" className="border-t-2 border-t-rule-strong pt-6">
        <h2 className="font-masthead text-2xl sm:text-3xl font-bold text-ink mb-6">
          Editorial Masthead (Sample)
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
          {NEWSROOM_EDITORS.map((editor) => (
            <div
              key={editor.name}
              className="border-b border-rule pb-5"
            >
              <h3 className="font-editorial text-xl font-bold text-ink">
                {editor.name}
              </h3>
              <p className="font-sans text-[0.74rem] font-bold uppercase tracking-[0.12em] text-accent mt-0.5 mb-2">
                {editor.title}
              </p>
              <p className="font-editorial text-[0.95rem] text-ink-soft leading-relaxed">
                {editor.bio}
              </p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
