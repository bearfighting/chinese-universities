import { Card, CardContent } from "@/components/ui/card";
import type { AppDictionary } from "@/lib/i18n/dictionaries";
import type { AdmissionProgramSummary } from "@/lib/universities/university-admission-summary.types";

type Props = {
  dictionary: AppDictionary["universityDetail"]["admissionOverview"];
  programs: AdmissionProgramSummary[];
};

export default function AvailablePrograms({ dictionary, programs }: Props) {
  return (
    <section className="space-y-4">
      <h3 className="text-sm font-semibold uppercase tracking-[0.14em] text-slate-500">
        {dictionary.availablePrograms}
      </h3>
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {programs.map((program) => (
          <Card
            key={program.categoryId}
            className="border-stone-200/80 bg-white/80 shadow-sm shadow-stone-200/40"
          >
            <CardContent className="space-y-2 px-5 py-5">
              <p className="text-base font-semibold text-slate-900">
                {program.name}
              </p>
              <p className="text-sm text-slate-600">
                {program.trackCount} {dictionary.tracks}
              </p>
            </CardContent>
          </Card>
        ))}
      </div>
    </section>
  );
}
