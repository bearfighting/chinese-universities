import { Button } from "@/components/ui/button";
import type { AppDictionary } from "@/lib/i18n/dictionaries";

type Props = {
  dictionary: AppDictionary["universityDetail"]["admissionOverview"];
  website: string | null;
  applicationUrl: string | null;
};

export default function AdmissionOverviewCTA({
  dictionary,
  website,
  applicationUrl,
}: Props) {
  return (
    <div className="flex flex-col gap-3 border-t border-stone-200/80 pt-6 sm:flex-row">
      <Button
        disabled
        className="rounded-full bg-slate-900 text-white hover:bg-slate-900 disabled:opacity-100"
      >
        {dictionary.viewAdmissionDetails}
      </Button>
      {applicationUrl ? (
        <Button asChild variant="outline" className="rounded-full">
          <a href={applicationUrl} rel="noopener noreferrer" target="_blank">
            {dictionary.applyNow}
          </a>
        </Button>
      ) : website ? (
        <Button disabled variant="outline" className="rounded-full disabled:opacity-100">
          {dictionary.applyNow}
        </Button>
      ) : null}
    </div>
  );
}
