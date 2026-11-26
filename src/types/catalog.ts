import type { Product } from "@/types/product";

export type CategoryOption = {
  _id: string;
  name: string;
};

export type BrandOption = {
  _id: string;
  name: string;
};

export type CatalogData = {
  products: Product[];
  categories: CategoryOption[];
  brands: BrandOption[];
};
