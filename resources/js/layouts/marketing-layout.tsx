import { Link, usePage } from '@inertiajs/react';
import { ChevronRight, Egg, ScanSearch } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { dashboard, home, login } from '@/routes';

type FooterHref = string | ReturnType<typeof dashboard> | ReturnType<typeof home>;

const FOOTER_COLUMNS: { title: string; links: { label: string; href: FooterHref }[] }[] = [
    {
        title: 'Platform',
        links: [
            { label: 'Home', href: home() },
            { label: 'About', href: '/about' },
            { label: 'Contact', href: '/contact' },
            { label: 'Dashboard', href: dashboard() },
        ],
    },
    {
        title: 'Trust',
        links: [
            { label: 'Verify', href: '/trace/lookup' },
            { label: 'Scan', href: '/trace/lookup' },
            { label: 'Secure Ledger', href: '/trace' },
            { label: 'How it works', href: '/about#how-it-works' },
        ],
    },
    {
        title: 'Legal',
        links: [
            { label: 'Privacy Policy', href: '/privacy' },
            { label: 'Terms of Service', href: '/terms' },
            { label: 'Data Safety', href: '/privacy' },
            { label: 'Contact', href: '/contact' },
        ],
    },
];

export default function MarketingLayout({ children }: { children: React.ReactNode }) {
    const { auth } = usePage().props;

    return (
        <div className="bg-grid-paper flex min-h-screen w-full flex-col bg-white font-sans text-zinc-900 antialiased selection:bg-yellow-400 selection:text-zinc-900">
            <header className="sticky top-0 z-40 border-b-2 border-zinc-900 bg-white shadow-cartoon-sm">
                <div className="mx-auto flex w-full max-w-6xl items-center justify-between gap-3 px-4 py-3">
                    <Link href={home()} className="group flex items-center gap-2.5">
                        <span className="pixel-corner flex size-11 items-center justify-center border-2 border-zinc-900 bg-orange-500 transition-transform duration-300 group-hover:-rotate-3 group-hover:scale-105">
                            <Egg className="size-5 stroke-[2.5] text-zinc-900" />
                        </span>
                        <span className="flex flex-col leading-none">
                            <span className="font-cartoon text-xl font-bold uppercase tracking-wider text-zinc-900">
                                it<span className="text-orange-600">Logs</span>
                            </span>
                            <span className="mt-1 font-pixel text-xs tracking-[0.2em] text-zinc-900/50">
                                FARM TO TABLE
                            </span>
                        </span>
                    </Link>

                    <nav className="flex items-center gap-1 sm:gap-2">
                        <Button asChild variant="ghost" className="px-2.5 sm:px-4">
                            <Link href={home()}>Home</Link>
                        </Button>
                        <Button asChild variant="ghost" className="px-2.5 sm:px-4">
                            <Link href="/about">About</Link>
                        </Button>
                        <Button asChild variant="ghost" className="hidden px-2.5 sm:inline-flex sm:px-4">
                            <Link href="/contact">Contact</Link>
                        </Button>
                        <Button
                            asChild
                            variant="ghost"
                            className="hidden sm:inline-flex"
                        >
                            <Link href="/trace/lookup">
                                <ScanSearch className="size-4 stroke-[2.5]" />
                                Verify
                            </Link>
                        </Button>
                        {auth.user ? (
                            <Button asChild>
                                <Link href={dashboard()}>Dashboard</Link>
                            </Button>
                        ) : (
                            <Button asChild>
                                <Link href={login()}>Log in</Link>
                            </Button>
                        )}
                    </nav>
                </div>
            </header>

            <main className="mx-auto w-full max-w-6xl flex-1 px-4">{children}</main>

            <footer className="mt-20 border-t-2 border-zinc-900 bg-white">
                <div className="mx-auto w-full max-w-6xl px-4 pt-12 pb-[calc(1.5rem+env(safe-area-inset-bottom))]">
                    <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-4">
                        <div className="lg:col-span-1">
                            <div className="flex items-center gap-2.5">
                                <span className="pixel-corner flex size-11 items-center justify-center border-2 border-zinc-900 bg-orange-500">
                                    <Egg className="size-5 stroke-[2.5] text-zinc-900" />
                                </span>
                                <span className="flex flex-col leading-none">
                                    <span className="font-cartoon text-xl font-bold uppercase tracking-wider text-zinc-900">
                                        it<span className="text-orange-600">Logs</span>
                                    </span>
                                    <span className="mt-1 font-pixel text-xs tracking-[0.2em] text-zinc-900/50">
                                        FARM TO TABLE
                                    </span>
                                </span>
                            </div>
                            <p className="mt-4 max-w-xs font-sans text-sm leading-relaxed font-medium text-zinc-900/70">
                                Track every egg batch from the farm gate to the store shelf
                                - simple, fast, and secure.
                            </p>
                        </div>

                        {FOOTER_COLUMNS.map((column) => (
                            <div key={column.title}>
                                <h4 className="font-cartoon text-sm font-bold uppercase tracking-wider text-zinc-900">
                                    {column.title}
                                </h4>
                                <ul className="mt-4 space-y-2.5">
                                    {column.links.map((link) => (
                                        <li key={link.label}>
                                            <Link
                                                href={link.href}
                                                className="group inline-flex items-center gap-1.5 font-sans text-sm font-medium text-zinc-900/70 transition-colors hover:text-zinc-900"
                                            >
                                                <ChevronRight className="size-3.5 stroke-[2.5] text-orange-500 transition-transform duration-200 group-hover:translate-x-0.5" />
                                                {link.label}
                                            </Link>
                                        </li>
                                    ))}
                                </ul>
                            </div>
                        ))}
                    </div>

                    <div className="mt-12 border-t-2 border-zinc-900/15 pt-6">
                        <p className="font-pixel text-sm tracking-wider text-zinc-900/60">
                            © 2026 ITLOGS
                        </p>
                    </div>
                </div>
            </footer>
        </div>
    );
}
