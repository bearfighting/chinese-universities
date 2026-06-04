"use client";

import { useState } from "react";

import { File02Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import ListItemCard from "@/components/university/admission-overview/shared/list-item-card";
import SectionHeading from "@/components/university/admission-overview/shared/section-heading";
import ShowMoreAccordion from "@/components/university/admission-overview/shared/show-more-accordion";
import type { AppDictionary } from "@/lib/i18n/dictionaries";
import type { Locale } from "@/lib/i18n/config";
import type { AdmissionApplicationDocumentGroup } from "@/lib/universities/university-admission-summary.types";

type Props = {
  dictionary: AppDictionary["universityDetail"]["admissionOverview"];
  documents: AdmissionApplicationDocumentGroup;
  locale: Locale;
};

const DEFAULT_VISIBLE_DOCUMENTS = 5;

export default function ApplicationDocuments({
  dictionary,
  documents,
  locale,
}: Props) {
  const [showAllDocuments, setShowAllDocuments] = useState(false);
  const visibleDocuments = documents.documents.slice(0, DEFAULT_VISIBLE_DOCUMENTS);
  const hiddenDocuments = documents.documents.slice(DEFAULT_VISIBLE_DOCUMENTS);
  const displayedDocumentCount = showAllDocuments
    ? documents.documents.length
    : visibleDocuments.length;

  if (documents.documents.length === 0) {
    return null;
  }

  return (
    <section className="space-y-4">
      <SectionHeading
        title={dictionary.applicationDocuments}
        countLabel={`(${displayedDocumentCount}/${documents.documents.length})`}
      />
      <div className="space-y-3">
        {visibleDocuments.map((document, index) =>
          renderDocumentItem("visible-document", document, index),
        )}
      </div>

      {hiddenDocuments.length > 0 ? (
        <ShowMoreAccordion
          value="more-documents"
          label={dictionary.showMoreDocuments}
          onToggle={() => {
            setShowAllDocuments((current) => !current);
          }}
        >
          <div className="space-y-3">
            {hiddenDocuments.map((document, index) =>
              renderDocumentItem("hidden-document", document, index),
            )}
          </div>
        </ShowMoreAccordion>
      ) : null}
    </section>
  );

  function renderDocumentItem(
    group: string,
    document: AdmissionApplicationDocumentGroup["documents"][number],
    index: number,
  ) {
    return (
      <ListItemCard
        key={`${group}-${document.titleEn ?? "en"}-${document.titleZh ?? "zh"}-${index}`}
        icon={
          <span className="mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-full border border-sky-200/80 bg-sky-50 text-sky-700">
            <HugeiconsIcon
              icon={File02Icon}
              strokeWidth={1.8}
              className="size-4"
              aria-hidden="true"
            />
          </span>
        }
        contentClassName="flex flex-wrap items-center gap-2 pt-1"
      >
        <>
          <p className="text-sm font-medium text-slate-700">
            {locale === "zh"
              ? (document.titleZh ?? document.titleEn ?? "")
              : (document.titleEn ?? document.titleZh ?? "")}
          </p>
          <span className="rounded-full border border-stone-200 bg-white px-2 py-0.5 text-[11px] font-medium text-slate-500">
            {document.isRequired ? dictionary.required : dictionary.optional}
          </span>
        </>
      </ListItemCard>
    );
  }
}
