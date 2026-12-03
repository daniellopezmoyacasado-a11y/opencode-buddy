export type Mood = "idle" | "sleeping" | "thinking" | "coding" | "running" | "reading" | "waiting" | "permission" | "error" | "victory"

export const SPRITE_WIDTH = 20
export const SPRITE_HEIGHT = 4
const SPRITE_LEFT = 5

export type SpritePart = "body" | "eyes" | "feet"

export type FrogPalette = { body: string; legs: string }

export const FROG_EYE_COLOR = "#fff1bd"
export const FROG_ACCENT_COLOR = "#f2f4f1"

function hashString(value: string): number {
  let hash = 0x811c9dc5
  for (let index = 0; index < value.length; index++) {
    hash ^= value.charCodeAt(index)
    hash = Math.imul(hash, 0x01000193)
  }
  return hash >>> 0
}

function hslToHex(hue: number, saturation: number, lightness: number): string {
  const s = saturation / 100
  const l = lightness / 100
  const chroma = (1 - Math.abs(2 * l - 1)) * s
  const section = hue / 60
  const x = chroma * (1 - Math.abs((section % 2) - 1))
  const [red, green, blue] = section < 1 ? [chroma, x, 0]
    : section < 2 ? [x, chroma, 0]
      : section < 3 ? [0, chroma, x]
        : section < 4 ? [0, x, chroma]
          : section < 5 ? [x, 0, chroma]
            : [chroma, 0, x]
  const m = l - chroma / 2
  return `#${[red, green, blue]
    .map((channel) => Math.round((channel + m) * 255).toString(16).padStart(2, "0"))
    .join("")}`
}

function normalizeHexColor(value: string): string | undefined {
  const match = /^#([\da-f]{3}|[\da-f]{6})$/iu.exec(value.trim())
  if (!match) return undefined
  const hex = match[1].toLowerCase()
  return hex.length === 3 ? `#${[...hex].map((channel) => channel + channel).join("")}` : `#${hex}`
}

function darkerColor(color: string): string {
  const channels = color.slice(1).match(/.{2}/gu) ?? []
  return `#${channels.map((channel) => Math.round(Number.parseInt(channel, 16) * 0.58).toString(16).padStart(2, "0")).join("")}`
}

export function frogPalette(directory: string, agent: string, colorPreference?: string): FrogPalette {
  const preference = colorPreference?.trim()
  if (preference?.toLowerCase() === "default") return { body: "#88c85a", legs: "#5d9f3f" }
  const override = preference ? normalizeHexColor(preference) : undefined
  if (override) return { body: override, legs: darkerColor(override) }

  const hash = hashString(`${directory}\u001f${agent}`)
  const hue = hash % 360
  const saturation = 65 + ((hash >>> 8) % 16)
  const lightness = 66 + ((hash >>> 16) % 7)
  const body = hslToHex(hue, saturation, lightness)
  return { body, legs: darkerColor(body) }
}

export function spriteColor(part: SpritePart, palette: FrogPalette): string {
  if (part === "eyes") return FROG_EYE_COLOR
  if (part === "feet") return palette.legs
  return palette.body
}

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
  if (mood === "coding") {
    const step = Math.abs(tick)
    if (step < 2) return frogFrames.coding[0]
    const foot = Math.floor(step / 2) % 2 === 1 ? "  █   ▀ " : "  ▀   █ "
    return `  ▄   ▄  \n █.█ █.█ \n▟███████▙\n${foot}`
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
  const step = Math.abs(tick)
  const typingStep = Math.max(0, Math.floor(step / 2) - 1)
  const position = typingStep % 6
  const keys = Array.from({ length: 6 }, (_, index) => index === position && step % 2 === 0 ? "▣" : "□")
  return [
    "┌─────────────┐",
    "│   ━━━━━━━   │",
    `│ ${keys.join(" ")} │`,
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
  const page = frames[pageSequence[Math.abs(tick) % pageSequence.length]]
  const width = Math.max(...page.map((line) => Array.from(line).length))
  return page.map((line) => line.padEnd(width, " ")).join("\n")
}

// Keep every mood on the same four-row, fifteen-column canvas.
export function spriteRows(sprite: string): { text: string; part: "body" | "eyes" | "feet" }[][] {
  const sourceRows = sprite.split("\n")
  const rows = Array.from({ length: SPRITE_HEIGHT }, (_, index) =>
    `${" ".repeat(SPRITE_LEFT)}${(sourceRows[index] ?? "").slice(0, SPRITE_WIDTH - SPRITE_LEFT)}`.padEnd(SPRITE_WIDTH, " "),
  )
  return rows.map((line, row) => line.split(/([●•◉·°.—^-])/u).filter(Boolean).map((text) => {
    if (row === 1 && /^[●•◉·°.—^-]$/u.test(text)) return { text, part: "eyes" as const }
    if (row === rows.length - 1 && /[^ ]/u.test(text)) return { text, part: "feet" as const }
    return { text, part: "body" as const }
  }))
}
