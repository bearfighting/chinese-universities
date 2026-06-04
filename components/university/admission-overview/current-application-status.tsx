import { Badge } from "@/components/ui/badge";
import type { AppDictionary } from "@/lib/i18n/dictionaries";
import { formatAdmissionCycleLabel } from "@/lib/universities/format-admission-cycle-label";
import type { AdmissionStatusSummary } from "@/lib/universities/university-admission-summary.types";

type Props = {
  dictionary: AppDictionary["universityDetail"]["admissionOverview"];
  items: AdmissionStatusSummary[];
};

const statusStyles: Record<
  AdmissionStatusSummary["status"],
  { badge: string; card: string; dot: string }
> = {
  open: {
    badge: "border-emerald-200 bg-emerald-50 text-emerald-800",
    card: "border-emerald-200/80 bg-emerald-50/40",
    dot: "bg-emerald-500",
  },
  upcoming: {
    badge: "border-amber-200 bg-amber-50 text-amber-800",
    card: "border-amber-200/80 bg-amber-50/40",
    dot: "bg-amber-500",
  },
  closed: {
    badge: "border-stone-200 bg-stone-100 text-stone-700",
    card: "border-stone-200/80 bg-stone-50/90",
    dot: "bg-rose-400",
  },
  unknown: {
    badge: "border-stone-200 bg-stone-100 text-stone-700",
    card: "border-stone-200/80 bg-stone-50/90",
    dot: "bg-slate-300",
  },
};

export default function CurrentApplicationStatus({
  dictionary,
  items,
}: Props) {
  const statusLabels: Record<AdmissionStatusSummary["status"], string> = {
    open: dictionary.statusOpen,
    upcoming: dictionary.statusUpcoming,
    closed: dictionary.statusClosed,
    unknown: dictionary.statusUnknown,
  };

  return (
    <section className="space-y-4">
      <h3 className="text-sm font-semibold uppercase tracking-[0.14em] text-slate-500">
        {dictionary.currentStatus}
      </h3>
      <div className="space-y-3">
        {items.map((item) => {
          const style = statusStyles[item.status];

          return (
            <div
              key={item.cycleId}
              className={`rounded-3xl border px-5 py-4 shadow-sm shadow-stone-200/30 ${style.card}`}
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="flex min-w-0 items-start gap-3">
                  <span
                    className={`mt-1.5 h-2.5 w-2.5 shrink-0 rounded-full ${style.dot}`}
                  />
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-slate-900">
                      {formatAdmissionCycleLabel(
                        item.cycleLabel,
                        item.admissionYear,
                      )}
                    </p>
                    <p className="mt-1 text-sm text-slate-600">
                      {item.displayDateText}
                    </p>
                  </div>
                </div>
                <Badge
                  variant="secondary"
                  className={`rounded-full border px-2.5 py-0.5 text-xs font-semibold uppercase ${style.badge}`}
                >
                  {statusLabels[item.status]}
                </Badge>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
