import { HttpErrorResponse, HttpHandlerFn, HttpRequest } from '@angular/common/http';
import { inject } from '@angular/core';
import { catchError, throwError } from 'rxjs';
import { UserService } from '../services/user.service';

// Keeps user$ in sync the moment the session cookie stops being valid (expired, cleared
// server-side, ...), instead of waiting for whichever component happens to notice next.
// The error is rethrown so each caller still handles/displays it as before.
export const authExpiredInterceptor = (request: HttpRequest<unknown>, next: HttpHandlerFn) => {
    const userService = inject(UserService);

    return next(request).pipe(
        catchError((err: HttpErrorResponse) => {
            if (err.status === 401) {
                userService.signOut();
            }
            return throwError(() => err);
        })
    );
};
