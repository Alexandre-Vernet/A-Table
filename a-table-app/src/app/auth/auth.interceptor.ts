import { HttpHandlerFn, HttpRequest } from '@angular/common/http';

// The session is an httpOnly cookie the browser attaches on its own; this only has to make
// sure it's actually sent on cross-origin requests (app and API live on different subdomains).
export const authInterceptor = (request: HttpRequest<unknown>, next: HttpHandlerFn) => {
    return next(request.clone({ withCredentials: true }));
};
