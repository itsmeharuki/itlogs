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
            position="top-right"
            offset={{ top: '5rem' }}
            mobileOffset={{ top: '4.75rem' }}
            toastOptions={{
                classNames: {
                    toast: [
                        // Brand card look
                        'rounded-2xl border-2 border-zinc-900 shadow-cartoon-sm font-sans dark:border-zinc-100/25',
                        '[&[data-type=success]]:bg-orange-50! [&[data-type=success]]:text-orange-600! [&[data-type=success]]:border-orange-500! [&[data-type=success]]:[&_svg]:text-orange-500!',
                        // Compact sizing — 20rem card on desktop; on
                        // phones sonner stretches toasts edge-to-edge, so
                        // re-anchor the card to the right edge with a
                        // capped width. The right inset reuses sonner's
                        // own mobile offset var (16px) so the card lands
                        // inside the viewport.
                        'max-[600px]:left-auto! max-[600px]:right-(--mobile-offset-right)!',
                        'max-[600px]:w-[min(20rem,calc(100vw-2rem))]!',
                        // Icon alignment: neutralise sonner's optical
                        // margins (-3px/4px) so the icon sits flush with
                        // the text block instead of hanging outside it.
                        '[--toast-icon-margin-start:0px] [--toast-icon-margin-end:12px] [--toast-svg-margin-start:0px]',
                        '[&_[data-icon]_svg]:size-4!',
                        // Text block: consistent type scale and line
                        // heights, with the title as the clear primary.
                        '[&_[data-content]]:gap-1!',
                        '[&_[data-title]]:text-sm! [&_[data-title]]:font-semibold! [&_[data-title]]:leading-6!',
                        '[&_[data-description]]:text-xs! [&_[data-description]]:leading-5! [&_[data-description]]:text-zinc-900/65! dark:[&_[data-description]]:text-zinc-100/65!',
                        '[&[data-type=success]_[data-description]]:text-orange-900/60!',
                    ].join(' '),
                },
            }}
            style={
                {
                    '--normal-bg': 'var(--popover)',
                    '--normal-text': 'var(--popover-foreground)',
                    '--normal-border': 'var(--border)',
                    // Compact fixed width on desktop (sonner default: 356px).
                    '--width': '20rem',
                } as React.CSSProperties
            }
            {...props}
        />
    );
}

export { Toaster };
