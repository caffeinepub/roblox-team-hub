import { Toaster } from "@/components/ui/sonner";
import { useEffect, useState } from "react";
import { AIAssistant } from "./components/AIAssistant";
import { ChatView } from "./components/ChatView";
import { InviteModal } from "./components/InviteModal";
import { MemberList } from "./components/MemberList";
import { OnboardingModal } from "./components/OnboardingModal";
import { Sidebar } from "./components/Sidebar";
import { ToolsHub } from "./components/ToolsHub";
import { DEFAULT_CHANNELS } from "./data/sampleData";
import { useChannels, useIsAdmin } from "./hooks/useQueries";
import type { ActiveView, Channel, UserRole } from "./types";

export default function App() {
  const [username, setUsername] = useState<string>(() => {
    return localStorage.getItem("roblox_hub_username") ?? "";
  });
  const [isOwner, setIsOwner] = useState<boolean>(() => {
    return localStorage.getItem("roblox_hub_is_owner") === "true";
  });
  const [savedRole, setSavedRole] = useState<UserRole>(() => {
    return (localStorage.getItem("roblox_hub_role") as UserRole) ?? "player";
  });
  const [activeChannel, setActiveChannel] = useState("general");
  const [activeView, setActiveView] = useState<ActiveView>("chat");
  const [inviteOpen, setInviteOpen] = useState(false);

  // Clear any stale localStorage messages on mount
  useEffect(() => {
    localStorage.removeItem("roblox_hub_messages");
  }, []);

  const { data: backendChannels = [] } = useChannels();
  const { data: isAdmin = false } = useIsAdmin();

  // Merge backend channels with default channels
  const channelNames = new Set(backendChannels.map((c) => c.name));
  const mergedChannels: Channel[] = [
    ...DEFAULT_CHANNELS.filter((c) => !channelNames.has(c.name)),
    ...backendChannels,
  ];

  function handleOnboardingComplete(newUsername: string, role: UserRole) {
    localStorage.setItem("roblox_hub_username", newUsername);
    localStorage.setItem("roblox_hub_role", role);
    setUsername(newUsername);
    setSavedRole(role);

    // First user to set up = Owner
    const wasOwnerSet = localStorage.getItem("roblox_hub_owner_set");
    if (!wasOwnerSet) {
      localStorage.setItem("roblox_hub_is_owner", "true");
      localStorage.setItem("roblox_hub_owner_set", "true");
      setIsOwner(true);
    }
  }

  const activeChannelObj = mergedChannels.find((c) => c.name === activeChannel);

  // Determine effective user role
  const userRole: UserRole = isOwner ? "owner" : isAdmin ? "admin" : savedRole;

  // Show onboarding if no username
  if (!username) {
    return (
      <>
        <OnboardingModal
          onComplete={(u, r) => handleOnboardingComplete(u, r)}
        />
        <Toaster />
      </>
    );
  }

  return (
    <div
      className="flex h-screen w-screen overflow-hidden"
      style={{ backgroundColor: "oklch(0.155 0.012 265)" }}
    >
      {/* Left Sidebar */}
      <Sidebar
        channels={mergedChannels}
        activeChannel={activeChannel}
        activeView={activeView}
        onSelectChannel={setActiveChannel}
        onSelectView={setActiveView}
        username={username}
        userRole={userRole}
        isAdmin={isAdmin || isOwner}
        onOpenInvite={() => setInviteOpen(true)}
      />

      {/* Main Content */}
      <main
        className="flex-1 flex flex-col min-w-0 h-full"
        style={{ backgroundColor: "oklch(0.165 0.012 265)" }}
      >
        {activeView === "chat" && (
          <ChatView
            channel={activeChannelObj}
            username={username}
            isOwner={isOwner}
          />
        )}
        {activeView === "tools" && <ToolsHub />}
        {activeView === "ai-assistant" && <AIAssistant username={username} />}
      </main>

      {/* Right Member List */}
      <MemberList currentUsername={username} currentRole={userRole} />

      {/* Invite Modal */}
      <InviteModal
        open={inviteOpen}
        onClose={() => setInviteOpen(false)}
        isAdmin={isAdmin || isOwner}
      />

      <Toaster
        theme="dark"
        toastOptions={{
          style: {
            backgroundColor: "oklch(0.21 0.016 265)",
            border: "1px solid oklch(0.3 0.016 265)",
            color: "oklch(0.9 0.008 250)",
          },
        }}
      />
    </div>
  );
}
