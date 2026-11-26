
import { apiRequest } from "@/services/api";
import type { CategoriesResponse, Category } from "@/types/category";

export async function getCategories(): Promise<Category[]> {
  const response = await apiRequest<CategoriesResponse>("/categories");

  return response.data ?? [];
}
