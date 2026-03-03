import { Button } from "@/components/ui/button";
import { ExternalLink } from "lucide-react";
import { motion } from "motion/react";

interface Tool {
  name: string;
  description: string;
  url: string;
  emoji: string;
  category: string;
  color: string;
}

const TOOLS: Tool[] = [
  {
    name: "Roblox Studio",
    description:
      "Build and script your Roblox games with the official game editor",
    url: "https://www.roblox.com/create",
    emoji: "🎮",
    category: "Game Dev",
    color: "oklch(0.56 0.18 248)",
  },
  {
    name: "Roblox Player",
    description: "Play and test your Roblox games on any device",
    url: "https://www.roblox.com",
    emoji: "🕹️",
    category: "Game Dev",
    color: "oklch(0.58 0.21 25)",
  },
  {
    name: "Meshy AI",
    description: "Generate stunning 3D models and textures with AI in minutes",
    url: "https://www.meshy.ai",
    emoji: "🧊",
    category: "3D & Art",
    color: "oklch(0.65 0.16 145)",
  },
  {
    name: "ChatGPT",
    description: "OpenAI's conversational AI for coding help and brainstorming",
    url: "https://chatgpt.com",
    emoji: "🤖",
    category: "AI Tools",
    color: "oklch(0.72 0.19 60)",
  },
  {
    name: "Google Gemini",
    description: "Google's multimodal AI for brainstorming, writing, and code",
    url: "https://gemini.google.com",
    emoji: "✨",
    category: "AI Tools",
    color: "oklch(0.62 0.18 295)",
  },
  {
    name: "GitHub Copilot",
    description:
      "AI pair programmer — get code suggestions right in your editor",
    url: "https://github.com/features/copilot",
    emoji: "🐙",
    category: "AI Tools",
    color: "oklch(0.6 0.17 180)",
  },
  {
    name: "Blackbox AI",
    description: "AI coding assistant that works directly in your browser",
    url: "https://www.blackbox.ai",
    emoji: "⬛",
    category: "AI Tools",
    color: "oklch(0.55 0.01 250)",
  },
  {
    name: "Blender",
    description:
      "Free and open-source 3D modeling, rigging, and animation suite",
    url: "https://www.blender.org/download",
    emoji: "🔷",
    category: "3D & Art",
    color: "oklch(0.65 0.2 320)",
  },
];

const container = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: { staggerChildren: 0.06 },
  },
};

const item = {
  hidden: { opacity: 0, y: 16 },
  show: { opacity: 1, y: 0, transition: { duration: 0.3 } },
};

export function ToolsHub() {
  return (
    <div className="flex-1 overflow-y-auto p-6">
      {/* Header */}
      <div className="mb-8">
        <h1
          className="text-2xl font-bold mb-1"
          style={{ color: "oklch(0.92 0.008 250)" }}
        >
          🛠️ Tools Hub
        </h1>
        <p style={{ color: "oklch(0.55 0.01 250)", fontSize: "0.9em" }}>
          All the tools your team needs for Roblox game development — in one
          place.
        </p>
      </div>

      {/* Grid */}
      <motion.div
        className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4"
        variants={container}
        initial="hidden"
        animate="show"
      >
        {TOOLS.map((tool, i) => (
          <motion.div key={tool.name} variants={item}>
            <div
              data-ocid={`tools.item.${i + 1}`}
              className="group flex flex-col h-full rounded-xl p-4 transition-all duration-200 hover:scale-[1.01] hover:shadow-xl"
              style={{
                backgroundColor: "oklch(0.2 0.016 265)",
                border: "1px solid oklch(0.28 0.016 265)",
              }}
            >
              {/* Icon + Category */}
              <div className="flex items-start justify-between mb-3">
                <div
                  className="w-12 h-12 rounded-xl flex items-center justify-center text-2xl"
                  style={{
                    backgroundColor: `${tool.color.replace(")", " / 0.15)")}`,
                    border: `1px solid ${tool.color.replace(")", " / 0.25)")}`,
                  }}
                >
                  {tool.emoji}
                </div>
                <span
                  className="text-xs px-2 py-1 rounded-full font-medium"
                  style={{
                    backgroundColor: `${tool.color.replace(")", " / 0.12)")}`,
                    color: tool.color,
                  }}
                >
                  {tool.category}
                </span>
              </div>

              {/* Content */}
              <div className="flex-1 mb-4">
                <h3
                  className="font-semibold mb-1"
                  style={{ color: "oklch(0.9 0.008 250)" }}
                >
                  {tool.name}
                </h3>
                <p
                  className="text-sm leading-relaxed"
                  style={{ color: "oklch(0.55 0.01 250)" }}
                >
                  {tool.description}
                </p>
              </div>

              {/* Open button */}
              <Button
                data-ocid={`tools.open.button.${i + 1}`}
                className="w-full gap-2 text-sm font-semibold transition-all"
                style={{
                  backgroundColor: tool.color,
                  color: "white",
                  border: "none",
                }}
                onClick={() =>
                  window.open(tool.url, "_blank", "noopener,noreferrer")
                }
              >
                Open
                <ExternalLink size={13} />
              </Button>
            </div>
          </motion.div>
        ))}
      </motion.div>
    </div>
  );
}
