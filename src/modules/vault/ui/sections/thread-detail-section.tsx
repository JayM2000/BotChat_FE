"use client";

import {
  ArrowLeft,
  Clock,
  Lock,
  MessageSquare,
  Paperclip,
  Send,
  Shield,
  Trash2,
} from "lucide-react";
import { UserAvatar } from "@/components/Customs/user-avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { useVaultSidebar } from "@/hooks/use-vault-sidebar";
import { useAppDispatch, useAppSelector } from "@/store";
import { setActiveThreadId } from "@/store/vaultSlice";

/**
 * Full-bleed edge-to-edge right-hand pane displaying a real encrypted Vault
 * or Chat thread loaded from Neon PostgreSQL.
 */
export function ThreadDetailSection() {
  const dispatch = useAppDispatch();
  const activeThreadId = useAppSelector((state) => state.vaultUi.activeThreadId);
  const { threads, groups, deleteThread } = useVaultSidebar();

  const thread = threads.find((t) => t.id === activeThreadId);
  if (!thread) return null;

  const group = groups.find((g) => g.id === thread.groupId);

  return (
    <div className="w-full h-full min-h-0 flex flex-col bg-background">
      {/* Flush Top Thread Header */}
      <header className="h-16 shrink-0 border-b px-4 flex items-center justify-between gap-3 bg-background">
        <div className="flex items-center gap-3 min-w-0">
          <Button
            size="icon"
            variant="ghost"
            aria-label="Back to overview"
            onClick={() => dispatch(setActiveThreadId(null))}
            className="shrink-0"
          >
            <ArrowLeft className="size-4" />
          </Button>
          <UserAvatar name={thread.title} size="default" className="shrink-0" />
          <div className="min-w-0">
            <div className="text-sm font-semibold truncate flex items-center gap-1.5">
              {thread.kind === "vault" ? (
                <Shield className="size-3.5 text-primary shrink-0" />
              ) : (
                <MessageSquare className="size-3.5 text-primary shrink-0" />
              )}
              <span className="truncate">{thread.title}</span>
            </div>
            <div className="text-xs text-muted-foreground truncate">
              {group?.name ?? "General"} ·{" "}
              {thread.kind === "vault"
                ? "Encrypted Storage Vault"
                : "End-to-End Encrypted Chat"}
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {thread.isLocked && (
            <Badge
              variant="outline"
              className="gap-1 border-amber-500/40 text-amber-500"
            >
              <Lock className="size-3" />
              Locked
            </Badge>
          )}
          {thread.visibility === "TEMP_PUBLIC" ? (
            <Badge
              variant="outline"
              className="gap-1 border-amber-500/40 text-amber-500"
            >
              <Clock className="size-3" />
              Temp Public
            </Badge>
          ) : (
            <Badge variant="secondary">{thread.visibility}</Badge>
          )}
          <Button
            size="icon"
            variant="ghost"
            aria-label="Delete thread"
            disabled={deleteThread.isPending}
            onClick={() => deleteThread.mutate(thread.id)}
            className="text-muted-foreground hover:text-destructive"
          >
            <Trash2 className="size-4" />
          </Button>
        </div>
      </header>

      {/* Flush Edge-to-Edge Scrollable Chat / Vault Stream */}
      <ScrollArea className="flex-1 min-h-0 bg-muted/15">
        <div className="p-4 md:p-6">
          <div className="max-w-md rounded-2xl rounded-tl-sm border bg-card px-4 py-3 text-xs space-y-1 shadow-xs">
            <div className="font-semibold">
              {thread.kind === "vault"
                ? "Vault Thread Initialized & Encrypted"
                : "Encrypted Chat Thread Ready"}
            </div>
            <p className="text-muted-foreground leading-relaxed">
              This thread is stored encrypted in Neon PostgreSQL and unlocked in
              your browser RAM. Next step: store encrypted notes, secrets,
              images, videos, and files directly here.
            </p>
          </div>
        </div>
      </ScrollArea>

      {/* Flush Bottom Composer Bar */}
      <footer className="shrink-0 border-t px-4 py-3 bg-background flex items-center gap-2">
        <Button size="icon" variant="outline" aria-label="Attach file" disabled>
          <Paperclip className="size-4" />
        </Button>
        <Input
          disabled
          placeholder={
            thread.kind === "vault"
              ? "Encrypt & store note, secret, or media (next step)..."
              : "Send encrypted message (next step)..."
          }
          className="flex-1"
        />
        <Button size="sm" disabled className="gap-1.5">
          <Send className="size-3.5" />
          Send
        </Button>
      </footer>
    </div>
  );
}
