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

const dismissalKey = 'itlogs:legal-notice-dismissed';
const policies = [
    { title: 'Terms of Service', sections: termsSections },
    { title: 'Privacy Policy', sections: privacySections },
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
            <DialogContent className="flex max-h-[85dvh] flex-col gap-4 overflow-hidden border-2 border-zinc-900 bg-brand-white shadow-cartoon-md sm:max-w-xl dark:border-zinc-100/25 dark:bg-zinc-900">
                <DialogHeader className="pr-5 text-left">
                    <DialogTitle className="font-cartoon text-xl font-bold tracking-wide">
                        Terms and Privacy
                    </DialogTitle>
                    <DialogDescription>
                        Review the terms of using itLogs and how we handle your
                        data.
                    </DialogDescription>
                </DialogHeader>

                <div className="flex flex-wrap gap-2">
                    {policies.map(({ title }, index) => (
                        <Button
                            key={title}
                            type="button"
                            size="sm"
                            variant={selected === index ? 'default' : 'outline'}
                            aria-pressed={selected === index}
                            aria-controls="itlogs-legal-policy"
                            onClick={() => setSelected(index)}
                        >
                            {title}
                        </Button>
                    ))}
                </div>

                <div
                    key={policy.title}
                    id="itlogs-legal-policy"
                    role="region"
                    aria-label={policy.title}
                    tabIndex={0}
                    className="min-h-0 space-y-4 overflow-y-auto overscroll-contain rounded-md border p-4 focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
                >
                    {policy.sections.map((section) => (
                        <section key={section.title}>
                            <h3 className="text-sm font-semibold">
                                {section.title}
                            </h3>
                            <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
                                {section.body}
                            </p>
                        </section>
                    ))}
                </div>

                <DialogFooter>
                    <DialogClose asChild>
                        <Button type="button">Continue</Button>
                    </DialogClose>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}
