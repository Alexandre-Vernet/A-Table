import { TestBed } from '@angular/core/testing';
import { HttpErrorResponse, HttpHandlerFn, HttpRequest } from '@angular/common/http';
import { of, throwError } from 'rxjs';
import { authExpiredInterceptor } from './auth-expired.interceptor';
import { UserService } from '../services/user.service';

describe('authExpiredInterceptor', () => {
    let userServiceMock: { signOut: jest.Mock };

    beforeEach(() => {
        userServiceMock = { signOut: jest.fn() };

        TestBed.configureTestingModule({
            providers: [{ provide: UserService, useValue: userServiceMock }]
        });
    });

    const run = (next: HttpHandlerFn) =>
        TestBed.runInInjectionContext(() => authExpiredInterceptor(new HttpRequest('GET', '/api/users/me'), next));

    it('signs out locally when the backend responds 401', (done) => {
        const next: HttpHandlerFn = jest.fn().mockReturnValue(
            throwError(() => new HttpErrorResponse({ status: 401 }))
        );

        run(next).subscribe({
            error: () => {
                expect(userServiceMock.signOut).toHaveBeenCalled();
                done();
            }
        });
    });

    it('does not sign out on other errors', (done) => {
        const next: HttpHandlerFn = jest.fn().mockReturnValue(
            throwError(() => new HttpErrorResponse({ status: 500 }))
        );

        run(next).subscribe({
            error: () => {
                expect(userServiceMock.signOut).not.toHaveBeenCalled();
                done();
            }
        });
    });

    it('passes successful responses through untouched', (done) => {
        const next: HttpHandlerFn = jest.fn().mockReturnValue(of('ok'));

        run(next).subscribe(result => {
            expect(result).toBe('ok');
            expect(userServiceMock.signOut).not.toHaveBeenCalled();
            done();
        });
    });
});
