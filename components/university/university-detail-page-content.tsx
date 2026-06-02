import UniversityDetailPreview from "@/components/university/university-detail-preview";
import type { Locale } from "@/lib/i18n/config";
import type { UniversityDetailPageData } from "@/lib/universities/get-university-detail-page-data";

type Props = UniversityDetailPageData & {
  locale: Locale;
};

export default function UniversityDetailPageContent({
  hero,
  locale,
}: Props) {
  return <UniversityDetailPreview hero={hero} locale={locale} />;
}
