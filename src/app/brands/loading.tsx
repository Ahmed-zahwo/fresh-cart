const skeletonCards = Array.from({ length: 18 }, (_, index) => index);

export default function BrandsLoading() {
  return (
    <main className="-mb-8 bg-[#fbfcfd] sm:-mb-10">
      <section
        role="status"
        aria-label="Loading brands"
        className="h-[204px] bg-[linear-gradient(135deg,#7f24ff_0%,#c17bff_100%)] md:h-60"
      >
        <div className="mx-auto flex h-full w-full max-w-[1544px] animate-pulse flex-col px-5 pt-12 md:pt-16">
          <div className="h-5 w-36 rounded bg-white/25" />

          <div className="mt-6 flex items-start gap-4 sm:gap-6">
            <div className="h-10 w-10 shrink-0 rounded-lg bg-white/20 sm:h-14 sm:w-14 sm:rounded-xl" />

            <div>
              <div className="h-9 w-44 rounded bg-white/25 sm:h-10 sm:w-56" />
              <div className="mt-2 h-4 w-64 max-w-[65vw] rounded bg-white/20 sm:h-5 sm:w-72" />
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto w-full max-w-[1544px] px-5 pt-10 pb-10">
        <div className="grid grid-cols-2 gap-x-4 gap-y-3 md:grid-cols-4 md:gap-x-[29px] md:gap-y-4 lg:grid-cols-6 xl:gap-x-6">
          {skeletonCards.map((card) => (
            <div
              key={card}
              className="flex animate-pulse flex-col rounded-xl border border-[#f3f4f6] bg-white px-4 pt-4 pb-9 lg:px-5 lg:pt-5"
            >
              <div className="aspect-square w-full rounded-lg bg-gray-100" />
              <div className="mx-auto mt-4 h-7 w-3/5 rounded bg-gray-100" />
            </div>
          ))}
        </div>

        <span className="sr-only">Loading brands</span>
      </section>
    </main>
  );
}
