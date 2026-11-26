import { apiRequest } from "@/services/api";
import type { Product } from "@/types/product";
import RelatedProductsCarousel from "./RelatedProductsCarousel";

interface ProductsResponse {
  results: number;
  data: Product[];
}

interface RelatedProductsProps {
  product: Product;
}

export default async function RelatedProducts({
  product,
}: RelatedProductsProps) {
  let products: Product[] = [];

  try {
    const response = await apiRequest<ProductsResponse>(
      `/products?category=${product.category._id}&limit=20`
    );

    products = (response.data ?? [])
      .filter((item) => item._id !== product._id)
      .slice(0, 10);
  } catch {
    return null;
  }

  if (products.length === 0) return null;

  return <RelatedProductsCarousel products={products} />;
}
