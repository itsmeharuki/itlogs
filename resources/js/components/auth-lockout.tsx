import { useEffect, useState } from 'react';

export type LockoutState = {
    locked: boolean;
    secondsRemaining: number;
    maxAttempts?: number;
};

export function formatLockoutTime(totalSeconds: number): string {
    const safe = Math.max(0, Math.floor(totalSeconds));
    const minutes = Math.floor(safe / 60);
    const seconds = safe % 60;

    return `${minutes}:${seconds.toString().padStart(2, '0')}`;
}

/**
 * Drives the disabled / locked state of an auth form. The countdown is seeded
 * from the server-provided remaining seconds (so a page refresh never resets
 * it) and the form unlocks itself once it reaches zero.
 */
export function useLockout(
    lockout?: LockoutState | null,
): { locked: boolean; remaining: number } {
    const [locked, setLocked] = useState(Boolean(lockout?.locked));
    const [remaining, setRemaining] = useState(() =>
        Math.max(0, Math.floor(lockout?.secondsRemaining ?? 0)),
    );

    useEffect(() => {
        const isLocked = Boolean(lockout?.locked);
        setLocked(isLocked);
        setRemaining(Math.max(0, Math.floor(lockout?.secondsRemaining ?? 0)));

        if (!isLocked) {
            return;
        }

        const id = window.setInterval(() => {
            setRemaining((current) => {
                if (current <= 1) {
                    window.clearInterval(id);
                    setLocked(false);

                    return 0;
                }

                return current - 1;
            });
        }, 1000);

        return () => window.clearInterval(id);
    }, [lockout]);

    return { locked, remaining };
}
