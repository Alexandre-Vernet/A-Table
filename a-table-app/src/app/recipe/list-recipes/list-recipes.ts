import { ChangeDetectionStrategy, Component, HostListener, inject, OnInit, ViewEncapsulation } from '@angular/core';
import { RecipeService } from '../../services/recipe.service';
import { Recipe } from '../../dto/Recipe';
import { RouterLink } from '@angular/router';
import { NgClass } from "@angular/common";
import { SearchRecipe } from "../search-recipe/search-recipe";
import { ButtonDirective } from "primeng/button";
import { Paginate } from '../../dto/Paginate';
import { FilterRecipe } from '../filter-recipe/filter-recipe';
import { Subject } from 'rxjs';
import { Filter } from '../../dto/Filter';
import { RecipeGrid } from '../recipe-grid/recipe-grid';
import { AlertService } from '../../services/alert.service';

@Component({
    selector: 'app-list-recipes',
    templateUrl: './list-recipes.html',
    styleUrl: './list-recipes.scss',
    imports: [
        RouterLink,
        SearchRecipe,
        ButtonDirective,
        NgClass,
        FilterRecipe,
        RecipeGrid
    ],
    standalone: true,
    encapsulation: ViewEncapsulation.None,
    changeDetection: ChangeDetectionStrategy.Eager
})
export class ListRecipes implements OnInit {

    filterCategory: string;
    search: string;

    recipes: Paginate<Recipe> = {
        content: [],
        pageNumber: 0,
        pageSize: 10,
        totalElements: 0,
        totalPages: 0,
        last: false,
    };
    searchUser$ = new Subject<void>;
    hideOverlay$ = new Subject<void>();

    showButtonAddRecipe = true;
    private lastScrollPosition: number;

    private readonly recipeService = inject(RecipeService);
    private readonly alertService = inject(AlertService);

    ngOnInit() {
        this.getRecipes();
    }

    private getRecipes(page?: number) {
        const filter: Filter = {
            page,
            size: this.recipes.pageSize,
            category: this.filterCategory,
            search: this.search
        };

        this.recipeService.getRecipes(filter)
            .subscribe({
                next: (paginateRecipe) => {
                    if (paginateRecipe.content.length === 0) {
                        this.searchUser$.next();
                    } else {
                        window.scroll(0, 0);
                        this.hideOverlay$.next();
                    }
                    this.recipes = paginateRecipe;
                },
                error: () => this.alertService.showError('Impossible d\'afficher les recettes')
            });
    }

    searchRecipes(search: string) {
        this.search = search;
        this.getRecipes();
    }


    filter(category: string) {
        this.filterCategory = category;
        this.getRecipes();
    }

    goToPage(page: number) {
        this.getRecipes(page);
    }

    @HostListener('window:scroll', [])
    onWindowScroll() {
        const currentScrollPosition = window.scrollY || document.documentElement.scrollTop || document.body.scrollTop || 0;

        // Scroll down and cross 100 px
        if (currentScrollPosition > this.lastScrollPosition && currentScrollPosition > 100) {
            this.showButtonAddRecipe = false;
        }
        // Scroll up
        else if (currentScrollPosition < this.lastScrollPosition) {
            this.showButtonAddRecipe = true;
        }

        this.lastScrollPosition = currentScrollPosition;
    }
}
