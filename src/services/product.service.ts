import { apiRequest } from "@/services/api";
import type { BrandOption, CatalogData, CategoryOption } from "@/types/catalog";
import type { Product } from "@/types/product";

const CATALOG_PAGE_SIZE = 50;

interface ProductsPageResponse {
  results?: number;
  metadata?: {
    currentPage?: number;
    numberOfPages?: number;
    limit?: number;
  };
  data?: Product[];
}

interface ListResponse<T> {
  results?: number;
  data?: T[];
}

async function fetchProductsPage(page: number) {
  return apiRequest<ProductsPageResponse>(
    `/products?limit=${CATALOG_PAGE_SIZE}&page=${page}`,
  );
}

async function fetchAllProducts() {
  const firstPage = await fetchProductsPage(1);
  const totalPages = Math.max(1, firstPage.metadata?.numberOfPages ?? 1);
  const remainingPages = Array.from(
    { length: Math.max(0, totalPages - 1) },
    (_, index) => index + 2,
  );
  const otherPages = await Promise.all(remainingPages.map(fetchProductsPage));
  const products: Product[] = [];
  const seen = new Set<string>();

  for (const page of [firstPage, ...otherPages]) {
    for (const product of page.data ?? []) {
      if (!product?._id || seen.has(product._id)) continue;
      seen.add(product._id);
      products.push(product);
    }
  }

  return products;
}

let catalogPromise: Promise<CatalogData> | null = null;

export function getCatalog() {
  if (catalogPromise) return catalogPromise;

  catalogPromise = Promise.all([
    fetchAllProducts(),
    apiRequest<ListResponse<CategoryOption>>("/categories"),
    apiRequest<ListResponse<BrandOption>>("/brands"),
  ])
    .then(([products, categoriesResponse, brandsResponse]) => ({
      products,
      categories: (categoriesResponse.data ?? []).map(({ _id, name }) => ({
        _id,
        name,
      })),
      brands: (brandsResponse.data ?? []).map(({ _id, name }) => ({
        _id,
        name,
      })),
    }))
    .catch((error: unknown) => {
      catalogPromise = null;
      throw error;
    });

  return catalogPromise;
}
