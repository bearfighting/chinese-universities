import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import type { AppDictionary } from "@/lib/i18n/dictionaries";

type Props = {
  dictionary: AppDictionary["universityDetail"]["admissionOverview"];
  selectedYear: number | null;
  visibleYears: number[];
  hiddenYears: number[];
  onYearChange: (year: number) => void;
};

export default function AdmissionYearTabs({
  dictionary,
  selectedYear,
  visibleYears,
  hiddenYears,
  onYearChange,
}: Props) {
  if (visibleYears.length === 0) {
    return null;
  }

  return (
    <section className="space-y-4">
      <h3 className="text-sm font-semibold uppercase tracking-[0.14em] text-slate-500">
        {dictionary.admissionYears}
      </h3>
      <Tabs
        value={selectedYear !== null ? String(selectedYear) : undefined}
        onValueChange={(value) => onYearChange(Number(value))}
        className="space-y-0"
      >
        <TabsList>
          {visibleYears.map((year) => (
            <TabsTrigger key={year} value={String(year)}>
              {year}
            </TabsTrigger>
          ))}
        </TabsList>
      </Tabs>
      {hiddenYears.length > 0 ? (
        <Accordion type="single" collapsible>
          <AccordionItem className="border-none" value="older-years">
            <AccordionTrigger className="py-0 text-sm font-semibold uppercase tracking-[0.14em] text-slate-500 hover:text-slate-700">
              {dictionary.showMoreYears}
            </AccordionTrigger>
            <AccordionContent className="pt-4">
              <Tabs
                value={selectedYear !== null ? String(selectedYear) : undefined}
                onValueChange={(value) => onYearChange(Number(value))}
                className="space-y-0"
              >
                <TabsList>
                  {hiddenYears.map((year) => (
                    <TabsTrigger key={year} value={String(year)}>
                      {year}
                    </TabsTrigger>
                  ))}
                </TabsList>
              </Tabs>
            </AccordionContent>
          </AccordionItem>
        </Accordion>
      ) : null}
    </section>
  );
}
