import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { UserService } from './user.service';
import { AlertService } from './alert.service';
import { User } from '../dto/User';
import { environment } from '../../environments/environment';

describe('UserService', () => {
    let service: UserService;
    let httpMock: HttpTestingController;
    let alertServiceMock: { clear: jest.Mock };

    const userUrl = environment.userUrl();

    beforeEach(() => {
        alertServiceMock = { clear: jest.fn() };

        TestBed.configureTestingModule({
            providers: [
                provideHttpClient(),
                provideHttpClientTesting(),
                { provide: AlertService, useValue: alertServiceMock }
            ]
        });
        service = TestBed.inject(UserService);
        httpMock = TestBed.inject(HttpTestingController);
    });

    afterEach(() => httpMock.verify());

    it('fetches the current user and caches it', () => {
        const user = { id: 1, email: 'a@b.com' } as User;
        let emitted: User;

        service.getCurrentUser().subscribe(u => emitted = u);
        httpMock.expectOne(`${ userUrl }/me`).flush(user);

        expect(emitted).toEqual(user);
        expect(alertServiceMock.clear).toHaveBeenCalled();

        let second: User;
        service.getCurrentUser().subscribe(u => second = u);
        httpMock.expectNone(`${ userUrl }/me`);
        expect(second).toEqual(user);
    });

    it('signs out when the backend returns no user', () => {
        let emitted: User;
        let afterSignOut: User;

        service.getCurrentUser().subscribe(u => emitted = u);
        httpMock.expectOne(`${ userUrl }/me`).flush(null);

        expect(emitted).toBeNull();
        service.user$.subscribe(u => afterSignOut = u);
        expect(afterSignOut).toBeNull();
    });

    it('signs out when the request fails', () => {
        let emitted: User;

        service.getCurrentUser().subscribe(u => emitted = u);
        httpMock.expectOne(`${ userUrl }/me`).flush('Unauthorized', { status: 401, statusText: 'Unauthorized' });

        expect(emitted).toBeNull();
    });

    it('fetches a user by id', () => {
        service.getUser(5).subscribe();
        const req = httpMock.expectOne(`${ userUrl }/5`);
        expect(req.request.method).toBe('GET');
        req.flush({ id: 5 });
    });

    it('patches the current user', () => {
        service.updateUser({ firstName: 'Alex' }).subscribe();
        const req = httpMock.expectOne(`${ userUrl }/`);
        expect(req.request.method).toBe('PATCH');
        req.flush({});
    });

    it('deactivates the account', () => {
        service.deactivateAccount().subscribe();
        const req = httpMock.expectOne(`${ userUrl }/deactivate`);
        expect(req.request.method).toBe('GET');
        req.flush(null);
    });

    it('searches users', () => {
        service.searchUser('alex').subscribe();
        const req = httpMock.expectOne(r => r.url === `${ userUrl }/search`);
        expect(req.request.params.get('search')).toBe('alex');
        req.flush([]);
    });

    it('clears the local user on sign out', () => {
        let latest: User;
        service.user$.subscribe(u => latest = u);

        service.signOut();

        expect(latest).toBeNull();
    });
});
