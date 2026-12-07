import { ChangeDetectionStrategy, Component, inject, OnInit } from '@angular/core';
import { InputText } from 'primeng/inputtext';
import { FormArray, FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { FloatLabel } from 'primeng/floatlabel';
import { Textarea } from 'primeng/textarea';
import { InputNumber } from 'primeng/inputnumber';
import { Select } from 'primeng/select';
import { ButtonDirective } from 'primeng/button';
import { RecipeService } from '../../services/recipe.service';
import { Message } from 'primeng/message';
import { Recipe } from '../../dto/Recipe';
import { AlertService } from '../../services/alert.service';
import { FileSelectEvent, FileUpload } from 'primeng/fileupload';
import { ActivatedRoute, Router } from '@angular/router';
import { environment } from '../../../environments/environment';
import { categories } from '../categories';
import { TableModule } from 'primeng/table';
import { duplicateIngredientsValidator } from '../../validators/duplicate-ingredients.validator';
import { getErrorMessage } from '../../utils/getErrorMessage';
import { buildRecipeFromForm } from './buildRecipeFromForm';

@Component({
    selector: 'app-create-recipe',
    imports: [
        InputText,
        ReactiveFormsModule,
        FloatLabel,
        Textarea,
        InputNumber,
        Select,
        Message,
        FileUpload,
        TableModule,
        ButtonDirective
    ],
    templateUrl: './create-recipe.html',
    styleUrl: './create-recipe.scss',
    changeDetection: ChangeDetectionStrategy.Eager
})
export class CreateRecipe implements OnInit {

    categories = categories.map(category => ({
        name: category
    }));

    placeholderSteps = "Battre les oeufs et le sucre dans un saladier\n" +
        "\n" +
        "Rajouter le beurre fondu et l'huile\n" +
        "\n" +
        "Mélanger la farine et la levure\n" +
        "Puis mélanger la moitié avec la préparation" +
        "\n" +
        "\n" +
        "Verser le lait progressivement tout en rajoutant l'autre moitié de la farine petit à petit";

    formCreateRecipe = new FormGroup({
        name: new FormControl(null, [Validators.required, Validators.minLength(5), Validators.maxLength(50)]),
        nbPerson: new FormControl(4, [Validators.required, Validators.min(1), Validators.max(50)]),
        category: new FormControl(null, [Validators.required]),
        preparationTime: new FormControl(null, [Validators.min(0), Validators.max(999)]),
        cookingTime: new FormControl(null, [Validators.min(0), Validators.max(999)]),
        image: new FormControl(null),
        note: new FormControl(null, [Validators.minLength(5), Validators.maxLength(200)]),
        ingredients: new FormArray([]),
        steps: new FormControl(null, [Validators.required, Validators.minLength(5)]),
    });

    updateRecipe: Recipe;

    loading = false;

    units = [
        'g', 'kg',
        'L', 'mL', 'cL',
        'sachet',
        'cuillère à café', 'cuillère à soupe',
        'verre',
        'pincée',
        'branche',
        'boîte',
        'brique',
        'unité',
        'tranche',
        'gousse',
        'feuille',
    ];

    isResponsive = false;

    protected readonly environment = environment;

    get ingredients() {
        return (this.formCreateRecipe.get('ingredients') as FormArray);
    }

    get ingredientsControls() {
        return (this.formCreateRecipe.get('ingredients') as FormArray).controls;
    }

    private readonly recipeService = inject(RecipeService);
    private readonly alertService = inject(AlertService);
    private readonly router = inject(Router);
    private readonly activatedRoute = inject(ActivatedRoute);

    ngOnInit() {
        this.isResponsive = window.innerWidth < 500;

        const recipeId = Number(this.activatedRoute.snapshot.paramMap.get('id'));
        if (recipeId) {
            this.recipeService.getRecipe(recipeId)
                .subscribe({
                    next: (recipe) => {
                        this.updateRecipe = recipe;
                        this.formCreateRecipe.controls.ingredients.clear();

                        recipe.ingredients.forEach(ingredient => {
                            this.formCreateRecipe.controls.ingredients.push(
                                new FormGroup({
                                    name: new FormControl(ingredient.name),
                                    quantity: new FormControl(ingredient?.quantity),
                                    unit: new FormControl(ingredient?.unit),
                                })
                            );
                        });

                        this.formCreateRecipe.patchValue({
                            name: recipe.name,
                            category: {
                                name: recipe.category
                            },
                            nbPerson: recipe.nbPerson,
                            preparationTime: recipe.preparationTime,
                            cookingTime: recipe.cookingTime,
                            image: recipe.image,
                            note: recipe.note,
                            steps: recipe.steps.map(s => s.description).join("\n\n")
                        });
                    },
                    error: (err) => {
                        this.alertService.showError(getErrorMessage(err, 'Cette recette n\'existe pas'));
                        this.router.navigate(['/']);
                    }
                });
        } else {
            this.formCreateRecipe.controls.category.setValue(this.categories[1]);
            this.addIngredient();
        }
    }

    onSelectImage(event: FileSelectEvent) {
        const file: File = event.files[0];
        if (file) {
            const reader = new FileReader();
            reader.onload = () => this.formCreateRecipe.controls.image.setValue(reader.result as string);
            reader.readAsDataURL(file);
        }
    }

    submitCreateRecipe() {
        this.loading = true;

        const recipe = buildRecipeFromForm(this.formCreateRecipe.getRawValue(), this.updateRecipe?.id);

        if (this.updateRecipe) {
            this.recipeService.updateRecipe(recipe)
                .subscribe({
                    next: (recipe) => {
                        this.alertService.showSuccess('Votre recette a bien été mise à jour');
                        this.router.navigate(['/', 'recipe', 'view-recipe', recipe.id]);
                        this.loading = false;
                    },
                    error: (err) => {
                        if (err?.error?.code === 'ERROR_CONVERT_IMAGE') {
                            this.formCreateRecipe.controls.image.setErrors({
                                ERROR_CONVERT_IMAGE: true
                            })
                        }
                        this.alertService.showError('Erreur lors de la mise à jour de votre recette');
                        this.loading = false;
                    },
                });
        } else {
            this.recipeService.createRecipe(recipe)
                .subscribe({
                    next: (recipe) => {
                        this.alertService.showSuccess('Votre recette a bien été créée');
                        this.router.navigate(['/', 'recipe', 'view-recipe', recipe.id]);
                        this.loading = false;
                    },
                    error: (err) => {
                        if (err?.error?.code === 'ERROR_CONVERT_IMAGE') {
                            this.formCreateRecipe.controls.image.setErrors({
                                ERROR_CONVERT_IMAGE: true
                            })
                        }
                        this.alertService.showError('Erreur lors de la création de votre recette');
                        this.loading = false;
                    },
                });
        }
    }

    addIngredient() {
        this.formCreateRecipe.controls.ingredients.push(
            new FormGroup({
                name: new FormControl(null, [Validators.required, duplicateIngredientsValidator]),
                quantity: new FormControl(null),
                unit: new FormControl(null),
            }),
        );
    }

    removeIngredient(index: number) {
        if (this.formCreateRecipe.controls.ingredients.length > 1) {
            this.ingredients.removeAt(index);
        } else {
            this.formCreateRecipe.controls.ingredients.reset();
        }
    }

    removeImage() {
        this.formCreateRecipe.controls.image.reset();
    }
}
