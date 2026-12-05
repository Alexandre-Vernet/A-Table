import { ChangeDetectionStrategy, Component } from '@angular/core';
import { FormsModule, ReactiveFormsModule } from "@angular/forms";
import { UserService } from '../../services/user.service';
import { Select, SelectChangeEvent } from 'primeng/select';
import { User } from '../../dto/User';
import { Router } from '@angular/router';
import { AlertService } from '../../services/alert.service';

@Component({
    selector: 'app-search-user',
    imports: [
        ReactiveFormsModule,
        FormsModule,
        Select
    ],
    templateUrl: './search-user.html',
    styleUrl: './search-user.scss',
    changeDetection: ChangeDetectionStrategy.Eager
})
export class SearchUser {

    search: string;

    users: User[] = [];

    constructor(
        private readonly userService: UserService,
        private readonly router: Router,
        private readonly alertService: AlertService
    ) {
    }

    searchUser() {
        this.userService.searchUser(this.search)
            .subscribe({
                next: (users) => {
                    this.users = users.map(user => ({
                        ...user,
                        displayName: `${ user.firstName } ${ user.lastName }`
                    }));
                },
                error: () => this.alertService.showError('Impossible de rechercher des utilisateurs')
            });
    }

    viewUserProfile(value: SelectChangeEvent) {
        const user = value as unknown as User;
        if (user && user.id) {
            this.router.navigate(['/', 'user', 'user-profile', user.id]);
        }
    }
}
