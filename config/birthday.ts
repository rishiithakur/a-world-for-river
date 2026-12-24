/**
 * Non-secret site configuration. Credentials, password hashes, and private
 * storage tokens live strictly in server-side environment variables.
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
  siteTitle: "RIVER — A WORLD MADE FOR YOU",
  siteSubtitle: "A Birthday & Memory Collection Written for River",
  localDevSlug: "river-universe",
  session: {
    cookieName: "river_session",
    maxAgeSeconds: 60 * 60 * 6 // 6 hours
  },
  rateLimit: {
    maxAttempts: 5,
    windowSeconds: 60 * 10
  }
};
