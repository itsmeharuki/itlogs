import { Head, Link, usePage } from '@inertiajs/react';
import {
    ArrowRight,
    Blocks,
    Factory,
    ListChecks,
    ScanSearch,
    ShieldCheck,
    Store,
    Truck,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { Fragment, useEffect, useRef, useState } from 'react';
import type { ReactNode } from 'react';
import { LegalNoticeDialog } from '@/components/legal-notice-dialog';
import { Button } from '@/components/ui/button';
import { useVerify } from '@/contexts/verify-context';
import { cn } from '@/lib/utils';
import { dashboard, login, register } from '@/routes';

/* Pixel-art arrow pointing down (classic "tap here" affordance). Each '#'
 * is one "pixel" rendered as an SVG rect so it stays crisp at any size,
 * with a chunky outline that matches the cartoon border language. */
const PIXEL_ARROW = [
    '....##....',
    '....##....',
    '....##....',
    '....##....',
    '.########.',
    '.########.',
    '..######..',
    '...####...',
    '....##....',
];

/* Small 4-point pixel star used as a cartoon sparkle accent */
const PIXEL_STAR = ['..##..', '.####.', '######', '.####.', '..##..'];

function PixelStar({ className }: { className?: string }) {
    const rows = PIXEL_STAR.length;
    const cols = Math.max(...PIXEL_STAR.map((row) => row.length));

    return (
        <svg
            viewBox={`0 0 ${cols} ${rows}`}
            className={className}
            aria-hidden="true"
            shapeRendering="crispEdges"
        >
            <g className="fill-zinc-900 dark:fill-zinc-100">
                {PIXEL_STAR.flatMap((row, y) =>
                    row
                        .split('')
                        .map((cell, x) =>
                            cell === '#' ? (
                                <rect
                                    key={`o-${x}-${y}`}
                                    x={x - 0.25}
                                    y={y - 0.25}
                                    width={1.5}
                                    height={1.5}
                                />
                            ) : null,
                        ),
                )}
            </g>
            <g className="fill-yellow-400">
                {PIXEL_STAR.flatMap((row, y) =>
                    row
                        .split('')
                        .map((cell, x) =>
                            cell === '#' ? (
                                <rect
                                    key={`f-${x}-${y}`}
                                    x={x}
                                    y={y}
                                    width={1}
                                    height={1}
                                />
                            ) : null,
                        ),
                )}
            </g>
        </svg>
    );
}

function PixelArrow({ className }: { className?: string }) {
    const rows = PIXEL_ARROW.length;
    const cols = Math.max(...PIXEL_ARROW.map((row) => row.length));

    return (
        <svg
            viewBox={`0 0 ${cols} ${rows}`}
            className={className}
            aria-hidden="true"
            shapeRendering="crispEdges"
        >
            {/* Outline pass: each pixel expanded by 0.25 cell in the border
                color, so the arrow gets a chunky cartoon border. */}
            <g className="fill-zinc-900 dark:fill-zinc-100">
                {PIXEL_ARROW.flatMap((row, y) =>
                    row
                        .split('')
                        .map((cell, x) =>
                            cell === '#' ? (
                                <rect
                                    key={`o-${x}-${y}`}
                                    x={x - 0.25}
                                    y={y - 0.25}
                                    width={1.5}
                                    height={1.5}
                                />
                            ) : null,
                        ),
                )}
            </g>
            {/* Fill pass: the arrow itself in the brand yellow. */}
            <g className="fill-yellow-400">
                {PIXEL_ARROW.flatMap((row, y) =>
                    row
                        .split('')
                        .map((cell, x) =>
                            cell === '#' ? (
                                <rect
                                    key={`f-${x}-${y}`}
                                    x={x}
                                    y={y}
                                    width={1}
                                    height={1}
                                />
                            ) : null,
                        ),
                )}
            </g>
        </svg>
    );
}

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
                <strong className="font-bold text-orange-600">
                    recorded and sealed
                </strong>{' '}
                on the blockchain automatically.
            </>
        ),
    },
    {
        icon: Truck,
        title: 'Distributor',
        tag: 'DIGITAL SIGNATURE',
        description: (
            <>
                Scans the batch,{' '}
                <strong className="font-bold text-orange-600">
                    checks the eggs
                </strong>
                , then{' '}
                <strong className="font-bold text-orange-600">
                    signs as proof
                </strong>{' '}
                it passed.
            </>
        ),
    },
    {
        icon: Store,
        title: 'Retailer',
        tag: 'VERIFIED ON ARRIVAL',
        description: (
            <>
                <strong className="font-bold text-orange-600">
                    Scans and checks
                </strong>{' '}
                again before the eggs reach the shelf.
            </>
        ),
    },
    {
        icon: ScanSearch,
        title: 'Customer',
        tag: 'ONE-SCAN HISTORY',
        description: (
            <>
                <strong className="font-bold text-orange-600">One scan</strong>{' '}
                shows the full journey from the farm to your table.
            </>
        ),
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
    const { openVerify } = useVerify();

    return (
        <>
            <Head title="itLogs - Egg Traceability" />
            <LegalNoticeDialog />

            {/* Zoomed out ~7% so more of the page fits on screen */}
            <div className="page-scale">
                {/* ============ HERO ============ */}
                <section className="relative flex min-h-[calc(100dvh-4.5rem)] flex-col items-center justify-center overflow-hidden pt-20 pb-14 text-center sm:min-h-[calc(100dvh-4.5rem)] sm:justify-center sm:py-0">
                    {/* Mobile only: nudge the centered hero up ~7% of the viewport
                    height so it doesn't sit dead-centre on small screens. */}
                    <div className="flex w-full -translate-y-[7vh] flex-col items-center sm:-translate-y-[5vh]">
                        <Reveal>
                            <div className="relative inline-block">
                                {/* Cartoon sticker badge - tilted, pixel corners, wobbling,
                            with pixel star sparkles around it */}
                                <span className="inline-flex animate-sticker-wobble items-center gap-2.5 bg-yellow-400 px-5 py-2 font-cartoon text-base font-bold tracking-[0.12em] text-zinc-900 uppercase shadow-cartoon-sm pixel-corner transition-transform duration-300 hover:scale-105 sm:text-xl">
                                    <Blocks className="size-5 stroke-[2.5]" />
                                    <span className="flex items-center gap-1.5">
                                        Blockchain
                                        <span className="rounded-sm bg-zinc-900 px-1.5 py-0.5 text-sm text-yellow-400 dark:bg-zinc-100 dark:text-zinc-900">
                                            Powered
                                        </span>
                                    </span>
                                </span>
                                <PixelStar className="pointer-events-none absolute -top-3 -left-4 size-4 rotate-[-15deg] animate-glow-pulse" />
                                <PixelStar className="pointer-events-none absolute -right-4 -bottom-2.5 size-3.5 rotate-12 animate-glow-pulse [animation-delay:0.8s]" />
                            </div>
                        </Reveal>

                        <Reveal delay={100}>
                            <h1 className="mt-[1.55rem] max-w-4xl font-cartoon text-5xl leading-[1.28] font-bold tracking-[0.05em] text-zinc-900 uppercase sm:mt-6 sm:max-w-3xl sm:text-[4.25rem] sm:leading-tight dark:text-zinc-100">
                                Know Where{' '}
                                <span className="bg-yellow-400 px-2 text-zinc-900">
                                    Your Eggs
                                </span>
                                <span className="block text-orange-600">
                                    Come From.
                                </span>
                            </h1>
                        </Reveal>

                        <Reveal delay={200}>
                            <p className="mt-[1.55rem] max-w-xl px-4 font-sans text-2xl leading-[1.66] font-medium tracking-[0.02em] text-zinc-900/70 sm:mt-6 sm:max-w-2xl sm:px-0 sm:text-[1.7rem] sm:leading-relaxed dark:text-zinc-100/70">
                                Scan any egg tray to trace its{' '}
                                <strong className="font-bold text-orange-600">
                                    full journey
                                </strong>{' '}
                                from{' '}
                                <strong className="font-bold text-zinc-900 dark:text-zinc-100">
                                    farm to shelf
                                </strong>{' '}
                                in one tap.
                            </p>
                        </Reveal>

                        <Reveal delay={300}>
                            <div className="mt-[2.32rem] flex items-center justify-center gap-4 sm:mt-9 sm:gap-3">
                                <Button
                                    asChild
                                    size="lg"
                                    className="h-[44px] min-h-0 px-5 text-sm sm:h-12 sm:min-h-[48px] sm:px-8 sm:text-xl"
                                >
                                    <Link
                                        href={
                                            auth.user ? dashboard() : register()
                                        }
                                    >
                                        {auth.user
                                            ? 'Open Dashboard'
                                            : 'Get Started'}
                                        <ArrowRight className="size-4 stroke-[2.5] sm:size-5" />
                                    </Link>
                                </Button>
                                <div className="relative sm:w-auto">
                                    {/* Pixel arrow hugging the bottom-right edge, pointing
                                up-left at the Scan button - like a cursor about to click */}
                                    <div className="pointer-events-none absolute -right-3 -bottom-3 hidden rotate-[135deg] sm:-right-4 sm:-bottom-4 sm:block">
                                        <PixelArrow className="size-8 animate-cursor-nudge drop-shadow-[2px_2px_0_rgba(24,24,27,0.9)] sm:size-9 dark:drop-shadow-[2px_2px_0_rgba(231,231,233,0.9)]" />
                                    </div>
                                    <Button
                                        type="button"
                                        size="lg"
                                        variant="outline"
                                        onClick={openVerify}
                                        className="h-[44px] min-h-0 px-5 text-sm sm:h-12 sm:min-h-[48px] sm:px-8 sm:text-xl"
                                    >
                                        <ScanSearch className="size-4 stroke-[2.5] sm:size-5" />
                                        Scan
                                    </Button>
                                </div>
                            </div>
                        </Reveal>
                    </div>
                </section>

                {/* ============ HOW IT WORKS ============ */}
                <section id="how-it-works" className="mt-32 scroll-mt-32">
                    <Reveal>
                        <div className="mb-8 flex flex-col items-start gap-3 sm:flex-row sm:items-center sm:gap-4">
                            <span className="flex size-11 items-center justify-center border-2 border-zinc-900 bg-orange-500 pixel-corner dark:border-zinc-100/25">
                                <ListChecks className="size-5 stroke-[2.5] text-zinc-900" />
                            </span>
                            <div>
                                <h2 className="font-cartoon text-4xl font-bold tracking-wide text-zinc-900 uppercase dark:text-zinc-100">
                                    How it works
                                </h2>
                                <p className="mt-1 font-sans text-sm font-medium text-zinc-900/50 dark:text-zinc-100/50">
                                    From the farm to your table -{' '}
                                    <strong className="font-bold text-orange-600">
                                        one scan
                                    </strong>{' '}
                                    tells the whole story.
                                </p>
                            </div>
                        </div>
                    </Reveal>

                    <div className="flex flex-col gap-3 lg:flex-row lg:items-stretch">
                        {JOURNEY.map((step, index) => (
                            <Fragment key={step.title}>
                                <Reveal delay={index * 100} className="flex-1">
                                    <div className="group flex h-full flex-col gap-3 rounded-xl border-2 border-zinc-900 bg-brand-white p-5 shadow-cartoon-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-cartoon-md dark:border-zinc-100/25 dark:bg-zinc-800">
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
                                        <span className="mt-auto w-fit rounded-md border-2 border-zinc-900 bg-yellow-100 px-2 py-1 font-pixel text-xs tracking-wider text-zinc-900 dark:border-zinc-100/25 dark:bg-yellow-400/20 dark:text-zinc-100">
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
                </section>

                {/* ============ CTA BANNER ============ */}
                <section className="mt-32">
                    <Reveal>
                        <div className="relative overflow-hidden rounded-2xl border-2 border-zinc-900 bg-yellow-400 p-8 text-center shadow-cartoon-xl sm:p-12 dark:border-yellow-400/40 dark:bg-zinc-800/60 dark:backdrop-blur-md">
                            <span className="pointer-events-none absolute -top-6 -right-6 size-24 rotate-12 border-2 border-zinc-900 bg-brand-white opacity-80 dark:border-zinc-100/25 dark:bg-zinc-800" />
                            <span className="pointer-events-none absolute -bottom-8 -left-8 size-28 -rotate-6 border-2 border-zinc-900 bg-orange-500 opacity-80 dark:border-zinc-100/25" />
                            <span className="inline-flex items-center gap-2 rounded-full border-2 border-zinc-900 bg-brand-white px-4 py-1.5 font-pixel text-base tracking-[0.15em] text-zinc-900 shadow-cartoon-sm dark:border-zinc-100/25 dark:bg-zinc-800 dark:text-zinc-100">
                                <ShieldCheck className="size-4 stroke-[2.5]" />
                                TRUSTED, FARM TO SHELF
                            </span>
                            <h2 className="relative mx-auto mt-5 max-w-3xl font-cartoon text-4xl font-bold tracking-wide text-zinc-900 uppercase sm:max-w-3xl sm:text-4xl dark:text-zinc-100">
                                Know exactly where your eggs come from?
                            </h2>
                            <p className="relative mx-auto mt-3 max-w-2xl font-sans text-lg font-medium text-zinc-900/80 sm:max-w-2xl sm:text-lg dark:text-zinc-100/80">
                                Producers can track their own batches. Shoppers
                                can check any tray label they already have in
                                hand.
                            </p>
                            <div className="relative mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
                                <Button
                                    asChild
                                    size="lg"
                                    className="w-full border-zinc-900 bg-brand-white text-zinc-900 shadow-cartoon-md hover:bg-yellow-100 sm:w-auto dark:border-zinc-100/25 dark:bg-zinc-800 dark:text-zinc-100 dark:hover:bg-yellow-400/25"
                                >
                                    <Link
                                        href={auth.user ? dashboard() : login()}
                                    >
                                        {auth.user
                                            ? 'Open Dashboard'
                                            : 'Log in'}
                                        <ArrowRight className="size-5 stroke-[2.5]" />
                                    </Link>
                                </Button>
                                <Button
                                    type="button"
                                    size="lg"
                                    variant="outline"
                                    onClick={openVerify}
                                    className="w-full sm:w-auto"
                                >
                                    <ScanSearch className="size-5 stroke-[2.5]" />
                                    Verify
                                </Button>
                            </div>
                        </div>
                    </Reveal>
                </section>
            </div>
        </>
    );
}
