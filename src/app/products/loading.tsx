const skeletonCards = Array.from({ length: 10 }, (_, index) => index);

export default function ProductsLoading() {
  return (
    <main aria-busy="true" className="bg-[#f7f9fb]">
      <span role="status" aria-live="polite" className="sr-only">
        Loading products
      </span>

      <section
        aria-hidden="true"
        className="bg-[linear-gradient(135deg,#16a34a_0%,#4ade80_100%)]"
      >
        <div className="mx-auto w-full max-w-[1544px] px-5 pt-10 pb-14 sm:pt-14">
          <div className="flex h-5 items-center gap-2">
            <span className="h-4 w-12 rounded bg-white/25" />
            <span className="h-4 w-2 rounded bg-white/20" />
            <span className="h-4 w-24 rounded bg-white/30" />
          </div>

          <div className="mt-6 flex items-start gap-6">
            <div className="h-14 w-14 shrink-0 rounded-xl bg-white/20" />

            <div className="space-y-2">
              <div className="h-9 w-52 rounded bg-white/25 sm:h-10 sm:w-64" />
              <div className="h-5 w-72 max-w-[65vw] rounded bg-white/20" />
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto w-full max-w-[1544px] px-5 pt-6 pb-10 sm:pt-8">
        <div aria-hidden="true" className="h-5 w-36 rounded bg-gray-200" />

        <div
          aria-hidden="true"
          className="mt-5 grid grid-cols-1 gap-6 md:grid-cols-4 lg:grid-cols-5"
        >
          {skeletonCards.map((card) => (
            <article
              key={card}
              className="flex flex-col overflow-hidden rounded-[11px] border border-[#e0e4eb] bg-white p-3 sm:p-5"
            >
              <div className="mb-3 aspect-square w-full rounded-lg bg-gray-100" />

              <div className="mt-auto flex flex-col">
                <div className="mb-1 h-4 w-1/3 rounded bg-gray-100" />
                <div className="mb-2 h-12 w-full rounded bg-gray-100" />

                <div className="mb-4 flex h-6 items-center gap-1.5">
                  <div className="h-4 w-24 rounded bg-gray-100" />
                  <div className="h-4 w-16 rounded bg-gray-100" />
                </div>

                <div className="flex items-center justify-between gap-2">
                  <div className="h-6 w-20 rounded bg-gray-100" />
                  <div className="h-11 w-11 shrink-0 rounded-full bg-green-50" />
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>
    </main>
  );
}
