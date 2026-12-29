import type { Metadata } from "next";
import { SITE_CONFIG } from "@/lib/site-config";
import { EnquiryForm } from "@/components/EnquiryForm";

export const metadata: Metadata = {
  title: "Advertise With Us",
  description: `Partner with ${SITE_CONFIG.name} through transparent, clearly labelled sponsorship placements.`,
};

const PLACEMENTS = [
  {
    name: "Header Masthead Slot",
    location: "Top right of the broadsheet masthead (desktop) and mobile drawer",
    format: "Logo monogram, brand title, short tagline & link",
    note: "High visibility across every page of the edition.",
  },
  {
    name: "Between-Sections Banner",
    location: "Horizontal broadsheet strip between unfolding front-page sections",
    format: "Logo, sponsor headline, tagline & call-to-action button",
    note: "Cleanly separated with a hairline rule and 'Sponsored' label.",
  },
  {
    name: "Inside Article Slot",
    location: "Mid-article editorial sponsor unit on full story pages",
    format: "Compact horizontal box matching broadsheet typography",
    note: "Zero pop-ups, zero intrusive autoplay video ads.",
  },
  {
    name: "Footer Colophon Slot",
    location: "Wide sponsor showcase positioned above the newspaper footer index",
    format: "Brand emblem, campaign message & direct website link",
    note: "Site-wide reach across desktop, tablet, and mobile readers.",
  },
];

export default function AdvertisePage() {
  return (
    <div className="max-w-[1160px] mx-auto px-4 sm:px-6 py-10 sm:py-12">
      <header className="border-t-2 border-t-rule-strong border-b border-b-rule pt-4 pb-6 mb-10">
        <p className="font-sans text-[0.72rem] font-bold uppercase tracking-[0.16em] text-accent mb-2">
          Commercial Partnerships
        </p>
        <h1 className="font-masthead text-[clamp(2.1rem,1.4rem+2.4vw,3.3rem)] font-black text-ink leading-tight">
          Advertise With Us
        </h1>
        <p className="font-editorial text-[1.08rem] text-ink-soft mt-2 max-w-[66ch]">
          Reach engaged civic readers inside a calm, clutter-free newspaper environment. Every placement is transparently labelled <strong>&ldquo;Sponsored&rdquo;</strong> and scheduled directly through our admin panel (Stage 4).
        </p>
      </header>

      <section aria-label="Available sponsor slots" className="mb-12">
        <h2 className="font-masthead text-2xl sm:text-3xl font-bold text-ink mb-5">
          Sponsorship Positions
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {PLACEMENTS.map((slot) => (
            <div
              key={slot.name}
              className="border border-rule bg-paper-bright p-6 flex flex-col justify-between"
            >
              <div>
                <p className="font-sans text-[0.66rem] font-bold uppercase tracking-[0.16em] text-accent mb-1">
                  Sponsored Slot
                </p>
                <h3 className="font-editorial text-xl font-bold text-ink mb-2">
                  {slot.name}
                </h3>
                <p className="font-editorial text-[0.94rem] text-ink-soft leading-relaxed mb-3">
                  {slot.location}
                </p>
              </div>
              <div className="pt-3 border-t border-rule font-sans text-[0.78rem] text-ink-muted space-y-1">
                <p>
                  <strong className="text-ink">Format:</strong> {slot.format}
                </p>
                <p>{slot.note}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section aria-label="Advertising enquiry form" className="grid grid-cols-1 lg:grid-cols-12 gap-10">
        <div className="lg:col-span-7">
          <h2 className="font-masthead text-2xl sm:text-3xl font-bold text-ink mb-4">
            Request a Rate Card &amp; Schedule
          </h2>
          <EnquiryForm
            enquiryType="advertise"
            submitLabel="Submit Advertising Enquiry"
            successTitle="Enquiry Received"
            successMessage="Thank you for your interest in sponsoring Lead Up Socially Focus. In Stage 4 this form will persist directly to Supabase and alert the advertising desk."
            subjectLabel="Preferred Placement"
            subjectOptions={[
              { label: "Header Masthead Slot", value: "header" },
              { label: "Between-Sections Banner", value: "between-sections" },
              { label: "Inside Article Slot", value: "in-article" },
              { label: "Footer Colophon Slot", value: "footer" },
              { label: "Full Edition Package (Multiple Slots)", value: "bundle" },
            ]}
            messagePlaceholder="Share your campaign dates, target sections, website URL, and approximate budget..."
          />
        </div>

        <aside className="lg:col-span-5 lg:pt-12 font-sans space-y-5">
          <div className="border border-rule bg-paper-bright p-6 space-y-3">
            <h3 className="text-[0.72rem] font-bold uppercase tracking-[0.16em] text-accent border-b border-rule pb-2">
              Sponsorship Standards
            </h3>
            <ul className="space-y-2.5 text-[0.86rem] text-ink-soft leading-relaxed">
              <li>• Clear &ldquo;Sponsored&rdquo; disclosure above every unit.</li>
              <li>• Start and end dates managed strictly for fair rotation.</li>
              <li>• Respectful newspaper styling — no intrusive pop-ups.</li>
              <li>• Complete independence from newsroom reporting.</li>
            </ul>
            <p className="pt-2 text-[0.8rem] text-ink-muted">
              Direct desk:{" "}
              <span className="text-ink font-semibold">
                {SITE_CONFIG.adsEmail}
              </span>
            </p>
          </div>
        </aside>
      </section>
    </div>
  );
}
