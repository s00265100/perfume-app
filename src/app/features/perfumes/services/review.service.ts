import { inject, Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { CreateReview, Review } from '../models/review.model';

@Injectable({
  providedIn: 'root'
})
export class ReviewService {

  private http = inject(HttpClient);
  private apiUrl = 'http://localhost:3000/api/v1/reviews';

  // gets all reviews for one perfume
  getReviewsByPerfumeId(perfumeId: string): Observable<Review[]> {
    return this.http.get<Review[]>(`${this.apiUrl}/perfume/${perfumeId}`);
  }

  // adds a new review
  createReview(review: CreateReview): Observable<Review> {
    return this.http.post<Review>(this.apiUrl, review);
  }

  // deletes a review
  deleteReview(id: string): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`);
  }
}