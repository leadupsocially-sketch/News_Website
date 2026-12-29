# Deploying Lead Up Socially Focus (`leadupnews.com`) with Cloudflare + Vercel

This site runs on **Next.js 16 + Tailwind CSS + GSAP ScrollTrigger**, using **Cloudflare D1** (SQLite database), **signed HTTP-only cookie auth** (Editor & Reporter roles), **Cloudflare DNS** for `leadupnews.com`, and **Vercel** for hosting.

---

## 1. Set Up Cloudflare D1 (Database)

1. Open [dash.cloudflare.com](https://dash.cloudflare.com) → **Storage & Databases → D1 SQL Database**.
2. Click **Create Database**, name it `leadupnews-db`, and click **Create**.
3. Open the **Console** tab inside `leadupnews-db`, paste the contents of `cloudflare/schema.sql`, and click **Execute**.
4. Copy your **Account ID** and **Database ID** from the database overview page.
5. Go to **My Profile → API Tokens → Create Token → Create Custom Token**:
   - Permissions: `Account` → `D1` → `Edit`
   - Copy the generated token (shown once).

---

## 2. Deploy on Vercel

1. Push this repo to GitHub.
2. Open [vercel.com/new](https://vercel.com/new), import the repo, and add these **Environment Variables**:
   - `NEXT_PUBLIC_SITE_URL` = `https://leadupnews.com`
   - `CLOUDFLARE_ACCOUNT_ID` = your Cloudflare Account ID
   - `CLOUDFLARE_D1_DATABASE_ID` = your D1 Database ID
   - `CLOUDFLARE_API_TOKEN` = your D1 Edit API token
   - `SESSION_SECRET` = any long random string (32+ chars)
   - `ADMIN_EMAIL` = your Editor login email (e.g. `editor@leadupnews.com`)
   - `ADMIN_PASSWORD` = a strong password for `/admin`
3. Click **Deploy**.

---

## 3. Connect `leadupnews.com` DNS in Cloudflare

1. In Vercel → **Settings → Domains**, add `leadupnews.com` and `www.leadupnews.com`.
2. In Cloudflare → **DNS → Records** for `leadupnews.com`, add:
   - **`A`** record: Name `@`, Content `76.76.21.21`, Proxy status: **DNS only (grey cloud)**
   - **`CNAME`** record: Name `www`, Target `cname.vercel-dns.com`, Proxy status: **DNS only (grey cloud)**
3. Wait for Vercel to show a green SSL check (usually 5–15 minutes). Afterward, you can keep DNS only or turn on Cloudflare proxy with SSL/TLS set to **Full (strict)**.

---

## 4. Optional: Photo Storage (Cloudflare R2)

The admin panel accepts direct image uploads (up to 1.5 MB inline) or any hosted image URL right out of the box. For large high-resolution galleries, create a public **Cloudflare R2** bucket and paste the image URLs inside `/admin`.
