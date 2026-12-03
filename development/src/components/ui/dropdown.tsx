"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

interface DropdownItem {
  label: string;
  onClick?: () => void;
  icon?: React.ReactNode;
  disabled?: boolean;
  danger?: boolean;
  separator?: boolean;
}

interface DropdownProps {
  trigger: React.ReactNode;
  items: DropdownItem[];
  align?: "left" | "right";
}

export function Dropdown({
  trigger,
  items,
  align = "left",
}: DropdownProps) {
  const [open, setOpen] = React.useState(false);
  const [triggerEl, setTriggerEl] = React.useState<HTMLElement | null>(null);
  const menuRef = React.useRef<HTMLUListElement>(null);

  const close = React.useCallback(() => setOpen(false), []);

  React.useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (
        triggerEl &&
        !triggerEl.contains(event.target as Node) &&
        menuRef.current &&
        !menuRef.current.contains(event.target as Node)
      ) {
        close();
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [triggerEl, close]);

  function handleKeyDown(event: React.KeyboardEvent) {
    if (event.key === "Escape") close();
    else if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      setOpen((prev) => !prev);
    }
  }

  const containerStyles = {
    position: "relative" as const,
    display: "inline-block",
  };

  return (
    <div style={containerStyles}>
      <div
        ref={setTriggerEl}
        onClick={(e) => {
          e.stopPropagation();
          setOpen((prev) => !prev);
        }}
        onKeyDown={handleKeyDown}
        role="button"
        aria-haspopup="menu"
        aria-expanded={open}
        tabIndex={0}
      >
        {React.cloneElement(
          React.Children.only(trigger) as React.ReactElement<{
            onClick?: (e: React.MouseEvent) => void;
          }>,
          {
            onClick: (e: React.MouseEvent) => {
              e.stopPropagation();
              setOpen((prev) => !prev);
            },
          },
        )}
      </div>
      {open && (
        <ul
          ref={menuRef}
          className={cn(
            "absolute z-50 mt-2 w-56 rounded-[var(--radius-control)] border border-[var(--border)] bg-[var(--card)] shadow-[var(--overlay-shadow)] py-1",
            align === "right" ? "right-0" : "left-0",
          )}
          role="menu"
        >
          {items.map((item, i) => {
            if (item.separator) {
              return (
                <li key={i}>
                  <hr
                    className="border-[var(--border)] my-1"
                    role="separator"
                  />
                </li>
              );
            }
            return (
              <li key={i}>
                <button
                  type="button"
                  role="menuitem"
                  disabled={item.disabled}
                  onClick={(e) => {
                    e.stopPropagation();
                    item.onClick?.();
                    close();
                  }}
                  className={cn(
                    "flex w-full items-center gap-3 px-3 py-2 text-sm text-left transition-colors",
                    item.disabled
                      ? "text-[var(--muted-foreground)] cursor-not-allowed"
                      : item.danger
                        ? "text-[var(--destructive)] hover:bg-[var(--danger-subtle)]"
                        : "text-[var(--foreground)] hover:bg-[var(--secondary)] hover:text-[var(--primary-text)]",
                  )}
                >
                  {item.icon && (
                    <span className="shrink-0">{item.icon}</span>
                  )}
                  <span className="font-mono-label">{item.label}</span>
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
