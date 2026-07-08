import * as React from "react";
import { cn } from "@/lib/utils";

export function Button({ className, variant = "primary", ...props }: React.ButtonHTMLAttributes<HTMLButtonElement> & { variant?: "primary" | "secondary" | "ghost" | "danger" }) {
  return (
    <button
      className={cn(
        "inline-flex min-h-11 items-center justify-center gap-2 rounded-lg px-4 text-sm font-bold transition focus:outline-none focus:ring-2 focus:ring-[var(--primary)] disabled:cursor-not-allowed disabled:opacity-60",
        variant === "primary" && "bg-[var(--primary)] text-white shadow-lg shadow-emerald-900/10 hover:bg-[var(--primary-dark)]",
        variant === "secondary" && "bg-emerald-50 text-emerald-900 hover:bg-emerald-100 dark:bg-emerald-950 dark:text-emerald-100",
        variant === "ghost" && "bg-transparent text-[var(--foreground)] hover:bg-black/5 dark:hover:bg-white/10",
        variant === "danger" && "bg-red-50 text-red-700 hover:bg-red-100 dark:bg-red-950 dark:text-red-200",
        className
      )}
      {...props}
    />
  );
}