import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type { UniversityAboutSectionData } from "@/lib/universities/university-detail.types";

type Props = {
  data: UniversityAboutSectionData;
};

export default function UniversityDetailAboutSection({ data }: Props) {
  return (
    <section className="border-b border-stone-200/80 bg-[linear-gradient(180deg,rgba(255,252,247,0.96),rgba(244,241,233,0.86))]">
      <div className="mx-auto grid max-w-6xl gap-10 px-6 pb-16 pt-[60px] sm:px-10 lg:grid-cols-[minmax(0,1.2fr)_minmax(18rem,0.8fr)] lg:px-12">
        <div className="space-y-6">
          <div className="space-y-3">
            <h2 className="text-sm font-semibold uppercase tracking-[0.14em] text-slate-500">
              {data.title}
            </h2>
          </div>

          <div className="space-y-6">
            {data.sections.map((section) => (
              <article key={section.title} className="space-y-2">
                <h3 className="text-lg font-semibold text-slate-900">
                  {section.title}
                </h3>
                <p className="text-base leading-8 text-slate-700">
                  {section.content}
                </p>
              </article>
            ))}
          </div>
        </div>

        <div>
          <Card className="sticky top-20 border-stone-200/80 bg-white/80 shadow-[0_22px_60px_-34px_rgba(71,85,105,0.35)] backdrop-blur-sm">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-semibold uppercase tracking-[0.14em] text-slate-500">
                {data.quickHighlightsTitle}
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {data.quickHighlights.map((highlight) => (
                <div
                  key={highlight}
                  className="rounded-3xl border border-stone-200/80 bg-stone-50/85 px-4 py-3 text-sm font-medium text-slate-700"
                >
                  {highlight}
                </div>
              ))}
            </CardContent>
          </Card>
        </div>
      </div>
    </section>
  );
}
