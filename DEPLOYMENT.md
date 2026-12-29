# Deploying Lead Up Socially Focus (`leadupnews.com`) to Vercel

This project is pre-configured for **https://leadupnews.com** with Next.js 16, Tailwind CSS, GSAP ScrollTrigger, Supabase (Auth, Database, Storage, Realtime), SEO JSON-LD schema, `sitemap.xml`, and `robots.txt`.

---

## 1. Set Up Supabase

1. Create a free project at [supabase.com](https://supabase.com).
2. Open **SQL Editor** and run the three migration files in order:
   1. `supabase/migrations/001_stage2_schema.sql` (Profiles, Articles, Enquiries, RLS, `article-images` bucket)
   2. `supabase/migrations/002_stage3_videos_realtime.sql` (Videos, Broadcast Settings, Realtime)
   3. `supabase/migrations/003_stage4_sponsors.sql` (Sponsors, Campaign Dates, Realtime)
3. Under **Authentication → Users**, create your first staff account.
4. Promote that account to **Editor** in SQL Editor:
   ```sql
   update public.profiles set role = 'editor' where email = 'you@leadupnews.com';
   ```
5. Copy your **Project URL** and **anon public key** from **Project Settings → API**.

---

## 2. Deploy on Vercel

1. Push this repository to GitHub (or GitLab / Bitbucket).
2. Go to [vercel.com/new](https://vercel.com/new), import the repository, and keep the default Next.js build settings.
3. Add these **Environment Variables** in Vercel:
   - `NEXT_PUBLIC_SITE_URL` = `https://leadupnews.com`
   - `NEXT_PUBLIC_SUPABASE_URL` = your Supabase Project URL
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY` = your Supabase anon public key
4. Click **Deploy**.

---

## 3. Connect `leadupnews.com` DNS

1. In Vercel, open your project → **Settings → Domains**.
2. Add `leadupnews.com` and `www.leadupnews.com` (redirect `www` → apex `leadupnews.com` or vice versa).
3. At your domain registrar, add the DNS records Vercel displays:
   - **Apex (`@`)**: `A` record → `76.76.21.21`
   - **`www`**: `CNAME` record → `cname.vercel-dns.com`
4. Vercel will automatically issue an SSL certificate once DNS propagates (usually 5–30 minutes).

---

## 4. Update Placeholder Content & Social Links

- Edit `src/lib/site-config.ts` to replace placeholder social handles (YouTube, Facebook, Instagram, X, WhatsApp Channel), phone number, and bureau address.
- Sign in at `https://leadupnews.com/admin` to add real articles, upload photos, toggle the live YouTube stream, and schedule sponsor campaigns.
- After DNS is live, submit `https://leadupnews.com/sitemap.xml` in Google Search Console.
