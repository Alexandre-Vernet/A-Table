import { ChangeDetectionStrategy, Component, inject, OnInit, ViewEncapsulation } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { UserService } from '../../services/user.service';
import { User } from '../../dto/User';
import { AlertService } from '../../services/alert.service';
import { Paginate } from '../../dto/Paginate';
import { Recipe } from '../../dto/Recipe';
import { RecipeService } from '../../services/recipe.service';
import { tap } from 'rxjs';
import { FilterRecipe } from '../../recipe/filter-recipe/filter-recipe';
import { Filter } from '../../dto/Filter';
import { RecipeGrid } from '../../recipe/recipe-grid/recipe-grid';
import { getErrorMessage } from '../../utils/getErrorMessage';

@Component({
    selector: 'app-user-profile',
    imports: [
        FilterRecipe,
        RecipeGrid
    ],
    templateUrl: './user-profile.html',
    styleUrl: './user-profile.scss',
    encapsulation: ViewEncapsulation.None,
    changeDetection: ChangeDetectionStrategy.Eager
})
export class UserProfile implements OnInit {

    user: User;
    recipes: Paginate<Recipe> = {
        content: [],
        pageNumber: 0,
        pageSize: 10,
        totalElements: 0,
        totalPages: 0,
        last: false,
    };

    filterCategory: string;

    private readonly router = inject(Router);
    private readonly route = inject(ActivatedRoute);
    private readonly userService = inject(UserService);
    private readonly recipeService = inject(RecipeService);
    private readonly alertService = inject(AlertService);

    ngOnInit() {
        const userId = this.route.snapshot.params['id'];
        this.userService.getUser(userId)
            .pipe(
                tap((user) => {
                    this.user = user;
                    this.getRecipesUser();
                })
            )
            .subscribe({
                error: (err => {
                    this.alertService.showError(getErrorMessage(err, 'Impossible d\'accéder à cette page'));
                    this.router.navigate(['/']);
                })
            });
    }

    filter(category: string) {
        this.filterCategory = category;
        this.getRecipesUser();
    }

    goToPage(page: number) {
        this.getRecipesUser(page);
    }


    private getRecipesUser(page = 0) {
        const filter: Filter = {
            page,
            size: this.recipes.pageSize,
            category: this.filterCategory,
        };
        this.recipeService.getRecipesUser(this.user.id, filter)
            .subscribe({
                next: (recipes) => this.recipes = recipes,
                error: () => this.alertService.showError('Impossible de récupérer les recettes de cet utilisateur')
            })
    }
}
