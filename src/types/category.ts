
export interface Category {
  _id: string;
  name: string;
  slug: string;
  image: string;
}

export interface CategoriesResponse {
  results: number;
  data: Category[];
}
