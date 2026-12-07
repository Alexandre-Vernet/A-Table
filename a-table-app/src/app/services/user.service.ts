import { inject, Injectable } from '@angular/core';
import { environment } from '../../environments/environment';
import { User } from '../dto/User';
import { BehaviorSubject, catchError, of, tap } from 'rxjs';
import { HttpClient } from '@angular/common/http';
import { AlertService } from './alert.service';

@Injectable({
    providedIn: 'root'
})
export class UserService {

    private readonly http = inject(HttpClient);
    private readonly alertService = inject(AlertService);

    private readonly userUrl = environment.userUrl();

    private readonly user = new BehaviorSubject<User>(null);
    user$ = this.user.asObservable();

    getCurrentUser() {
        if (this.user?.value) {
            return of(this.user.value);
        }

        return this.http.get<User>(`${ this.userUrl }/me`)
            .pipe(
                tap(user => {
                    if (user) {
                        this.alertService.clear();
                        this.user.next(user);
                    } else {
                        this.signOut();
                    }
                }),
                catchError(() => {
                    this.signOut();
                    return of(null);
                })
            );
    }

    getUser(userId: number) {
        return this.http.get<User>(`${ this.userUrl }/${ userId }`)
    }

    updateUser(user: User) {
        return this.http.patch<User>(`${ this.userUrl }/`, user);
    }

    deactivateAccount() {
        return this.http.get<void>(`${ this.userUrl }/deactivate`);
    }


    // Clears the local session state only; the httpOnly cookie itself can only be cleared by
    // the server, see AuthService.logout().
    signOut() {
        this.user.next(null);
    }

    searchUser(search: string) {
        return this.http.get<User[]>(`${ this.userUrl }/search`, {
            params: { search }
        });
    }
}
