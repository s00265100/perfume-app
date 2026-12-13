import { Component, inject, input, signal } from '@angular/core';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { Router } from '@angular/router';
import { Perfume } from '../../models/perfume.model';
import { Review } from '../../models/review.model';
import { PerfumeService } from '../../services/perfume.service';
import { ReviewService } from '../../services/review.service';
import { AuthService } from '../../../auth/services/auth.service';

@Component({
  selector: 'app-perfume-details',
  imports: [MatButtonModule, MatFormFieldModule, MatInputModule, ReactiveFormsModule],
  templateUrl: './perfume-details.html',
  styleUrl: './perfume-details.css'
})
export class PerfumeDetails {

  private perfumeService = inject(PerfumeService);
  private reviewService = inject(ReviewService);
  private authService = inject(AuthService);
  private formBuilder = inject(FormBuilder);

  // router is used after deletting so we can go back to perfume list
  private router = inject(Router);

  // checks if the user is logged in
  isAuthenticated = this.authService.isAuthenticated;

  // gets the perfume id from the url
  readonly id = input.required<string>();

  // store the perfume that comes back from the api
  readonly perfume = signal<Perfume | null>(null);

  // stores the reviews
  readonly reviews = signal<Review[]>([]);

  readonly reviewForm = this.formBuilder.nonNullable.group({
    rating: [5, [Validators.required, Validators.min(1), Validators.max(5)]],
    comment: ['', Validators.required]
  });

  // when page loads get the perfume using the id
  ngOnInit(): void {

    this.perfumeService.getPerfumeById(this.id()).subscribe(perfume => {

      // save the returns perfume in the signal
      this.perfume.set(perfume);

    });

    this.loadReviews();
  }

  // gets the reviews for this perfume
  loadReviews(): void {

    this.reviewService.getReviewsByPerfumeId(this.id()).subscribe(reviews => {
      this.reviews.set(reviews);
    });
  }

  // adds a review
  addReview(): void {

    if (this.reviewForm.invalid) {
      return;
    }

    const user = this.authService.currentUser();

    if (!user) {
      return;
    }

    const formValue = this.reviewForm.getRawValue();

    this.reviewService.createReview({
      perfumeId: this.id(),
      reviewerName: user.name,
      rating: formValue.rating,
      comment: formValue.comment
    }).subscribe({

      next: () => {

        this.reviewForm.reset({
          rating: 5,
          comment: ''
        });

        this.loadReviews();
      },

      error: error => {
        console.error('Error adding review:', error);
      }
    });
  }

  // deletes a review
  deleteReview(id: string): void {

    this.reviewService.deleteReview(id).subscribe({

      next: () => {
        this.loadReviews();
      },

      error: error => {
        console.error('Error deleting review:', error);
      }
    });
  }

  // Perfume details can be view by anyone
  // but editing require the user to have logged in
  goToEdit(): void {

    this.router.navigate([
      '/perfumes',
      this.id(),
      'edit'
    ]);
  }

  deletePerfume(): void {

    const id = this.id();

    if (
      !confirm(
        'Are you sure you want to delete this perfume?'
      )
    ) {
      return;
    }

    this.perfumeService
      .deletePerfume(id)
      .subscribe({

        next: () => {

          console.log(
            'Perfume deleted succesfully'
          );

          this.router.navigate([
            '/perfumes'
          ]);
        },

        error: error => {

          console.error(
            'Error deleting perfume:',
            error
          );
        }

      });
  }
}