import { Head } from '@inertiajs/react';
import {
    ArrowRight,
    Check,
    Copy,
    Mail,
    MapPin,
    Phone,
    ScanSearch,
} from 'lucide-react';
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { useVerify } from '@/contexts/verify-context';
import { cn } from '@/lib/utils';

type ContactMethod = {
    icon: typeof Mail;
    title: string;
    value: string;
    sub?: string;
    href?: string;
    /** Renders as clickable link with a copy button instead of plain text. */
    copyable?: boolean;
    /** Extra styling for the value (e.g. mono for phone numbers). */
    mono?: boolean;
};

const CONTACT_METHODS: ContactMethod[] = [
    {
        icon: Mail,
        title: 'Email',
        value: 'escarezjohnjoshuamanalo@gmail.com',
        href: 'mailto:escarezjohnjoshuamanalo@gmail.com',
        copyable: true,
    },
    {
        icon: Phone,
        title: 'Phone',
        value: '+63 965 773 1592',
        href: 'tel:+639657731592',
        mono: true,
    },
    {
        icon: MapPin,
        title: 'Office',
        value: 'Alcate, Victoria, Oriental Mindoro',
        sub: 'Mindoro State University — Main Campus',
    },
];

export default function Contact() {
    const { openVerify } = useVerify();
    const [copied, setCopied] = useState(false);

    const copyEmail = async () => {
        await navigator.clipboard.writeText(
            'escarezjohnjoshuamanalo@gmail.com',
        );
        setCopied(true);
        window.setTimeout(() => setCopied(false), 2000);
    };

    return (
        <>
            <Head title="Contact" />

            {/* Zoomed out ~7% so more of the page fits on screen */}
            <div className="page-scale">
                <section className="relative flex flex-col items-center pt-16 pb-14 text-center sm:pt-20 sm:pb-16">
                    <span className="inline-flex items-center gap-2 rounded-full border-2 border-zinc-900 bg-brand-white py-1 pr-4 pl-1 font-pixel text-base tracking-[0.15em] text-zinc-900 shadow-cartoon-sm dark:border-zinc-100/25 dark:bg-zinc-800 dark:text-zinc-100">
                        <span className="flex size-7 items-center justify-center rounded-full border-2 border-zinc-900 bg-orange-500 dark:border-zinc-100/25">
                            <Mail className="size-4 stroke-[2.5] text-zinc-900" />
                        </span>
                        GET IN TOUCH
                    </span>
                    <h1 className="mt-6 max-w-4xl font-cartoon text-5xl leading-tight font-bold tracking-[0.05em] text-zinc-900 uppercase sm:max-w-3xl sm:text-6xl dark:text-zinc-100">
                        We'd love to{' '}
                        <span className="bg-yellow-400 px-2 text-zinc-900">
                            hear from you
                        </span>
                    </h1>
                    <p className="mt-6 max-w-3xl font-sans text-lg leading-loose font-medium tracking-[0.02em] text-zinc-900/70 sm:max-w-3xl sm:text-lg dark:text-zinc-100/70">
                        Questions about a{' '}
                        <strong className="font-bold text-orange-600">
                            tray label
                        </strong>
                        , a{' '}
                        <strong className="font-bold text-orange-600">
                            batch
                        </strong>
                        , or the platform itself? Reach out and we'll{' '}
                        <strong className="font-bold text-orange-600">
                            point you in the right direction
                        </strong>
                        .
                    </p>

                    {/* Fast-response promise chip */}
                    <span className="mt-6 inline-flex items-center gap-2 rounded-full border-2 border-dashed border-orange-400/60 bg-yellow-100/60 px-4 py-1.5 font-sans text-sm font-semibold text-zinc-900/80 dark:border-orange-400/30 dark:bg-orange-500/10 dark:text-zinc-100/80">
                        <span className="size-2 animate-pulse rounded-full bg-orange-500" />
                        Usually replies within a day
                    </span>
                </section>

                <section className="mt-16">
                    <div className="grid gap-4 sm:grid-cols-3">
                        {CONTACT_METHODS.map((method, index) => (
                            <div
                                key={method.title}
                                className="group relative flex h-full flex-col overflow-hidden rounded-xl border-2 border-zinc-900 bg-brand-white p-5 shadow-cartoon-sm transition-all duration-300 hover:-translate-y-1.5 hover:shadow-cartoon-md sm:p-6 dark:border-zinc-100/25 dark:bg-zinc-800"
                                style={{
                                    animationDelay: `${index * 90}ms`,
                                }}
                            >
                                {/* Diagonal stripe pattern */}
                                <span
                                    className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300 group-hover:opacity-[0.045] dark:opacity-0 dark:group-hover:opacity-[0.07]"
                                    style={{
                                        backgroundImage:
                                            'repeating-linear-gradient(45deg, transparent, transparent 6px, rgb(249,115,22) 6px, rgb(249,115,22) 7px)',
                                    }}
                                />

                                {/* Corner accent */}
                                <span className="pointer-events-none absolute -top-3 -right-3 size-10 rotate-45 border-2 border-orange-400/30 bg-yellow-400/40 transition-all duration-300 group-hover:rotate-90 group-hover:bg-orange-400/40 dark:bg-orange-400/10" />

                                {/* Icon chip + label */}
                                <div className="relative z-10 flex items-start justify-between gap-3">
                                    <span className="flex size-11 items-center justify-center border-2 border-zinc-900 bg-yellow-400 pixel-corner transition-colors duration-300 group-hover:bg-orange-500 dark:border-zinc-100/25">
                                        <method.icon className="size-5 stroke-[2.5] text-zinc-900" />
                                    </span>
                                    <h3 className="mt-1 font-pixel text-lg tracking-[0.18em] text-orange-600 uppercase dark:text-orange-400">
                                        {method.title}
                                    </h3>
                                </div>

                                {/* Value */}
                                <div className="relative z-10 mt-4 flex items-center gap-2">
                                    {method.href ? (
                                        <a
                                            href={method.href}
                                            className={cn(
                                                'font-sans font-semibold break-all text-zinc-900 underline-offset-4 transition-colors hover:text-orange-600 hover:underline dark:text-zinc-100 dark:hover:text-orange-400',
                                                method.copyable
                                                    ? 'text-sm leading-relaxed'
                                                    : 'text-lg',
                                                method.mono &&
                                                    'font-pixel text-lg tracking-wider',
                                            )}
                                        >
                                            {method.value}
                                        </a>
                                    ) : (
                                        <div className="min-w-0">
                                            <p className="font-sans text-lg leading-snug font-semibold break-words text-zinc-900 dark:text-zinc-100">
                                                {method.value}
                                            </p>
                                            {method.sub && (
                                                <p className="mt-1 font-sans text-xs leading-relaxed font-medium text-zinc-900/50 dark:text-zinc-100/50">
                                                    {method.sub}
                                                </p>
                                            )}
                                        </div>
                                    )}

                                    {/* Copy button for the email */}
                                    {method.copyable && (
                                        <button
                                            type="button"
                                            onClick={copyEmail}
                                            aria-label="Copy email address"
                                            className="flex size-8 shrink-0 items-center justify-center rounded-lg border-2 border-zinc-900/15 bg-zinc-900/5 text-zinc-900/60 transition-all hover:border-orange-400 hover:bg-yellow-400 hover:text-zinc-900 active:translate-x-[1px] active:translate-y-[1px] active:shadow-none dark:border-zinc-100/15 dark:bg-zinc-100/10 dark:text-zinc-100/60 dark:hover:border-orange-400 dark:hover:bg-orange-500 dark:hover:text-zinc-900"
                                        >
                                            {copied ? (
                                                <Check className="size-4 stroke-[2.5] text-orange-600 dark:text-orange-400" />
                                            ) : (
                                                <Copy className="size-4 stroke-[2]" />
                                            )}
                                        </button>
                                    )}
                                </div>

                                {/* Hairline accent */}
                                <span className="relative z-10 mt-auto h-0.5 w-10 rounded-full bg-gradient-to-r from-orange-400 via-yellow-400 to-orange-400 transition-all duration-300 group-hover:w-full sm:mt-5 dark:from-orange-500 dark:via-yellow-500 dark:to-orange-500" />

                                {/* Phone: "tap to call" hint */}
                                {method.title === 'Phone' && (
                                    <span className="relative z-10 mt-2.5 font-sans text-[11px] font-semibold tracking-wide text-zinc-900/40 uppercase dark:text-zinc-100/40">
                                        Tap to call
                                    </span>
                                )}
                            </div>
                        ))}
                    </div>
                </section>

                <section className="mt-32">
                    <div className="relative overflow-hidden rounded-2xl border-2 border-zinc-900 bg-yellow-400 p-8 text-center shadow-cartoon-xl sm:p-12 dark:border-yellow-400/40 dark:bg-zinc-800/60 dark:backdrop-blur-md">
                        <span className="pointer-events-none absolute -top-6 -right-6 size-24 rotate-12 border-2 border-zinc-900 bg-brand-white opacity-80 dark:border-zinc-100/25 dark:bg-zinc-800" />
                        <span className="pointer-events-none absolute -bottom-8 -left-8 size-28 -rotate-6 border-2 border-zinc-900 bg-orange-500 opacity-80 dark:border-zinc-100/25" />
                        <h2 className="relative mx-auto max-w-3xl font-cartoon text-4xl font-bold tracking-wide text-zinc-900 uppercase sm:max-w-3xl sm:text-4xl dark:text-zinc-100">
                            Have a tray label to check?
                        </h2>
                        <p className="relative mx-auto mt-3 max-w-2xl font-sans text-lg font-medium text-zinc-900/80 sm:max-w-2xl sm:text-lg dark:text-zinc-100/80">
                            You don't need to wait for us - verify any itLogs
                            label instantly.
                        </p>
                        <div className="relative mt-8 flex flex-col items-center justify-center gap-3">
                            <Button
                                type="button"
                                size="lg"
                                variant="outline"
                                onClick={openVerify}
                                className="w-full justify-center sm:w-auto"
                            >
                                {/* Mobile: same scan-style as the Scan button
                                    on the other public pages */}
                                <ScanSearch className="size-5 stroke-[2.5] md:hidden" />
                                <span className="md:hidden">Scan a Label</span>
                                {/* Desktop: keep the original */}
                                <ArrowRight className="hidden size-5 stroke-[2.5] md:inline" />
                                <span className="hidden md:inline">
                                    Verify a Label
                                </span>
                            </Button>
                        </div>
                    </div>
                </section>
            </div>
        </>
    );
}
