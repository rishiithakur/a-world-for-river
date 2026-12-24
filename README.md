# River — Her Little Universe

A private, password-protected cinematic birthday site. Nine scenes, built with Next.js (App
Router) + TypeScript + Tailwind + Framer Motion.

## What's implemented

- **All 9 scenes**, wired together with progressive memory reveals (`components/shared/Experience.tsx`):
  - Secret entrance door (`SecretDoor`), birthday universe reveal (`UniverseReveal`), birthdate + childhood memory reveal (`TheBeginning`), progressive heart-shaped photo composition (`HeartMemories`), growing-up & special cinematic gallery with Polaroid frames, staggered masonry, and full-screen lightbox (`JourneyTimeline` + `PhotoLightbox`), interests (`InterestGrid`), love letter (`LoveLetter`), heartbeat pulse -> grand heart mosaic reveal (`HeartbeatReveal`), and finale (`Finale`).
- **Curated media pipeline (`scripts/`)**:
  - `scripts/scan-media.py`: recursive discovery across JPG/JPEG/PNG/WEBP/TIFF (and HEIC if `pillow-heif` is installed), cryptographic SHA-256 hashing, perceptual hashing (pHash/dHash), Laplacian sharpness, and structural analysis.
  - `scripts/deduplicate-media.py`: exact duplicate removal, content-based composite collage filtering, perceptual/similarity clustering, quality ranking, plus generation of `MEDIA_AUDIT_REPORT.md` and `DUPLICATE_REVIEW.csv`.
  - `scripts/optimize-media.py`: preserves originals in `private-media/original/`, builds responsive WebP tiers (`thumb`, `medium`, `full`) without upscaling, populates category folders (`childhood`, `growing-up`, `recent`, `special`, `final-collage`), generates `private-media/media-manifest.json` + `config/generated-photos.ts`, and supports `--restore` and `--verify`.
- **Authenticated photo delivery (`app/api/media/route.ts`)**:
  - No private photograph lives under `/public` or is exposed by filesystem path.
  - Valid signed session JWT cookie (`river_session`) + manifest key check required for every request, supporting progressive `thumb` -> `medium` / `full` / `original` variants.
- **Security**:
  - Secret-URL slug gating via `middleware.ts`, bcrypt password verification, rate limiting on login attempts, CSP + security headers, `noindex`/`robots.txt`.

## Windows Quick Launch (`start.bat` / `stop.bat`)

### 1. First-time environment setup (`.env.local`)

Copy `.env.example` to `.env.local` in the project root (`river-birthday/.env.local`):

```powershell
Copy-Item .env.example .env.local
```

Generate your password hash and configure `.env.local`:

```powershell
npm run hash-password -- "your-secret-birthday-password"
```

Fill in `.env.local`:
- `ACCESS_SLUG`: unguessable URL path (e.g. `for-river-only`) — defaults to `river-universe` in local dev if unset.
- `ACCESS_PASSWORD_HASH`: the `$2a$12$...` bcrypt hash printed above.
- `SESSION_SECRET`: a random 32+ character secret string.

> Never commit `.env.local` or hardcode passwords/secrets in batch files or source files.

### 2. Launch the website

Double-click **`start.bat`** (or run `start.bat` from Command Prompt / PowerShell inside `river-birthday`).

`start.bat` automatically:
1. Detects the project directory.
2. Verifies Python 3, Node.js, and npm are available.
3. Installs `node_modules` via `npm install` if missing.
4. Runs `python scripts/optimize-media.py --restore` and `--verify` to ensure all curated optimized media and manifests are intact.
5. Starts the app using the script configured in `package.json` (`npm run dev`).
6. Opens `http://localhost:3000/<ACCESS_SLUG>` in your default browser once the server is listening.
7. Keeps the terminal open so any logs or errors remain visible.

### 3. Stop the website

Double-click **`stop.bat`** (or press `Ctrl+C` in the `start.bat` terminal window).

`stop.bat` stops only the tracked server process started by `start.bat` (via `.river-server.pid` / verified project-scoped listener on port `3000`) and leaves unrelated Node.js processes untouched.

## Manual Media Pipeline Commands

To re-scan source media, regenerate audit reports, or rebuild/restore derivatives:

```powershell
python scripts/scan-media.py --source ".."
python scripts/deduplicate-media.py
python scripts/optimize-media.py
```

To verify or restore missing optimized files from approved sources:

```powershell
python scripts/optimize-media.py --verify
python scripts/optimize-media.py --restore
```

## Optional Audio

Add your own royalty-free tracks to:
- `public/audio/entrance-theme.mp3`
- `public/audio/heartbeat.mp3`
