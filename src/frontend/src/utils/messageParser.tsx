import type React from "react";

export function parseMessageText(text: string): React.ReactNode[] {
  const parts: React.ReactNode[] = [];
  const mentionRegex = /@(\w+)/g;
  let lastIndex = 0;
  let match = mentionRegex.exec(text);

  while (match !== null) {
    if (match.index > lastIndex) {
      parts.push(text.slice(lastIndex, match.index));
    }
    parts.push(
      <span key={match.index} className="mention">
        @{match[1]}
      </span>,
    );
    lastIndex = match.index + match[0].length;
    match = mentionRegex.exec(text);
  }

  if (lastIndex < text.length) {
    parts.push(text.slice(lastIndex));
  }

  return parts.length > 0 ? parts : [text];
}

export function parseAIMessage(text: string): React.ReactNode[] {
  const lines = text.split("\n");
  const result: React.ReactNode[] = [];
  let i = 0;

  while (i < lines.length) {
    const line = lines[i];

    // Code block start
    if (line.startsWith("```")) {
      const codeLines: string[] = [];
      i++;
      while (i < lines.length && !lines[i].startsWith("```")) {
        codeLines.push(lines[i]);
        i++;
      }
      result.push(
        <code key={`code-${i}`} className="code-block">
          {codeLines.join("\n")}
        </code>,
      );
      i++;
      continue;
    }

    // Bold headings ##
    if (line.startsWith("## ")) {
      result.push(
        <strong
          key={`h-${i}`}
          style={{
            display: "block",
            fontSize: "1.05em",
            marginTop: "6px",
            marginBottom: "2px",
            color: "oklch(0.92 0.008 250)",
          }}
        >
          {parseInlineFormatting(line.slice(3))}
        </strong>,
      );
      i++;
      continue;
    }

    // List items
    if (line.startsWith("- ")) {
      result.push(
        <span key={`li-${i}`} style={{ display: "block", paddingLeft: "16px" }}>
          {"• "}
          {parseInlineFormatting(line.slice(2))}
        </span>,
      );
      i++;
      continue;
    }

    // Empty line = spacing
    if (line === "") {
      result.push(
        <span key={`sp-${i}`} style={{ display: "block", height: "6px" }} />,
      );
      i++;
      continue;
    }

    result.push(
      <span key={`t-${i}`} style={{ display: "block" }}>
        {parseInlineFormatting(line)}
      </span>,
    );
    i++;
  }

  return result;
}

function parseInlineFormatting(text: string): React.ReactNode[] {
  const parts: React.ReactNode[] = [];
  const regex = /\*\*(.+?)\*\*|`(.+?)`/g;
  let lastIndex = 0;
  let match = regex.exec(text);

  while (match !== null) {
    if (match.index > lastIndex) {
      parts.push(text.slice(lastIndex, match.index));
    }
    if (match[1] !== undefined) {
      parts.push(<strong key={`b-${match.index}`}>{match[1]}</strong>);
    } else if (match[2] !== undefined) {
      parts.push(
        <code key={`ic-${match.index}`} className="inline-code">
          {match[2]}
        </code>,
      );
    }
    lastIndex = match.index + match[0].length;
    match = regex.exec(text);
  }

  if (lastIndex < text.length) {
    parts.push(text.slice(lastIndex));
  }

  return parts.length > 0 ? parts : [text];
}
