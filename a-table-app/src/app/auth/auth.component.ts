import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';

@Component({
    selector: 'app-auth',
    templateUrl: './auth.component.html',
    styleUrls: ['./auth.component.scss'],
    imports: [
        RouterOutlet
    ],
    changeDetection: ChangeDetectionStrategy.Eager
})
export class AuthComponent {}
