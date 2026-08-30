import { Head, Link } from '@inertiajs/react';
import {
    ArrowRight,
    Factory,
    Fingerprint,
    HeartHandshake,
    ScanSearch,
    ShieldCheck,
    Sparkles,
    Store,
    Truck,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useVerify } from '@/contexts/verify-context';
import { register } from '@/routes';

const STEPS = [
    {
        icon: Factory,
        title: 'Farm',
        description:
            'Harvest is recorded and sealed on the blockchain automatically.',
    },
    {
        icon: Truck,
        title: 'Distributor',
        description:
            'Scans the batch, checks the eggs, then signs as proof it passed.',
    },
    {
        icon: Store,
        title: 'Retailer',
        description: 'Scans and checks again before the eggs reach the shelf.',
    },
    {
        icon: ScanSearch,
        title: 'Customer',
        description:
            'One scan shows the full journey from the farm to your table.',
    },
];

const VALUES = [
    {
        icon: Sparkles,
        title: 'Simple',
        description:
            'One QR scan tells the whole story. No apps, no accounts - just point and check.',
    },
    {
        icon: Fingerprint,
        title: 'Honest',
        description:
            'Every handoff is signed digitally, so everyone along the way is accountable for the eggs they pass on.',
    },
    {
        icon: HeartHandshake,
        title: 'Safe',
        description:
            'Records are sealed and tamper-proof, so what you see is exactly what happened.',
    },
];

export default function About() {
    const { openVerify } = useVerify();

    return (
        <>
            <Head title="About" />

            {/* Zoomed out ~7% so more of the page fits on screen */}
            <div className="page-scale">
                <section className="relative flex flex-col items-center pt-16 pb-14 text-center sm:pt-20 sm:pb-16">
                    <span className="inline-flex items-center gap-2 rounded-full border-2 border-zinc-900 bg-brand-white py-1 pr-4 pl-1 font-pixel text-base tracking-[0.15em] text-zinc-900 shadow-cartoon-sm dark:border-zinc-100/25 dark:bg-zinc-800 dark:text-zinc-100">
                        <span className="flex size-7 items-center justify-center rounded-full border-2 border-zinc-900 bg-orange-500 dark:border-zinc-100/25">
                            <ShieldCheck className="size-4 stroke-[2.5] text-zinc-900" />
                        </span>
                        ABOUT ITLOGS
                    </span>
                    <h1 className="mt-6 max-w-4xl font-cartoon text-5xl leading-tight font-bold tracking-[0.05em] text-zinc-900 uppercase sm:max-w-3xl sm:text-6xl dark:text-zinc-100">
                        Eggs you can{' '}
                        <span className="bg-yellow-400 px-2 text-zinc-900">
                            actually trust
                        </span>
                    </h1>
                    <p className="mt-6 max-w-3xl font-sans text-lg leading-loose font-medium tracking-[0.02em] text-zinc-900/70 sm:max-w-3xl sm:text-lg dark:text-zinc-100/70">
                        itLogs connects farms, distributors, retailers, and
                        shoppers on one shared record. Every batch is{' '}
                        <strong className="font-bold text-orange-600">
                            sealed the moment it leaves the farm
                        </strong>
                        ,{' '}
                        <strong className="font-bold text-orange-600">
                            checked and signed at every stop
                        </strong>
                        , and ready for anyone to{' '}
                        <strong className="font-bold text-orange-600">
                            verify with a single scan
                        </strong>
                        .
                    </p>
                </section>

                <section id="how-it-works" className="mt-32 scroll-mt-32">
                    <div className="mb-8 flex items-center gap-3">
                        <span className="flex size-11 items-center justify-center border-2 border-zinc-900 bg-orange-500 pixel-corner dark:border-zinc-100/25">
                            <Truck className="size-5 stroke-[2.5] text-zinc-900" />
                        </span>
                        <h2 className="font-cartoon text-4xl font-bold tracking-wide text-zinc-900 uppercase dark:text-zinc-100">
                            The journey
                        </h2>
                    </div>
                    <div className="flex flex-col gap-3 lg:flex-row lg:items-stretch">
                        {STEPS.map((step, index) => (
                            <div
                                key={step.title}
                                className="group flex flex-1 flex-col gap-3 rounded-xl border-2 border-zinc-900 bg-brand-white p-5 shadow-cartoon-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-cartoon-md dark:border-zinc-100/25 dark:bg-zinc-800"
                            >
                                <div className="flex items-center justify-between">
                                    <span className="flex size-10 items-center justify-center border-2 border-zinc-900 bg-yellow-400 pixel-corner transition-colors duration-300 group-hover:bg-orange-500 dark:border-zinc-100/25">
                                        <step.icon className="size-5 stroke-[2.5] text-zinc-900" />
                                    </span>
                                    <span className="font-pixel text-3xl tracking-wide text-orange-600">
                                        0{index + 1}
                                    </span>
                                </div>
                                <h3 className="font-cartoon text-base font-bold tracking-wide text-zinc-900 uppercase dark:text-zinc-100">
                                    {step.title}
                                </h3>
                                <p className="font-sans text-sm leading-relaxed font-medium text-zinc-900/70 dark:text-zinc-100/70">
                                    {step.description}
                                </p>
                            </div>
                        ))}
                    </div>
                </section>

                <section className="mt-32">
                    <div className="mb-8 flex items-center gap-3">
                        <span className="flex size-11 items-center justify-center border-2 border-zinc-900 bg-orange-500 pixel-corner dark:border-zinc-100/25">
                            <ShieldCheck className="size-5 stroke-[2.5] text-zinc-900" />
                        </span>
                        <div>
                            <h2 className="font-cartoon text-4xl font-bold tracking-wide text-zinc-900 uppercase dark:text-zinc-100">
                                What we stand for
                            </h2>
                            <p className="mt-1 font-sans text-sm font-medium text-zinc-900/50 dark:text-zinc-100/50">
                                Three promises behind every tray.
                            </p>
                        </div>
                    </div>
                    <div className="grid gap-4 sm:grid-cols-3">
                        {VALUES.map((value, index) => (
                            <div
                                key={value.title}
                                className="group flex h-full flex-col gap-3 rounded-xl border-2 border-zinc-900 bg-brand-white p-5 shadow-cartoon-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-cartoon-md dark:border-zinc-100/25 dark:bg-zinc-800"
                            >
                                <div className="flex items-center justify-between">
                                    <span className="flex size-10 items-center justify-center border-2 border-zinc-900 bg-yellow-400 pixel-corner transition-colors duration-300 group-hover:bg-orange-500 dark:border-zinc-100/25">
                                        <value.icon className="size-5 stroke-[2.5] text-zinc-900" />
                                    </span>
                                    <span className="font-pixel text-3xl tracking-wide text-orange-600">
                                        0{index + 1}
                                    </span>
                                </div>
                                <h3 className="font-cartoon text-base font-bold tracking-wide text-zinc-900 uppercase dark:text-zinc-100">
                                    {value.title}
                                </h3>
                                <p className="font-sans text-sm leading-relaxed font-medium text-zinc-900/70 dark:text-zinc-100/70">
                                    {value.description}
                                </p>
                            </div>
                        ))}
                    </div>
                </section>

                <section className="mt-32">
                    <div className="relative overflow-hidden rounded-2xl border-2 border-zinc-900 bg-yellow-400 p-8 text-center shadow-cartoon-xl sm:p-12 dark:border-yellow-400/40 dark:bg-zinc-800/60 dark:backdrop-blur-md">
                        <span className="pointer-events-none absolute -top-6 -right-6 size-24 rotate-12 border-2 border-zinc-900 bg-brand-white opacity-80 dark:border-zinc-100/25 dark:bg-zinc-800" />
                        <span className="pointer-events-none absolute -bottom-8 -left-8 size-28 -rotate-6 border-2 border-zinc-900 bg-orange-500 opacity-80 dark:border-zinc-100/25" />
                        <h2 className="relative mx-auto max-w-3xl font-cartoon text-4xl font-bold tracking-wide text-zinc-900 uppercase sm:max-w-3xl sm:text-4xl dark:text-zinc-100">
                            Try it with your own tray
                        </h2>
                        <p className="relative mx-auto mt-3 max-w-2xl font-sans text-lg font-medium text-zinc-900/80 sm:max-w-2xl sm:text-lg dark:text-zinc-100/80">
                            Scan any itLogs tray label or get started as a
                            producer today.
                        </p>
                        <div className="relative mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
                            <Button
                                asChild
                                size="lg"
                                className="w-full border-zinc-900 bg-brand-white text-zinc-900 shadow-cartoon-md hover:bg-yellow-100 sm:w-auto dark:border-zinc-100/25 dark:bg-zinc-800 dark:text-zinc-100 dark:hover:bg-yellow-400/25"
                            >
                                <Link href={register()}>
                                    Get Started
                                    <ArrowRight className="size-5 stroke-[2.5]" />
                                </Link>
                            </Button>
                            <Button
                                type="button"
                                size="lg"
                                variant="outline"
                                className="w-full sm:w-auto"
                                onClick={openVerify}
                            >
                                <ScanSearch className="size-5 stroke-[2.5]" />
                                Scan a Label
                            </Button>
                        </div>
                    </div>
                </section>
            </div>
        </>
    );
}
