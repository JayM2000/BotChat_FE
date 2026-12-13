"use client";

import { Menu, ShieldCheck } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { type ReactNode, useState } from "react";
import { ModeToggle } from "@/components/Theming/ModeToggle";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTitle } from "@/components/ui/sheet";
import { AuthButton } from "@/modules/auth/ui/auth-button";
import { SecurityGate } from "@/modules/auth/ui/security-gate";
import { VaultRail } from "../vault-rail";
import { VaultSidebar } from "../vault-sidebar";

/**
 * Three-zone WhatsApp + Microsoft Teams layout gated behind mandatory Clerk Auth
 * and zero-knowledge Vault Master Passphrase unlock.
 */
export function VaultLayout({ children }: { children: ReactNode }) {
  const [mobileListOpen, setMobileListOpen] = useState(false);

  return (
    <SecurityGate>
      <AnimatePresence mode="wait">
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.25 }}
          className="h-screen w-full overflow-hidden flex flex-col md:flex-row bg-background text-foreground"
        >
          {/* Mobile Top Bar (only shown on small screens) */}
          <header className="md:hidden h-14 shrink-0 border-b px-3 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Button
                size="icon"
                variant="outline"
                aria-label="Open groups and chats"
                onClick={() => setMobileListOpen(true)}
              >
                <Menu className="size-4" />
              </Button>
              <div className="flex items-center gap-1.5 font-semibold text-sm">
                <ShieldCheck className="size-4 text-primary" />
                BotChat
              </div>
            </div>
            <div className="flex items-center gap-2">
              <ModeToggle />
              <AuthButton compact />
            </div>
          </header>

          {/* Mobile Expandable Group Sidebar Drawer */}
          <Sheet open={mobileListOpen} onOpenChange={setMobileListOpen}>
            <SheetContent side="left" className="p-0 w-80 h-full flex flex-col">
              <SheetTitle className="sr-only">Vaults and Chats</SheetTitle>
              <VaultSidebar onSelectThread={() => setMobileListOpen(false)} />
            </SheetContent>
          </Sheet>

          {/* Desktop Zone 1: Far-Left Icon Rail */}
          <VaultRail />

          {/* Desktop Zone 2: Expandable Folder/Group & Thread List */}
          <div className="hidden md:flex h-full min-h-0">
            <VaultSidebar />
          </div>

          {/* Zone 3: Main Right-Hand Detail Body */}
          <main className="flex-1 h-full min-h-0 overflow-hidden flex flex-col">
            {children}
          </main>
        </motion.div>
      </AnimatePresence>
    </SecurityGate>
  );
}
