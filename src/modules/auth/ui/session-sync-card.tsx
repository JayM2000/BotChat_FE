"use client";

import { UserButton, useAuth, useUser } from "@clerk/nextjs";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Laptop, LogIn, RefreshCw, ShieldAlert, UserPlus } from "lucide-react";
import Link from "next/link";
import { useEffect, useRef } from "react";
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
import { apiFetch } from "@/lib/api";

interface SyncedUserResponse {
  user: {
    id: string;
    clerkUserId: string;
    email: string | null;
    displayName: string | null;
    hasVaultPassphrase: boolean;
  };
  session: {
    id: string;
    clerkSessionId: string;
    deviceName: string;
    lastSeenAt: string;
  } | null;
}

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
  const lastSyncedSessionRef = useRef<string | null>(null);

  const syncMutation = useMutation({
    mutationFn: async () => {
      const token = await getToken();
      if (!token) throw new Error("Missing Clerk session token.");
      return apiFetch<SyncedUserResponse>("/api/auth/sync", {
        method: "POST",
        token,
        body: { deviceName: navigator.platform || "Web Browser" },
      });
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["auth-sessions"] });
    },
    onError: (err) => {
      toast.error(err instanceof Error ? err.message : "Failed to sync session.");
    },
  });

  const sessionsQuery = useQuery({
    queryKey: ["auth-sessions", sessionId],
    enabled: Boolean(isLoaded && isSignedIn && sessionId),
    queryFn: async () => {
      const token = await getToken();
      return apiFetch<{ sessions: DeviceSessionRow[] }>("/api/auth/sessions", {
        token,
      });
    },
  });

  const revokeMutation = useMutation({
    mutationFn: async (dbSessionId: string) => {
      const token = await getToken();
      return apiFetch(`/api/auth/sessions/${dbSessionId}/revoke`, {
        method: "POST",
        token,
      });
    },
    onSuccess: () => {
      toast.success("Device session revoked.");
      void queryClient.invalidateQueries({ queryKey: ["auth-sessions"] });
    },
    onError: () => {
      toast.error("Could not revoke session.");
    },
  });

  useEffect(() => {
    if (
      isLoaded &&
      isSignedIn &&
      sessionId &&
      lastSyncedSessionRef.current !== sessionId
    ) {
      lastSyncedSessionRef.current = sessionId;
      syncMutation.mutate();
    }
  }, [isLoaded, isSignedIn, sessionId, syncMutation]);

  if (!isLoaded) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Authentication &amp; Sessions</CardTitle>
          <CardDescription>Loading Clerk auth state...</CardDescription>
        </CardHeader>
      </Card>
    );
  }

  if (!isSignedIn) {
    return (
      <Card>
        <CardHeader>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <CardTitle className="text-base">
                Account Sign In &amp; Registration (Clerk)
              </CardTitle>
              <CardDescription>
                Sign in or create an account to sync your Clerk User ID &amp;
                Session ID with Neon PostgreSQL.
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

  return (
    <Card>
      <CardHeader>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <CardTitle className="text-base">
                Signed In: {user?.primaryEmailAddress?.emailAddress ?? userId}
              </CardTitle>
              <Badge variant={syncMutation.isSuccess ? "default" : "secondary"}>
                {syncMutation.isPending
                  ? "Syncing to Neon..."
                  : syncMutation.isSuccess
                    ? "Synced to Neon"
                    : syncMutation.isError
                      ? "Sync Pending"
                      : "Authenticated"}
              </Badge>
            </div>
            <CardDescription className="font-mono text-xs">
              Clerk User: {userId} · Session: {sessionId}
            </CardDescription>
          </div>
          <div className="flex items-center gap-2">
            <Button
              size="sm"
              variant="outline"
              onClick={() => syncMutation.mutate()}
              disabled={syncMutation.isPending}
              className="gap-1.5"
            >
              <RefreshCw className="h-3.5 w-3.5" />
              Re-sync
            </Button>
            <UserButton />
          </div>
        </div>
      </CardHeader>

      <CardContent className="space-y-3">
        {syncMutation.isError && (
          <div className="flex items-center gap-2 text-xs text-destructive">
            <ShieldAlert className="h-4 w-4 shrink-0" />
            <span>{syncMutation.error.message}</span>
          </div>
        )}

        <div className="text-xs font-medium text-muted-foreground">
          Active &amp; Recent Device Sessions (Neon PostgreSQL)
        </div>

        {sessionsQuery.isLoading ? (
          <div className="text-xs text-muted-foreground">Loading sessions...</div>
        ) : sessionsQuery.isError ? (
          <div className="text-xs text-muted-foreground">
            Connect Express + Neon PostgreSQL to view stored device sessions.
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
                    <div className="font-mono text-muted-foreground truncate">
                      {sess.clerkSessionId}
                    </div>
                  </div>
                </div>
                {!sess.revokedAt && (
                  <Button
                    size="sm"
                    variant="outline"
                    disabled={revokeMutation.isPending}
                    onClick={() => revokeMutation.mutate(sess.id)}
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

/** Displays Clerk auth controls and Neon session sync status safely. */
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
                to enable Sign In, Sign Up, and Neon session sync.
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
