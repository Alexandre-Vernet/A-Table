import { ChangeDetectionStrategy, Component, EventEmitter, Input, Output } from '@angular/core';
import { categories } from '../categories';
import { Popover } from 'primeng/popover';
import { Button } from 'primeng/button';

@Component({
    selector: 'app-filter-recipe',
    imports: [
        Popover,
        Button,
    ],
    templateUrl: './filter-recipe.html',
    styleUrl: './filter-recipe.scss',
    changeDetection: ChangeDetectionStrategy.Eager
})
export class FilterRecipe {

    @Input() label: string;
    @Output() category = new EventEmitter<string>();

    categories = categories;

    filterCategory(value: string) {
        this.category.emit(value);
    }

    resetFilter() {
        this.category.emit(null);
    }
}
