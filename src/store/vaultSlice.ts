import { createSlice, type PayloadAction } from "@reduxjs/toolkit";

export type AppSection = "vaults" | "chats" | "links" | "settings";

export interface VaultUiState {
  isUnlocked: boolean;
  activeSection: AppSection;
  activeThreadId: string | null;
  unlockedLockedThreadIds: string[];
}

const initialState: VaultUiState = {
  isUnlocked: false,
  activeSection: "vaults",
  activeThreadId: null,
  unlockedLockedThreadIds: [],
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
    },
    unlockLockedThread(state, action: PayloadAction<string>) {
      if (!state.unlockedLockedThreadIds.includes(action.payload)) {
        state.unlockedLockedThreadIds.push(action.payload);
      }
    },
    lockAllSessionState(state) {
      state.isUnlocked = false;
      state.unlockedLockedThreadIds = [];
    },
  },
});

export const {
  setUnlocked,
  setActiveSection,
  setActiveThreadId,
  unlockLockedThread,
  lockAllSessionState,
} = vaultSlice.actions;

export default vaultSlice.reducer;
