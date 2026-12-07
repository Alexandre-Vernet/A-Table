import { Routes } from '@angular/router';
import { authGuard } from './auth/auth.guard';

export const routes: Routes = [
    {
        path: 'recipe',
        children: [
            {
                path: 'list-recipes',
                loadComponent: () => import('./recipe/list-recipes/list-recipes').then(m => m.ListRecipes),
            },
            {
                path: 'view-recipe/:id',
                loadComponent: () => import('./recipe/view-recipe/view-recipe').then(m => m.ViewRecipe),
            },
            {
                path: 'create-recipe',
                loadComponent: () => import('./recipe/create-recipe/create-recipe').then(m => m.CreateRecipe),
                canActivate: [authGuard]
            },
            {
                path: 'update-recipe/:id',
                loadComponent: () => import('./recipe/create-recipe/create-recipe').then(m => m.CreateRecipe),
                canActivate: [authGuard]
            },
            {
                path: 'recipes-saved',
                loadComponent: () => import('./recipe/recipes-saved/recipes-saved').then(m => m.RecipesSaved),
                canActivate: [authGuard]
            },
            {
                path: '**',
                redirectTo: 'list-recipes',
            },
        ]
    },
    {
        path: 'user',
        children: [
            {
                path: 'user-profile/:id',
                loadComponent: () => import('./user/user-profile/user-profile').then(m => m.UserProfile)
            },
            {
                path: 'settings',
                loadComponent: () => import('./auth/settings/settings').then(m => m.Settings),
                canActivate: [authGuard]
            },
        ]
    },
    {
        path: 'auth',
        children: [
            {
                path: 'login',
                loadComponent: () => import('./auth/login/login').then(m => m.Login)
            },
            {
                path: 'register',
                loadComponent: () => import('./auth/register/register').then(m => m.Register)
            },
            {
                path: 'reset-password',
                loadComponent: () => import('./auth/reset-password/reset-password').then(m => m.ResetPassword)
            },
            {
                path: '**',
                redirectTo: 'login'
            }
        ]
    },
    {
        path: '**',
        redirectTo: 'recipe',
        pathMatch: 'full'
    }
];
