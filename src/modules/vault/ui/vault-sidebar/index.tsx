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
import { Skeleton } from "@/components/ui/skeleton";
import {
  type SidebarGroupKind,
  useVaultSidebar,
} from "@/hooks/use-vault-sidebar";
import { cn } from "@/lib/utils";
import { useAppDispatch, useAppSelector } from "@/store";
import {
  setActiveThreadId,
  setSearchQuery,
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

function formatShortDate(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  return d.toLocaleDateString(undefined, { month: "short", day: "numeric" });
}

/**
 * Teams + WhatsApp style expandable folder/group sidebar powered by real
 * encrypted Neon PostgreSQL data (zero dummy data).
 */
export function VaultSidebar({ onSelectThread }: VaultSidebarProps) {
  const dispatch = useAppDispatch();
  const { activeThreadId, activeSection, searchQuery, collapsedGroupIds } =
    useAppSelector((state) => state.vaultUi);

  const { groups, threads, isLoading, createGroup, createThread } =
    useVaultSidebar();

  const [groupModalOpen, setGroupModalOpen] = useState(false);
  const [newGroupName, setNewGroupName] = useState("");
  const [newGroupKind, setNewGroupKind] = useState<SidebarGroupKind>("vault");

  const [threadModalGroupId, setThreadModalGroupId] = useState<string | null>(
    null
  );
  const [newThreadTitle, setNewThreadTitle] = useState("");
  const [newThreadKind, setNewThreadKind] = useState<"vault" | "chat">("vault");

  const normalizedQuery = searchQuery.trim().toLowerCase();

  const handleCreateGroup = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = newGroupName.trim();
    if (!trimmed) return;
    await createGroup.mutateAsync({ name: trimmed, kind: newGroupKind });
    setNewGroupName("");
    setGroupModalOpen(false);
  };

  const handleCreateThread = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = newThreadTitle.trim();
    if (!trimmed) return;
    await createThread.mutateAsync({
      groupId: threadModalGroupId,
      title: trimmed,
      kind: newThreadKind,
    });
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
      {/* Sidebar Header + "+ New Group" button */}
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
              End-to-end encrypted folders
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

        {/* Live search across decrypted groups and threads */}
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
        <div className="pl-2 pr-3.5 py-2 space-y-2">
          {isLoading ? (
            <div className="space-y-2 p-2">
              <Skeleton className="h-7 w-full rounded-md" />
              <Skeleton className="h-12 w-full rounded-lg" />
              <Skeleton className="h-12 w-full rounded-lg" />
            </div>
          ) : groups.length === 0 && threads.length === 0 ? (
            <div className="p-4 text-center space-y-2">
              <p className="text-xs font-medium">Your encrypted workspace is empty</p>
              <p className="text-[11px] text-muted-foreground">
                Create your first folder (e.g. <em>Storage Vaults</em> or{" "}
                <em>Chats</em>) using <strong>New Group</strong> above.
              </p>
            </div>
          ) : (
            groups.map((group) => {
              const GroupIcon = getGroupIcon(group.kind);
              const groupThreads = threads.filter((t) => {
                if (t.groupId !== group.id) return false;
                if (activeSection === "chats" && t.kind !== "chat") return false;
                if (!normalizedQuery) return true;
                return (
                  t.title.toLowerCase().includes(normalizedQuery) ||
                  group.name.toLowerCase().includes(normalizedQuery)
                );
              });

              const expanded = normalizedQuery
                ? groupThreads.length > 0
                : !collapsedGroupIds.includes(group.id);

              if (normalizedQuery && groupThreads.length === 0) {
                return null;
              }

              return (
                <div key={group.id} className="space-y-1">
                  {/* Expandable Group Header */}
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

                  {/* Collapsible List of Threads inside this Group */}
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
                            Empty folder — click + to add a vault or chat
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
                                <UserAvatar
                                  name={thread.title}
                                  size="sm"
                                  className="mt-0.5 shrink-0"
                                />

                                <div className="min-w-0 flex-1 space-y-0.5">
                                  <div className="flex items-center justify-between gap-1.5">
                                    <span className="text-xs font-medium truncate flex items-center gap-1">
                                      {thread.isLocked && (
                                        <Lock className="size-3 shrink-0 text-amber-500" />
                                      )}
                                      {thread.title}
                                    </span>
                                    <span className="text-[10px] text-muted-foreground shrink-0">
                                      {formatShortDate(thread.updatedAt)}
                                    </span>
                                  </div>

                                  <div className="flex items-center justify-between gap-1.5">
                                    <span className="text-[11px] text-muted-foreground truncate">
                                      {thread.kind === "vault"
                                        ? "Encrypted Vault"
                                        : "Encrypted Chat"}
                                    </span>

                                    {thread.visibility === "TEMP_PUBLIC" && (
                                      <Badge
                                        variant="outline"
                                        className="text-[9px] px-1 py-0 h-4 gap-0.5 border-amber-500/40 text-amber-500 shrink-0"
                                      >
                                        <Clock className="size-2.5" />
                                        Temp
                                      </Badge>
                                    )}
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
            })
          )}
        </div>
      </ScrollArea>

      {/* Dialog: Create New Expandable Group / Folder */}
      <Dialog open={groupModalOpen} onOpenChange={setGroupModalOpen}>
        <DialogContent>
          <form onSubmit={(e) => void handleCreateGroup(e)} className="space-y-4">
            <DialogHeader>
              <DialogTitle>Create Encrypted Folder / Group</DialogTitle>
              <DialogDescription>
                Folder names are encrypted on your device before saving to Neon
                PostgreSQL.
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-2">
              <Input
                value={newGroupName}
                onChange={(e) => setNewGroupName(e.target.value)}
                placeholder="e.g., Pinned, Storage Vaults, Work Docs"
                autoFocus
              />
              <div className="flex gap-1.5 text-xs">
                {(["vault", "chat", "pinned", "custom"] as const).map((k) => (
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
              <Button type="submit" disabled={createGroup.isPending}>
                {createGroup.isPending ? "Encrypting..." : "Create Group"}
              </Button>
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
          <form
            onSubmit={(e) => void handleCreateThread(e)}
            className="space-y-4"
          >
            <DialogHeader>
              <DialogTitle>New Encrypted Thread</DialogTitle>
              <DialogDescription>
                Thread titles are encrypted locally in browser RAM before saving
                to Neon.
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-2">
              <Input
                value={newThreadTitle}
                onChange={(e) => setNewThreadTitle(e.target.value)}
                placeholder="e.g., Passwords, Personal IDs, Sarah..."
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
              <Button type="submit" disabled={createThread.isPending}>
                {createThread.isPending ? "Encrypting..." : "Add Thread"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
