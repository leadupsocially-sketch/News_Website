"use client";

import Link from "next/link";
import {
  CalendarClock,
  CheckCircle2,
  Database,
  Edit3,
  Inbox,
  Loader2,
  LogOut,
  Plus,
  Search,
  ShieldCheck,
  Trash2,
  Video,
  Megaphone,
} from "lucide-react";
import { SocialIcon } from "@/components/SocialIcons";
import { useEffect, useMemo, useState } from "react";
import type {
  AdminProfile,
  Article,
  ArticleStatus,
  BroadcastSettings,
  CategorySlug,
  EnquiryItem,
  SponsorSlotData,
  VideoItem,
} from "@/lib/types";
import { CATEGORIES, CATEGORY_MAP, SITE_CONFIG } from "@/lib/site-config";
import { cn, formatArticleTimestamp } from "@/lib/format";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import {
  DEMO_ARTICLES_KEY,
  publishLiveEvent,
} from "@/lib/live-bus";
import {
  ArticleEditor,
  type ArticleEditorSubmitPayload,
} from "./ArticleEditor";
import { VideosAdminPanel } from "./VideosAdminPanel";
import { SponsorsAdminPanel } from "./SponsorsAdminPanel";

const DEMO_ENQUIRIES_KEY = "lusf_demo_enquiries_v1";
const DEMO_PROFILE_KEY = "lusf_demo_profile_v1";

type AdminTab = "articles" | "enquiries" | "videos" | "sponsors";

const DEMO_PROFILES: Record<"editor" | "reporter", AdminProfile> = {
  editor: {
    id: "demo-editor",
    email: "editor@leadupsociallyfocus.example",
    fullName: "Raghavendra Kulkarni",
    role: "editor",
    beat: "Editorial Desk",
  },
  reporter: {
    id: "demo-reporter",
    email: "reporter@leadupsociallyfocus.example",
    fullName: "Farha Siddiqui",
    role: "reporter",
    beat: "Municipal Affairs",
  },
};

export function AdminClient({
  mode,
  initialProfile,
  initialArticles,
  initialEnquiries,
  initialVideos,
  initialBroadcast,
  initialSponsors,
}: {
  mode: "supabase" | "demo";
  initialProfile: AdminProfile | null;
  initialArticles: Article[];
  initialEnquiries: EnquiryItem[];
  initialVideos: VideoItem[];
  initialBroadcast: BroadcastSettings;
  initialSponsors: SponsorSlotData[];
}) {
  const [profile, setProfile] = useState<AdminProfile | null>(initialProfile);
  const [articles, setArticles] = useState<Article[]>(initialArticles);
  const [enquiries, setEnquiries] = useState<EnquiryItem[]>(initialEnquiries);

  // Auth form state
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [authLoading, setAuthLoading] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

  // Dashboard UI state
  const [activeTab, setActiveTab] = useState<AdminTab>("articles");
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<ArticleStatus | "all">("all");
  const [categoryFilter, setCategoryFilter] = useState<CategorySlug | "all">("all");
  const [editorOpen, setEditorOpen] = useState(false);
  const [editingArticle, setEditingArticle] = useState<Article | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  // Hydrate Demo Mode state from localStorage safely after mount
  useEffect(() => {
    if (mode !== "demo" || typeof window === "undefined") return;
    let active = true;
    Promise.resolve().then(() => {
      if (!active) return;
      try {
        const savedProfile = window.localStorage.getItem(DEMO_PROFILE_KEY);
        if (savedProfile) {
          setProfile(JSON.parse(savedProfile) as AdminProfile);
        }
        const savedArticles = window.localStorage.getItem(DEMO_ARTICLES_KEY);
        if (savedArticles) {
          setArticles(JSON.parse(savedArticles) as Article[]);
        }
        const savedEnquiries = window.localStorage.getItem(DEMO_ENQUIRIES_KEY);
        if (savedEnquiries) {
          setEnquiries(JSON.parse(savedEnquiries) as EnquiryItem[]);
        }
      } catch {
        // ignore corrupted local storage
      }
    });
    return () => {
      active = false;
    };
  }, [mode]);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 3200);
  };

  const persistDemoArticles = (next: Article[]) => {
    setArticles(next);
    if (mode === "demo" && typeof window !== "undefined") {
      try {
        window.localStorage.setItem(DEMO_ARTICLES_KEY, JSON.stringify(next));
      } catch {
        // ignore quota errors
      }
    }
  };

  // Sign in handlers
  const handleSupabaseLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthLoading(true);
    setAuthError(null);

    const supabase = createSupabaseBrowserClient();
    if (!supabase) {
      setAuthError("Supabase client unavailable.");
      setAuthLoading(false);
      return;
    }

    const { error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) {
      setAuthError(error.message);
      setAuthLoading(false);
      return;
    }

    window.location.reload();
  };

  const handleDemoLogin = (role: "editor" | "reporter") => {
    const selected = DEMO_PROFILES[role];
    setProfile(selected);
    if (typeof window !== "undefined") {
      window.localStorage.setItem(DEMO_PROFILE_KEY, JSON.stringify(selected));
    }
    showToast(`Signed in to preview as ${role === "editor" ? "Editor" : "Reporter"}.`);
  };

  const handleSignOut = async () => {
    if (mode === "supabase") {
      const supabase = createSupabaseBrowserClient();
      await supabase?.auth.signOut();
      window.location.reload();
      return;
    }
    setProfile(null);
    if (typeof window !== "undefined") {
      window.localStorage.removeItem(DEMO_PROFILE_KEY);
    }
  };

  const handleResetDemo = () => {
    if (typeof window !== "undefined") {
      window.localStorage.removeItem(DEMO_ARTICLES_KEY);
    }
    setArticles(initialArticles);
    showToast("Sample articles restored to default.");
  };

  const handleSaveArticle = async (
    payload: ArticleEditorSubmitPayload
  ): Promise<string | null> => {
    if (!profile) return "Not authenticated.";

    if (mode === "supabase") {
      const endpoint = payload.id
        ? `/api/articles/${payload.id}`
        : "/api/articles";
      const method = payload.id ? "PATCH" : "POST";

      const res = await fetch(endpoint, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = (await res.json()) as { article?: Article; error?: string };

      if (!res.ok || !data.article) {
        return data.error ?? "Failed to save article.";
      }

      if (payload.id) {
        setArticles((prev) =>
          prev.map((a) => (a.id === data.article!.id ? data.article! : a))
        );
      } else {
        setArticles((prev) => [data.article!, ...prev]);
      }

      setEditorOpen(false);
      setEditingArticle(null);
      showToast(payload.id ? "Article updated in Supabase." : "Article saved to Supabase.");
      return null;
    }

    // Demo Mode save
    const now = new Date().toISOString();
    const readTime = Math.max(
      1,
      Math.round(payload.body.join(" ").split(/\s+/).filter(Boolean).length / 200)
    );

    if (payload.id) {
      const next = articles.map((a) =>
        a.id === payload.id
          ? {
              ...a,
              ...payload,
              id: a.id,
              updatedAt: now,
              readTimeMinutes: readTime,
              author: {
                name: payload.authorName,
                role: payload.authorRole,
                beat: payload.authorBeat,
              },
              imageUrl: payload.imageUrl || undefined,
              imageCaption: payload.imageCaption || undefined,
              imageCredit: payload.imageCredit || undefined,
              youtubeUrl: payload.youtubeUrl || undefined,
              pullQuote: payload.pullQuote || undefined,
            }
          : a
      );
      persistDemoArticles(next);
      publishLiveEvent({
        type: "article_upsert",
        headline: payload.headline,
        slug: payload.slug,
        isBreaking: payload.isBreaking,
      });
      showToast("Article updated & synced to open tabs.");
    } else {
      const created: Article = {
        id: `demo-${Date.now()}`,
        slug: payload.slug,
        headline: payload.headline,
        deck: payload.deck,
        category: payload.category,
        tags: payload.tags,
        authorId: profile.id,
        author: {
          name: payload.authorName,
          role: payload.authorRole,
          beat: payload.authorBeat,
        },
        status: payload.status,
        scheduledAt: payload.scheduledAt,
        publishedAt: payload.scheduledAt ?? now,
        updatedAt: now,
        readTimeMinutes: readTime,
        location: payload.location,
        body: payload.body,
        pullQuote: payload.pullQuote || undefined,
        imageUrl: payload.imageUrl || undefined,
        imageCaption: payload.imageCaption || undefined,
        imageCredit: payload.imageCredit || undefined,
        youtubeUrl: payload.youtubeUrl || undefined,
        isBreaking: payload.isBreaking,
        isLead: payload.isLead,
        isSecondary: payload.isSecondary,
        isBrief: payload.isBrief,
      };
      persistDemoArticles([created, ...articles]);
      publishLiveEvent({
        type: "article_upsert",
        headline: created.headline,
        slug: created.slug,
        isBreaking: created.isBreaking,
      });
      showToast(
        profile.role === "editor"
          ? "Article added & synced to open tabs."
          : "Draft submitted for Editor review."
      );
    }

    setEditorOpen(false);
    setEditingArticle(null);
    return null;
  };

  const handleDeleteArticle = async (id: string) => {
    if (profile?.role !== "editor") return;

    if (mode === "supabase") {
      const res = await fetch(`/api/articles/${id}`, { method: "DELETE" });
      if (!res.ok) {
        const data = (await res.json()) as { error?: string };
        showToast(data.error ?? "Delete failed.");
        return;
      }
      setArticles((prev) => prev.filter((a) => a.id !== id));
    } else {
      persistDemoArticles(articles.filter((a) => a.id !== id));
    }

    setConfirmDeleteId(null);
    showToast("Article removed.");
  };

  const filteredArticles = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return articles.filter((a) => {
      const status = a.status ?? "published";
      if (statusFilter !== "all" && status !== statusFilter) return false;
      if (categoryFilter !== "all" && a.category !== categoryFilter) return false;
      if (!q) return true;
      return (
        a.headline.toLowerCase().includes(q) ||
        a.author.name.toLowerCase().includes(q) ||
        a.location.toLowerCase().includes(q)
      );
    });
  }, [articles, searchQuery, statusFilter, categoryFilter]);

  const counts = useMemo(() => {
    return articles.reduce(
      (acc, a) => {
        const st = a.status ?? "published";
        acc.total += 1;
        acc[st] += 1;
        if (a.isBreaking) acc.breaking += 1;
        return acc;
      },
      { total: 0, published: 0, scheduled: 0, draft: 0, breaking: 0 }
    );
  }, [articles]);

  // ---------------------------------------------------------------------------
  // Login View
  // ---------------------------------------------------------------------------
  if (!profile) {
    return (
      <div className="max-w-[560px] mx-auto px-4 sm:px-6 py-12 sm:py-16">
        <div className="border-t-2 border-t-rule-strong border border-rule bg-paper-bright p-6 sm:p-8 space-y-6">
          <header className="text-center border-b border-rule pb-5">
            <p className="font-sans text-[0.7rem] font-bold uppercase tracking-[0.18em] text-accent mb-1.5 inline-flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4" aria-hidden="true" />
              Newsroom Desk · Stage 2
            </p>
            <h1 className="font-masthead text-3xl sm:text-4xl font-black text-ink">
              Staff Sign In
            </h1>
            <p className="font-editorial text-ink-soft mt-1.5">
              {SITE_CONFIG.name} Editorial Management System
            </p>
          </header>

          {mode === "demo" ? (
            <div className="space-y-5 font-sans">
              <div className="border border-rule bg-paper p-4 text-[0.84rem] text-ink-soft space-y-2 leading-relaxed">
                <p className="font-bold text-ink flex items-center gap-1.5">
                  <Database className="w-4 h-4 text-accent" aria-hidden="true" />
                  Supabase Keys Not Added Yet — Preview Mode Ready
                </p>
                <p>
                  Copy <code>.env.example</code> to <code>.env.local</code>, add your Supabase URL and anon key, and run{" "}
                  <code>supabase/migrations/001_stage2_schema.sql</code> to enable live authentication, database storage, and photo uploads.
                </p>
              </div>

              <div className="space-y-3">
                <p className="text-[0.72rem] font-bold uppercase tracking-[0.14em] text-ink-muted text-center">
                  Preview Admin Panel Locally
                </p>
                <button
                  type="button"
                  onClick={() => handleDemoLogin("editor")}
                  className="w-full bg-ink hover:bg-accent text-paper-bright py-3 text-[0.8rem] font-bold uppercase tracking-[0.14em] cursor-pointer transition-colors"
                >
                  Enter Preview as Editor (Full Access)
                </button>
                <button
                  type="button"
                  onClick={() => handleDemoLogin("reporter")}
                  className="w-full border border-ink-soft hover:bg-paper-fold text-ink py-3 text-[0.8rem] font-bold uppercase tracking-[0.14em] cursor-pointer transition-colors"
                >
                  Enter Preview as Reporter (Drafts Only)
                </button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSupabaseLogin} className="space-y-4 font-sans">
              {authError && (
                <div
                  role="alert"
                  className="border border-accent bg-accent-wash px-4 py-2.5 text-[0.85rem] text-accent-dark font-medium"
                >
                  {authError}
                </div>
              )}

              <div>
                <label
                  htmlFor="login-email"
                  className="block text-[0.72rem] font-bold uppercase tracking-[0.14em] text-ink mb-1.5"
                >
                  Newsroom Email
                </label>
                <input
                  id="login-email"
                  type="email"
                  required
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-paper border border-rule text-ink text-[0.95rem] focus:border-ink-soft focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="login-password"
                  className="block text-[0.72rem] font-bold uppercase tracking-[0.14em] text-ink mb-1.5"
                >
                  Password
                </label>
                <input
                  id="login-password"
                  type="password"
                  required
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-paper border border-rule text-ink text-[0.95rem] focus:border-ink-soft focus:outline-none"
                />
              </div>

              <button
                type="submit"
                disabled={authLoading}
                className="w-full inline-flex items-center justify-center gap-2 bg-ink hover:bg-accent disabled:opacity-60 text-paper-bright py-3 text-[0.8rem] font-bold uppercase tracking-[0.14em] cursor-pointer transition-colors"
              >
                {authLoading && <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />}
                Sign In to Newsroom
              </button>
            </form>
          )}
        </div>
      </div>
    );
  }

  const isEditor = profile.role === "editor";

  // ---------------------------------------------------------------------------
  // Authenticated Dashboard
  // ---------------------------------------------------------------------------
  return (
    <div className="max-w-[1320px] mx-auto px-4 sm:px-6 py-8 sm:py-10 font-sans">
      {toast && (
        <div
          role="status"
          className="fixed bottom-5 right-5 z-50 flex items-center gap-2 bg-ink text-paper-bright border border-accent px-4 py-3 text-[0.84rem] font-medium shadow-lg"
        >
          <CheckCircle2 className="w-4 h-4 text-accent shrink-0" aria-hidden="true" />
          {toast}
        </div>
      )}

      {/* Header Strip */}
      <header className="border-t-2 border-t-rule-strong border-b border-b-rule pt-4 pb-5 mb-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <div className="flex flex-wrap items-center gap-2 text-[0.7rem] font-bold uppercase tracking-[0.16em] mb-1.5">
            <span
              className={cn(
                "px-2 py-0.5 text-paper-bright",
                isEditor ? "bg-accent" : "bg-ink"
              )}
            >
              {profile.role}
            </span>
            <span
              className={cn(
                "px-2 py-0.5 border",
                mode === "supabase"
                  ? "border-ink text-ink bg-paper-bright"
                  : "border-rule text-ink-muted bg-paper-fold"
              )}
            >
              {mode === "supabase" ? "Supabase Connected" : "Local Preview Mode"}
            </span>
          </div>
          <h1 className="font-masthead text-3xl sm:text-4xl font-black text-ink">
            Newsroom Admin Desk
          </h1>
          <p className="text-[0.84rem] text-ink-muted mt-1">
            Signed in as <strong className="text-ink">{profile.fullName}</strong> ({profile.email})
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => {
              setEditingArticle(null);
              setEditorOpen(true);
            }}
            className="inline-flex items-center gap-1.5 bg-ink hover:bg-accent text-paper-bright px-4 py-2.5 text-[0.76rem] font-bold uppercase tracking-[0.12em] cursor-pointer transition-colors"
          >
            <Plus className="w-4 h-4" aria-hidden="true" />
            New Article
          </button>

          {mode === "demo" && (
            <button
              type="button"
              onClick={handleResetDemo}
              className="border border-rule hover:border-ink-soft bg-paper-bright px-3.5 py-2.5 text-[0.74rem] font-bold uppercase tracking-[0.1em] text-ink-soft cursor-pointer"
            >
              Reset Sample
            </button>
          )}

          <button
            type="button"
            onClick={handleSignOut}
            className="inline-flex items-center gap-1.5 border border-rule hover:border-accent hover:text-accent bg-paper-bright px-3.5 py-2.5 text-[0.74rem] font-bold uppercase tracking-[0.1em] text-ink cursor-pointer transition-colors"
          >
            <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
            Sign Out
          </button>
        </div>
      </header>

      {/* Metrics Strip */}
      <div className="grid grid-cols-2 sm:grid-cols-5 border border-rule bg-paper-bright divide-y sm:divide-y-0 sm:divide-x divide-rule mb-8">
        {[
          { label: "Total Stories", value: counts.total },
          { label: "Published", value: counts.published },
          { label: "Scheduled", value: counts.scheduled },
          { label: "Drafts", value: counts.draft },
          { label: "Breaking", value: counts.breaking, accent: true },
        ].map((stat) => (
          <div key={stat.label} className="p-4 text-center">
            <p
              className={cn(
                "font-masthead text-3xl font-black leading-none",
                stat.accent ? "text-accent" : "text-ink"
              )}
            >
              {stat.value}
            </p>
            <p className="text-[0.68rem] font-bold uppercase tracking-[0.14em] text-ink-muted mt-1.5">
              {stat.label}
            </p>
          </div>
        ))}
      </div>

      {/* Tabs */}
      <div
        className="flex flex-wrap gap-1 border-b-2 border-rule-strong mb-6"
        role="tablist"
        aria-label="Admin sections"
      >
        {(
          [
            { id: "articles", label: "Articles", icon: Edit3 },
            {
              id: "enquiries",
              label: `Enquiries${enquiries.length ? ` (${enquiries.length})` : ""}`,
              icon: Inbox,
            },
            { id: "videos", label: "Videos & Live", icon: Video },
            { id: "sponsors", label: "Sponsors", icon: Megaphone },
          ] as const
        ).map((tab) => {
          const Icon = tab.icon;
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setActiveTab(tab.id)}
              className={cn(
                "inline-flex items-center gap-1.5 px-4 py-2.5 text-[0.76rem] font-bold uppercase tracking-[0.12em] cursor-pointer transition-colors border-t border-x -mb-[2px]",
                active
                  ? "bg-paper-bright border-rule-strong border-b-paper-bright text-accent"
                  : "bg-paper-fold/60 border-transparent text-ink-muted hover:text-ink"
              )}
            >
              <Icon className="w-3.5 h-3.5" aria-hidden="true" />
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* Tab Panel: Articles */}
      {activeTab === "articles" && (
        <div className="space-y-5">
          {/* Filters */}
          <div className="flex flex-col md:flex-row gap-3">
            <div className="relative flex-1">
              <Search
                className="w-4 h-4 text-ink-muted absolute left-3 top-1/2 -translate-y-1/2"
                aria-hidden="true"
              />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Filter by headline, author, or city..."
                className="w-full pl-9 pr-3 py-2 bg-paper-bright border border-rule text-[0.9rem] focus:border-ink-soft focus:outline-none"
              />
            </div>

            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as ArticleStatus | "all")}
              aria-label="Filter by status"
              className="px-3 py-2 bg-paper-bright border border-rule text-[0.86rem] focus:border-ink-soft focus:outline-none"
            >
              <option value="all">All Statuses</option>
              <option value="published">Published</option>
              <option value="scheduled">Scheduled</option>
              <option value="draft">Draft</option>
            </select>

            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value as CategorySlug | "all")}
              aria-label="Filter by category"
              className="px-3 py-2 bg-paper-bright border border-rule text-[0.86rem] focus:border-ink-soft focus:outline-none"
            >
              <option value="all">All Sections</option>
              {CATEGORIES.map((c) => (
                <option key={c.slug} value={c.slug}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>

          {/* Articles Table */}
          <div className="border border-rule bg-paper-bright overflow-x-auto">
            <table className="w-full text-left border-collapse min-w-[760px]">
              <thead>
                <tr className="border-b-2 border-rule-strong bg-paper-fold/70 text-[0.68rem] font-bold uppercase tracking-[0.14em] text-ink-muted">
                  <th className="px-4 py-3">Headline &amp; Flags</th>
                  <th className="px-4 py-3">Section</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3">Author / Updated</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-rule text-[0.88rem]">
                {filteredArticles.map((article) => {
                  const status = article.status ?? "published";
                  const canEdit =
                    isEditor ||
                    (article.authorId === profile.id && status === "draft");

                  return (
                    <tr
                      key={article.id}
                      className="hover:bg-paper transition-colors align-top"
                    >
                      <td className="px-4 py-3.5 max-w-md">
                        <p className="font-editorial font-bold text-ink leading-snug">
                          {article.headline}
                        </p>
                        <div className="flex flex-wrap gap-1.5 mt-1.5 text-[0.64rem] font-bold uppercase tracking-[0.12em]">
                          {article.isBreaking && (
                            <span className="bg-accent text-paper-bright px-1.5 py-0.5">
                              Breaking
                            </span>
                          )}
                          {article.isLead && (
                            <span className="bg-ink text-paper-bright px-1.5 py-0.5">
                              Lead Story
                            </span>
                          )}
                          {article.isSecondary && (
                            <span className="border border-ink text-ink px-1.5 py-0.5">
                              Secondary
                            </span>
                          )}
                          {article.isBrief && (
                            <span className="border border-rule text-ink-muted px-1.5 py-0.5">
                              Brief
                            </span>
                          )}
                          {article.youtubeUrl && (
                            <span className="inline-flex items-center gap-0.5 border border-accent/40 text-accent px-1.5 py-0.5">
                              <SocialIcon name="YouTube" className="w-3 h-3" />
                              Video
                            </span>
                          )}
                        </div>
                      </td>

                      <td className="px-4 py-3.5 text-[0.78rem] font-semibold text-ink-soft whitespace-nowrap">
                        {CATEGORY_MAP[article.category]?.name}
                      </td>

                      <td className="px-4 py-3.5 whitespace-nowrap">
                        <span
                          className={cn(
                            "inline-flex items-center gap-1 px-2 py-0.5 text-[0.68rem] font-bold uppercase tracking-[0.1em] border",
                            status === "published" &&
                              "border-ink bg-paper text-ink",
                            status === "scheduled" &&
                              "border-accent text-accent bg-accent-wash/60",
                            status === "draft" &&
                              "border-rule text-ink-muted bg-paper-fold"
                          )}
                        >
                          {status === "scheduled" && (
                            <CalendarClock className="w-3 h-3" aria-hidden="true" />
                          )}
                          {status}
                        </span>
                        {status === "scheduled" && article.scheduledAt && (
                          <p className="text-[0.7rem] text-ink-muted mt-1">
                            {formatArticleTimestamp(article.scheduledAt)}
                          </p>
                        )}
                      </td>

                      <td className="px-4 py-3.5 text-[0.78rem] text-ink-muted whitespace-nowrap">
                        <p className="font-semibold text-ink">{article.author.name}</p>
                        <p>{formatArticleTimestamp(article.updatedAt ?? article.publishedAt)}</p>
                      </td>

                      <td className="px-4 py-3.5 text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-2">
                          <Link
                            href={`/article/${article.slug}`}
                            target="_blank"
                            className="border border-rule hover:border-ink-soft px-2.5 py-1 text-[0.72rem] font-semibold text-ink-soft"
                          >
                            View
                          </Link>

                          {canEdit && (
                            <button
                              type="button"
                              onClick={() => {
                                setEditingArticle(article);
                                setEditorOpen(true);
                              }}
                              className="inline-flex items-center gap-1 border border-ink-soft hover:bg-ink hover:text-paper-bright px-2.5 py-1 text-[0.72rem] font-semibold text-ink cursor-pointer transition-colors"
                            >
                              <Edit3 className="w-3 h-3" aria-hidden="true" />
                              Edit
                            </button>
                          )}

                          {isEditor &&
                            (confirmDeleteId === article.id ? (
                              <div className="inline-flex items-center gap-1">
                                <button
                                  type="button"
                                  onClick={() => handleDeleteArticle(article.id)}
                                  className="bg-accent text-paper-bright px-2.5 py-1 text-[0.72rem] font-bold cursor-pointer"
                                >
                                  Confirm
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setConfirmDeleteId(null)}
                                  className="border border-rule px-2 py-1 text-[0.72rem] cursor-pointer"
                                >
                                  No
                                </button>
                              </div>
                            ) : (
                              <button
                                type="button"
                                onClick={() => setConfirmDeleteId(article.id)}
                                aria-label={`Delete ${article.headline}`}
                                className="border border-rule hover:border-accent hover:text-accent p-1.5 text-ink-muted cursor-pointer transition-colors"
                              >
                                <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                              </button>
                            ))}
                        </div>
                      </td>
                    </tr>
                  );
                })}
                {filteredArticles.length === 0 && (
                  <tr>
                    <td
                      colSpan={5}
                      className="px-4 py-10 text-center font-editorial text-ink-muted"
                    >
                      No articles match your current filter.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Tab Panel: Enquiries */}
      {activeTab === "enquiries" && (
        <div className="space-y-4">
          {!isEditor ? (
            <div className="border border-rule bg-paper-bright p-8 text-center">
              <p className="font-masthead text-2xl font-bold text-ink mb-2">
                Editor Access Required
              </p>
              <p className="font-editorial text-ink-soft">
                Contact, advertising, and grievance enquiries are restricted to Editors.
              </p>
            </div>
          ) : enquiries.length === 0 ? (
            <div className="border border-rule bg-paper-bright p-8 text-center">
              <p className="font-masthead text-2xl font-bold text-ink mb-2">
                Inbox is Empty
              </p>
              <p className="font-editorial text-ink-soft">
                Submissions from the Contact, Advertise With Us, and Corrections pages will appear here automatically.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {enquiries.map((item) => (
                <article
                  key={item.id}
                  className="border border-rule bg-paper-bright p-5 space-y-2"
                >
                  <div className="flex items-center justify-between text-[0.68rem] font-bold uppercase tracking-[0.14em]">
                    <span className="text-accent">{item.type}</span>
                    <span className="text-ink-muted">
                      {formatArticleTimestamp(item.createdAt)}
                    </span>
                  </div>
                  <h3 className="font-editorial text-lg font-bold text-ink">
                    {item.subject}
                  </h3>
                  <p className="text-[0.82rem] text-ink-muted">
                    {item.name} · {item.email}
                    {item.organization ? ` (${item.organization})` : ""}
                  </p>
                  <p className="font-editorial text-[0.94rem] text-ink-soft leading-relaxed pt-2 border-t border-rule/70">
                    {item.message}
                  </p>
                </article>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Videos & Live Broadcast Manager */}
      {activeTab === "videos" && (
        <VideosAdminPanel
          mode={mode}
          isEditor={isEditor}
          initialBroadcast={initialBroadcast}
          initialVideos={initialVideos}
          onToast={showToast}
        />
      )}

      {/* Sponsors Manager */}
      {activeTab === "sponsors" && (
        <SponsorsAdminPanel
          mode={mode}
          isEditor={isEditor}
          initialSponsors={initialSponsors}
          onToast={showToast}
        />
      )}

      {/* Editor Drawer */}
      {editorOpen && (
        <ArticleEditor
          article={editingArticle}
          profile={profile}
          mode={mode}
          onSave={handleSaveArticle}
          onClose={() => {
            setEditorOpen(false);
            setEditingArticle(null);
          }}
        />
      )}
    </div>
  );
}
