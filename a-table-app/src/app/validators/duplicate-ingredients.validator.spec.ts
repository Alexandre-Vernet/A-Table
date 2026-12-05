import { FormArray, FormControl, FormGroup } from '@angular/forms';
import { duplicateIngredientsValidator } from './duplicate-ingredients.validator';

const buildIngredientsArray = (names: string[]) =>
    new FormArray(names.map(name => new FormGroup({
        name: new FormControl(name, duplicateIngredientsValidator)
    })));

describe('duplicateIngredientsValidator', () => {
    it('returns null when the control has no parent form array', () => {
        const control = new FormControl('flour');
        expect(duplicateIngredientsValidator(control)).toBeNull();
    });

    it('returns null when ingredient names are unique', () => {
        const ingredients = buildIngredientsArray(['flour', 'sugar', 'eggs']);
        for (const group of ingredients.controls) {
            expect(group.get('name').errors).toBeNull();
        }
    });

    it('flags the edited control when its new value duplicates a sibling', () => {
        const ingredients = buildIngredientsArray(['flour', 'sugar', 'eggs']);

        ingredients.controls[1].get('name').setValue('flour');

        expect(ingredients.controls[1].get('name').errors).toEqual({ duplicate: true });
        expect(ingredients.controls[2].get('name').errors).toBeNull();
    });

    it('ignores empty ingredient names when checking duplicates', () => {
        const ingredients = buildIngredientsArray(['', '']);
        for (const group of ingredients.controls) {
            expect(group.get('name').errors).toBeNull();
        }
    });
});
