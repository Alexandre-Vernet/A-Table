import { ChangeDetectionStrategy, Component, DestroyRef, inject, OnInit } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { switchMap } from 'rxjs';
import { UserService } from '../../services/user.service';
import { User } from '../../dto/User';
import { FloatLabel } from 'primeng/floatlabel';
import { InputText } from 'primeng/inputtext';
import { FormControl, FormGroup, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { ButtonDirective } from 'primeng/button';
import { Router } from '@angular/router';
import { AlertService } from '../../services/alert.service';
import { AuthService } from '../../services/auth.service';
import { InputPassword } from 'primeng/inputpassword';
import { Message } from 'primeng/message';
import { ConfirmationService } from 'primeng/api';
import { ConfirmDialog } from 'primeng/confirmdialog';
import { getErrorMessage } from '../../utils/getErrorMessage';

@Component({
    selector: 'app-settings',
    imports: [
        FloatLabel,
        InputText,
        FormsModule,
        ButtonDirective,
        ReactiveFormsModule,
        InputPassword,
        Message,
        ConfirmDialog
    ],
    providers: [ConfirmationService],
    templateUrl: './settings.html',
    styleUrl: './settings.scss',
    changeDetection: ChangeDetectionStrategy.Eager
})
export class Settings implements OnInit {

    formSignUp = new FormGroup({
        email: new FormControl(null, [Validators.required, Validators.email]),
        password: new FormControl(null, [Validators.minLength(6)]),
        confirmPassword: new FormControl(null, [Validators.minLength(6)]),
        firstName: new FormControl(null, [Validators.minLength(3), Validators.maxLength(50)]),
        lastName: new FormControl(null, [Validators.minLength(3), Validators.maxLength(50)]),
    });

    private readonly destroyRef = inject(DestroyRef);
    private readonly userService = inject(UserService);
    private readonly router = inject(Router);
    private readonly alertService = inject(AlertService);
    private readonly authService = inject(AuthService);
    private readonly confirmationService = inject(ConfirmationService);

    ngOnInit() {
        this.userService.user$
            .pipe(takeUntilDestroyed(this.destroyRef))
            .subscribe(user => {
                if (user) {
                    this.formSignUp.patchValue({
                        firstName: user.firstName,
                        lastName: user.lastName,
                        email: user.email,
                    });
                }
            });
    }

    updateUser() {
        const { firstName, lastName, password } = this.formSignUp.value;

        const user: User = {};

        if (firstName) {
            user.firstName = firstName.trim();
        }

        if (lastName) {
            user.lastName = lastName.trim();
        }

        if (password) {
            user.password = password.trim();
        }

        if (Object.keys(user).length === 0) {
            this.alertService.showInfo('Aucune information à mettre à jour');
            return;
        }

        this.userService.updateUser(user)
            .subscribe({
                next: () => this.alertService.showSuccess('Vos informations ont été mises à jour avec succès'),
                error: (err) => this.alertService.showError(getErrorMessage(err, 'Impossible de mettre à jour vos informations')),
            });
    }

    confirmDeactivateAccount(event: Event) {
        this.confirmationService.confirm({
            target: event.target as EventTarget,
            message: 'Voulez-vous vraiment désactiver votre compte ?',
            header: 'Important',
            icon: 'pi pi-info-circle',
            rejectButtonProps: {
                label: 'Non',
                severity: 'secondary',
                outlined: true,
            },
            acceptButtonProps: {
                label: 'Désactiver',
                severity: 'danger',
            },

            accept: () => {
                this.deactivateAccount();
            },
        });
    }

    private deactivateAccount() {
        this.userService.deactivateAccount()
            .pipe(switchMap(() => this.authService.logout()))
            .subscribe({
                next: () => {
                    this.router.navigateByUrl('/');
                    this.alertService.showSuccess('Votre compte a bien été désactivé');
                },
                error: (err) => this.alertService.showError(getErrorMessage(err, 'Impossible de désactiver votre compte'))
            })
    }
}
