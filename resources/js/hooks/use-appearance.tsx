import { useSyncExternalStore } from 'react';

export type ResolvedAppearance = 'light';
export type Appearance = ResolvedAppearance;

export type UseAppearanceReturn = {
    readonly appearance: Appearance;
    readonly resolvedAppearance: ResolvedAppearance;
    readonly updateAppearance: (mode: Appearance) => void;
};

const listeners = new Set<() => void>();
let currentAppearance: Appearance = 'light';

export function initializeTheme(): void {
    if (typeof document === 'undefined') {
        return;
    }

    // The app is light-mode only - always strip the dark class so a saved
    // cookie / localStorage preference or dark OS theme can never apply.
    currentAppearance = 'light';
    document.documentElement.classList.remove('dark');
    document.documentElement.style.colorScheme = 'light';
}

export function useAppearance(): UseAppearanceReturn {
    const appearance: Appearance = useSyncExternalStore(
        () => () => undefined,
        () => currentAppearance,
        () => 'light',
    );

    const updateAppearance = (_mode: Appearance): void => {
        // Light mode only - no-op kept so existing call sites still compile.
        currentAppearance = 'light';
    };

    return {
        appearance,
        resolvedAppearance: 'light',
        updateAppearance,
    } as const;
}
