"use client";

import { CheckCircle2, Loader2 } from "lucide-react";
import { useState } from "react";
import type { EnquiryItem, EnquiryType } from "@/lib/types";

interface FieldOption {
  label: string;
  value: string;
}

const DEMO_ENQUIRIES_KEY = "lusf_demo_enquiries_v1";

export function EnquiryForm({
  enquiryType = "contact",
  submitLabel,
  successTitle,
  successMessage,
  subjectLabel,
  subjectOptions,
  messagePlaceholder,
}: {
  enquiryType?: EnquiryType;
  submitLabel: string;
  successTitle: string;
  successMessage: string;
  subjectLabel: string;
  subjectOptions: FieldOption[];
  messagePlaceholder: string;
}) {
  const [submitted, setSubmitted] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [savedMode, setSavedMode] = useState<"supabase" | "demo" | null>(null);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setSubmitting(true);
    setErrorMsg(null);

    const fd = new FormData(e.currentTarget);
    const payload = {
      type: enquiryType,
      name: String(fd.get("name") ?? "").trim(),
      email: String(fd.get("email") ?? "").trim(),
      organization: String(fd.get("organization") ?? "").trim(),
      subject: String(fd.get("subject") ?? "").trim(),
      message: String(fd.get("message") ?? "").trim(),
    };

    try {
      const res = await fetch("/api/enquiries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = (await res.json()) as {
        mode?: "supabase" | "demo";
        error?: string;
        enquiry?: EnquiryItem;
      };

      if (!res.ok) {
        setErrorMsg(data.error ?? "Unable to submit form right now.");
        setSubmitting(false);
        return;
      }

      if (data.mode === "demo" && data.enquiry && typeof window !== "undefined") {
        try {
          const existingRaw = window.localStorage.getItem(DEMO_ENQUIRIES_KEY);
          const existing: EnquiryItem[] = existingRaw
            ? (JSON.parse(existingRaw) as EnquiryItem[])
            : [];
          window.localStorage.setItem(
            DEMO_ENQUIRIES_KEY,
            JSON.stringify([data.enquiry, ...existing])
          );
        } catch {
          // ignore storage quota errors
        }
      }

      setSavedMode(data.mode ?? "demo");
      setSubmitted(true);
    } catch {
      setErrorMsg("Network error while submitting your message.");
    } finally {
      setSubmitting(false);
    }
  };

  if (submitted) {
    return (
      <div
        role="status"
        className="border border-accent bg-paper-bright p-6 sm:p-8 space-y-3"
      >
        <div className="flex items-center gap-2.5 text-accent">
          <CheckCircle2 className="w-5 h-5 shrink-0" aria-hidden="true" />
          <h3 className="font-masthead text-2xl font-bold text-ink">
            {successTitle}
          </h3>
        </div>
        <p className="font-editorial text-ink-soft leading-relaxed">
          {successMessage}
        </p>
        {savedMode === "demo" && (
          <p className="font-sans text-[0.78rem] text-ink-muted">
            Saved in local preview — Editors can view this entry inside the{" "}
            <a href="/admin" className="text-accent font-semibold hover:underline">
              Newsroom Admin Panel
            </a>
            .
          </p>
        )}
        <button
          type="button"
          onClick={() => setSubmitted(false)}
          className="font-sans text-[0.75rem] font-bold uppercase tracking-[0.12em] text-accent underline underline-offset-4 cursor-pointer"
        >
          Send another message
        </button>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="border border-rule bg-paper-bright p-6 sm:p-8 space-y-5 font-sans"
    >
      {errorMsg && (
        <div
          role="alert"
          className="border border-accent bg-accent-wash px-4 py-2.5 text-[0.84rem] text-accent-dark font-medium"
        >
          {errorMsg}
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
        <div>
          <label
            htmlFor="enquiry-name"
            className="block text-[0.74rem] font-bold uppercase tracking-[0.12em] text-ink mb-1.5"
          >
            Full Name *
          </label>
          <input
            id="enquiry-name"
            name="name"
            type="text"
            required
            minLength={2}
            autoComplete="name"
            placeholder="Your name"
            className="w-full px-3.5 py-2.5 bg-paper border border-rule text-ink text-[0.95rem] focus:border-ink-soft focus:outline-none"
          />
        </div>

        <div>
          <label
            htmlFor="enquiry-email"
            className="block text-[0.74rem] font-bold uppercase tracking-[0.12em] text-ink mb-1.5"
          >
            Email Address *
          </label>
          <input
            id="enquiry-email"
            name="email"
            type="email"
            required
            autoComplete="email"
            placeholder="you@example.com"
            className="w-full px-3.5 py-2.5 bg-paper border border-rule text-ink text-[0.95rem] focus:border-ink-soft focus:outline-none"
          />
        </div>
      </div>

      <div>
        <label
          htmlFor="enquiry-org"
          className="block text-[0.74rem] font-bold uppercase tracking-[0.12em] text-ink mb-1.5"
        >
          Organization (Optional)
        </label>
        <input
          id="enquiry-org"
          name="organization"
          type="text"
          autoComplete="organization"
          placeholder="Company, publication, or institution"
          className="w-full px-3.5 py-2.5 bg-paper border border-rule text-ink text-[0.95rem] focus:border-ink-soft focus:outline-none"
        />
      </div>

      <div>
        <label
          htmlFor="enquiry-subject"
          className="block text-[0.74rem] font-bold uppercase tracking-[0.12em] text-ink mb-1.5"
        >
          {subjectLabel} *
        </label>
        <select
          id="enquiry-subject"
          name="subject"
          required
          defaultValue={subjectOptions[0]?.value}
          className="w-full px-3.5 py-2.5 bg-paper border border-rule text-ink text-[0.95rem] focus:border-ink-soft focus:outline-none"
        >
          {subjectOptions.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label
          htmlFor="enquiry-message"
          className="block text-[0.74rem] font-bold uppercase tracking-[0.12em] text-ink mb-1.5"
        >
          Details *
        </label>
        <textarea
          id="enquiry-message"
          name="message"
          required
          minLength={8}
          rows={5}
          placeholder={messagePlaceholder}
          className="w-full px-3.5 py-2.5 bg-paper border border-rule text-ink text-[0.95rem] focus:border-ink-soft focus:outline-none resize-y"
        />
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
        <p className="text-[0.74rem] text-ink-muted">
          Submitted securely to our editorial desk queue.
        </p>
        <button
          type="submit"
          disabled={submitting}
          className="inline-flex items-center gap-2 bg-ink hover:bg-accent disabled:opacity-60 text-paper-bright text-[0.78rem] font-bold uppercase tracking-[0.14em] px-6 py-3 cursor-pointer transition-colors"
        >
          {submitting && <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />}
          {submitLabel}
        </button>
      </div>
    </form>
  );
}
