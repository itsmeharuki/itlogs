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
export function useLockout(lockout?: LockoutState | null): {
    locked: boolean;
    remaining: number;
} {
    const initialSeconds = Math.max(
        0,
        Math.floor(lockout?.secondsRemaining ?? 0),
    );
    const [countdown, setCountdown] = useState({
        source: lockout,
        remaining: initialSeconds,
    });
    const remaining =
        countdown.source === lockout ? countdown.remaining : initialSeconds;
    const locked = Boolean(lockout?.locked) && remaining > 0;

    useEffect(() => {
        const isLocked = Boolean(lockout?.locked);

        if (!isLocked) {
            return;
        }

        const id = window.setInterval(() => {
            setCountdown((current) => {
                const seconds =
                    current.source === lockout
                        ? current.remaining
                        : initialSeconds;

                if (seconds <= 1) {
                    window.clearInterval(id);
                }

                return { source: lockout, remaining: Math.max(0, seconds - 1) };
            });
        }, 1000);

        return () => window.clearInterval(id);
    }, [lockout, initialSeconds]);

    return { locked, remaining };
}
