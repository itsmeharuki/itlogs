import { ArrowRight, ArrowUpRight, FileText, ShieldCheck } from 'lucide-react';
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import {
    Dialog,
    DialogClose,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import { privacySections, termsSections } from '@/lib/legal-content';
import { cn } from '@/lib/utils';

const dismissalKey = 'itlogs:legal-notice-dismissed';
const policies = [
    {
        title: 'Terms of Service',
        sections: termsSections,
        icon: FileText,
        href: '/terms',
    },
    {
        title: 'Privacy Policy',
        sections: privacySections,
        icon: ShieldCheck,
        href: '/privacy',
    },
];

export function LegalNoticeDialog() {
    const [open, setOpen] = useState(() => {
        try {
            return sessionStorage.getItem(dismissalKey) !== '1';
        } catch {
            return true;
        }
    });
    const [selected, setSelected] = useState(0);
    const policy = policies[selected];

    function handleOpenChange(next: boolean) {
        setOpen(next);

        if (!next) {
            try {
                sessionStorage.setItem(dismissalKey, '1');
            } catch {
                // The notice can still be dismissed when browser storage is unavailable.
            }
        }
    }

    return (
        <Dialog open={open} onOpenChange={handleOpenChange}>
            <DialogContent
                className={cn(
                    'isolate max-h-[min(44rem,calc(100dvh-2rem))] gap-0 rounded-2xl border-zinc-200 bg-white p-0 text-zinc-950 shadow-2xl shadow-zinc-950/25 sm:max-w-2xl dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-50',
                    '[&>button:last-child]:flex [&>button:last-child]:size-9 [&>button:last-child]:items-center [&>button:last-child]:justify-center [&>button:last-child]:rounded-full [&>button:last-child]:text-zinc-500 [&>button:last-child]:opacity-100',
                    '[&>button:last-child:focus-visible]:ring-2 [&>button:last-child:focus-visible]:ring-amber-500 [&>button:last-child:hover]:bg-zinc-200/60 dark:[&>button:last-child:hover]:bg-zinc-800',
                )}
            >
                <DialogHeader className="shrink-0 flex-row items-start gap-3.5 border-b border-zinc-200 bg-zinc-50 px-5 py-5 pr-15 text-left sm:gap-4 sm:px-7 sm:py-6 sm:pr-16 dark:border-zinc-800 dark:bg-zinc-950/50">
                    <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-amber-100 text-amber-900 ring-1 ring-amber-200/80 sm:size-12 dark:bg-amber-500/15 dark:text-amber-300 dark:ring-amber-400/25">
                        <ShieldCheck
                            className="size-5 sm:size-6"
                            aria-hidden="true"
                        />
                    </span>
                    <div className="min-w-0 space-y-1">
                        <DialogTitle className="text-xl leading-tight font-semibold tracking-tight sm:text-2xl">
                            Terms and Privacy
                        </DialogTitle>
                        <DialogDescription className="leading-relaxed text-zinc-600 dark:text-zinc-300">
                            Review the terms of using itLogs and how we handle
                            your data.
                        </DialogDescription>
                    </div>
                </DialogHeader>

                <div className="shrink-0 px-5 pt-4 pb-2 sm:px-7 sm:pt-5">
                    <div
                        role="group"
                        aria-label="Policy documents"
                        className="grid grid-cols-2 gap-1 rounded-xl bg-zinc-100 p-1 dark:bg-zinc-800"
                    >
                        {policies.map(({ title, icon: Icon }, index) => (
                            <button
                                key={title}
                                type="button"
                                aria-pressed={selected === index}
                                aria-controls="itlogs-legal-policy"
                                onClick={() => setSelected(index)}
                                className={cn(
                                    'flex min-h-10 items-center justify-center gap-2 rounded-lg px-2 text-center text-xs font-semibold transition-colors outline-none focus-visible:ring-2 focus-visible:ring-amber-500 sm:text-sm',
                                    selected === index
                                        ? 'bg-white text-zinc-950 shadow-sm ring-1 ring-zinc-200/80 dark:bg-zinc-700 dark:text-white dark:ring-zinc-600'
                                        : 'text-zinc-600 hover:bg-zinc-200/60 hover:text-zinc-950 dark:text-zinc-300 dark:hover:bg-zinc-700/60 dark:hover:text-white',
                                )}
                            >
                                <Icon
                                    className="size-4 shrink-0"
                                    aria-hidden="true"
                                />
                                {title}
                            </button>
                        ))}
                    </div>
                </div>

                <div
                    key={policy.title}
                    id="itlogs-legal-policy"
                    role="region"
                    aria-label={policy.title}
                    tabIndex={0}
                    className="min-h-0 divide-y divide-zinc-200 overflow-y-auto overscroll-contain px-5 focus-visible:ring-2 focus-visible:ring-amber-500 focus-visible:outline-none focus-visible:ring-inset sm:px-7 dark:divide-zinc-800"
                >
                    {policy.sections.map((section) => (
                        <section
                            key={section.title}
                            className="flex items-start gap-3 py-4 sm:gap-4 sm:py-5"
                        >
                            <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-zinc-100 text-zinc-600 dark:bg-zinc-800 dark:text-zinc-300">
                                <section.icon
                                    className="size-4"
                                    aria-hidden="true"
                                />
                            </span>
                            <div className="min-w-0">
                                <h3 className="text-sm font-semibold sm:text-base">
                                    {section.title}
                                </h3>
                                <p className="mt-1 text-sm leading-relaxed text-zinc-600 dark:text-zinc-300">
                                    {section.body}
                                </p>
                            </div>
                        </section>
                    ))}
                </div>

                <DialogFooter className="shrink-0 flex-row items-center justify-between gap-3 border-t border-zinc-200 bg-zinc-50 px-5 py-3.5 sm:justify-between sm:px-7 sm:py-4 dark:border-zinc-800 dark:bg-zinc-950/50">
                    <a
                        href={policy.href}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label={`Read the full ${policy.title} (opens in a new tab)`}
                        className="inline-flex min-h-10 items-center gap-1.5 rounded-sm text-xs font-medium text-zinc-700 underline-offset-4 hover:text-zinc-950 hover:underline focus-visible:ring-2 focus-visible:ring-amber-500 focus-visible:outline-none sm:text-sm dark:text-zinc-300 dark:hover:text-white"
                    >
                        Read full policy
                        <ArrowUpRight
                            className="size-3.5 shrink-0"
                            aria-hidden="true"
                        />
                    </a>
                    <DialogClose asChild>
                        <Button
                            type="button"
                            className="h-10 gap-2 rounded-lg border-0 bg-zinc-900 px-4 font-sans font-semibold tracking-normal text-white normal-case shadow-sm hover:bg-zinc-700 sm:px-5 dark:bg-amber-300 dark:text-zinc-950 dark:hover:bg-amber-200"
                        >
                            Continue
                            <ArrowRight className="size-4" aria-hidden="true" />
                        </Button>
                    </DialogClose>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}
