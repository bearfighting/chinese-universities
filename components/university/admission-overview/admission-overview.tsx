import AdmissionOverviewCTA from "@/components/university/admission-overview/admission-overview-cta";
import AdmissionTimeline from "@/components/university/admission-overview/admission-timeline";
import AdmissionTracks from "@/components/university/admission-overview/admission-tracks";
import AvailablePrograms from "@/components/university/admission-overview/available-programs";
import CurrentApplicationStatus from "@/components/university/admission-overview/current-application-status";
import RequirementsSnapshot from "@/components/university/admission-overview/requirements-snapshot";
import { getDictionary } from "@/lib/i18n/dictionaries";
import type { Locale } from "@/lib/i18n/config";
import type { UniversityAdmissionSummary } from "@/lib/universities/university-admission-summary.types";

type Props = {
  data: UniversityAdmissionSummary;
  locale: Locale;
  website: string | null;
};

export default function AdmissionOverview({ data, locale, website }: Props) {
  const copy = getDictionary(locale).universityDetail.admissionOverview;

  if (!data.hasAdmissions) {
    return null;
  }

  return (
    <section className="border-b border-stone-200/80 bg-[linear-gradient(180deg,rgba(248,246,241,0.94),rgba(255,252,247,0.98))]">
      <div className="mx-auto max-w-6xl px-6 py-16 sm:px-10 lg:px-12">
        <div className="space-y-3">
          <h2 className="text-sm font-semibold uppercase tracking-[0.14em] text-slate-500">
            {copy.title}
          </h2>
          <p className="max-w-3xl text-base leading-7 text-slate-700">
            {copy.description}
          </p>
        </div>

        <div className="mt-10 space-y-8">
          {data.hasPrograms ? (
            <AvailablePrograms
              dictionary={copy}
              programs={data.availablePrograms}
            />
          ) : null}

          {data.hasTracks ? (
            <AdmissionTracks dictionary={copy} groups={data.admissionTracks} />
          ) : null}

          {data.hasStatuses ? (
            <CurrentApplicationStatus
              dictionary={copy}
              items={data.currentStatuses}
            />
          ) : null}

          {data.hasTimeline && data.timeline ? (
            <AdmissionTimeline dictionary={copy} timeline={data.timeline} />
          ) : null}

          {data.hasRequirements ? (
            <RequirementsSnapshot
              dictionary={copy}
              requirements={data.requirements}
            />
          ) : null}

          <AdmissionOverviewCTA dictionary={copy} website={website} />
        </div>
      </div>
    </section>
  );
}
