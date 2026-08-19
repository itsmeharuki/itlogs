import { QRCodeSVG } from 'qrcode.react';

export function QrCode({
    value,
    size = 168,
    fgColor = '#18181B',
}: {
    value: string;
    size?: number;
    fgColor?: string;
}) {
    return (
        <div className="inline-block rounded-xl border-2 border-zinc-900 bg-brand-white p-3 shadow-cartoon-md dark:border-zinc-100/25 dark:bg-zinc-800">
            <QRCodeSVG
                value={value}
                size={size}
                level="M"
                bgColor="#FFFFFF"
                fgColor={fgColor}
                marginSize={0}
            />
        </div>
    );
}
