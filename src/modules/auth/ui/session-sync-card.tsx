"use client";

import { UserButton, useAuth, useUser } from "@clerk/nextjs";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Laptop, LogIn, LogOut, ShieldAlert, UserPlus } from "lucide-react";
import Link from "next/link";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button, buttonVariants } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  useAutoAuthSync,
  useClearAuthAndVault,
} from "@/hooks/use-auto-auth-sync";
import { apiFetch } from "@/lib/api";

// Shape of each device session returned by GET /api/auth/sessions.
interface DeviceSessionRow {
  id: string;
  clerkSessionId: string;
  deviceName: string;
  lastSeenAt: string;
  revokedAt: string | null;
  isCurrent: boolean;
}

function SessionSyncCardInner() {
  const { isLoaded, isSignedIn, userId, sessionId, getToken } = useAuth();
  const { user } = useUser();
  const queryClient = useQueryClient();

  // Reads the background auto-sync status and provides the shared immediate sign-out helper.
  const syncQuery = useAutoAuthSync();
  const { signOutAndClear } = useClearAuthAndVault();

  // Fetch all active and past device sessions stored in Neon PostgreSQL.
  const sessionsQuery = useQuery({
    queryKey: ["auth-sessions", sessionId],
    enabled: Boolean(isLoaded && isSignedIn && sessionId),
    queryFn: async () => {
      const token = await getToken();
      if (!token) throw new Error("Missing Clerk session token.");
      return apiFetch<{ sessions: DeviceSessionRow[] }>("/api/auth/sessions", {
        token,
      });
    },
  });

  // Revoke a specific device session in Neon + Clerk.
  // If the user revokes their CURRENT browser session, sign out and clear UI immediately.
  const revokeMutation = useMutation({
    mutationFn: async ({
      dbSessionId,
    }: {
      dbSessionId: string;
      isCurrent: boolean;
    }) => {
      const token = await getToken();
      if (!token) throw new Error("Missing Clerk session token.");
      return apiFetch(`/api/auth/sessions/${dbSessionId}/revoke`, {
        method: "POST",
        token,
      });
    },
    onSuccess: async (_data, variables) => {
      if (variables.isCurrent) {
        await signOutAndClear("Current session revoked. You have been signed out.");
        return;
      }
      toast.success("Device session revoked.");
      void queryClient.invalidateQueries({ queryKey: ["auth-sessions"] });
    },
    onError: (err) => {
      toast.error(err instanceof Error ? err.message : "Could not revoke session.");
    },
  });

  // Explicit Sign Out button: marks session revoked on backend, then clears client & Clerk state immediately.
  const logoutMutation = useMutation({
    mutationFn: async () => {
      const token = await getToken();
      if (token) {
        await apiFetch("/api/auth/logout", { method: "POST", token }).catch(
          () => undefined
        );
      }
    },
    onSettled: async () => {
      await signOutAndClear("Signed out.");
    },
  });

  // Show a brief loading state while Clerk finishes initializing on mount.
  if (!isLoaded) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Account &amp; Linked Devices</CardTitle>
          <CardDescription>Checking session...</CardDescription>
        </CardHeader>
      </Card>
    );
  }

  // Logged-out view: show Sign In and Register buttons right away.
  if (!isSignedIn) {
    return (
      <Card>
        <CardHeader>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <CardTitle className="text-base">
                Account Sign In &amp; Registration
              </CardTitle>
              <CardDescription>
                Sign in or create an account to access your encrypted cloud
                vaults and linked devices.
              </CardDescription>
            </div>
            <div className="flex items-center gap-2">
              <Link
                href="/sign-in"
                className={buttonVariants({ size: "sm", variant: "outline" })}
              >
                <LogIn className="h-3.5 w-3.5" />
                Sign In
              </Link>
              <Link href="/sign-up" className={buttonVariants({ size: "sm" })}>
                <UserPlus className="h-3.5 w-3.5" />
                Register
              </Link>
            </div>
          </div>
        </CardHeader>
      </Card>
    );
  }

  // Logged-in view: show account status, Sign Out button, and Linked Devices list.
  return (
    <Card>
      <CardHeader>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <CardTitle className="text-base">
                {user?.primaryEmailAddress?.emailAddress ?? userId}
              </CardTitle>
              <Badge variant={syncQuery.isSuccess ? "default" : "secondary"}>
                {syncQuery.isFetching
                  ? "Connecting..."
                  : syncQuery.isSuccess
                    ? "Active"
                    : syncQuery.isError
                      ? "Offline"
                      : "Signed In"}
              </Badge>
            </div>
            <CardDescription className="text-xs">
              Your account and active browser sessions are synced automatically.
            </CardDescription>
          </div>
          <div className="flex items-center gap-2">
            <Button
              size="sm"
              variant="outline"
              disabled={logoutMutation.isPending}
              onClick={() => logoutMutation.mutate()}
              className="gap-1.5"
            >
              <LogOut className="h-3.5 w-3.5" />
              Sign Out
            </Button>
            <UserButton />
          </div>
        </div>
      </CardHeader>

      <CardContent className="space-y-3">
        {/* If automatic sync failed (e.g., backend was restarting), offer a quick Retry button. */}
        {syncQuery.isError && (
          <div className="flex items-center justify-between gap-2 text-xs text-destructive">
            <span className="flex items-center gap-2">
              <ShieldAlert className="h-4 w-4 shrink-0" />
              {syncQuery.error.message}
            </span>
            <Button
              size="sm"
              variant="outline"
              onClick={() => void syncQuery.refetch()}
            >
              Retry
            </Button>
          </div>
        )}

        <div className="text-xs font-medium text-muted-foreground">
          Linked Devices &amp; Active Sessions
        </div>

        {sessionsQuery.isLoading ? (
          <div className="text-xs text-muted-foreground">Loading devices...</div>
        ) : sessionsQuery.isError ? (
          <div className="text-xs text-muted-foreground">
            Unable to reach server to list linked devices.
          </div>
        ) : (
          <div className="space-y-2">
            {(sessionsQuery.data?.sessions ?? []).map((sess) => (
              <div
                key={sess.id}
                className="flex flex-wrap items-center justify-between gap-2 border rounded-lg p-2.5 text-xs"
              >
                <div className="flex items-center gap-2 min-w-0">
                  <Laptop className="h-4 w-4 shrink-0 text-muted-foreground" />
                  <div className="min-w-0">
                    <div className="font-medium flex items-center gap-1.5">
                      {sess.deviceName}
                      {sess.isCurrent && <Badge variant="secondary">Current</Badge>}
                      {sess.revokedAt && <Badge variant="outline">Revoked</Badge>}
                    </div>
                    <div className="text-muted-foreground">
                      Last active: {new Date(sess.lastSeenAt).toLocaleString()}
                    </div>
                  </div>
                </div>
                {/* Only active (non-revoked) sessions show a Revoke button. */}
                {!sess.revokedAt && (
                  <Button
                    size="sm"
                    variant="outline"
                    disabled={revokeMutation.isPending}
                    onClick={() =>
                      revokeMutation.mutate({
                        dbSessionId: sess.id,
                        isCurrent: sess.isCurrent,
                      })
                    }
                  >
                    Revoke
                  </Button>
                )}
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}

/**
 * Wrapper that avoids calling Clerk hooks when Clerk keys haven't been added to .env.local yet.
 */
export function SessionSyncCard() {
  const clerkConfigured = Boolean(process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY);

  if (!clerkConfigured) {
    return (
      <Card>
        <CardHeader>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <CardTitle className="text-base">
                Clerk Authentication Setup Required
              </CardTitle>
              <CardDescription>
                Add your Clerk Publishable &amp; Secret keys to{" "}
                <code>frontend/.env.local</code> and <code>backend/.env</code>{" "}
                to enable Sign In, Sign Up, and automatic session tracking.
              </CardDescription>
            </div>
            <div className="flex gap-2">
              <Link
                href="/sign-in"
                className={buttonVariants({ size: "sm", variant: "outline" })}
              >
                Sign In Route
              </Link>
              <Link
                href="/sign-up"
                className={buttonVariants({ size: "sm", variant: "outline" })}
              >
                Sign Up Route
              </Link>
            </div>
          </div>
        </CardHeader>
      </Card>
    );
  }

  return <SessionSyncCardInner />;
}
