
import { computed, inject, Injectable, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { Observable, finalize, map, shareReplay, tap } from 'rxjs';

export interface LoginDetails {
  email: string;
  password: string;
}

export interface RegisterDetails {
  name: string;
  email: string;
  password: string;
}

export interface RegisterResponse {
  _id: string;
  name: string;
  email: string;
}

export interface LoginResponse {
  token: string;
}

interface TokenPayload {
  sub: string;
  email: string;
  name: string;
  iat: number;
  exp: number;
}

interface User {
  _id: string;
  name: string;
  email: string;
}

@Injectable({
  providedIn: 'root'
})
export class AuthService {

  private http = inject(HttpClient);
  private router = inject(Router);

  private apiUrl = 'http://localhost:3000/api/v1/auth';

  private readonly _token = signal<string | null>(null);
  private readonly _currentUser = signal<User | null>(null);

  readonly currentUser = this._currentUser.asReadonly();
  readonly isAuthenticated = computed(() => this._token() !== null);

  private refreshTimer?: ReturnType<typeof setTimeout>;
  private refreshInProgress$?: Observable<string>;

  get token(): string | null {
    return this._token();
  }

  private decodeToken(token: string): TokenPayload {
    const base64 = token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/');
    return JSON.parse(atob(base64)) as TokenPayload;
  }

  private scheduleRefresh(payload: TokenPayload): void {

    const msLeft = payload.exp * 1000 - Date.now();
    const refreshIn = Math.max(msLeft - 30_000, 0);

    clearTimeout(this.refreshTimer);

    this.refreshTimer = setTimeout(() => {
      this.refresh().subscribe({ error: () => this.logout() });
    }, refreshIn);
  }

  private setSession(res: LoginResponse): void {
    this._token.set(res.token);

    const payload = this.decodeToken(res.token);

    this._currentUser.set({
      _id: payload.sub,
      name: payload.name,
      email: payload.email
    });

    this.scheduleRefresh(payload);
  }

  private clearSession(): void {
    clearTimeout(this.refreshTimer);
    this._token.set(null);
    this._currentUser.set(null);
  }

  // registers a new user through the backend
  register(registerDetails: RegisterDetails): Observable<RegisterResponse> {

    return this.http.post<RegisterResponse>(
      `${this.apiUrl}/register`,
      registerDetails
    );
  }

  login(loginDetails: LoginDetails): Observable<void> {

    return this.http
      .post<LoginResponse>(
        `${this.apiUrl}/login`,
        loginDetails,
        { withCredentials: true }
      )
      .pipe(
        tap(res => this.setSession(res)),
        map(res => undefined)
      );
  }

  // here I check if the browser already has a token
  isLoggedIn(): boolean {
    return this.isAuthenticated();
  }

  // Removes the JWT from the browser when the user logs out
  // is an angular frontend feature added to use the jwt
  logout(): void {

    this.http
      .post(
        `${this.apiUrl}/logout`,
        {},
        { withCredentials: true }
      )
      .subscribe({ error: () => { } });

    this.clearSession();

    this.router.navigate(['/login']);
  }

  refresh(): Observable<string> {

    if (!this.refreshInProgress$) {

      this.refreshInProgress$ = this.http
        .post<LoginResponse>(
          `${this.apiUrl}/refresh`,
          {},
          { withCredentials: true }
        )
        .pipe(
          tap(res => this.setSession(res)),
          map(res => res.token),
          finalize(() => (this.refreshInProgress$ = undefined)),
          shareReplay(1)
        );
    }

    return this.refreshInProgress$;
  }
}
