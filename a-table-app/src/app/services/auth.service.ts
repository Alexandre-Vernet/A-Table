import { inject, Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { switchMap, tap } from 'rxjs';
import { environment } from '../../environments/environment';
import { User } from '../dto/User';
import { UserService } from './user.service';

@Injectable({
    providedIn: 'root'
})
export class AuthService {

    private readonly http = inject(HttpClient);
    private readonly userService = inject(UserService);

    private readonly authUrl = environment.authUrl();

    login(user: User) {
        return this.http.post<void>(`${ this.authUrl }/login`, user)
            .pipe(switchMap(() => this.userService.getCurrentUser()));
    }

    register(user: User) {
        return this.http.post<User>(`${ this.authUrl }/register`, user);
    }

    logout() {
        return this.http.post<void>(`${ this.authUrl }/logout`, null)
            .pipe(tap(() => this.userService.signOut()));
    }


    sendEmailForgotPassword(email: string) {
        return this.http.post<{ token: string }>(`${ this.authUrl }/send-email-reset-password`, email);
    }

    updatePassword(userId: number, password: string) {
        return this.http.patch(`${ this.authUrl }/reset-password/${ userId }`, password);
    }

    verifyToken(token: string) {
        return this.http.post<User>(`${ this.authUrl }/verify-token`, token);
    }
}
