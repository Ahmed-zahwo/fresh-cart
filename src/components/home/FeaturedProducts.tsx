
import { apiRequest } from "@/services/api";
import type { Product } from "@/types/product";
import ProductCard from "./ProductCard";

interface ProductsResponse {
  results: number;
  data: Product[];
}

export default async function FeaturedProducts() {
  let products: Product[] = [];
  let hasError = false;

  try {
    const response = await apiRequest<ProductsResponse>(
      "/products?limit=40"
    );

    if (!Array.isArray(response.data)) {
      throw new Error("Invalid featured products response.");
    }

    products = response.data;
  } catch (error) {
    console.error("Failed to fetch featured products:", error);
    hasError = true;
  }

  if (hasError) {
    return (
      <section className="w-full px-4.5 py-12 sm:py-16">
        <div className="mx-auto w-full max-w-384 min-[1572px]:px-4">
          <p role="alert" className="text-sm text-gray-600">
            Unable to load featured products.{" "}
            {/* eslint-disable-next-line @next/next/no-html-link-for-pages -- This retry intentionally reloads the Home route with a native document navigation. */}
            <a href="/" className="font-medium text-[#16a34a] hover:underline">
              Try again
            </a>
          </p>
        </div>
      </section>
    );
  }

  if (products.length === 0) return null;

  return (
    <section className="w-full px-4.5 py-12 sm:py-16">
      <div className="mx-auto w-full max-w-384 min-[1572px]:px-4">

        <div className="mb-10 flex items-center gap-3">
          <span className="h-10 w-2 rounded-full bg-[#16a34a]" />

          <h2 className="text-2xl font-bold text-[#172b4d] sm:text-3xl">
            Featured{" "}
            <span className="text-[#16a34a]">Products</span>
          </h2>
        </div>


        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
          {products.map((product) => (
            <ProductCard key={product._id} product={product} />
          ))}
        </div>
      </div>
    </section>
  );
}
