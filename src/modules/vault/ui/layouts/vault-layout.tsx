"use client";

import { AnimatePresence, motion } from "motion/react";
import type { ReactNode } from "react";
import { SidebarProvider } from "@/components/ui/sidebar";
import { useAutoAuthSync } from "@/hooks/use-auto-auth-sync";
import { VaultNavbar } from "../vault-navbar";
import { VaultSidebar } from "../vault-sidebar";

function ClerkAutoSyncBridge() {
  useAutoAuthSync();
  return null;
}

/**
 * Main workspace shell combining SidebarProvider, VaultNavbar, VaultSidebar,
 * silent background Clerk-to-Neon sync, and Motion.dev page transitions.
 */
export function VaultLayout({ children }: { children: ReactNode }) {
  const clerkConfigured = Boolean(process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY);

  return (
    <AnimatePresence mode="wait">
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
      >
        {clerkConfigured && <ClerkAutoSyncBridge />}
        <SidebarProvider>
          <div className="w-full min-h-screen flex flex-col">
            <VaultNavbar />
            <div className="flex flex-1 pt-16">
              <VaultSidebar />
              <main className="flex-1 overflow-y-auto p-6">{children}</main>
            </div>
          </div>
        </SidebarProvider>
      </motion.div>
    </AnimatePresence>
  );
}
