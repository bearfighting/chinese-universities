import AdmissionOverview from "@/components/university/admission-overview/admission-overview";
import UniversityDetailAboutSection from "@/components/university/detail/university-detail-about-section";
import UniversityDetailHero from "@/components/university/detail/university-detail-hero";
import type { Locale } from "@/lib/i18n/config";
import type { UniversityAdmissionSummary } from "@/lib/universities/university-admission-summary.types";
import type {
  UniversityAboutSectionData,
  UniversityDetailHeroData,
} from "@/lib/universities/university-detail.types";

type Props = {
  hero: UniversityDetailHeroData;
  about: UniversityAboutSectionData;
  admissionSummary: UniversityAdmissionSummary;
  locale: Locale;
};

export default function UniversityDetailPreview({
  hero,
  about,
  admissionSummary,
  locale,
}: Props) {
  return (
    <main className="flex-1 bg-background">
      <UniversityDetailHero data={hero} locale={locale} />
      <UniversityDetailAboutSection data={about} />
      <AdmissionOverview
        data={admissionSummary}
        locale={locale}
        website={hero.website}
      />
    </main>
  );
}
