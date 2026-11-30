export type FrogStyle = "round" | "tree" | "pond"
export type Mood = "idle" | "thinking" | "coding" | "victory"

export const frogStyles: Record<FrogStyle, Record<Mood, readonly string[]>> = {
  round: {
    idle: ["   ▄██▄   \n ▄█●██●█▄ \n ████████ \n  ▀█ ▿ █▀  \n   ▀   ▀   ", "   ▄██▄   \n ▄█•██•█▄ \n ████████ \n  ▀█ ▿ █▀  \n   ▀   ▀   "],
    thinking: ["   ▄██▄    ?\n ▄█●██●█▄  \n ████████  \n  ▀█ ▿ █▀  \n   ▀   ▀   "],
    coding: ["   ▄██▄   \n ▄█●██●█▄ \n ████████ \n  ▀█ ▿ █▀  \n   ▀   ▀   "],
    victory: [" ✦ ▄██▄ ✦ \n♪▄█●██●█▄♪\n ████████  \n  ▀█ ▿ █▀  \n   ▀   ▀   ", "   ▄██▄  ✦ \n ▄█●██●█▄♪\n ████████  \n  ▀█ ▿ █▀  \n♪  ▀   ▀   "],
  },
  tree: {
    idle: [
      "  ▄   ▄  \n █●█ █●█ \n▟███████▙\n ▟▀   ▀▙ ",
      "  ▄   ▄  \n █─█ █─█ \n▟███████▙\n ▟▀   ▀▙ ",
    ],
    thinking: [
      "  ▄   ▄  \n █◉█ █◉█ \n▟███████▙\n ▟▀   ▀▙ ",
      "  ▄   ▄  \n █●█ █●█ \n▟███████▙\n ▟▀   ▀▙ ",
    ],
    coding: [
      "  ▄   ▄  \n █●█ █●█ \n▟███████▙\n ▟▀   ▀▙ ",
      "  ▄   ▄  \n █◉█ █◉█ \n▟███████▙\n ▟▀   ▀▙ ",
    ],
    victory: [
      "  ▄   ▄  \n █●█ █●█ \n▟███████▙\n ▟▀   ▀▙ ",
      "  ▄   ▄  \n █●█ █●█ \n▟███████▙\n  ▟▀ ▀▙  ",
      "  ▄   ▄  \n █●█ █●█ \n▟███████▙\n  ▜▀ ▀▛  ",
      "  ▄   ▄  \n █●█ █●█ \n▟███████▙\n ▟▀   ▀▙ ",
    ],
  },
  pond: {
    idle: ["    ▄██▄    \n  ▄█ ◉  ◉ █▄ \n ▟██████████▙\n  ▀█  ▿  █▀  \n   ▀     ▀   ", "    ▄██▄    \n  ▄█ ·  · █▄ \n ▟██████████▙\n  ▀█  ▿  █▀  \n   ▀     ▀   "],
    thinking: ["    ▄██▄      ?\n  ▄█ ◉  ◉ █▄  \n ▟██████████▙ \n  ▀█  ▿  █▀  \n   ▀     ▀   "],
    coding: ["    ▄██▄    \n  ▄█ ◉  ◉ █▄ \n ▟██████████▙\n  ▀█  ▿  █▀  \n   ▀     ▀   "],
    victory: [" ✦  ▄██▄   ✦ \n♪ ▄█ ◉  ◉ █▄♪\n ▟██████████▙ \n  ▀█  ▿  █▀  \n♪  ▀     ▀  ♪", "    ▄██▄  ✦  \n♪ ▄█ ◉  ◉ █▄ \n ▟██████████▙♪\n  ▀█  ▿  █▀  \n   ▀     ▀   "],
  },
}

export const frogStyleNames: readonly FrogStyle[] = ["round", "tree", "pond"]

export function frame(style: FrogStyle, mood: Mood, tick = 0): string {
  const frames = frogStyles[style][mood]
  return frames[Math.abs(tick) % frames.length]
}

// Shared color boundaries keep the preview and TUI sprite identical.
export function spriteRows(sprite: string): { text: string; part: "body" | "eyes" | "feet" }[][] {
  const rows = sprite.split("\n")
  return rows.map((line, row) => line.split(/([●•◉·─])/u).filter(Boolean).map((text) => {
    if (row === 1 && /^[●•◉·─]$/u.test(text)) return { text, part: "eyes" as const }
    if (row === rows.length - 1 && /[^ ]/u.test(text)) return { text, part: "feet" as const }
    return { text, part: "body" as const }
  }))
}
