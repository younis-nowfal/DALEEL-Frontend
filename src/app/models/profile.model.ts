export interface Profile {
  profileId: number;
  userId: number;
  firstName: string | null;
  lastName: string | null;
  phoneNumber: string | null;
  imageUrl: string | null;
  bio: string | null;
}

export interface ProfileUpdateRequest {
  firstName: string | null;
  lastName: string | null;
  phoneNumber: string | null;
  bio: string | null;
}
