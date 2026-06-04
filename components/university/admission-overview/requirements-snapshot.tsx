"use client";

import { useState } from "react";

import ListItemCard from "@/components/university/admission-overview/shared/list-item-card";
import SectionHeading from "@/components/university/admission-overview/shared/section-heading";
import ShowMoreAccordion from "@/components/university/admission-overview/shared/show-more-accordion";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import type { AppDictionary } from "@/lib/i18n/dictionaries";
import type { AdmissionRequirementSnapshot } from "@/lib/universities/university-admission-summary.types";

type Props = {
  dictionary: AppDictionary["universityDetail"]["admissionOverview"];
  requirements: AdmissionRequirementSnapshot;
};

const DEFAULT_VISIBLE_KEY_REQUIREMENTS = 5;

export default function RequirementsSnapshot({
  dictionary,
  requirements,
}: Props) {
  const [showAllRequirements, setShowAllRequirements] = useState(false);
  const visibleRequirements = requirements.requirements.slice(
    0,
    DEFAULT_VISIBLE_KEY_REQUIREMENTS,
  );
  const hiddenRequirements = requirements.requirements.slice(
    DEFAULT_VISIBLE_KEY_REQUIREMENTS,
  );

  const displayedRequirementCount = showAllRequirements
    ? requirements.requirements.length
    : visibleRequirements.length;

  return (
    <section className="space-y-4">
      <SectionHeading
        title={dictionary.requirementsSnapshot}
        countLabel={`(${displayedRequirementCount}/${requirements.requirements.length})`}
      />
      <div className="space-y-3">
        {visibleRequirements.map((requirement, index) =>
          renderRequirementItem("requirements", requirement, index),
        )}
      </div>

      {hiddenRequirements.length > 0 ? (
        <ShowMoreAccordion
          value="more-requirements"
          label={dictionary.showMoreRequirements}
          onToggle={() => {
            setShowAllRequirements((current) => !current);
          }}
        >
          <div className="space-y-3">
            {hiddenRequirements.map((requirement, index) =>
              renderRequirementItem("more-requirements", requirement, index),
            )}
          </div>
        </ShowMoreAccordion>
      ) : null}
    </section>
  );

  function renderRequirementItem(
    group: string,
    requirement: AdmissionRequirementSnapshot["requirements"][number],
    index: number,
  ) {
    return (
      <TooltipProvider key={`${group}-${requirement.typeSlug}-${index}`}>
        <Tooltip>
          <TooltipTrigger className="w-full text-left transition-colors hover:[&_div]:border-stone-300/90 hover:[&_div]:bg-white/90">
            <ListItemCard
              icon={
                <span className="mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-full border border-emerald-200/80 bg-emerald-50 text-emerald-700">
                  ✓
                </span>
              }
              contentClassName="pt-1"
            >
              <span className="text-sm font-medium text-slate-700">
                {requirement.summary}
              </span>
            </ListItemCard>
          </TooltipTrigger>
          <TooltipContent className="max-w-2xl text-left">
            {requirement.fullText}
          </TooltipContent>
        </Tooltip>
      </TooltipProvider>
    );
  }
}
