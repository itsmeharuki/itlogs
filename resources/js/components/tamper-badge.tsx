import { ShieldAlert, ShieldCheck, ShieldQuestion } from 'lucide-react';

export function TamperBadge({
    verified,
    ledgerHash,
}: {
    verified: boolean;
    ledgerHash: string | null;
}) {
    if (ledgerHash === null) {
        return (
            <div className="flex w-full items-center justify-center gap-3 rounded-2xl border-2 border-zinc-900 bg-brand-white p-5 font-cartoon text-lg font-bold tracking-wider text-zinc-900 uppercase shadow-cartoon-lg dark:border-zinc-100/25 dark:bg-zinc-800 dark:text-zinc-100">
                <ShieldQuestion className="size-8 stroke-[2.5]" />
                No Record Found Yet
            </div>
        );
    }

    if (verified) {
        return (
            <div className="flex w-full items-center justify-center gap-3 rounded-2xl border-2 border-zinc-900 bg-yellow-400 p-5 font-cartoon text-lg font-bold tracking-wider text-zinc-900 uppercase shadow-cartoon-lg dark:border-zinc-100/25">
                <ShieldCheck className="size-8 stroke-[2.5]" />
                Verified Authentic
            </div>
        );
    }

    return (
        <div className="flex w-full animate-pulse items-center justify-center gap-3 rounded-2xl border-2 border-zinc-900 bg-brand-white p-5 font-cartoon text-lg font-bold tracking-wider text-zinc-900 uppercase shadow-cartoon-lg dark:border-zinc-100/25 dark:bg-zinc-800 dark:text-zinc-100">
            <ShieldAlert className="size-8 stroke-[2.5] text-orange-500" />
            Record Tampered - Not Verified
        </div>
    );
}

export function SignatureNote({ valid }: { valid: boolean }) {
    if (valid) {
        return (
            <p className="font-pixel text-base tracking-wide text-zinc-900 dark:text-zinc-100">
                SCANNED FROM OFFICIAL TRAY LABEL - CHECK PASSED
            </p>
        );
    }

    return (
        <p className="font-pixel text-base tracking-wide text-orange-600">
            MANUAL ENTRY - NOT YET VERIFIED. SCAN THE TRAY LABEL QR FOR A FULL
            CHECK.
        </p>
    );
}
