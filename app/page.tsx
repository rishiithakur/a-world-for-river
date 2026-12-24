import { Experience } from "@/components/shared/Experience";

export default function HomePage() {
  if (process.env.NEXT_PUBLIC_STATIC_PREVIEW === "true") {
    return <Experience />;
  }
  // In server-protected mode, middleware blocks `/` and reveals the site only
  // on the configured secret slug.
  return null;
}
