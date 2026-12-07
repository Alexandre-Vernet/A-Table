import { buildRecipeParams } from './buildRecipeParams';

describe('buildRecipeParams', () => {
    it('applies default page and size when not provided', () => {
        expect(buildRecipeParams({})).toEqual({ page: 0, size: 10 });
    });

    it('keeps provided page and size', () => {
        expect(buildRecipeParams({ page: 2, size: 20 })).toEqual({ page: 2, size: 20 });
    });

    it('includes category only when non-empty', () => {
        expect(buildRecipeParams({ category: 'dessert' })).toEqual({ page: 0, size: 10, category: 'dessert' });
        expect(buildRecipeParams({ category: '   ' })).toEqual({ page: 0, size: 10 });
    });

    it('includes search only when non-empty', () => {
        expect(buildRecipeParams({ search: 'tarte' })).toEqual({ page: 0, size: 10, search: 'tarte' });
        expect(buildRecipeParams({ search: '' })).toEqual({ page: 0, size: 10 });
    });
});
