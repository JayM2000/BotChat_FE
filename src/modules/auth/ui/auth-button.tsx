"use client";

import { Show, SignInButton, UserButton } from "@clerk/nextjs";
import { Link2, LogIn, ShieldCheck } from "lucide-react";
import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { useAppDispatch } from "@/store";
import { setActiveSection, setActiveThreadId } from "@/store/vaultSlice";

interface AuthButtonProps {
  compact?: boolean;
}

function ClerkAuthButtonInner({ compact }: AuthButtonProps) {
  const dispatch = useAppDispatch();

  return (
    <>
      <Show when="signed-in">
        {!compact && (
          <button
            type="button"
            onClick={() => {
              dispatch(setActiveThreadId(null));
              dispatch(setActiveSection("links"));
            }}
            className={cn(buttonVariants({ variant: "secondary", size: "sm" }))}
          >
            <Link2 className="size-4" />
            Shared Links
          </button>
        )}
        <UserButton>
          <UserButton.MenuItems>
            <UserButton.Action
              label="Security & Keys"
              labelIcon={<ShieldCheck className="size-4" />}
              onClick={() => {
                dispatch(setActiveThreadId(null));
                dispatch(setActiveSection("settings"));
              }}
            />
          </UserButton.MenuItems>
        </UserButton>
      </Show>

      <Show when="signed-out">
        <SignInButton mode="modal">
          <button
            type="button"
            aria-label="Sign in"
            className={cn(
              buttonVariants({
                variant: compact ? "outline" : "default",
                size: compact ? "icon" : "sm",
              }),
              compact ? "rounded-lg" : "rounded-full"
            )}
          >
            {compact ? <LogIn className="size-4" /> : "Sign in"}
          </button>
        </SignInButton>
      </Show>
    </>
  );
}

/**
 * Auth button supporting both full navbar mode and compact far-left rail mode.
 */
export function AuthButton({ compact = false }: AuthButtonProps) {
  const clerkEnabled = Boolean(process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY);

  if (!clerkEnabled) {
    return (
      <Link
        href="/sign-in"
        aria-label="Sign in"
        className={cn(
          buttonVariants({
            variant: "outline",
            size: compact ? "icon" : "sm",
          }),
          compact ? "rounded-lg" : "rounded-full"
        )}
      >
        {compact ? <LogIn className="size-4" /> : "Sign in"}
      </Link>
    );
  }

  return <ClerkAuthButtonInner compact={compact} />;
}
