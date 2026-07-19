export type Review = {
  id: number;
  userId: number;
  userEmail: string;
  hotelId: number;
  hotelName: string;
  rating: number;
  comment: string;
  createdAt: string;
};

export type ReviewsListParams = {
  hotelId: number;
};
