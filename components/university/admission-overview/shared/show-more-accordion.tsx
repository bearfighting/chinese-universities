import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";

type Props = {
  value: string;
  label: string;
  children: React.ReactNode;
  onToggle?: () => void;
};

export default function ShowMoreAccordion({
  value,
  label,
  children,
  onToggle,
}: Props) {
  return (
    <Accordion type="single" collapsible className="mt-5">
      <AccordionItem className="border-none" value={value}>
        <AccordionTrigger
          className="py-0 text-sm font-semibold uppercase tracking-[0.14em] text-slate-500 hover:text-slate-700"
          onClick={onToggle}
        >
          {label}
        </AccordionTrigger>
        <AccordionContent className="pt-4">{children}</AccordionContent>
      </AccordionItem>
    </Accordion>
  );
}
