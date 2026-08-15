import { Link, usePage } from '@inertiajs/react';
import { ChevronRight, Egg, Home, Info, Mail, ScanSearch } from 'lucide-react';
import { useEffect, useState } from 'react';
import { ThemeToggle } from '@/components/theme-toggle';
import { Button } from '@/components/ui/button';
import { useVerify } from '@/contexts/verify-context';
import { useCurrentUrl } from '@/hooks/use-current-url';
import { cn } from '@/lib/utils';
import { dashboard, home, login } from '@/routes';

type FooterHref = string | ReturnType<typeof dashboard> | ReturnType<typeof home>;

type FooterLink = {
    label: string;
    href?: FooterHref;
    /** Renders as a button that opens the verify modal instead of a link. */
    verify?: boolean;
};

const FOOTER_COLUMNS: {
    title: string;
    links: FooterLink[];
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
            { label: 'Verify a Batch', verify: true },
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
    const { openVerify } = useVerify();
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
        <div className="relative isolate flex min-h-screen w-full flex-col bg-white font-sans text-zinc-900 antialiased selection:bg-yellow-400 selection:text-zinc-900 dark:bg-zinc-900/70 dark:bg-ambient-glow dark:text-zinc-100 dark:selection:text-zinc-900">
            {/* Decorative background: subtle grid pattern */}
            <div className="pointer-events-none absolute inset-0 -z-10 overflow-hidden">
                <div className="absolute inset-0 bg-grid-paper" />
            </div>

            <header
                className={cn(
                    'sticky top-0 z-40 transition-all duration-300',
                    scrolled && 'backdrop-blur-md',
                    'dark:bg-zinc-900/60 dark:backdrop-blur-lg',
                )}
            >
                <div className="relative mx-auto flex h-16 w-full max-w-7xl items-center justify-between gap-3 px-4">
                    <Link
                        href={home()}
                        className="group flex min-w-0 items-center gap-2.5"
                    >
                        <span className="flex size-10 shrink-0 items-center justify-center border-2 border-transparent bg-orange-500/90 pixel-corner transition-transform duration-300 group-hover:scale-105 group-hover:-rotate-3 sm:size-11">
                            <Egg className="size-5 stroke-[2.5] text-zinc-900" />
                        </span>
                        <span className="flex min-w-0 flex-col leading-none">
                            <span className="truncate font-cartoon text-lg font-bold tracking-wider text-zinc-900 uppercase sm:text-xl dark:text-zinc-100">
                                it<span className="text-orange-600">Logs</span>
                            </span>
                            <span className="mt-1 hidden font-pixel text-xs tracking-[0.2em] text-zinc-900/50 sm:block dark:text-zinc-100/50">
                                FARM TO TABLE
                            </span>
                        </span>
                    </Link>

                    {/* Center nav (desktop) */}
                    <nav className="absolute left-1/2 hidden -translate-x-1/2 items-center gap-1 md:flex">
                        {CENTER_NAV_ITEMS.map((item) => {
                            const active = isCurrentUrl(item.href);

                            return (
                                <Button
                                    key={item.label}
                                    asChild
                                    variant="ghost"
                                    className={cn(
                                        'relative px-4 hover:bg-transparent',
                                        active
                                            ? 'text-orange-600'
                                            : 'text-zinc-900/70 hover:text-zinc-900 dark:text-zinc-100/70 dark:hover:text-zinc-100',
                                    )}
                                >
                                    <Link href={item.href}>
                                        {item.label}
                                        {active && (
                                            <span className="absolute inset-x-2.5 bottom-0 h-[3px] rounded-full bg-orange-500" />
                                        )}
                                    </Link>
                                </Button>
                            );
                        })}
                    </nav>

                    {/* Right actions (desktop) - Verify lives in the footer /
                        page CTAs; only the mobile tab bar keeps a shortcut. */}
                    <div className="hidden items-center gap-2 md:flex">
                        <ThemeToggle />
                        <Button asChild className="border-transparent">
                            <Link href={authHref}>{authLabel}</Link>
                        </Button>
                    </div>

                    {/* Mobile: auth action */}
                    <div className="flex items-center gap-2 md:hidden">
                        <ThemeToggle />
                        <Button
                            asChild
                            size="sm"
                            className="h-10 min-h-[44px] rounded-xl px-4 shadow-cartoon-sm border-transparent"
                        >
                            <Link href={authHref}>{authLabel}</Link>
                        </Button>
                    </div>
                </div>
            </header>

            {/* Native mobile bottom tab bar */}
            <nav className="fixed inset-x-0 bottom-0 z-50 border-t-2 border-zinc-900 bg-white/90 pb-[calc(0.5rem+env(safe-area-inset-bottom))] shadow-[0px_-4px_0px_0px_#18181B] backdrop-blur-md md:hidden dark:border-zinc-100/25 dark:bg-zinc-900/90 dark:shadow-[0px_-4px_0px_0px_#2c3647]">
                <div className="flex items-stretch justify-around px-2 pt-1.5">                            {NAV_ITEMS.map((item) => {
                                const active = isCurrentUrl(item.href);

                                return (
                                    <Link
                                        key={item.label}
                                        href={item.href}
                                        className={cn(
                                            'group flex min-h-[52px] flex-1 flex-col items-center justify-center gap-1 rounded-xl px-2 transition-all active:translate-x-[2px] active:translate-y-[2px] active:shadow-none',
                                            active
                                                ? 'text-zinc-900 dark:text-zinc-100'
                                                : 'text-zinc-900/45 hover:text-zinc-900 dark:text-zinc-100/45 dark:hover:text-zinc-100',
                                        )}
                                    >
                                        <span
                                            className={cn(
                                                'flex size-8 items-center justify-center rounded-lg border-2 transition-colors',
                                                active
                                                    ? 'border-transparent bg-orange-500 shadow-cartoon-sm'
                                                    : 'border-transparent',
                                            )}
                                        >
                                            <item.icon
                                                className={cn(
                                                    'size-5 stroke-[2.5] text-zinc-900',
                                                    active
                                                        ? 'dark:text-zinc-900'
                                                        : 'dark:text-zinc-100',
                                                )}
                                            />
                                        </span>
                                        <span className="font-cartoon text-[11px] font-bold tracking-wide uppercase">
                                            {item.label}
                                        </span>
                                    </Link>
                                );
                            })}

                            <button
                                type="button"
                                onClick={openVerify}
                                className="group flex min-h-[52px] flex-1 flex-col items-center justify-center gap-1 rounded-xl px-2 text-zinc-900/45 transition-all hover:text-zinc-900 active:translate-x-[2px] active:translate-y-[2px] active:shadow-none dark:text-zinc-100/45 dark:hover:text-zinc-100"
                            >
                                <span className="flex size-8 items-center justify-center rounded-lg border-2 border-transparent">
                                    <ScanSearch className="size-5 stroke-[2.5] text-zinc-900 dark:text-zinc-100" />
                                </span>
                                <span className="font-cartoon text-[11px] font-bold tracking-wide uppercase">
                                    Verify
                                </span>
                            </button>
                        </div>
                    </nav>

            <main className="mx-auto w-full max-w-7xl flex-1 px-4 sm:px-6">
                {children}
            </main>

            <footer className="mt-32 border-t-2 border-zinc-900 bg-white dark:border-zinc-100/25 dark:bg-zinc-900/85">
                <div className="mx-auto w-full max-w-7xl px-4 pt-12 pb-[calc(1.5rem+env(safe-area-inset-bottom))] sm:px-6">
                    <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-4">
                        <div className="lg:col-span-1">
                            <div className="flex items-center gap-2.5">
                                <span className="flex size-11 items-center justify-center border-2 border-zinc-900 bg-orange-500/90 pixel-corner dark:border-zinc-100/25">
                                    <Egg className="size-5 stroke-[2.5] text-zinc-900" />
                                </span>
                                <span className="flex flex-col leading-none">
                                    <span className="font-cartoon text-xl font-bold tracking-wider text-zinc-900 uppercase dark:text-zinc-100">
                                        it
                                        <span className="text-orange-600">
                                            Logs
                                        </span>
                                    </span>
                                    <span className="mt-1 font-pixel text-xs tracking-[0.2em] text-zinc-900/50 dark:text-zinc-100/50">
                                        FARM TO TABLE
                                    </span>
                                </span>
                            </div>
                            <p className="mt-4 max-w-xs font-sans text-sm leading-relaxed font-medium text-zinc-900/70 dark:text-zinc-100/70">
                                Track every egg batch from the farm gate to the
                                store shelf - simple, fast, and secure.
                            </p>
                        </div>

                        {FOOTER_COLUMNS.map((column) => (
                            <div key={column.title}>
                                <h4 className="font-cartoon text-sm font-bold tracking-wider text-zinc-900 uppercase dark:text-zinc-100">
                                    {column.title}
                                </h4>
                                <ul className="mt-4 space-y-2.5">
                                    {column.links.map((link) => (
                                        <li key={link.label}>
                                            {link.verify ? (
                                                <button
                                                    type="button"
                                                    onClick={openVerify}
                                                    className="group inline-flex min-h-[44px] cursor-pointer items-center gap-1.5 font-sans text-sm font-medium text-zinc-900/70 transition-colors hover:text-zinc-900 dark:text-zinc-100/70 dark:hover:text-zinc-100"
                                                >
                                                    <ChevronRight className="size-3.5 stroke-[2.5] text-orange-500 transition-transform duration-200 group-hover:translate-x-0.5" />
                                                    {link.label}
                                                </button>
                                            ) : (
                                                <Link
                                                    href={link.href ?? '#'}
                                                    className="group inline-flex min-h-[36px] items-center gap-1.5 font-sans text-sm font-medium text-zinc-900/70 transition-colors hover:text-zinc-900 dark:text-zinc-100/70 dark:hover:text-zinc-100"
                                                >
                                                    <ChevronRight className="size-3.5 stroke-[2.5] text-orange-500 transition-transform duration-200 group-hover:translate-x-0.5" />
                                                    {link.label}
                                                </Link>
                                            )}
                                        </li>
                                    ))}
                                </ul>
                            </div>
                        ))}
                    </div>

                    <div className="mt-12 border-t-2 border-zinc-900/15 pt-6 dark:border-zinc-100/10">
                        <p className="font-pixel text-sm tracking-wider text-zinc-900/60 dark:text-zinc-100/60">
                            © 2026 ITLOGS
                        </p>
                    </div>
                </div>
            </footer>

            {/* Spacer so the fixed bottom nav never covers content */}
            <div aria-hidden="true" className="h-24 md:hidden" />
        </div>
    );
}
