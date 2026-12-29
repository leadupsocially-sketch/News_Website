"use client";

import Image from "next/image";
import { Loader2, Upload, X } from "lucide-react";
import { SocialIcon } from "@/components/SocialIcons";
import { useState } from "react";
import type {
  AdminProfile,
  Article,
  ArticleStatus,
  CategorySlug,
} from "@/lib/types";
import { CATEGORIES } from "@/lib/site-config";
import { extractYouTubeVideoId } from "@/lib/format";
import { calculateReadTime, slugifyHeadline } from "@/lib/validation";

export interface ArticleEditorSubmitPayload {
  id?: string;
  headline: string;
  slug: string;
  deck: string;
  category: CategorySlug;
  tags: string[];
  location: string;
  body: string[];
  pullQuote: string;
  imageUrl: string;
  imageCaption: string;
  imageCredit: string;
  youtubeUrl: string;
  status: ArticleStatus;
  scheduledAt: string | null;
  isBreaking: boolean;
  isLead: boolean;
  isSecondary: boolean;
  isBrief: boolean;
  authorName: string;
  authorRole: string;
  authorBeat: string;
}

function toDatetimeLocal(iso?: string | null): string {
  if (!iso) return "";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(
    d.getHours()
  )}:${pad(d.getMinutes())}`;
}

export function ArticleEditor({
  article,
  profile,
  mode,
  onSave,
  onClose,
}: {
  article: Article | null;
  profile: AdminProfile;
  mode: "cloudflare" | "demo";
  onSave: (payload: ArticleEditorSubmitPayload) => Promise<string | null>;
  onClose: () => void;
}) {
  const isEditor = profile.role === "editor";
  const isEditing = Boolean(article);

  const [headline, setHeadline] = useState(article?.headline ?? "");
  const [slug, setSlug] = useState(article?.slug ?? "");
  const [slugTouched, setSlugTouched] = useState(Boolean(article?.slug));
  const [deck, setDeck] = useState(article?.deck ?? "");
  const [category, setCategory] = useState<CategorySlug>(
    article?.category ?? "national"
  );
  const [location, setLocation] = useState(article?.location ?? "New Delhi");
  const [tagsText, setTagsText] = useState((article?.tags ?? []).join(", "));
  const [bodyText, setBodyText] = useState((article?.body ?? []).join("\n\n"));
  const [pullQuote, setPullQuote] = useState(article?.pullQuote ?? "");
  const [imageUrl, setImageUrl] = useState(article?.imageUrl ?? "");
  const [imageCaption, setImageCaption] = useState(article?.imageCaption ?? "");
  const [imageCredit, setImageCredit] = useState(
    article?.imageCredit ?? "Photo: Lead Up Socially Focus Visual Desk"
  );
  const [youtubeUrl, setYoutubeUrl] = useState(article?.youtubeUrl ?? "");
  const [status, setStatus] = useState<ArticleStatus>(
    isEditor ? article?.status ?? "published" : "draft"
  );
  const [scheduledLocal, setScheduledLocal] = useState(
    toDatetimeLocal(article?.scheduledAt)
  );
  const [isBreaking, setIsBreaking] = useState(
    isEditor ? Boolean(article?.isBreaking) : false
  );
  const [isLead, setIsLead] = useState(
    isEditor ? Boolean(article?.isLead) : false
  );
  const [isSecondary, setIsSecondary] = useState(
    isEditor ? Boolean(article?.isSecondary) : false
  );
  const [isBrief, setIsBrief] = useState(Boolean(article?.isBrief));
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const paragraphs = bodyText
    .split(/\n{2,}/)
    .map((p) => p.trim())
    .filter(Boolean);
  const readTime = calculateReadTime(paragraphs);
  const youtubeId = extractYouTubeVideoId(youtubeUrl);

  const handleHeadlineChange = (val: string) => {
    setHeadline(val);
    if (!slugTouched) {
      setSlug(slugifyHeadline(val));
    }
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setErrorMsg(null);

    if (file.size > 5 * 1024 * 1024) {
      setErrorMsg("Image must be 5 MB or smaller.");
      return;
    }

    setUploading(true);
    try {
      if (mode === "cloudflare") {
        const fd = new FormData();
        fd.append("file", file);
        const res = await fetch("/api/uploads", {
          method: "POST",
          body: fd,
        });
        const data = (await res.json()) as { url?: string; error?: string };
        if (!res.ok || !data.url) {
          setErrorMsg(data.error ?? "Upload failed.");
          return;
        }
        setImageUrl(data.url);
      } else {
        // Local preview fallback: convert to data URL
        const dataUrl = await new Promise<string>((resolve, reject) => {
          const reader = new FileReader();
          reader.onload = () => resolve(String(reader.result));
          reader.onerror = reject;
          reader.readAsDataURL(file);
        });
        setImageUrl(dataUrl);
      }
    } catch {
      setErrorMsg("Could not read or upload the selected image.");
    } finally {
      setUploading(false);
      e.target.value = "";
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    if (paragraphs.length === 0) {
      setErrorMsg("Please enter at least one paragraph for the article body.");
      return;
    }

    if (isEditor && status === "scheduled" && !scheduledLocal) {
      setErrorMsg("Please choose a scheduled publish date and time.");
      return;
    }

    const tags = tagsText
      .split(",")
      .map((t) => t.trim())
      .filter(Boolean);

    const payload: ArticleEditorSubmitPayload = {
      id: article?.id,
      headline: headline.trim(),
      slug: (slug || slugifyHeadline(headline)).trim(),
      deck: deck.trim(),
      category,
      tags,
      location: location.trim(),
      body: paragraphs,
      pullQuote: pullQuote.trim(),
      imageUrl: imageUrl.trim(),
      imageCaption: imageCaption.trim(),
      imageCredit: imageCredit.trim(),
      youtubeUrl: youtubeUrl.trim(),
      status: isEditor ? status : "draft",
      scheduledAt:
        isEditor && status === "scheduled" && scheduledLocal
          ? new Date(scheduledLocal).toISOString()
          : null,
      isBreaking: isEditor ? isBreaking : false,
      isLead: isEditor ? isLead : false,
      isSecondary: isEditor ? isSecondary : false,
      isBrief,
      authorName: article?.author.name ?? profile.fullName,
      authorRole:
        article?.author.role ?? (isEditor ? "Editor" : "Staff Reporter"),
      authorBeat: article?.author.beat ?? profile.beat,
    };

    setSaving(true);
    const err = await onSave(payload);
    setSaving(false);
    if (err) {
      setErrorMsg(err);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-ink/60 backdrop-blur-[1px] flex justify-end"
      role="dialog"
      aria-modal="true"
      aria-label={isEditing ? "Edit article" : "Create new article"}
    >
      <div className="w-full max-w-3xl bg-paper border-l-2 border-rule-strong h-full overflow-y-auto flex flex-col">
        {/* Header */}
        <div className="sticky top-0 z-10 bg-paper-bright border-b-2 border-rule-strong px-6 py-4 flex items-center justify-between gap-4">
          <div>
            <p className="font-sans text-[0.68rem] font-bold uppercase tracking-[0.16em] text-accent">
              {isEditing ? "Editing Dispatch" : "New Dispatch"} ·{" "}
              {isEditor ? "Editor Desk" : "Reporter Draft"}
            </p>
            <h2 className="font-masthead text-2xl font-bold text-ink">
              {isEditing ? "Update Article" : "File a Story"}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close article editor"
            className="p-2 border border-rule hover:border-ink-soft bg-paper cursor-pointer"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-6 space-y-6 font-sans flex-1">
          {errorMsg && (
            <div
              role="alert"
              className="border border-accent bg-accent-wash px-4 py-3 text-[0.86rem] font-medium text-accent-dark"
            >
              {errorMsg}
            </div>
          )}

          {!isEditor && (
            <div className="border border-rule bg-paper-bright px-4 py-3 text-[0.82rem] text-ink-soft">
              <strong className="text-ink">Reporter permissions:</strong> Your story will be saved as a <strong>Draft</strong> for an Editor to review, schedule, publish, or flag as Breaking / Lead.
            </div>
          )}

          <div className="space-y-4">
            <div>
              <label
                htmlFor="editor-headline"
                className="block text-[0.72rem] font-bold uppercase tracking-[0.14em] text-ink mb-1.5"
              >
                Headline *
              </label>
              <input
                id="editor-headline"
                type="text"
                required
                minLength={5}
                value={headline}
                onChange={(e) => handleHeadlineChange(e.target.value)}
                placeholder="Write a clear, broadsheet headline..."
                className="w-full px-3.5 py-2.5 bg-paper-bright border border-rule text-ink font-editorial text-lg font-bold focus:border-ink-soft focus:outline-none"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label
                  htmlFor="editor-slug"
                  className="block text-[0.72rem] font-bold uppercase tracking-[0.14em] text-ink mb-1.5"
                >
                  URL Slug *
                </label>
                <input
                  id="editor-slug"
                  type="text"
                  required
                  value={slug}
                  onChange={(e) => {
                    setSlugTouched(true);
                    setSlug(slugifyHeadline(e.target.value));
                  }}
                  placeholder="auto-generated-from-headline"
                  className="w-full px-3.5 py-2 bg-paper-bright border border-rule text-ink text-[0.86rem] font-mono focus:border-ink-soft focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="editor-location"
                  className="block text-[0.72rem] font-bold uppercase tracking-[0.14em] text-ink mb-1.5"
                >
                  Dateline City *
                </label>
                <input
                  id="editor-location"
                  type="text"
                  required
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  placeholder="New Delhi"
                  className="w-full px-3.5 py-2 bg-paper-bright border border-rule text-ink text-[0.9rem] focus:border-ink-soft focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="editor-deck"
                className="block text-[0.72rem] font-bold uppercase tracking-[0.14em] text-ink mb-1.5"
              >
                Summary / Standfirst Deck *
              </label>
              <textarea
                id="editor-deck"
                required
                minLength={10}
                rows={2}
                value={deck}
                onChange={(e) => setDeck(e.target.value)}
                placeholder="One or two sentences summarizing the key takeaway..."
                className="w-full px-3.5 py-2 bg-paper-bright border border-rule text-ink font-editorial text-[0.98rem] focus:border-ink-soft focus:outline-none"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label
                  htmlFor="editor-category"
                  className="block text-[0.72rem] font-bold uppercase tracking-[0.14em] text-ink mb-1.5"
                >
                  Section *
                </label>
                <select
                  id="editor-category"
                  value={category}
                  onChange={(e) => setCategory(e.target.value as CategorySlug)}
                  className="w-full px-3.5 py-2.5 bg-paper-bright border border-rule text-ink text-[0.9rem] focus:border-ink-soft focus:outline-none"
                >
                  {CATEGORIES.map((c) => (
                    <option key={c.slug} value={c.slug}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="editor-tags"
                  className="block text-[0.72rem] font-bold uppercase tracking-[0.14em] text-ink mb-1.5"
                >
                  Tags (comma separated)
                </label>
                <input
                  id="editor-tags"
                  type="text"
                  value={tagsText}
                  onChange={(e) => setTagsText(e.target.value)}
                  placeholder="Transit, Civic Policy, Climate"
                  className="w-full px-3.5 py-2 bg-paper-bright border border-rule text-ink text-[0.9rem] focus:border-ink-soft focus:outline-none"
                />
              </div>
            </div>
          </div>

          {/* Body & Pull Quote */}
          <div className="pt-4 border-t border-rule space-y-4">
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label
                  htmlFor="editor-body"
                  className="text-[0.72rem] font-bold uppercase tracking-[0.14em] text-ink"
                >
                  Article Body * (blank line separates paragraphs)
                </label>
                <span className="text-[0.74rem] text-ink-muted">
                  {paragraphs.length} para · ~{readTime} min read
                </span>
              </div>
              <textarea
                id="editor-body"
                required
                rows={8}
                value={bodyText}
                onChange={(e) => setBodyText(e.target.value)}
                placeholder="Write the opening lead paragraph here...&#10;&#10;Press Enter twice for the next paragraph..."
                className="w-full px-3.5 py-2.5 bg-paper-bright border border-rule text-ink font-editorial text-[1rem] leading-relaxed focus:border-ink-soft focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="editor-quote"
                className="block text-[0.72rem] font-bold uppercase tracking-[0.14em] text-ink mb-1.5"
              >
                Pull Quote (Optional)
              </label>
              <input
                id="editor-quote"
                type="text"
                value={pullQuote}
                onChange={(e) => setPullQuote(e.target.value)}
                placeholder="Notable quote displayed in italic serif inside the article"
                className="w-full px-3.5 py-2 bg-paper-bright border border-rule text-ink font-editorial italic text-[0.98rem] focus:border-ink-soft focus:outline-none"
              />
            </div>
          </div>

          {/* Media: Photo Upload & YouTube */}
          <div className="pt-4 border-t border-rule space-y-4">
            <h3 className="text-[0.74rem] font-bold uppercase tracking-[0.16em] text-accent">
              Photography &amp; Video Attachment
            </h3>

            <div className="border border-rule bg-paper-bright p-4 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <label className="text-[0.74rem] font-bold uppercase tracking-[0.12em] text-ink">
                  Lead Photo ({mode === "cloudflare" ? "Upload / R2 URL" : "Local Preview"})
                </label>
                <label className="inline-flex items-center gap-1.5 bg-ink hover:bg-accent text-paper-bright text-[0.72rem] font-bold uppercase tracking-[0.12em] px-3 py-1.5 cursor-pointer transition-colors">
                  {uploading ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" aria-hidden="true" />
                  ) : (
                    <Upload className="w-3.5 h-3.5" aria-hidden="true" />
                  )}
                  Upload Photo
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp,image/avif"
                    onChange={handleFileUpload}
                    className="sr-only"
                  />
                </label>
              </div>

              <input
                type="text"
                value={imageUrl}
                onChange={(e) => setImageUrl(e.target.value)}
                placeholder="Or paste image URL (/images/... or https://...)"
                className="w-full px-3 py-2 bg-paper border border-rule text-ink text-[0.86rem] focus:border-ink-soft focus:outline-none"
              />

              {imageUrl && (
                <div className="relative aspect-[16/9] w-full max-w-sm border border-rule overflow-clip bg-paper-fold">
                  <Image
                    src={imageUrl}
                    alt="Uploaded story preview"
                    fill
                    unoptimized={imageUrl.startsWith("data:") || imageUrl.startsWith("http")}
                    className="object-cover"
                  />
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <input
                  type="text"
                  value={imageCaption}
                  onChange={(e) => setImageCaption(e.target.value)}
                  placeholder="Photo caption"
                  className="w-full px-3 py-2 bg-paper border border-rule text-ink text-[0.86rem] focus:border-ink-soft focus:outline-none"
                />
                <input
                  type="text"
                  value={imageCredit}
                  onChange={(e) => setImageCredit(e.target.value)}
                  placeholder="Photo credit"
                  className="w-full px-3 py-2 bg-paper border border-rule text-ink text-[0.86rem] focus:border-ink-soft focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="editor-youtube"
                className="flex items-center gap-1.5 text-[0.72rem] font-bold uppercase tracking-[0.14em] text-ink mb-1.5"
              >
                <SocialIcon name="YouTube" className="w-4 h-4 text-accent" />
                YouTube Video Link (Optional)
              </label>
              <input
                id="editor-youtube"
                type="url"
                value={youtubeUrl}
                onChange={(e) => setYoutubeUrl(e.target.value)}
                placeholder="https://www.youtube.com/watch?v=..."
                className="w-full px-3.5 py-2 bg-paper-bright border border-rule text-ink text-[0.9rem] focus:border-ink-soft focus:outline-none"
              />
              {youtubeUrl && (
                <p className="text-[0.75rem] mt-1 text-ink-muted">
                  {youtubeId ? (
                    <span className="text-ink font-semibold">
                      Valid YouTube ID detected: <code>{youtubeId}</code>
                    </span>
                  ) : (
                    <span className="text-accent">
                      Could not parse a YouTube video ID from this URL.
                    </span>
                  )}
                </p>
              )}
            </div>
          </div>

          {/* Publishing Controls */}
          <div className="pt-4 border-t border-rule space-y-4">
            <h3 className="text-[0.74rem] font-bold uppercase tracking-[0.16em] text-accent">
              Publication Status &amp; Placement
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label
                  htmlFor="editor-status"
                  className="block text-[0.72rem] font-bold uppercase tracking-[0.14em] text-ink mb-1.5"
                >
                  Status
                </label>
                <select
                  id="editor-status"
                  value={isEditor ? status : "draft"}
                  disabled={!isEditor}
                  onChange={(e) => setStatus(e.target.value as ArticleStatus)}
                  className="w-full px-3.5 py-2.5 bg-paper-bright border border-rule text-ink text-[0.9rem] disabled:opacity-60 focus:border-ink-soft focus:outline-none"
                >
                  <option value="draft">Draft</option>
                  <option value="scheduled">Scheduled</option>
                  <option value="published">Published</option>
                </select>
              </div>

              {isEditor && status === "scheduled" && (
                <div>
                  <label
                    htmlFor="editor-schedule"
                    className="block text-[0.72rem] font-bold uppercase tracking-[0.14em] text-ink mb-1.5"
                  >
                    Publish Date &amp; Time *
                  </label>
                  <input
                    id="editor-schedule"
                    type="datetime-local"
                    required
                    value={scheduledLocal}
                    onChange={(e) => setScheduledLocal(e.target.value)}
                    className="w-full px-3.5 py-2 bg-paper-bright border border-rule text-ink text-[0.9rem] focus:border-ink-soft focus:outline-none"
                  />
                </div>
              )}
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <label
                className={`flex items-center gap-2 border px-3 py-2.5 text-[0.8rem] font-semibold ${
                  isEditor
                    ? "bg-paper-bright border-rule cursor-pointer"
                    : "bg-paper-fold border-rule/60 opacity-60 cursor-not-allowed"
                }`}
              >
                <input
                  type="checkbox"
                  checked={isBreaking}
                  disabled={!isEditor}
                  onChange={(e) => setIsBreaking(e.target.checked)}
                />
                Breaking
              </label>

              <label
                className={`flex items-center gap-2 border px-3 py-2.5 text-[0.8rem] font-semibold ${
                  isEditor
                    ? "bg-paper-bright border-rule cursor-pointer"
                    : "bg-paper-fold border-rule/60 opacity-60 cursor-not-allowed"
                }`}
              >
                <input
                  type="checkbox"
                  checked={isLead}
                  disabled={!isEditor}
                  onChange={(e) => setIsLead(e.target.checked)}
                />
                Lead Story
              </label>

              <label
                className={`flex items-center gap-2 border px-3 py-2.5 text-[0.8rem] font-semibold ${
                  isEditor
                    ? "bg-paper-bright border-rule cursor-pointer"
                    : "bg-paper-fold border-rule/60 opacity-60 cursor-not-allowed"
                }`}
              >
                <input
                  type="checkbox"
                  checked={isSecondary}
                  disabled={!isEditor}
                  onChange={(e) => setIsSecondary(e.target.checked)}
                />
                Secondary
              </label>

              <label className="flex items-center gap-2 border bg-paper-bright border-rule px-3 py-2.5 text-[0.8rem] font-semibold cursor-pointer">
                <input
                  type="checkbox"
                  checked={isBrief}
                  onChange={(e) => setIsBrief(e.target.checked)}
                />
                In Brief
              </label>
            </div>
          </div>

          {/* Sticky Footer Actions */}
          <div className="sticky bottom-0 bg-paper-bright border-t-2 border-rule-strong -mx-6 -mb-6 px-6 py-4 flex items-center justify-between gap-3">
            <button
              type="button"
              onClick={onClose}
              className="border border-rule hover:border-ink-soft px-4 py-2.5 text-[0.76rem] font-bold uppercase tracking-[0.12em] text-ink cursor-pointer"
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={saving || uploading}
              className="inline-flex items-center gap-2 bg-ink hover:bg-accent disabled:opacity-60 text-paper-bright px-6 py-2.5 text-[0.76rem] font-bold uppercase tracking-[0.14em] cursor-pointer transition-colors"
            >
              {saving && <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />}
              {isEditing ? "Save Changes" : isEditor ? "Save Dispatch" : "Submit Draft"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
