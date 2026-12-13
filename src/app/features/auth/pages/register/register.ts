
import { Component, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { AuthCustomService } from '../../../../core/auth/auth.custom.service';

@Component({
  selector: 'app-register',
  imports: [
    ReactiveFormsModule,
    MatButtonModule,
    MatCardModule,
    MatFormFieldModule,
    MatInputModule
  ],
  templateUrl: './register.html',
  styleUrl: './register.css'
})
export class Register {

  private formBuilder = inject(FormBuilder);
  private authService = inject(AuthCustomService);
  private router = inject(Router);

  errorMessage = '';

  readonly registerForm = this.formBuilder.nonNullable.group({

    name: ['', [
      Validators.required,
      Validators.minLength(1)
    ]],

    email: ['', [
      Validators.required,
      Validators.email
    ]],

    password: ['', [
      Validators.required,
      Validators.minLength(6),
      Validators.maxLength(64)
    ]]
  });

  onSubmit(): void {

    if (this.registerForm.invalid) {
      return;
    }

    const registerDetails = this.registerForm.getRawValue();

    // creates a new user through the backend
    this.authService.addUser(registerDetails).subscribe({

      next: () => {
        this.router.navigate(['/login']);
      },

      error: error => {
        console.error('Registration failed', error);

        this.errorMessage =
          error.error?.message || 'Registration failed. Please try again';
      }

    });
  }
}
