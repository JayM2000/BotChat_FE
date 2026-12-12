import { createSlice, type PayloadAction } from "@reduxjs/toolkit";

// Top-level sections controlled by the far-left icon rail.
export type AppSection = "vaults" | "chats" | "links" | "settings";

// Kinds of expandable sidebar groups (Teams-style folders/categories).
export type SidebarGroupKind = "pinned" | "vault" | "chat" | "custom";

export interface SidebarGroup {
  id: string;
  name: string;
  kind: SidebarGroupKind;
  isExpanded: boolean;
}

export interface SidebarThread {
  id: string;
  groupId: string;
  title: string;
  subtitle: string;
  kind: "vault" | "chat";
  isLocked?: boolean;
  visibility?: "PRIVATE" | "PUBLIC" | "TEMP_PUBLIC";
  unreadCount?: number;
  updatedAtLabel: string;
}

// Ephemeral client UI, expandable group/folder state, and vault-lock state managed by Redux.
export interface VaultUiState {
  isUnlocked: boolean;
  activeSection: AppSection;
  activeThreadId: string | null;
  searchQuery: string;
  unlockedLockedThreadIds: string[];
  groups: SidebarGroup[];
  threads: SidebarThread[];
}

const initialGroups: SidebarGroup[] = [
  { id: "grp-pinned", name: "Pinned", kind: "pinned", isExpanded: true },
  { id: "grp-vaults", name: "Storage Vaults", kind: "vault", isExpanded: true },
  { id: "grp-chats", name: "Direct & Group Chats", kind: "chat", isExpanded: true },
];

const initialThreads: SidebarThread[] = [
  {
    id: "thr-passwords",
    groupId: "grp-pinned",
    title: "Passwords & Secrets",
    subtitle: "Cloud Production DB · Key masked",
    kind: "vault",
    visibility: "PRIVATE",
    updatedAtLabel: "10:42 AM",
  },
  {
    id: "thr-temp-staging",
    groupId: "grp-pinned",
    title: "Temp Share Staging",
    subtitle: "Product_Demo_v2.mp4 · 1/3 views",
    kind: "vault",
    visibility: "TEMP_PUBLIC",
    updatedAtLabel: "09:18 AM",
  },
  {
    id: "thr-personal-ids",
    groupId: "grp-vaults",
    title: "Personal IDs",
    subtitle: "Secondary PIN required",
    kind: "vault",
    isLocked: true,
    visibility: "PRIVATE",
    updatedAtLabel: "Yesterday",
  },
  {
    id: "thr-media-archive",
    groupId: "grp-vaults",
    title: "Media Archive",
    subtitle: "Encrypted photos & videos",
    kind: "vault",
    visibility: "PRIVATE",
    updatedAtLabel: "Yesterday",
  },
  {
    id: "thr-chat-sarah",
    groupId: "grp-chats",
    title: "Sarah M.",
    subtitle: "Sent Signed_Agreement.pdf",
    kind: "chat",
    unreadCount: 2,
    updatedAtLabel: "10:41 AM",
  },
  {
    id: "thr-chat-dev",
    groupId: "grp-chats",
    title: "Dev Team",
    subtitle: "Check the temp staging snippet",
    kind: "chat",
    updatedAtLabel: "Yesterday",
  },
];

const initialState: VaultUiState = {
  isUnlocked: false,
  activeSection: "vaults",
  activeThreadId: null,
  searchQuery: "",
  unlockedLockedThreadIds: [],
  groups: initialGroups,
  threads: initialThreads,
};

const vaultSlice = createSlice({
  name: "vaultUi",
  initialState,
  reducers: {
    setUnlocked(state, action: PayloadAction<boolean>) {
      state.isUnlocked = action.payload;
      if (!action.payload) {
        state.unlockedLockedThreadIds = [];
      }
    },
    setActiveSection(state, action: PayloadAction<AppSection>) {
      state.activeSection = action.payload;
    },
    setActiveThreadId(state, action: PayloadAction<string | null>) {
      state.activeThreadId = action.payload;
      // Selecting a thread switches the main detail pane to its conversation/vault view.
      if (action.payload) {
        const match = state.threads.find((t) => t.id === action.payload);
        if (match) {
          state.activeSection = match.kind === "chat" ? "chats" : "vaults";
        }
      }
    },
    setSearchQuery(state, action: PayloadAction<string>) {
      state.searchQuery = action.payload;
    },
    toggleGroupExpanded(state, action: PayloadAction<string>) {
      const group = state.groups.find((g) => g.id === action.payload);
      if (group) {
        group.isExpanded = !group.isExpanded;
      }
    },
    createSidebarGroup(
      state,
      action: PayloadAction<{ id: string; name: string; kind?: SidebarGroupKind }>
    ) {
      state.groups.push({
        id: action.payload.id,
        name: action.payload.name,
        kind: action.payload.kind ?? "custom",
        isExpanded: true,
      });
    },
    createThreadInGroup(
      state,
      action: PayloadAction<{
        id: string;
        groupId: string;
        title: string;
        kind: "vault" | "chat";
      }>
    ) {
      state.threads.unshift({
        id: action.payload.id,
        groupId: action.payload.groupId,
        title: action.payload.title,
        subtitle:
          action.payload.kind === "vault"
            ? "New encrypted vault thread"
            : "New encrypted chat",
        kind: action.payload.kind,
        visibility: action.payload.kind === "vault" ? "PRIVATE" : undefined,
        updatedAtLabel: "Just now",
      });
      // Automatically expand the parent group and open the new thread.
      const group = state.groups.find((g) => g.id === action.payload.groupId);
      if (group) group.isExpanded = true;
      state.activeThreadId = action.payload.id;
      state.activeSection = action.payload.kind === "chat" ? "chats" : "vaults";
    },
    unlockLockedThread(state, action: PayloadAction<string>) {
      if (!state.unlockedLockedThreadIds.includes(action.payload)) {
        state.unlockedLockedThreadIds.push(action.payload);
      }
    },
    lockAllSessionState(state) {
      state.isUnlocked = false;
      state.activeSection = "vaults";
      state.activeThreadId = null;
      state.searchQuery = "";
      state.unlockedLockedThreadIds = [];
    },
  },
});

export const {
  setUnlocked,
  setActiveSection,
  setActiveThreadId,
  setSearchQuery,
  toggleGroupExpanded,
  createSidebarGroup,
  createThreadInGroup,
  unlockLockedThread,
  lockAllSessionState,
} = vaultSlice.actions;

export default vaultSlice.reducer;
