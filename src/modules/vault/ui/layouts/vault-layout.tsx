"use client";

import { AnimatePresence, motion } from "motion/react";
import type { ReactNode } from "react";
import { SidebarProvider } from "@/components/ui/sidebar";
import { VaultNavbar } from "../vault-navbar";
import { VaultSidebar } from "../vault-sidebar";

/**
 * Main workspace shell combining SidebarProvider, VaultNavbar, VaultSidebar,
 * and Motion.dev page transitions.
 */
export function VaultLayout({ children }: { children: ReactNode }) {
  return (
    <AnimatePresence mode="wait">
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
      >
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
