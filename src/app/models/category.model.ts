export interface Category {
  categoryId: number;
  parentCategoryId: number | null;
  categoryName: string;
  isActive: boolean;
  createdAt: string;
}

