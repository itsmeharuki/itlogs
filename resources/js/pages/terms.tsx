import { Head } from '@inertiajs/react';
import { FileText } from 'lucide-react';

const SECTIONS = [
    {
        title: 'Using itLogs',
        body: 'itLogs is a traceability platform for egg batches. By using it, you agree to keep the information you record accurate and honest. Tampering with batch records is a serious violation.',
    },
    {
        title: 'Producer responsibility',
        body: 'Farms, distributors, and retailers are responsible for the accuracy of the records they sign. A digital signature is proof that a batch was checked and passed on in good condition.',
    },
    {
        title: 'Consumer use',
        body: 'Shoppers can scan tray labels to view batch history at no cost. Verification results reflect the records on the ledger at the time of the scan.',
    },
    {
        title: 'Service availability',
        body: 'We work to keep itLogs available around the clock, but the service may be interrupted for maintenance or due to factors outside our control. We will not be liable for any loss caused by such interruptions.',
    },
];

export default function Terms() {
    return (
        <>
            <Head title="Terms of Service" />

            <section className="relative flex flex-col items-center pt-16 pb-14 text-center sm:pt-20 sm:pb-16">
                <span className="inline-flex items-center gap-2 rounded-full border-2 border-zinc-900 bg-white py-1 pr-4 pl-1 font-pixel text-base tracking-[0.15em] text-zinc-900 shadow-cartoon-sm">
                    <span className="flex size-7 items-center justify-center rounded-full border-2 border-zinc-900 bg-orange-500">
                        <FileText className="size-4 stroke-[2.5] text-zinc-900" />
                    </span>
                    TERMS OF SERVICE
                </span>
                <h1 className="mt-6 max-w-3xl font-cartoon text-4xl leading-tight font-bold tracking-[0.05em] text-zinc-900 uppercase sm:text-5xl">
                    Fair rules,{' '}
                    <span className="bg-yellow-400 px-2 text-zinc-900">
                        plain and clear
                    </span>
                </h1>
                <p className="mt-6 max-w-xl font-sans text-base leading-loose font-medium tracking-[0.02em] text-zinc-900/70">
                    Last updated August 2026. By using itLogs, you agree to
                    these terms.
                </p>
            </section>

            <section className="mt-20 max-w-3xl">
                <div className="flex flex-col gap-4">
                    {SECTIONS.map((section) => (
                        <div
                            key={section.title}
                            className="rounded-xl border-2 border-zinc-900 bg-white p-5 shadow-cartoon-sm"
                        >
                            <h2 className="font-cartoon text-base font-bold tracking-wide text-zinc-900 uppercase">
                                {section.title}
                            </h2>
                            <p className="mt-2 font-sans text-sm leading-relaxed font-medium text-zinc-900/70">
                                {section.body}
                            </p>
                        </div>
                    ))}
                </div>
            </section>
        </>
    );
}
