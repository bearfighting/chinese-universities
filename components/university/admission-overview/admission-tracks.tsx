import type { AppDictionary } from "@/lib/i18n/dictionaries";
import {
  formatAdmissionCycleLabel,
  formatAdmissionIntakeLabel,
} from "@/lib/universities/format-admission-cycle-label";
import type { AdmissionTrackGroup } from "@/lib/universities/university-admission-summary.types";

type Props = {
  dictionary: AppDictionary["universityDetail"]["admissionOverview"];
  groups: AdmissionTrackGroup[];
};

export default function AdmissionTracks({ dictionary, groups }: Props) {
  return (
    <section className="space-y-4">
      <h3 className="text-sm font-semibold uppercase tracking-[0.14em] text-slate-500">
        {dictionary.admissionTracks}
      </h3>
      <div className="space-y-4">
        {groups.map((group) => (
          <div
            key={group.categoryId}
            className="overflow-hidden rounded-3xl border border-stone-200/80 bg-white/78 shadow-sm shadow-stone-200/40"
          >
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-stone-200/80 bg-stone-50/65 px-5 py-4">
              <p className="text-base font-semibold text-slate-900">
                {group.categoryName}
              </p>
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-slate-500">
                {group.cycles.length} {dictionary.tracks}
              </p>
            </div>
            <div className="divide-y divide-stone-200/70">
              {group.cycles.map((cycle) => (
                <div
                  key={cycle.cycleId}
                  className="grid gap-2 px-5 py-4 sm:grid-cols-[minmax(0,1fr)_8rem] sm:items-center"
                >
                  <p className="text-sm font-medium text-slate-800">
                    {formatAdmissionCycleLabel(
                      cycle.cycleLabel,
                      cycle.admissionYear,
                    )}
                  </p>
                  {formatAdmissionIntakeLabel(cycle.intakeTerm) ? (
                    <p className="text-sm text-slate-500 sm:text-right">
                      {formatAdmissionIntakeLabel(cycle.intakeTerm)}
                    </p>
                  ) : null}
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
