import Image from "next/image";

import {
  getUniversityHeroImagePath,
  getUniversityLogoPath,
} from "@/components/university/detail/university-detail-hero.utils";
import type { AppDictionary } from "@/lib/i18n/dictionaries";
import type { UniversityDetailHeroData } from "@/lib/universities/university-detail.types";

type Props = {
  data: UniversityDetailHeroData;
  dictionary: AppDictionary["universityDetail"]["hero"];
};

export default function UniversityDetailHeroMedia({ data, dictionary }: Props) {
  const heroImagePath = getUniversityHeroImagePath(data.slug);

  return (
    <div className="overflow-hidden rounded-[2rem] border border-stone-200/80 bg-white/70 shadow-[0_24px_70px_-30px_rgba(71,85,105,0.45)] backdrop-blur-sm">
      {heroImagePath ? (
        <div className="relative h-72">
          <Image
            src={heroImagePath}
            alt={`${data.englishName} campus view`}
            fill
            priority
            sizes="(max-width: 1024px) 100vw, 28rem"
            className="object-cover"
          />
          <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(255,255,255,0.08),rgba(15,23,42,0.1)_58%,rgba(15,23,42,0.5))]" />
          <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-4 p-5">
            <div>
              <p className="text-sm font-medium text-white/76">
                {dictionary.campusView}
              </p>
              <p className="mt-1 text-lg font-semibold text-white">{data.city}</p>
            </div>
          </div>
        </div>
      ) : (
        <div className="flex h-72 items-center justify-center bg-[radial-gradient(circle_at_center,rgba(251,191,36,0.18),transparent_58%),linear-gradient(135deg,rgba(255,255,255,0.75),rgba(241,245,249,0.92))] p-6">
          <Image
            src={getUniversityLogoPath(data.slug)}
            alt={`${data.englishName} logo`}
            width={240}
            height={120}
            className="h-20 w-auto object-contain opacity-95"
          />
        </div>
      )}
    </div>
  );
}
