import { QRCodeSVG } from 'qrcode.react';

export function QrCode({ value, size = 168 }: { value: string; size?: number }) {
    return (
        <div className="inline-block rounded-xl border-2 border-zinc-900 bg-white p-3 shadow-cartoon-md">
            <QRCodeSVG
                value={value}
                size={size}
                level="M"
                bgColor="#FFFFFF"
                fgColor="#18181B"
                marginSize={0}
            />
        </div>
    );
}
