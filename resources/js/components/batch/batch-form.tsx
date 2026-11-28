import { useForm } from '@inertiajs/react';
import { Egg } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import { Spinner } from '@/components/ui/spinner';
import { store } from '@/routes/farm/batches';
import { EGG_GRADES, SHELL_QUALITIES } from '@/types';

type BatchForm = {
    mint_request_id: string;
    laying_date: string;
    laying_time_batch: string;
    shelf_life_days: string;
    quantity_trays: string;
    egg_grade: string;
    shell_quality: string;
    flock_id: string;
    coop_number: string;
    hen_age_weeks: string;
    health_cert_no: string;
};

function today(): string {
    return new Date().toISOString().slice(0, 10);
}

const INPUT_CLASS =
    'rounded-xl border-zinc-200 font-sans shadow-none dark:border-white/10';

function FieldHint({ children }: { children: React.ReactNode }) {
    return (
        <p className="text-xs leading-relaxed font-medium text-zinc-900/50 dark:text-zinc-100/50">
            {children}
        </p>
    );
}

type BatchFormProps = {
    onSuccess?: () => void;
};

export function BatchForm({ onSuccess }: BatchFormProps) {
    const { data, setData, post, processing, errors, reset } =
        useForm<BatchForm>({
            mint_request_id: crypto.randomUUID(),
            laying_date: today(),
            laying_time_batch: '07:00',
            shelf_life_days: '30',
            quantity_trays: '10',
            egg_grade: 'MEDIUM',
            shell_quality: 'GRADE_A',
            flock_id: '',
            coop_number: '',
            hen_age_weeks: '20',
            health_cert_no: '',
        });

    const submit = (event: React.FormEvent) => {
        event.preventDefault();
        post(store().url, {
            preserveScroll: true,
            onSuccess: () => {
                setData('mint_request_id', crypto.randomUUID());
                reset('flock_id', 'coop_number', 'health_cert_no');
                onSuccess?.();
            },
        });
    };

    const trayCount = Number.parseInt(data.quantity_trays, 10) || 0;

    return (
        <form onSubmit={submit} className="flex flex-col gap-4 sm:gap-5">
            <div className="grid gap-x-5 gap-y-4 sm:grid-cols-2 sm:gap-x-6 sm:gap-y-5">
                <div className="grid gap-1.5">
                    <Label htmlFor="laying_date">Harvest date</Label>
                    <Input
                        id="laying_date"
                        type="date"
                        value={data.laying_date}
                        onChange={(event) =>
                            setData('laying_date', event.target.value)
                        }
                        className={INPUT_CLASS}
                        required
                    />
                    {errors.laying_date && (
                        <p className="text-sm font-medium text-orange-600">
                            {errors.laying_date}
                        </p>
                    )}
                </div>

                <div className="grid gap-1.5">
                    <Label htmlFor="laying_time_batch">Harvest time</Label>
                    <Input
                        id="laying_time_batch"
                        type="time"
                        value={data.laying_time_batch}
                        onChange={(event) =>
                            setData('laying_time_batch', event.target.value)
                        }
                        className={INPUT_CLASS}
                        required
                    />
                </div>

                <div className="grid gap-1.5">
                    <Label htmlFor="quantity_trays">Number of trays</Label>
                    <Input
                        id="quantity_trays"
                        type="number"
                        min={1}
                        value={data.quantity_trays}
                        onChange={(event) =>
                            setData('quantity_trays', event.target.value)
                        }
                        className={INPUT_CLASS}
                        required
                    />
                    {errors.quantity_trays && (
                        <p className="text-sm font-medium text-orange-600">
                            {errors.quantity_trays}
                        </p>
                    )}
                    <FieldHint>
                        1 tray = 30 eggs · {trayCount * 30} eggs total
                    </FieldHint>
                </div>

                <div className="grid gap-1.5">
                    <Label htmlFor="shelf_life_days">Shelf life (days)</Label>
                    <Input
                        id="shelf_life_days"
                        type="number"
                        min={1}
                        max={60}
                        value={data.shelf_life_days}
                        onChange={(event) =>
                            setData('shelf_life_days', event.target.value)
                        }
                        className={INPUT_CLASS}
                    />
                    <FieldHint>How many days the eggs stay fresh</FieldHint>
                </div>

                <div className="grid gap-1.5">
                    <Label htmlFor="egg_grade">Egg size</Label>
                    <Select
                        value={data.egg_grade}
                        onValueChange={(value) => setData('egg_grade', value)}
                    >
                        <SelectTrigger
                            id="egg_grade"
                            className="rounded-xl border-zinc-200 font-sans shadow-none dark:border-white/10"
                        >
                            <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                            {EGG_GRADES.map((grade) => (
                                <SelectItem key={grade} value={grade}>
                                    {grade}
                                </SelectItem>
                            ))}
                        </SelectContent>
                    </Select>
                    <FieldHint>From PeeWee (smallest) to Jumbo</FieldHint>
                </div>

                <div className="grid gap-1.5">
                    <Label htmlFor="shell_quality">Shell quality</Label>
                    <Select
                        value={data.shell_quality}
                        onValueChange={(value) =>
                            setData('shell_quality', value)
                        }
                    >
                        <SelectTrigger
                            id="shell_quality"
                            className="rounded-xl border-zinc-200 font-sans shadow-none dark:border-white/10"
                        >
                            <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                            {SHELL_QUALITIES.map((quality) => (
                                <SelectItem key={quality} value={quality}>
                                    {quality.replace('GRADE_', 'Grade ')}
                                </SelectItem>
                            ))}
                        </SelectContent>
                    </Select>
                    <FieldHint>Grade A = clean, strong shells</FieldHint>
                </div>

                <div className="grid gap-1.5">
                    <Label htmlFor="flock_id">Flock ID</Label>
                    <Input
                        id="flock_id"
                        value={data.flock_id}
                        onChange={(event) =>
                            setData('flock_id', event.target.value)
                        }
                        placeholder="F-101"
                        className={INPUT_CLASS}
                        required
                    />
                    {errors.flock_id && (
                        <p className="text-sm font-medium text-orange-600">
                            {errors.flock_id}
                        </p>
                    )}
                    <FieldHint>Name or number of this group of hens</FieldHint>
                </div>

                <div className="grid gap-1.5">
                    <Label htmlFor="coop_number">Coop / Shed no.</Label>
                    <Input
                        id="coop_number"
                        value={data.coop_number}
                        onChange={(event) =>
                            setData('coop_number', event.target.value)
                        }
                        placeholder="A-2"
                        className={INPUT_CLASS}
                        required
                    />
                    {errors.coop_number && (
                        <p className="text-sm font-medium text-orange-600">
                            {errors.coop_number}
                        </p>
                    )}
                    <FieldHint>Where the hens are housed</FieldHint>
                </div>

                <div className="grid gap-1.5">
                    <Label htmlFor="hen_age_weeks">Hen age (weeks)</Label>
                    <Input
                        id="hen_age_weeks"
                        type="number"
                        min={1}
                        max={200}
                        value={data.hen_age_weeks}
                        onChange={(event) =>
                            setData('hen_age_weeks', event.target.value)
                        }
                        className={INPUT_CLASS}
                        required
                    />
                    <FieldHint>Age of the hens at harvest</FieldHint>
                </div>

                <div className="grid gap-1.5">
                    <Label htmlFor="health_cert_no">Health cert no.</Label>
                    <Input
                        id="health_cert_no"
                        value={data.health_cert_no}
                        onChange={(event) =>
                            setData('health_cert_no', event.target.value)
                        }
                        placeholder="VC-2026-0000"
                        className={INPUT_CLASS}
                        required
                    />
                    {errors.health_cert_no && (
                        <p className="text-sm font-medium text-orange-600">
                            {errors.health_cert_no}
                        </p>
                    )}
                    <FieldHint>Vet clearance reference number</FieldHint>
                </div>
            </div>

            <div className="flex justify-end pt-2">
                <Button
                    type="submit"
                    className="rounded-xl font-sans font-semibold tracking-normal"
                    disabled={processing}
                >
                    {processing ? <Spinner /> : <Egg className="size-5" />}
                    Save Batch
                </Button>
            </div>
        </form>
    );
}
