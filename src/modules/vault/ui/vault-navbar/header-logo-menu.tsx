"use client";

import { ShieldCheck } from "lucide-react";
import Link from "next/link";
import { SidebarTrigger } from "@/components/ui/sidebar";
import { cn } from "@/lib/utils";

interface HeaderLogoMenuProps {
  isCollapsed?: boolean;
}

/** Navbar brand + sidebar toggle trigger matching the modular navbar layout. */
export function HeaderLogoMenu({ isCollapsed }: HeaderLogoMenuProps) {
  return (
    <div className={cn("flex items-center shrink-0", !isCollapsed ? "ml-2" : "")}>
      <SidebarTrigger />
      <Link href="/" className="px-3 py-2 flex items-center gap-2">
        <div className="size-8 rounded-lg bg-primary text-primary-foreground flex items-center justify-center">
          <ShieldCheck className="size-4" />
        </div>
        <span className="text-lg font-semibold tracking-tight">BotChat</span>
      </Link>
    </div>
  );
}
