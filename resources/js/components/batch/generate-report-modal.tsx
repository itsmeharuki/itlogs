import {
    CalendarDays,
    CalendarRange,
    FileSpreadsheet,
    Printer,
} from 'lucide-react';
import { useLayoutEffect, useRef, useState } from 'react';
import type { CSSProperties } from 'react';
import { Button } from '@/components/ui/button';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { cn } from '@/lib/utils';
import type { ReportPeriod } from '@/types';

type Props = {
    /** Route builder for this workspace's report endpoint. */
    href: (query: Record<string, string>) => string;
    /** Button label, e.g. "Generate Report". */
    label?: string;
};

const PERIOD_OPTIONS: {
    key: ReportPeriod;
    label: string;
    description: string;
    icon: typeof CalendarDays;
}[] = [
    {
        key: 'daily',
        label: 'Daily',
        description: "Today's movements in one summary",
        icon: CalendarDays,
    },
    {
        key: 'weekly',
        label: 'Weekly',
        description: 'This week, Monday to Sunday',
        icon: CalendarRange,
    },
    {
        key: 'custom',
        label: 'Custom',
        description: 'Pick any date range you need',
        icon: FileSpreadsheet,
    },
];

function todayIso(): string {
    const now = new Date();
    const offset = now.getTimezoneOffset() * 60_000;

    return new Date(now.getTime() - offset).toISOString().slice(0, 10);
}

function weekStartIso(): string {
    const now = new Date();
    const day = (now.getDay() + 6) % 7; // Monday = 0
    const monday = new Date(
        now.getFullYear(),
        now.getMonth(),
        now.getDate() - day,
    );
    const offset = monday.getTimezoneOffset() * 60_000;

    return new Date(monday.getTime() - offset).toISOString().slice(0, 10);
}

/**
 * Date field tuned for touch: 44px tall, consistent type + weight, native
 * picker indicator hidden and replaced with an app-styled calendar icon
 * (same treatment as MobileDateFilter) so every field lines up.
 */
function ReportDateInput({
    value,
    onChange,
    label,
    min,
    max,
    id,
    ...props
}: {
    value: string;
    onChange: (value: string) => void;
    label: string;
    min?: string;
    max?: string;
    id?: string;
} & Omit<React.ComponentProps<'div'>, 'onChange'>) {
    const inputRef = useRef<HTMLInputElement>(null);

    // The native indicator is hidden, so clicking the field (or its wrapper)
    // must open the native picker explicitly. showPicker() covers
    // Chromium/Safari/Firefox; focus() is the fallback.
    const openPicker = () => {
        const input = inputRef.current;

        if (!input) {
            return;
        }

        if (typeof input.showPicker === 'function') {
            try {
                input.showPicker();

                return;
            } catch {
                // Some browsers throw outside a user gesture — fall through.
            }
        }

        input.focus();
    };

    return (
        <div
            className="relative cursor-pointer"
            onClick={openPicker}
            role="presentation"
            {...props}
        >
            <Input
                ref={inputRef}
                id={id}
                type="date"
                value={value}
                min={min}
                max={max}
                onChange={(event) => onChange(event.target.value)}
                aria-label={label}
                className="h-11 cursor-pointer appearance-none pr-10 [&::-webkit-calendar-picker-indicator]:hidden"
            />
            <CalendarDays
                className="pointer-events-none absolute top-1/2 right-3 size-4 -translate-y-1/2 text-zinc-900/50 dark:text-zinc-100/50"
                aria-hidden="true"
            />
        </div>
    );
}

/**
 * "Generate Report" entry point used by the farm and distributor inventory
 * pages. Opens a modal with three report options — daily, weekly and a
 * custom date range — each printable (opens a printable report document the
 * user can print or save as PDF) or downloadable as CSV.
 */
export function GenerateReportModal({
    href,
    label = 'Generate Report',
}: Props) {
    const [open, setOpen] = useState(false);
    const [period, setPeriod] = useState<ReportPeriod>('daily');
    const [day, setDay] = useState(todayIso);
    const [weekOf, setWeekOf] = useState(weekStartIso);
    const [dateFrom, setDateFrom] = useState(weekStartIso);
    const [dateTo, setDateTo] = useState(todayIso);
    const [format, setFormat] = useState<'print' | 'csv'>('print');

    // The inventory page renders this button twice (desktop header and a
    // mobile action row). Only one is visible per breakpoint, but both stay
    // mounted — capture the rect from whichever trigger was actually
    // clicked so the modal's fly-in starts at the right spot.
    const triggerRef = useRef<Record<'desktop' | 'mobile', HTMLElement | null>>(
        {
            desktop: null,
            mobile: null,
        },
    );
    const clicked = useRef<'desktop' | 'mobile'>('desktop');
    const [origin, setOrigin] = useState<CSSProperties>({});

    // Layout effect so the fly-in vars are set before first paint — with a
    // plain effect the modal would flash centered for one frame.
    useLayoutEffect(() => {
        if (!open) {
            return;
        }

        const el = triggerRef.current[clicked.current];

        if (!el) {
            return;
        }

        const r = el.getBoundingClientRect();
        const dx = r.left + r.width / 2 - window.innerWidth / 2;
        const dy = r.top + r.height / 2 - window.innerHeight / 2;

        setOrigin({
            '--fly-tx': `${dx}px`,
            '--fly-ty': `${dy}px`,
            '--fly-scale': '0.3',
            '--has-origin': '1',
        } as CSSProperties);
    }, [open]);

    const buildQuery = (): Record<string, string> => {
        if (period === 'daily') {
            return { period, date: day, format };
        }

        if (period === 'weekly') {
            return { period, date: weekOf, format };
        }

        return { period, date_from: dateFrom, date_to: dateTo, format };
    };

    const submit = () => {
        setOpen(false);
        window.location.href = href(buildQuery());
    };

    return (
        <Dialog open={open} onOpenChange={setOpen}>
            {/* Desktop trigger (visible ≥ md) */}
            <DialogTrigger asChild>
                <Button
                    type="button"
                    size="sm"
                    ref={(el) => {
                        triggerRef.current.desktop = el;
                    }}
                    onClick={() => {
                        clicked.current = 'desktop';
                    }}
                    className="hidden shrink-0 rounded-xl bg-orange-500 px-3 py-2 text-xs font-bold text-zinc-900 shadow-cartoon-sm hover:bg-orange-600 md:inline-flex"
                >
                    <FileSpreadsheet className="size-4" />
                    {label}
                </Button>
            </DialogTrigger>

            {/* Mobile trigger — icon-only, 44px, top-right inside the
                orange banner; yellow on mobile so it doesn't melt into the
                banner, orange on desktop. */}
            <DialogTrigger asChild>
                <Button
                    type="button"
                    size="icon"
                    ref={(el) => {
                        triggerRef.current.mobile = el;
                    }}
                    onClick={() => {
                        clicked.current = 'mobile';
                    }}
                    aria-label={label}
                    className="size-10 rounded-xl bg-yellow-400 text-zinc-900 shadow-cartoon-sm hover:bg-yellow-500 md:hidden"
                >
                    <FileSpreadsheet className="size-4" />
                </Button>
            </DialogTrigger>

            <DialogContent className="gap-4" style={origin}>
                <DialogHeader className="gap-2.5 text-left">
                    <DialogTitle>Generate Report</DialogTitle>
                    <DialogDescription className="leading-relaxed">
                        Build an inventory summary for your stock — then print
                        it or download it as a spreadsheet.
                    </DialogDescription>
                </DialogHeader>

                {/* ── Period options ── */}
                <div className="flex flex-col gap-2.5 py-1.5">
                    <Label className="text-[11px] leading-none">
                        Report type
                    </Label>
                    <div className="grid grid-cols-3 gap-2">
                        {PERIOD_OPTIONS.map((option) => (
                            <button
                                key={option.key}
                                type="button"
                                onClick={() => setPeriod(option.key)}
                                aria-pressed={period === option.key}
                                className={cn(
                                    'flex flex-col items-center gap-1.5 rounded-xl border-2 p-3.5 py-4 text-center transition-all',
                                    period === option.key
                                        ? 'border-orange-500 bg-orange-50 dark:bg-orange-500/10'
                                        : 'border-zinc-200 hover:border-orange-300 dark:border-zinc-700',
                                )}
                            >
                                <option.icon
                                    className={cn(
                                        'size-5',
                                        period === option.key
                                            ? 'text-orange-500'
                                            : 'text-zinc-400',
                                    )}
                                />
                                <span className="text-xs font-bold text-zinc-900 dark:text-zinc-100">
                                    {option.label}
                                </span>
                                <span className="text-[10px] leading-snug text-zinc-500 dark:text-zinc-400">
                                    {option.description}
                                </span>
                            </button>
                        ))}
                    </div>
                </div>

                {/* ── Date pickers for the chosen period ── */}
                {period === 'daily' && (
                    <div className="flex flex-col gap-2">
                        <Label htmlFor="report-day" className="text-[11px]">
                            Report day
                        </Label>
                        <ReportDateInput
                            id="report-day"
                            label="Report day"
                            value={day}
                            max={todayIso()}
                            onChange={setDay}
                        />
                    </div>
                )}

                {period === 'weekly' && (
                    <div className="flex flex-col gap-2">
                        <Label htmlFor="report-week" className="text-[11px]">
                            Any day within the week
                        </Label>
                        <ReportDateInput
                            id="report-week"
                            label="Any day within the week"
                            value={weekOf}
                            onChange={setWeekOf}
                        />
                        <p className="text-[11px] leading-relaxed text-zinc-500 dark:text-zinc-400">
                            The report covers Monday to Sunday of that week.
                        </p>
                    </div>
                )}

                {period === 'custom' && (
                    <div className="flex flex-col gap-2">
                        <Label className="text-[11px]">Date range</Label>
                        <div className="grid grid-cols-2 gap-2">
                            <ReportDateInput
                                label="Start date"
                                value={dateFrom}
                                max={dateTo || undefined}
                                onChange={setDateFrom}
                            />
                            <ReportDateInput
                                label="End date"
                                value={dateTo}
                                min={dateFrom || undefined}
                                onChange={setDateTo}
                            />
                        </div>
                        {dateFrom > dateTo && (
                            <p className="text-[11px] leading-relaxed font-semibold text-orange-600 dark:text-orange-400">
                                The start date must come before the end date.
                            </p>
                        )}
                    </div>
                )}

                {/* ── Output format ── */}
                <div className="flex flex-col gap-2.5 border-t border-zinc-100 pt-4 dark:border-white/10">
                    <Label className="text-[11px] leading-none">Output</Label>
                    <div className="grid grid-cols-2 gap-2">
                        {(
                            [
                                {
                                    key: 'print',
                                    label: 'Print / PDF',
                                    icon: Printer,
                                },
                                {
                                    key: 'csv',
                                    label: 'Excel (CSV)',
                                    icon: FileSpreadsheet,
                                },
                            ] as const
                        ).map((option) => (
                            <button
                                key={option.key}
                                type="button"
                                onClick={() => setFormat(option.key)}
                                aria-pressed={format === option.key}
                                className={cn(
                                    'flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl border-2 px-3 py-2.5 text-xs font-bold transition-all',
                                    format === option.key
                                        ? 'border-orange-500 bg-orange-50 text-orange-600 dark:bg-orange-500/10 dark:text-orange-400'
                                        : 'border-zinc-200 text-zinc-600 hover:border-orange-300 dark:border-zinc-700 dark:text-zinc-300',
                                )}
                            >
                                <option.icon className="size-4" />
                                {option.label}
                            </button>
                        ))}
                    </div>
                </div>

                <DialogFooter className="flex-col-reverse gap-2 sm:flex-row sm:justify-end">
                    <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => setOpen(false)}
                        className="min-h-[44px] w-full sm:min-h-0 sm:w-auto"
                    >
                        Cancel
                    </Button>
                    <Button
                        type="button"
                        size="sm"
                        onClick={submit}
                        disabled={
                            period === 'custom' &&
                            (!dateFrom || !dateTo || dateFrom > dateTo)
                        }
                        className="min-h-[44px] w-full bg-orange-500 text-zinc-900 hover:bg-orange-600 sm:min-h-0 sm:w-auto"
                    >
                        Generate
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}
