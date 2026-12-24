/** @type {import('next').NextConfig} */
const isProd = process.env.NODE_ENV === "production";
const isStaticPreview = process.env.NEXT_PUBLIC_STATIC_PREVIEW === "true";
const basePath = (process.env.NEXT_PUBLIC_BASE_PATH || "").trim().replace(/\/+$/, "");
const apiUrl = (process.env.NEXT_PUBLIC_API_BASE_URL || "").trim().replace(/\/+$/, "");
let apiOrigin = "";
try {
  if (apiUrl) apiOrigin = new URL(apiUrl).origin;
} catch {
  apiOrigin = "";
}

const nextConfig = {
  reactStrictMode: true,
  ...(isStaticPreview
    ? {
        output: "export",
        trailingSlash: true,
        ...(basePath ? { basePath } : {})
      }
    : {}),
  images: {
    ...(isStaticPreview ? { unoptimized: true } : {}),
    // Private photos are delivered exclusively via session-authenticated /api/media.
    remotePatterns: []
  },
  ...(!isStaticPreview
    ? {
        async headers() {
          const mediaSrc = `'self' blob:${apiOrigin ? ` ${apiOrigin}` : ""}`;
          const imgSrc = `'self' data: blob:${apiOrigin ? ` ${apiOrigin}` : ""}`;
          const connectSrc = `'self'${apiOrigin ? ` ${apiOrigin}` : ""}`;
          return [
            {
              source: "/:path*",
              headers: [
                { key: "X-Frame-Options", value: "DENY" },
                { key: "X-Content-Type-Options", value: "nosniff" },
                { key: "Referrer-Policy", value: "no-referrer" },
                {
                  key: "Content-Security-Policy",
                  value: `default-src 'self'; img-src ${imgSrc}; media-src ${mediaSrc}; script-src 'self' 'unsafe-inline'${
                    isProd ? "" : " 'unsafe-eval'"
                  }; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src 'self' https://fonts.gstatic.com; connect-src ${connectSrc};`
                }
              ]
            },
            {
              source: "/((?!api).*)",
              headers: [{ key: "X-Robots-Tag", value: "noindex, nofollow, noarchive" }]
            }
          ];
        }
      }
    : {})
};

module.exports = nextConfig;
