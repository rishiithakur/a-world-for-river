import { Experience } from "@/components/shared/Experience";

// The slug itself was already validated by middleware.ts against ACCESS_SLUG.
// This page just renders the client-side experience shell.
export default function SecretPage() {
  return <Experience />;
}
