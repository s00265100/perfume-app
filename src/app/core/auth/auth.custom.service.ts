
import { computed, inject, Injectable, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { Observable, finalize, map, shareReplay, tap } from 'rxjs';
import { User, RegisterUserDto, LoginUserDto } from '../model/user';

interface AuthResponse {
  token: string;
}

interface TokenPayload {
  sub: string;
  email: string;
  name: string;
  iat: number;
  exp: number;
}

@Injectable({
  providedIn: 'root',
})
export class AuthCustomService {

  private readonly apiUrl = 'http://localhost:3000/api/v1/auth';

  private http = inject(HttpClient);
  private router = inject(Router);

  private readonly _token = signal<string | null>(null);
  private readonly _currentUser = signal<User | null>(null);

  readonly currentUser = this._currentUser.asReadonly();
  readonly isAuthenticated = computed(() => this._token() !== null);

  private refreshTimer?: ReturnType<typeof setTimeout>;
  private refreshInProgress$?: Observable<string>;

  get token(): string | null {
    return this._token();
  }

  addUser(user: RegisterUserDto): Observable<User> {
    return this.http.post<User>(`${this.apiUrl}/register`, user);
  }

  private decodeToken(token: string): TokenPayload {
    const base64 = token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/');
    return JSON.parse(atob(base64)) as TokenPayload;
  }

  private startExpiryTimer(payload: TokenPayload): void {

    const msLeft = payload.exp * 1000 - Date.now();

    clearTimeout(this.refreshTimer);

    this.refreshTimer = setTimeout(() => {
      this.refresh().subscribe({
        error: () => this.logout()
      });
    }, Math.max(msLeft - 30_000, 0));
  }

  private setSession(res: AuthResponse): void {

    this._token.set(res.token);

    const payload = this.decodeToken(res.token);

    this._currentUser.set({
      _id: payload.sub,
      name: payload.name,
      email: payload.email
    });

    this.startExpiryTimer(payload);
  }

  login(userCredentials: LoginUserDto): Observable<User> {

    return this.http
      .post<AuthResponse>(
        `${this.apiUrl}/login`,
        userCredentials,
        { withCredentials: true }
      )
      .pipe(
        tap(res => this.setSession(res)),
        map(() => this._currentUser()!)
      );
  }

  logout(): void {

    this.http
      .post(
        `${this.apiUrl}/logout`,
        {},
        { withCredentials: true }
      )
      .subscribe({ error: () => { } });

    clearTimeout(this.refreshTimer);
    this._token.set(null);
    this._currentUser.set(null);

    this.router.navigate(['/login']);
  }

  refresh(): Observable<string> {

    if (!this.refreshInProgress$) {

      this.refreshInProgress$ = this.http
        .post<AuthResponse>(
          `${this.apiUrl}/refresh`,
          {},
          { withCredentials: true }
        )
        .pipe(
          tap(res => this.setSession(res)),
          map(res => res.token),
          finalize(() => this.refreshInProgress$ = undefined),
          shareReplay(1)
        );
    }

    return this.refreshInProgress$;
  }
}
