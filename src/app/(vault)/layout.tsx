import type { ReactNode } from "react";
import { VaultLayout } from "@/modules/vault/ui/layouts/vault-layout";

export default function Layout({ children }: { children: ReactNode }) {
  return <VaultLayout>{children}</VaultLayout>;
}
