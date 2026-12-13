import { HttpInterceptorFn, HttpRequest } from '@angular/common/http';
import { catchError, switchMap, throwError } from 'rxjs';
import { inject } from '@angular/core';
import { AuthService } from '../../features/auth/services/auth.service';


// this checks if there is a token and adds it to the request

function withToken(
  req: HttpRequest<unknown>,
  token: string | null
): HttpRequest<unknown> {

  return token
    ? req.clone({
        setHeaders: {
          Authorization: `Bearer ${token}`
        }
      })
    : req;
}


// this checks if the request is one of the auth routes

function isAuthPath(url: string): boolean {

  const apiUrl = 'http://localhost:3000/api/v1';

  const authPaths = [
    '/auth/login',
    '/auth/register',
    '/auth/refresh',
    '/auth/logout'
  ];

  return authPaths.some(
    path => url.startsWith(`${apiUrl}${path}`)
  );
}


export const AuthInterceptor: HttpInterceptorFn = (req, next) => {

  const authService = inject(AuthService);

  const apiUrl = 'http://localhost:3000/api/v1';

  // dont attach the token to another server

  if (!req.url.startsWith(apiUrl)) {
    return next(req);
  }

  return next(
    withToken(req, authService.token)
  ).pipe(

    catchError((err) => {

      console.log(
        'Request failed ' + err.status
      );

      // try refresh if the access token does not work

      if (
        err.status === 401 &&
        !isAuthPath(req.url)
      ) {

        return authService.refresh().pipe(

          catchError(() => {

            authService.logout();

            return throwError(() => err);
          }),

          switchMap(newToken =>
            next(
              withToken(req, newToken)
            )
          )
        );
      }

      return throwError(() => err);
    })
  );
};