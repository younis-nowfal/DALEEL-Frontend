export interface Ad {
  adId: number;
  userId: number;
  categoryId: number;
  regionId: number;
  businessItemId: number | null;
  title: string | null;
  price: number | null;
  description: string | null;
  content: string | null;
  status: string;
  expiresAt: string;
  createdAt: string;
  imageUrls: string[];
}

export interface AdUpdateRequest {
  categoryId: number;
  regionId: number;
  businessItemId?: number | null;
  title?: string | null;
  price?: number | null;
  description?: string | null;
  content?: string | null;
}

