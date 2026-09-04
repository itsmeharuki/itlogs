import { CheckCircle2, Loader2, RefreshCw, ShieldAlert, ShieldCheck, ShieldQuestion } from 'lucide-react';
import { cn } from '@/lib/utils';

/**
 * Plain-language blockchain verification badge.
 *
 * No raw hashes or ledger jargon — just a clear verdict and a short
 * explanation that a non-technical user can understand.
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
    let content;

    // Nothing has been sealed to the record yet.
    if (ledgerHash === null) {
        content = (
            <>
                <ShieldQuestion className="size-8 stroke-[2.5] text-zinc-500 dark:text-zinc-400" />
                <p className="font-cartoon text-lg leading-tight font-bold tracking-wider text-zinc-900 uppercase dark:text-zinc-100">
                    Still Being Sealed
                </p>
                <p className="font-sans text-sm leading-relaxed font-medium text-zinc-600 dark:text-zinc-300">
                    This batch was created but hasn't been permanently sealed
                    yet. Please try again in a moment — no action is needed on
                    your end.
                </p>
            </>
        );
    } else if (verified) {
        content = (
            <>
                <ShieldCheck className="size-8 stroke-[2.5] text-zinc-900" />
                <p className="font-cartoon text-lg leading-tight font-bold tracking-wider text-zinc-900 uppercase">
                    Verified Authentic
                </p>
                <p className="font-sans text-sm leading-relaxed font-medium text-zinc-800">
                    This batch's record matches its permanently sealed copy.
                    Nothing has been changed or tampered with since it left the
                    farm — you can trust it.
                </p>
            </>
        );
    } else {
        content = (
            <>
                <ShieldAlert className="size-8 stroke-[2.5] text-zinc-900" />
                <p className="font-cartoon text-lg leading-tight font-bold tracking-wider text-zinc-900 uppercase">
                    Does Not Match
                </p>
                <p className="font-sans text-sm leading-relaxed font-medium text-zinc-800">
                    The current record no longer matches the permanently sealed
                    copy. The batch may have been tampered with — do not accept
                    it, and report it to the sender.
                </p>
            </>
        );
    }

    return (
        <div
            className={cn(
                'flex w-full flex-col items-center gap-2 rounded-2xl border-2 border-zinc-900 p-5 text-center shadow-cartoon-lg dark:border-zinc-100/25',
                ledgerHash === null
                    ? 'bg-zinc-100 dark:bg-zinc-800'
                    : verified
                      ? 'bg-yellow-400'
                      : 'bg-orange-400',
            )}
        >
            {content}

            {onVerify && (
                <button
                    type="button"
                    onClick={onVerify}
                    disabled={checking}
                    className="mt-1 flex items-center gap-1.5 rounded-lg border-2 border-zinc-900 bg-brand-white px-3 py-1.5 font-pixel text-xs tracking-wide text-zinc-900 shadow-cartoon-sm transition-all hover:-translate-y-0.5 hover:bg-yellow-50 disabled:pointer-events-none disabled:opacity-60 dark:bg-zinc-800 dark:text-zinc-100 dark:hover:bg-zinc-700"
                >
                    {checking ? (
                        <>
                            <Loader2 className="size-3.5 animate-spin stroke-[2.5]" />
                            CHECKING...
                        </>
                    ) : (
                        <>
                            <RefreshCw className="size-3.5 stroke-[2.5]" />
                            VERIFY AGAIN
                        </>
                    )}
                </button>
            )}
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