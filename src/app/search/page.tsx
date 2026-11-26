"use client";

import {
  Suspense,
  useEffect,
  useMemo,
  useState,
  type FormEvent,
} from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { AlertTriangle, PackageOpen, RefreshCw, Search, X } from "lucide-react";

import ProductCard from "@/components/home/ProductCard";
import SearchFilters from "@/components/search/SearchFilters";
import SearchPagination from "@/components/search/SearchPagination";
import SearchToolbar, {
  type ViewMode,
} from "@/components/search/SearchToolbar";
import { getCatalog } from "@/services/product.service";
import type { CatalogData } from "@/types/catalog";
import {
  PAGE_SIZE,
  buildSearchUrl,
  filterProducts,
  parseSearchParams,
  sortProducts,
  type SearchFiltersValue,
  type SearchState,
  type SortOption,
} from "@/utils/search";

const listCardWrapperClass =
  "[&>article]:flex-row [&>article]:items-center [&>article]:gap-4 " +
  "sm:[&>article]:gap-6 " +
  "[&>article>div:first-child]:mb-0 " +
  "[&>article>div:first-child]:aspect-auto " +
  "[&>article>div:first-child]:h-32 " +
  "[&>article>div:first-child]:w-32 " +
  "[&>article>div:first-child]:shrink-0 " +
  "sm:[&>article>div:first-child]:h-40 " +
  "sm:[&>article>div:first-child]:w-40 " +
  "[&>article>div:last-child]:flex-1";

function CardSkeleton() {
  return (
    <div className="rounded-[11px] border border-[#e0e4eb] bg-white p-3 sm:p-5">
      <div className="aspect-square w-full animate-pulse rounded-lg bg-gray-100" />
      <div className="mt-3 space-y-2">
        <div className="h-3 w-24 animate-pulse rounded bg-gray-100" />
        <div className="h-4 w-full animate-pulse rounded bg-gray-100" />
        <div className="h-4 w-2/3 animate-pulse rounded bg-gray-100" />
        <div className="mt-4 flex items-center justify-between">
          <div className="h-5 w-20 animate-pulse rounded bg-gray-100" />
          <div className="h-10 w-10 animate-pulse rounded-full bg-gray-100" />
        </div>
      </div>
    </div>
  );
}

function ListRowSkeleton() {
  return (
    <div className="flex items-center gap-4 rounded-[11px] border border-[#e0e4eb] bg-white p-3 sm:gap-6 sm:p-5">
      <div className="h-32 w-32 shrink-0 animate-pulse rounded-lg bg-gray-100 sm:h-40 sm:w-40" />
      <div className="flex-1 space-y-2.5">
        <div className="h-3 w-24 animate-pulse rounded bg-gray-100" />
        <div className="h-4 w-2/3 animate-pulse rounded bg-gray-100" />
        <div className="h-4 w-1/3 animate-pulse rounded bg-gray-100" />
        <div className="flex items-center justify-between pt-3">
          <div className="h-5 w-24 animate-pulse rounded bg-gray-100" />
          <div className="h-10 w-10 animate-pulse rounded-full bg-gray-100" />
        </div>
      </div>
    </div>
  );
}

function ResultsSkeleton({ view }: { view: ViewMode }) {
  if (view === "list") {
    return (
      <div className="flex flex-col gap-4">
        {Array.from({ length: 6 }, (_, index) => (
          <ListRowSkeleton key={index} />
        ))}
      </div>
    );
  }

  return (
    <div className="grid grid-cols-2 gap-4 sm:gap-5 md:grid-cols-4">
      {Array.from({ length: 8 }, (_, index) => (
        <CardSkeleton key={index} />
      ))}
    </div>
  );
}

function FiltersSkeleton() {
  return (
    <div className="rounded-2xl border border-[#e6e9ee] bg-white p-5">
      <div className="h-4 w-24 animate-pulse rounded bg-gray-100" />
      <div className="mt-4 space-y-3">
        {Array.from({ length: 6 }, (_, index) => (
          <div key={index} className="h-3.5 w-full animate-pulse rounded bg-gray-100" />
        ))}
      </div>
      <div className="mt-6 h-4 w-24 animate-pulse rounded bg-gray-100" />
      <div className="mt-4 grid grid-cols-2 gap-2.5">
        <div className="h-9 animate-pulse rounded-lg bg-gray-100" />
        <div className="h-9 animate-pulse rounded-lg bg-gray-100" />
      </div>
    </div>
  );
}

function SearchPageFallback() {
  return (
    <main className="flex-1 bg-white pb-12 pt-5">
      <div className="mx-auto w-full max-w-[1544px] px-4 sm:px-5">
        <div className="h-4 w-40 animate-pulse rounded bg-gray-100" />
        <div className="mt-4 h-12 w-full max-w-150 animate-pulse rounded-xl bg-gray-100" />
        <div className="mt-6 grid items-start gap-6 md:grid-cols-[210px_minmax(0,1fr)] xl:grid-cols-[240px_minmax(0,1fr)]">
          <div className="hidden md:block">
            <FiltersSkeleton />
          </div>
          <ResultsSkeleton view="grid" />
        </div>
      </div>
    </main>
  );
}

function SearchPageContent() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const state = useMemo(
    () => parseSearchParams(new URLSearchParams(searchParams.toString())),
    [searchParams],
  );

  const filtersValue = useMemo<SearchFiltersValue>(
    () => ({
      categories: state.categories,
      brands: state.brands,
      min: state.min,
      max: state.max,
    }),
    [state],
  );

  const [catalog, setCatalog] = useState<CatalogData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [retryVersion, setRetryVersion] = useState(0);

  const [view, setView] = useState<ViewMode>("grid");
  const [isFiltersOpen, setIsFiltersOpen] = useState(false);
  const [queryDraft, setQueryDraft] = useState({
    keyword: state.keyword,
    value: state.keyword,
  });

  if (queryDraft.keyword !== state.keyword) {
    setQueryDraft({ keyword: state.keyword, value: state.keyword });
  }

  const query = queryDraft.value;

  useEffect(() => {
    let cancelled = false;

    void getCatalog()
      .then((data) => {
        if (cancelled) return;
        setCatalog(data);
        setIsLoading(false);
      })
      .catch((err: unknown) => {
        if (cancelled) return;
        setCatalog(null);
        setError(
          err instanceof Error
            ? err.message
            : "Unable to load products. Please try again.",
        );
        setIsLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [retryVersion]);

  const results = useMemo(() => {
    if (!catalog) return [];
    return sortProducts(filterProducts(catalog.products, state), state);
  }, [catalog, state]);

  const totalPages =
    results.length > 0 ? Math.ceil(results.length / PAGE_SIZE) : 0;
  const currentPage =
    totalPages > 0 ? Math.min(Math.max(state.page, 1), totalPages) : 1;
  const paginated = useMemo(
    () =>
      results.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE),
    [results, currentPage],
  );

  useEffect(() => {
    if (!catalog) return;
    if (state.page === currentPage) return;

    router.replace(buildSearchUrl({ ...state, page: currentPage }), {
      scroll: false,
    });
  }, [catalog, currentPage, router, state]);

  function navigate(next: SearchState) {
    const nextUrl = buildSearchUrl(next);

    if (nextUrl === buildSearchUrl(state)) return;

    router.push(nextUrl, { scroll: false });
  }

  function handleSearchSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    navigate({ ...state, keyword: query.trim(), page: 1 });
  }

  function handleFiltersChange(next: SearchFiltersValue) {
    navigate({ ...state, ...next, page: 1 });
  }

  function handleSortChange(sort: SortOption) {
    navigate({ ...state, sort, page: 1 });
  }

  function handlePageChange(page: number) {
    navigate({ ...state, page });
    document
      .getElementById("search-results-top")
      ?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  function clearAll() {
    navigate({
      keyword: "",
      categories: [],
      brands: [],
      page: 1,
      sort: state.sort,
    });
  }

  function retryCatalog() {
    setIsLoading(true);
    setError("");
    setRetryVersion((version) => version + 1);
  }

  return (
    <main className="flex-1 bg-white pb-12 pt-5">
      <div className="mx-auto w-full max-w-[1544px] px-4 sm:px-5">
        <nav
          aria-label="Breadcrumb"
          className="flex flex-wrap items-center gap-2 text-[13px] text-gray-500"
        >
          <Link href="/" className="transition hover:text-primary">
            Home
          </Link>
          <span aria-hidden="true" className="text-gray-300">
            /
          </span>
          <span className="font-medium text-[#1f2937]">Search Results</span>
        </nav>

        <form
          role="search"
          onSubmit={handleSearchSubmit}
          className="relative mt-4 w-full max-w-150"
        >
          <button
            type="submit"
            aria-label="Search"
            className="absolute left-1.5 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-lg text-[#6b7280] transition hover:text-primary"
          >
            <Search size={18} />
          </button>
          <input
            type="search"
            value={query}
            onChange={(event) =>
              setQueryDraft({
                keyword: state.keyword,
                value: event.target.value,
              })
            }
            placeholder="Search for products, brands and more..."
            aria-label="Search products"
            className="h-12 w-full rounded-xl border border-[#e5e7eb] bg-white pl-12 pr-4 text-sm text-[#111827] outline-none transition placeholder:text-[#9ca3af] focus:border-primary focus:ring-2 focus:ring-primary/15"
          />
        </form>

        <div className="mt-6 grid items-start gap-6 md:grid-cols-[210px_minmax(0,1fr)] xl:grid-cols-[240px_minmax(0,1fr)]">
          <aside className="hidden md:block">
            {catalog ? (
              <SearchFilters
                mode="sidebar"
                categories={catalog.categories}
                brands={catalog.brands}
                value={filtersValue}
                onChange={handleFiltersChange}
              />
            ) : isLoading ? (
              <FiltersSkeleton />
            ) : null}
          </aside>

          <div>
            <div id="search-results-top">
              <SearchToolbar
                sort={state.sort}
                view={view}
                filtersDisabled={!catalog}
                onSortChange={handleSortChange}
                onViewChange={setView}
                onOpenFilters={() => setIsFiltersOpen(true)}
              />
            </div>

            <div className="mt-5">
              {isLoading ? (
                <ResultsSkeleton view={view} />
              ) : error ? (
                <div className="rounded-2xl border border-red-100 bg-white p-8 text-center">
                  <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-red-50 text-red-500">
                    <AlertTriangle size={26} />
                  </div>
                  <h2 className="mt-4 text-lg font-bold text-gray-900">
                    Unable to Load Products
                  </h2>
                  <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-gray-500">
                    {error}
                  </p>
                  <button
                    type="button"
                    onClick={retryCatalog}
                    className="mt-5 inline-flex h-11 items-center gap-2 rounded-xl bg-primary px-6 text-sm font-semibold text-white transition hover:bg-green-700"
                  >
                    <RefreshCw size={16} />
                    Try Again
                  </button>
                </div>
              ) : results.length === 0 ? (
                <div className="rounded-2xl border border-[#e6e9ee] bg-white p-10 text-center">
                  <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-green-50 text-primary">
                    <PackageOpen size={30} />
                  </div>
                  <h2 className="mt-4 text-lg font-bold text-[#0f172a]">
                    No Products Found
                  </h2>
                  <p className="mx-auto mt-2 max-w-sm text-sm leading-6 text-gray-500">
                    Try a different search term or clear the active filters.
                  </p>
                  <button
                    type="button"
                    onClick={clearAll}
                    className="mt-5 inline-flex h-11 items-center gap-2 rounded-xl bg-primary px-6 text-sm font-semibold text-white transition hover:bg-green-700"
                  >
                    <X size={16} />
                    Clear Filters
                  </button>
                </div>
              ) : (
                <>
                  {view === "grid" ? (
                    <div className="grid grid-cols-2 gap-4 sm:gap-5 md:grid-cols-4">
                      {paginated.map((product) => (
                        <ProductCard key={product._id} product={product} />
                      ))}
                    </div>
                  ) : (
                    <div className="flex flex-col gap-4">
                      {paginated.map((product) => (
                        <div key={product._id} className={listCardWrapperClass}>
                          <ProductCard product={product} />
                        </div>
                      ))}
                    </div>
                  )}

                  <SearchPagination
                    page={currentPage}
                    totalPages={totalPages}
                    onPageChange={handlePageChange}
                  />
                </>
              )}
            </div>
          </div>
        </div>
      </div>

      {isFiltersOpen && catalog ? (
        <div
          className="fixed inset-0 z-50 bg-black/40 md:hidden"
          role="presentation"
          onClick={() => setIsFiltersOpen(false)}
        >
          <aside
            role="dialog"
            aria-modal="true"
            aria-label="Filters"
            className="ml-auto flex h-full w-[320px] max-w-[88%] flex-col bg-white shadow-xl"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="flex h-16 shrink-0 items-center justify-between border-b border-gray-100 px-4">
              <h2 className="text-lg font-bold text-[#0f172a]">Filters</h2>
              <button
                type="button"
                aria-label="Close filters"
                onClick={() => setIsFiltersOpen(false)}
                className="flex h-9 w-9 items-center justify-center rounded-full bg-gray-100 text-gray-600 transition hover:bg-gray-200"
              >
                <X size={18} />
              </button>
            </div>
            <div className="min-h-0 flex-1">
              <SearchFilters
                mode="panel"
                categories={catalog.categories}
                brands={catalog.brands}
                value={filtersValue}
                onChange={handleFiltersChange}
                onClose={() => setIsFiltersOpen(false)}
              />
            </div>
          </aside>
        </div>
      ) : null}
    </main>
  );
}

export default function SearchPage() {
  return (
    <Suspense fallback={<SearchPageFallback />}>
      <SearchPageContent />
    </Suspense>
  );
}
