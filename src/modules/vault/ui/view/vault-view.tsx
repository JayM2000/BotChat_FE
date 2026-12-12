"use client";

import { useAppSelector } from "@/store";
import { ThreadDetailSection } from "../sections/thread-detail-section";
import { WorkspaceStatusSection } from "../sections/workspace-status-section";

/**
 * Main right-hand view: shows the selected Vault/Chat thread when open,
 * or the Workspace Overview & Account/Linked Devices panel otherwise.
 */
export function VaultView() {
  const { activeThreadId, activeSection } = useAppSelector(
    (state) => state.vaultUi
  );

  const showThread =
    Boolean(activeThreadId) &&
    (activeSection === "vaults" || activeSection === "chats");

  return (
    <div className="w-full h-full">
      {showThread ? <ThreadDetailSection /> : <WorkspaceStatusSection />}
    </div>
  );
}
