"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

interface InputProps
  extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  hint?: string;
}

export const Input = React.forwardRef<HTMLInputElement, InputProps>(
  ({ className, label, error, hint, id, ...props }, ref) => {
    const generatedId = React.useId();
    const inputId = id || generatedId;
    return (
      <div className="w-full">
        {label && (
          <label
            htmlFor={inputId}
            className="font-mono-label block mb-1.5 text-[var(--muted-foreground)]"
          >
            {label}
          </label>
        )}
        <input
          ref={ref}
          id={inputId}
          className={cn(
            "flex h-9 w-full rounded-[var(--radius-control)] border border-[var(--input)] bg-[var(--background)] px-3 py-1 text-sm font-mono-label placeholder-[var(--muted-foreground)] focus:border-[var(--ring)] focus:ring-1 focus:ring-[var(--ring)] disabled:cursor-not-allowed disabled:opacity-50",
            error && "border-[var(--destructive)] focus:ring-[var(--destructive)]",
            className,
          )}
          aria-invalid={error ? true : undefined}
          {...props}
        />
        {error && (
          <p className="font-mono-label mt-1 text-xs text-[var(--destructive)]">
            {error}
          </p>
        )}
        {hint && !error && (
          <p className="font-mono-label mt-1 text-xs text-[var(--muted-foreground)]">
            {hint}
          </p>
        )}
      </div>
    );
  },
);
Input.displayName = "Input";

interface SelectProps
  extends React.SelectHTMLAttributes<HTMLSelectElement> {
  label?: string;
  error?: string;
  hint?: string;
}

export const Select = React.forwardRef<HTMLSelectElement, SelectProps>(
  ({ className, label, error, hint, id, children, ...props }, ref) => {
    const generatedId = React.useId();
    const inputId = id || generatedId;
    return (
      <div className="w-full">
        {label && (
          <label
            htmlFor={inputId}
            className="font-mono-label block mb-1.5 text-[var(--muted-foreground)]"
          >
            {label}
          </label>
        )}
        <select
          ref={ref}
          id={inputId}
          className={cn(
            "flex h-9 w-full rounded-[var(--radius-control)] border border-[var(--input)] bg-[var(--background)] px-3 py-1 text-sm font-mono-label focus:border-[var(--ring)] focus:ring-1 focus:ring-[var(--ring)] disabled:opacity-50",
            error && "border-[var(--destructive)]",
            className,
          )}
          aria-invalid={error ? true : undefined}
          {...props}
        >
          {children}
        </select>
        {error && (
          <p className="font-mono-label mt-1 text-xs text-[var(--destructive)]">
            {error}
          </p>
        )}
        {hint && !error && (
          <p className="font-mono-label mt-1 text-xs text-[var(--muted-foreground)]">
            {hint}
          </p>
        )}
      </div>
    );
  },
);
Select.displayName = "Select";

interface TextareaProps
  extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string;
  error?: string;
  hint?: string;
}

export const Textarea = React.forwardRef<HTMLTextAreaElement, TextareaProps>(
  ({ className, label, error, hint, id, ...props }, ref) => {
    const generatedId = React.useId();
    const inputId = id || generatedId;
    return (
      <div className="w-full">
        {label && (
          <label
            htmlFor={inputId}
            className="font-mono-label block mb-1.5 text-[var(--muted-foreground)]"
          >
            {label}
          </label>
        )}
        <textarea
          ref={ref}
          id={inputId}
          className={cn(
            "flex h-24 w-full rounded-[var(--radius-control)] border border-[var(--input)] bg-[var(--background)] px-3 py-1.5 text-sm font-mono-label focus:border-[var(--ring)] focus:ring-1 focus:ring-[var(--ring)] disabled:opacity-50",
            error && "border-[var(--destructive)]",
            className,
          )}
          aria-invalid={error ? true : undefined}
          {...props}
        />
        {error && (
          <p className="font-mono-label mt-1 text-xs text-[var(--destructive)]">
            {error}
          </p>
        )}
        {hint && !error && (
          <p className="font-mono-label mt-1 text-xs text-[var(--muted-foreground)]">
            {hint}
          </p>
        )}
      </div>
    );
  },
);
Textarea.displayName = "Textarea";
