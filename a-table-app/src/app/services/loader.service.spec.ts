import { LoaderService } from './loader.service';

describe('LoaderService', () => {
    let service: LoaderService;
    let latest: boolean;

    beforeEach(() => {
        service = new LoaderService();
        service.loading$.subscribe(value => latest = value);
    });

    it('stays loading while a second concurrent request is still pending', () => {
        service.show();
        service.show();
        service.hide();

        expect(latest).toBe(true);
    });

    it('stops loading only once every pending request has completed', () => {
        service.show();
        service.show();

        service.hide();
        expect(latest).toBe(true);

        service.hide();
        expect(latest).toBe(false);
    });

    it('never goes below zero when hide is called without a matching show', () => {
        service.hide();
        service.show();
        service.hide();

        expect(latest).toBe(false);
    });
});
