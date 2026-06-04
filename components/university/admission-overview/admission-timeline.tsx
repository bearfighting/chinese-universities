"use client";

import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Badge } from "@/components/ui/badge";
import type { AppDictionary } from "@/lib/i18n/dictionaries";
import type { AdmissionTimelineGroup } from "@/lib/universities/university-admission-summary.types";

type Props = {
  dictionary: AppDictionary["universityDetail"]["admissionOverview"];
  group: AdmissionTimelineGroup;
};

export default function AdmissionTimeline({ dictionary, group }: Props) {
  if (group.items.length === 0) {
    return null;
  }

  return (
    <section className="space-y-4">
      <h3 className="text-sm font-semibold uppercase tracking-[0.14em] text-slate-500">
        {dictionary.admissionTimeline}
      </h3>
      <Accordion type="multiple" className="space-y-3">
        {group.items.map((item, index) => (
          <AccordionItem
            key={`${item.cycleId}-${item.title}-${index}`}
            value={`${item.cycleId}-${item.title}-${index}`}
            className="rounded-2xl border border-stone-200/80 bg-white/92 px-4 shadow-sm shadow-stone-200/20"
          >
            <AccordionTrigger className="py-4 hover:text-slate-900">
              <span className="flex min-w-0 flex-1 items-start gap-3">
                <span className="flex size-8 shrink-0 items-center justify-center rounded-full border border-amber-200/80 bg-amber-50 text-xs font-semibold text-amber-900">
                  {String(index + 1).padStart(2, "0")}
                </span>
                <span className="flex min-w-0 flex-1 flex-col gap-2">
                  <span className="text-base font-semibold text-slate-900">
                    {item.title}
                  </span>
                  {item.dateLabel ? (
                    <Badge
                      variant="outline"
                      className="w-fit border-sky-200/90 bg-sky-50 px-2.5 py-1 text-sky-800"
                    >
                      {item.dateLabel}
                    </Badge>
                  ) : null}
                </span>
              </span>
            </AccordionTrigger>
            {item.description ? (
              <AccordionContent className="pt-0">
                <p className="text-sm leading-6 text-slate-500">
                  {item.description}
                </p>
              </AccordionContent>
            ) : null}
          </AccordionItem>
        ))}
      </Accordion>
    </section>
  );
}
