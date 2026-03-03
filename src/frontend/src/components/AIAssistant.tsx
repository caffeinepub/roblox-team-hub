import { Button } from "@/components/ui/button";
import { Bot, Send, Sparkles } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import type React from "react";
import { useRef, useState } from "react";
import type { AIMessage } from "../types";
import { AI_SUGGESTIONS, getAIResponse } from "../utils/aiResponses";
import { parseAIMessage } from "../utils/messageParser";
import { getAvatarColor } from "../utils/roleUtils";

interface AIAssistantProps {
  username: string;
}

const INITIAL_MESSAGE: AIMessage = {
  id: "welcome",
  role: "assistant",
  text: `Hey there! 👋 I'm your **Roblox AI Assistant**, powered by Lua/Luau knowledge.

I can help you with:
- **Variables** — local vs global, data types
- **Functions** — defining and calling functions
- **Events** — Touched, Changed, BindableEvents
- **RemoteEvents** — client-server communication
- **DataStore** — saving/loading player data
- **GUI** — ScreenGui, TextLabel, TextButton
- **Tween** — smooth animations with TweenService
- **Pathfinding** — NPC navigation
- **Physics** — BodyVelocity, constraints

What would you like to learn about?`,
  timestamp: Date.now(),
};

export function AIAssistant({ username }: AIAssistantProps) {
  const [messages, setMessages] = useState<AIMessage[]>([INITIAL_MESSAGE]);
  const [inputValue, setInputValue] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const avatarColor = getAvatarColor(username);

  // Scroll to bottom on new messages/typing state — tracked via ref to satisfy linter
  const scrollTrigger = `${messages.length}-${isTyping ? 1 : 0}`;
  const prevScrollTrigger = useRef("");
  if (prevScrollTrigger.current !== scrollTrigger) {
    prevScrollTrigger.current = scrollTrigger;
    Promise.resolve().then(() => {
      bottomRef.current?.scrollIntoView({ behavior: "smooth" });
    });
  }

  async function handleSend(text?: string) {
    const messageText = (text ?? inputValue).trim();
    if (!messageText) return;

    const userMessage: AIMessage = {
      id: `user-${Date.now()}`,
      role: "user",
      text: messageText,
      timestamp: Date.now(),
    };

    setMessages((prev) => [...prev, userMessage]);
    setInputValue("");
    setIsTyping(true);

    // Simulate typing delay
    await new Promise((resolve) =>
      setTimeout(resolve, 600 + Math.random() * 800),
    );

    const aiText = getAIResponse(messageText);
    const aiMessage: AIMessage = {
      id: `ai-${Date.now()}`,
      role: "assistant",
      text: aiText,
      timestamp: Date.now(),
    };

    setIsTyping(false);
    setMessages((prev) => [...prev, aiMessage]);
  }

  function handleKeyDown(e: React.KeyboardEvent<HTMLTextAreaElement>) {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      void handleSend();
    }
  }

  return (
    <div className="flex-1 flex flex-col min-w-0 h-full">
      {/* Header */}
      <div
        className="px-6 py-4 shrink-0"
        style={{
          borderBottom: "1px solid oklch(0.24 0.014 265)",
          backgroundColor: "oklch(0.165 0.012 265)",
        }}
      >
        <div className="flex items-center gap-3">
          <div
            className="w-10 h-10 rounded-xl flex items-center justify-center"
            style={{
              background:
                "linear-gradient(135deg, oklch(0.56 0.18 248), oklch(0.62 0.18 295))",
            }}
          >
            <Bot size={20} style={{ color: "white" }} />
          </div>
          <div>
            <h1
              className="font-bold"
              style={{ color: "oklch(0.92 0.008 250)" }}
            >
              Roblox AI Assistant
            </h1>
            <p className="text-xs" style={{ color: "oklch(0.55 0.01 250)" }}>
              Ask me anything about Lua/Luau scripting for Roblox
            </p>
          </div>
        </div>

        {/* Suggestion chips */}
        <div className="flex flex-wrap gap-2 mt-4">
          {AI_SUGGESTIONS.map((suggestion) => (
            <button
              key={suggestion}
              type="button"
              onClick={() => void handleSend(suggestion)}
              className="text-xs px-3 py-1.5 rounded-full font-medium transition-all hover:scale-105"
              style={{
                backgroundColor: "oklch(0.25 0.018 265)",
                border: "1px solid oklch(0.32 0.016 265)",
                color: "oklch(0.75 0.01 250)",
              }}
            >
              <Sparkles size={10} className="inline mr-1" />
              {suggestion}
            </button>
          ))}
        </div>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto px-4 py-4 space-y-4">
        <AnimatePresence initial={false}>
          {messages.map((msg, i) => {
            const isUser = msg.role === "user";
            return (
              <motion.div
                key={msg.id}
                data-ocid={`ai.message.item.${i + 1}`}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.25, ease: "easeOut" }}
                className={`flex gap-3 ${isUser ? "flex-row-reverse" : "flex-row"}`}
              >
                {/* Avatar */}
                <div
                  className="w-9 h-9 rounded-full flex items-center justify-center text-sm font-bold text-white shrink-0 mt-0.5"
                  style={{
                    backgroundColor: isUser
                      ? avatarColor
                      : "linear-gradient(135deg, oklch(0.56 0.18 248), oklch(0.62 0.18 295))",
                    background: isUser
                      ? avatarColor
                      : "linear-gradient(135deg, oklch(0.56 0.18 248), oklch(0.62 0.18 295))",
                  }}
                >
                  {isUser ? username.charAt(0).toUpperCase() : "🤖"}
                </div>

                {/* Message bubble */}
                <div
                  className="max-w-[75%] rounded-2xl px-4 py-3 text-sm leading-relaxed"
                  style={
                    isUser
                      ? {
                          backgroundColor: "oklch(0.58 0.21 25)",
                          color: "white",
                          borderRadius: "18px 18px 4px 18px",
                        }
                      : {
                          backgroundColor: "oklch(0.22 0.016 265)",
                          color: "oklch(0.85 0.01 250)",
                          border: "1px solid oklch(0.3 0.016 265)",
                          borderRadius: "18px 18px 18px 4px",
                        }
                  }
                >
                  {isUser ? msg.text : parseAIMessage(msg.text)}
                </div>
              </motion.div>
            );
          })}

          {/* Typing indicator */}
          {isTyping && (
            <motion.div
              key="typing"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="flex gap-3"
              data-ocid="ai.chat.loading_state"
            >
              <div
                className="w-9 h-9 rounded-full flex items-center justify-center text-sm shrink-0"
                style={{
                  background:
                    "linear-gradient(135deg, oklch(0.56 0.18 248), oklch(0.62 0.18 295))",
                }}
              >
                🤖
              </div>
              <div
                className="px-4 py-3 rounded-2xl flex items-center gap-1"
                style={{
                  backgroundColor: "oklch(0.22 0.016 265)",
                  border: "1px solid oklch(0.3 0.016 265)",
                  borderRadius: "18px 18px 18px 4px",
                }}
              >
                {[0, 1, 2].map((j) => (
                  <span
                    key={j}
                    className="w-2 h-2 rounded-full"
                    style={{
                      backgroundColor: "oklch(0.55 0.01 250)",
                      animation: `bounce 1.2s ease-in-out ${j * 0.2}s infinite`,
                    }}
                  />
                ))}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
        <div ref={bottomRef} />
      </div>

      {/* Input */}
      <div
        className="px-4 pb-4 pt-2 shrink-0"
        style={{ backgroundColor: "oklch(0.165 0.012 265)" }}
      >
        <div
          className="flex items-end gap-2 rounded-xl px-4 py-2"
          style={{
            backgroundColor: "oklch(0.24 0.016 265)",
            border: "1px solid oklch(0.3 0.016 265)",
          }}
        >
          <textarea
            ref={inputRef}
            data-ocid="ai.chat.input"
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Ask about Lua scripting, game events, DataStore..."
            rows={1}
            className="flex-1 bg-transparent resize-none text-sm outline-none py-1.5 leading-relaxed"
            style={{
              color: "oklch(0.88 0.008 250)",
              maxHeight: "120px",
              overflowY: "auto",
            }}
            disabled={isTyping}
          />
          <Button
            data-ocid="ai.chat.send.button"
            size="icon"
            onClick={() => void handleSend()}
            disabled={!inputValue.trim() || isTyping}
            className="shrink-0 h-8 w-8 rounded-lg transition-all"
            style={{
              background:
                inputValue.trim() && !isTyping
                  ? "linear-gradient(135deg, oklch(0.56 0.18 248), oklch(0.62 0.18 295))"
                  : "oklch(0.3 0.016 265)",
              color:
                inputValue.trim() && !isTyping
                  ? "white"
                  : "oklch(0.5 0.01 250)",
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
          AI responses are focused on Roblox/Lua scripting · Press Enter to send
        </p>
      </div>

      <style>{`
        @keyframes bounce {
          0%, 100% { transform: translateY(0); }
          50% { transform: translateY(-4px); }
        }
      `}</style>
    </div>
  );
}
