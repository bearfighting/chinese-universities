import { notFound } from "next/navigation";

import StaticInfoPage from "@/components/site/static-info-page";
import { isLocale } from "@/lib/i18n/config";
import { getDictionary } from "@/lib/i18n/dictionaries";

export default async function LocalizedContactPage({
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
      eyebrow={dictionary.footer.contactUs}
      title={dictionary.siteInfo.contact.title}
      paragraphs={[...dictionary.siteInfo.contact.paragraphs]}
      backHomeLabel={dictionary.siteInfo.backHome}
    />
  );
}
