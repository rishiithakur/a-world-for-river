# Complete Architecture: GitHub Pages + Private Google Drive

## 1. Final Architecture Overview
- **Website Hosting (Static UI Only):** GitHub Pages (`https://rishiithakur.github.io/a-world-for-river/`), deployed automatically on push to `main` via `.github/workflows/deploy-pages.yml` using pure Node.js (`next build` static export). No Vercel, Render, Railway, or third-party app hosts are required.
- **Source Repository Privacy:** `https://github.com/rishiithakur/a-world-for-river` stores source code, typography, animations, and personal messages only — **zero** personal photographs/videos, `.env` secrets, Google Drive folder IDs, file IDs, or local `.py`/`.bat` scripts.
- **Primary Media Storage:** Your 5 TB Google Drive account containing the master folder `A WORLD FOR RIVER`.

---

## 2. How Private Media Playback Works Without Exposing Personal Files
Because GitHub Pages serves static files only, it cannot hold server secrets or verify `bcrypt` passwords with `HttpOnly` cookies. To keep all personal photos and videos **Restricted** on Google Drive while still enabling playback on GitHub Pages:

1. **Restrict Google Drive Sharing:**
   - Set `A WORLD FOR RIVER` on Google Drive to **Restricted** ("Only people with access can open") and share Viewer access **exclusively** with River's Google email address and your own. Never set it to "Anyone with the link".
2. **Optional Browser Google OAuth 2.0 (Google Identity Services):**
   - Create an **OAuth 2.0 Web Client ID** in Google Cloud Console with Authorized JavaScript origin `https://rishiithakur.github.io` and scope `https://www.googleapis.com/auth/drive.readonly`.
   - Save that Client ID as a GitHub Repository **Variable** named `NEXT_PUBLIC_GOOGLE_CLIENT_ID` (GitHub Repo → Settings → Secrets and variables → Actions → Variables). Notice Web Client IDs are public OAuth identifiers, not secret keys, and cannot bypass Google Drive ACL checks.
   - When River clicks **Sign In for Photos** on GitHub Pages, Google issues a read-only token strictly inside her browser session in RAM only if her Google account actually holds Drive permission.
   - [browser-gdrive.ts](lib/storage/browser-gdrive.ts) automatically discovers `A WORLD FOR RIVER`, reads `09-Web-Optimized-Cache` (lightweight WebPs + H.264/AAC MP4s), and loads photos/videos directly in-memory without exposing Drive URLs in GitHub.
3. **Fallback / Local Authenticated Server Mode:**
   - While running locally with Node (`npm run build && npm start`), the repository also preserves full `bcrypt` + `HttpOnly` JWT authentication and byte-range streaming via `/api/auth` and `/api/media`.
