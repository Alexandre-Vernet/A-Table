import { ChangeDetectionStrategy, Component, DestroyRef, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { catchError, EMPTY, Subject, switchMap } from 'rxjs';
import { FormsModule } from '@angular/forms';
import { Select, SelectChangeEvent } from 'primeng/select';
import { User } from '../../dto/User';
import { UserService } from '../../services/user.service';
import { Router } from '@angular/router';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { AlertService } from '../../services/alert.service';

@Component({
    selector: 'app-search-recipe',
    imports: [
        FormsModule,
        Select
    ],
    templateUrl: './search-recipe.html',
    styleUrl: './search-recipe.scss',
    changeDetection: ChangeDetectionStrategy.Eager
})
export class SearchRecipe implements OnInit {

    @Input() hideOverlay$ = new Subject<void>();
    @Input() searchUser$ = new Subject<void>;
    @Output() searchRecipes$ = new EventEmitter<string>();
    search: string;

    users: User[] = [];

    constructor(
        private readonly userService: UserService,
        private readonly router: Router,
        private readonly alertService: AlertService,
        private readonly destroyRef: DestroyRef
    ) {
    }

    ngOnInit() {
        this.searchUser$
            .pipe(
                switchMap(() => this.userService.searchUser(this.search)
                    .pipe(
                        catchError(() => {
                            this.alertService.showError('Impossible de rechercher des utilisateurs');
                            return EMPTY;
                        })
                    )
                ),
                takeUntilDestroyed(this.destroyRef)
            )
            .subscribe((users) => {
                this.showOverlayContent();
                this.users = users.map(user => ({
                    ...user,
                    displayName: `${ user.firstName } ${ user.lastName }`
                }));
            });

        this.hideOverlay$
            .pipe(takeUntilDestroyed(this.destroyRef))
            .subscribe(() => this.hideOverlayContent());
    }

    onSearchChange() {
        this.searchRecipes$.emit(this.search);
    }

    clearSearch() {
        this.search = null;
        this.searchRecipes$.emit(null);
        this.hideOverlayContent();
    }

    viewUserProfile(value: SelectChangeEvent) {
        const user = value as unknown as User;
        if (user && user.id) {
            this.router.navigate(['/', 'user', 'user-profile', user.id]);
        }
    }

    private showOverlayContent() {
        const overlayContent = (document.querySelector('.ng-trigger-overlayContentAnimation') as HTMLElement);
        if (overlayContent) {
            overlayContent.style.visibility = 'visible';
        }
    }

    private hideOverlayContent() {
        const overlayContent = (document.querySelector('.ng-trigger-overlayContentAnimation') as HTMLElement);
        if (overlayContent) {
            overlayContent.style.visibility = 'hidden';
        }
    }
}
