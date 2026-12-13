"use client";

import { useAuth, useClerk } from "@clerk/nextjs";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useCallback, useEffect, useRef } from "react";
import { toast } from "sonner";
import { apiFetch } from "@/lib/api";
import { onAuthInvalidated } from "@/lib/auth-events";
import { lockMasterKeyInMemory } from "@/lib/crypto";
import { getSocketClient } from "@/lib/socket";
import { useAppDispatch } from "@/store";
import { lockAllSessionState } from "@/store/vaultSlice";

export interface SyncedUserResponse {
  user: {
    id: string;
    clerkUserId: string;
    email: string | null;
    displayName: string | null;
    hasVaultPassphrase: boolean;
    authSalt: string | null;
    encryptedMasterKeyBlob: string | null;
  };
  session: {
    id: string;
    clerkSessionId: string;
    deviceName: string;
    lastSeenAt: string;
  } | null;
}

// Module-level guard so multiple 401 errors at once don't trigger signOut() multiple times.
let signOutInFlight = false;

/**
 * Provides clean sign-out helpers that wipe all sensitive client state right away:
 * 1. Clears master encryption keys from RAM.
 * 2. Resets Redux UI/lock state.
 * 3. Clears TanStack Query's in-memory API cache.
 * 4. Disconnects the Socket.IO real-time connection.
 * 5. Signs out of Clerk so the UI flips immediately without a page refresh.
 */
export function useClearAuthAndVault() {
  const { isSignedIn } = useAuth();
  const { signOut } = useClerk();
  const dispatch = useAppDispatch();
  const queryClient = useQueryClient();

  // Wipes local browser state (RAM keys, Redux, Query cache, Socket) without calling Clerk.
  const clearLocalOnly = useCallback(() => {
    lockMasterKeyInMemory();
    dispatch(lockAllSessionState());
    queryClient.clear();
    const socket = getSocketClient();
    if (socket.connected) {
      socket.disconnect();
    }
  }, [dispatch, queryClient]);

  // Full sign-out: wipes local state AND signs out of Clerk in one atomic step.
  const signOutAndClear = useCallback(
    async (reason?: string) => {
      if (signOutInFlight) return;
      signOutInFlight = true;
      try {
        clearLocalOnly();
        if (isSignedIn) {
          await signOut();
        }
        if (reason) {
          toast.info(reason);
        }
      } finally {
        signOutInFlight = false;
      }
    },
    [clearLocalOnly, isSignedIn, signOut]
  );

  return { clearLocalOnly, signOutAndClear };
}

/**
 * Automatically syncs the logged-in Clerk user & session into Neon PostgreSQL
 * in the background (deduplicated by TanStack Query so it never runs twice unnecessarily).
 */
export function useAutoAuthSync() {
  const { isLoaded, isSignedIn, userId, sessionId, getToken } = useAuth();
  const queryClient = useQueryClient();

  return useQuery({
    queryKey: ["auth-sync", userId, sessionId],
    enabled: Boolean(isLoaded && isSignedIn && userId && sessionId),
    staleTime: 5 * 60_000, // Keep synced status fresh for 5 minutes.
    retry: (failureCount, err) => {
      // Never retry if the backend already told us the session is revoked or unauthorized.
      if (
        err instanceof Error &&
        (err.message.includes("revoked") || err.message.includes("Unauthorized"))
      ) {
        return false;
      }
      return failureCount < 2;
    },
    refetchOnWindowFocus: false,
    queryFn: async () => {
      const token = await getToken();
      if (!token) throw new Error("Missing Clerk session token.");
      const data = await apiFetch<SyncedUserResponse>("/api/auth/sync", {
        method: "POST",
        token,
        body: { deviceName: navigator.platform || "Web Browser" },
      });
      // Refresh the Linked Devices list so the current session appears right away.
      void queryClient.invalidateQueries({ queryKey: ["auth-sessions"] });
      return data;
    },
  });
}

/**
 * Master auth watcher mounted once in VaultLayout:
 * - Runs automatic Clerk -> Neon login sync.
 * - Cleans up local state if the user signs out via Clerk's UserButton menu.
 * - Immediately signs out if any API call returns 401 (expired/revoked token).
 * - Connects to Socket.IO so revoking this device from another tab/phone signs it out live.
 */
export function useAuthLifecycle() {
  const { isLoaded, isSignedIn, sessionId, getToken } = useAuth();
  const { clearLocalOnly, signOutAndClear } = useClearAuthAndVault();
  const wasSignedInRef = useRef(false);

  // 1. Run automatic background sync on login.
  useAutoAuthSync();

  // 2. Detect when Clerk switches from signed-in -> signed-out and clear local RAM/caches.
  useEffect(() => {
    if (!isLoaded) return;
    if (wasSignedInRef.current && !isSignedIn) {
      clearLocalOnly();
    }
    wasSignedInRef.current = Boolean(isSignedIn);
  }, [isLoaded, isSignedIn, clearLocalOnly]);

  // 3. Listen globally for 401 Unauthorized / expired-token responses from apiFetch.
  useEffect(() => {
    return onAuthInvalidated((reason) => {
      void signOutAndClear(reason ?? "Your session expired or was revoked.");
    });
  }, [signOutAndClear]);

  // 4. Open an authenticated Socket.IO connection to receive instant remote-revoke pushes.
  useEffect(() => {
    if (!isLoaded || !isSignedIn || !sessionId) return;

    let cancelled = false;
    const socket = getSocketClient();

    // Fired by backend when this session is revoked from another tab/device or webhook.
    const handleRevoked = (payload?: { clerkSessionId?: string }) => {
      if (!payload?.clerkSessionId || payload.clerkSessionId === sessionId) {
        void signOutAndClear("This device session was revoked.");
      }
    };

    // Fired if the socket handshake itself gets rejected because the token/session is invalid.
    const handleConnectError = (err: Error) => {
      if (
        err.message.includes("revoked") ||
        err.message.includes("Unauthorized")
      ) {
        void signOutAndClear("Your session expired or was revoked.");
      }
    };

    socket.on("session:revoked", handleRevoked);
    socket.on("connect_error", handleConnectError);

    // Fetch a fresh Clerk JWT and connect the WebSocket.
    void getToken().then((token) => {
      if (cancelled || !token) return;
      socket.auth = { token };
      if (!socket.connected) {
        socket.connect();
      }
    });

    return () => {
      cancelled = true;
      socket.off("session:revoked", handleRevoked);
      socket.off("connect_error", handleConnectError);
    };
  }, [isLoaded, isSignedIn, sessionId, getToken, signOutAndClear]);
}
