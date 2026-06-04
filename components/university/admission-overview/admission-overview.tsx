"use client";

import AdmissionContentCard from "@/components/university/admission-overview/admission-content-card";
import AdmissionTracks from "@/components/university/admission-overview/admission-tracks";
import AdmissionYearTabs from "@/components/university/admission-overview/admission-year-tabs";
import CurrentApplicationStatus from "@/components/university/admission-overview/current-application-status";
import { useAdmissionOverviewSelection } from "@/components/university/admission-overview/use-admission-overview-selection";
import { getDictionary } from "@/lib/i18n/dictionaries";
import type { Locale } from "@/lib/i18n/config";
import type { UniversityAdmissionSummary } from "@/lib/universities/university-admission-summary.types";

type Props = {
  data: UniversityAdmissionSummary;
  locale: Locale;
};

export default function AdmissionOverview({ data, locale }: Props) {
  const copy = getDictionary(locale).universityDetail.admissionOverview;
  const {
    selectedYear,
    setSelectedYear,
    visibleYears,
    hiddenYears,
    cyclesForSelectedYear,
    selectedCycleId,
    setRequestedCycleId,
    filteredTracks,
    filteredStatuses,
    selectedTimelineGroup,
    selectedRequirementGroup,
    selectedApplicationDocumentGroup,
    selectedUsefulLinksGroup,
  } = useAdmissionOverviewSelection(data);

  if (!data.hasAdmissions) {
    return null;
  }

  return (
    <section className="border-b border-stone-200/80 bg-[linear-gradient(180deg,rgba(248,246,241,0.94),rgba(255,252,247,0.98))]">
      <div className="mx-auto max-w-6xl px-6 py-16 sm:px-10 lg:px-12">
        <div className="space-y-8">
          {data.admissionYears.length > 0 ? (
            <AdmissionYearTabs
              dictionary={copy}
              selectedYear={selectedYear}
              visibleYears={visibleYears}
              hiddenYears={hiddenYears}
              onYearChange={setSelectedYear}
            />
          ) : null}

          {filteredTracks.length > 0 ? (
            <AdmissionTracks dictionary={copy} groups={filteredTracks} />
          ) : null}

          {filteredStatuses.length > 0 ? (
            <CurrentApplicationStatus
              dictionary={copy}
              items={filteredStatuses}
            />
          ) : null}

          <AdmissionContentCard
            dictionary={copy}
            locale={locale}
            cycles={cyclesForSelectedYear}
            selectedCycleId={selectedCycleId}
            onCycleChange={setRequestedCycleId}
            selectedTimelineGroup={selectedTimelineGroup}
            selectedRequirementGroup={selectedRequirementGroup}
            selectedUsefulLinksGroup={selectedUsefulLinksGroup}
            selectedApplicationDocumentGroup={selectedApplicationDocumentGroup}
          />
        </div>
      </div>
    </section>
  );
}
