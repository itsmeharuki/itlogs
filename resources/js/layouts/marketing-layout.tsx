import { Link, usePage } from '@inertiajs/react';
import {
    ChevronRight,
    Egg,
    Home,
    Info,
    Mail,
    Menu,
    ScanSearch,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';
import {
    Sheet,
    SheetContent,
    SheetHeader,
    SheetTitle,
} from '@/components/ui/sheet';
import { useCurrentUrl } from '@/hooks/use-current-url';
import { cn } from '@/lib/utils';
import { dashboard, home, login } from '@/routes';

type FooterHref =
    string | ReturnType<typeof dashboard> | ReturnType<typeof home>;

const FOOTER_COLUMNS: {
    title: string;
    links: { label: string; href: FooterHref }[];
}[] = [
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

const NAV_ITEMS = [
    { label: 'Home', href: home(), icon: Home },
    { label: 'About', href: '/about', icon: Info },
    { label: 'Contact', href: '/contact', icon: Mail },
    { label: 'Verify', href: '/trace/lookup', icon: ScanSearch },
];

const CENTER_NAV_ITEMS = [
    { label: 'Home', href: home() },
    { label: 'About', href: '/about' },
    { label: 'Contact', href: '/contact' },
];

export default function MarketingLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    const { auth } = usePage().props;
    const { isCurrentUrl } = useCurrentUrl();
    const [mobileOpen, setMobileOpen] = useState(false);
    const [scrolled, setScrolled] = useState(false);

    useEffect(() => {
        const onScroll = () => setScrolled(window.scrollY > 8);

        onScroll();
        window.addEventListener('scroll', onScroll, { passive: true });

        return () => window.removeEventListener('scroll', onScroll);
    }, []);

    const authHref = auth.user ? dashboard() : login();
    const authLabel = auth.user ? 'Dashboard' : 'Log in';

    return (
        <div className="relative isolate flex min-h-screen w-full flex-col bg-white font-sans text-zinc-900 antialiased selection:bg-yellow-400 selection:text-zinc-900">
            {/* Decorative background: subtle grid pattern */}
            <div className="pointer-events-none absolute inset-0 -z-10 overflow-hidden">
                <div className="absolute inset-0 bg-grid-paper" />
            </div>

            <header
                className={cn(
                    'sticky top-0 z-40 transition-all duration-300',
                    scrolled && 'backdrop-blur-md',
                )}
            >
                <div className="relative mx-auto flex h-16 w-full max-w-7xl items-center justify-between gap-3 px-4">
                    <Link
                        href={home()}
                        className="group flex min-w-0 items-center gap-2.5"
                    >
                        <span className="flex size-10 shrink-0 items-center justify-center border-2 border-zinc-900 bg-orange-500/90 pixel-corner transition-transform duration-300 group-hover:scale-105 group-hover:-rotate-3 sm:size-11">
                            <Egg className="size-5 stroke-[2.5] text-zinc-900" />
                        </span>
                        <span className="flex min-w-0 flex-col leading-none">
                            <span className="truncate font-cartoon text-lg font-bold tracking-wider text-zinc-900 uppercase sm:text-xl">
                                it<span className="text-orange-600">Logs</span>
                            </span>
                            <span className="mt-1 hidden font-pixel text-xs tracking-[0.2em] text-zinc-900/50 sm:block">
                                FARM TO TABLE
                            </span>
                        </span>
                    </Link>

                    {/* Center nav (desktop) */}
                    <nav className="absolute left-1/2 hidden -translate-x-1/2 items-center gap-1 md:flex">
                        {CENTER_NAV_ITEMS.map((item) => (
                            <Button
                                key={item.label}
                                asChild
                                variant="ghost"
                                className={cn(
                                    isCurrentUrl(item.href) && 'bg-yellow-100',
                                )}
                            >
                                <Link href={item.href}>{item.label}</Link>
                            </Button>
                        ))}
                    </nav>

                    {/* Right actions (desktop) */}
                    <div className="hidden items-center gap-2 md:flex">
                        <Button
                            asChild
                            variant="ghost"
                            className={cn(
                                isCurrentUrl('/trace/lookup') &&
                                    'bg-yellow-100',
                            )}
                        >
                            <Link href="/trace/lookup">Verify</Link>
                        </Button>
                        <Button asChild>
                            <Link href={authHref}>{authLabel}</Link>
                        </Button>
                    </div>

                    {/* Mobile nav */}
                    <div className="md:hidden">
                        <Button
                            variant="ghost"
                            size="icon"
                            className="size-11 rounded-xl border-2 border-zinc-900 shadow-cartoon-sm"
                            aria-label="Open menu"
                            onClick={() => setMobileOpen(true)}
                        >
                            <Menu className="size-5 stroke-[2.5]" />
                        </Button>
                    </div>
                </div>
            </header>

            {/* Mobile sidebar */}
            <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
                <SheetContent
                    side="right"
                    className="flex w-80 max-w-[85vw] flex-col gap-0 border-l-2 border-zinc-900 bg-white p-0 shadow-[5px_5px_0px_0px_#18181B]"
                >
                    <SheetHeader className="border-b-2 border-zinc-900 px-5 py-4">
                        <SheetTitle className="flex items-center gap-3">
                            <span className="flex size-10 items-center justify-center border-2 border-zinc-900 bg-orange-500/90 pixel-corner">
                                <Egg className="size-5 stroke-[2.5] text-zinc-900" />
                            </span>
                            <span className="flex flex-col leading-none">
                                <span className="font-cartoon text-lg font-bold tracking-wider text-zinc-900 uppercase">
                                    it
                                    <span className="text-orange-600">
                                        Logs
                                    </span>
                                </span>
                                <span className="mt-1 font-pixel text-xs tracking-[0.2em] text-zinc-900/50">
                                    FARM TO TABLE
                                </span>
                            </span>
                        </SheetTitle>
                    </SheetHeader>

                    <div className="flex flex-1 flex-col overflow-y-auto px-3 py-5">
                        <p className="px-3 pb-2 font-pixel text-xs tracking-[0.2em] text-zinc-900/40">
                            MENU
                        </p>
                        <nav className="flex flex-col gap-1">
                            {NAV_ITEMS.map((item) => {
                                const active = isCurrentUrl(item.href);

                                return (
                                    <Link
                                        key={item.label}
                                        href={item.href}
                                        onClick={() => setMobileOpen(false)}
                                        className={cn(
                                            'group flex min-h-[48px] items-center gap-3 rounded-xl px-3.5 font-cartoon text-sm font-bold tracking-wider uppercase transition-all active:translate-x-[2px] active:translate-y-[2px] active:shadow-none',
                                            active
                                                ? 'bg-orange-500/90 text-zinc-900 shadow-cartoon-sm'
                                                : 'text-zinc-900/70 hover:bg-yellow-100 hover:text-zinc-900',
                                        )}
                                    >
                                        <item.icon className="size-5 shrink-0 stroke-[2.5] text-zinc-900" />
                                        <span className="flex-1">
                                            {item.label}
                                        </span>
                                        <ChevronRight className="size-4 shrink-0 stroke-[2.5] text-zinc-900/40 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:text-zinc-900" />
                                    </Link>
                                );
                            })}
                        </nav>
                    </div>

                    <div className="border-t-2 border-zinc-900 p-4 pb-[calc(1rem+env(safe-area-inset-bottom))]">
                        <Button asChild size="lg" className="w-full">
                            <Link
                                href={authHref}
                                onClick={() => setMobileOpen(false)}
                            >
                                {authLabel}
                            </Link>
                        </Button>
                    </div>
                </SheetContent>
            </Sheet>

            <main className="mx-auto w-full max-w-7xl flex-1 px-4 sm:px-6">
                {children}
            </main>

            <footer className="mt-32 border-t-2 border-zinc-900 bg-white">
                <div className="mx-auto w-full max-w-7xl px-4 pt-12 pb-[calc(1.5rem+env(safe-area-inset-bottom))] sm:px-6">
                    <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-4">
                        <div className="lg:col-span-1">
                            <div className="flex items-center gap-2.5">
                                <span className="flex size-11 items-center justify-center border-2 border-zinc-900 bg-orange-500/90 pixel-corner">
                                    <Egg className="size-5 stroke-[2.5] text-zinc-900" />
                                </span>
                                <span className="flex flex-col leading-none">
                                    <span className="font-cartoon text-xl font-bold tracking-wider text-zinc-900 uppercase">
                                        it
                                        <span className="text-orange-600">
                                            Logs
                                        </span>
                                    </span>
                                    <span className="mt-1 font-pixel text-xs tracking-[0.2em] text-zinc-900/50">
                                        FARM TO TABLE
                                    </span>
                                </span>
                            </div>
                            <p className="mt-4 max-w-xs font-sans text-sm leading-relaxed font-medium text-zinc-900/70">
                                Track every egg batch from the farm gate to the
                                store shelf - simple, fast, and secure.
                            </p>
                        </div>

                        {FOOTER_COLUMNS.map((column) => (
                            <div key={column.title}>
                                <h4 className="font-cartoon text-sm font-bold tracking-wider text-zinc-900 uppercase">
                                    {column.title}
                                </h4>
                                <ul className="mt-4 space-y-2.5">
                                    {column.links.map((link) => (
                                        <li key={link.label}>
                                            <Link
                                                href={link.href}
                                                className="group inline-flex min-h-[36px] items-center gap-1.5 font-sans text-sm font-medium text-zinc-900/70 transition-colors hover:text-zinc-900"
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
