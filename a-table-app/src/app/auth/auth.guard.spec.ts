import { TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { of, throwError } from 'rxjs';
import { authGuard } from './auth.guard';
import { UserService } from '../services/user.service';
import { AlertService } from '../services/alert.service';
import { User } from '../dto/User';

describe('authGuard', () => {
    let userServiceMock: { getCurrentUser: jest.Mock };
    let alertServiceMock: { showError: jest.Mock };
    let routerMock: { navigate: jest.Mock };

    beforeEach(() => {
        userServiceMock = { getCurrentUser: jest.fn() };
        alertServiceMock = { showError: jest.fn() };
        routerMock = { navigate: jest.fn() };

        TestBed.configureTestingModule({
            providers: [
                { provide: UserService, useValue: userServiceMock },
                { provide: AlertService, useValue: alertServiceMock },
                { provide: Router, useValue: routerMock },
            ],
        });
    });

    const runGuard = () => TestBed.runInInjectionContext(() => authGuard());

    it('allows navigation when a user is logged in', (done) => {
        userServiceMock.getCurrentUser.mockReturnValue(of({ id: 1 } as User));

        (runGuard() as ReturnType<typeof of<boolean>>).subscribe(result => {
            expect(result).toBe(true);
            expect(routerMock.navigate).not.toHaveBeenCalled();
            done();
        });
    });

    it('redirects to login and shows an alert when no user is logged in', (done) => {
        userServiceMock.getCurrentUser.mockReturnValue(of(null));

        (runGuard() as ReturnType<typeof of<boolean>>).subscribe(result => {
            expect(result).toBe(false);
            expect(alertServiceMock.showError).toHaveBeenCalled();
            expect(routerMock.navigate).toHaveBeenCalledWith(['/auth/login']);
            done();
        });
    });

    it('redirects to login when getCurrentUser errors', (done) => {
        userServiceMock.getCurrentUser.mockReturnValue(throwError(() => new Error('network error')));

        (runGuard() as ReturnType<typeof of<boolean>>).subscribe(result => {
            expect(result).toBe(false);
            expect(routerMock.navigate).toHaveBeenCalledWith(['/auth/login']);
            done();
        });
    });
});
