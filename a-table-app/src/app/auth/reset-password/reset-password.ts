import { ChangeDetectionStrategy, Component, inject, OnInit } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { NgClass } from '@angular/common';
import { ButtonDirective } from 'primeng/button';
import { Dialog } from 'primeng/dialog';
import { FloatLabel } from 'primeng/floatlabel';
import { InputPassword } from 'primeng/inputpassword';
import { Message } from 'primeng/message';
import { User } from '../../dto/User';
import { AlertService } from '../../services/alert.service';
import { AuthService } from '../../services/auth.service';
import { getErrorMessage } from '../../utils/getErrorMessage';

@Component({
    selector: 'app-reset-password',
    templateUrl: './reset-password.html',
    styleUrls: ['./reset-password.scss'],
    imports: [
        ReactiveFormsModule,
        NgClass,
        ButtonDirective,
        Dialog,
        FloatLabel,
        InputPassword,
        Message
    ],
    standalone: true,
    changeDetection: ChangeDetectionStrategy.Eager
})
export class ResetPassword implements OnInit {
    formResetPassword = new FormGroup({
        newPassword: new FormControl('', [Validators.required, Validators.minLength(6)]),
        confirmPassword: new FormControl('', [Validators.required, Validators.minLength(6)])
    });

    user: User;

    isLoading = false;

    private readonly authService = inject(AuthService);
    private readonly router = inject(Router);
    private readonly activatedRoute = inject(ActivatedRoute);
    private readonly alertService = inject(AlertService);

    ngOnInit() {
        const token = this.activatedRoute.snapshot.queryParamMap.get('token');
        this.authService.verifyToken(token)
            .subscribe({
                next: (user) => this.user = user,
                error: () => {
                    this.alertService.showError('Le lien de réinitialisation du mot de passe est invalide ou a expiré.');
                    this.redirectToSignIn();
                }
            });
    }

    redirectToSignIn() {
        this.router.navigate(['/auth/login']);
    }

    submitForm() {
        if (!this.formResetPassword.valid) {
            return;
        }
        const { newPassword, confirmPassword } = this.formResetPassword.value;
        if (newPassword !== confirmPassword) {
            this.formResetPassword.setErrors({ error: 'Les mots de passe ne correspondent pas' });
            return;
        }
        this.isLoading = true;
        this.resetPassword();
    }

    resetPassword() {
        const userId = this.user.id;
        const password = this.formResetPassword.controls.newPassword.value;

        this.authService.updatePassword(userId, password)
            .subscribe({
                next: () => {
                    this.alertService.showSuccess('Votre mot de passe a bien été changé')
                    this.formResetPassword.reset();
                    this.router.navigate(['/auth/login']);
                },
                error: (err) => {
                    this.formResetPassword.setErrors({ error: getErrorMessage(err, 'Une erreur s\'est produite') });
                    this.isLoading = false;
                }
            });
    }
}
