import { Button } from "@/components/ui/button";
import { AtSign, Hash, Send } from "lucide-react";
import type React from "react";
import { useRef, useState } from "react";
import { SAMPLE_MEMBERS } from "../data/sampleData";
import { useChannelMessages, useSendMessage } from "../hooks/useQueries";
import type { Channel, ChatMessage } from "../types";
import { parseMessageText } from "../utils/messageParser";
import { formatTimestamp, getAvatarColor } from "../utils/roleUtils";

interface ChatViewProps {
  channel: Channel | undefined;
  username: string;
  isOwner: boolean;
}

const ALL_MEMBERS = SAMPLE_MEMBERS.map((m) => m.username);

export function ChatView({ channel, username }: ChatViewProps) {
  const [inputValue, setInputValue] = useState("");
  const [mentionSuggestions, setMentionSuggestions] = useState<string[]>([]);
  const [mentionIndex, setMentionIndex] = useState(0);
  const bottomRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const sendMessage = useSendMessage();

  const channelName = channel?.name ?? "";

  const { data: backendMessages = [] } = useChannelMessages(
    channelName,
    !!channelName,
  );

  // Map backend messages to ChatMessage type
  const backendChatMessages: ChatMessage[] = backendMessages.map((m) => ({
    id: `backend-${m.timestamp.toString()}-${m.authorUsername}`,
    authorUsername: m.authorUsername,
    text: m.text,
    timestamp: Number(m.timestamp / BigInt(1_000_000)),
    channel: m.channel,
  }));

  const allMessages = [...backendChatMessages].sort(
    (a, b) => a.timestamp - b.timestamp,
  );

  // Scroll to bottom when messages change
  const prevCountRef = useRef(0);
  if (allMessages.length !== prevCountRef.current) {
    prevCountRef.current = allMessages.length;
    // Use a microtask to scroll after render
    Promise.resolve().then(() => {
      bottomRef.current?.scrollIntoView({ behavior: "smooth" });
    });
  }

  // Handle @mention suggestions
  function handleInputChange(e: React.ChangeEvent<HTMLTextAreaElement>) {
    const val = e.target.value;
    setInputValue(val);

    const cursorPos = e.target.selectionStart ?? val.length;
    const textBeforeCursor = val.slice(0, cursorPos);
    const mentionMatch = textBeforeCursor.match(/@(\w*)$/);

    if (mentionMatch) {
      const query = mentionMatch[1].toLowerCase();
      const suggestions = [...ALL_MEMBERS, username]
        .filter(
          (name) => name.toLowerCase().startsWith(query) && name !== username,
        )
        .slice(0, 5);
      setMentionSuggestions(suggestions);
      setMentionIndex(0);
    } else {
      setMentionSuggestions([]);
    }
  }

  function insertMention(memberName: string) {
    if (!inputRef.current) return;
    const val = inputValue;
    const cursorPos = inputRef.current.selectionStart ?? val.length;
    const textBeforeCursor = val.slice(0, cursorPos);
    const mentionStart = textBeforeCursor.lastIndexOf("@");
    const newText = `${val.slice(0, mentionStart)}@${memberName} ${val.slice(cursorPos)}`;
    setInputValue(newText);
    setMentionSuggestions([]);
    inputRef.current.focus();
  }

  function handleKeyDown(e: React.KeyboardEvent<HTMLTextAreaElement>) {
    if (mentionSuggestions.length > 0) {
      if (e.key === "ArrowDown") {
        e.preventDefault();
        setMentionIndex((i) => (i + 1) % mentionSuggestions.length);
        return;
      }
      if (e.key === "ArrowUp") {
        e.preventDefault();
        setMentionIndex(
          (i) =>
            (i - 1 + mentionSuggestions.length) % mentionSuggestions.length,
        );
        return;
      }
      if (e.key === "Tab" || e.key === "Enter") {
        e.preventDefault();
        insertMention(mentionSuggestions[mentionIndex]);
        return;
      }
      if (e.key === "Escape") {
        setMentionSuggestions([]);
        return;
      }
    }

    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      void handleSend();
    }
  }

  async function handleSend() {
    const text = inputValue.trim();
    if (!text || !channelName) return;
    setInputValue("");
    setMentionSuggestions([]);
    try {
      await sendMessage.mutateAsync({ channel: channelName, text });
    } catch {
      // Message sending failed silently — backend might not be ready
    }
  }

  function MessageAvatar({ author }: { author: string }) {
    const color = getAvatarColor(author);
    return (
      <div
        className="w-9 h-9 rounded-full flex items-center justify-center text-sm font-bold text-white shrink-0 mt-0.5"
        style={{ backgroundColor: color }}
      >
        {author.charAt(0).toUpperCase()}
      </div>
    );
  }

  if (!channel) {
    return (
      <div className="flex-1 flex items-center justify-center">
        <p style={{ color: "oklch(0.5 0.01 250)" }}>
          Select a channel to start chatting
        </p>
      </div>
    );
  }

  return (
    <div className="flex-1 flex flex-col min-w-0 h-full">
      {/* Channel Header */}
      <div
        className="flex items-center gap-2 px-4 h-12 shrink-0"
        style={{
          borderBottom: "1px solid oklch(0.24 0.014 265)",
          backgroundColor: "oklch(0.165 0.012 265)",
        }}
      >
        <Hash size={18} style={{ color: "oklch(0.58 0.012 250)" }} />
        <span
          className="font-semibold"
          style={{ color: "oklch(0.92 0.008 250)" }}
        >
          {channel.name}
        </span>
        {channel.description && (
          <>
            <div
              className="w-px h-4 mx-2"
              style={{ backgroundColor: "oklch(0.35 0.012 250)" }}
            />
            <span
              className="text-sm truncate"
              style={{ color: "oklch(0.55 0.01 250)" }}
            >
              {channel.description}
            </span>
          </>
        )}
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto px-4 py-4 space-y-1">
        {allMessages.length === 0 && (
          <div
            data-ocid="chat.message.empty_state"
            className="flex flex-col items-center justify-center h-full text-center py-16"
          >
            <div
              className="w-16 h-16 rounded-full flex items-center justify-center mb-4 text-3xl font-bold"
              style={{
                backgroundColor: "oklch(0.25 0.016 265)",
                color: "oklch(0.55 0.01 250)",
              }}
            >
              #
            </div>
            <h3
              className="text-xl font-bold mb-1"
              style={{ color: "oklch(0.85 0.01 250)" }}
            >
              Welcome to #{channel.name}!
            </h3>
            <p className="text-sm" style={{ color: "oklch(0.5 0.01 250)" }}>
              {channel.description ?? "This is the beginning of this channel."}
            </p>
          </div>
        )}

        {allMessages.map((msg, i) => {
          const isCurrentUser = msg.authorUsername === username;
          const isSystem = msg.isSystem;

          return (
            <div
              key={msg.id}
              data-ocid={`chat.message.item.${i + 1}`}
              className="msg-hover rounded-md px-2 py-1 group"
            >
              <div className="flex items-start gap-3">
                <MessageAvatar author={msg.authorUsername} />
                <div className="flex-1 min-w-0">
                  <div className="flex items-baseline gap-2 flex-wrap">
                    <span
                      className="font-semibold text-sm"
                      style={{
                        color: isSystem
                          ? "oklch(0.56 0.18 248)"
                          : isCurrentUser
                            ? "oklch(0.58 0.21 25)"
                            : "oklch(0.85 0.01 250)",
                      }}
                    >
                      {msg.authorUsername}
                    </span>
                    {isSystem && (
                      <span
                        className="text-xs px-1.5 py-0.5 rounded"
                        style={{
                          backgroundColor: "oklch(0.56 0.18 248 / 0.15)",
                          color: "oklch(0.56 0.18 248)",
                          fontSize: "0.65em",
                          fontWeight: 600,
                          textTransform: "uppercase",
                        }}
                      >
                        BOT
                      </span>
                    )}
                    <span
                      className="text-xs"
                      style={{ color: "oklch(0.45 0.01 250)" }}
                    >
                      {formatTimestamp(msg.timestamp)}
                    </span>
                  </div>
                  <p
                    className="text-sm mt-0.5 leading-relaxed"
                    style={{
                      color: "oklch(0.82 0.008 250)",
                      wordBreak: "break-word",
                    }}
                  >
                    {parseMessageText(msg.text)}
                  </p>
                </div>
              </div>
            </div>
          );
        })}
        <div ref={bottomRef} />
      </div>

      {/* Input Area */}
      <div
        className="px-4 pb-4 pt-2 shrink-0 relative"
        style={{ backgroundColor: "oklch(0.165 0.012 265)" }}
      >
        {/* Mention suggestions */}
        {mentionSuggestions.length > 0 && (
          <div
            className="absolute bottom-full mb-1 left-4 right-4 rounded-lg overflow-hidden shadow-xl z-10"
            style={{
              backgroundColor: "oklch(0.21 0.016 265)",
              border: "1px solid oklch(0.3 0.016 265)",
            }}
          >
            {mentionSuggestions.map((name, i) => (
              <button
                key={name}
                type="button"
                className="flex items-center gap-2 w-full px-3 py-2 text-sm transition-colors text-left"
                style={{
                  backgroundColor:
                    i === mentionIndex
                      ? "oklch(0.27 0.018 265)"
                      : "transparent",
                  color: "oklch(0.85 0.01 250)",
                }}
                onClick={() => insertMention(name)}
                onMouseEnter={() => setMentionIndex(i)}
              >
                <AtSign size={12} style={{ color: "oklch(0.56 0.18 248)" }} />
                {name}
              </button>
            ))}
          </div>
        )}

        <div
          className="flex items-end gap-2 rounded-lg px-4 py-2"
          style={{
            backgroundColor: "oklch(0.24 0.016 265)",
            border: "1px solid oklch(0.3 0.016 265)",
          }}
        >
          <textarea
            ref={inputRef}
            data-ocid="chat.message.input"
            value={inputValue}
            onChange={handleInputChange}
            onKeyDown={handleKeyDown}
            placeholder={`Message #${channel.name}`}
            rows={1}
            className="flex-1 bg-transparent resize-none text-sm outline-none py-1.5 leading-relaxed"
            style={{
              color: "oklch(0.88 0.008 250)",
              maxHeight: "150px",
              overflowY: "auto",
            }}
          />
          <Button
            data-ocid="chat.send.button"
            type="button"
            size="icon"
            onClick={() => void handleSend()}
            disabled={!inputValue.trim() || sendMessage.isPending}
            className="shrink-0 h-8 w-8 rounded-md transition-colors"
            style={{
              backgroundColor: inputValue.trim()
                ? "oklch(0.58 0.21 25)"
                : "oklch(0.3 0.016 265)",
              color: inputValue.trim() ? "white" : "oklch(0.5 0.01 250)",
              border: "none",
            }}
          >
            <Send size={14} />
          </Button>
        </div>
        <p
          className="text-xs mt-1.5 px-1"
          style={{ color: "oklch(0.42 0.01 250)" }}
        >
          Press Enter to send · Shift+Enter for new line · Type @ to mention
          someone
        </p>
      </div>
    </div>
  );
}
