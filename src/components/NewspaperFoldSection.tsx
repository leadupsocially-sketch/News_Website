"use client";

import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { cn } from "@/lib/format";

gsap.registerPlugin(ScrollTrigger);

interface NewspaperFoldSectionProps {
  id?: string;
  sectionCode?: string;
  kicker?: string;
  title: string;
  viewAllHref?: string;
  viewAllLabel?: string;
  children: React.ReactNode;
  className?: string;
  tone?: "paper" | "bright" | "ink";
}

export function NewspaperFoldSection({
  id,
  sectionCode,
  kicker,
  title,
  viewAllHref,
  viewAllLabel = "See full section",
  children,
  className,
  tone = "paper",
}: NewspaperFoldSectionProps) {
  const outerRef = useRef<HTMLElement>(null);
  const sheetRef = useRef<HTMLDivElement>(null);
  const shadowRef = useRef<HTMLDivElement>(null);
  const creaseRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const outer = outerRef.current;
    const sheet = sheetRef.current;
    const shadow = shadowRef.current;
    const crease = creaseRef.current;
    if (!outer || !sheet) return;

    const mm = gsap.matchMedia();

    // Desktop: rich 3D broadsheet unfolding animation
    mm.add(
      "(min-width: 768px) and (prefers-reduced-motion: no-preference)",
      () => {
        const tl = gsap.timeline({
          scrollTrigger: {
            trigger: outer,
            start: "top 92%",
            end: "top 34%",
            scrub: 0.65,
          },
        });

        tl.fromTo(
          sheet,
          {
            rotateX: -32,
            y: 28,
            scale: 0.985,
          },
          {
            rotateX: 0,
            y: 0,
            scale: 1,
            ease: "power2.out",
          },
          0
        );

        if (shadow) {
          tl.fromTo(
            shadow,
            { opacity: 0.34 },
            { opacity: 0, ease: "power1.out" },
            0
          );
        }

        if (crease) {
          tl.fromTo(
            crease,
            { opacity: 0.9 },
            { opacity: 0, ease: "power1.out" },
            0
          );
        }
      }
    );

    // Mobile: gentler, simpler fold effect for smooth touch scrolling
    mm.add(
      "(max-width: 767px) and (prefers-reduced-motion: no-preference)",
      () => {
        const tl = gsap.timeline({
          scrollTrigger: {
            trigger: outer,
            start: "top 95%",
            end: "top 58%",
            scrub: 0.4,
          },
        });

        tl.fromTo(
          sheet,
          {
            rotateX: -11,
            y: 18,
          },
          {
            rotateX: 0,
            y: 0,
            ease: "power1.out",
          },
          0
        );

        if (shadow) {
          tl.fromTo(
            shadow,
            { opacity: 0.2 },
            { opacity: 0, ease: "power1.out" },
            0
          );
        }
      }
    );

    return () => {
      mm.revert();
    };
  }, []);

  const isInk = tone === "ink";

  return (
    <section
      ref={outerRef}
      id={id}
      className={cn("fold-stage py-6 sm:py-9", className)}
    >
      <div className="max-w-[1320px] mx-auto px-4 sm:px-6">
        <div
          ref={sheetRef}
          className={cn(
            "fold-sheet",
            tone === "paper" && "bg-paper",
            tone === "bright" && "bg-paper-bright border border-rule",
            tone === "ink" && "bg-ink text-paper-bright"
          )}
        >
          {/* Fold shadow & top crease line animated on scroll */}
          <div ref={shadowRef} className="fold-crease-shadow" aria-hidden="true" />
          <div ref={creaseRef} className="fold-top-crease" aria-hidden="true" />

          <div className={cn(tone !== "paper" && "p-5 sm:p-8")}>
            {/* Section Header Mast */}
            <div
              className={cn(
                "flex flex-wrap items-end justify-between gap-3 pb-3 mb-6 border-t-2 border-b",
                isInk
                  ? "border-t-accent border-b-paper/25 pt-3"
                  : "border-t-rule-strong border-b-rule pt-3"
              )}
            >
              <div>
                <div className="flex items-center gap-2.5 font-sans text-[0.7rem] font-bold uppercase tracking-[0.16em] mb-1">
                  {sectionCode && (
                    <span
                      className={cn(
                        "px-1.5 py-0.5 text-[0.65rem]",
                        isInk
                          ? "bg-accent text-paper-bright"
                          : "bg-ink text-paper-bright"
                      )}
                    >
                      {sectionCode}
                    </span>
                  )}
                  {kicker && (
                    <span className={isInk ? "text-paper/75" : "text-accent"}>
                      {kicker}
                    </span>
                  )}
                </div>
                <h2
                  className={cn(
                    "font-masthead text-[clamp(1.6rem,1.2rem+1.6vw,2.5rem)] font-extrabold leading-tight tracking-tight",
                    isInk ? "text-paper-bright" : "text-ink"
                  )}
                >
                  {title}
                </h2>
              </div>

              {viewAllHref && (
                <Link
                  href={viewAllHref}
                  className={cn(
                    "inline-flex items-center gap-1.5 font-sans text-[0.75rem] font-bold uppercase tracking-[0.12em] transition-colors pb-0.5",
                    isInk
                      ? "text-paper hover:text-accent"
                      : "text-accent hover:text-ink"
                  )}
                >
                  {viewAllLabel}
                  <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                </Link>
              )}
            </div>

            {children}
          </div>
        </div>
      </div>
    </section>
  );
}
