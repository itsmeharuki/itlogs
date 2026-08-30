import { Head, Link } from '@inertiajs/react';
import {
    ArrowRight,
    Database,
    Globe,
    Lock,
    Mail,
    ShieldCheck,
    SlidersHorizontal,
    Sparkles,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { Button } from '@/components/ui/button';

const SECTIONS: {
    icon: LucideIcon;
    title: string;
    body: string;
}[] = [
    {
        icon: Database,
        title: 'What we collect',
        body: 'itLogs records information about egg batches: farm details, handling records, temperatures, and who handled each batch. When you scan a tray label, we keep a record of the check so the history stays complete.',
    },
    {
        icon: Sparkles,
        title: 'How we use it',
        body: 'This information powers traceability. Farms, distributors, and retailers use it to prove their batches are safe, and shoppers use it to see exactly where their eggs came from. We never sell your personal data.',
    },
    {
        icon: Globe,
        title: 'What stays public',
        body: 'Batch history and handling records are part of the shared ledger so every handoff can be verified. Your private account details - like your email and password - are never shown on the public trace.',
    },
    {
        icon: Lock,
        title: 'Data safety',
        body: 'Records are sealed on the blockchain the moment a batch leaves the farm. Any attempt to tamper with the ledger is visible to everyone, so what you see is exactly what happened.',
    },
    {
        icon: SlidersHorizontal,
        title: 'Your choices',
        body: 'You can review and update your account information anytime from your profile settings. If you have questions about your data, contact us and we will help.',
    },
    {
        icon: Mail,
        title: 'Contact us',
        body: 'Questions, corrections, or requests about your data? Email us at support@itlogs.ph and we will respond as soon as we can.',
    },
];

export default function Privacy() {
    return (
        <>
            <Head title="Privacy Policy" />

            <div className="page-scale">
                <section className="relative flex flex-col items-center pt-16 pb-14 text-center sm:pt-20 sm:pb-16">
                    <span className="inline-flex items-center gap-2 rounded-full border-2 border-zinc-900 bg-brand-white py-1 pr-4 pl-1 font-pixel text-base tracking-[0.15em] text-zinc-900 shadow-cartoon-sm dark:border-zinc-100/25 dark:bg-zinc-800 dark:text-zinc-100">
                        <span className="flex size-7 items-center justify-center rounded-full border-2 border-zinc-900 bg-orange-500 dark:border-zinc-100/25">
                            <ShieldCheck className="size-4 stroke-[2.5] text-zinc-900" />
                        </span>
                        PRIVACY POLICY
                    </span>
                    <h1 className="mt-6 max-w-4xl font-cartoon text-5xl leading-tight font-bold tracking-[0.05em] text-zinc-900 uppercase sm:max-w-3xl sm:text-6xl dark:text-zinc-100">
                        Your data,{' '}
                        <span className="bg-yellow-400 px-2 text-zinc-900">
                            kept simple
                        </span>
                    </h1>
                    <p className="mt-6 max-w-3xl font-sans text-lg leading-loose font-medium tracking-[0.02em] text-zinc-900/70 sm:max-w-3xl sm:text-lg dark:text-zinc-100/70">
                        We keep this short and honest -{' '}
                        <strong className="font-bold text-orange-600">
                            no fine print games
                        </strong>
                        . What we collect, how we use it, and the choices you
                        have -{' '}
                        <strong className="font-bold text-orange-600">
                            all in plain words
                        </strong>
                        . Last updated August 2026.
                    </p>
                </section>

                <section className="mt-20">
                    <div className="mb-8 flex items-center gap-3">
                        <span className="flex size-11 items-center justify-center border-2 border-zinc-900 bg-orange-500 pixel-corner dark:border-zinc-100/25">
                            <ShieldCheck className="size-5 stroke-[2.5] text-zinc-900" />
                        </span>
                        <div>
                            <h2 className="font-cartoon text-4xl font-bold tracking-wide text-zinc-900 uppercase dark:text-zinc-100">
                                Your privacy at a glance
                            </h2>
                            <p className="mt-1 font-sans text-sm font-medium text-zinc-900/50 dark:text-zinc-100/50">
                                Plain answers about what we collect and why.
                            </p>
                        </div>
                    </div>
                    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                        {SECTIONS.map((section, index) => (
                            <div
                                key={section.title}
                                className="group flex h-full flex-col gap-3 rounded-xl border-2 border-zinc-900 bg-brand-white p-5 shadow-cartoon-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-cartoon-md dark:border-zinc-100/25 dark:bg-zinc-800"
                            >
                                <div className="flex items-center justify-between">
                                    <span className="flex size-10 items-center justify-center border-2 border-zinc-900 bg-yellow-400 pixel-corner transition-colors duration-300 group-hover:bg-orange-500 dark:border-zinc-100/25">
                                        <section.icon className="size-5 stroke-[2.5] text-zinc-900" />
                                    </span>
                                    <span className="font-pixel text-3xl tracking-wide text-orange-600">
                                        0{index + 1}
                                    </span>
                                </div>
                                <h3 className="font-cartoon text-base font-bold tracking-wide text-zinc-900 uppercase dark:text-zinc-100">
                                    {section.title}
                                </h3>
                                <p className="font-sans text-sm leading-relaxed font-medium text-zinc-900/70 dark:text-zinc-100/70">
                                    {section.body}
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
                            Still have questions about your data?
                        </h2>
                        <p className="relative mx-auto mt-3 max-w-2xl font-sans text-lg font-medium text-zinc-900/80 sm:max-w-2xl sm:text-lg dark:text-zinc-100/80">
                            We're happy to walk you through anything on this
                            page - just ask.
                        </p>
                        <div className="relative mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
                            <Button
                                asChild
                                size="lg"
                                className="w-full border-zinc-900 bg-brand-white text-zinc-900 shadow-cartoon-md hover:bg-yellow-100 sm:w-auto dark:border-zinc-100/25 dark:bg-zinc-800 dark:text-zinc-100 dark:hover:bg-yellow-400/25"
                            >
                                <Link href="/contact">
                                    Contact us
                                    <ArrowRight className="size-5 stroke-[2.5]" />
                                </Link>
                            </Button>
                        </div>
                    </div>
                </section>
            </div>
        </>
    );
}
