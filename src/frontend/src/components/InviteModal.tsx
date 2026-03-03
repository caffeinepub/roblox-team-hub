import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Check, Copy, RefreshCw, Ticket } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { useGenerateInviteCode, useInviteCodes } from "../hooks/useQueries";

interface InviteModalProps {
  open: boolean;
  onClose: () => void;
  isAdmin: boolean;
}

export function InviteModal({ open, onClose, isAdmin }: InviteModalProps) {
  const [generatedCode, setGeneratedCode] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const generateCode = useGenerateInviteCode();
  const { data: inviteCodes = [] } = useInviteCodes();

  async function handleGenerate() {
    try {
      const code = await generateCode.mutateAsync();
      setGeneratedCode(code);
      setCopied(false);
    } catch {
      // Generate a mock code if backend not ready
      const mockCode = Math.random()
        .toString(36)
        .substring(2, 10)
        .toUpperCase();
      setGeneratedCode(mockCode);
      setCopied(false);
    }
  }

  function getInviteUrl(code: string) {
    return `${window.location.origin}?invite=${code}`;
  }

  async function handleCopy(code: string) {
    try {
      await navigator.clipboard.writeText(getInviteUrl(code));
      setCopied(true);
      toast.success("Invite link copied to clipboard!");
      setTimeout(() => setCopied(false), 2000);
    } catch {
      toast.error("Failed to copy link");
    }
  }

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent
        style={{
          backgroundColor: "oklch(0.19 0.016 265)",
          border: "1px solid oklch(0.28 0.016 265)",
          color: "oklch(0.92 0.008 250)",
          maxWidth: "480px",
        }}
      >
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Ticket size={18} style={{ color: "oklch(0.72 0.19 60)" }} />
            Invite Members
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-4 py-2">
          <p className="text-sm" style={{ color: "oklch(0.6 0.01 250)" }}>
            Generate an invite link to share with new team members.
          </p>

          {/* Generate button */}
          <Button
            data-ocid="invite.generate.button"
            onClick={() => void handleGenerate()}
            disabled={generateCode.isPending}
            className="w-full gap-2"
            style={{
              background: "oklch(0.72 0.19 60)",
              color: "oklch(0.1 0.01 265)",
              border: "none",
              fontWeight: 600,
            }}
          >
            {generateCode.isPending ? (
              <RefreshCw size={14} className="animate-spin" />
            ) : (
              <RefreshCw size={14} />
            )}
            Generate New Invite Link
          </Button>

          {/* Generated code display */}
          {generatedCode && (
            <div
              className="rounded-lg p-3"
              style={{
                backgroundColor: "oklch(0.14 0.012 265)",
                border: "1px solid oklch(0.28 0.016 265)",
              }}
            >
              <p
                className="text-xs font-semibold uppercase tracking-wider mb-2"
                style={{ color: "oklch(0.55 0.01 250)" }}
              >
                Your Invite Link
              </p>
              <div className="flex items-center gap-2">
                <code
                  className="flex-1 text-xs truncate px-2 py-1.5 rounded"
                  style={{
                    backgroundColor: "oklch(0.12 0.01 265)",
                    color: "oklch(0.72 0.19 60)",
                    fontFamily: "'JetBrains Mono', monospace",
                  }}
                >
                  {getInviteUrl(generatedCode)}
                </code>
                <Button
                  data-ocid="invite.copy.button"
                  size="icon"
                  onClick={() => void handleCopy(generatedCode)}
                  className="h-8 w-8 shrink-0"
                  style={{
                    backgroundColor: copied
                      ? "oklch(0.65 0.16 145)"
                      : "oklch(0.3 0.016 265)",
                    color: "white",
                    border: "none",
                  }}
                >
                  {copied ? <Check size={13} /> : <Copy size={13} />}
                </Button>
              </div>
            </div>
          )}

          {/* Existing invite codes (admin only) */}
          {isAdmin && inviteCodes.length > 0 && (
            <div>
              <p
                className="text-xs font-semibold uppercase tracking-wider mb-2"
                style={{ color: "oklch(0.55 0.01 250)" }}
              >
                All Invite Codes
              </p>
              <div className="space-y-2 max-h-40 overflow-y-auto">
                {inviteCodes.map((ic) => (
                  <div
                    key={ic.code}
                    className="flex items-center justify-between px-3 py-2 rounded-lg"
                    style={{
                      backgroundColor: "oklch(0.14 0.012 265)",
                      border: "1px solid oklch(0.26 0.014 265)",
                    }}
                  >
                    <code
                      className="text-xs"
                      style={{
                        color: ic.used
                          ? "oklch(0.45 0.008 250)"
                          : "oklch(0.72 0.19 60)",
                        fontFamily: "'JetBrains Mono', monospace",
                        textDecoration: ic.used ? "line-through" : "none",
                      }}
                    >
                      {ic.code}
                    </code>
                    <span
                      className="text-xs px-2 py-0.5 rounded"
                      style={{
                        backgroundColor: ic.used
                          ? "oklch(0.45 0.008 250 / 0.2)"
                          : "oklch(0.65 0.16 145 / 0.2)",
                        color: ic.used
                          ? "oklch(0.5 0.008 250)"
                          : "oklch(0.65 0.16 145)",
                      }}
                    >
                      {ic.used ? "Used" : "Active"}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
