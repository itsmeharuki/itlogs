import { Head } from '@inertiajs/react';
import AppearanceTabs from '@/components/appearance-tabs';
import { edit as editAppearance } from '@/routes/appearance';

export default function Appearance() {
    return (
        <>
            <Head title="Appearance settings" />

            <h1 className="sr-only">Appearance settings</h1>

            <div className="flex flex-col gap-8">
                <div>
                    <h2 className="font-cartoon text-lg font-semibold text-zinc-900 dark:text-zinc-100">
                        Appearance
                    </h2>
                    <p className="mt-1 text-sm leading-relaxed font-medium text-zinc-900/60 dark:text-zinc-100/60">
                        Choose how itLogs looks on your device
                    </p>
                </div>

                <div className="rounded-2xl border border-zinc-200 bg-white p-6 shadow-sm sm:p-8 dark:border-white/10 dark:bg-zinc-800/50">
                    <AppearanceTabs />
                </div>
            </div>
        </>
    );
}

Appearance.layout = {
    breadcrumbs: [
        {
            title: 'Appearance settings',
            href: editAppearance(),
        },
    ],
};
