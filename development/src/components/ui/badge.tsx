"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  variant?: "default" | "sm";
  tone?: "neutral" | "primary" | "success" | "warning" | "danger" | "lilac";
}

const tones = {
  neutral:
    "bg-[#f3f2ee] text-[var(--ws-text-secondary)] border border-[var(--ws-status-neutral-border)]",
  primary:
    "bg-[#eef0ff] text-[var(--ws-brand-lilac-deep)] border border-[var(--ws-brand-lilac-deep)]/30",
  success:
    "bg-[var(--ws-status-success-bg)] text-[var(--ws-status-success-text)] border border-[var(--ws-status-success-border)]",
  warning:
    "bg-[#fdf3e3] text-[#b26a00] border border-[#e0c9a6]",
  danger:
    "bg-[#fdecea] text-[var(--ws-brand-red)] border border-[#f5c6c9]",
  lilac:
    "bg-[var(--ws-brand-lilac-soft)] text-[#5b62d4] border border-[#d8d2fb]",
};

export const Badge = React.forwardRef<HTMLSpanElement, BadgeProps>(
  ({ className, variant = "default", tone = "neutral", ...props }, ref) => {
    const base = "inline-flex items-center rounded-full border font-mono-label whitespace-nowrap";
    const padding =
      variant === "sm" ? "px-2 py-0.5" : "px-2.5 py-1";
    return (
      <span
        ref={ref}
        className={cn(base, padding, tones[tone], className)}
        {...props}
      />
    );
  },
);

Badge.displayName = "Badge";
