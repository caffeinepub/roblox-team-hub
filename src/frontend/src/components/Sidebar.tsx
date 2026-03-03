import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Separator } from "@/components/ui/separator";
import {
  Bot,
  ChevronDown,
  ChevronRight,
  Hash,
  LogIn,
  LogOut,
  Plus,
  Settings,
  Ticket,
  Wrench,
} from "lucide-react";
import type React from "react";
import { useState } from "react";
import { toast } from "sonner";
import { useInternetIdentity } from "../hooks/useInternetIdentity";
import { useCreateChannel } from "../hooks/useQueries";
import type { ActiveView, Channel, UserRole } from "../types";
import { RoleBadge } from "./RoleBadge";

interface SidebarProps {
  channels: Channel[];
  activeChannel: string;
  activeView: ActiveView;
  onSelectChannel: (channel: string) => void;
  onSelectView: (view: ActiveView) => void;
  username: string;
  userRole: UserRole;
  isAdmin: boolean;
  onOpenInvite: () => void;
}

export function Sidebar({
  channels,
  activeChannel,
  activeView,
  onSelectChannel,
  onSelectView,
  username,
  userRole,
  isAdmin,
  onOpenInvite,
}: SidebarProps) {
  const [channelsOpen, setChannelsOpen] = useState(true);
  const [createOpen, setCreateOpen] = useState(false);
  const [newChannelName, setNewChannelName] = useState("");
  const [newChannelDesc, setNewChannelDesc] = useState("");
  const createChannel = useCreateChannel();
  const { login, clear, identity, isInitializing } = useInternetIdentity();

  async function handleCreateChannel(e: React.FormEvent) {
    e.preventDefault();
    const name = newChannelName.trim().toLowerCase().replace(/\s+/g, "-");
    if (!name) return;
    try {
      await createChannel.mutateAsync({
        name,
        description: newChannelDesc.trim() || null,
      });
      toast.success(`#${name} channel created!`);
      setCreateOpen(false);
      setNewChannelName("");
      setNewChannelDesc("");
    } catch {
      toast.error("Failed to create channel");
    }
  }

  const isLoggedIn = !!identity;

  return (
    <aside
      className="flex flex-col h-full w-60 shrink-0"
      style={{
        backgroundColor: "oklch(0.18 0.014 265)",
        borderRight: "1px solid oklch(0.24 0.014 265)",
      }}
    >
      {/* Server Header */}
      <div
        className="flex items-center justify-between px-4 h-12 shrink-0 font-bold text-sm cursor-pointer"
        style={{
          borderBottom: "1px solid oklch(0.24 0.014 265)",
          color: "oklch(0.92 0.008 250)",
        }}
      >
        <div className="flex items-center gap-2">
          <img
            src="/assets/generated/roblox-hub-logo-transparent.dim_64x64.png"
            alt="Logo"
            className="w-6 h-6 rounded"
          />
          <span>Roblox Dev Hub</span>
        </div>
        <ChevronDown size={14} style={{ color: "oklch(0.58 0.012 250)" }} />
      </div>

      {/* Scrollable content */}
      <div className="flex-1 overflow-y-auto py-2 px-2 space-y-1">
        {/* Channels Section */}
        <div>
          <div className="flex items-center w-full px-1 py-1">
            <button
              type="button"
              className="flex items-center gap-1 flex-1 text-xs font-semibold uppercase tracking-wider hover:text-foreground transition-colors text-left"
              style={{ color: "oklch(0.55 0.01 250)" }}
              onClick={() => setChannelsOpen(!channelsOpen)}
            >
              {channelsOpen ? (
                <ChevronDown size={12} />
              ) : (
                <ChevronRight size={12} />
              )}
              Text Channels
            </button>
            {isAdmin && (
              <button
                type="button"
                className="p-0.5 rounded hover:bg-white/10 transition-colors"
                style={{ color: "oklch(0.55 0.01 250)" }}
                onClick={() => setCreateOpen(true)}
                data-ocid="admin.create_channel.open_modal_button"
                title="Create Channel"
              >
                <Plus size={14} />
              </button>
            )}
          </div>

          {channelsOpen && (
            <div className="mt-1 space-y-0.5">
              {channels.map((ch, i) => (
                <button
                  key={ch.name}
                  type="button"
                  data-ocid={`sidebar.channel.item.${i + 1}`}
                  className={`channel-item w-full text-left${activeView === "chat" && activeChannel === ch.name ? " active" : ""}`}
                  onClick={() => {
                    onSelectChannel(ch.name);
                    onSelectView("chat");
                  }}
                >
                  <Hash
                    size={14}
                    className="shrink-0"
                    style={{ color: "oklch(0.5 0.01 250)" }}
                  />
                  <span className="truncate">{ch.name}</span>
                </button>
              ))}
            </div>
          )}
        </div>

        <Separator className="my-2 opacity-20" />

        {/* Navigation items */}
        <div className="space-y-0.5">
          <button
            type="button"
            data-ocid="sidebar.tools_hub.link"
            className={`channel-item w-full text-left${activeView === "tools" ? " active" : ""}`}
            onClick={() => onSelectView("tools")}
          >
            <Wrench
              size={14}
              className="shrink-0"
              style={{ color: "oklch(0.65 0.16 145)" }}
            />
            <span>Tools Hub</span>
          </button>

          <button
            type="button"
            data-ocid="sidebar.ai_assistant.link"
            className={`channel-item w-full text-left${activeView === "ai-assistant" ? " active" : ""}`}
            onClick={() => onSelectView("ai-assistant")}
          >
            <Bot
              size={14}
              className="shrink-0"
              style={{ color: "oklch(0.56 0.18 248)" }}
            />
            <span>AI Assistant</span>
          </button>
        </div>

        {/* Invite link button */}
        <Separator className="my-2 opacity-20" />
        <button
          type="button"
          data-ocid="invite.generate.button"
          className="channel-item w-full text-left"
          onClick={onOpenInvite}
        >
          <Ticket
            size={14}
            className="shrink-0"
            style={{ color: "oklch(0.72 0.19 60)" }}
          />
          <span>Invite Members</span>
        </button>

        {/* Admin section */}
        {isAdmin && (
          <>
            <Separator className="my-2 opacity-20" />
            <p
              className="px-1 py-1 text-xs font-semibold uppercase tracking-wider"
              style={{ color: "oklch(0.55 0.01 250)" }}
            >
              Admin Panel
            </p>
            <button
              type="button"
              className="channel-item w-full text-left"
              onClick={onOpenInvite}
            >
              <Settings
                size={14}
                className="shrink-0"
                style={{ color: "oklch(0.58 0.012 250)" }}
              />
              <span>Manage Invites</span>
            </button>
          </>
        )}
      </div>

      {/* User Footer */}
      <div
        className="px-3 py-2 shrink-0 flex items-center gap-2"
        style={{
          borderTop: "1px solid oklch(0.24 0.014 265)",
          backgroundColor: "oklch(0.155 0.012 265)",
        }}
      >
        <div
          className="w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold shrink-0"
          style={{
            backgroundColor: "oklch(0.58 0.21 25)",
            color: "white",
          }}
        >
          {username.charAt(0).toUpperCase()}
        </div>
        <div className="flex-1 min-w-0">
          <div
            className="text-xs font-semibold truncate"
            style={{ color: "oklch(0.9 0.008 250)" }}
          >
            {username}
          </div>
          <RoleBadge role={userRole} size="xs" />
        </div>
        <button
          type="button"
          onClick={isLoggedIn ? clear : login}
          disabled={isInitializing}
          className="p-1.5 rounded hover:bg-white/10 transition-colors"
          title={isLoggedIn ? "Sign out" : "Sign in"}
          style={{ color: "oklch(0.55 0.01 250)" }}
        >
          {isLoggedIn ? <LogOut size={14} /> : <LogIn size={14} />}
        </button>
      </div>

      {/* Create Channel Dialog */}
      <Dialog open={createOpen} onOpenChange={setCreateOpen}>
        <DialogContent
          data-ocid="admin.create_channel.dialog"
          style={{
            backgroundColor: "oklch(0.19 0.016 265)",
            border: "1px solid oklch(0.28 0.016 265)",
            color: "oklch(0.92 0.008 250)",
          }}
        >
          <DialogHeader>
            <DialogTitle>Create Text Channel</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleCreateChannel} className="space-y-4 py-2">
            <div>
              <label
                htmlFor="channel-name"
                className="block text-xs font-semibold uppercase tracking-wider mb-1.5"
                style={{ color: "oklch(0.55 0.01 250)" }}
              >
                Channel Name
              </label>
              <Input
                id="channel-name"
                value={newChannelName}
                onChange={(e) => setNewChannelName(e.target.value)}
                placeholder="new-channel"
                style={{
                  backgroundColor: "oklch(0.14 0.012 265)",
                  border: "1px solid oklch(0.3 0.016 265)",
                  color: "oklch(0.92 0.008 250)",
                }}
              />
            </div>
            <div>
              <label
                htmlFor="channel-desc"
                className="block text-xs font-semibold uppercase tracking-wider mb-1.5"
                style={{ color: "oklch(0.55 0.01 250)" }}
              >
                Description (optional)
              </label>
              <Input
                id="channel-desc"
                value={newChannelDesc}
                onChange={(e) => setNewChannelDesc(e.target.value)}
                placeholder="What's this channel for?"
                style={{
                  backgroundColor: "oklch(0.14 0.012 265)",
                  border: "1px solid oklch(0.3 0.016 265)",
                  color: "oklch(0.92 0.008 250)",
                }}
              />
            </div>
            <DialogFooter>
              <Button
                type="button"
                variant="ghost"
                onClick={() => setCreateOpen(false)}
                style={{ color: "oklch(0.7 0.01 250)" }}
              >
                Cancel
              </Button>
              <Button
                type="submit"
                disabled={createChannel.isPending || !newChannelName.trim()}
                style={{
                  background: "oklch(0.58 0.21 25)",
                  color: "white",
                  border: "none",
                }}
              >
                {createChannel.isPending ? "Creating..." : "Create Channel"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </aside>
  );
}
