import type { UserRole } from "../types";
import { getRoleBadgeClass, getRoleLabel } from "../utils/roleUtils";

interface RoleBadgeProps {
  role: UserRole;
  size?: "sm" | "xs";
}

export function RoleBadge({ role, size = "sm" }: RoleBadgeProps) {
  const cls = getRoleBadgeClass(role);
  const label = getRoleLabel(role);

  const textSize = size === "xs" ? "0.65em" : "0.7em";
  const padding = size === "xs" ? "1px 5px" : "2px 6px";

  return (
    <span
      className={cls}
      style={{
        fontSize: textSize,
        padding,
        borderRadius: "4px",
        fontWeight: 600,
        letterSpacing: "0.03em",
        textTransform: "uppercase",
        whiteSpace: "nowrap",
        lineHeight: 1.4,
        display: "inline-block",
      }}
    >
      {label}
    </span>
  );
}
