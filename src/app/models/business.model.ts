export interface Business {
  businessId: number;
  userId: number;
  regionId: number;
  businessName: string;
  logo: string;
  description: string;
  phoneNumber: string;
  address: string;
  status: string;
  createdAt: string;
}

export interface BusinessCreateRequest {
  regionId: number;
  businessName: string;
  description?: string;
  phoneNumber?: string;
  address?: string;
}

export interface BusinessUpdateRequest {
  regionId: number;
  businessName: string;
  description?: string;
  phoneNumber?: string;
  address?: string;
}

