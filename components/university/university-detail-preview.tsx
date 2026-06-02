import UniversityDetailHero from "@/components/university/detail/university-detail-hero";
import type { Locale } from "@/lib/i18n/config";
import type { UniversityDetailHeroData } from "@/lib/universities/get-university-detail-page-data";

type Props = {
  hero: UniversityDetailHeroData;
  locale: Locale;
};

export default function UniversityDetailPreview({
  hero,
  locale,
}: Props) {
  return (
    <main className="flex-1 bg-background">
      <UniversityDetailHero data={hero} locale={locale} />
    </main>
  );
}
