import type { Metadata } from "next";
import { SITE_CONFIG } from "@/lib/site-config";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description: `How ${SITE_CONFIG.name} collects, protects, and handles reader information.`,
};

export default function PrivacyPolicyPage() {
  return (
    <div className="max-w-[820px] mx-auto px-4 sm:px-6 py-10 sm:py-12">
      <header className="border-t-2 border-t-rule-strong border-b border-b-rule pt-4 pb-6 mb-8">
        <p className="font-sans text-[0.72rem] font-bold uppercase tracking-[0.16em] text-accent mb-2">
          Legal &amp; Trust
        </p>
        <h1 className="font-masthead text-[clamp(2rem,1.4rem+2.2vw,3.1rem)] font-black text-ink leading-tight">
          Privacy Policy
        </h1>
        <p className="font-sans text-[0.8rem] text-ink-muted mt-2">
          Draft template for Stage 1 preview · Last updated December 28, 2026
        </p>
      </header>

      <div className="space-y-7 font-editorial text-[1.06rem] leading-[1.72] text-ink max-w-[65ch]">
        <section>
          <h2 className="font-masthead text-2xl font-bold mb-2">
            1. Information We Collect
          </h2>
          <p>
            You can read articles on {SITE_CONFIG.name} without creating an account. If you voluntarily submit our Contact, Advertising, or Corrections forms, we process only the name, email, organization, and message you provide to respond to your enquiry.
          </p>
        </section>

        <section>
          <h2 className="font-masthead text-2xl font-bold mb-2">
            2. Embedded YouTube Videos
          </h2>
          <p>
            Article and video pages use privacy-enhanced click-to-load YouTube embeds (<code>youtube-nocookie.com</code>). Video players only connect to YouTube after you explicitly press Play.
          </p>
        </section>

        <section>
          <h2 className="font-masthead text-2xl font-bold mb-2">
            3. Sponsored Placements
          </h2>
          <p>
            Sponsored banners displayed across this publication are served directly from our newsroom database without invasive third-party behavioral ad trackers.
          </p>
        </section>

        <section>
          <h2 className="font-masthead text-2xl font-bold mb-2">
            4. Contact for Data Requests
          </h2>
          <p>
            To update or delete information submitted through our enquiry forms, please write to{" "}
            <strong className="font-semibold">{SITE_CONFIG.email}</strong> (placeholder address).
          </p>
        </section>
      </div>
    </div>
  );
}
