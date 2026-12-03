"use client";

/**
 * WebServicers — Admin Sidebar Client Wrapper
 * Provides pathname to the server AdminSidebar component.
 */

import * as React from "react";
import { usePathname } from "next/navigation";

import { AdminSidebarServer } from "@/components/admin/AdminSidebarServer";

interface AdminSidebarProps {
  user?: {
    id: string;
    email: string;
    name: string | null;
    role: string;
    status: string;
    walletBalance: number;
    currencyCode: string;
  };
}

export function AdminSidebar({ user }: AdminSidebarProps) {
  const pathname = usePathname();
  return <AdminSidebarServer pathname={pathname} user={user} />;
}
