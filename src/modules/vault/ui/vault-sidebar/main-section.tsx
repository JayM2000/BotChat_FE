"use client";

import {
  Link2,
  MessageSquare,
  Settings,
  Shield,
} from "lucide-react";
import {
  SidebarGroup,
  SidebarGroupContent,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@/components/ui/sidebar";
import { useAppDispatch, useAppSelector } from "@/store";
import { type AppSection, setActiveSection } from "@/store/vaultSlice";

const mainItems: Array<{
  title: string;
  section: AppSection;
  icon: typeof Shield;
}> = [
  { title: "Vaults", section: "vaults", icon: Shield },
  { title: "Chats", section: "chats", icon: MessageSquare },
  { title: "Shared Links", section: "links", icon: Link2 },
  { title: "Security & Keys", section: "settings", icon: Settings },
];

/** Primary sidebar navigation switching between Vaults, Chats, Links, and Settings. */
export function MainSection() {
  const dispatch = useAppDispatch();
  const activeSection = useAppSelector((state) => state.vaultUi.activeSection);

  return (
    <SidebarGroup>
      <SidebarGroupContent>
        <SidebarMenu>
          {mainItems.map((item) => (
            <SidebarMenuItem key={item.section}>
              <SidebarMenuButton
                tooltip={item.title}
                isActive={activeSection === item.section}
                onClick={() => dispatch(setActiveSection(item.section))}
              >
                <item.icon />
                <span className="text-sm">{item.title}</span>
              </SidebarMenuButton>
            </SidebarMenuItem>
          ))}
        </SidebarMenu>
      </SidebarGroupContent>
    </SidebarGroup>
  );
}
