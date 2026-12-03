"use client";

/**
 * WebServicers — Admin Sidebar Client Wrapper
 * Provides pathname to the server AdminSidebar component.
 */

import * as React from "react";
import { usePathname } from "next/navigation";

import { AdminSidebarServer } from "@/components/admin/AdminSidebarServer";

export function AdminSidebar() {
  const pathname = usePathname();
  return <AdminSidebarServer pathname={pathname} />;
}
