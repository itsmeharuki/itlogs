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
                    toast: 'rounded-2xl border-2 border-zinc-900 shadow-cartoon-sm font-sans dark:border-zinc-100/25 [&[data-type=success]]:!bg-orange-50 [&[data-type=success]]:!text-orange-600 [&[data-type=success]]:!border-orange-500 [&[data-type=success]]:[&_svg]:!text-orange-500',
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
