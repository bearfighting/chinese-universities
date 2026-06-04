import UniversityDetailPreview from "@/components/university/university-detail-preview";
import type { Locale } from "@/lib/i18n/config";
import type { UniversityDetailPageData } from "@/lib/universities/university-detail.types";

type Props = UniversityDetailPageData & {
  locale: Locale;
};

export default function UniversityDetailPageContent({
  hero,
  about,
  admissionSummary,
  locale,
}: Props) {
  return (
    <UniversityDetailPreview
      hero={hero}
      about={about}
      admissionSummary={admissionSummary}
      locale={locale}
    />
  );
}
