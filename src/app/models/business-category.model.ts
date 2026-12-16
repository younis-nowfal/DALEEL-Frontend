export interface BusinessCategory {
  businessCategoryId: number;
  businessId: number;
  categoriesName: string;
  createdAt: string;
}

export interface BusinessCategoryCreateRequest {
  businessId: number;
  categoriesName: string;
}
