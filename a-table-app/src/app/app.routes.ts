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
                loadComponent: () => import('./auth/settings/settings.component').then(m => m.SettingsComponent),
                canActivate: [authGuard]
            },
        ]
    },
    {
        path: 'auth',
        children: [
            {
                path: 'login',
                loadComponent: () => import('./auth/login/login.component').then(m => m.LoginComponent)
            },
            {
                path: 'register',
                loadComponent: () => import('./auth/register/register.component').then(m => m.RegisterComponent)
            },
            {
                path: 'reset-password',
                loadComponent: () => import('./auth/reset-password/reset-password.component').then(m => m.ResetPasswordComponent)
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
