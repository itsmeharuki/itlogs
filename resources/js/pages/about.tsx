import { Head, Link } from '@inertiajs/react';
import {
    ArrowRight,
    Blocks,
    Bug,
    ClipboardCheck,
    Factory,
    Facebook,
    Fingerprint,
    Figma,
    Github,
    HeartHandshake,
    Linkedin,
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

const TEAM_MEMBERS = [
    {
        name: 'Josh',
        role: 'Lead Developer & Blockchain Engineer',
        image: '/images/josh (2).png',
        icon: Blocks,
        socials: [
            {
                icon: Facebook,
                href: 'https://www.facebook.com/Jashesc/',
                label: 'Facebook',
            },
            {
                icon: Github,
                href: 'https://github.com/itsmeharuki',
                label: 'GitHub',
            },
            {
                icon: Linkedin,
                href: 'https://www.linkedin.com/in/joshuaesc/',
                label: 'LinkedIn',
            },
        ],
    },
    {
        name: 'Jem',
        role: 'QA Engineer',
        image: '/images/jem-Photoroom.png',
        icon: Bug,
        socials: [
            {
                icon: Facebook,
                href: 'https://www.facebook.com/jemzzkid',
                label: 'Facebook',
            },
            {
                icon: Github,
                href: 'https://github.com/jemzztone',
                label: 'GitHub',
            },
        ],
    },
    {
        name: 'Keizy',
        role: 'Founder & Product Lead | Project Manager',
        image: '/images/ks-Photoroom.png',
        icon: ClipboardCheck,
        socials: [
            {
                icon: Facebook,
                href: 'https://www.facebook.com/keizy.aala.06',
                label: 'Facebook',
            },
        ],
    },
    {
        name: 'Lorence',
        role: 'Frontend UI/UX Designer',
        image: '/images/lorence.jpg',
        icon: Figma,
        socials: [
            {
                icon: Facebook,
                href: 'https://www.facebook.com/Renzo.Renzlo',
                label: 'Facebook',
            },
        ],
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

                {/* ── Developers Team ──────────────────────────────────────── */}
                <section className="mt-32">
                    <div className="text-center">
                        <span className="inline-flex items-center gap-2 rounded-full border-2 border-zinc-900 bg-brand-white py-1 pr-4 pl-1 font-pixel text-base tracking-[0.15em] text-zinc-900 shadow-cartoon-sm dark:border-zinc-100/25 dark:bg-zinc-800 dark:text-zinc-100">
                            <span className="flex size-7 items-center justify-center rounded-full border-2 border-zinc-900 bg-orange-500 dark:border-zinc-100/25">
                                <Blocks className="size-4 stroke-[2.5] text-zinc-900" />
                            </span>
                            THE CREATORS
                        </span>
                        <h2 className="mt-6 font-cartoon text-5xl leading-tight font-bold tracking-[0.05em] text-zinc-900 uppercase sm:text-6xl dark:text-zinc-100">
                            Meet the{' '}
                            <span className="bg-yellow-400 px-2 text-zinc-900">
                                Dev Team
                            </span>
                        </h2>
                        <p className="mx-auto mt-4 max-w-2xl font-sans text-lg font-medium tracking-[0.02em] text-zinc-900/70 dark:text-zinc-100/70">
                            The people behind itLogs — building supply chain
                            transparency from farm to shelf.
                        </p>
                    </div>

                    <div className="mt-8 grid grid-cols-2 gap-3 sm:mt-14 sm:gap-5 lg:grid-cols-4">
                        {TEAM_MEMBERS.map((member) => (
                            <div
                                key={member.name}
                                className="group relative flex flex-col items-center overflow-hidden rounded-xl border-2 border-zinc-900 bg-brand-white px-4 pt-5 pb-5 shadow-cartoon-sm transition-all duration-300 hover:-translate-y-1.5 hover:shadow-cartoon-md sm:px-6 sm:pt-7 sm:pb-6 dark:border-zinc-100/25 dark:bg-zinc-800"
                            >
                                {/* Diagonal stripe pattern */}
                                <span
                                    className="pointer-events-none absolute inset-0 opacity-[0.035] transition-opacity duration-300 group-hover:opacity-[0.07] dark:opacity-[0.06] dark:group-hover:opacity-[0.1]"
                                    style={{
                                        backgroundImage:
                                            'repeating-linear-gradient(45deg, transparent, transparent 6px, rgb(249,115,22) 6px, rgb(249,115,22) 7px)',
                                    }}
                                />

                                {/* Corner accent */}
                                <span className="pointer-events-none absolute -top-3 -right-3 size-10 rotate-45 border-2 border-orange-400/30 bg-yellow-400/40 transition-all duration-300 group-hover:rotate-90 group-hover:bg-orange-400/40 dark:bg-orange-400/10" />

                                {/* ── Photo (Level 1 — strongest) ── */}
                                <div className="relative z-10">
                                    <span className="absolute -inset-1.5 rounded-full border-2 border-dashed border-orange-400/50 transition-transform duration-500 group-hover:rotate-[20deg] dark:border-orange-400/25" />
                                    <div className="shadow-cartoon relative size-20 overflow-hidden rounded-full border-4 border-zinc-900 transition-transform duration-300 group-hover:scale-105 sm:size-28 dark:border-zinc-100/25">
                                        <img
                                            src={member.image}
                                            alt={member.name}
                                            className="size-full object-cover object-top"
                                        />
                                    </div>
                                </div>

                                {/* ── Name (Level 2 — primary text) ── */}
                                <h3 className="relative z-10 mt-3 text-center font-cartoon text-base font-extrabold tracking-wide text-zinc-900 uppercase sm:mt-4 sm:text-xl dark:text-zinc-50">
                                    {member.name}
                                </h3>

                                {/* ── Role icon (Level 3 — secondary) ── */}
                                <span className="relative z-10 mt-2 flex size-7 items-center justify-center rounded-full border-2 border-zinc-900/10 bg-orange-500/10 sm:mt-2.5 sm:size-8 dark:border-zinc-100/10 dark:bg-orange-500/15">
                                    <member.icon className="size-3.5 stroke-[2.5] text-orange-500/70 sm:size-4 dark:text-orange-400/60" />
                                </span>

                                {/* ── Role text (Level 3 — secondary) ── */}
                                <p className="relative z-10 mt-1 text-center font-sans text-[9px] font-semibold tracking-widest text-zinc-900/45 uppercase sm:mt-1.5 sm:text-[11px] dark:text-zinc-100/45">
                                    {member.role}
                                </p>

                                {/* Accent bar */}
                                <span className="relative z-10 mt-2 h-0.5 w-8 rounded-full bg-gradient-to-r from-orange-400 via-yellow-400 to-orange-400 transition-all duration-300 group-hover:w-14 sm:mt-3 sm:w-10 dark:from-orange-500 dark:via-yellow-500 dark:to-orange-500" />

                                {/* ── Socials (Level 4 — tertiary) ── */}
                                <div className="relative z-10 mt-2.5 flex items-center gap-1.5 sm:mt-3.5 sm:gap-2">
                                    {member.socials.map((social) => (
                                        <a
                                            key={social.label}
                                            href={social.href}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="flex size-7 items-center justify-center rounded-full border-2 border-zinc-900/15 bg-zinc-900/5 text-zinc-900/60 transition-all duration-300 hover:-translate-y-0.5 hover:border-orange-400 hover:bg-yellow-400 sm:size-8 dark:border-zinc-100/15 dark:bg-zinc-100/10 dark:text-zinc-100/60 dark:hover:border-orange-400 dark:hover:bg-orange-500 dark:hover:text-zinc-900"
                                            aria-label={social.label}
                                        >
                                            <social.icon className="size-3.5 stroke-[2]" />
                                        </a>
                                    ))}
                                </div>
                            </div>
                        ))}
                    </div>
                </section>

                {/* ── CTA ────────────────────────────────────────────────────── */}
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
