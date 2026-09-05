import { Download } from 'lucide-react';
import { useRef, useState } from 'react';
import { QRCodeCanvas } from 'qrcode.react';
import { Button } from '@/components/ui/button';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';

const SIZE_OPTIONS = [
    { label: 'Small · 256px', value: 256 },
    { label: 'Medium · 512px', value: 512 },
    { label: 'Large · 1024px', value: 1024 },
];

type Props = {
    /** URL encoded into the QR code. */
    value: string;
    /** Download file name, e.g. "itlogs-BATCH-0001.png". */
    fileName: string;
    /** Embed the ItLogs logo in the center of the QR. */
    withLogo?: boolean;
    className?: string;
};

/**
 * Downloadable PNG export of a batch QR label. The user picks a size (256 /
 * 512 / 1024 px) and the canvas is exported as a PNG — no print dialog needed.
 * The source canvas is kept off-screen so it never affects layout.
 */
export function QrDownload({
    value,
    fileName,
    withLogo = false,
    className,
}: Props) {
    const [size, setSize] = useState(512);
    const canvasRef = useRef<HTMLCanvasElement | null>(null);

    const download = () => {
        const canvas = canvasRef.current;

        if (!canvas) {
            return;
        }

        const link = document.createElement('a');
        link.href = canvas.toDataURL('image/png');
        link.download = fileName;
        link.click();
    };

    return (            <div className={`flex flex-col gap-2.5 ${className ?? ''}`}>
                <div className="flex flex-col gap-3 w-full items-center sm:flex-row sm:items-center">
                    <Select
                        value={String(size)}
                        onValueChange={(value) => setSize(Number(value))}
                    >
                        <SelectTrigger
                            className="h-10 w-full min-w-0 rounded-xl border-zinc-200 font-sans text-xs font-semibold shadow-none dark:border-white/10 dark:text-zinc-100 sm:w-auto"
                            aria-label="QR code size"
                        >
                            <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                            {SIZE_OPTIONS.map((option) => (
                                <SelectItem
                                    key={option.value}
                                    value={String(option.value)}
                                >
                                    {option.label}
                                </SelectItem>
                            ))}
                        </SelectContent>
                    </Select>

                    <Button
                        type="button"
                        variant="secondary"
                        size="lg"
                        onClick={download}
                        className="h-10 w-full min-w-0 rounded-xl px-3 font-sans text-xs font-semibold tracking-normal sm:text-sm sm:w-auto"
                    >
                        <Download className="size-4" />
                        Download PNG
                    </Button>
                </div>

                {/* Off-screen source canvas — never visible, always exportable. */}
                <div
                    aria-hidden="true"
                    className="pointer-events-none absolute -left-[9999px] top-0"
                >
                    <QRCodeCanvas
                        ref={canvasRef}
                        value={value}
                        size={size}
                        level="H"
                        bgColor="#FFFFFF"
                        fgColor="#18181B"
                        marginSize={1}
                        imageSettings={
                            withLogo
                                ? {
                                      src: '/images/Itlogs.png',
                                      height: Math.round(size * 0.2),
                                      width: Math.round(size * 0.2),
                                      excavate: true,
                                  }
                                : undefined
                        }
                    />
                </div>
            </div>
    );
}