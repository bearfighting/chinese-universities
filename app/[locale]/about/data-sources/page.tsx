import { notFound } from "next/navigation";

import StaticInfoPage from "@/components/site/static-info-page";
import { getDictionary } from "@/lib/i18n/dictionaries";
import { isLocale } from "@/lib/i18n/config";

export default async function LocalizedDataSourcesPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;

  if (!isLocale(locale)) {
    notFound();
  }

  const dictionary = getDictionary(locale);

  return (
    <StaticInfoPage
      locale={locale}
      eyebrow={dictionary.footer.dataSources}
      title={dictionary.siteInfo.dataSources.title}
      paragraphs={[...dictionary.siteInfo.dataSources.paragraphs]}
      backHomeLabel={dictionary.siteInfo.backHome}
    />
  );
}
