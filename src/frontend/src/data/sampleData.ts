import type { Channel, ChatMessage, Member } from "../types";

export const SAMPLE_MEMBERS: Member[] = [
  { username: "RobloxBot", role: "admin", isOnline: true },
  { username: "LuauMaster99", role: "admin", isOnline: true },
  { username: "ScriptWizard", role: "scripter", isOnline: true },
  { username: "3DModelKing", role: "builder", isOnline: false },
  { username: "GameDevPro", role: "player", isOnline: true },
  { username: "ObbyBuilder", role: "builder", isOnline: false },
  { username: "RbxScripter", role: "scripter", isOnline: true },
  { username: "PixelCrafter", role: "ui-designer", isOnline: true },
  { username: "UIWizardX", role: "ui-designer", isOnline: false },
  { username: "BugHunter42", role: "tester", isOnline: true },
  { username: "QAKing", role: "tester", isOnline: false },
  { username: "BlockBuilder", role: "member", isOnline: true },
];

export const DEFAULT_CHANNELS: Channel[] = [
  { name: "general", description: "General chat for the team" },
  { name: "dev-talk", description: "Game development discussions" },
  { name: "announcements", description: "Important team announcements" },
  { name: "off-topic", description: "Anything goes here!" },
  { name: "bug-reports", description: "Report bugs and issues" },
];

export function getWelcomeMessages(): ChatMessage[] {
  return [];
}
