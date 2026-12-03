"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

export interface DataTableColumn<T> {
  key: string;
  header: string;
  cell?: (row: T) => React.ReactNode;
}

interface DataTableProps<T> {
  columns: DataTableColumn<T>[];
  data: T[];
  rowKey: keyof T;
  emptyMessage?: string;
  onRowClick?: (row: T) => void;
}

export function DataTable<T>({
  columns,
  data,
  rowKey,
  emptyMessage = "No records found.",
  onRowClick,
}: DataTableProps<T>) {
  if (!data || data.length === 0) {
    return (
      <div className="rounded-[var(--radius-control)] border border-[var(--border)] bg-[var(--card)] p-6">
        <p className="font-mono-label text-[var(--muted-foreground)] text-center">
          {emptyMessage}
        </p>
      </div>
    );
  }

  return (
    <div className="rounded-[var(--radius-control)] border border-[var(--border)] bg-[var(--card)] overflow-x-auto">
      <table className="w-full text-left border-collapse">
        <thead>
          <tr className="border-b border-[var(--border)]">
            {columns.map((col) => (
              <th
                key={col.key}
                className="font-mono-label text-xs text-[var(--muted-foreground)] uppercase tracking-wider px-4 py-3"
              >
                {col.header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {data.map((row) => (
            <tr
              key={String(row[rowKey])}
              className={cn(
                "border-b border-[var(--border)] hover:bg-[var(--secondary)] transition-colors group",
                onRowClick ? "cursor-pointer" : "",
              )}
              onClick={() => onRowClick?.(row)}
            >
              {columns.map((col) => {
                const cell =
                  col.cell ? col.cell(row) : String(
                    (row as unknown as Record<string, unknown>)[col.key],
                  );
                return (
                  <td key={col.key} className="px-4 py-3 text-sm font-mono-label text-[var(--foreground)]">
                    {cell}
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
