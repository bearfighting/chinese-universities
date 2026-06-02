import { notFound } from "next/navigation";

import UniversityDetailPageContent from "@/components/university/university-detail-page-content";
import { isLocale } from "@/lib/i18n/config";
import { getUniversityDetailPageData } from "@/lib/universities/get-university-detail-page-data";

export const dynamic = "force-dynamic";

export default async function LocalizedUniversityDetailPage({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}) {
  const { locale, slug } = await params;

  if (!isLocale(locale)) {
    notFound();
  }

  const data = await getUniversityDetailPageData(slug, locale);

  return <UniversityDetailPageContent {...data} locale={locale} />;
}
