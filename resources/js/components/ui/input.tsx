import * as React from "react"

import { cn } from "@/lib/utils"

function Input({ className, type, ...props }: React.ComponentProps<"input">) {
  return (
    <input
      type={type}
      data-slot="input"
      className={cn(
        "border-zinc-900 file:text-foreground placeholder:text-zinc-900/40 selection:bg-yellow-400 selection:text-zinc-900 flex min-h-[44px] w-full min-w-0 rounded-xl border-2 bg-brand-white px-4 py-2.5 text-base font-sans font-semibold text-zinc-900 shadow-cartoon-sm transition-all outline-none file:inline-flex file:h-7 file:border-0 file:bg-transparent file:text-sm file:font-medium disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-50 md:text-sm dark:border-zinc-100/25 dark:bg-zinc-800/70 dark:backdrop-blur-sm dark:placeholder:text-zinc-100/40 dark:text-zinc-100",
        "focus-visible:bg-yellow-100 focus-visible:ring-2 focus-visible:ring-orange-500 focus-visible:ring-offset-0 dark:focus-visible:bg-yellow-400/15",
        "aria-invalid:ring-orange-500 aria-invalid:border-zinc-900 dark:aria-invalid:border-zinc-100/25",
        className
      )}
      {...props}
    />
  )
}

export { Input }
