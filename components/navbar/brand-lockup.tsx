import Image from "next/image";
import Link from "next/link";

import { localizeHref, type Locale } from "@/lib/i18n/config";
import { getDictionary } from "@/lib/i18n/dictionaries";
import { cn } from "@/lib/utils";

type Props = {
  detailed?: boolean;
  locale: Locale;
};

export default function BrandLockup({ detailed = false, locale }: Props) {
  const dictionary = getDictionary(locale);

  return (
    <Link
      href={localizeHref(locale, "/")}
      className="flex shrink-0 items-center gap-3 rounded-xl px-1 py-1 outline-none transition-opacity hover:opacity-90 focus-visible:ring-[3px] focus-visible:ring-ring/50"
      aria-label={detailed ? undefined : dictionary.nav.brandTitle}
    >
      <div
        className={cn(
          "relative shrink-0 overflow-hidden rounded-md",
          detailed ? "h-12 w-12 2xl:h-13 2xl:w-13" : "h-11 w-11",
        )}
      >
        <Image
          src="/chinese-universities-logo.png"
          alt=""
          fill
          sizes={detailed ? "52px" : "44px"}
          className="object-contain"
        />
      </div>
      {detailed ? (
        <div className="min-w-0">
          <p className="text-sm font-semibold tracking-tight text-foreground">
            {dictionary.nav.brandTitle}
          </p>
          <p className="text-muted-foreground text-xs">
            {dictionary.nav.brandSubtitle}
          </p>
        </div>
      ) : null}
    </Link>
  );
}
