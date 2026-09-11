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
            body: "This batch was created but hasn't been permanently sealed yet. Please try again in a moment.",
            bg: 'bg-zinc-100 dark:bg-zinc-800',
        },
        verified: {
            icon: ShieldCheck as LucideIcon,
            title: 'Verified Authentic',
            body: "This batch's record matches its permanently sealed copy — nothing has been changed since it left the farm.",
            bg: 'bg-yellow-400',
        },
        mismatch: {
            icon: ShieldAlert as LucideIcon,
            title: 'Does Not Match',
            body: 'The record no longer matches its sealed copy. Do not accept it, and report it to the sender.',
            bg: 'bg-orange-400',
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
            <Icon className="size-7 shrink-0 stroke-[2.5] text-zinc-900 sm:size-8" />

            <div className="min-w-0 flex-1">
                <p className="font-cartoon text-sm leading-tight font-bold tracking-wider text-zinc-900 uppercase sm:text-base">
                    {state.title}
                </p>
                <p className="mt-0.5 font-sans text-xs leading-snug font-medium text-zinc-900/80 sm:text-sm">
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
            <p className="flex items-center justify-center gap-1.5 font-pixel text-base tracking-wide text-yellow-600 dark:text-yellow-400">
                <CheckCircle2 className="size-4 stroke-[2.5]" />
                SCANNED FROM THE OFFICIAL TRAY LABEL
            </p>
        );
    }

    return (
        <p className="flex items-center justify-center gap-1.5 font-pixel text-base tracking-wide text-orange-600">
            <ShieldQuestion className="size-4 stroke-[2.5]" />
            MANUAL ENTRY — SCAN THE TRAY LABEL QR FOR A FULL CHECK
        </p>
    );
}
