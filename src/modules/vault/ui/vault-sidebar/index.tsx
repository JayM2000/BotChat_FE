"use client";

import {
  ChevronDown,
  ChevronRight,
  Clock,
  Folder,
  FolderPlus,
  Lock,
  MessageSquare,
  Pin,
  Plus,
  Search,
  Shield,
} from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";
import { UserAvatar } from "@/components/Customs/user-avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { cn } from "@/lib/utils";
import { useAppDispatch, useAppSelector } from "@/store";
import {
  createSidebarGroup,
  createThreadInGroup,
  setActiveThreadId,
  setSearchQuery,
  type SidebarGroupKind,
  toggleGroupExpanded,
} from "@/store/vaultSlice";

interface VaultSidebarProps {
  onSelectThread?: () => void;
}

function getGroupIcon(kind: SidebarGroupKind) {
  if (kind === "pinned") return Pin;
  if (kind === "vault") return Shield;
  if (kind === "chat") return MessageSquare;
  return Folder;
}

/**
 * Teams + WhatsApp style expandable folder/group sidebar:
 * - Users can expand/collapse groups (Pinned, Storage Vaults, Chats, Custom Groups).
 * - Users can create new custom groups and add vault or chat threads inside any group.
 */
export function VaultSidebar({ onSelectThread }: VaultSidebarProps) {
  const dispatch = useAppDispatch();
  const { groups, threads, activeThreadId, activeSection, searchQuery } =
    useAppSelector((state) => state.vaultUi);

  // Dialog state for creating a new expandable folder/group.
  const [groupModalOpen, setGroupModalOpen] = useState(false);
  const [newGroupName, setNewGroupName] = useState("");
  const [newGroupKind, setNewGroupKind] = useState<SidebarGroupKind>("custom");

  // Dialog state for creating a new vault or chat thread inside a specific group.
  const [threadModalGroupId, setThreadModalGroupId] = useState<string | null>(
    null
  );
  const [newThreadTitle, setNewThreadTitle] = useState("");
  const [newThreadKind, setNewThreadKind] = useState<"vault" | "chat">("vault");

  const normalizedQuery = searchQuery.trim().toLowerCase();

  const handleCreateGroup = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = newGroupName.trim();
    if (!trimmed) return;
    dispatch(
      createSidebarGroup({
        id: `grp-${Date.now()}`,
        name: trimmed,
        kind: newGroupKind,
      })
    );
    setNewGroupName("");
    setGroupModalOpen(false);
  };

  const handleCreateThread = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = newThreadTitle.trim();
    if (!trimmed || !threadModalGroupId) return;
    dispatch(
      createThreadInGroup({
        id: `thr-${Date.now()}`,
        groupId: threadModalGroupId,
        title: trimmed,
        kind: newThreadKind,
      })
    );
    setNewThreadTitle("");
    setThreadModalGroupId(null);
    onSelectThread?.();
  };

  const openNewThreadForGroup = (groupId: string, kind: SidebarGroupKind) => {
    setNewThreadKind(kind === "chat" ? "chat" : "vault");
    setThreadModalGroupId(groupId);
  };

  return (
    <div className="w-full md:w-72 lg:w-80 shrink-0 border-r bg-background flex flex-col h-full min-h-0 overflow-hidden">
      {/* Sidebar Header + "+ Group" button */}
      <div className="p-3.5 border-b space-y-3">
        <div className="flex items-center justify-between gap-2">
          <div>
            <h2 className="text-base font-semibold tracking-tight">
              {activeSection === "chats"
                ? "Chats & Folders"
                : activeSection === "links"
                  ? "Shared Links"
                  : activeSection === "settings"
                    ? "Security & Keys"
                    : "Vaults & Chats"}
            </h2>
            <p className="text-[11px] text-muted-foreground">
              Expandable folders for storage &amp; chats
            </p>
          </div>
          <Button
            size="sm"
            variant="outline"
            onClick={() => setGroupModalOpen(true)}
            className="gap-1.5 h-8"
          >
            <FolderPlus className="size-3.5" />
            New Group
          </Button>
        </div>

        {/* Inline thread/folder search */}
        <div className="relative">
          <Search className="size-3.5 text-muted-foreground absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <Input
            value={searchQuery}
            onChange={(e) => dispatch(setSearchQuery(e.target.value))}
            placeholder="Search groups, vaults, or chats..."
            className="pl-8 h-8 text-xs"
          />
        </div>
      </div>

      {/* Scrollable Expandable Groups & Nested Threads */}
      <ScrollArea className="flex-1 min-h-0">
        <div className="pr-3 py-2 space-y-2">
          {groups.map((group) => {
            const GroupIcon = getGroupIcon(group.kind);
            const groupThreads = threads.filter((t) => {
              if (t.groupId !== group.id) return false;
              if (activeSection === "chats" && t.kind !== "chat") return false;
              if (!normalizedQuery) return true;
              return (
                t.title.toLowerCase().includes(normalizedQuery) ||
                t.subtitle.toLowerCase().includes(normalizedQuery) ||
                group.name.toLowerCase().includes(normalizedQuery)
              );
            });

            // Auto-expand when user is searching and there are matching threads.
            const expanded = normalizedQuery
              ? groupThreads.length > 0
              : group.isExpanded;

            if (normalizedQuery && groupThreads.length === 0) {
              return null;
            }

            return (
              <div key={group.id} className="space-y-1">
                {/* Expandable Group Header (like Microsoft Teams Pinned / Your teams) */}
                <div className="group flex items-center justify-between px-1.5 py-1 rounded-md hover:bg-muted/50">
                  <button
                    type="button"
                    aria-expanded={expanded}
                    onClick={() => dispatch(toggleGroupExpanded(group.id))}
                    className="flex items-center gap-1.5 text-xs font-semibold text-muted-foreground hover:text-foreground flex-1 text-left min-w-0"
                  >
                    {expanded ? (
                      <ChevronDown className="size-3.5 shrink-0" />
                    ) : (
                      <ChevronRight className="size-3.5 shrink-0" />
                    )}
                    <GroupIcon className="size-3.5 shrink-0" />
                    <span className="truncate">{group.name}</span>
                    <span className="text-[10px] font-normal opacity-75">
                      ({groupThreads.length})
                    </span>
                  </button>

                  <button
                    type="button"
                    title={`Add thread to ${group.name}`}
                    onClick={() => openNewThreadForGroup(group.id, group.kind)}
                    className="opacity-70 hover:opacity-100 p-1 rounded hover:bg-muted text-muted-foreground hover:text-foreground"
                  >
                    <Plus className="size-3.5" />
                  </button>
                </div>

                {/* Collapsible List of Chats / Vault Threads inside this Group */}
                <AnimatePresence initial={false}>
                  {expanded && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: "auto" }}
                      exit={{ opacity: 0, height: 0 }}
                      transition={{ duration: 0.18 }}
                      className="overflow-hidden pl-2 space-y-0.5"
                    >
                      {groupThreads.length === 0 ? (
                        <div className="px-3 py-2 text-[11px] text-muted-foreground italic">
                          Empty group — click + to add a vault or chat
                        </div>
                      ) : (
                        groupThreads.map((thread) => {
                          const isSelected = activeThreadId === thread.id;
                          return (
                            <button
                              key={thread.id}
                              type="button"
                              onClick={() => {
                                dispatch(setActiveThreadId(thread.id));
                                onSelectThread?.();
                              }}
                              className={cn(
                                "w-full flex items-start gap-2.5 p-2 rounded-lg text-left transition-colors",
                                isSelected
                                  ? "bg-accent text-accent-foreground"
                                  : "hover:bg-muted/60"
                              )}
                            >
                              <UserAvatar name={thread.title} size="sm" className="mt-0.5 shrink-0" />

                              <div className="min-w-0 flex-1 space-y-0.5">
                                <div className="flex items-center justify-between gap-1.5">
                                  <span className="text-xs font-medium truncate flex items-center gap-1">
                                    {thread.isLocked && (
                                      <Lock className="size-3 shrink-0 text-amber-500" />
                                    )}
                                    {thread.title}
                                  </span>
                                  <span className="text-[10px] text-muted-foreground shrink-0">
                                    {thread.updatedAtLabel}
                                  </span>
                                </div>

                                <div className="flex items-center justify-between gap-1.5">
                                  <span className="text-[11px] text-muted-foreground truncate">
                                    {thread.subtitle}
                                  </span>

                                  {thread.unreadCount ? (
                                    <span className="px-1.5 py-0.2 rounded-full text-[10px] font-medium bg-primary text-primary-foreground shrink-0">
                                      {thread.unreadCount}
                                    </span>
                                  ) : thread.visibility === "TEMP_PUBLIC" ? (
                                    <Badge
                                      variant="outline"
                                      className="text-[9px] px-1 py-0 h-4 gap-0.5 border-amber-500/40 text-amber-500 shrink-0"
                                    >
                                      <Clock className="size-2.5" />
                                      Temp
                                    </Badge>
                                  ) : null}
                                </div>
                              </div>
                            </button>
                          );
                        })
                      )}
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            );
          })}
        </div>
      </ScrollArea>

      {/* Dialog: Create New Expandable Group / Folder */}
      <Dialog open={groupModalOpen} onOpenChange={setGroupModalOpen}>
        <DialogContent>
          <form onSubmit={handleCreateGroup} className="space-y-4">
            <DialogHeader>
              <DialogTitle>Create Folder / Group</DialogTitle>
              <DialogDescription>
                Organize storage vaults or chats into collapsible sidebar groups.
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-2">
              <Input
                value={newGroupName}
                onChange={(e) => setNewGroupName(e.target.value)}
                placeholder="e.g., Work Docs, Family, Client Vaults"
                autoFocus
              />
              <div className="flex gap-1.5 text-xs">
                {(["custom", "vault", "chat", "pinned"] as const).map((k) => (
                  <button
                    key={k}
                    type="button"
                    onClick={() => setNewGroupKind(k)}
                    className={cn(
                      "px-2.5 py-1 rounded-md border capitalize",
                      newGroupKind === k
                        ? "bg-primary text-primary-foreground border-primary"
                        : "bg-background border-border"
                    )}
                  >
                    {k}
                  </button>
                ))}
              </div>
            </div>
            <DialogFooter>
              <Button type="submit">Create Group</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Dialog: Create New Vault or Chat Thread inside Chosen Group */}
      <Dialog
        open={Boolean(threadModalGroupId)}
        onOpenChange={(open) => {
          if (!open) setThreadModalGroupId(null);
        }}
      >
        <DialogContent>
          <form onSubmit={handleCreateThread} className="space-y-4">
            <DialogHeader>
              <DialogTitle>New Thread in Group</DialogTitle>
              <DialogDescription>
                Add an encrypted storage vault or a chat conversation inside this folder.
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-2">
              <Input
                value={newThreadTitle}
                onChange={(e) => setNewThreadTitle(e.target.value)}
                placeholder="Thread or contact name..."
                autoFocus
              />
              <div className="flex gap-2 text-xs">
                <button
                  type="button"
                  onClick={() => setNewThreadKind("vault")}
                  className={cn(
                    "px-3 py-1 rounded-md border",
                    newThreadKind === "vault"
                      ? "bg-primary text-primary-foreground border-primary"
                      : "bg-background border-border"
                  )}
                >
                  Storage Vault
                </button>
                <button
                  type="button"
                  onClick={() => setNewThreadKind("chat")}
                  className={cn(
                    "px-3 py-1 rounded-md border",
                    newThreadKind === "chat"
                      ? "bg-primary text-primary-foreground border-primary"
                      : "bg-background border-border"
                  )}
                >
                  Chat
                </button>
              </div>
            </div>
            <DialogFooter>
              <Button type="submit">Add Thread</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
