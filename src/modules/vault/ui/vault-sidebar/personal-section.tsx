"use client";

import { Clock, LockKeyhole, Star } from "lucide-react";
import {
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@/components/ui/sidebar";
import { useAppDispatch } from "@/store";
import { setActiveSection } from "@/store/vaultSlice";

const personalItems = [
  { title: "Locked Vaults", section: "vaults" as const, icon: LockKeyhole },
  { title: "Starred Items", section: "vaults" as const, icon: Star },
  { title: "Temp-Public Active", section: "links" as const, icon: Clock },
];

/** Secondary sidebar filters for locked vaults, starred items, and expiring links. */
export function PersonalSection() {
  const dispatch = useAppDispatch();

  return (
    <SidebarGroup>
      <SidebarGroupLabel>Collections</SidebarGroupLabel>
      <SidebarGroupContent>
        <SidebarMenu>
          {personalItems.map((item) => (
            <SidebarMenuItem key={item.title}>
              <SidebarMenuButton
                tooltip={item.title}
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
