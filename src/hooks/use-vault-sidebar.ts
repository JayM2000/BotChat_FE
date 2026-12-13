"use client";

import { useAuth } from "@clerk/nextjs";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { apiFetch } from "@/lib/api";
import {
  decryptTextAesGcm,
  encryptTextAesGcm,
  getUnlockedMasterKey,
} from "@/lib/crypto";
import { useAppDispatch, useAppSelector } from "@/store";
import { expandGroup, setActiveThreadId } from "@/store/vaultSlice";

export type SidebarGroupKind = "pinned" | "vault" | "chat" | "custom";

export interface DecryptedSidebarGroup {
  id: string;
  name: string;
  kind: SidebarGroupKind;
  sortOrder: number;
}

export interface DecryptedSidebarThread {
  id: string;
  groupId: string | null;
  title: string;
  kind: "vault" | "chat";
  isLocked: boolean;
  visibility: "PRIVATE" | "PUBLIC" | "TEMP_PUBLIC";
  updatedAt: string;
}

interface RawSidebarResponse {
  groups: Array<{
    id: string;
    nameEncrypted: string;
    kind: string;
    sortOrder: number;
  }>;
  threads: Array<{
    id: string;
    groupId: string | null;
    titleEncrypted: string;
    kind: string;
    isLocked: boolean;
    visibility: "PRIVATE" | "PUBLIC" | "TEMP_PUBLIC";
    updatedAt: string;
  }>;
}

/**
 * Loads real VaultGroups and VaultThreads from Neon PostgreSQL,
 * decrypting all group names and thread titles locally using the unlocked Master Key in RAM.
 */
export function useVaultSidebar() {
  const { isLoaded, isSignedIn, userId, getToken } = useAuth();
  const isUnlocked = useAppSelector((state) => state.vaultUi.isUnlocked);
  const activeThreadId = useAppSelector((state) => state.vaultUi.activeThreadId);
  const dispatch = useAppDispatch();
  const queryClient = useQueryClient();

  const sidebarQuery = useQuery({
    queryKey: ["vault-sidebar", userId, isUnlocked],
    enabled: Boolean(isLoaded && isSignedIn && isUnlocked && getUnlockedMasterKey()),
    queryFn: async () => {
      const masterKey = getUnlockedMasterKey();
      if (!masterKey) throw new Error("Vault is locked.");

      const token = await getToken();
      if (!token) throw new Error("Missing Clerk session token.");

      const raw = await apiFetch<RawSidebarResponse>("/api/vault/sidebar", {
        token,
      });

      const groups: DecryptedSidebarGroup[] = await Promise.all(
        raw.groups.map(async (g) => {
          let name = "Encrypted Group";
          try {
            name = await decryptTextAesGcm(g.nameEncrypted, masterKey);
          } catch {
            // Keep safe fallback if ciphertext cannot be decrypted
          }
          return {
            id: g.id,
            name,
            kind: (g.kind as SidebarGroupKind) || "custom",
            sortOrder: g.sortOrder,
          };
        })
      );

      const threads: DecryptedSidebarThread[] = await Promise.all(
        raw.threads.map(async (t) => {
          let title = "Encrypted Thread";
          try {
            title = await decryptTextAesGcm(t.titleEncrypted, masterKey);
          } catch {
            // Keep safe fallback if ciphertext cannot be decrypted
          }
          return {
            id: t.id,
            groupId: t.groupId,
            title,
            kind: t.kind === "chat" ? "chat" : "vault",
            isLocked: t.isLocked,
            visibility: t.visibility,
            updatedAt: t.updatedAt,
          };
        })
      );

      return { groups, threads };
    },
  });

  const createGroupMutation = useMutation({
    mutationFn: async (input: { name: string; kind: SidebarGroupKind }) => {
      const masterKey = getUnlockedMasterKey();
      if (!masterKey) throw new Error("Unlock your vault first.");
      const token = await getToken();
      if (!token) throw new Error("Missing Clerk session token.");

      const nameEncrypted = await encryptTextAesGcm(input.name, masterKey);
      return apiFetch("/api/vault/groups", {
        method: "POST",
        token,
        body: { nameEncrypted, kind: input.kind },
      });
    },
    onSuccess: () => {
      toast.success("Encrypted folder created.");
      void queryClient.invalidateQueries({ queryKey: ["vault-sidebar"] });
    },
    onError: (err) => {
      toast.error(err instanceof Error ? err.message : "Failed to create group.");
    },
  });

  const createThreadMutation = useMutation({
    mutationFn: async (input: {
      groupId: string | null;
      title: string;
      kind: "vault" | "chat";
      isLocked?: boolean;
    }) => {
      const masterKey = getUnlockedMasterKey();
      if (!masterKey) throw new Error("Unlock your vault first.");
      const token = await getToken();
      if (!token) throw new Error("Missing Clerk session token.");

      const titleEncrypted = await encryptTextAesGcm(input.title, masterKey);
      return apiFetch<{ thread: { id: string; groupId: string | null } }>(
        "/api/vault/threads",
        {
          method: "POST",
          token,
          body: {
            groupId: input.groupId,
            titleEncrypted,
            kind: input.kind,
            isLocked: Boolean(input.isLocked),
          },
        }
      );
    },
    onSuccess: (data) => {
      toast.success("Encrypted thread created.");
      if (data.thread.groupId) {
        dispatch(expandGroup(data.thread.groupId));
      }
      dispatch(setActiveThreadId(data.thread.id));
      void queryClient.invalidateQueries({ queryKey: ["vault-sidebar"] });
    },
    onError: (err) => {
      toast.error(err instanceof Error ? err.message : "Failed to create thread.");
    },
  });

  const deleteThreadMutation = useMutation({
    mutationFn: async (threadId: string) => {
      const token = await getToken();
      if (!token) throw new Error("Missing Clerk session token.");
      return apiFetch(`/api/vault/threads/${threadId}`, {
        method: "DELETE",
        token,
      });
    },
    onSuccess: (_data, deletedId) => {
      if (activeThreadId === deletedId) {
        dispatch(setActiveThreadId(null));
      }
      toast.success("Thread deleted.");
      void queryClient.invalidateQueries({ queryKey: ["vault-sidebar"] });
    },
    onError: (err) => {
      toast.error(err instanceof Error ? err.message : "Failed to delete thread.");
    },
  });

  return {
    groups: sidebarQuery.data?.groups ?? [],
    threads: sidebarQuery.data?.threads ?? [],
    isLoading: sidebarQuery.isLoading,
    isError: sidebarQuery.isError,
    createGroup: createGroupMutation,
    createThread: createThreadMutation,
    deleteThread: deleteThreadMutation,
  };
}
