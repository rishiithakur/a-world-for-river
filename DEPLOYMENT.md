# Deployment & Privacy Architecture — A World for River

## Why GitHub Pages Alone Cannot Host Authentication or Private Media
This repository is kept **clean and source-only** (no personal photos, videos, `.env` secrets, or raw media paths are stored in Git).

Because GitHub Pages serves only **static HTML/CSS/JS files**:
- GitHub Pages **cannot** execute server-side Next.js API routes (`/api/auth`, `/api/session`, `/api/media`).
- GitHub Pages **cannot** validate passwords with `bcrypt`, issue `HttpOnly` signed JWT cookies, rate-limit brute-force attempts, or enforce authenticated byte-range video streaming.
- Substituting a frontend-only password check would leak content and violate privacy requirements.

Therefore, **deploy this Next.js application to a Node/Serverless host connected to this GitHub repository** (e.g. **Vercel**, **Render**, **Railway**, or self-hosted via `npm run build && npm start`), while storing private media exclusively in private server-side storage.

---

## 1. Repository Privacy Guarantees
`.gitignore` strictly excludes:
- All raw photo & video folders (`new videos/`, `birthday cele videos...`, `new birthday photos...`, `2025 DEC BIRTHDAY...`, `River birthday FINAL PHOTOS/`)
- Root binary images/videos, `MEDIA_AUDIT_REPORT.md`, `DUPLICATE_REVIEW.csv`, local launcher scripts
- `/private-media/*` (except `private-media/README.md`)
- `.env*` secrets and credentials

GitHub Actions (`.github/workflows/ci.yml`) enforces both build integrity and a privacy check rejecting any personal media extensions or `.env` files in the Git tree.

---

## 2. Production Hosting Setup (Vercel / Render / Railway / Self-Hosted)
1. Connect `https://github.com/rishithakur/a-world-for-river` to your Node-capable host.
2. Configure **server-only environment variables**:
   - `ACCESS_SLUG` — secret entrance URL slug
   - `ACCESS_PASSWORD_HASH` — generated via `npm run hash-password -- "your-password"`
   - `SESSION_SECRET` — random 32+ character string for HS256 JWT cookies
   - `STORAGE_PROVIDER=remote` (or `local` if running on your own VPS/PC with `private-media/`)
   - `PRIVATE_STORAGE_BASE_URL` & `PRIVATE_STORAGE_TOKEN` — private server-only endpoint for `optimized/`, `video-posters/`, and `video-web/` (e.g., private Cloudflare R2 worker or authenticated Google Drive proxy — **never** publicly listed URLs)

## 3. Keeping Google Drive Media Private
If backing media with Google Drive, do **not** use public "Anyone with the link" URLs. Connect via an authenticated server-side proxy or OAuth/Service Account endpoint referenced solely by `PRIVATE_STORAGE_BASE_URL` and `PRIVATE_STORAGE_TOKEN` on the backend (`/api/media`), so every browser request still requires a valid `HttpOnly` `river_session` cookie.
