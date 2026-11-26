
const skeletonCards = Array.from({ length: 10 }, (_, index) => index);

export default function CategoriesLoading() {
  return (
    <main className="bg-[#fbfcfd]">
      <section
        role="status"
        aria-label="Loading categories"
        className="h-[228px] bg-[linear-gradient(135deg,#16a34a_0%,#4ade80_100%)] sm:h-60"
      >
        <div className="mx-auto flex h-full w-full max-w-[1544px] animate-pulse flex-col px-5 pt-12 sm:pt-16">
          <div className="h-5 w-36 rounded bg-white/25" />

          <div className="mt-6 flex items-start gap-4 sm:gap-6">
            <div className="h-10 w-10 shrink-0 rounded-lg bg-white/20 sm:h-14 sm:w-14 sm:rounded-xl" />

            <div>
              <div className="h-9 w-52 rounded bg-white/25 sm:h-10 sm:w-64" />
              <div className="mt-2 h-4 w-72 max-w-[65vw] rounded bg-white/20 sm:h-5 sm:w-80" />
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto w-full max-w-[1544px] px-5 pt-10 pb-10">
        <div className="grid grid-cols-2 gap-[18px] md:grid-cols-5 lg:gap-[27px]">
          {skeletonCards.map((card) => (
            <div
              key={card}
              className="flex animate-pulse flex-col rounded-xl border border-[#f3f4f6] bg-white px-4 pt-4 pb-9 lg:px-6 lg:pt-6 lg:pb-11"
            >
              <div className="aspect-square w-full rounded-lg bg-gray-100" />
              <div className="mx-auto mt-4 h-7 w-3/5 rounded bg-gray-100" />
            </div>
          ))}
        </div>

        <span className="sr-only">Loading categories</span>
      </section>
    </main>
  );
}
