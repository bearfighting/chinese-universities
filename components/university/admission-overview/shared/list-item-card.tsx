import { cn } from "@/lib/utils";

type Props = {
  icon: React.ReactNode;
  children: React.ReactNode;
  className?: string;
  contentClassName?: string;
};

export default function ListItemCard({
  icon,
  children,
  className,
  contentClassName,
}: Props) {
  return (
    <div
      className={cn(
        "flex items-start gap-3 rounded-2xl border border-stone-200/70 bg-stone-50/80 px-4 py-3",
        className,
      )}
    >
      {icon}
      <div className={cn("min-w-0 flex-1", contentClassName)}>{children}</div>
    </div>
  );
}
