export interface Review {
  _id: string;
  perfumeId: string;
  reviewerName: string;
  rating: number;
  comment: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface CreateReview {
  perfumeId: string;
  reviewerName: string;
  rating: number;
  comment: string;
}