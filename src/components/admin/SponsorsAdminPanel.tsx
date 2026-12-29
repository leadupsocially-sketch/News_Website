"use client";

import Image from "next/image";
import { Loader2, Megaphone, Plus, Trash2, Upload } from "lucide-react";
import { useEffect, useState } from "react";
import type { SponsorPosition, SponsorSlotData } from "@/lib/types";
import { getSponsorCampaignState } from "@/lib/sponsors-db";
import { cn } from "@/lib/format";
import { DEMO_SPONSORS_KEY, publishLiveEvent } from "@/lib/live-bus";

const POSITION_LABELS: Record<SponsorPosition, string> = {
  header: "Header Masthead",
  "between-sections": "Between Sections",
  "in-article": "Inside Articles",
  footer: "Footer Colophon",
};

export function SponsorsAdminPanel({
  mode,
  isEditor,
  initialSponsors,
  onToast,
}: {
  mode: "cloudflare" | "demo";
  isEditor: boolean;
  initialSponsors: SponsorSlotData[];
  onToast: (msg: string) => void;
}) {
  const [sponsors, setSponsors] = useState<SponsorSlotData[]>(initialSponsors);
  const [name, setName] = useState("");
  const [tagline, setTagline] = useState("");
  const [ctaLabel, setCtaLabel] = useState("Learn More");
  const [href, setHref] = useState("https://");
  const [position, setPosition] = useState<SponsorPosition>("between-sections");
  const [monogram, setMonogram] = useState("");
  const [logoUrl, setLogoUrl] = useState("");
  const [startDate, setStartDate] = useState(() =>
    new Date().toISOString().slice(0, 10)
  );
  const [endDate, setEndDate] = useState("");
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    if (mode !== "demo" || typeof window === "undefined") return;
    let active = true;
    Promise.resolve().then(() => {
      if (!active) return;
      try {
        const raw = window.localStorage.getItem(DEMO_SPONSORS_KEY);
        if (raw) setSponsors(JSON.parse(raw) as SponsorSlotData[]);
      } catch {
        // ignore storage errors
      }
    });
    return () => {
      active = false;
    };
  }, [mode]);

  if (!isEditor) {
    return (
      <div className="border border-rule bg-paper-bright p-8 text-center">
        <p className="font-masthead text-2xl font-bold text-ink mb-2">
          Editor Access Required
        </p>
        <p className="font-editorial text-ink-soft">
          Sponsor campaigns and scheduling are restricted to Editors.
        </p>
      </div>
    );
  }

  const persistDemo = (next: SponsorSlotData[]) => {
    setSponsors(next);
    if (typeof window !== "undefined") {
      window.localStorage.setItem(DEMO_SPONSORS_KEY, JSON.stringify(next));
    }
    publishLiveEvent({ type: "sponsors_updated" });
  };

  const handleLogoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setErrorMsg(null);
    setUploading(true);
    try {
      if (mode === "cloudflare") {
        const fd = new FormData();
        fd.append("file", file);
        const res = await fetch("/api/uploads", { method: "POST", body: fd });
        const data = (await res.json()) as { url?: string; error?: string };
        if (!res.ok || !data.url) {
          setErrorMsg(data.error ?? "Logo upload failed.");
          return;
        }
        setLogoUrl(data.url);
      } else {
        const dataUrl = await new Promise<string>((resolve, reject) => {
          const reader = new FileReader();
          reader.onload = () => resolve(String(reader.result));
          reader.onerror = reject;
          reader.readAsDataURL(file);
        });
        setLogoUrl(dataUrl);
      }
    } catch {
      setErrorMsg("Could not upload sponsor logo.");
    } finally {
      setUploading(false);
      e.target.value = "";
    }
  };

  const handleAddSponsor = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    if (endDate && endDate < startDate) {
      setErrorMsg("End date cannot be earlier than start date.");
      return;
    }

    const derivedMonogram =
      monogram.trim().toUpperCase() ||
      name
        .trim()
        .split(/\s+/)
        .map((w) => w[0])
        .join("")
        .slice(0, 2)
        .toUpperCase() ||
      "SP";

    setSaving(true);
    if (mode === "cloudflare") {
      const res = await fetch("/api/sponsors", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          tagline,
          ctaLabel,
          href,
          position,
          logoUrl: logoUrl.trim(),
          monogram: derivedMonogram,
          active: true,
          startDate,
          endDate: endDate || null,
        }),
      });
      const data = (await res.json()) as {
        sponsor?: SponsorSlotData;
        error?: string;
      };
      setSaving(false);
      if (!res.ok || !data.sponsor) {
        setErrorMsg(data.error ?? "Could not save sponsor.");
        return;
      }
      setSponsors((prev) => [data.sponsor!, ...prev]);
    } else {
      const created: SponsorSlotData = {
        id: `demo-sp-${Date.now()}`,
        name: name.trim(),
        tagline: tagline.trim(),
        ctaLabel: ctaLabel.trim() || "Learn More",
        href: href.trim(),
        position,
        monogram: derivedMonogram,
        logoUrl: logoUrl.trim() || undefined,
        active: true,
        startDate,
        endDate: endDate || null,
      };
      persistDemo([created, ...sponsors]);
      setSaving(false);
    }

    setName("");
    setTagline("");
    setMonogram("");
    setLogoUrl("");
    setHref("https://");
    setEndDate("");
    onToast("Sponsor campaign saved.");
  };

  const handleToggleActive = async (sponsor: SponsorSlotData) => {
    const nextActive = !sponsor.active;
    if (mode === "cloudflare") {
      const res = await fetch(`/api/sponsors/${sponsor.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ active: nextActive }),
      });
      if (!res.ok) {
        onToast("Could not update sponsor status.");
        return;
      }
      setSponsors((prev) =>
        prev.map((s) => (s.id === sponsor.id ? { ...s, active: nextActive } : s))
      );
    } else {
      persistDemo(
        sponsors.map((s) =>
          s.id === sponsor.id ? { ...s, active: nextActive } : s
        )
      );
    }
    onToast(nextActive ? "Sponsor activated." : "Sponsor paused.");
  };

  const handleDelete = async (id: string) => {
    if (mode === "cloudflare") {
      const res = await fetch(`/api/sponsors/${id}`, { method: "DELETE" });
      if (!res.ok) {
        onToast("Could not delete sponsor.");
        return;
      }
      setSponsors((prev) => prev.filter((s) => s.id !== id));
    } else {
      persistDemo(sponsors.filter((s) => s.id !== id));
    }
    onToast("Sponsor removed.");
  };

  return (
    <div className="space-y-8 font-sans">
      {/* Add Sponsor Form */}
      <form
        onSubmit={handleAddSponsor}
        className="border-t-2 border-t-rule-strong border border-rule bg-paper-bright p-6 space-y-5"
      >
        <div>
          <p className="text-[0.68rem] font-bold uppercase tracking-[0.16em] text-accent inline-flex items-center gap-1.5">
            <Megaphone className="w-3.5 h-3.5" aria-hidden="true" />
            Commercial Desk · Always Labelled &ldquo;Sponsored&rdquo;
          </p>
          <h2 className="font-masthead text-2xl font-bold text-ink mt-0.5">
            Add Sponsor Campaign
          </h2>
        </div>

        {errorMsg && (
          <div
            role="alert"
            className="border border-accent bg-accent-wash px-3.5 py-2 text-[0.84rem] text-accent-dark font-medium"
          >
            {errorMsg}
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label
              htmlFor="sp-name"
              className="block text-[0.72rem] font-bold uppercase tracking-[0.12em] text-ink mb-1"
            >
              Sponsor Name *
            </label>
            <input
              id="sp-name"
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Acme Civic Trust"
              className="w-full px-3.5 py-2 bg-paper border border-rule text-ink text-[0.9rem]"
            />
          </div>

          <div>
            <label
              htmlFor="sp-pos"
              className="block text-[0.72rem] font-bold uppercase tracking-[0.12em] text-ink mb-1"
            >
              Slot Position *
            </label>
            <select
              id="sp-pos"
              value={position}
              onChange={(e) => setPosition(e.target.value as SponsorPosition)}
              className="w-full px-3.5 py-2 bg-paper border border-rule text-ink text-[0.9rem]"
            >
              {Object.entries(POSITION_LABELS).map(([val, label]) => (
                <option key={val} value={val}>
                  {label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="sp-cta"
              className="block text-[0.72rem] font-bold uppercase tracking-[0.12em] text-ink mb-1"
            >
              CTA Button Label
            </label>
            <input
              id="sp-cta"
              type="text"
              value={ctaLabel}
              onChange={(e) => setCtaLabel(e.target.value)}
              className="w-full px-3.5 py-2 bg-paper border border-rule text-ink text-[0.9rem]"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label
              htmlFor="sp-tagline"
              className="block text-[0.72rem] font-bold uppercase tracking-[0.12em] text-ink mb-1"
            >
              Tagline / Message
            </label>
            <input
              id="sp-tagline"
              type="text"
              value={tagline}
              onChange={(e) => setTagline(e.target.value)}
              placeholder="Short one-line sponsorship message"
              className="w-full px-3.5 py-2 bg-paper border border-rule text-ink text-[0.9rem]"
            />
          </div>

          <div>
            <label
              htmlFor="sp-href"
              className="block text-[0.72rem] font-bold uppercase tracking-[0.12em] text-ink mb-1"
            >
              Destination Link *
            </label>
            <input
              id="sp-href"
              type="text"
              required
              value={href}
              onChange={(e) => setHref(e.target.value)}
              placeholder="https://sponsor-website.com"
              className="w-full px-3.5 py-2 bg-paper border border-rule text-ink text-[0.9rem]"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 items-end">
          <div>
            <label
              htmlFor="sp-start"
              className="block text-[0.72rem] font-bold uppercase tracking-[0.12em] text-ink mb-1"
            >
              Start Date *
            </label>
            <input
              id="sp-start"
              type="date"
              required
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              className="w-full px-3.5 py-2 bg-paper border border-rule text-ink text-[0.9rem]"
            />
          </div>

          <div>
            <label
              htmlFor="sp-end"
              className="block text-[0.72rem] font-bold uppercase tracking-[0.12em] text-ink mb-1"
            >
              End Date (Optional)
            </label>
            <input
              id="sp-end"
              type="date"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
              className="w-full px-3.5 py-2 bg-paper border border-rule text-ink text-[0.9rem]"
            />
          </div>

          <div>
            <label
              htmlFor="sp-mono"
              className="block text-[0.72rem] font-bold uppercase tracking-[0.12em] text-ink mb-1"
            >
              Fallback Monogram
            </label>
            <input
              id="sp-mono"
              type="text"
              maxLength={3}
              value={monogram}
              onChange={(e) => setMonogram(e.target.value)}
              placeholder="AC"
              className="w-full px-3.5 py-2 bg-paper border border-rule text-ink text-[0.9rem] uppercase"
            />
          </div>

          <div>
            <label className="w-full inline-flex items-center justify-center gap-1.5 border border-ink-soft hover:bg-paper-fold bg-paper px-3 py-2 text-[0.74rem] font-bold uppercase tracking-[0.1em] cursor-pointer">
              {uploading ? (
                <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
              ) : (
                <Upload className="w-4 h-4" aria-hidden="true" />
              )}
              {logoUrl ? "Replace Logo" : "Upload Logo"}
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp,image/avif"
                onChange={handleLogoUpload}
                className="sr-only"
              />
            </label>
          </div>
        </div>

        <div className="flex justify-end pt-2">
          <button
            type="submit"
            disabled={saving || uploading}
            className="inline-flex items-center gap-1.5 bg-ink hover:bg-accent disabled:opacity-60 text-paper-bright px-5 py-2.5 text-[0.76rem] font-bold uppercase tracking-[0.12em] cursor-pointer transition-colors"
          >
            {saving ? (
              <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
            ) : (
              <Plus className="w-4 h-4" aria-hidden="true" />
            )}
            Add Sponsor
          </button>
        </div>
      </form>

      {/* Sponsors Table */}
      <div className="border border-rule bg-paper-bright overflow-x-auto">
        <table className="w-full text-left border-collapse min-w-[720px]">
          <thead>
            <tr className="border-b-2 border-rule-strong bg-paper-fold/70 text-[0.68rem] font-bold uppercase tracking-[0.14em] text-ink-muted">
              <th className="px-4 py-3">Sponsor</th>
              <th className="px-4 py-3">Slot</th>
              <th className="px-4 py-3">Schedule</th>
              <th className="px-4 py-3">State</th>
              <th className="px-4 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-rule text-[0.86rem]">
            {sponsors.map((sp) => {
              const state = getSponsorCampaignState(sp);
              return (
                <tr key={sp.id} className="hover:bg-paper transition-colors">
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      <div className="relative w-10 h-10 shrink-0 border border-rule bg-paper flex items-center justify-center overflow-clip font-masthead font-bold text-ink">
                        {sp.logoUrl ? (
                          <Image
                            src={sp.logoUrl}
                            alt={sp.name}
                            fill
                            unoptimized
                            className="object-contain p-1"
                          />
                        ) : (
                          sp.monogram
                        )}
                      </div>
                      <div>
                        <p className="font-editorial font-bold text-ink">
                          {sp.name}
                        </p>
                        <p className="text-[0.76rem] text-ink-muted truncate max-w-xs">
                          {sp.href}
                        </p>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-[0.78rem] font-semibold text-ink-soft">
                    {POSITION_LABELS[sp.position]}
                  </td>
                  <td className="px-4 py-3 text-[0.76rem] text-ink-muted whitespace-nowrap">
                    {sp.startDate ?? "Immediate"} → {sp.endDate ?? "Ongoing"}
                  </td>
                  <td className="px-4 py-3 whitespace-nowrap">
                    <span
                      className={cn(
                        "px-2 py-0.5 text-[0.68rem] font-bold uppercase tracking-[0.12em] border",
                        state === "active" && "border-ink bg-paper text-ink",
                        state === "scheduled" &&
                          "border-accent text-accent bg-accent-wash/50",
                        (state === "paused" || state === "expired") &&
                          "border-rule text-ink-muted bg-paper-fold"
                      )}
                    >
                      {state}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-right whitespace-nowrap">
                    <div className="inline-flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => handleToggleActive(sp)}
                        className="border border-ink-soft hover:bg-ink hover:text-paper-bright px-2.5 py-1 text-[0.72rem] font-semibold cursor-pointer transition-colors"
                      >
                        {sp.active ? "Pause" : "Activate"}
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDelete(sp.id)}
                        aria-label={`Delete sponsor ${sp.name}`}
                        className="border border-rule hover:border-accent hover:text-accent p-1.5 text-ink-muted cursor-pointer transition-colors"
                      >
                        <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
