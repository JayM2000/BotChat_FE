"use client";

import { useQuery } from "@tanstack/react-query";
import { Database, KeyRound, Server, ShieldCheck } from "lucide-react";
import { Suspense } from "react";
import { ErrorBoundary } from "react-error-boundary";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
import { SessionSyncCard } from "@/modules/auth/ui/session-sync-card";
import { useAppSelector } from "@/store";

function WorkspaceStatusContent() {
  // Read live vault lock & active sidebar tab state from Redux.
  const isUnlocked = useAppSelector((state) => state.vaultUi.isUnlocked);
  const activeSection = useAppSelector((state) => state.vaultUi.activeSection);

  // Poll/check public backend health endpoint via TanStack Query.
  const apiHealthQuery = useQuery({
    queryKey: ["backend-api-health"],
    queryFn: async () => {
      const base = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4000";
      const res = await fetch(`${base}/api/health`);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      return (await res.json()) as {
        ok: boolean;
        service: string;
        database?: string;
        clerkConfigured?: boolean;
      };
    },
    retry: false,
  });

  return (
    <div className="h-full overflow-y-auto p-4 md:p-6">
      <div className="max-w-5xl mx-auto space-y-6">
      {/* Top workspace summary card */}
      <Card>
        <CardHeader>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <Badge variant="secondary" className="gap-1.5">
              <ShieldCheck className="size-3.5" />
              Active View: {activeSection.toUpperCase()}
            </Badge>
            <Badge variant={isUnlocked ? "default" : "outline"}>
              {isUnlocked ? "Keys Active in RAM" : "Vault Locked"}
            </Badge>
          </div>
          <CardTitle className="text-xl">
            Encrypted Cloud Vault &amp; Real-Time Chat
          </CardTitle>
          <CardDescription>
            Modular UI aligned with feature modules, Express API + Neon PostgreSQL,
            Clerk auth sync, TanStack Query, Redux Toolkit, and Motion.dev.
          </CardDescription>
        </CardHeader>
      </Card>

      {/* Account sign-in / linked devices & session revocation card */}
      <SessionSyncCard />

      <Separator />

      {/* Bottom status cards: Client RAM E2EE status & Express + Neon status */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle className="text-base flex items-center gap-2">
                <KeyRound className="size-4" />
                Client-Side E2EE Engine
              </CardTitle>
              <Badge variant="default">In-Memory Keys</Badge>
            </div>
            <CardDescription>
              AES-256-GCM encryption in browser RAM before upload to Neon PostgreSQL.
            </CardDescription>
          </CardHeader>
          <CardContent className="text-xs text-muted-foreground">
            Status: {isUnlocked ? "Master key active in RAM." : "Locked (no keys in RAM)."}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle className="text-base flex items-center gap-2">
                <Database className="size-4" />
                Express + Neon PostgreSQL
              </CardTitle>
              <Badge variant={apiHealthQuery.isSuccess ? "default" : "outline"}>
                {apiHealthQuery.isLoading
                  ? "Checking"
                  : apiHealthQuery.isSuccess
                    ? "Online"
                    : "Offline"}
              </Badge>
            </div>
            <CardDescription>
              Cloud-only Neon PostgreSQL persistence + Clerk JWT verification &amp; webhooks.
            </CardDescription>
          </CardHeader>
          <CardContent className="text-xs text-muted-foreground flex items-center gap-1.5">
            <Server className="size-3.5 shrink-0" />
            {apiHealthQuery.isSuccess
              ? `Connected to ${apiHealthQuery.data.service} (Clerk backend: ${apiHealthQuery.data.clerkConfigured ? "ready" : "missing key"}).`
              : "Set Neon DATABASE_URL & Clerk keys in backend/.env and run `npm run dev`."}
          </CardContent>
        </Card>
      </div>
      </div>
    </div>
  );
}

/**
 * Wraps the workspace status section in Suspense (loading skeleton) and ErrorBoundary.
 */
export function WorkspaceStatusSection() {
  return (
    <Suspense fallback={<Skeleton className="h-48 w-full rounded-xl" />}>
      <ErrorBoundary
        fallback={
          <p className="text-sm text-destructive">
            Failed to load workspace status.
          </p>
        }
      >
        <WorkspaceStatusContent />
      </ErrorBoundary>
    </Suspense>
  );
}
