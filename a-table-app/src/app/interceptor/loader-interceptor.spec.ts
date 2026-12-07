import { TestBed } from '@angular/core/testing';
import { HttpHandlerFn, HttpRequest } from '@angular/common/http';
import { of, throwError } from 'rxjs';
import { loaderInterceptor } from './loader-interceptor';
import { LoaderService } from '../services/loader.service';

describe('loaderInterceptor', () => {
    let loaderServiceMock: { show: jest.Mock, hide: jest.Mock };

    beforeEach(() => {
        loaderServiceMock = { show: jest.fn(), hide: jest.fn() };

        TestBed.configureTestingModule({
            providers: [{ provide: LoaderService, useValue: loaderServiceMock }]
        });
    });

    const run = (next: HttpHandlerFn) =>
        TestBed.runInInjectionContext(() => loaderInterceptor(new HttpRequest('GET', '/api/recipe/'), next));

    it('shows the loader before the request and hides it once it completes', () => {
        const next: HttpHandlerFn = jest.fn().mockReturnValue(of('ok'));
        let result: string;

        run(next).subscribe(value => result = value);

        expect(result).toBe('ok');
        expect(loaderServiceMock.show).toHaveBeenCalled();
        expect(loaderServiceMock.hide).toHaveBeenCalled();
    });

    it('still hides the loader when the request fails', () => {
        const next: HttpHandlerFn = jest.fn().mockReturnValue(throwError(() => new Error('boom')));
        let caught: unknown;

        run(next).subscribe({ error: (err) => caught = err });

        expect(caught).toBeInstanceOf(Error);
        expect(loaderServiceMock.hide).toHaveBeenCalled();
    });
});
