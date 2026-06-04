import ApplicationDocuments from "@/components/university/admission-overview/application-documents";
import AdmissionTimeline from "@/components/university/admission-overview/admission-timeline";
import RequirementsSnapshot from "@/components/university/admission-overview/requirements-snapshot";
import UsefulLinks from "@/components/university/admission-overview/useful-links";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import type { Locale } from "@/lib/i18n/config";
import type { AppDictionary } from "@/lib/i18n/dictionaries";
import { formatAdmissionCycleLabel } from "@/lib/universities/format-admission-cycle-label";
import type {
  AdmissionApplicationDocumentGroup,
  AdmissionCycleOption,
  AdmissionRequirementGroup,
  AdmissionTimelineGroup,
  AdmissionUsefulLinkGroup,
} from "@/lib/universities/university-admission-summary.types";

type Props = {
  dictionary: AppDictionary["universityDetail"]["admissionOverview"];
  locale: Locale;
  cycles: AdmissionCycleOption[];
  selectedCycleId: string | null;
  onCycleChange: (cycleId: string) => void;
  selectedTimelineGroup: AdmissionTimelineGroup | null;
  selectedRequirementGroup: AdmissionRequirementGroup | null;
  selectedUsefulLinksGroup: AdmissionUsefulLinkGroup | null;
  selectedApplicationDocumentGroup: AdmissionApplicationDocumentGroup | null;
};

export default function AdmissionContentCard({
  dictionary,
  locale,
  cycles,
  selectedCycleId,
  onCycleChange,
  selectedTimelineGroup,
  selectedRequirementGroup,
  selectedUsefulLinksGroup,
  selectedApplicationDocumentGroup,
}: Props) {
  if (
    !selectedTimelineGroup &&
    !selectedRequirementGroup &&
    !selectedUsefulLinksGroup &&
    !selectedApplicationDocumentGroup
  ) {
    return null;
  }

  return (
    <div className="rounded-[2rem] border border-stone-200/80 bg-white/76 px-5 py-5 shadow-[0_20px_50px_-32px_rgba(71,85,105,0.35)] shadow-stone-200/50 backdrop-blur-sm sm:px-6 sm:py-6">
      <div className="space-y-8">
        {cycles.length > 1 ? (
          <Tabs
            value={selectedCycleId ?? undefined}
            onValueChange={onCycleChange}
            className="space-y-0"
          >
            <TabsList>
              {cycles.map((cycle) => (
                <TabsTrigger key={cycle.cycleId} value={cycle.cycleId}>
                  {formatAdmissionCycleLabel(
                    cycle.cycleLabel,
                    cycle.admissionYear,
                  )}
                </TabsTrigger>
              ))}
            </TabsList>
          </Tabs>
        ) : null}

        {selectedTimelineGroup ? (
          <AdmissionTimeline dictionary={dictionary} group={selectedTimelineGroup} />
        ) : null}

        {selectedRequirementGroup ? (
          <div className="border-t border-stone-200/80 pt-8">
            <RequirementsSnapshot
              dictionary={dictionary}
              requirements={selectedRequirementGroup}
            />
          </div>
        ) : null}

        {selectedUsefulLinksGroup ? (
          <div className="border-t border-stone-200/80 pt-8">
            <UsefulLinks dictionary={dictionary} links={selectedUsefulLinksGroup} />
          </div>
        ) : null}

        {selectedApplicationDocumentGroup ? (
          <div className="border-t border-stone-200/80 pt-8">
            <ApplicationDocuments
              dictionary={dictionary}
              documents={selectedApplicationDocumentGroup}
              locale={locale}
            />
          </div>
        ) : null}
      </div>
    </div>
  );
}
