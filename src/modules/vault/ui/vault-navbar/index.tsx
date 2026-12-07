"use client";

import { Lock, Unlock } from "lucide-react";
import { Button } from "@/components/ui/button";
import { AuthButton } from "@/modules/auth/ui/auth-button";
import { useAppDispatch, useAppSelector } from "@/store";
import { setUnlocked } from "@/store/vaultSlice";
import { HeaderLogoMenu } from "./header-logo-menu";
import { SearchInput } from "./search-input";

/** Fixed top navigation bar for the BotChat workspace. */
export function VaultNavbar() {
  const dispatch = useAppDispatch();
  const isUnlocked = useAppSelector((state) => state.vaultUi.isUnlocked);

  return (
    <nav className="fixed top-0 left-0 right-0 h-16 bg-background border-b z-50 flex items-center px-3 pr-5">
      <div className="flex items-center gap-4 w-full">
        <HeaderLogoMenu isCollapsed />

        <div className="flex-1 flex justify-center max-w-[720px] mx-auto">
          <SearchInput />
        </div>

        <div className="shrink-0 flex items-center gap-2">
          <Button
            size="sm"
            variant={isUnlocked ? "outline" : "default"}
            onClick={() => dispatch(setUnlocked(!isUnlocked))}
            className="gap-1.5 hidden sm:inline-flex"
          >
            {isUnlocked ? (
              <>
                <Unlock className="size-3.5" />
                Unlocked
              </>
            ) : (
              <>
                <Lock className="size-3.5" />
                Locked
              </>
            )}
          </Button>
          <AuthButton />
        </div>
      </div>
    </nav>
  );
}
