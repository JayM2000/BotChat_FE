"use client";

import { UserButton, useAuth, useUser } from "@clerk/nextjs";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Laptop, LogIn, ShieldAlert, UserPlus } from "lucide-react";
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
import { useAutoAuthSync } from "@/hooks/use-auto-auth-sync";
import { apiFetch } from "@/lib/api";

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

  const syncQuery = useAutoAuthSync();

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
          <UserButton />
        </div>
      </CardHeader>

      <CardContent className="space-y-3">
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

/** Displays Clerk auth controls and automatic linked-device management. */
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
