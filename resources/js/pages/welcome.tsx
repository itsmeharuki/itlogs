import { Head, Link, usePage } from '@inertiajs/react';
import {
    ArrowRight,
    Blocks,
    ChevronRight,
    Egg,
    Factory,
    ScanSearch,
    ShieldCheck,
    Store,
    Truck,
    Zap,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { Fragment, useEffect, useRef, useState } from 'react';
import type { ReactNode } from 'react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { dashboard, login } from '@/routes';

const JOURNEY: {
    icon: LucideIcon;
    title: string;
    tag: string;
    description: ReactNode;
}[] = [
    {
        icon: Factory,
        title: 'Farm',
        tag: 'AUTOMATIC MIRROR',
        description: (
            <>
                Harvest is{' '}
                <strong className="font-bold text-orange-600">recorded and sealed</strong> on the
                blockchain automatically.
            </>
        ),
    },
    {
        icon: Truck,
        title: 'Distributor',
        tag: 'DIGITAL SIGNATURE',
        description: (
            <>
                Scans the batch, <strong className="font-bold text-orange-600">checks the eggs</strong>, then{' '}
                <strong className="font-bold text-orange-600">signs as proof</strong> it passed.
            </>
        ),
    },
    {
        icon: Store,
        title: 'Retailer',
        tag: 'VERIFIED ON ARRIVAL',
        description: (
            <>
                <strong className="font-bold text-orange-600">Scans and checks</strong> again before the
                eggs reach the shelf.
            </>
        ),
    },
    {
        icon: ScanSearch,
        title: 'Customer',
        tag: 'ONE-SCAN HISTORY',
        description: (
            <>
                <strong className="font-bold text-orange-600">One scan</strong> shows the full journey from
                the farm to your table.
            </>
        ),
    },
];

type FooterHref = string | ReturnType<typeof dashboard>;

const FOOTER_COLUMNS: { title: string; links: { label: string; href: FooterHref }[] }[] = [
    {
        title: 'Platform',
        links: [
            { label: 'Dashboard', href: dashboard() },
            { label: 'Verify', href: '/trace/lookup' },
            { label: 'Scan', href: '/trace/lookup' },
            { label: 'How it works', href: '#how-it-works' },
        ],
    },
    {
        title: 'Trust',
        links: [
            { label: 'Secure Ledger', href: '/trace' },
            { label: 'Farm to Table', href: '#how-it-works' },
            { label: 'QR Tray Labels', href: '#how-it-works' },
            { label: 'Recall Alerts', href: '#how-it-works' },
        ],
    },
    {
        title: 'Compliance',
        links: [
            { label: 'Privacy Policy', href: '#' },
            { label: 'Terms of Service', href: '#' },
            { label: 'Data Safety', href: '#how-it-works' },
            { label: 'Contact', href: '#' },
        ],
    },
];

function Reveal({
    children,
    className,
    delay = 0,
}: {
    children: ReactNode;
    className?: string;
    delay?: number;
}) {
    const ref = useRef<HTMLDivElement>(null);
    const [shown, setShown] = useState(false);

    useEffect(() => {
        const el = ref.current;

        if (!el) {
            return;
        }

        const observer = new IntersectionObserver(
            ([entry]) => {
                if (entry.isIntersecting) {
                    setShown(true);
                    observer.disconnect();
                }
            },
            { threshold: 0.12, rootMargin: '0px 0px -40px 0px' },
        );
        observer.observe(el);

        return () => observer.disconnect();
    }, []);

    return (
        <div
            ref={ref}
            style={{ transitionDelay: `${delay}ms` }}
            className={cn(
                'transition-all duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] will-change-transform',
                shown ? 'translate-y-0 opacity-100' : 'translate-y-7 opacity-0',
                className,
            )}
        >
            {children}
        </div>
    );
}

export default function Welcome() {
    const { auth } = usePage().props;

    return (
        <>
            <Head title="itLogs - Egg Traceability" />

            <div className="bg-grid-paper flex min-h-screen w-full flex-col bg-white font-sans text-zinc-900 antialiased selection:bg-yellow-400 selection:text-zinc-900">
                {/* ============ PIXEL NAV ============ */}
                <header className="sticky top-0 z-40 border-b-2 border-zinc-900 bg-white shadow-cartoon-sm">
                    <div className="mx-auto flex w-full max-w-6xl items-center justify-between gap-3 px-4 py-3">
                        <Link href="/" className="group flex items-center gap-2.5">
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

                        <nav className="flex items-center gap-2 sm:gap-3">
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

                <main className="mx-auto w-full max-w-6xl flex-1 px-4">
                    {/* ============ HERO ============ */}
                    <section className="relative flex flex-col items-center pt-16 pb-14 text-center sm:pt-20 sm:pb-16">
                        <Reveal>
                            <span className="inline-flex items-center gap-2.5 rounded-full border-2 border-zinc-900 bg-white py-1 pr-4 pl-1 font-pixel text-base tracking-[0.15em] text-zinc-900 shadow-cartoon-sm">
                                <span className="flex size-7 items-center justify-center rounded-full border-2 border-zinc-900 bg-orange-500">
                                    <Blocks className="size-4 stroke-[2.5] text-zinc-900" />
                                </span>
                                BLOCKCHAIN POWERED
                            </span>
                        </Reveal>

                        <Reveal delay={100}>
                            <h1 className="mt-6 max-w-3xl font-cartoon text-4xl leading-tight font-bold uppercase tracking-wide text-zinc-900 sm:text-6xl">
                                Know Where{' '}
                                <span className="bg-yellow-400 px-2 text-zinc-900">
                                    Your Eggs
                                </span>
                                <span className="block text-orange-600">Come From.</span>
                            </h1>
                        </Reveal>

                        <Reveal delay={200}>
                            <p className="mt-5 max-w-xl font-sans text-base font-medium text-zinc-900/70">
                                itLogs tracks every egg batch{' '}
                                <strong className="font-bold text-zinc-900">
                                    from the farm to the store shelf
                                </strong>
                                . Scan the{' '}
                                <strong className="font-bold text-orange-600">QR label</strong>{' '}
                                on any tray to see{' '}
                                <strong className="font-bold text-orange-600">
                                    where your eggs came from
                                </strong>
                                , how they were handled, and{' '}
                                <strong className="font-bold text-orange-600">
                                    how fresh they are
                                </strong>
                                .
                            </p>
                        </Reveal>

                        <Reveal delay={300}>
                            <div className="mt-9 flex flex-wrap items-center justify-center gap-3">
                                <Button asChild size="lg">
                                    <Link href={auth.user ? dashboard() : login()}>
                                        {auth.user ? 'Open Dashboard' : 'Get Started'}
                                        <ArrowRight className="size-5 stroke-[2.5]" />
                                    </Link>
                                </Button>
                                <Button asChild size="lg" variant="outline">
                                    <Link href="/trace/lookup">
                                        <ScanSearch className="size-5 stroke-[2.5]" />
                                        Scan
                                    </Link>
                                </Button>
                            </div>
                        </Reveal>
                    </section>

                    {/* ============ HOW IT WORKS ============ */}
                    <section id="how-it-works" className="mt-20 scroll-mt-24">
                        <Reveal>
                            <div className="overflow-hidden rounded-2xl border-2 border-zinc-900 bg-white shadow-cartoon-lg">
                                <div className="flex items-center justify-between gap-3 border-b-2 border-zinc-900 bg-yellow-400 px-5 py-4">
                                    <div className="flex items-center gap-3">
                                        <span className="pixel-corner flex size-10 items-center justify-center border-2 border-zinc-900 bg-white">
                                            <Zap className="size-5 stroke-[2.5] text-zinc-900" />
                                        </span>
                                        <h2 className="font-cartoon text-2xl font-bold uppercase tracking-wide text-zinc-900">
                                            How it works
                                        </h2>
                                    </div>
                                    <span className="hidden rounded-lg border-2 border-zinc-900 bg-white px-3 py-1 font-pixel text-sm tracking-wider text-zinc-900 shadow-cartoon-sm sm:inline-block">
                                        FARM TO TABLE
                                    </span>
                                </div>

                                <div className="p-5 sm:p-6">
                                    <p className="mb-6 font-sans text-sm font-medium text-zinc-900/60">
                                        From the farm to your table -{' '}
                                        <strong className="font-bold text-orange-600">one scan</strong> tells
                                        the whole story.
                                    </p>

                                    <div className="flex flex-col gap-3 lg:flex-row lg:items-stretch">
                                        {JOURNEY.map((step, index) => (
                                            <Fragment key={step.title}>
                                                <Reveal delay={index * 100} className="flex-1">
                                                    <div className="group flex h-full flex-col gap-3 rounded-xl border-2 border-zinc-900 bg-white p-5 shadow-cartoon-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-cartoon-md">
                                                        <div className="flex items-center justify-between">
                                                            <span className="pixel-corner flex size-10 items-center justify-center border-2 border-zinc-900 bg-yellow-400 transition-colors duration-300 group-hover:bg-orange-500">
                                                                <step.icon className="size-5 stroke-[2.5] text-zinc-900" />
                                                            </span>
                                                            <span className="font-pixel text-3xl tracking-wide text-orange-600">
                                                                0{index + 1}
                                                            </span>
                                                        </div>
                                                        <h3 className="font-cartoon text-base font-bold uppercase tracking-wide text-zinc-900">
                                                            {step.title}
                                                        </h3>
                                                        <p className="font-sans text-sm leading-relaxed font-medium text-zinc-900/70">
                                                            {step.description}
                                                        </p>
                                                        <span className="mt-auto w-fit rounded-md border-2 border-zinc-900 bg-yellow-100 px-2 py-1 font-pixel text-xs tracking-wider text-zinc-900">
                                                            {step.tag}
                                                        </span>
                                                    </div>
                                                </Reveal>

                                                {index < JOURNEY.length - 1 && (
                                                    <div className="flex shrink-0 items-center justify-center self-center">
                                                        <ArrowRight className="size-5 rotate-90 stroke-[2.5] text-orange-500 lg:rotate-0" />
                                                    </div>
                                                )}
                                            </Fragment>
                                        ))}
                                    </div>
                                </div>
                            </div>
                        </Reveal>
                    </section>

                    {/* ============ CTA BANNER ============ */}
                    <section className="mt-20">
                        <Reveal>
                            <div className="relative overflow-hidden rounded-2xl border-2 border-zinc-900 bg-yellow-400 p-8 text-center shadow-cartoon-xl sm:p-12">
                                <span className="pointer-events-none absolute -top-6 -right-6 size-24 rotate-12 border-2 border-zinc-900 bg-white opacity-80" />
                                <span className="pointer-events-none absolute -bottom-8 -left-8 size-28 -rotate-6 border-2 border-zinc-900 bg-orange-500 opacity-80" />
                                <span className="inline-flex items-center gap-2 rounded-full border-2 border-zinc-900 bg-white px-4 py-1.5 font-pixel text-base tracking-[0.15em] text-zinc-900 shadow-cartoon-sm">
                                    <ShieldCheck className="size-4 stroke-[2.5]" />
                                    TRUSTED, FARM TO SHELF
                                </span>
                                <h2 className="relative mx-auto mt-5 max-w-2xl font-cartoon text-3xl font-bold uppercase tracking-wide text-zinc-900 sm:text-4xl">
                                    Know exactly where your eggs come from?
                                </h2>
                                <p className="relative mx-auto mt-3 max-w-xl font-sans text-base font-medium text-zinc-900/80">
                                    Producers can track their own batches. Shoppers can check
                                    any tray label they already have in hand.
                                </p>
                                <div className="relative mt-8 flex flex-wrap items-center justify-center gap-3">
                                    <Button
                                        asChild
                                        size="lg"
                                        className="border-zinc-900 bg-white text-zinc-900 shadow-cartoon-md hover:bg-yellow-100"
                                    >
                                        <Link href={auth.user ? dashboard() : login()}>
                                            {auth.user ? 'Open Dashboard' : 'Log in'}
                                            <ArrowRight className="size-5 stroke-[2.5]" />
                                        </Link>
                                    </Button>
                                    <Button asChild size="lg" variant="outline">
                                        <Link href="/trace/lookup">
                                            <ScanSearch className="size-5 stroke-[2.5]" />
                                            Verify
                                        </Link>
                                    </Button>
                                </div>
                            </div>
                        </Reveal>
                    </section>
                </main>

                {/* ============ SUPPORTING FOOTER ============ */}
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
        </>
    );
}
