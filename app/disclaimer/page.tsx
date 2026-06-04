import { redirect } from "next/navigation";

import { defaultLocale, localizeHref } from "@/lib/i18n/config";

export default function DisclaimerRedirectPage() {
  redirect(localizeHref(defaultLocale, "/disclaimer"));
}
