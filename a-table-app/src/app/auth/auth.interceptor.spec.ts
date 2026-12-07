import { HttpHandlerFn, HttpRequest } from '@angular/common/http';
import { authInterceptor } from './auth.interceptor';

describe('authInterceptor', () => {
    it('marks the request to send/receive cookies cross-origin', () => {
        const request = new HttpRequest('GET', '/api/recipe/');
        const next: HttpHandlerFn = jest.fn().mockReturnValue('handled');

        const result = authInterceptor(request, next);

        expect(next).toHaveBeenCalledWith(expect.objectContaining({ withCredentials: true }));
        expect(result).toBe('handled');
    });
});
