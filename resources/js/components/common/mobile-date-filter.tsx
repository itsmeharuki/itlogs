import { ChevronLeft, ChevronRight, CalendarDays } from 'lucide-react';
import { useMemo, useRef, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

type Props = {
    value: string;
    onChange: (value: string) => void;
    label: string;
    className?: string;
};

const WEEKDAYS = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'];

function parseDate(value: string) {
    if (!value) {
        return new Date();
    }

    const [year, month, day] = value.split('-').map(Number);

    return new Date(year, month - 1, day);
}

function formatValue(date: Date) {
    return [
        date.getFullYear(),
        String(date.getMonth() + 1).padStart(2, '0'),
        String(date.getDate()).padStart(2, '0'),
    ].join('-');
}

export function MobileDateFilter({ value, onChange, label, className }: Props) {
    const [open, setOpen] = useState(false);
    const desktopInputRef = useRef<HTMLInputElement>(null);
    const [month, setMonth] = useState(() => {
        const selected = parseDate(value);

        return new Date(selected.getFullYear(), selected.getMonth(), 1);
    });

    const days = useMemo(() => {
        const firstDay = month.getDay();
        const daysInMonth = new Date(
            month.getFullYear(),
            month.getMonth() + 1,
            0,
        ).getDate();
        const previousMonthDays = new Date(
            month.getFullYear(),
            month.getMonth(),
            0,
        ).getDate();

        return Array.from({ length: 42 }, (_, index) => {
            const dayOffset = index - firstDay + 1;

            if (dayOffset < 1) {
                return {
                    date: new Date(
                        month.getFullYear(),
                        month.getMonth() - 1,
                        previousMonthDays + dayOffset,
                    ),
                    outside: true,
                };
            }

            if (dayOffset > daysInMonth) {
                return {
                    date: new Date(
                        month.getFullYear(),
                        month.getMonth() + 1,
                        dayOffset - daysInMonth,
                    ),
                    outside: true,
                };
            }

            return {
                date: new Date(
                    month.getFullYear(),
                    month.getMonth(),
                    dayOffset,
                ),
                outside: false,
            };
        });
    }, [month]);

    const todayValue = formatValue(new Date());

    const changeMonth = (offset: number) => {
        setMonth(
            (current) =>
                new Date(current.getFullYear(), current.getMonth() + offset, 1),
        );
    };

    const selectDate = (date: Date) => {
        onChange(formatValue(date));
        setOpen(false);
    };

    // The native calendar indicator is hidden (custom icon is shown instead),
    // so clicking the field must open the native picker explicitly.
    // showPicker() covers Chromium/Safari/Firefox; focus is the fallback.
    const openDesktopPicker = () => {
        const input = desktopInputRef.current;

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
        <div className={className}>
            <div
                className="relative hidden cursor-pointer sm:block"
                onClick={openDesktopPicker}
            >
                <Input
                    ref={desktopInputRef}
                    type="date"
                    value={value}
                    onChange={(event) => onChange(event.target.value)}
                    aria-label={label}
                    className="h-11 min-h-[44px] w-full min-w-0 cursor-pointer appearance-none rounded-xl border-zinc-200 bg-zinc-50 pr-10 pl-3 text-sm text-zinc-900 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100 [&::-webkit-calendar-picker-indicator]:hidden"
                />
                <CalendarDays
                    className="pointer-events-none absolute top-1/2 right-3 size-4 -translate-y-1/2 text-zinc-900/50 dark:text-zinc-100/50"
                    aria-hidden="true"
                />
            </div>

            <Button
                type="button"
                variant="outline"
                onClick={() => {
                    const selected = parseDate(value);
                    setMonth(
                        new Date(
                            selected.getFullYear(),
                            selected.getMonth(),
                            1,
                        ),
                    );
                    setOpen(true);
                }}
                aria-label={label}
                className="relative flex h-11 min-h-[44px] w-full min-w-0 items-center justify-center rounded-xl border-zinc-200 bg-zinc-50 p-0 sm:hidden dark:border-zinc-700 dark:bg-zinc-900"
            >
                <CalendarDays
                    className="absolute top-1/2 left-1/2 size-5 -translate-x-1/2 -translate-y-1/2"
                    aria-hidden="true"
                />
            </Button>

            {open && (
                <div
                    className="fixed inset-0 z-[100] flex items-center justify-center bg-black/40 p-4 sm:hidden"
                    role="presentation"
                    onMouseDown={(event) => {
                        if (event.target === event.currentTarget) {
                            setOpen(false);
                        }
                    }}
                >
                    <div
                        className="w-full max-w-sm rounded-2xl border border-zinc-200 bg-white p-4 shadow-2xl dark:border-zinc-700 dark:bg-zinc-900"
                        role="dialog"
                        aria-modal="true"
                        aria-label={label}
                    >
                        <div className="mb-4 flex items-center justify-between">
                            <h2 className="text-base font-bold text-zinc-900 dark:text-zinc-100">
                                {label}
                            </h2>
                            <Button
                                type="button"
                                variant="ghost"
                                size="sm"
                                onClick={() => setOpen(false)}
                            >
                                Close
                            </Button>
                        </div>
                        <div className="mb-4 flex items-center justify-between">
                            <Button
                                type="button"
                                variant="ghost"
                                size="icon"
                                onClick={() => changeMonth(-1)}
                                aria-label="Previous month"
                            >
                                <ChevronLeft className="size-5" />
                            </Button>
                            <p className="text-sm font-bold text-zinc-900 dark:text-zinc-100">
                                {month.toLocaleDateString(undefined, {
                                    month: 'long',
                                    year: 'numeric',
                                })}
                            </p>
                            <Button
                                type="button"
                                variant="ghost"
                                size="icon"
                                onClick={() => changeMonth(1)}
                                aria-label="Next month"
                            >
                                <ChevronRight className="size-5" />
                            </Button>
                        </div>
                        <div className="grid grid-cols-7 gap-1 text-center text-xs font-semibold text-zinc-500">
                            {WEEKDAYS.map((day) => (
                                <span key={day} className="py-1">
                                    {day}
                                </span>
                            ))}
                            {days.map(({ date, outside }) => {
                                const dateValue = formatValue(date);
                                const selected = dateValue === value;
                                const today = dateValue === todayValue;

                                return (
                                    <button
                                        key={dateValue}
                                        type="button"
                                        onClick={() => selectDate(date)}
                                        className={`flex aspect-square items-center justify-center rounded-lg text-sm transition-colors ${
                                            outside
                                                ? 'text-zinc-300 dark:text-zinc-700'
                                                : 'text-zinc-700 hover:bg-orange-100 dark:text-zinc-200 dark:hover:bg-orange-400/15'
                                        } ${selected ? 'bg-orange-500 font-bold text-white hover:bg-orange-600' : ''} ${today && !selected ? 'ring-1 ring-orange-400' : ''}`}
                                    >
                                        {date.getDate()}
                                    </button>
                                );
                            })}
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
