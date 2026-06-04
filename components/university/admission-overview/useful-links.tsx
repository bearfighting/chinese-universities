import {
  Book02Icon,
  CatalogueIcon,
  FileLinkIcon,
  InternetIcon,
} from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";

import SectionHeading from "@/components/university/admission-overview/shared/section-heading";
import type { AppDictionary } from "@/lib/i18n/dictionaries";
import type { AdmissionUsefulLinkGroup } from "@/lib/universities/university-admission-summary.types";

type Props = {
  dictionary: AppDictionary["universityDetail"]["admissionOverview"];
  links: AdmissionUsefulLinkGroup;
};

export default function UsefulLinks({ dictionary, links }: Props) {
  if (
    !links.applyOnlineLink &&
    !links.admissionGuideLink &&
    links.programCatalogLinks.length === 0 &&
    links.resourceLinks.length === 0
  ) {
    return null;
  }

  return (
    <section id="useful-links" className="scroll-mt-28 space-y-5">
      <div className="space-y-2">
        <SectionHeading title={dictionary.usefulLinks} />
      </div>

      {links.applyOnlineLink || links.admissionGuideLink ? (
        <div className="space-y-3">
          <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-slate-500">
            {dictionary.primaryActions}
          </p>
          <div className="grid gap-3 lg:grid-cols-2">
            {links.applyOnlineLink ? (
              <FeatureLinkCard
                href={links.applyOnlineLink.url}
                eyebrow={dictionary.applyOnline}
                title={links.applyOnlineLink.title}
                description={links.applyOnlineLink.description}
                icon={InternetIcon}
              />
            ) : null}

            {links.admissionGuideLink ? (
              <FeatureLinkCard
                href={links.admissionGuideLink.url}
                eyebrow={dictionary.admissionGuide}
                title={links.admissionGuideLink.title}
                description={links.admissionGuideLink.description}
                icon={Book02Icon}
              />
            ) : null}
          </div>
        </div>
      ) : null}

      {links.programCatalogLinks.length > 0 ? (
        <div className="space-y-3 border-t border-stone-200/80 pt-5">
          <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-slate-500">
            {dictionary.programCatalog}
          </p>
          <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
            {links.programCatalogLinks.map((link) => (
              <InlineLinkCard
                key={`${link.linkTypeSlug}-${link.url}`}
                href={link.url}
                title={link.title}
                description={link.description}
                icon={CatalogueIcon}
              />
            ))}
          </div>
        </div>
      ) : null}

      {links.resourceLinks.length > 0 ? (
        <div className="space-y-3 border-t border-stone-200/80 pt-5">
          <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-slate-500">
            {dictionary.generalResources}
          </p>
          <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
            {links.resourceLinks.map((link) => (
              <InlineLinkCard
                key={`${link.linkTypeId}-${link.url}`}
                href={link.url}
                title={link.title}
                description={link.description}
                icon={FileLinkIcon}
              />
            ))}
          </div>
        </div>
      ) : null}
    </section>
  );
}

type InlineLinkCardProps = {
  href: string;
  title: string;
  description: string | null;
  icon: typeof FileLinkIcon;
};

function InlineLinkCard({
  href,
  title,
  description,
  icon,
}: InlineLinkCardProps) {
  return (
    <a
      href={href}
      rel="noopener noreferrer"
      target="_blank"
      className="rounded-[1.2rem] border border-stone-200/70 bg-stone-50/70 px-4 py-3 transition-colors hover:border-stone-300/90 hover:bg-white/95"
    >
      <div className="flex items-center gap-3">
        <span className="flex size-8 shrink-0 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-700">
          <HugeiconsIcon
            icon={icon}
            strokeWidth={1.8}
            className="size-4"
            aria-hidden="true"
          />
        </span>
        <div className="min-w-0">
          <p className="text-sm font-medium text-slate-700">{title}</p>
          {description ? (
            <p className="mt-1 text-xs leading-5 text-slate-500">
              {description}
            </p>
          ) : null}
        </div>
      </div>
    </a>
  );
}

type FeatureLinkCardProps = {
  href: string;
  eyebrow: string;
  title: string;
  description: string | null;
  icon: typeof InternetIcon;
};

function FeatureLinkCard({
  href,
  eyebrow,
  title,
  description,
  icon,
}: FeatureLinkCardProps) {
  return (
    <a
      href={href}
      rel="noopener noreferrer"
      target="_blank"
      className="rounded-[1.55rem] border border-slate-200/80 bg-[linear-gradient(180deg,rgba(255,255,255,0.96),rgba(248,250,252,0.92))] p-5 transition-colors hover:border-slate-300 hover:bg-white"
    >
      <div className="flex items-start gap-4">
        <div className="flex size-10 shrink-0 items-center justify-center rounded-2xl border border-slate-200 bg-white text-slate-700">
          <HugeiconsIcon
            icon={icon}
            strokeWidth={1.8}
            className="size-5"
            aria-hidden="true"
          />
        </div>
        <div className="min-w-0">
          <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-slate-500">
            {eyebrow}
          </p>
          <p className="mt-2 text-base font-semibold text-slate-900">{title}</p>
          {description ? (
            <p className="mt-2 text-sm leading-6 text-slate-600">{description}</p>
          ) : null}
        </div>
      </div>
    </a>
  );
}
