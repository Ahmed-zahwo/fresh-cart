import { apiRequest } from "@/services/api";
import type { Brand, BrandsResponse } from "@/types/brand";

export async function getBrands(): Promise<Brand[]> {
  const response = await apiRequest<BrandsResponse>("/brands?limit=40");

  return (response.data ?? []).slice(0, 40);
}
