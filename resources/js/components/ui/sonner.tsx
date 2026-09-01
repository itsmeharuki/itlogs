import { useFlashToast } from '@/hooks/use-flash-toast';
import { useAppearance } from '@/hooks/use-appearance';
import { Toaster as Sonner, type ToasterProps } from 'sonner';

function Toaster({ ...props }: ToasterProps) {
    const { appearance } = useAppearance();

    useFlashToast();

    return (
        <Sonner
            theme={appearance}
            className="toaster group"
            position="top-center"
            toastOptions={{
                classNames: {
                    toast: 'rounded-2xl border-2 border-zinc-900 shadow-cartoon-sm font-sans dark:border-zinc-100/25',
                    success: 'bg-yellow-400 text-zinc-900 border-zinc-900 dark:bg-yellow-400 dark:text-zinc-900 dark:border-zinc-100/25',
                    error: 'bg-red-500 text-white border-zinc-900 dark:bg-red-500 dark:text-white dark:border-zinc-100/25',
                    warning: 'bg-orange-500 text-white border-zinc-900 dark:bg-orange-500 dark:text-white dark:border-zinc-100/25',
                    info: 'bg-brand-white text-zinc-900 border-zinc-900 dark:bg-zinc-800 dark:text-zinc-100 dark:border-zinc-100/25',
                },
            }}
            style={
                {
                    '--normal-bg': 'var(--popover)',
                    '--normal-text': 'var(--popover-foreground)',
                    '--normal-border': 'var(--border)',
                } as React.CSSProperties
            }
            {...props}
        />
    );
}

export { Toaster };
