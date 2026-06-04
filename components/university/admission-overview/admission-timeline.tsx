"use client";

import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import type { AppDictionary } from "@/lib/i18n/dictionaries";
import type { AdmissionTimelineSummary } from "@/lib/universities/university-admission-summary.types";

type Props = {
  dictionary: AppDictionary["universityDetail"]["admissionOverview"];
  timeline: AdmissionTimelineSummary;
};

export default function AdmissionTimeline({ dictionary, timeline }: Props) {
  const defaultValue = timeline.groups[0]?.cycleId;

  if (!defaultValue) {
    return null;
  }

  return (
    <section className="space-y-4">
      <h3 className="text-sm font-semibold uppercase tracking-[0.14em] text-slate-500">
        {dictionary.admissionTimeline}
      </h3>
      <Tabs className="space-y-4" defaultValue={defaultValue}>
        <TabsList>
          {timeline.groups.map((group) => (
            <TabsTrigger key={group.cycleId} value={group.cycleId}>
              {group.cycleLabel}
            </TabsTrigger>
          ))}
        </TabsList>

        {timeline.groups.map((group) => (
          <TabsContent key={group.cycleId} value={group.cycleId}>
            <div className="rounded-3xl border border-stone-200/80 bg-white/78 px-5 py-5 shadow-sm shadow-stone-200/40">
              <div className="space-y-3">
                {group.items.map((item, index) => (
                  <div
                    key={`${item.cycleId}-${item.title}-${index}`}
                    className="rounded-2xl border border-stone-200/80 bg-white/92 px-4 py-4 shadow-sm shadow-stone-200/20"
                  >
                    <p className="text-base font-semibold text-slate-900">
                      {item.title}
                    </p>
                    {item.dateLabel ? (
                      <p className="mt-2 text-sm font-medium text-slate-600">
                        {item.dateLabel}
                      </p>
                    ) : null}
                    {item.description ? (
                      <p className="mt-2 text-sm leading-6 text-slate-500">
                        {item.description}
                      </p>
                    ) : null}
                  </div>
                ))}
              </div>
            </div>
          </TabsContent>
        ))}
      </Tabs>
    </section>
  );
}
