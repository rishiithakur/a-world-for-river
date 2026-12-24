# Deployment & Privacy Architecture — A World for River

## 1. Repository Privacy Guarantees
This repository (`rishiithakur/a-world-for-river`) is source-only and excludes:
- All personal photos and videos (`new videos/`, `birthday cele videos family gifts 2026 dec 25/`, `new birthday photos celebration and gifts/`, `2025 DEC BIRTHDAY AND OTHER MEMORIES OF 2026/`, `River birthday FINAL PHOTOS/`)
- `/private-media/*` (except `private-media/README.md`)
- `.env*` secrets and credentials
- Local-only scripts & reports (`scripts/*.py`, `start.bat`, `stop.bat`, `MEDIA_AUDIT_REPORT.md`, `DUPLICATE_REVIEW.csv`)

---

## 2. Production Full-Stack Hosting (Vercel / Render / Railway / Self-Hosted)
To enable real **server-side password authentication**, **HttpOnly session cookies**, **individual & sequential downloads**, and **private photo/video streaming**, deploy this Next.js repository to a Node/Serverless host (such as **Vercel**):

1. Connect `https://github.com/rishiithakur/a-world-for-river` to Vercel.
2. Configure **server-only environment variables**:
   - `ACCESS_SLUG` — secret entrance URL slug
   - `ACCESS_PASSWORD_HASH` — bcrypt hash (`npm run hash-password -- "your-password"`)
   - `SESSION_SECRET` — random 32+ character string for HS256 JWT cookies
3. Choose your **private storage adapter (`STORAGE_PROVIDER`)**:
   - `STORAGE_PROVIDER=gdrive` (recommended for cloud):
     - Change Google Drive folder sharing from "Anyone with the link" to **Restricted**, sharing Viewer access ONLY with your Google Cloud Service Account email.
     - Set `GDRIVE_SERVICE_ACCOUNT_JSON` (full service account JSON) and `GDRIVE_ROOT_FOLDER_ID` in server environment variables.
     - `/api/media` streams photographs and HTTP byte-range video directly through Google Drive API v3 (`alt=media`) **only after** verifying the signed `HttpOnly` session cookie.
   - `STORAGE_PROVIDER=remote`: proxies a private authenticated bucket/worker via `PRIVATE_STORAGE_BASE_URL` and `PRIVATE_STORAGE_TOKEN`.
   - `STORAGE_PROVIDER=local`: streams optimized media directly from local gitignored `/private-media`.

---

## 3. GitHub Pages Static Frontend Limitation
GitHub Pages hosts static HTML/CSS/JS only and cannot run Next.js API routes (`/api/auth`, `/api/session`, `/api/media`), validate bcrypt passwords, or stream private media. For the complete password-protected experience with private photos, videos, and downloads, use a full-stack host configured as described above.
