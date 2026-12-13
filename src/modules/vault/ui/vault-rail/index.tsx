"use client";

import {
  Link2,
  Lock,
  MessageSquare,
  Settings,
  Shield,
  ShieldCheck,
  Unlock,
} from "lucide-react";
import { ModeToggle } from "@/components/Theming/ModeToggle";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { cn } from "@/lib/utils";
import { lockMasterKeyInMemory } from "@/lib/crypto";
import { AuthButton } from "@/modules/auth/ui/auth-button";
import { useAppDispatch, useAppSelector } from "@/store";
import {
  type AppSection,
  setActiveSection,
  setActiveThreadId,
  setUnlocked,
} from "@/store/vaultSlice";

const railItems: Array<{
  title: string;
  section: AppSection;
  icon: typeof Shield;
}> = [
  { title: "Vaults", section: "vaults", icon: Shield },
  { title: "Chats", section: "chats", icon: MessageSquare },
  { title: "Shared Links", section: "links", icon: Link2 },
  { title: "Security & Keys", section: "settings", icon: Settings },
];

/**
 * Far-left vertical icon rail (Teams / WhatsApp Web style) for switching top-level
 * app areas, locking/unlocking RAM keys, changing theme, and opening account menu.
 */
export function VaultRail() {
  const dispatch = useAppDispatch();
  const activeSection = useAppSelector((state) => state.vaultUi.activeSection);
  const isUnlocked = useAppSelector((state) => state.vaultUi.isUnlocked);

  return (
    <aside className="hidden md:flex w-16 shrink-0 flex-col items-center justify-between border-r bg-muted/30 py-3">
      {/* Top: Brand button (returns to overview) + primary section icons */}
      <div className="flex flex-col items-center gap-3 w-full">
        <Tooltip>
          <TooltipTrigger
            onClick={() => {
              dispatch(setActiveThreadId(null));
              dispatch(setActiveSection("vaults"));
            }}
            aria-label="BotChat Home"
            className="size-10 rounded-xl bg-primary text-primary-foreground flex items-center justify-center shadow-sm hover:opacity-90 transition-opacity"
          >
            <ShieldCheck className="size-5" />
          </TooltipTrigger>
          <TooltipContent side="right">BotChat Overview</TooltipContent>
        </Tooltip>

        <div className="w-8 h-px bg-border my-1" />

        <nav className="flex flex-col items-center gap-1.5 w-full px-2">
          {railItems.map((item) => {
            const active = activeSection === item.section;
            return (
              <Tooltip key={item.section}>
                <TooltipTrigger
                  onClick={() => {
                    dispatch(setActiveSection(item.section));
                    if (item.section === "links" || item.section === "settings") {
                      dispatch(setActiveThreadId(null));
                    }
                  }}
                  aria-label={item.title}
                  className={cn(
                    "relative w-full h-11 rounded-xl flex flex-col items-center justify-center gap-0.5 text-[10px] font-medium transition-colors",
                    active
                      ? "bg-accent text-accent-foreground"
                      : "text-muted-foreground hover:bg-muted hover:text-foreground"
                  )}
                >
                  {active && (
                    <span className="absolute left-0 top-2.5 bottom-2.5 w-1 rounded-r-full bg-primary" />
                  )}
                  <item.icon className="size-4" />
                  <span className="truncate max-w-full px-1">
                    {item.title.split(" ")[0]}
                  </span>
                </TooltipTrigger>
                <TooltipContent side="right">{item.title}</TooltipContent>
              </Tooltip>
            );
          })}
        </nav>
      </div>

      {/* Bottom: Vault RAM Lock toggle, Theme toggle, and Clerk User Avatar */}
      <div className="flex flex-col items-center gap-2.5">
        <Tooltip>
          <TooltipTrigger
            onClick={() => {
              if (isUnlocked) {
                lockMasterKeyInMemory();
                dispatch(setUnlocked(false));
              }
            }}
            aria-label={isUnlocked ? "Lock Vault Keys" : "Vault Locked"}
            className={cn(
              "size-9 rounded-lg border flex items-center justify-center transition-colors",
              isUnlocked
                ? "border-emerald-500/40 bg-emerald-500/10 text-emerald-500"
                : "border-border bg-background text-muted-foreground hover:text-foreground"
            )}
          >
            {isUnlocked ? (
              <Unlock className="size-4" />
            ) : (
              <Lock className="size-4" />
            )}
          </TooltipTrigger>
          <TooltipContent side="right">
            {isUnlocked ? "Lock Vault (Clears RAM Keys)" : "Vault Locked"}
          </TooltipContent>
        </Tooltip>

        <ModeToggle />
        <AuthButton compact />
      </div>
    </aside>
  );
}
