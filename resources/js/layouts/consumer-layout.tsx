import { Link } from '@inertiajs/react';
import { Egg } from 'lucide-react';

export default function ConsumerLayout({ children }: { children: React.ReactNode }) {
    return (
        <div className="bg-grid-paper flex min-h-screen w-full flex-col bg-white font-sans text-zinc-900 antialiased selection:bg-yellow-400 selection:text-zinc-900">
            <header className="sticky top-0 z-40 border-b-2 border-zinc-900 bg-white shadow-cartoon-sm">
                <div className="mx-auto flex w-full max-w-4xl items-center justify-between px-4 py-3">
                    <Link href="/" className="flex items-center gap-2.5">
                        <span className="flex size-10 items-center justify-center rounded-xl border-2 border-zinc-900 bg-orange-500 shadow-cartoon-sm">
                            <Egg className="size-5 stroke-[2.5] text-zinc-900" />
                        </span>
                        <span className="font-cartoon text-lg font-bold uppercase tracking-wider text-zinc-900">
                            itLogs <span className="text-orange-600">Trace</span>
                        </span>
                    </Link>

                    <span className="hidden rounded-lg border-2 border-zinc-900 bg-yellow-400 px-3 py-1.5 font-pixel text-sm tracking-wide text-zinc-900 sm:inline-block">
                        VERIFIED & FRESH
                    </span>
                </div>
            </header>

            <main className="mx-auto w-full max-w-4xl flex-1 px-4 py-8">{children}</main>

            <footer className="border-t-2 border-zinc-900 bg-yellow-400">
                <div className="mx-auto flex w-full max-w-4xl items-center justify-between px-4 py-3">
                    <p className="font-pixel text-sm tracking-wide text-zinc-900">
                        EGG TRACEABILITY SYSTEM
                    </p>
                    <p className="font-pixel text-sm tracking-wide text-zinc-900/70">
                        FARM TO SHELF TRACKING
                    </p>
                </div>
            </footer>
        </div>
    );
}
