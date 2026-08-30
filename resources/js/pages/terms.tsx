import { Head, Link } from '@inertiajs/react';
import {
    Activity,
    ArrowRight,
    Factory,
    FileText,
    ListChecks,
    Lock,
    Mail,
    ScanSearch,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { Button } from '@/components/ui/button';

const SECTIONS: {
    icon: LucideIcon;
    title: string;
    body: string;
}[] = [
    {
        icon: ListChecks,
        title: 'Using itLogs',
        body: 'itLogs is a traceability platform for egg batches. By using it, you agree to keep the information you record accurate and honest. Tampering with batch records is a serious violation.',
    },
    {
        icon: Factory,
        title: 'Producer responsibility',
        body: 'Farms, distributors, and retailers are responsible for the accuracy of the records they sign. A digital signature is proof that a batch was checked and passed on in good condition.',
    },
    {
        icon: ScanSearch,
        title: 'Consumer use',
        body: 'Shoppers can scan tray labels to view batch history at no cost. Verification results reflect the records on the ledger at the time of the scan.',
    },
    {
        icon: Lock,
        title: 'Accounts & security',
        body: 'Keep your login details private and never share your account. You are responsible for the activity that happens under your credentials.',
    },
    {
        icon: Activity,
        title: 'Service availability',
        body: 'We work to keep itLogs available around the clock, but the service may be interrupted for maintenance or due to factors outside our control. We will not be liable for any loss caused by such interruptions.',
    },
    {
        icon: Mail,
        title: 'Changes & contact',
        body: 'We may update these terms from time to time, and changes will be posted on this page. Questions? Reach us at support@itlogs.ph.',
    },
];

export default function Terms() {
    return (
        <>
            <Head title="Terms of Service" />

            <div className="page-scale">
                <section className="relative flex flex-col items-center pt-16 pb-14 text-center sm:pt-20 sm:pb-16">
                    <span className="inline-flex items-center gap-2 rounded-full border-2 border-zinc-900 bg-brand-white py-1 pr-4 pl-1 font-pixel text-base tracking-[0.15em] text-zinc-900 shadow-cartoon-sm dark:border-zinc-100/25 dark:bg-zinc-800 dark:text-zinc-100">
                        <span className="flex size-7 items-center justify-center rounded-full border-2 border-zinc-900 bg-orange-500 dark:border-zinc-100/25">
                            <FileText className="size-4 stroke-[2.5] text-zinc-900" />
                        </span>
                        TERMS OF SERVICE
                    </span>
                    <h1 className="mt-6 max-w-4xl font-cartoon text-5xl leading-tight font-bold tracking-[0.05em] text-zinc-900 uppercase sm:max-w-3xl sm:text-6xl dark:text-zinc-100">
                        Fair rules,{' '}
                        <span className="bg-yellow-400 px-2 text-zinc-900">
                            plain and clear
                        </span>
                    </h1>
                    <p className="mt-6 max-w-3xl font-sans text-lg leading-loose font-medium tracking-[0.02em] text-zinc-900/70 sm:max-w-3xl sm:text-lg dark:text-zinc-100/70">
                        By using itLogs, you agree to these terms - written in{' '}
                        <strong className="font-bold text-orange-600">
                            plain language
                        </strong>
                        , not legalese. What you can expect, and what we expect
                        from you. Last updated August 2026.
                    </p>
                </section>

                <section className="mt-20">
                    <div className="mb-8 flex items-center gap-3">
                        <span className="flex size-11 items-center justify-center border-2 border-zinc-900 bg-orange-500 pixel-corner dark:border-zinc-100/25">
                            <FileText className="size-5 stroke-[2.5] text-zinc-900" />
                        </span>
                        <div>
                            <h2 className="font-cartoon text-4xl font-bold tracking-wide text-zinc-900 uppercase dark:text-zinc-100">
                                The rules, plainly
                            </h2>
                            <p className="mt-1 font-sans text-sm font-medium text-zinc-900/50 dark:text-zinc-100/50">
                                Six simple promises behind every tray.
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
                            Questions about these rules?
                        </h2>
                        <p className="relative mx-auto mt-3 max-w-2xl font-sans text-lg font-medium text-zinc-900/80 sm:max-w-2xl sm:text-lg dark:text-zinc-100/80">
                            We keep it simple on purpose - but if anything is
                            unclear, we're here to help.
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
