import { Download } from 'lucide-react';
import { useRef } from 'react';
import { QRCodeCanvas } from 'qrcode.react';
import { Button } from '@/components/ui/button';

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
 * One-tap PNG export of a batch QR label — no size picker, immediate
 * download at the default 512px size. The source canvas is kept off-screen
 * so it never affects layout.
 */
export function QrDownload({
    value,
    fileName,
    withLogo = false,
    className,
}: Props) {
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

    return (
        <div className={`flex flex-col gap-2.5 ${className ?? ''}`}>
            <Button
                type="button"
                variant="secondary"
                size="lg"
                onClick={download}
                className="h-12 w-full min-w-0 rounded-xl px-4 font-sans text-sm font-semibold tracking-normal"
            >
                <Download className="size-4" />
                Download PNG
            </Button>

            {/* Off-screen source canvas — never visible, always exportable. */}
            <div
                aria-hidden="true"
                className="pointer-events-none absolute -left-[9999px] top-0"
            >
                <QRCodeCanvas
                    ref={canvasRef}
                    value={value}
                    size={512}
                    level="H"
                    bgColor="#FFFFFF"
                    fgColor="#18181B"
                    marginSize={1}
                    imageSettings={
                        withLogo
                            ? {
                                  src: '/images/Itlogs.png',
                                  height: Math.round(512 * 0.2),
                                  width: Math.round(512 * 0.2),
                                  excavate: true,
                              }
                            : undefined
                    }
                />
            </div>
        </div>
    );
}