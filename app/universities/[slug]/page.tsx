import { redirect } from "next/navigation";

import { defaultLocale, localizeHref } from "@/lib/i18n/config";

export default async function UniversityDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;

  redirect(localizeHref(defaultLocale, `/universities/${slug}`));
}
