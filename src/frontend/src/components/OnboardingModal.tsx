import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import type React from "react";
import { useState } from "react";
import type { UserRole } from "../types";
import { getRoleBadgeClass, getRoleLabel } from "../utils/roleUtils";

interface OnboardingModalProps {
  onComplete: (username: string, role: UserRole) => void;
}

const SELECTABLE_ROLES: UserRole[] = [
  "player",
  "builder",
  "ui-designer",
  "scripter",
  "tester",
  "member",
];

export function OnboardingModal({ onComplete }: OnboardingModalProps) {
  const [username, setUsername] = useState("");
  const [selectedRole, setSelectedRole] = useState<UserRole>("player");
  const [error, setError] = useState("");

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const trimmed = username.trim();
    if (!trimmed) {
      setError("Please enter a username");
      return;
    }
    if (trimmed.length < 3) {
      setError("Username must be at least 3 characters");
      return;
    }
    if (trimmed.length > 20) {
      setError("Username must be 20 characters or less");
      return;
    }
    if (!/^[a-zA-Z0-9_]+$/.test(trimmed)) {
      setError("Only letters, numbers, and underscores allowed");
      return;
    }
    onComplete(trimmed, selectedRole);
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center"
      style={{ backgroundColor: "oklch(0.1 0.01 265 / 0.9)" }}
    >
      <div
        className="w-full max-w-md mx-4 rounded-2xl p-8 shadow-2xl"
        style={{
          backgroundColor: "oklch(0.19 0.016 265)",
          border: "1px solid oklch(0.28 0.016 265)",
        }}
      >
        {/* Logo + Header */}
        <div className="flex flex-col items-center mb-8">
          <div
            className="w-20 h-20 rounded-2xl flex items-center justify-center mb-4 text-4xl"
            style={{
              background:
                "linear-gradient(135deg, oklch(0.58 0.21 25), oklch(0.45 0.18 25))",
            }}
          >
            🎮
          </div>
          <h1
            className="text-2xl font-bold text-center mb-1"
            style={{ color: "oklch(0.92 0.008 250)" }}
          >
            Join Roblox Dev Hub
          </h1>
          <p
            style={{ color: "oklch(0.58 0.012 250)", fontSize: "0.9em" }}
            className="text-center"
          >
            Your team's home for game development
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label
              htmlFor="username"
              className="block text-sm font-semibold mb-2"
              style={{ color: "oklch(0.75 0.01 250)" }}
            >
              Choose a Username
            </label>
            <Input
              id="username"
              data-ocid="onboarding.username.input"
              value={username}
              onChange={(e) => {
                setUsername(e.target.value);
                setError("");
              }}
              placeholder="e.g. LuauMaster99"
              className="h-11 text-base"
              style={{
                backgroundColor: "oklch(0.14 0.012 265)",
                border: "1px solid oklch(0.3 0.016 265)",
                color: "oklch(0.92 0.008 250)",
              }}
              autoFocus
              maxLength={20}
            />
            {error && (
              <p
                className="mt-1.5 text-xs"
                style={{ color: "oklch(0.65 0.18 25)" }}
              >
                {error}
              </p>
            )}
          </div>

          {/* Role Picker */}
          <div>
            <p
              className="block text-sm font-semibold mb-2"
              style={{ color: "oklch(0.75 0.01 250)" }}
            >
              Pick Your Role
            </p>
            <div className="grid grid-cols-3 gap-2">
              {SELECTABLE_ROLES.map((role) => {
                const badgeClass = getRoleBadgeClass(role);
                const isSelected = selectedRole === role;
                return (
                  <button
                    key={role}
                    type="button"
                    data-ocid={`onboarding.role.${role}.toggle`}
                    onClick={() => setSelectedRole(role)}
                    className="flex items-center justify-center rounded-lg py-2.5 px-2 text-xs font-semibold uppercase tracking-wide transition-all"
                    style={{
                      border: isSelected
                        ? "2px solid oklch(0.58 0.21 25)"
                        : "2px solid oklch(0.28 0.016 265)",
                      backgroundColor: isSelected
                        ? "oklch(0.58 0.21 25 / 0.12)"
                        : "oklch(0.14 0.012 265)",
                      cursor: "pointer",
                    }}
                  >
                    <span
                      className={badgeClass}
                      style={{
                        fontSize: "0.68em",
                        padding: "2px 6px",
                        borderRadius: "4px",
                        fontWeight: 600,
                        letterSpacing: "0.03em",
                        textTransform: "uppercase",
                        whiteSpace: "nowrap",
                        lineHeight: 1.4,
                        display: "inline-block",
                      }}
                    >
                      {getRoleLabel(role)}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          <Button
            data-ocid="onboarding.submit.button"
            type="submit"
            className="w-full h-11 font-semibold text-base"
            style={{
              background:
                "linear-gradient(135deg, oklch(0.58 0.21 25), oklch(0.5 0.19 25))",
              color: "white",
              border: "none",
            }}
          >
            Enter the Hub 🚀
          </Button>
        </form>

        <p
          className="text-center mt-4 text-xs"
          style={{ color: "oklch(0.45 0.01 250)" }}
        >
          Letters, numbers, and underscores only · 3–20 characters
        </p>
      </div>
    </div>
  );
}
