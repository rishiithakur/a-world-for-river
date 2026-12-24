# private-media

Put River's actual photo files here for local development, named to match
the `imageKey` in `config/photos.ts` (e.g. `river-001.jpg`).

This entire directory (except this README) is git-ignored — nothing in here
will ever be committed or pushed to GitHub, and Next.js never serves it
statically. The only way a file leaves this folder is through
`app/api/media/route.ts`, which requires a valid, authenticated session
cookie and a key that exists in the photo manifest.

**For production**, do not rely on this folder — deploy with
`STORAGE_PROVIDER` pointed at real object storage (S3, R2, Supabase
Storage, etc.) and implement that adapter in `lib/storage/`. Keep the
`MediaStorageAdapter` interface so the rest of the app doesn't change.
