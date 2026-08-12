import { Head, Link, usePage } from '@inertiajs/react';
import {
    ArrowRight,
    Boxes,
    ChevronRight,
    Egg,
    Fingerprint,
    QrCode,
    ScanSearch,
    ShieldCheck,
    ThermometerSun,
    Truck,
    Zap,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import type { ReactNode } from 'react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { dashboard, login } from '@/routes';

const FEATURES: { icon: LucideIcon; title: string; description: string }[] = [
    {
        icon: Egg,
        title: 'Batch Records',
        description:
            'Every harvest is logged with flock, coop, and health details the moment it leaves the farm.',
    },
    {
        icon: Truck,
        title: 'Safe Handovers',
        description:
            'Temperature, handling, and vehicle checks are recorded at every stop along the way.',
    },
    {
        icon: Fingerprint,
        title: 'Tamper Detection',
        description:
            'Each batch is digitally sealed, so any tampering is caught right away.',
    },
    {
        icon: QrCode,
        title: 'QR Tray Labels',
        description:
            'Every tray carries a QR label. Scan it to check authenticity in seconds.',
    },
    {
        icon: ThermometerSun,
        title: 'Freshness Checks',
        description:
            'Quality rules protect egg freshness from the farm all the way to the shelf.',
    },
    {
        icon: ShieldCheck,
        title: 'Quick Recall',
        description:
            'If a problem is found, affected batches are pulled from shelves immediately.',
    },
];

const STEPS: { number: string; title: string; description: string }[] = [
    {
        number: '01',
        title: 'Recorded at the farm',
        description:
            'The farm logs the harvest and locks it in as the official record.',
    },
    {
        number: '02',
        title: 'Scanned at handover',
        description:
            'Drivers and store staff record temperature and handling at every stop.',
    },
    {
        number: '03',
        title: 'Checked at the store',
        description:
            'Shoppers scan the tray label - the record is verified instantly.',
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
            { label: 'Tamper Detection', href: '#capabilities' },
            { label: 'QR Tray Labels', href: '#capabilities' },
            { label: 'Recall Alerts', href: '#capabilities' },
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
                                className="hidden font-pixel text-base tracking-wider uppercase sm:inline-flex"
                            >
                                <Link href="/trace/lookup">
                                    <ScanSearch className="size-4 stroke-[2.5]" />
                                    Verify
                                </Link>
                            </Button>
                            {auth.user ? (
                                <Button asChild className="font-pixel text-base tracking-wider uppercase">
                                    <Link href={dashboard()}>Dashboard</Link>
                                </Button>
                            ) : (
                                <Button asChild className="font-pixel text-base tracking-wider uppercase">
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
                            <span className="inline-flex items-center gap-2 rounded-lg border-2 border-zinc-900 bg-yellow-400 px-4 py-1.5 font-pixel text-lg tracking-wider text-zinc-900 shadow-cartoon-sm">
                                <Zap className="size-4 stroke-[2.5]" />
                                FRESH EGGS, FULLY TRACKED
                            </span>
                        </Reveal>

                        <Reveal delay={100}>
                            <h1 className="mt-6 max-w-3xl font-cartoon text-4xl leading-tight font-bold uppercase tracking-wide text-zinc-900 sm:text-6xl">
                                Know Where Your Eggs
                                <span className="block text-orange-600">Come From.</span>
                            </h1>
                        </Reveal>

                        <Reveal delay={200}>
                            <p className="mt-5 max-w-xl font-sans text-base font-medium text-zinc-900/70">
                                itLogs tracks every egg batch from the farm to the store shelf.
                                Scan the QR label on any tray to see where your eggs came from,
                                how they were handled, and how fresh they are.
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

                    {/* ============ PLATFORM CAPABILITIES ============ */}
                    <section id="capabilities" className="mt-20 scroll-mt-24">
                        <Reveal>
                            <div className="mb-8 flex flex-col items-start gap-3 sm:flex-row sm:items-center sm:gap-4">
                                <span className="pixel-corner flex size-12 shrink-0 items-center justify-center border-2 border-zinc-900 bg-orange-500">
                                    <Boxes className="size-6 stroke-[2.5] text-zinc-900" />
                                </span>
                                <div>
                                    <h2 className="font-cartoon text-3xl font-bold uppercase tracking-wide text-zinc-900">
                                        What itLogs Does
                                    </h2>
                                    <p className="mt-1 font-pixel text-base tracking-wider text-zinc-900/50">
                                        SIX FEATURES · ONE TRUSTED CHAIN
                                    </p>
                                </div>
                            </div>
                        </Reveal>

                        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                            {FEATURES.map((feature, index) => (
                                <Reveal key={feature.title} delay={(index % 3) * 90}>
                                    <div className="group flex h-full flex-col gap-3 rounded-2xl border-2 border-zinc-900 bg-white p-5 shadow-cartoon-lg transition-all duration-300 hover:-translate-y-1.5 hover:shadow-cartoon-xl active:translate-x-[2px] active:translate-y-[2px] active:shadow-none">
                                        <div className="flex items-center justify-between">
                                            <span className="pixel-corner flex size-11 items-center justify-center border-2 border-zinc-900 bg-yellow-400 transition-colors duration-300 group-hover:bg-orange-500">
                                                <feature.icon className="size-5 stroke-[2.5] text-zinc-900" />
                                            </span>
                                            <span className="font-pixel text-lg tracking-wider text-zinc-900/30">
                                                0{index + 1}
                                            </span>
                                        </div>
                                        <h3 className="font-cartoon text-base font-bold uppercase tracking-wide text-zinc-900">
                                            {feature.title}
                                        </h3>
                                        <p className="font-sans text-sm leading-relaxed font-medium text-zinc-900/70">
                                            {feature.description}
                                        </p>
                                    </div>
                                </Reveal>
                            ))}
                        </div>
                    </section>

                    {/* ============ HOW IT WORKS ============ */}
                    <section id="how-it-works" className="mt-20 scroll-mt-24">
                        <Reveal>
                            <div className="rounded-2xl border-2 border-zinc-900 bg-yellow-100 p-6 shadow-cartoon-lg sm:p-8">
                                <div className="flex items-center gap-3">
                                    <span className="pixel-corner flex size-10 items-center justify-center border-2 border-zinc-900 bg-yellow-400">
                                        <Zap className="size-5 stroke-[2.5] text-zinc-900" />
                                    </span>
                                    <h2 className="font-cartoon text-2xl font-bold uppercase tracking-wide text-zinc-900">
                                        How it works
                                    </h2>
                                </div>
                                <ol className="mt-6 grid gap-4 font-sans text-sm font-medium text-zinc-900/80 sm:grid-cols-3">
                                    {STEPS.map((step, index) => (
                                        <Reveal key={step.number} delay={index * 120}>
                                            <li className="group h-full rounded-xl border-2 border-zinc-900 bg-white p-5 shadow-cartoon-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-cartoon-md">
                                                <div className="flex items-center justify-between">
                                                    <span className="font-pixel text-3xl tracking-wide text-orange-600">
                                                        {step.number}
                                                    </span>
                                                    <span className="size-2 bg-yellow-400 shadow-cartoon-sm" />
                                                </div>
                                                <p className="mt-2 font-cartoon text-sm font-bold uppercase tracking-wide text-zinc-900">
                                                    {step.title}
                                                </p>
                                                <p className="mt-1 leading-relaxed text-zinc-900/70">
                                                    {step.description}
                                                </p>
                                            </li>
                                        </Reveal>
                                    ))}
                                </ol>
                            </div>
                        </Reveal>
                    </section>

                    {/* ============ CTA ============ */}
                    <section className="relative mt-20 overflow-hidden">
                        <Reveal>
                            <div className="relative flex flex-col items-center gap-6 rounded-2xl border-2 border-zinc-900 bg-zinc-900 p-8 text-center shadow-cartoon-xl sm:p-12">
                                <div
                                    className="pointer-events-none absolute inset-0 overflow-hidden opacity-15"
                                    aria-hidden="true"
                                >
                                    <div className="h-1/3 w-full animate-scanline bg-gradient-to-b from-transparent via-yellow-400 to-transparent" />
                                </div>
                                <span className="inline-flex items-center gap-2 rounded-lg border-2 border-white/30 px-3 py-1.5 font-pixel text-base tracking-wider text-yellow-400">
                                    <ShieldCheck className="size-4 stroke-[2.5]" />
                                    TRUSTED, FARM TO SHELF
                                </span>
                                <h2 className="max-w-2xl font-cartoon text-3xl font-bold uppercase tracking-wide text-white sm:text-4xl">
                                    Know exactly where your eggs come from?
                                </h2>
                                <p className="max-w-xl font-sans text-base font-medium text-white/70">
                                    Producers can track their own batches. Shoppers can check
                                    any tray label they already have in hand.
                                </p>
                                <div className="flex flex-wrap items-center justify-center gap-3">
                                    <Button asChild size="lg" className="bg-yellow-400 hover:bg-yellow-500">
                                        <Link href={auth.user ? dashboard() : login()}>
                                            {auth.user ? 'Open Dashboard' : 'Log in'}
                                            <ArrowRight className="size-5 stroke-[2.5]" />
                                        </Link>
                                    </Button>
                                    <Button
                                        asChild
                                        size="lg"
                                        variant="outline"
                                        className="border-white bg-transparent text-white shadow-[3px_3px_0px_0px_#ffffff] hover:bg-white/10"
                                    >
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
                <footer className="mt-20 border-t-2 border-zinc-900 bg-zinc-900">
                    <div className="mx-auto w-full max-w-6xl px-4 pt-12 pb-[calc(1.5rem+env(safe-area-inset-bottom))]">
                        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-4">
                            <div className="lg:col-span-1">
                                <div className="flex items-center gap-2.5">
                                    <span className="pixel-corner flex size-11 items-center justify-center border-2 border-white/30 bg-orange-500">
                                        <Egg className="size-5 stroke-[2.5] text-zinc-900" />
                                    </span>
                                    <span className="flex flex-col leading-none">
                                        <span className="font-cartoon text-xl font-bold uppercase tracking-wider text-white">
                                            it<span className="text-orange-500">Logs</span>
                                        </span>
                                        <span className="mt-1 font-pixel text-xs tracking-[0.2em] text-white/50">
                                            FARM TO TABLE
                                        </span>
                                    </span>
                                </div>
                                <p className="mt-4 max-w-xs font-sans text-sm leading-relaxed font-medium text-white/60">
                                    Track every egg batch from the farm gate to the store shelf
                                    - simple, fast, and secure.
                                </p>
                                <div className="mt-5 flex flex-wrap gap-2">
                                    <span className="inline-flex items-center gap-1.5 rounded-md border-2 border-white/20 px-2 py-1 font-pixel text-sm tracking-wider text-white/70">
                                        <ShieldCheck className="size-3.5 stroke-[2.5] text-yellow-400" />
                                        FARM TRACKED
                                    </span>
                                    <span className="inline-flex items-center gap-1.5 rounded-md border-2 border-white/20 px-2 py-1 font-pixel text-sm tracking-wider text-white/70">
                                        <Fingerprint className="size-3.5 stroke-[2.5] text-yellow-400" />
                                        TAMPER-PROOF
                                    </span>
                                </div>
                            </div>

                            {FOOTER_COLUMNS.map((column) => (
                                <div key={column.title}>
                                    <h4 className="font-pixel text-lg tracking-wider text-yellow-400 uppercase">
                                        {column.title}
                                    </h4>
                                    <ul className="mt-4 space-y-2.5">
                                        {column.links.map((link) => (
                                            <li key={link.label}>
                                                <Link
                                                    href={link.href}
                                                    className="group inline-flex items-center gap-1.5 font-sans text-sm font-medium text-white/60 transition-colors hover:text-white"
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

                        <div className="mt-12 flex flex-col gap-3 border-t-2 border-white/10 pt-6 sm:flex-row sm:items-center sm:justify-between">
                            <p className="font-pixel text-sm tracking-wider text-white/50">
                                © 2026 ITLOGS
                            </p>
                            <div className="flex flex-wrap items-center gap-2">
                                <span className="rounded-md border-2 border-white/20 px-2 py-1 font-pixel text-sm tracking-wider text-white/60">
                                    SECURE & VERIFIED
                                </span>
                                <span className="rounded-md bg-yellow-400 px-2 py-1 font-pixel text-sm tracking-wider text-zinc-900 shadow-cartoon-sm">
                                    v1.0.0
                                </span>
                            </div>
                        </div>
                    </div>
                </footer>
            </div>
        </>
    );
}
