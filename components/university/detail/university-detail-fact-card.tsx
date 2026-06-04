type Props = {
  label: string;
  value: string;
  emphasized?: boolean;
};

export default function UniversityDetailFactCard({
  label,
  value,
  emphasized = false,
}: Props) {
  return (
    <div className="rounded-3xl border border-stone-200/80 bg-white/72 px-4 py-4 shadow-sm shadow-stone-200/40 transition-all duration-200 hover:-translate-y-0.5 hover:border-amber-200 hover:bg-white">
      <p className="text-xs uppercase tracking-[0.2em] text-slate-500">
        {label}
      </p>
      <p
        className={
          emphasized
            ? "mt-2 text-base font-semibold leading-6 text-slate-950"
            : "mt-2 text-sm font-medium leading-6 text-slate-900"
        }
      >
        {value}
      </p>
    </div>
  );
}
