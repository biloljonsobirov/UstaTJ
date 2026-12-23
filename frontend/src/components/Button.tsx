"use client";

import { clsx } from "clsx";
import { LoaderCircle } from "lucide-react";
import { ButtonHTMLAttributes, forwardRef } from "react";

type Variant = "primary" | "secondary" | "ghost" | "sky";

type Props = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: Variant;
  loading?: boolean;
};

const styles: Record<Variant, string> = {
  primary: "bg-navy text-white shadow-card hover:bg-[#123056] hover:shadow-lift",
  secondary: "bg-white text-navy border border-line hover:border-navy/30 hover:bg-canvas",
  ghost: "bg-transparent text-navy hover:bg-navy/5",
  sky: "bg-skybrand text-white shadow-card hover:bg-[#0369a1] hover:shadow-lift",
};

export const Button = forwardRef<HTMLButtonElement, Props>(function Button(
  { className, variant = "primary", loading, disabled, children, ...props },
  ref,
) {
  return (
    <button
      ref={ref}
      disabled={disabled || loading}
      className={clsx(
        "btn inline-flex min-h-11 items-center justify-center gap-2 rounded-xl px-5 text-sm font-semibold",
        "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-skybrand focus-visible:ring-offset-2",
        "disabled:cursor-not-allowed disabled:opacity-50 disabled:shadow-none",
        styles[variant],
        className,
      )}
      {...props}
    >
      {loading && <LoaderCircle className="h-4 w-4 animate-spin" aria-hidden="true" />}
      {children}
    </button>
  );
});
