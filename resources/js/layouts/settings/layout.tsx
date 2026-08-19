import type { PropsWithChildren } from 'react';

export default function SettingsLayout({ children }: PropsWithChildren) {
    return (
        <div className="flex flex-col gap-6 overflow-hidden pb-6 sm:pb-8">
            {children}
        </div>
    );
}
