/**
 * Non-secret site configuration. Nothing here is a credential — the password
 * hash and session secret live only in environment variables (see lib/auth).
 */
export const birthdayConfig = {
  recipientName: "River",
  recipientRealName: "Irmak",
  creatorName: "Rishii",
  birthDate: {
    day: 25,
    month: "DECEMBER",
    monthNumber: 12,
    year: 2001
  },
  siteTitle: "RIVER — AN UNIVERSE MADE FOR YOU",
  siteSubtitle: "Enchanted Rose Garden — A Love Story Written for River",
  // The secret slug is also env-driven in production (ACCESS_SLUG); this is
  // just the local-dev default so `npm run dev` works out of the box.
  localDevSlug: "river-universe",
  music: {
    // Drop your own MP3 at public/audio/entrance-theme.mp3 or point to an external HTTPS audio URL
    entranceTrack: process.env.NEXT_PUBLIC_ENTRANCE_AUDIO_URL ?? "/audio/entrance-theme.mp3",
    heartbeatTrack: "/audio/heartbeat.mp3"
  },
  session: {
    cookieName: "river_session",
    maxAgeSeconds: 60 * 60 * 6 // 6 hours
  },
  rateLimit: {
    maxAttempts: 5,
    windowSeconds: 60 * 10
  }
};
