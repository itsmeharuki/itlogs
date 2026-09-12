import { CheckCircle2, Loader2, RefreshCw, ShieldAlert, ShieldCheck, ShieldQuestion } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { cn } from '@/lib/utils';

/**
 * Plain-language blockchain verification badge.
 *
 * Compact horizontal strip — verdict + short explanation. No raw hashes or
 * ledger jargon, and no wasted vertical space on mobile.
 */
export function TamperBadge({
    verified,
    ledgerHash,
    checking = false,
    onVerify,
}: {
    verified: boolean;
    ledgerHash: string | null;
    /** Whether a user-triggered re-check is currently running. */
    checking?: boolean;
    /** When provided, renders a "Verify again" action under the verdict. */
    onVerify?: () => void;
}) {
    const states = {
        sealing: {
            icon: ShieldQuestion as LucideIcon,
            title: 'Still Being Sealed',
            body: "This batch hasn't been permanently sealed yet. Please try again in a moment.",
            bg: 'bg-zinc-100 dark:bg-zinc-800',
            iconBg: 'bg-zinc-200 dark:bg-zinc-700',
            accent: 'text-zinc-600 dark:text-zinc-400',
        },
        verified: {
            icon: ShieldCheck as LucideIcon,
            title: 'Verified Authentic',
            body: "Record matches its sealed copy — nothing changed since it left the farm.",
            bg: 'bg-gradient-to-br from-yellow-400 via-yellow-300 to-orange-400',
            iconBg: 'bg-brand-white dark:bg-zinc-800',
            accent: 'text-zinc-900',
        },
        mismatch: {
            icon: ShieldAlert as LucideIcon,
            title: 'Does Not Match',
            body: 'Record differs from sealed copy. Do not accept — report to sender.',
            bg: 'bg-gradient-to-br from-orange-500 to-orange-400',
            iconBg: 'bg-brand-white dark:bg-zinc-800',
            accent: 'text-zinc-900',
        },
    };

    const state =
        ledgerHash === null
            ? states.sealing
            : verified
              ? states.verified
              : states.mismatch;
    const Icon = state.icon;

    return (
        <div
            className={cn(
                'flex w-full items-start gap-3 rounded-2xl border-2 border-zinc-900 p-3.5 text-left shadow-cartoon-lg sm:items-center dark:border-zinc-100/25',
                state.bg,
            )}
        >
            {/* Animated icon container */}
            <span
                className={cn(
                    'flex size-10 shrink-0 items-center justify-center rounded-xl border-2 border-zinc-900 shadow-cartoon-sm sm:size-11 dark:border-zinc-100/25',
                    state.iconBg,
                    !checking && ledgerHash !== null && 'animate-[sticker-wobble_3s_ease-in-out_infinite]',
                )}
            >
                <Icon
                    className={cn(
                        'size-5 stroke-[2.5] sm:size-6',
                        state.accent,
                        checking && 'animate-spin',
                    )}
                />
            </span>

            <div className="min-w-0 flex-1">
                <p
                    className={cn(
                        'font-cartoon text-sm leading-tight font-bold tracking-wider uppercase sm:text-base',
                        state.accent,
                    )}
                >
                    {state.title}
                </p>
                <p
                    className={cn(
                        'mt-0.5 font-sans text-xs leading-snug font-medium sm:text-sm',
                        ledgerHash === null
                            ? 'text-zinc-500 dark:text-zinc-400'
                            : 'text-zinc-900/70 dark:text-zinc-100/70',
                    )}
                >
                    {state.body}
                </p>

                {onVerify && (
                    <button
                        type="button"
                        onClick={onVerify}
                        disabled={checking}
                        className="mt-2 inline-flex items-center gap-1.5 rounded-lg border-2 border-zinc-900 bg-brand-white px-2.5 py-1 font-pixel text-[11px] leading-none tracking-wide text-zinc-900 shadow-cartoon-sm transition-all hover:-translate-y-0.5 hover:bg-yellow-50 disabled:pointer-events-none disabled:opacity-60 dark:bg-zinc-800 dark:text-zinc-100 dark:hover:bg-zinc-700"
                    >
                        {checking ? (
                            <>
                                <Loader2 className="size-3 animate-spin stroke-[2.5]" />
                                CHECKING...
                            </>
                        ) : (
                            <>
                                <RefreshCw className="size-3 stroke-[2.5]" />
                                VERIFY AGAIN
                            </>
                        )}
                    </button>
                )}
            </div>
        </div>
    );
}

export function SignatureNote({ valid }: { valid: boolean }) {
    if (valid) {
        return (
            <p className="flex items-center justify-center gap-1.5 font-pixel text-sm tracking-wide text-yellow-600 dark:text-yellow-400 sm:text-base">
                <CheckCircle2 className="size-3.5 stroke-[2.5] sm:size-4" />
                SCANNED FROM THE OFFICIAL TRAY LABEL
            </p>
        );
    }

    return (
        <p className="flex items-center justify-center gap-1.5 font-pixel text-sm tracking-wide text-orange-600 sm:text-base">
            <ShieldQuestion className="size-3.5 stroke-[2.5] sm:size-4" />
            MANUAL ENTRY — SCAN THE QR FOR FULL CHECK
        </p>
    );
}
