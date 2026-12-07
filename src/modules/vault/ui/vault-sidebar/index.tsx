"use client";

import { ThemeSwitcher } from "@/components/Customs/theme-switcher";
import { Separator } from "@/components/ui/separator";
import { Sidebar, SidebarContent, SidebarFooter } from "@/components/ui/sidebar";
import { MainSection } from "./main-section";
import { PersonalSection } from "./personal-section";

/** Collapsible workspace sidebar with sections and pinned theme toggle. */
export function VaultSidebar() {
  return (
    <Sidebar className="z-40 border-r pt-16" collapsible="icon">
      <SidebarContent className="bg-background">
        <MainSection />
        <Separator />
        <PersonalSection />
      </SidebarContent>
      <SidebarFooter className="bg-background border-t">
        <ThemeSwitcher />
      </SidebarFooter>
    </Sidebar>
  );
}
