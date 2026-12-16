export interface Product {
  businessItemId: number;
  businessCategoryId: number;
  itemName: string;
  price: number | null;
  description: string | null;
  isActive: boolean;
  status?: string;
  createdAt: Date | string;
  imageUrls: string[];
}


export interface ProductCreateRequest {
  businessCategoryId: number;
  itemName: string;
  price: number | null;
  description: string | null;
}

export interface ProductUpdateRequest {
  businessCategoryId?: number;
  itemName: string;
  price: number | null;
  description: string | null;
  isActive?: boolean;
}
