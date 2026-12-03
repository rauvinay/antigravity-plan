"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "outline" | "quiet" | "ghost" | "danger";
  size?: "default" | "sm" | "xs";
  isLoading?: boolean;
}

const variants = {
  primary:
    "bg-[var(--ws-brand-lilac-deep)] text-white hover:bg-[#4d55c2] active:bg-[#3e47b0] shadow-sm",
  outline:
    "border border-[var(--ws-border-container)] bg-transparent text-[var(--ws-foreground)] hover:bg-[#f3f2ee]",
  quiet:
    "bg-transparent text-[var(--ws-text-secondary)] hover:bg-[#f3f2ee]",
  ghost: "bg-transparent text-[var(--ws-text-secondary)] hover:underline",
  danger: "cpki-btn-danger",
};

const sizes = {
  default: "h-9 px-4 text-base",
  sm: "h-8 px-3 text-sm",
  xs: "h-7 px-2 text-xs",
};

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant = "primary", size = "default", isLoading, children, disabled, ...props }, ref) => {
    return (
      <button
        ref={ref}
        className={cn(
          "inline-flex items-center justify-center rounded font-medium transition-colors focus:outline-none focus:ring-2 focus:ring-[var(--ring)] disabled:opacity-50 disabled:pointer-events-none",
          variants[variant],
          sizes[size],
          className,
        )}
        disabled={disabled || isLoading}
        {...props}
      >
        {isLoading ? (
          <>
            <svg
              className="animate-spin -ml-1 mr-2 h-4 w-4"
              xmlns="http://www.w3.org/2000/svg"
              fill="none"
              viewBox="0 0 24 24"
            >
              <circle
                className="opacity-25"
                cx="12"
                cy="12"
                r="10"
                stroke="currentColor"
                strokeWidth="4"
              ></circle>
              <path
                className="opacity-75"
                fill="currentColor"
                d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
              ></path>
            </svg>
          </>
        ) : (
          children
        )}
      </button>
    );
  },
);

Button.displayName = "Button";
