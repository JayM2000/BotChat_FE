"use client";

import { useAuth, useUser } from "@clerk/nextjs";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import {
  KeyRound,
  Loader2,
  Lock,
  LogOut,
  ShieldAlert,
} from "lucide-react";
import { type ReactNode, useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { WelcomeLanding } from "./welcome-landing";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import {
  useAuthLifecycle,
  useAutoAuthSync,
  useClearAuthAndVault,
} from "@/hooks/use-auto-auth-sync";
import { apiFetch } from "@/lib/api";
import {
  createNewVaultKeySetup,
  getUnlockedMasterKey,
  unlockExistingVaultKey,
} from "@/lib/crypto";
import { useAppDispatch, useAppSelector } from "@/store";
import { setUnlocked } from "@/store/vaultSlice";

function AuthenticatedSecurityGate({ children }: { children: ReactNode }) {
  const { isLoaded, isSignedIn, getToken } = useAuth();
  const { user } = useUser();
  const dispatch = useAppDispatch();
  const queryClient = useQueryClient();
  const isUnlocked = useAppSelector((state) => state.vaultUi.isUnlocked);

  // Keep background Clerk-to-Neon sync, 401 listener, and Socket.IO revocation active.
  useAuthLifecycle();
  const syncQuery = useAutoAuthSync();
  const { signOutAndClear } = useClearAuthAndVault();

  const [passphrase, setPassphrase] = useState("");
  const [confirmPassphrase, setConfirmPassphrase] = useState("");
  const [unlockError, setUnlockError] = useState<string | null>(null);
  const [isUnlocking, setIsUnlocking] = useState(false);

  const setupVaultKeyMutation = useMutation({
    mutationFn: async (chosenPassphrase: string) => {
      const token = await getToken();
      if (!token) throw new Error("Missing Clerk session token.");
      const setup = await createNewVaultKeySetup(chosenPassphrase);
      return apiFetch<{
        hasVaultPassphrase: boolean;
        authSalt: string;
        encryptedMasterKeyBlob: string;
      }>("/api/auth/vault-key", {
        method: "POST",
        token,
        body: setup,
      });
    },
    onSuccess: async () => {
      setPassphrase("");
      setConfirmPassphrase("");
      setUnlockError(null);
      await queryClient.invalidateQueries({ queryKey: ["auth-sync"] });
      dispatch(setUnlocked(true));
      toast.success("Vault Master Passphrase configured and unlocked.");
    },
    onError: (err) => {
      setUnlockError(
        err instanceof Error ? err.message : "Failed to initialize vault key."
      );
    },
  });

  // Gate 1: Wait until Clerk finishes loading auth state.
  if (!isLoaded) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background text-foreground p-6">
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <Loader2 className="size-4 animate-spin" />
          Verifying authentication...
        </div>
      </div>
    );
  }

  // Gate 2: Show the animated overview dashboard with Sign In / Register if not authenticated.
  if (!isSignedIn) {
    return <WelcomeLanding />;
  }

  // Gate 3: Wait for Clerk-to-Neon user sync so we know whether Vault Passphrase exists.
  if (syncQuery.isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background text-foreground p-6">
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <Loader2 className="size-4 animate-spin" />
          Syncing encrypted workspace...
        </div>
      </div>
    );
  }

  if (syncQuery.isError || !syncQuery.data) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background text-foreground p-6">
        <Card className="w-full max-w-md">
          <CardHeader>
            <CardTitle className="text-base flex items-center gap-2 text-destructive">
              <ShieldAlert className="size-4" />
              Unable to Verify Account Session
            </CardTitle>
            <CardDescription>
              {syncQuery.error instanceof Error
                ? syncQuery.error.message
                : "Backend server is unreachable."}
            </CardDescription>
          </CardHeader>
          <CardFooter className="flex justify-between gap-2">
            <Button variant="outline" onClick={() => void signOutAndClear()}>
              Sign Out
            </Button>
            <Button onClick={() => void syncQuery.refetch()}>Retry</Button>
          </CardFooter>
        </Card>
      </div>
    );
  }

  const { hasVaultPassphrase, authSalt, encryptedMasterKeyBlob } =
    syncQuery.data.user;

  // Gate 4A: First-time user must create a zero-knowledge Vault Master Passphrase.
  if (!hasVaultPassphrase) {
    const handleCreatePassphrase = (e: React.FormEvent) => {
      e.preventDefault();
      setUnlockError(null);
      if (passphrase.length < 8) {
        setUnlockError("Use at least 8 characters for your Vault Master Passphrase.");
        return;
      }
      if (passphrase !== confirmPassphrase) {
        setUnlockError("Passphrases do not match.");
        return;
      }
      setupVaultKeyMutation.mutate(passphrase);
    };

    return (
      <div className="min-h-screen flex items-center justify-center bg-background text-foreground p-6">
        <Card className="w-full max-w-md">
          <form onSubmit={handleCreatePassphrase}>
            <CardHeader className="space-y-2">
              <div className="flex items-center justify-between">
                <div className="size-10 rounded-xl bg-primary text-primary-foreground flex items-center justify-center">
                  <KeyRound className="size-5" />
                </div>
                <Button
                  type="button"
                  size="sm"
                  variant="ghost"
                  onClick={() => void signOutAndClear("Signed out.")}
                  className="gap-1.5"
                >
                  <LogOut className="size-3.5" />
                  Sign Out
                </Button>
              </div>
              <CardTitle className="text-lg">
                Create Vault Master Passphrase
              </CardTitle>
              <CardDescription className="text-xs">
                Signed in as{" "}
                <span className="font-medium text-foreground">
                  {user?.primaryEmailAddress?.emailAddress ?? syncQuery.data.user.email}
                </span>
                . Set your zero-knowledge passphrase—only your device can
                encrypt or decrypt your folders, secrets, files, and chats.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-3 pt-2">
              <Input
                type="password"
                value={passphrase}
                onChange={(e) => setPassphrase(e.target.value)}
                placeholder="Master Passphrase (min 8 characters)"
                autoFocus
              />
              <Input
                type="password"
                value={confirmPassphrase}
                onChange={(e) => setConfirmPassphrase(e.target.value)}
                placeholder="Confirm Master Passphrase"
              />
              {unlockError && (
                <p className="text-xs text-destructive">{unlockError}</p>
              )}
            </CardContent>
            <CardFooter className="pt-2">
              <Button
                type="submit"
                className="w-full"
                disabled={setupVaultKeyMutation.isPending}
              >
                {setupVaultKeyMutation.isPending
                  ? "Generating 256-bit Vault Key..."
                  : "Create & Unlock Vault"}
              </Button>
            </CardFooter>
          </form>
        </Card>
      </div>
    );
  }

  // Gate 4B: Returning user must unwrap their Master Vault Key into browser RAM.
  if (!isUnlocked || !getUnlockedMasterKey()) {
    const handleUnlock = async (e: React.FormEvent) => {
      e.preventDefault();
      setUnlockError(null);
      if (!authSalt || !encryptedMasterKeyBlob) {
        setUnlockError("Missing encrypted vault key metadata.");
        return;
      }
      setIsUnlocking(true);
      try {
        await unlockExistingVaultKey(
          passphrase,
          authSalt,
          encryptedMasterKeyBlob
        );
        setPassphrase("");
        dispatch(setUnlocked(true));
      } catch (err) {
        setUnlockError(
          err instanceof Error ? err.message : "Failed to unlock vault."
        );
      } finally {
        setIsUnlocking(false);
      }
    };

    return (
      <div className="min-h-screen flex items-center justify-center bg-background text-foreground p-6">
        <Card className="w-full max-w-md">
          <form onSubmit={(e) => void handleUnlock(e)}>
            <CardHeader className="space-y-2">
              <div className="flex items-center justify-between">
                <div className="size-10 rounded-xl bg-primary text-primary-foreground flex items-center justify-center">
                  <Lock className="size-5" />
                </div>
                <Button
                  type="button"
                  size="sm"
                  variant="ghost"
                  onClick={() => void signOutAndClear("Signed out.")}
                  className="gap-1.5"
                >
                  <LogOut className="size-3.5" />
                  Sign Out
                </Button>
              </div>
              <CardTitle className="text-lg">Unlock Encrypted Vault</CardTitle>
              <CardDescription className="text-xs">
                Account:{" "}
                <span className="font-medium text-foreground">
                  {user?.primaryEmailAddress?.emailAddress ?? syncQuery.data.user.email}
                </span>
                . Enter your Vault Master Passphrase to unwrap your encryption
                key into browser RAM.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-3 pt-2">
              <Input
                type="password"
                value={passphrase}
                onChange={(e) => setPassphrase(e.target.value)}
                placeholder="Enter Master Passphrase"
                autoFocus
              />
              {unlockError && (
                <p className="text-xs text-destructive">{unlockError}</p>
              )}
            </CardContent>
            <CardFooter className="pt-2">
              <Button type="submit" className="w-full" disabled={isUnlocking}>
                {isUnlocking ? "Deriving Key..." : "Unlock Vault"}
              </Button>
            </CardFooter>
          </form>
        </Card>
      </div>
    );
  }

  // Passed both Clerk auth AND zero-knowledge Vault Passphrase unlock!
  return <>{children}</>;
}

/**
 * Enforces mandatory Clerk authentication and zero-knowledge Vault Passphrase unlock
 * before rendering the workspace, sidebar, or threads.
 */
export function SecurityGate({ children }: { children: ReactNode }) {
  const clerkConfigured = Boolean(process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY);

  if (!clerkConfigured) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background text-foreground p-6">
        <Card className="w-full max-w-md">
          <CardHeader>
            <CardTitle className="text-base">
              Clerk Authentication Setup Required
            </CardTitle>
            <CardDescription>
              Add <code>NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY</code> and{" "}
              <code>CLERK_SECRET_KEY</code> to <code>frontend/.env.local</code>{" "}
              and <code>backend/.env</code> to enable access to BotChat.
            </CardDescription>
          </CardHeader>
        </Card>
      </div>
    );
  }

  return <AuthenticatedSecurityGate>{children}</AuthenticatedSecurityGate>;
}
