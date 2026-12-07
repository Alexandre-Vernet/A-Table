import { getErrorMessage } from './getErrorMessage';

describe('getErrorMessage', () => {
    it('returns the backend message when present', () => {
        expect(getErrorMessage({ error: { message: 'Email déjà utilisé' } }, 'fallback')).toBe('Email déjà utilisé');
    });

    it('returns the fallback when the error has no body', () => {
        expect(getErrorMessage({ error: null }, 'fallback')).toBe('fallback');
    });

    it('returns the fallback when the error object itself is missing', () => {
        expect(getErrorMessage(null, 'fallback')).toBe('fallback');
        expect(getErrorMessage(undefined, 'fallback')).toBe('fallback');
    });

    it('returns the fallback on a network error where error.error is a ProgressEvent', () => {
        expect(getErrorMessage({ error: new ProgressEvent('error') }, 'fallback')).toBe('fallback');
    });
});
