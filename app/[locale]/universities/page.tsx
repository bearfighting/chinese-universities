import { notFound } from "next/navigation";

import UniversitiesPageContent from "@/components/university/universities-page-content";
import { isLocale } from "@/lib/i18n/config";
import { getDictionary } from "@/lib/i18n/dictionaries";

export const dynamic = "force-dynamic";

export default async function LocalizedUniversitiesPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ group?: string | string[] }>;
}) {
  const { locale } = await params;
  const { group } = await searchParams;

  if (!isLocale(locale)) {
    notFound();
  }

  const initialOpenGroup = Array.isArray(group) ? group[0] : group;

  return (
    <UniversitiesPageContent
      locale={locale}
      dictionary={getDictionary(locale)}
      initialOpenGroup={initialOpenGroup}
    />
  );
}
