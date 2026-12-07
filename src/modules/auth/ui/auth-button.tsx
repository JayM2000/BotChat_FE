"use client";

import { Show, SignInButton, UserButton } from "@clerk/nextjs";
import { Link2, ShieldCheck } from "lucide-react";
import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { useAppDispatch } from "@/store";
import { setActiveSection } from "@/store/vaultSlice";

function ClerkAuthButtonInner() {
  const dispatch = useAppDispatch();

  return (
    <>
      <Show when="signed-in">
        <button
          type="button"
          onClick={() => dispatch(setActiveSection("links"))}
          className={cn(buttonVariants({ variant: "secondary", size: "sm" }))}
        >
          <Link2 className="size-4" />
          Shared Links
        </button>
        <UserButton>
          <UserButton.MenuItems>
            <UserButton.Action
              label="Security & Keys"
              labelIcon={<ShieldCheck className="size-4" />}
              onClick={() => dispatch(setActiveSection("settings"))}
            />
          </UserButton.MenuItems>
        </UserButton>
      </Show>

      <Show when="signed-out">
        <SignInButton mode="modal">
          <button
            type="button"
            className={cn(buttonVariants({ variant: "default", size: "sm" }), "rounded-full")}
          >
            Sign in
          </button>
        </SignInButton>
      </Show>
    </>
  );
}

/** Auth control bar mirroring the modular Clerk AuthButton pattern. */
export function AuthButton() {
  const clerkEnabled = Boolean(process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY);

  if (!clerkEnabled) {
    return (
      <Link
        href="/sign-in"
        className={cn(buttonVariants({ variant: "outline", size: "sm" }), "rounded-full")}
      >
        Sign in
      </Link>
    );
  }

  return <ClerkAuthButtonInner />;
}
