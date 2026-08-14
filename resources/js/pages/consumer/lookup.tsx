import { Head, router } from '@inertiajs/react';
import { QrCode, Search } from 'lucide-react';
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { show } from '@/routes/trace';

const UUID_PATTERN = /[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/i;

export default function ConsumerLookup() {
    const [lookup, setLookup] = useState('');

    const submit = (event: React.FormEvent) => {
        event.preventDefault();
        const match = lookup.match(UUID_PATTERN);
        const id = match ? match[0] : lookup.trim();

        if (id) {
            router.visit(show(id));
        }
    };

    return (
        <>
            <Head title="Check Your Eggs" />

            <div className="mx-auto flex max-w-lg flex-col items-center gap-8 py-12 text-center">
                <span className="flex size-20 items-center justify-center rounded-2xl border-2 border-zinc-900 bg-orange-500 shadow-cartoon-lg dark:border-zinc-100/25">
                    <QrCode className="size-10 stroke-[2.5] text-zinc-900" />
                </span>

                <div>
                    <span className="inline-block rounded-lg border-2 border-zinc-900 bg-yellow-400 px-3 py-1 font-pixel text-sm tracking-wide text-zinc-900 shadow-cartoon-sm dark:border-zinc-100/25">
                        QUICK EGG CHECK
                    </span>
                    <h1 className="mt-4 font-cartoon text-3xl font-bold uppercase tracking-wide text-zinc-900 sm:text-4xl dark:text-zinc-100">
                        Check Your Eggs
                    </h1>
                    <p className="mx-auto mt-3 max-w-md font-sans text-sm font-medium text-zinc-900/60 dark:text-zinc-100/60">
                        Type the code printed on your tray label to see where your eggs came
                        from and confirm they're safe.
                    </p>
                </div>

                <form onSubmit={submit} className="flex w-full flex-col gap-4 rounded-2xl border-2 border-zinc-900 bg-white p-6 shadow-cartoon-lg dark:border-zinc-100/25 dark:bg-zinc-800">
                    <div className="relative">
                        <Search className="absolute top-1/2 left-4 size-5 -translate-y-1/2 stroke-[2.5] text-zinc-900 dark:text-zinc-100" />
                        <Input
                            value={lookup}
                            onChange={(event) => setLookup(event.target.value)}
                            placeholder="Paste the code from your label..."
                            className="pl-11 font-pixel text-base tracking-wide"
                            aria-label="Batch UUID"
                        />
                    </div>
                    <Button type="submit" size="lg">
                        Check Now
                    </Button>
                </form>

                <p className="font-pixel text-base tracking-wide text-zinc-900/50 dark:text-zinc-100/50">
                    FOUND ON THE TRAY LABEL - TYPE IT HERE TO CHECK
                </p>
            </div>
        </>
    );
}
