import { Head } from '@inertiajs/react';
import { ShieldCheck } from 'lucide-react';

const SECTIONS = [
    {
        title: 'What we collect',
        body: 'itLogs records information about egg batches: farm details, handling records, temperatures, and who handled each batch. When you scan a tray label, we keep a record of the check so the history stays complete.',
    },
    {
        title: 'How we use it',
        body: 'This information powers traceability. Farms, distributors, and retailers use it to prove their batches are safe, and shoppers use it to see exactly where their eggs came from. We never sell your personal data.',
    },
    {
        title: 'What stays public',
        body: 'Batch history and handling records are part of the shared ledger so every handoff can be verified. Your private account details - like your email and password - are never shown on the public trace.',
    },
    {
        title: 'Your choices',
        body: 'You can review and update your account information anytime from your profile settings. If you have questions about your data, contact us and we will help.',
    },
];

export default function Privacy() {
    return (
        <>
            <Head title="Privacy Policy" />

            <section className="relative flex flex-col items-center pt-16 pb-14 text-center sm:pt-20 sm:pb-16">
                <span className="inline-flex items-center gap-2 rounded-full border-2 border-zinc-900 bg-white py-1 pr-4 pl-1 font-pixel text-base tracking-[0.15em] text-zinc-900 shadow-cartoon-sm">
                    <span className="flex size-7 items-center justify-center rounded-full border-2 border-zinc-900 bg-orange-500">
                        <ShieldCheck className="size-4 stroke-[2.5] text-zinc-900" />
                    </span>
                    PRIVACY POLICY
                </span>
                <h1 className="mt-6 max-w-3xl font-cartoon text-4xl leading-tight font-bold tracking-[0.05em] text-zinc-900 uppercase sm:text-5xl">
                    Your data,{' '}
                    <span className="bg-yellow-400 px-2 text-zinc-900">
                        kept simple
                    </span>
                </h1>
                <p className="mt-6 max-w-xl font-sans text-base leading-loose font-medium tracking-[0.02em] text-zinc-900/70">
                    Last updated August 2026. We keep this short and honest - no
                    fine print games.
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
