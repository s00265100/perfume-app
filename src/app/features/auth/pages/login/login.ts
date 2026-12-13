import { Component, inject, OnInit } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { AuthService } from '../../services/auth.service';
import { RouterLink } from '@angular/router';
@Component({
  selector: 'app-login',

 imports: [
  ReactiveFormsModule,
  MatButtonModule,
  MatCardModule,
  MatFormFieldModule,
  MatInputModule,
  RouterLink
],

  templateUrl: './login.html',
  styleUrl: './login.css'
})
export class Login implements OnInit {

  private formBuilder = inject(FormBuilder);
  private authService = inject(AuthService);
  private router = inject(Router);
  private route = inject(ActivatedRoute);

  returnUrl: string = '';

  readonly loginForm = this.formBuilder.nonNullable.group({

    email: ['', [
      Validators.required,
      Validators.email
    ]],

    password: ['', [
      Validators.required
    ]]
  });

  // gets the page the user wanted before login
  ngOnInit(): void {
    this.returnUrl =
      this.route.snapshot.queryParams['returnUrl'] || '/';
  }

  onSubmit(): void {

    if (this.loginForm.invalid) {
      return;
    }

    const loginDetails =
      this.loginForm.getRawValue();

    // logs the user in and returns them to the page they wanted
    this.authService.login(loginDetails).subscribe({

      next: () => {

        console.log('Login successful');

        this.router.navigateByUrl(
          this.returnUrl
        );
      },

      error: error => {

        console.error(
          'Login failed',
          error
        );
      }

    });
  }
}