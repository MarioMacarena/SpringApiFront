export type Hotel = {
  id: number;
  version: number;
  name: string;
  description: string;
  address: string | null;
  city: string | null;
  country: string | null;
  stars: number;
  active: boolean;
  categoryId: number;
  categoryName: string;
};

export type PageResponse<T> = {
  content: T[];
  page: number;
  size: number;
  totalElements: number;
  totalPages: number;
  first: boolean;
  last: boolean;
  hasNext: boolean;
  hasPrevious: boolean;
};

export type HotelsListParams = {
  page: number;
  size: number;
  sort?: string;
};

export type HotelPayload = {
  name: string;
  description: string;
  address: string | null;
  city: string | null;
  country: string | null;
  stars: number;
  active: boolean;
  categoryId: number;
};

export type UpdateHotelPayload = HotelPayload & {
  version: number;
};
