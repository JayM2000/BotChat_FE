import { configureStore } from "@reduxjs/toolkit";
import {
  useDispatch,
  useSelector,
  type TypedUseSelectorHook,
} from "react-redux";
import vaultUiReducer from "./vaultSlice";

/**
 * Creates a fresh Redux Toolkit store instance per client session
 * holding ephemeral UI and vault-lock state.
 */
export function makeStore() {
  return configureStore({
    reducer: {
      vaultUi: vaultUiReducer,
    },
  });
}

// TypeScript helper types inferred directly from the store configuration.
export type AppStore = ReturnType<typeof makeStore>;
export type RootState = ReturnType<AppStore["getState"]>;
export type AppDispatch = AppStore["dispatch"];

// Typed React hooks so components don't repeat RootState/AppDispatch types.
export const useAppDispatch: () => AppDispatch = useDispatch;
export const useAppSelector: TypedUseSelectorHook<RootState> = useSelector;
