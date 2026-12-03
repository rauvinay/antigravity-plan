"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

interface CardProps extends React.HTMLAttributes<HTMLDivElement> {}

export const Card = React.forwardRef<HTMLDivElement, CardProps>(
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

interface CardInsightProps extends React.HTMLAttributes<HTMLDivElement> {}
export const CardInsight = React.forwardRef<HTMLDivElement, CardInsightProps>(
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

interface CardLearningProps extends React.HTMLAttributes<HTMLDivElement> {}
export const CardLearning = React.forwardRef<HTMLDivElement, CardLearningProps>(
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
