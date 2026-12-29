import Link from "next/link";
import type { Metadata } from "next";
import { SAMPLE_CORRECTIONS } from "@/data/sample-content";
import { SITE_CONFIG } from "@/lib/site-config";
import { EnquiryForm } from "@/components/EnquiryForm";

export const metadata: Metadata = {
  title: "Corrections & Grievances",
  description: `Editorial corrections log and reader grievance redressal process for ${SITE_CONFIG.name}.`,
};

export default function CorrectionsPage() {
  return (
    <div className="max-w-[1160px] mx-auto px-4 sm:px-6 py-10 sm:py-12">
      <header className="border-t-2 border-t-rule-strong border-b border-b-rule pt-4 pb-6 mb-10">
        <p className="font-sans text-[0.72rem] font-bold uppercase tracking-[0.16em] text-accent mb-2">
          Public Accountability
        </p>
        <h1 className="font-masthead text-[clamp(2rem,1.4rem+2.4vw,3.25rem)] font-black text-ink leading-tight">
          Corrections &amp; Grievances
        </h1>
        <p className="font-editorial text-[1.08rem] text-ink-soft mt-2 max-w-[66ch]">
          We correct factual errors promptly and transparently. When an article is updated to fix a mistake, a dated note appears in our public log below.
        </p>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
        <div className="lg:col-span-7 space-y-10">
          {/* Corrections Log */}
          <section aria-label="Recent corrections log">
            <h2 className="font-masthead text-2xl sm:text-3xl font-bold text-ink mb-4 border-b border-rule-strong pb-2">
              Recent Corrections Log (Sample)
            </h2>
            <div className="divide-y divide-rule">
              {SAMPLE_CORRECTIONS.map((entry) => (
                <article key={entry.id} className="py-5 first:pt-2">
                  <p className="font-sans text-[0.72rem] font-bold uppercase tracking-[0.14em] text-accent mb-1">
                    {entry.date}
                  </p>
                  <h3 className="font-editorial text-[1.12rem] font-bold text-ink mb-1.5">
                    {entry.articleSlug ? (
                      <Link
                        href={`/article/${entry.articleSlug}`}
                        className="hover:text-accent transition-colors"
                      >
                        {entry.articleTitle}
                      </Link>
                    ) : (
                      entry.articleTitle
                    )}
                  </h3>
                  <p className="font-editorial text-[0.96rem] text-ink-soft leading-relaxed">
                    {entry.note}
                  </p>
                </article>
              ))}
            </div>
          </section>

          {/* Submit Form */}
          <section aria-label="Submit a correction or grievance">
            <h2 className="font-masthead text-2xl sm:text-3xl font-bold text-ink mb-4">
              Flag an Error or File a Grievance
            </h2>
            <EnquiryForm
              enquiryType="correction"
              submitLabel="Submit for Review"
              successTitle="Submission Logged"
              successMessage="Your correction request or grievance note has been recorded for review by the standards desk (Stage 1 preview mode)."
              subjectLabel="Request Type"
              subjectOptions={[
                { label: "Factual Correction Request", value: "correction" },
                { label: "Clarification / Missing Context", value: "clarification" },
                { label: "Formal Reader Grievance", value: "grievance" },
                { label: "Right of Reply", value: "reply" },
              ]}
              messagePlaceholder="Include the article link or headline, exact passage in question, and supporting details..."
            />
          </section>
        </div>

        <aside className="lg:col-span-5 font-sans">
          <div className="border border-rule bg-paper-bright p-6 space-y-4">
            <h2 className="text-[0.72rem] font-bold uppercase tracking-[0.16em] text-accent border-b border-rule pb-2">
              Grievance Redressal Officer (Placeholder)
            </h2>
            <div className="text-[0.88rem] text-ink-soft space-y-2 leading-relaxed">
              <p>
                <strong className="text-ink block">Name</strong>
                Standards &amp; Grievance Desk
              </p>
              <p>
                <strong className="text-ink block">Email</strong>
                {SITE_CONFIG.grievanceEmail}
              </p>
              <p>
                <strong className="text-ink block">Mailing Address</strong>
                {SITE_CONFIG.address}
              </p>
              <p className="pt-2 border-t border-rule text-[0.8rem] text-ink-muted">
                All formal complaints are acknowledged within 48 hours and reviewed by an editor independent of the original report.
              </p>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
