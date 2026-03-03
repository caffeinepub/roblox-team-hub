import { Circle, Crown } from "lucide-react";
import type { Member, UserRole } from "../types";
import { getAvatarColor } from "../utils/roleUtils";
import { RoleBadge } from "./RoleBadge";

interface MemberListProps {
  currentUsername: string;
  currentRole: UserRole;
}

export function MemberList({ currentUsername, currentRole }: MemberListProps) {
  const currentMember: Member = {
    username: currentUsername,
    role: currentRole,
    isOnline: true,
  };

  const online = [currentMember];

  function MemberItem({ member, index }: { member: Member; index: number }) {
    const avatarColor = getAvatarColor(member.username);
    const isOwner = member.role === "owner";

    return (
      <div
        data-ocid={`members.item.${index}`}
        className="flex items-center gap-2.5 px-2 py-1.5 rounded-md cursor-pointer transition-colors hover:bg-white/5 group"
      >
        <div className="relative shrink-0">
          <div
            className="w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold text-white"
            style={{ backgroundColor: avatarColor }}
          >
            {member.username.charAt(0).toUpperCase()}
          </div>
          <div
            className="absolute -bottom-0.5 -right-0.5 w-3 h-3 rounded-full border-2"
            style={{
              backgroundColor: member.isOnline
                ? "oklch(0.65 0.16 145)"
                : "oklch(0.45 0.008 250)",
              borderColor: "oklch(0.19 0.016 265)",
            }}
          />
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-1">
            {isOwner && (
              <Crown
                size={10}
                style={{ color: "oklch(0.72 0.17 75)", flexShrink: 0 }}
              />
            )}
            <span
              className="text-sm font-medium truncate"
              style={{
                color: member.isOnline
                  ? "oklch(0.85 0.01 250)"
                  : "oklch(0.5 0.01 250)",
              }}
            >
              {member.username}
            </span>
          </div>
          <RoleBadge role={member.role} size="xs" />
        </div>
      </div>
    );
  }

  return (
    <aside
      className="w-48 shrink-0 h-full flex flex-col overflow-y-auto"
      style={{
        backgroundColor: "oklch(0.19 0.016 265)",
        borderLeft: "1px solid oklch(0.24 0.014 265)",
      }}
    >
      <div className="px-3 pt-4 pb-2">
        <h3
          className="text-xs font-semibold uppercase tracking-wider"
          style={{ color: "oklch(0.55 0.01 250)" }}
        >
          Members — {online.length}
        </h3>
      </div>

      <div className="flex-1 px-2 pb-4 space-y-0.5">
        {/* Online */}
        {online.length > 0 && (
          <div>
            <div
              className="flex items-center gap-1 px-2 py-1 text-xs font-semibold uppercase tracking-wider"
              style={{ color: "oklch(0.55 0.01 250)" }}
            >
              <Circle
                size={8}
                className="fill-current"
                style={{ color: "oklch(0.65 0.16 145)" }}
              />
              Online — {online.length}
            </div>
            {online.map((m, i) => (
              <MemberItem key={m.username} member={m} index={i + 1} />
            ))}
          </div>
        )}

        {/* Placeholder for future members */}
        <div
          className="px-2 py-3 mt-2 text-xs"
          style={{ color: "oklch(0.42 0.01 250)" }}
        >
          Others will appear as they join
        </div>
      </div>
    </aside>
  );
}
