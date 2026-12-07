import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { RecipeService } from './recipe.service';
import { Recipe } from '../dto/Recipe';
import { environment } from '../../environments/environment';

describe('RecipeService', () => {
    let service: RecipeService;
    let httpMock: HttpTestingController;

    const recipeUrl = environment.recipeUrl();

    beforeEach(() => {
        TestBed.configureTestingModule({
            providers: [provideHttpClient(), provideHttpClientTesting()]
        });
        service = TestBed.inject(RecipeService);
        httpMock = TestBed.inject(HttpTestingController);
    });

    afterEach(() => httpMock.verify());

    it('fetches a paginated list of recipes', () => {
        service.getRecipes({ page: 1, size: 5, category: 'dessert' }).subscribe();

        const req = httpMock.expectOne(r => r.url === `${ recipeUrl }/`);
        expect(req.request.method).toBe('GET');
        expect(req.request.params.get('page')).toBe('1');
        expect(req.request.params.get('size')).toBe('5');
        expect(req.request.params.get('category')).toBe('dessert');
        req.flush({ content: [] });
    });

    it('fetches a single recipe by id', () => {
        service.getRecipe(42).subscribe();

        const req = httpMock.expectOne(`${ recipeUrl }/42`);
        expect(req.request.method).toBe('GET');
        req.flush({ id: 42 });
    });

    it('posts a new recipe', () => {
        const recipe = { name: 'Tarte' } as Recipe;
        service.createRecipe(recipe).subscribe();

        const req = httpMock.expectOne(`${ recipeUrl }/`);
        expect(req.request.method).toBe('POST');
        expect(req.request.body).toBe(recipe);
        req.flush(recipe);
    });

    it('puts an updated recipe', () => {
        const recipe = { id: 7, name: 'Tarte' } as Recipe;
        service.updateRecipe(recipe).subscribe();

        const req = httpMock.expectOne(`${ recipeUrl }/7`);
        expect(req.request.method).toBe('PUT');
        req.flush(recipe);
    });

    it('deletes a recipe', () => {
        const recipe = { id: 7 } as Recipe;
        service.deleteRecipe(recipe).subscribe();

        const req = httpMock.expectOne(`${ recipeUrl }/7`);
        expect(req.request.method).toBe('DELETE');
        req.flush({});
    });

    it('fetches a user\'s recipes', () => {
        service.getRecipesUser(3, { page: 0, size: 10 }).subscribe();

        const req = httpMock.expectOne(r => r.url === `${ recipeUrl }/user-recipes/3`);
        expect(req.request.method).toBe('GET');
        req.flush({ content: [] });
    });
});
