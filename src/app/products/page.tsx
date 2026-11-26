import Link from "next/link";
import { PackageOpen } from "lucide-react";
import ProductCard from "@/components/home/ProductCard";
import { apiRequest } from "@/services/api";
import type { Product } from "@/types/product";

interface ProductsResponse {
  results: number;
  data: Product[];
}

export const dynamic = "force-dynamic";

export default async function ProductsPage() {
  let products: Product[] = [];
  let hasError = false;

  try {
    const response = await apiRequest<ProductsResponse>("/products?limit=40");
    products = response.data ?? [];
  } catch (error) {
    console.error("Failed to fetch products:", error);
    hasError = true;
  }

  return (
    <main className="bg-[#f7f9fb]">
      <section className="bg-[linear-gradient(135deg,#16a34a_0%,#4ade80_100%)]">
        <div className="mx-auto w-full max-w-[1544px] px-5 pt-10 pb-14 sm:pt-14">
          <nav
            aria-label="Breadcrumb"
            className="flex items-center gap-2 text-sm"
          >
            <Link href="/" className="group">
              <span className="text-white/80 transition-colors group-hover:text-white">
                Home
              </span>
            </Link>

            <span className="text-white/60">/</span>

            <span className="text-white">All Products</span>
          </nav>

          <div className="mt-6 flex items-start gap-6">
            <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl bg-white/20 text-white">
              <PackageOpen size={30} strokeWidth={2} />
            </div>

            <div>
              <h1 className="text-3xl font-bold leading-9 text-white sm:text-4xl sm:leading-10">
                All Products
              </h1>

              <p className="mt-1 text-base text-white/80">
                Explore our complete product collection
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto w-full max-w-[1544px] px-5 pt-6 pb-10 sm:pt-8">
        {hasError ? (
          <p className="text-sm text-[#64748b]">
            Unable to load products right now. Please try again later.
          </p>
        ) : products.length === 0 ? (
          <p className="text-sm text-[#64748b]">No products found.</p>
        ) : (
          <>
            <p className="text-sm text-[#64748b]">
              Showing {products.length} products
            </p>

            <div className="mt-5 grid grid-cols-1 gap-6 md:grid-cols-4 lg:grid-cols-5">
              {products.map((product) => (
                <ProductCard key={product._id} product={product} />
              ))}
            </div>
          </>
        )}
      </section>
    </main>
  );
}
