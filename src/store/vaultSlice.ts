import { createSlice, type PayloadAction } from "@reduxjs/toolkit";

// Top-level sections controlled by the far-left icon rail.
export type AppSection = "vaults" | "chats" | "links" | "settings";

// Ephemeral client UI & lock state only (all real groups/threads come from Neon via TanStack Query).
export interface VaultUiState {
  isUnlocked: boolean;
  activeSection: AppSection;
  activeThreadId: string | null;
  searchQuery: string;
  collapsedGroupIds: string[];
  unlockedLockedThreadIds: string[];
}

const initialState: VaultUiState = {
  isUnlocked: false,
  activeSection: "vaults",
  activeThreadId: null,
  searchQuery: "",
  collapsedGroupIds: [],
  unlockedLockedThreadIds: [],
};

const vaultSlice = createSlice({
  name: "vaultUi",
  initialState,
  reducers: {
    setUnlocked(state, action: PayloadAction<boolean>) {
      state.isUnlocked = action.payload;
      if (!action.payload) {
        state.activeThreadId = null;
        state.unlockedLockedThreadIds = [];
      }
    },
    setActiveSection(state, action: PayloadAction<AppSection>) {
      state.activeSection = action.payload;
    },
    setActiveThreadId(state, action: PayloadAction<string | null>) {
      state.activeThreadId = action.payload;
    },
    setSearchQuery(state, action: PayloadAction<string>) {
      state.searchQuery = action.payload;
    },
    toggleGroupExpanded(state, action: PayloadAction<string>) {
      const idx = state.collapsedGroupIds.indexOf(action.payload);
      if (idx >= 0) {
        state.collapsedGroupIds.splice(idx, 1);
      } else {
        state.collapsedGroupIds.push(action.payload);
      }
    },
    expandGroup(state, action: PayloadAction<string>) {
      state.collapsedGroupIds = state.collapsedGroupIds.filter(
        (id) => id !== action.payload
      );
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
      state.collapsedGroupIds = [];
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
  expandGroup,
  unlockLockedThread,
  lockAllSessionState,
} = vaultSlice.actions;

export default vaultSlice.reducer;
