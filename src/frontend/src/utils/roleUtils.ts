import { UserRole as BackendUserRole } from "../backend.d";
import type { UserRole } from "../types";

export function getRoleBadgeClass(role: UserRole): string {
  if (role === "owner") return "role-badge-owner";
  if (role === "admin") return "role-badge-admin";
  if (role === "member") return "role-badge-member";
  if (role === "builder") return "role-badge-builder";
  if (role === "ui-designer") return "role-badge-ui-designer";
  if (role === "scripter") return "role-badge-scripter";
  if (role === "tester") return "role-badge-tester";
  return "role-badge-player";
}

export function getRoleLabel(role: UserRole): string {
  if (role === "owner") return "Owner";
  if (role === "admin") return "Admin";
  if (role === "member") return "Member";
  if (role === "builder") return "Builder";
  if (role === "ui-designer") return "UI Designer";
  if (role === "scripter") return "Scripter";
  if (role === "tester") return "Tester";
  return "Player";
}

export function backendRoleToFrontend(
  backendRole: BackendUserRole,
  isOwner: boolean,
): UserRole {
  if (isOwner) return "owner";
  if (backendRole === BackendUserRole.admin) return "admin";
  if (backendRole === BackendUserRole.user) return "member";
  return "player";
}

export function frontendRoleToBackend(role: UserRole): BackendUserRole {
  if (role === "owner" || role === "admin") return BackendUserRole.admin;
  if (role === "member") return BackendUserRole.user;
  return BackendUserRole.guest;
}

export function getAvatarColor(username: string): string {
  const colors = [
    "oklch(0.58 0.21 25)",
    "oklch(0.56 0.18 248)",
    "oklch(0.65 0.16 145)",
    "oklch(0.72 0.19 60)",
    "oklch(0.62 0.18 295)",
    "oklch(0.6 0.17 180)",
    "oklch(0.65 0.2 320)",
  ];
  let hash = 0;
  for (let i = 0; i < username.length; i++) {
    hash = username.charCodeAt(i) + ((hash << 5) - hash);
  }
  return colors[Math.abs(hash) % colors.length];
}

export function formatTimestamp(ts: number): string {
  const date = new Date(ts);
  const now = new Date();
  const isToday = date.toDateString() === now.toDateString();
  if (isToday) {
    return date.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
  }
  return `${date.toLocaleDateString([], { month: "short", day: "numeric" })} ${date.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}`;
}
