import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { AuthService } from '../../services/auth.service';
import { Router, RouterLink } from '@angular/router';
import { NgClass } from '@angular/common';
import { Message } from 'primeng/message';
import { ForgotPassword } from '../forgot-password/forgot-password';
import { User } from '../../dto/User';

@Component({
    selector: 'app-login',
    templateUrl: './login.html',
    styleUrls: ['../auth.scss'],
    imports: [
        ReactiveFormsModule,
        RouterLink,
        NgClass,
        Message,
        ForgotPassword
    ],
    changeDetection: ChangeDetectionStrategy.Eager
})
export class Login {

    formSignIn = new FormGroup({
        email: new FormControl('', [Validators.required, Validators.email]),
        password: new FormControl('', [Validators.required, Validators.minLength(6)])
    });

    showDialogForgotPassword: boolean;

    private readonly authService = inject(AuthService);
    private readonly router = inject(Router);

    signIn() {
        const {
            email,
            password
        } = this.formSignIn.value;

        const user: User = {
            email,
            password
        };

        this.authService.login(user)
            .subscribe({
                next: () => this.router.navigateByUrl('/'),
                error: () => this.formSignIn.setErrors({
                    invalidCredential: 'Email ou mot de passe invalide'
                })
            });
    }
}
