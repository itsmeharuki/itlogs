import { QrCode as QrCodeIcon } from 'lucide-react';
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import { QrCode } from '@/components/verification/qr-code';
import { QrDownload } from '@/components/verification/qr-download';
import { formatDate } from '@/lib/utils';
import type { EggBatch } from '@/types';

type Props = {
    batch: EggBatch;
    /** Short dialog heading, e.g. "Scan to Verify". */
    title: string;
    /** Explains who should scan and what happens (read-only note). */
    description: string;
    /** When controlled (passed), the dialog uses parent-driven open state and
     *  does NOT render its own Show QR button — useful when the trigger button
     *  already lives elsewhere (e.g. inside an expandable card). */
    open?: boolean;
    onOpenChange?: (open: boolean) => void;
    trigger?: React.ReactNode;
};

/**
 * Inventory row action that shows a batch's trace QR on screen so the next
 * actor in the chain can scan it — a customer verifying from the shelf, or a
 * retailer receiving from a distributor. The QR always points at the public
 * read-only trace URL, so scanning alone never deducts stock or writes a
 * custody history entry; custody only changes when the receiving actor
 * approves the transfer through their own scanner flow.
 *
 * Controlled mode: pass `open` + `onOpenChange` to suppress the inline button
 * and let the parent drive the dialog (e.g. from an expandable card's "View
 * QR" action). Uncontrolled mode: the component renders its own button.
 */
export function ShowBatchQr({
    batch,
    title,
    description,
    open: controlledOpen,
    onOpenChange: controlledOnOpenChange,
    trigger,
}: Props) {
    const [internalOpen, setInternalOpen] = useState(false);

    const isControlled = controlledOpen !== undefined;
    const open = isControlled ? controlledOpen : internalOpen;
    const onOpenChange = isControlled
        ? controlledOnOpenChange
        : setInternalOpen;

    return (
        <>
            {!isControlled && trigger ? (
                <button type="button" onClick={() => setInternalOpen(true)}>
                    {trigger}
                </button>
            ) : !isControlled ? (
                <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => setInternalOpen(true)}
                    className="shrink-0 rounded-xl border-orange-200 px-2.5 py-1.5 text-xs font-semibold text-orange-600 hover:border-orange-300 hover:bg-orange-50 hover:text-orange-700 dark:border-orange-500/30 dark:text-orange-400 dark:hover:bg-orange-500/10 dark:hover:text-orange-300"
                >
                    <QrCodeIcon className="size-3.5" />
                    Show QR
                </Button>
            ) : null}

            <Dialog open={open} onOpenChange={onOpenChange}>
                <DialogContent
                    className="mx-auto max-w-[calc(100%-2rem)] overflow-hidden sm:!max-w-sm sm:max-w-sm"
                    style={{
                        backgroundColor: '#FFFFFF',
                        borderRadius: 'var(--radius-lg, 0.5rem)',
                    }}
                >
                    <DialogHeader>
                        <div className="flex items-center justify-between text-center sm:text-left">
                            <div className="text-center sm:text-left">
                                <DialogTitle className="text-center sm:text-left">
                                    {title}
                                </DialogTitle>
                                <DialogDescription className="mt-0.5 text-center sm:text-left">
                                    {description}
                                </DialogDescription>
                            </div>
                        </div>
                    </DialogHeader>
                    <div className="flex flex-col gap-5 pt-3 pb-2">
                        {/* ── QR code ── (centered, mobile-native) ── */}
                        <div className="flex flex-col items-center">
                            <div className="flex w-full justify-center">
                                <QrCode value={batch.trace_url} size={240} />
                            </div>
                        </div>

                        {/* ── Batch info ── (centered, compact) ── */}
                        <div className="flex flex-col items-center gap-1 text-center">
                            <p className="font-mono text-sm font-bold text-zinc-900 dark:text-zinc-100">
                                {batch.reference_code}
                            </p>
                            <p className="text-xs font-medium text-zinc-900/50 dark:text-zinc-100/50">
                                {batch.egg_grade} · {batch.quantity_trays} trays
                                · {formatDate(batch.laying_date)}
                            </p>
                        </div>

                        {/* ── Download section — button right-aligned ── */}
                        <div className="flex flex-col gap-2.5 border-t border-zinc-100 pt-4 dark:border-white/10">
                            <div className="flex flex-row items-center justify-end">
                                <QrDownload
                                    value={batch.trace_url}
                                    fileName={`itlogs-${batch.reference_code}.png`}
                                    withLogo
                                />
                            </div>
                        </div>
                    </div>
                </DialogContent>
            </Dialog>
        </>
    );
}
