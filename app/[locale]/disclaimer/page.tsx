import { notFound } from "next/navigation";

import StaticInfoPage from "@/components/site/static-info-page";
import { isLocale } from "@/lib/i18n/config";
import { getDictionary } from "@/lib/i18n/dictionaries";

export default async function LocalizedDisclaimerPage({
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
      eyebrow={dictionary.footer.disclaimer}
      title={dictionary.siteInfo.disclaimer.title}
      paragraphs={[...dictionary.siteInfo.disclaimer.paragraphs]}
      backHomeLabel={dictionary.siteInfo.backHome}
    />
  );
}
