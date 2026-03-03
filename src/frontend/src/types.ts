export type UserRole =
  | "owner"
  | "admin"
  | "member"
  | "player"
  | "builder"
  | "ui-designer"
  | "scripter"
  | "tester";

export interface Member {
  username: string;
  role: UserRole;
  isOnline: boolean;
}

export interface ChatMessage {
  id: string;
  authorUsername: string;
  text: string;
  timestamp: number;
  channel: string;
  isSystem?: boolean;
}

export interface Channel {
  name: string;
  description?: string;
}

export interface AIMessage {
  id: string;
  role: "user" | "assistant";
  text: string;
  timestamp: number;
}

export type ActiveView = "chat" | "tools" | "ai-assistant";
