import { cn } from "@/lib/utils";

type Props = {
  title: string;
  countLabel?: string | null;
  className?: string;
};

export default function SectionHeading({
  title,
  countLabel,
  className,
}: Props) {
  return (
    <h3
      className={cn(
        "text-sm font-semibold uppercase tracking-[0.14em] text-slate-500",
        className,
      )}
    >
      {title}
      {countLabel ? ` ${countLabel}` : null}
    </h3>
  );
}
