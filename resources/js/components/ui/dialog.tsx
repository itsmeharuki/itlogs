import * as DialogPrimitive from "@radix-ui/react-dialog"
import { XIcon } from "lucide-react"
import * as React from "react"

import { cn } from "@/lib/utils"

/* ────────────────────────────────────────────────────────────────────────────
 * iOS-style modal origin context
 * Captures the trigger button position so DialogContent can fly from it.
 * ──────────────────────────────────────────────────────────────────────────── */

type OriginRect = { x: number; y: number; w: number; h: number } | null;

const ModalOriginContext = React.createContext<{
    rect: OriginRect;
    capture: (el: HTMLElement | null) => void;
}>({ rect: null, capture: () => {} });

function useModalOrigin() {
    return React.useContext(ModalOriginContext);
}

/* ────────────────────────────────────────────────────────────────────────────
 * Components
 * ──────────────────────────────────────────────────────────────────────────── */

function Dialog({
    children,
    onOpenChange,
    ...props
}: React.ComponentProps<typeof DialogPrimitive.Root>) {
    const [rect, setRect] = React.useState<OriginRect>(null);

    const capture = React.useCallback((el: HTMLElement | null) => {
        if (el) {
            const r = el.getBoundingClientRect();
            setRect({ x: r.left, y: r.top, w: r.width, h: r.height });
        }
    }, []);

    const handleOpenChange = React.useCallback(
        (open: boolean) => {
            if (!open) {
                setTimeout(() => setRect(null), 400);
            }
            onOpenChange?.(open);
        },
        [onOpenChange],
    );

    return (
        <ModalOriginContext.Provider value={{ rect, capture }}>
            <DialogPrimitive.Root data-slot="dialog" onOpenChange={handleOpenChange} {...props}>
                {children}
            </DialogPrimitive.Root>
        </ModalOriginContext.Provider>
    );
}

function DialogTrigger({
    children,
    ...props
}: React.ComponentProps<typeof DialogPrimitive.Trigger>) {
    const { capture } = useModalOrigin();

    return (
        <DialogPrimitive.Trigger
            data-slot="dialog-trigger"
            ref={capture}
            {...props}
        >
            {children}
        </DialogPrimitive.Trigger>
    );
}

function DialogPortal({
  ...props
}: React.ComponentProps<typeof DialogPrimitive.Portal>) {
  return <DialogPrimitive.Portal data-slot="dialog-portal" {...props} />
}

function DialogClose({
  ...props
}: React.ComponentProps<typeof DialogPrimitive.Close>) {
  return <DialogPrimitive.Close data-slot="dialog-close" {...props} />
}

function DialogOverlay({
  className,
  ...props
}: React.ComponentProps<typeof DialogPrimitive.Overlay>) {
  return (
    <DialogPrimitive.Overlay
      data-slot="dialog-overlay"
      className={cn(
        "fixed inset-0 z-50 backdrop-blur-sm",
        "data-[state=open]:animate-[overlayIn_0.3s_ease-out_forwards]",
        "data-[state=closed]:animate-[overlayOut_0.2s_ease-in_forwards]",
        className
      )}
      {...props}
    />
  )
}

function DialogContent({
  className,
  children,
  ...props
}: React.ComponentProps<typeof DialogPrimitive.Content>) {
    const { rect } = useModalOrigin();

    // Calculate the offset: where the modal should fly FROM (button center → screen center)
    const flyStyle: React.CSSProperties = React.useMemo(() => {
        if (typeof window === 'undefined' || !rect) {
            return {
                '--fly-tx': '0px',
                '--fly-ty': '0px',
                '--fly-scale': '1',
                '--has-origin': '0',
            } as React.CSSProperties;
        }

        const vw = window.innerWidth;
        const vh = window.innerHeight;

        // Button center
        const btnCx = rect.x + rect.w / 2;
        const btnCy = rect.y + rect.h / 2;

        // Screen center
        const scrCx = vw / 2;
        const scrCy = vh / 2;

        // Offset = button center relative to screen center (negative = button is left/above center)
        const dx = btnCx - scrCx;
        const dy = btnCy - scrCy;

        // Scale: button should appear ~30% of final modal size
        const scale = 0.3;

        return {
            '--fly-tx': `${dx}px`,
            '--fly-ty': `${dy}px`,
            '--fly-scale': `${scale}`,
            '--has-origin': '1',
        } as React.CSSProperties;
    }, [rect]);

    return (
        <DialogPortal data-slot="dialog-portal">
            <DialogOverlay />
            <DialogPrimitive.Content
                data-slot="dialog-content"
                style={flyStyle}
                className={cn(
                    /* Centering */
                    "bg-background fixed inset-0 z-50 m-auto flex h-fit max-h-[calc(100dvh-2rem)] w-full max-w-[calc(100%-2rem)] flex-col overflow-hidden rounded-lg border p-6 shadow-lg sm:max-w-lg",
                    /* iOS fly: transform from trigger position → center */
                    "data-[state=open]:animate-[flyIn_0.4s_cubic-bezier(0.32,0.72,0,1)_forwards]",
                    "data-[state=closed]:animate-[flyOut_0.25s_cubic-bezier(0.32,0.72,0,1)_forwards]",
                    className
                )}
                {...props}
            >
                {children}
                <DialogPrimitive.Close className="absolute top-4 right-4 rounded-sm opacity-50 transition-opacity hover:opacity-100 focus:outline-none disabled:pointer-events-none [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4">
                    <XIcon className="size-4" />
                    <span className="sr-only">Close</span>
                </DialogPrimitive.Close>
            </DialogPrimitive.Content>
        </DialogPortal>
    );
}

function DialogHeader({
  className,
  ...props
}: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="dialog-header"
      className={cn("flex flex-col gap-2 text-center sm:text-left", className)}
      {...props}
    />
  )
}

function DialogFooter({
  className,
  ...props
}: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="dialog-footer"
      className={cn(
        "flex flex-col-reverse gap-2 sm:flex-row sm:justify-end",
        className
      )}
      {...props}
    />
  )
}

function DialogTitle({
  className,
  ...props
}: React.ComponentProps<typeof DialogPrimitive.Title>) {
  return (
    <DialogPrimitive.Title
      data-slot="dialog-title"
      className={cn("text-lg leading-none font-semibold", className)}
      {...props}
    />
  )
}

function DialogDescription({
  className,
  ...props
}: React.ComponentProps<typeof DialogPrimitive.Description>) {
  return (
    <DialogPrimitive.Description
      data-slot="dialog-description"
      className={cn("text-muted-foreground text-sm", className)}
      {...props}
    />
  )
}

export {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogOverlay,
  DialogPortal,
  DialogTitle,
  DialogTrigger,
}
