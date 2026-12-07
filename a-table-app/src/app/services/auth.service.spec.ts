import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { of } from 'rxjs';
import { AuthService } from './auth.service';
import { UserService } from './user.service';
import { User } from '../dto/User';
import { environment } from '../../environments/environment';

describe('AuthService', () => {
    let service: AuthService;
    let httpMock: HttpTestingController;
    let userServiceMock: { getCurrentUser: jest.Mock, signOut: jest.Mock };

    const authUrl = environment.authUrl();

    beforeEach(() => {
        userServiceMock = {
            getCurrentUser: jest.fn().mockReturnValue(of({ id: 1 } as User)),
            signOut: jest.fn()
        };

        TestBed.configureTestingModule({
            providers: [
                provideHttpClient(),
                provideHttpClientTesting(),
                { provide: UserService, useValue: userServiceMock }
            ]
        });
        service = TestBed.inject(AuthService);
        httpMock = TestBed.inject(HttpTestingController);
    });

    afterEach(() => httpMock.verify());

    it('logs in, then fetches the current user', () => {
        const credentials: User = { email: 'a@b.com', password: 'secret' };
        let result: User;

        service.login(credentials).subscribe(u => result = u);

        const req = httpMock.expectOne(`${ authUrl }/login`);
        expect(req.request.method).toBe('POST');
        expect(req.request.body).toBe(credentials);
        req.flush(null);

        expect(userServiceMock.getCurrentUser).toHaveBeenCalled();
        expect(result).toEqual({ id: 1 });
    });

    it('registers a new user', () => {
        const newUser: User = { email: 'a@b.com', password: 'secret' };
        service.register(newUser).subscribe();

        const req = httpMock.expectOne(`${ authUrl }/register`);
        expect(req.request.method).toBe('POST');
        req.flush(newUser);
    });

    it('logs out and clears the local session', () => {
        service.logout().subscribe();

        const req = httpMock.expectOne(`${ authUrl }/logout`);
        expect(req.request.method).toBe('POST');
        req.flush(null);

        expect(userServiceMock.signOut).toHaveBeenCalled();
    });

    it('requests a password reset email', () => {
        service.sendEmailForgotPassword('a@b.com').subscribe();

        const req = httpMock.expectOne(`${ authUrl }/send-email-reset-password`);
        expect(req.request.method).toBe('POST');
        req.flush({ token: 'abc' });
    });

    it('updates the password for a given user', () => {
        service.updatePassword(1, 'newPassword').subscribe();

        const req = httpMock.expectOne(`${ authUrl }/reset-password/1`);
        expect(req.request.method).toBe('PATCH');
        req.flush({});
    });

    it('verifies a reset-password token', () => {
        service.verifyToken('some-jwt').subscribe();

        const req = httpMock.expectOne(`${ authUrl }/verify-token`);
        expect(req.request.method).toBe('POST');
        expect(req.request.body).toBe('some-jwt');
        req.flush({ id: 1 });
    });
});
