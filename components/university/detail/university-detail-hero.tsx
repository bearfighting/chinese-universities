import UniversityDetailHeroMain from "@/components/university/detail/university-detail-hero-main";
import UniversityDetailHeroSidebar from "@/components/university/detail/university-detail-hero-sidebar";
import type { Locale } from "@/lib/i18n/config";
import { getDictionary } from "@/lib/i18n/dictionaries";
import type { UniversityDetailHeroData } from "@/lib/universities/university-detail.types";

type Props = {
  data: UniversityDetailHeroData;
  locale: Locale;
};

export default function UniversityDetailHero({ data, locale }: Props) {
  const copy = getDictionary(locale).universityDetail.hero;

  return (
    <section className="relative overflow-hidden border-b border-stone-200/80 bg-[linear-gradient(180deg,#fcfaf5_0%,#f6efe4_48%,#eef4f2_100%)] text-slate-900">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_left,rgba(234,179,8,0.16),transparent_30%),radial-gradient(circle_at_82%_18%,rgba(14,165,233,0.14),transparent_24%),radial-gradient(circle_at_bottom_right,rgba(15,118,110,0.12),transparent_28%)]" />
      <div className="absolute left-[-8%] top-12 h-56 w-56 rounded-full bg-amber-200/30 blur-3xl" />
      <div className="absolute right-[-6%] top-24 h-72 w-72 rounded-full bg-sky-200/30 blur-3xl" />
      <div className="absolute bottom-[-5rem] left-1/3 h-48 w-48 rounded-full bg-teal-200/25 blur-3xl" />

      <div className="relative mx-auto flex w-full max-w-6xl flex-col gap-10 px-6 py-14 sm:px-10 lg:px-12">
        <div className="grid gap-8 lg:grid-cols-[minmax(0,1.08fr)_minmax(21rem,0.92fr)] lg:items-start">
          <UniversityDetailHeroMain
            data={data}
            locale={locale}
            dictionary={copy}
          />
          <UniversityDetailHeroSidebar
            data={data}
            locale={locale}
            dictionary={copy}
          />
        </div>
      </div>
    </section>
  );
}
