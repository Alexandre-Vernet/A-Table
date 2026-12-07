import { buildRecipeFromForm, CreateRecipeFormValue } from './buildRecipeFromForm';

const baseFormValue: CreateRecipeFormValue = {
    name: 'tarte aux pommes',
    category: { name: 'dessert' },
    nbPerson: 4,
    preparationTime: 0,
    cookingTime: 30,
    image: 'data:image/png;base64,abc',
    note: '',
    ingredients: [
        { name: 'pomme', quantity: 3, unit: 'unité' }
    ],
    steps: 'Éplucher les pommes\n\nCuire 30 minutes'
};

describe('buildRecipeFromForm', () => {
    it('capitalizes the recipe and ingredient names', () => {
        const recipe = buildRecipeFromForm(baseFormValue);
        expect(recipe.name).toBe('Tarte aux pommes');
        expect(recipe.ingredients[0].name).toBe('Pomme');
    });

    it('turns category into a plain string', () => {
        expect(buildRecipeFromForm(baseFormValue).category).toBe('dessert');
    });

    it('turns 0 preparation/cooking time into null, keeps non-zero values', () => {
        const recipe = buildRecipeFromForm(baseFormValue);
        expect(recipe.preparationTime).toBeNull();
        expect(recipe.cookingTime).toBe(30);
    });

    it('turns an empty note into null', () => {
        expect(buildRecipeFromForm(baseFormValue).note).toBeNull();
        expect(buildRecipeFromForm({ ...baseFormValue, note: 'Un conseil' }).note).toBe('Un conseil');
    });

    it('splits steps on blank lines, numbers them, and drops empty ones', () => {
        const recipe = buildRecipeFromForm({ ...baseFormValue, steps: 'Étape 1\n\n\n\nÉtape 2' });
        expect(recipe.steps).toEqual([
            { stepNumber: 1, description: 'Étape 1' },
            { stepNumber: 2, description: 'Étape 2' }
        ]);
    });

    it('has no id when creating a recipe', () => {
        expect(buildRecipeFromForm(baseFormValue).id).toBeUndefined();
    });

    it('keeps the existing id when updating a recipe', () => {
        expect(buildRecipeFromForm(baseFormValue, 42).id).toBe(42);
    });
});
