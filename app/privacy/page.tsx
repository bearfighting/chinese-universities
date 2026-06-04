import { redirect } from "next/navigation";

import { defaultLocale, localizeHref } from "@/lib/i18n/config";

export default function PrivacyRedirectPage() {
  redirect(localizeHref(defaultLocale, "/privacy"));
}
