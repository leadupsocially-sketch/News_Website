import Link from "next/link";
import {
  CATEGORIES,
  FOOTER_PAGES,
  SITE_CONFIG,
  SOCIAL_LINKS,
} from "@/lib/site-config";
import { SAMPLE_SPONSORS } from "@/data/sample-content";
import { SponsorSlot } from "./SponsorSlot";
import { SocialIcon } from "./SocialIcons";

export function NewspaperFooter() {
  return (
    <footer className="bg-paper-fold border-t-2 border-rule-strong mt-16">
      <div className="max-w-[1320px] mx-auto px-4 sm:px-6 pt-10 pb-8">
        <SponsorSlot sponsor={SAMPLE_SPONSORS.footer} />

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 py-8 border-t border-b border-rule">
          {/* Col 1: Brand colophon */}
          <div className="space-y-3">
            <Link
              href="/"
              className="font-masthead text-2xl font-black text-ink tracking-tight block"
            >
              {SITE_CONFIG.name}
            </Link>
            <p className="font-editorial text-[0.9rem] text-ink-soft leading-relaxed">
              {SITE_CONFIG.motto} Published daily as a responsive digital broadsheet focused on civic accountability and social context.
            </p>
            <p className="font-sans text-[0.75rem] text-ink-muted">
              {SITE_CONFIG.address}
            </p>
          </div>

          {/* Col 2: Sections */}
          <div>
            <h2 className="font-sans text-[0.72rem] font-bold uppercase tracking-[0.15em] text-accent mb-3 pb-1 border-b border-rule">
              Sections
            </h2>
            <ul className="grid grid-cols-2 gap-x-4 gap-y-2 font-sans text-[0.84rem]">
              {CATEGORIES.map((category) => (
                <li key={category.slug}>
                  <Link
                    href={`/category/${category.slug}`}
                    className="text-ink-soft hover:text-accent transition-colors"
                  >
                    {category.name}
                  </Link>
                </li>
              ))}
              <li>
                <Link
                  href="/videos"
                  className="text-ink-soft hover:text-accent transition-colors"
                >
                  Videos
                </Link>
              </li>
              <li>
                <Link
                  href="/search"
                  className="text-ink-soft hover:text-accent transition-colors"
                >
                  Search
                </Link>
              </li>
            </ul>
          </div>

          {/* Col 3: Institutional & Legal */}
          <div>
            <h2 className="font-sans text-[0.72rem] font-bold uppercase tracking-[0.15em] text-accent mb-3 pb-1 border-b border-rule">
              Newsroom & Policies
            </h2>
            <ul className="space-y-2 font-sans text-[0.84rem]">
              {FOOTER_PAGES.map((page) => (
                <li key={page.href}>
                  <Link
                    href={page.href}
                    className="text-ink-soft hover:text-accent transition-colors"
                  >
                    {page.label}
                  </Link>
                </li>
              ))}
              <li className="pt-2 border-t border-rule/70">
                <Link
                  href="/admin"
                  className="text-accent font-semibold hover:underline underline-offset-4"
                >
                  Newsroom Admin Login →
                </Link>
              </li>
            </ul>
          </div>

          {/* Col 4: Socials */}
          <div>
            <h2 className="font-sans text-[0.72rem] font-bold uppercase tracking-[0.15em] text-accent mb-3 pb-1 border-b border-rule">
              Follow the Newsroom
            </h2>
            <ul className="space-y-2.5 font-sans text-[0.84rem]">
              {SOCIAL_LINKS.map((social) => (
                <li key={social.name}>
                  <a
                    href={social.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2.5 text-ink-soft hover:text-accent transition-colors"
                  >
                    <SocialIcon name={social.name} className="w-4 h-4 shrink-0" />
                    <span>
                      <span className="font-semibold text-ink">
                        {social.name}
                      </span>
                      <span className="block text-[0.72rem] text-ink-muted">
                        {social.handle}
                      </span>
                    </span>
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="pt-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 font-sans text-[0.75rem] text-ink-muted">
          <p>
            © {new Date().getFullYear()} {SITE_CONFIG.name}. All rights reserved.
          </p>
          <p>
            Stage 1 Preview · Sample editorial content and placeholder links.
          </p>
        </div>
      </div>
    </footer>
  );
}
