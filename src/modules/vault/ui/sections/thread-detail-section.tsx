"use client";

import {
  ArrowLeft,
  Clock,
  Lock,
  MessageSquare,
  Paperclip,
  Send,
  Shield,
} from "lucide-react";
import { UserAvatar } from "@/components/Customs/user-avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { useAppDispatch, useAppSelector } from "@/store";
import { setActiveThreadId } from "@/store/vaultSlice";

/**
 * Full-bleed edge-to-edge right-hand pane (zero outer margins/padding, matching
 * WhatsApp Web, Telegram, and Microsoft Teams) for Vault and Chat threads.
 */
export function ThreadDetailSection() {
  const dispatch = useAppDispatch();
  const { activeThreadId, threads, groups, isUnlocked } = useAppSelector(
    (state) => state.vaultUi
  );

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
          ) : thread.visibility ? (
            <Badge variant="secondary">{thread.visibility}</Badge>
          ) : null}
        </div>
      </header>

      {/* Flush Edge-to-Edge Scrollable Chat / Vault Stream */}
      <ScrollArea className="flex-1 min-h-0 bg-muted/15">
        <div className="p-4 md:p-6 space-y-3">
          <div className="max-w-md rounded-2xl rounded-tl-sm border bg-card px-4 py-3 text-xs space-y-1 shadow-xs">
            <div className="font-semibold">
              {thread.kind === "vault"
                ? "Encrypted Vault Thread Ready (Phase 2)"
                : "Encrypted Chat Thread Ready (Phase 4)"}
            </div>
            <p className="text-muted-foreground leading-relaxed">
              {thread.subtitle}.{" "}
              {isUnlocked
                ? "Your Vault Master Key is active in browser RAM."
                : "Unlock your Vault Master Key in Phase 2 to decrypt and store notes, secrets, images, videos, and files directly in Neon PostgreSQL."}
            </p>
            <div className="text-[10px] text-muted-foreground text-right">
              {thread.updatedAtLabel}
            </div>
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
              ? "Store encrypted note, secret, or media (Phase 2)..."
              : "Send encrypted message (Phase 4)..."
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
