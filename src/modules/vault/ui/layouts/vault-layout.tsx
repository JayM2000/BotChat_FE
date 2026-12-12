"use client";

import { Menu, ShieldCheck } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { type ReactNode, useState } from "react";
import { ModeToggle } from "@/components/Theming/ModeToggle";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTitle } from "@/components/ui/sheet";
import { useAuthLifecycle } from "@/hooks/use-auto-auth-sync";
import { AuthButton } from "@/modules/auth/ui/auth-button";
import { VaultRail } from "../vault-rail";
import { VaultSidebar } from "../vault-sidebar";

// Headless helper component that keeps background auth sync & live revocation active across the layout.
function ClerkAuthLifecycleBridge() {
  useAuthLifecycle();
  return null;
}

/**
 * Three-zone WhatsApp + Microsoft Teams layout:
 * 1. Far-Left Icon Rail (Vaults, Chats, Shared Links, Security, Theme, User)
 * 2. Expandable Folder/Group & Thread Sidebar (with mobile Sheet drawer)
 * 3. Main Detail Body on the right
 */
export function VaultLayout({ children }: { children: ReactNode }) {
  const clerkConfigured = Boolean(process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY);
  const [mobileListOpen, setMobileListOpen] = useState(false);

  return (
    <AnimatePresence mode="wait">
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.25 }}
        className="h-screen w-full overflow-hidden flex flex-col md:flex-row bg-background text-foreground"
      >
        {clerkConfigured && <ClerkAuthLifecycleBridge />}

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

        {/* Zone 3: Main Right-Hand Detail Body (flush edge-to-edge; inner views control own spacing) */}
        <main className="flex-1 h-full min-h-0 overflow-hidden flex flex-col">
          {children}
        </main>
      </motion.div>
    </AnimatePresence>
  );
}
