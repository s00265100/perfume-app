import { Component, signal, inject } from '@angular/core';
import { RouterLink, RouterOutlet } from '@angular/router';
import { AuthService } from './features/auth/services/auth.service';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, RouterLink],
  templateUrl: './app.html',
  styleUrl: './app.css'
})
export class App {

  private authService = inject(AuthService);

  // controls the mobile menu
  menuOpen = signal(false);

  // checks if the user is logged in
  isAuthenticated = this.authService.isAuthenticated;

  // open and the close burger menu
  toggleMenu(): void {
    this.menuOpen.update(open => !open);
  }

  // close menu after choosing a page
  closeMenu(): void {
    this.menuOpen.set(false);
  }

  // logs the user out
  logout(): void {
    this.closeMenu();
    this.authService.logout();
  }
}