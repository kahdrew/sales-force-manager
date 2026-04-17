"use client";

// Sidebar functionality has been moved to AppShell which manages both
// the sidebar and the main content area so that collapsing the sidebar
// properly adjusts the main content padding.
//
// This module re-exports the navigation helpers for backward compatibility.

export { navItems, isActive } from "./AppShell";
export type { NavItem } from "./AppShell";

// Default export kept for any existing imports, but AppShell should be
// used in the layout instead.
export { default } from "./AppShell";
