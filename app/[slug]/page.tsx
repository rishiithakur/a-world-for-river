import { birthdayConfig } from "@/config/birthday";
import { Experience } from "@/components/shared/Experience";

export function generateStaticParams() {
  return [{ slug: process.env.ACCESS_SLUG ?? birthdayConfig.localDevSlug }];
}

export default function SecretBirthdayPage() {
  return <Experience />;
}
