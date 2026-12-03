"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

const TabsContext = React.createContext<{
  value: string;
  onChange: (value: string) => void;
} | null>(null);

function useTabs() {
  const ctx = React.useContext(TabsContext);
  if (!ctx) throw new Error("Tabs components must be used within <Tabs>");
  return ctx;
}

interface TabsProps {
  children: React.ReactNode;
  defaultValue?: string;
  value?: string;
  onChange?: (value: string) => void;
}

export function Tabs({
  children,
  defaultValue,
  value,
  onChange,
}: TabsProps) {
  const [uncontrolledValue, setUncontrolledValue] = React.useState(
    defaultValue ?? "",
  );
  const controlledValue = value ?? uncontrolledValue;
  const handleChange = (next: string) => {
    if (!value) setUncontrolledValue(next);
    onChange?.(next);
  };

  return (
    <TabsContext.Provider value={{ value: controlledValue, onChange: handleChange }}>
      <div className="flex w-full">{children}</div>
    </TabsContext.Provider>
  );
}

interface TabsListProps extends React.HTMLAttributes<HTMLDivElement> {}
export function TabsList({ className, ...props }: TabsListProps) {
  return (
    <div
      role="tablist"
      className={cn(
        "inline-flex h-9 items-center justify-center rounded-lg border border-[var(--border)] bg-[var(--secondary)] p-1",
        className,
      )}
      {...props}
    />
  );
}
TabsList.displayName = "TabsList";

interface TabsTriggerProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  value: string;
}
export function TabsTrigger({ className, value, ...props }: TabsTriggerProps) {
  const { value: activeValue, onChange } = useTabs();
  const active = activeValue === value;
  return (
    <button
      type="button"
      role="tab"
      aria-selected={active}
      onClick={() => onChange(value)}
      className={cn(
        "flex items-center justify-center rounded-md px-3 py-1 text-sm font-mono-label transition-colors",
        active
          ? "bg-[var(--primary)] text-[var(--primary-text)] shadow-sm"
          : "text-[var(--muted-foreground)] hover:bg-[var(--secondary)] hover:text-[var(--foreground)]",
      )}
      {...props}
    />
  );
}
TabsTrigger.displayName = "TabsTrigger";

interface TabsContentProps extends React.HTMLAttributes<HTMLDivElement> {
  value: string;
}
export function TabsContent({ className, value, ...props }: TabsContentProps) {
  const { value: activeValue } = useTabs();
  const active = activeValue === value;
  return (
    <div
      role="tabpanel"
      hidden={!active}
      className={cn("mt-4", className)}
      {...props}
    />
  );
}
TabsContent.displayName = "TabsContent";
