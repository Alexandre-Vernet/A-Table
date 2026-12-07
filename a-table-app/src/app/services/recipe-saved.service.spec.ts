import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { RecipeSavedService } from './recipe-saved.service';
import { Recipe } from '../dto/Recipe';
import { environment } from '../../environments/environment';

describe('RecipeSavedService', () => {
    let service: RecipeSavedService;
    let httpMock: HttpTestingController;

    const recipeSavedUrl = environment.recipeSavedUrl();

    beforeEach(() => {
        TestBed.configureTestingModule({
            providers: [provideHttpClient(), provideHttpClientTesting()]
        });
        service = TestBed.inject(RecipeSavedService);
        httpMock = TestBed.inject(HttpTestingController);
    });

    afterEach(() => httpMock.verify());

    it('fetches the saved recipes with filter params', () => {
        service.getSavedRecipes({ page: 0, size: 10, search: 'tarte' }).subscribe();

        const req = httpMock.expectOne(r => r.url === `${ recipeSavedUrl }/`);
        expect(req.request.method).toBe('GET');
        expect(req.request.params.get('search')).toBe('tarte');
        req.flush({ content: [] });
    });

    it('checks whether a recipe is saved', () => {
        const recipe = { id: 1 } as Recipe;
        service.isRecipeSaved(recipe).subscribe();

        const req = httpMock.expectOne(`${ recipeSavedUrl }/is-recipe-saved`);
        expect(req.request.method).toBe('POST');
        expect(req.request.body).toBe(recipe);
        req.flush(true);
    });

    it('toggles whether a recipe is saved', () => {
        const recipe = { id: 1 } as Recipe;
        service.toggleRecipeSaved(recipe).subscribe();

        const req = httpMock.expectOne(`${ recipeSavedUrl }/`);
        expect(req.request.method).toBe('POST');
        req.flush(null);
    });
});
