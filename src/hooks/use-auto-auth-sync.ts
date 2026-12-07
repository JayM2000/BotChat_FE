"use client";

import { useAuth } from "@clerk/nextjs";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { apiFetch } from "@/lib/api";

export interface SyncedUserResponse {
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

/**
 * Silently syncs the authenticated Clerk userId & sessionId into Neon PostgreSQL
 * via Express whenever a session starts or changes. Deduplicated by TanStack Query.
 */
export function useAutoAuthSync() {
  const { isLoaded, isSignedIn, userId, sessionId, getToken } = useAuth();
  const queryClient = useQueryClient();

  return useQuery({
    queryKey: ["auth-sync", userId, sessionId],
    enabled: Boolean(isLoaded && isSignedIn && userId && sessionId),
    staleTime: 5 * 60_000,
    retry: 2,
    refetchOnWindowFocus: false,
    queryFn: async () => {
      const token = await getToken();
      if (!token) throw new Error("Missing Clerk session token.");
      const data = await apiFetch<SyncedUserResponse>("/api/auth/sync", {
        method: "POST",
        token,
        body: { deviceName: navigator.platform || "Web Browser" },
      });
      void queryClient.invalidateQueries({ queryKey: ["auth-sessions"] });
      return data;
    },
  });
}
