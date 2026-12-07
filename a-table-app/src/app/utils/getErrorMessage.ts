export const getErrorMessage = (err: unknown, fallback: string): string => {
    const message = (err as { error?: { message?: string } })?.error?.message;
    return message ?? fallback;
}
