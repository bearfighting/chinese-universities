export default function LocaleLoading() {
  return (
    <main className="flex-1 bg-background">
      <section className="mx-auto flex w-full max-w-6xl flex-col gap-6 px-6 py-16 sm:px-10 lg:px-12">
        <div className="space-y-3">
          <div className="h-4 w-28 animate-pulse rounded-full bg-stone-200/80" />
          <div className="h-12 w-full max-w-3xl animate-pulse rounded-3xl bg-stone-200/70" />
          <div className="h-5 w-full max-w-2xl animate-pulse rounded-full bg-stone-100" />
        </div>

        <div className="grid gap-6 lg:grid-cols-[minmax(0,1.1fr)_minmax(18rem,0.9fr)]">
          <div className="space-y-4 rounded-[2rem] border border-stone-200/70 bg-white/70 p-6">
            <div className="h-6 w-40 animate-pulse rounded-full bg-stone-200/80" />
            <div className="h-24 animate-pulse rounded-[1.6rem] bg-stone-100" />
            <div className="grid gap-3 sm:grid-cols-2">
              {Array.from({ length: 4 }).map((_, index) => (
                <div
                  key={`loading-card-${index}`}
                  className="h-20 animate-pulse rounded-[1.35rem] bg-stone-100"
                />
              ))}
            </div>
          </div>

          <div className="space-y-4">
            <div className="h-72 animate-pulse rounded-[2rem] bg-stone-200/70" />
            <div className="h-64 animate-pulse rounded-[2rem] bg-stone-100" />
          </div>
        </div>
      </section>
    </main>
  );
}
