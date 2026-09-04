import { CheckCircle2, ShieldAlert, ShieldCheck, ShieldQuestion } from 'lucide-react';

/**
 * Plain-language blockchain verification badge.
 *
 * No raw hashes or ledger jargon — just a clear verdict and a short
 * explanation that a non-technical user can understand.
 */
export function TamperBadge({
    verified,
    ledgerHash,
}: {
    verified: boolean;
    ledgerHash: string | null;
}) {
    // Nothing has been sealed to the ledger yet.
    if (ledgerHash === null) {
        return (
            <div className="flex w-full flex-col items-center gap-2 rounded-2xl border-2 border-zinc-900 bg-zinc-100 p-5 text-center shadow-cartoon-lg dark:border-zinc-100/25 dark:bg-zinc-800">
                <ShieldQuestion className="size-8 stroke-[2.5] text-zinc-500 dark:text-zinc-400" />
                <p className="font-cartoon text-lg leading-tight font-bold tracking-wider text-zinc-900 uppercase dark:text-zinc-100">
                    Still Being Sealed
                </p>
                <p className="font-sans text-sm leading-relaxed font-medium text-zinc-600 dark:text-zinc-300">
                    This batch was created but hasn't been permanently sealed
                    yet. Please try again in a moment — no action is needed on
                    your end.
                </p>
            </div>
        );
    }

    if (verified) {
        return (
            <div className="flex w-full flex-col items-center gap-2 rounded-2xl border-2 border-zinc-900 bg-green-400 p-5 text-center shadow-cartoon-lg dark:border-zinc-100/25">
                <ShieldCheck className="size-8 stroke-[2.5] text-zinc-900" />
                <p className="font-cartoon text-lg leading-tight font-bold tracking-wider text-zinc-900 uppercase">
                    Verified Authentic
                </p>
                <p className="font-sans text-sm leading-relaxed font-medium text-zinc-800">
                    This batch's record matches its permanently sealed copy.
                    Nothing has been changed or tampered with since it left the
                    farm — you can trust it.
                </p>
            </div>
        );
    }

    return (
        <div className="flex w-full flex-col items-center gap-2 rounded-2xl border-2 border-zinc-900 bg-red-400 p-5 text-center shadow-cartoon-lg dark:border-zinc-100/25">
            <ShieldAlert className="size-8 stroke-[2.5] text-zinc-900" />
            <p className="font-cartoon text-lg leading-tight font-bold tracking-wider text-zinc-900 uppercase">
                Does Not Match
            </p>
            <p className="font-sans text-sm leading-relaxed font-medium text-zinc-800">
                The current record no longer matches the permanently sealed
                copy. The batch may have been tampered with — do not accept it,
                and report it to the sender.
            </p>
        </div>
    );
}

export function SignatureNote({ valid }: { valid: boolean }) {
    if (valid) {
        return (
            <p className="flex items-center justify-center gap-1.5 font-pixel text-base tracking-wide text-green-700 dark:text-green-400">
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
