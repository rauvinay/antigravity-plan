"use client";

import * as React from "react";
import { cn } from "@/lib/utils";
import { X } from "lucide-react";

interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  title?: string;
  maxWidth?: "sm" | "md" | "lg" | "full";
  children: React.ReactNode;
}

const maxWidths = {
  sm: "max-w-[520px]",
  md: "max-w-[720px]",
  lg: "max-w-[960px]",
  full: "max-w-[1120px]",
};

export function Modal({
  isOpen,
  onClose,
  title,
  maxWidth = "sm",
  children,
}: ModalProps) {
  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center"
      role="dialog"
      aria-modal="true"
    >
      <div
        className="fixed inset-0 bg-black/45 backdrop-blur-[2px]"
        onClick={onClose}
      />
      <div
        className={cn(
          "fixed left-1/2 top-1/2 z-50 w-full -translate-x-1/2 -translate-y-1/2 rounded-[var(--radius-surface)] border border-[var(--border)] bg-[var(--card)] shadow-[var(--overlay-shadow)]",
          maxWidths[maxWidth],
        )}
      >
        <div className="flex items-center justify-between px-6 py-4 border-b border-[var(--border)]">
          {title && (
            <h2 className="text-base font-semibold">{title}</h2>
          )}
          <button
            type="button"
            onClick={onClose}
            className="rounded-sm p-1.5 text-[var(--muted-foreground)] hover:bg-[var(--secondary)] hover:text-[var(--foreground)]"
            aria-label="Close"
          >
            <X className="h-5 w-5" />
          </button>
        </div>
        <div className="p-6">{children}</div>
      </div>
    </div>
  );
}
