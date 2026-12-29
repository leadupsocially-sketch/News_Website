import type { SponsorPosition, SponsorSlotData } from "./types";

export interface SponsorRow {
  id: string;
  name: string;
  tagline: string;
  cta_label: string;
  href: string;
  position: SponsorPosition;
  logo_url: string | null;
  monogram: string;
  active: boolean;
  start_date: string;
  end_date: string | null;
}

export function mapSponsorRow(row: SponsorRow): SponsorSlotData {
  return {
    id: row.id,
    name: row.name,
    tagline: row.tagline,
    ctaLabel: row.cta_label,
    href: row.href,
    position: row.position,
    logoUrl: row.logo_url ?? undefined,
    monogram: row.monogram,
    active: row.active,
    startDate: row.start_date,
    endDate: row.end_date,
  };
}

export function getSponsorCampaignState(
  sponsor: SponsorSlotData,
  todayIso?: string
): "active" | "scheduled" | "expired" | "paused" {
  if (!sponsor.active) return "paused";
  const today = todayIso ?? new Date().toISOString().slice(0, 10);
  if (sponsor.startDate && sponsor.startDate > today) return "scheduled";
  if (sponsor.endDate && sponsor.endDate < today) return "expired";
  return "active";
}
