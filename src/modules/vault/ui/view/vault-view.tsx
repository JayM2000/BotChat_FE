import { WorkspaceStatusSection } from "../sections/workspace-status-section";

/** Main view composed of modular workspace sections. */
export function VaultView() {
  return (
    <div className="w-full">
      <WorkspaceStatusSection />
    </div>
  );
}
