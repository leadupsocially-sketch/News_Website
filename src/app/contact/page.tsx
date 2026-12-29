import type { Metadata } from "next";
import { Mail, MapPin, Phone } from "lucide-react";
import { CATEGORIES, SITE_CONFIG } from "@/lib/site-config";
import { EnquiryForm } from "@/components/EnquiryForm";

export const metadata: Metadata = {
  title: "Contact",
  description: `Reach the editors, reporters, and newsroom desks at ${SITE_CONFIG.name}.`,
};

export default function ContactPage() {
  return (
    <div className="max-w-[1160px] mx-auto px-4 sm:px-6 py-10 sm:py-12">
      <header className="border-t-2 border-t-rule-strong border-b border-b-rule pt-4 pb-6 mb-10">
        <p className="font-sans text-[0.72rem] font-bold uppercase tracking-[0.16em] text-accent mb-2">
          Reach the Newsroom
        </p>
        <h1 className="font-masthead text-[clamp(2.1rem,1.4rem+2.4vw,3.3rem)] font-black text-ink leading-tight">
          Contact Us
        </h1>
        <p className="font-editorial text-[1.08rem] text-ink-soft mt-2 max-w-[65ch]">
          Send story tips, press releases, reader letters, or general newsroom questions to our editorial desk.
        </p>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
        <div className="lg:col-span-7">
          <EnquiryForm
            enquiryType="contact"
            submitLabel="Send to Newsdesk"
            successTitle="Message Recorded"
            successMessage="Thank you for writing to Lead Up Socially Focus. Once the live backend is connected in Stage 2, messages will route directly to the assigned desk editor."
            subjectLabel="Department"
            subjectOptions={[
              { label: "General Newsroom Desk", value: "newsdesk" },
              { label: "Story Tip / Lead", value: "tip" },
              { label: "Letter to the Editor", value: "letter" },
              { label: "Press Release", value: "press" },
              { label: "Technical / Website Feedback", value: "tech" },
            ]}
            messagePlaceholder="Share your note, news tip, or enquiry..."
          />
        </div>

        <aside className="lg:col-span-5 space-y-6 font-sans">
          <div className="border border-rule bg-paper-bright p-6 space-y-4">
            <h2 className="text-[0.72rem] font-bold uppercase tracking-[0.16em] text-accent border-b border-rule pb-2">
              Newsroom Directory (Placeholders)
            </h2>
            <p className="flex items-start gap-2.5 text-[0.88rem] text-ink-soft">
              <Mail className="w-4 h-4 text-accent mt-0.5 shrink-0" aria-hidden="true" />
              <span>
                <strong className="text-ink block">General Desk</strong>
                {SITE_CONFIG.email}
              </span>
            </p>
            <p className="flex items-start gap-2.5 text-[0.88rem] text-ink-soft">
              <Phone className="w-4 h-4 text-accent mt-0.5 shrink-0" aria-hidden="true" />
              <span>
                <strong className="text-ink block">Telephone</strong>
                {SITE_CONFIG.phone}
              </span>
            </p>
            <p className="flex items-start gap-2.5 text-[0.88rem] text-ink-soft">
              <MapPin className="w-4 h-4 text-accent mt-0.5 shrink-0" aria-hidden="true" />
              <span>
                <strong className="text-ink block">Bureau Address</strong>
                {SITE_CONFIG.address}
              </span>
            </p>
          </div>

          <div className="border border-rule bg-paper-bright p-6">
            <h2 className="text-[0.72rem] font-bold uppercase tracking-[0.16em] text-accent border-b border-rule pb-2 mb-3">
              Section Desks
            </h2>
            <ul className="space-y-2 text-[0.84rem]">
              {CATEGORIES.map((cat) => (
                <li
                  key={cat.slug}
                  className="flex items-center justify-between gap-2 border-b border-rule/50 pb-1.5 last:border-b-0"
                >
                  <span className="font-semibold text-ink">{cat.name}</span>
                  <span className="text-ink-muted text-[0.76rem]">
                    {cat.deskEmail}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </aside>
      </div>
    </div>
  );
}
