export interface AdFavorite {
  adFavoriteId: number;
  userId: number;
  adId: number;
  createdAt: string;
  adTitle: string | null;
  adPrice: number | null;
  adDescription: string | null;
}
