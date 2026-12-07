import { ChangeDetectionStrategy, Component, DestroyRef, inject, OnInit } from '@angular/core';
import { Menubar } from 'primeng/menubar';
import { MenuItem } from 'primeng/api';
import { Router, RouterLink } from '@angular/router';
import { UserService } from '../services/user.service';
import { User } from '../dto/User';
import { AlertService } from '../services/alert.service';
import { AuthService } from '../services/auth.service';
import { Ripple } from 'primeng/ripple';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';

@Component({
    selector: 'app-navbar',
    imports: [
        Menubar,
        Ripple,
        RouterLink
    ],
    templateUrl: './navbar.html',
    styleUrl: './navbar.scss',
    changeDetection: ChangeDetectionStrategy.Eager
})
export class Navbar implements OnInit {

    items: MenuItem[] = [];
    user: User;

    private readonly destroyRef = inject(DestroyRef);
    private readonly router = inject(Router);
    private readonly userService = inject(UserService);
    private readonly alertService = inject(AlertService);
    private readonly authService = inject(AuthService);

    ngOnInit() {
        const baseItems: MenuItem[] = [
            {
                label: 'Accueil',
                icon: 'pi pi-home',
                command: () => this.router.navigate(['/'])
            },
        ];

        this.userService.user$
            .pipe(takeUntilDestroyed(this.destroyRef))
            .subscribe({
                next: (user) => {
                    if (user) {
                        this.user = user;
                        this.items = [
                            ...baseItems,
                            {
                                label: 'Mes recettes créées',
                                icon: 'pi pi-user',
                                command: () => this.router.navigate(['user', 'user-profile', user?.id])
                            },
                            {
                                label: 'Mes recettes sauvegardées',
                                icon: 'pi pi-heart',
                                command: () => this.router.navigate(['recipe', 'recipes-saved'])
                            },
                            {
                                label: 'Paramètres',
                                icon: 'pi pi-cog',
                                command: () => this.router.navigate(['user', 'settings'])
                            },
                            {
                                label: 'Se déconnecter',
                                icon: 'pi pi-sign-out',
                                command: () => {
                                    this.authService.logout()
                                        .subscribe(() => {
                                            this.alertService.showSuccess('Vous avez été déconnecté');
                                            this.items = baseItems;
                                            this.router.navigate(['/']);
                                        });
                                }
                            }
                        ];
                    } else {
                        this.items = [
                            ...baseItems,
                            {
                                label: 'Se connecter',
                                icon: 'pi pi-sign-in',
                                command: () => this.router.navigate(['auth', 'login'])
                            }
                        ];
                    }
                },
                error: () => this.items = [
                    ...baseItems,
                    {
                        label: 'Se connecter',
                        icon: 'pi pi-sign-in',
                        command: () => this.router.navigate(['auth', 'login'])
                    }
                ]
            });
    }
}
