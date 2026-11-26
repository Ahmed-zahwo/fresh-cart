import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { Home, ChevronRight } from "lucide-react";
import { ApiError, apiRequest } from "@/services/api";
import type { Product, ProductResponse } from "@/types/product";
import ProductGallery from "@/components/products/ProductGallery";
import ProductInfo from "@/components/products/ProductInfo";
import ProductTabs from "@/components/products/ProductTabs";
import RelatedProducts from "@/components/products/RelatedProducts";

interface ProductPageProps {
  params: Promise<{ id: string }>;
}

function RelatedProductsFallback() {
  return (
    <section
      aria-label="Related products loading"
      className="flex w-full items-center justify-center py-16"
    >
      <div
        role="status"
        aria-label="Loading related products"
        className="h-12 w-12 animate-spin rounded-full border-4 border-[#16a34a]/20 border-t-[#16a34a]"
      />
    </section>
  );
}

export default async function ProductDetailsPage({ params }: ProductPageProps) {
  const { id } = await params;

  let product: Product;

  try {
    const response = await apiRequest<ProductResponse>(`/products/${id}`);
    product = response.data;
  } catch (error) {
    if (error instanceof ApiError && error.status === 404) {
      notFound();
    }

    throw error;
  }

  const images = [product.imageCover, ...(product.images ?? [])].filter(
    (img, i, arr) => Boolean(img) && arr.indexOf(img) === i,
  );

  return (
    <>
      <main className="mx-auto w-full max-w-360 flex-1 px-4 py-6 sm:px-8 lg:px-12">
        {/* Breadcrumb */}
        <nav className="mb-5 flex flex-wrap items-center gap-1.5 text-xs text-gray-500 sm:text-sm">
          <Link
            href="/"
            className="flex items-center gap-1 hover:text-green-600"
          >
            <Home size={14} />
            Home
          </Link>
          <ChevronRight size={14} />
          <Link href="/categories" className="hover:text-green-600">
            {product.category?.name}
          </Link>
          {product.subcategory?.[0] && (
            <>
              <ChevronRight size={14} />
              <span className="hover:text-green-600">
                {product.subcategory[0].name}
              </span>
            </>
          )}
          <ChevronRight size={14} />
          <span className="font-medium text-gray-900">{product.title}</span>
        </nav>

        {/* Gallery + Info */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <ProductGallery
              key={product._id}
              images={images}
              title={product.title}
            />
          </div>
          <div className="lg:col-span-8">
            <ProductInfo key={product._id} product={product} />
          </div>
        </div>

        {/* Tabs */}
        <ProductTabs key={product._id} product={product} />
      </main>

      <Suspense fallback={<RelatedProductsFallback />}>
        <RelatedProducts product={product} />
      </Suspense>
    </>
  );
}
