"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

export const Card = React.forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement>>(
  ({ className, ...props }, ref) => (
    <div
      ref={ref}
      className={cn(
        "rounded-[var(--radius-surface)] border border-[var(--border)] bg-[var(--card)] shadow-[var(--shadow-xs)]",
        className,
      )}
      {...props}
    />
  ),
);
Card.displayName = "Card";

export const CardInsight = React.forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement>>(
  ({ className, ...props }, ref) => (
    <div
      ref={ref}
      className={cn(
        "rounded-[var(--radius-surface)] border border-[var(--insight-border)] bg-[var(--insight-surface)] shadow-[var(--shadow-xs)]",
        className,
      )}
      {...props}
    />
  ),
);
CardInsight.displayName = "CardInsight";

export const CardLearning = React.forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement>>(
  ({ className, ...props }, ref) => (
    <div
      ref={ref}
      className={cn(
        "rounded-[var(--radius-surface)] border border-[var(--border)] bg-[var(--card)] shadow-[var(--shadow-xs)]",
        className,
      )}
      {...props}
    />
  ),
);
CardLearning.displayName = "CardLearning";
