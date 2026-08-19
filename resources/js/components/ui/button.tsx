import { Slot } from "@radix-ui/react-slot"
import { cva, type VariantProps } from "class-variance-authority"
import * as React from "react"

import { cn } from "@/lib/utils"

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-xl font-cartoon font-bold uppercase tracking-wider text-sm transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-500 disabled:pointer-events-none disabled:opacity-50 border-2 border-zinc-900 dark:border-zinc-100/25 cursor-pointer touch-manipulation active:translate-x-[2px] active:translate-y-[2px] active:shadow-none [&_svg]:pointer-events-none [&_svg:not([class*='size-'])]:size-4 [&_svg]:shrink-0",
  {
    variants: {
      variant: {
        default:
          "bg-orange-500 text-zinc-900 shadow-cartoon-md hover:bg-orange-600",
        secondary:
          "bg-yellow-400 text-zinc-900 shadow-cartoon-md hover:bg-yellow-500",
        outline:
          "bg-brand-white text-zinc-900 shadow-cartoon-md hover:bg-yellow-100 dark:bg-zinc-800 dark:text-zinc-100 dark:hover:bg-yellow-400/25",
        ghost: "border-transparent dark:border-transparent shadow-none hover:bg-yellow-100 text-zinc-900 dark:hover:bg-yellow-400/25 dark:text-zinc-100",
        destructive:
          "bg-orange-500 text-zinc-900 shadow-cartoon-md hover:bg-orange-600",
        link: "border-transparent dark:border-transparent shadow-none text-orange-600 underline-offset-4 hover:underline",
      },
      size: {
        default: "px-5 py-2.5",
        sm: "h-9 rounded-lg px-3 text-xs min-h-[36px]",
        lg: "h-12 rounded-2xl px-8 text-base min-h-[48px]",
        icon: "size-11 rounded-xl p-0",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
)

function Button({
  className,
  variant,
  size,
  asChild = false,
  ...props
}: React.ComponentProps<"button"> &
  VariantProps<typeof buttonVariants> & {
    asChild?: boolean
  }) {
  const Comp = asChild ? Slot : "button"

  return (
    <Comp
      data-slot="button"
      className={cn(buttonVariants({ variant, size, className }))}
      {...props}
    />
  )
}

export { Button, buttonVariants }
