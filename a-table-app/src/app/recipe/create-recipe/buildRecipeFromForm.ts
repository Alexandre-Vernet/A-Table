import { Ingredient } from '../../dto/Ingredient';
import { Recipe } from '../../dto/Recipe';
import { RecipeStep } from '../../dto/RecipeStep';
import { emptyToNull } from '../../utils/emptyToNull';
import { zeroToNull } from '../../utils/zeroToNull';

export interface CreateRecipeFormValue {
    name: string;
    category: { name: string };
    nbPerson: number;
    preparationTime: number;
    cookingTime: number;
    image: string;
    note: string;
    ingredients: Ingredient[];
    steps: string;
}

export const buildRecipeFromForm = (formValue: CreateRecipeFormValue, existingRecipeId?: number): Recipe => {
    const { name, category, nbPerson, preparationTime, cookingTime, image, note, ingredients, steps } = formValue;

    return {
        id: existingRecipeId,
        name: capitalize(name),
        category: category.name,
        nbPerson,
        preparationTime: zeroToNull(preparationTime),
        cookingTime: zeroToNull(cookingTime),
        image,
        note: emptyToNull(note),
        ingredients: parseIngredients(ingredients),
        steps: parseSteps(steps)
    };
};

const capitalize = (value: string): string => `${ value.charAt(0).toUpperCase() }${ value.slice(1) }`;

const parseIngredients = (ingredients: Ingredient[]): Ingredient[] =>
    ingredients.map(ingredient => ({
        name: capitalize(ingredient.name),
        quantity: ingredient.quantity,
        unit: ingredient.unit
    }));

const parseSteps = (steps: string): RecipeStep[] =>
    steps.trim()
        .split('\n\n')
        .filter(step => step.trim() !== '')
        .map((description, i) => ({
            stepNumber: i + 1,
            description
        }));
