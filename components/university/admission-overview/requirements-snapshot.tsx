import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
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

export default function RequirementsSnapshot({
  dictionary,
  requirements,
}: Props) {
  const hasGeneralRequirements = requirements.generalRequirements.length > 0;

  return (
    <section className="space-y-4">
      <h3 className="text-sm font-semibold uppercase tracking-[0.14em] text-slate-500">
        {dictionary.requirementsSnapshot}
      </h3>
      <div className="rounded-3xl border border-stone-200/80 bg-white/80 px-5 py-5 shadow-sm shadow-stone-200/40">
        <p className="text-base font-semibold text-slate-900">
          {dictionary.keyRequirements}
        </p>
        <div className="mt-4 space-y-3">
          {requirements.keyRequirements.map((requirement, index) => (
            <TooltipProvider key={`key-${requirement.typeSlug}-${index}`}>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <button
                      className="flex w-full items-start gap-3 rounded-2xl border border-stone-200/70 bg-stone-50/80 px-3 py-3 text-left transition-colors hover:border-stone-300/90 hover:bg-white/90"
                      type="button"
                    >
                      <span className="mt-0.5 text-sm font-semibold text-emerald-700">
                        ✓
                      </span>
                      <p className="text-sm text-slate-700">
                        {requirement.summary}
                      </p>
                    </button>
                  </TooltipTrigger>
                  <TooltipContent className="max-w-2xl text-left">
                    {requirement.fullText}
                </TooltipContent>
              </Tooltip>
            </TooltipProvider>
          ))}
        </div>

        {hasGeneralRequirements ? (
          <Accordion type="single" collapsible className="mt-5">
            <AccordionItem className="border-none" value="general-requirements">
              <AccordionTrigger className="py-0 text-sm font-semibold uppercase tracking-[0.14em] text-slate-500 hover:text-slate-700">
                {dictionary.showGeneralRequirements}
              </AccordionTrigger>
              <AccordionContent className="pt-4">
                <div className="space-y-3">
                  <p className="text-base font-semibold text-slate-900">
                    {dictionary.generalRequirements}
                  </p>
                  {requirements.generalRequirements.map((requirement, index) => (
                    <TooltipProvider
                      key={`general-${requirement.typeSlug}-${index}`}
                    >
                      <Tooltip>
                        <TooltipTrigger asChild>
                          <button
                            className="flex w-full items-start gap-3 rounded-2xl border border-stone-200/70 bg-stone-50/80 px-3 py-3 text-left transition-colors hover:border-stone-300/90 hover:bg-white/90"
                            type="button"
                          >
                            <span className="mt-0.5 text-sm font-semibold text-slate-500">
                              ✓
                            </span>
                            <p className="text-sm text-slate-700">
                              {requirement.summary}
                            </p>
                          </button>
                        </TooltipTrigger>
                        <TooltipContent className="max-w-2xl text-left">
                          {requirement.fullText}
                        </TooltipContent>
                      </Tooltip>
                    </TooltipProvider>
                  ))}
                </div>
              </AccordionContent>
            </AccordionItem>
          </Accordion>
        ) : null}
      </div>
    </section>
  );
}
