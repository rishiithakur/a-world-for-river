# Complete Architecture: GitHub Pages + Private Google Drive

## 1. Final Architecture Overview
- **Website Hosting (Static UI Only):** GitHub Pages (`https://rishiithakur.github.io/a-world-for-river/`), deployed automatically on push to `main` via `.github/workflows/deploy-pages.yml` using pure Node.js (`next build` static export). No Vercel, Render, Railway, or third-party app hosts are required.
- **Source Repository Privacy:** `https://github.com/rishiithakur/a-world-for-river` stores source code, typography, animations, and personal messages only — **zero** personal photographs/videos, `.env` secrets, Google Drive folder IDs, file IDs, or local `.py`/`.bat` scripts.
- **Primary Media Storage:** Your 5 TB Google Drive account containing the master folder `A WORLD FOR RIVER`.

---

## 2. GitHub Pages Entrance Notice & Private Media Security
- On **GitHub Pages** (`NEXT_PUBLIC_STATIC_PREVIEW=true`), static hosting has no server runtime. The client-side SHA-256 check (`NEXT_PUBLIC_ENTRANCE_KEY_SHA256`, default compiled digest for the shared gift entrance code with zero plaintext stored in the repository) acts **strictly as an interactive front-door UX gate**, NOT server-grade access control or encryption for private media.
- Never place personal photos/videos, `.env` secrets, Google Drive folder IDs, or private URLs in the public GitHub repository.
- Real protection of private photos and videos relies on:
  1. Keeping `A WORLD FOR RIVER` on Google Drive **Restricted** ("Only people with access can open") so only River's authorized Google account can fetch Drive blobs via Google OAuth 2.0 (`NEXT_PUBLIC_GOOGLE_CLIENT_ID`), **or**
  2. Attaching your local `A WORLD FOR RIVER` / `private-media` backup folder directly in the browser via **Select Local Folder** (stays 100% on-device in RAM), **or**
  3. Running the Next.js server backend locally (`npm run build && npm start` with `STORAGE_PROVIDER=local` or `STORAGE_PROVIDER=hybrid`) where `/api/auth` verifies `ACCESS_PASSWORD_HASH` via `bcrypt` (`HttpOnly` JWT cookies) and `/api/media` streams private assets (checking Google Drive first and falling back to local backup if files are still uploading).

1. **Restrict Google Drive Sharing:**
   - Set `A WORLD FOR RIVER` on Google Drive to **Restricted** ("Only people with access can open") and share Viewer access **exclusively** with River's Google email address and your own. Never set it to "Anyone with the link".
2. **Optional Browser Google OAuth 2.0 (Google Identity Services):**
   - Create an **OAuth 2.0 Web Client ID** in Google Cloud Console with Authorized JavaScript origin `https://rishiithakur.github.io` and scope `https://www.googleapis.com/auth/drive.readonly`.
   - Save that Client ID as a GitHub Repository **Variable** named `NEXT_PUBLIC_GOOGLE_CLIENT_ID` (GitHub Repo → Settings → Secrets and variables → Actions → Variables). Notice Web Client IDs are public OAuth identifiers, not secret keys, and cannot bypass Google Drive ACL checks.
   - When River clicks **Sign In for Photos** on GitHub Pages, Google issues a read-only token strictly inside her browser session in RAM only if her Google account actually holds Drive permission.
   - [browser-gdrive.ts](lib/storage/browser-gdrive.ts) automatically discovers `A WORLD FOR RIVER`, reads `09-Web-Optimized-Cache` (lightweight WebPs + H.264/AAC MP4s), and loads photos/videos directly in-memory without exposing Drive URLs in GitHub.
3. **Fallback / Local Authenticated Server Mode:**
   - While running locally with Node (`npm run build && npm start`), the repository also preserves full `bcrypt` + `HttpOnly` JWT authentication and byte-range streaming via `/api/auth` and `/api/media`.
