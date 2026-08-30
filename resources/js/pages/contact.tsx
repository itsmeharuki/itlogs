import { Head } from '@inertiajs/react';
import { ArrowRight, Mail, MapPin, Phone } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useVerify } from '@/contexts/verify-context';

const CONTACT_METHODS = [
    {
        icon: Mail,
        title: 'Email',
        value: 'support@itlogs.ph',
        href: 'mailto:support@itlogs.ph',
    },
    {
        icon: Phone,
        title: 'Phone',
        value: '+63 912 345 6789',
        href: 'tel:+639123456789',
    },
    {
        icon: MapPin,
        title: 'Office',
        value: 'Manila, Philippines',
        href: null,
    },
];

export default function Contact() {
    const { openVerify } = useVerify();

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
                </section>

                <section className="mt-20">
                    <div className="grid gap-4 sm:grid-cols-3">
                        {CONTACT_METHODS.map((method) => (
                            <div
                                key={method.title}
                                className="group flex h-full flex-col gap-3 rounded-xl border-2 border-zinc-900 bg-brand-white p-5 shadow-cartoon-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-cartoon-md dark:border-zinc-100/25 dark:bg-zinc-800"
                            >
                                <span className="flex size-10 items-center justify-center border-2 border-zinc-900 bg-yellow-400 pixel-corner transition-colors duration-300 group-hover:bg-orange-500 dark:border-zinc-100/25">
                                    <method.icon className="size-5 stroke-[2.5] text-zinc-900" />
                                </span>
                                <h3 className="font-cartoon text-base font-bold tracking-wide text-zinc-900 uppercase dark:text-zinc-100">
                                    {method.title}
                                </h3>
                                {method.href ? (
                                    <a
                                        href={method.href}
                                        className="font-sans text-sm font-semibold text-orange-600 hover:underline"
                                    >
                                        {method.value}
                                    </a>
                                ) : (
                                    <p className="font-sans text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                                        {method.value}
                                    </p>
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
                        <div className="relative mt-8">
                            <Button
                                type="button"
                                size="lg"
                                variant="outline"
                                onClick={openVerify}
                            >
                                Verify a Label
                                <ArrowRight className="size-5 stroke-[2.5]" />
                            </Button>
                        </div>
                    </div>
                </section>
            </div>
        </>
    );
}
