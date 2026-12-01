export type Mood = "idle" | "sleeping" | "thinking" | "coding" | "running" | "reading" | "waiting" | "permission" | "error" | "victory"

function victoryFrame(offset: number, accent: string, feet: string): string {
  const width = 13
  const place = (line: string) => {
    const cells = Array(width).fill(" ")
    Array.from(line).forEach((character, index) => {
      cells[offset + index] = character
    })
    return cells
  }
  const top = place("  ▄   ▄")
  top[0] = accent
  top[width - 1] = accent
  return [
    top.join(""),
    place(" █^█ █^█ ").join(""),
    place("▟███████▙").join(""),
    place(feet).join(""),
  ].join("\n")
}

export const frogFrames: Record<Mood, readonly string[]> = {
    idle: [
      "  ▄   ▄  \n █●█ █●█ \n▟███████▙\n ▟▀   ▀▙ ",
      "  ▄   ▄  \n █-█ █-█ \n▟███████▙\n ▟▀   ▀▙ ",
      "  ▄   ▄  \n █●█ █●█ \n▟███████▙\n ▟▀   ▀▙ ",
      "  ▄   ▄  \n █●█ █●█ \n▟███████▙\n▟▀     ▀▙",
    ],
    sleeping: [
      "  ▄   ▄    Z\n █-█ █-█  z\n▟███████▙ \n ▀▀   ▀▀",
      "  ▄   ▄    \n █-█ █-█  z\n▟███████▙ \n ▀▀   ▀▀ ",
    ],
    thinking: [
      "  ▄   ▄   ?\n █°█ █°█  \n▟███████▙ \n ▟▀   ▀▙  ",
      "  ▄   ▄    ??\n █°█ █°█   \n▟███████▙  \n ▟▀   ▀▙   ",
    ],
    coding: [
      "  ▄   ▄  \n █●█ █●█ \n▟███████▙\n ▟▀   ▀▙ ",
      "  ▄   ▄  \n █◉█ █◉█ \n▟███████▙\n ▟▀   ▀▙ ",
    ],
    running: [
      "  ▄   ▄  \n █●█ █●█ \n▟███████▙\n  ▀   █",
      "  ▄   ▄  \n █●█ █●█ \n▟███████▙\n  █   ▀",
    ],
    reading: [
      "  ▄   ▄  \n █.█ █.█ \n▟███████▙\n ▟▀   ▀▙ ",
      "  ▄   ▄  \n █.█ █.█ \n▟███████▙\n ▟▀   █ ",
      "  ▄   ▄  \n █.█ █.█ \n▟███████▙\n ▟▀  ▟▀ ",
      "  ▄   ▄  \n █.█ █.█ \n▟███████▙\n ▟▀   ▀▙ ",
    ],
    waiting: ["  ▄   ▄ ...\n █-█ █-█ \n▟███████▙\n  ▙   ▟"],
    permission: ["  ▄   ▄  !\n █•█ █●█ \n▟███████▙\n ▟▀   ▙ "],
    error: ["  ▄   ▄  !\n █×█ █×█ \n▟███████▙\n ▟▀   ▀▙ "],
    victory: [
      victoryFrame(0, "✦", " ▟▀   ▀▙ "),
      victoryFrame(1, "♪", "  ▟▀ ▀▙  "),
      victoryFrame(2, "✦", "  ▜▀ ▀▛  "),
      victoryFrame(1, "♪", " ▟▀   ▀▙ "),
    ],
}

export function frame(mood: Mood, tick = 0): string {
  if (mood === "thinking") {
    const reading = frogFrames.reading[Math.abs(tick) % frogFrames.reading.length].split("\n")
    reading[0] += " ??"
    return reading.join("\n")
  }
  const frames = frogFrames[mood]
  const step = Math.abs(tick)
  const index = mood === "idle" && frames.length > 1
    ? Math.floor(step / 2) % frames.length
    : mood === "sleeping" && frames.length > 1
      ? Math.floor(step / 4) % frames.length
    : step % frames.length
  return frames[index]
}

export function keyboardFrame(tick = 0): string {
  const active = tick % 2 === 0 ? "▣" : "□"
  return [
    "┌─────────────┐",
    "│   ━━━━━━━   │",
    `│ ${active} □ □ □ □ □ │`,
    "└─────────────┘",
  ].join("\n")
}

export function bookFrame(tick = 0): string {
  const slash = "/"
  const backslash = "\\"
  const frames = [
    [
      `|${backslash.repeat(3)} ${slash.repeat(3)}|`,
      `| ${backslash.repeat(2)}V// |`,
      "|  |=|  |",
      ` ${backslash}_|=|_/`,
    ],
    [
      `|${backslash.repeat(3)} |//|`,
      `| ${backslash.repeat(2)}V// |`,
      "|  |=|  |",
      ` ${backslash}_|=|_/`,
    ],
    [
      `|${backslash.repeat(4)} //|`,
      `| ${backslash.repeat(2)}V// |`,
      "|  |=|  |",
      ` ${backslash}_|=|_/`,
    ],
    [
      `|${backslash.repeat(3)}  ${slash.repeat(2)}|`,
      `| ${backslash.repeat(2)}V// |`,
      "|  |=|  |",
      ` ${backslash}_|=|_/`,
    ],
  ]
  const pageSequence = [0, 1, 2, 3]
  return frames[pageSequence[Math.abs(tick) % pageSequence.length]].join("\n")
}

// Shared color boundaries keep the preview and TUI sprite identical.
export function spriteRows(sprite: string): { text: string; part: "body" | "eyes" | "feet" }[][] {
  const rows = sprite.split("\n")
  return rows.map((line, row) => line.split(/([●•◉·°.—^-])/u).filter(Boolean).map((text) => {
    if (row === 1 && /^[●•◉·°.—^-]$/u.test(text)) return { text, part: "eyes" as const }
    if (row === rows.length - 1 && /[^ ]/u.test(text)) return { text, part: "feet" as const }
    return { text, part: "body" as const }
  }))
}
