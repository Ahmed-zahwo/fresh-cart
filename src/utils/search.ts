import type { Product } from "@/types/product";

export const PAGE_SIZE = 12;

export const SORT_OPTIONS = [
  { value: "relevance", label: "Relevance" },
  { value: "price-asc", label: "Price: Low to High" },
  { value: "price-desc", label: "Price: High to Low" },
  { value: "name-asc", label: "Name: A to Z" },
  { value: "rating-desc", label: "Highest Rated" },
] as const;

export type SortOption = (typeof SORT_OPTIONS)[number]["value"];

export type SearchFiltersValue = {
  categories: string[];
  brands: string[];
  min?: number;
  max?: number;
};

export type SearchState = SearchFiltersValue & {
  keyword: string;
  sort: SortOption;
  page: number;
};

export function getEffectivePrice(product: Product) {
  if (
    typeof product.priceAfterDiscount === "number" &&
    product.priceAfterDiscount < product.price
  ) {
    return product.priceAfterDiscount;
  }

  return product.price;
}

function parsePriceBound(raw: string | null): number | undefined {
  if (raw === null || raw.trim() === "") return undefined;

  const value = Number(raw);

  if (!Number.isFinite(value)) return undefined;

  return Math.max(0, value);
}

export function parsePriceInputs(minRaw: string, maxRaw: string) {
  let min = parsePriceBound(minRaw);
  let max = parsePriceBound(maxRaw);

  if (min !== undefined && max !== undefined && min > max) {
    [min, max] = [max, min];
  }

  return { min, max };
}

function unique(values: string[]) {
  return Array.from(new Set(values.filter(Boolean)));
}

export function parseSearchParams(params: URLSearchParams): SearchState {
  const keyword = (params.get("keyword") ?? "").trim();
  const categories = unique(params.getAll("category"));
  const brands = unique(params.getAll("brand"));
  const bounds = parsePriceInputs(
    params.get("min") ?? "",
    params.get("max") ?? "",
  );
  const sortParam = params.get("sort");
  const sort = SORT_OPTIONS.some((option) => option.value === sortParam)
    ? (sortParam as SortOption)
    : "relevance";
  const pageParam = Number(params.get("page"));
  const page =
    Number.isInteger(pageParam) && pageParam >= 1 ? pageParam : 1;

  return {
    keyword,
    categories,
    brands,
    min: bounds.min,
    max: bounds.max,
    sort,
    page,
  };
}

export function buildSearchUrl(state: SearchState) {
  const params = new URLSearchParams();
  const keyword = state.keyword.trim();

  if (keyword) params.set("keyword", keyword);

  for (const category of state.categories) params.append("category", category);
  for (const brand of state.brands) params.append("brand", brand);

  if (state.min !== undefined) params.set("min", String(state.min));
  if (state.max !== undefined) params.set("max", String(state.max));
  if (state.sort !== "relevance") params.set("sort", state.sort);
  if (state.page > 1) params.set("page", String(state.page));

  const query = params.toString();

  return query ? `/search?${query}` : "/search";
}

export function filterProducts(products: Product[], state: SearchState) {
  const keyword = state.keyword.toLocaleLowerCase();
  const categories = new Set(state.categories);
  const brands = new Set(state.brands);

  return products.filter((product) => {
    if (categories.size > 0 && !categories.has(product.category?._id)) {
      return false;
    }

    if (brands.size > 0 && !brands.has(product.brand?._id)) {
      return false;
    }

    const price = getEffectivePrice(product);

    if (state.min !== undefined && price < state.min) return false;
    if (state.max !== undefined && price > state.max) return false;

    if (keyword) {
      const title = product.title.toLocaleLowerCase();
      const category = (product.category?.name ?? "").toLocaleLowerCase();
      const brand = (product.brand?.name ?? "").toLocaleLowerCase();

      if (
        !title.includes(keyword) &&
        !category.includes(keyword) &&
        !brand.includes(keyword)
      ) {
        return false;
      }
    }

    return true;
  });
}

function relevanceRank(product: Product, keyword: string) {
  const title = product.title.toLocaleLowerCase();
  const category = (product.category?.name ?? "").toLocaleLowerCase();

  if (title.includes(keyword)) return 0;
  if (category.includes(keyword)) return 1;
  return 2;
}

export function sortProducts(products: Product[], state: SearchState) {
  const sorted = [...products];

  if (state.sort === "relevance") {
    if (!state.keyword) return sorted;

    const keyword = state.keyword.toLocaleLowerCase();

    return sorted.sort(
      (a, b) => relevanceRank(a, keyword) - relevanceRank(b, keyword),
    );
  }

  if (state.sort === "price-asc") {
    return sorted.sort((a, b) => getEffectivePrice(a) - getEffectivePrice(b));
  }

  if (state.sort === "price-desc") {
    return sorted.sort((a, b) => getEffectivePrice(b) - getEffectivePrice(a));
  }

  if (state.sort === "name-asc") {
    return sorted.sort((a, b) =>
      a.title.localeCompare(b.title, undefined, { sensitivity: "base" }),
    );
  }

  return sorted.sort(
    (a, b) => (b.ratingsAverage ?? 0) - (a.ratingsAverage ?? 0),
  );
}

export function getPageItems(currentPage: number, totalPages: number) {
  if (totalPages <= 7) {
    return Array.from({ length: totalPages }, (_, index) => index + 1);
  }

  const visiblePages = new Set([
    1,
    totalPages,
    currentPage - 1,
    currentPage,
    currentPage + 1,
  ]);
  const pages = Array.from(visiblePages)
    .filter((page) => page >= 1 && page <= totalPages)
    .sort((a, b) => a - b);
  const items: Array<number | "ellipsis"> = [];
  let previous = 0;

  for (const page of pages) {
    if (page - previous > 1) items.push("ellipsis");
    items.push(page);
    previous = page;
  }

  return items;
}
