import { bookFrame, FROG_ACCENT_COLOR, frame, frogPalette, keyboardFrame, spriteColor, spriteRows, SPRITE_WIDTH, type Mood } from "./src/animation"
import { projectColorPreference } from "./src/project-color"

const args = process.argv.slice(2)
const play = args.includes("--play")
const agentIndex = args.indexOf("--agent")
const previewAgent = agentIndex >= 0 ? args[agentIndex + 1] ?? "build" : process.env.OPENBUDDY_AGENT ?? "build"
const previewDirectory = process.cwd()
const palette = frogPalette(previewDirectory, previewAgent, projectColorPreference(previewDirectory))
const positional = args.filter((arg, index) => arg !== "--play" && (agentIndex < 0 || (index !== agentIndex && index !== agentIndex + 1)))
const requestedMood = positional[0] as Mood | undefined
const moods: Mood[] = ["idle", "thinking", "coding", "reading", "running", "permission", "error", "victory", "waiting", "sleeping"]
const reset = "\u001b[0m"

function foreground(hex: string) {
  const channels = hex.slice(1).match(/.{2}/gu)?.map((channel) => Number.parseInt(channel, 16)) ?? [255, 255, 255]
  return `\u001b[38;2;${channels.join(";")}m`
}

function coloredFrame(mood: Mood, tick = 0) {
  const art = spriteRows(frame(mood, tick)).map((row) => row.map((segment) => `${foreground(spriteColor(segment.part, palette))}${segment.text}`).join("")).join("\n")
  const propLines = mood === "coding"
    ? keyboardFrame(tick).split("\n")
    : mood === "reading" || mood === "thinking"
      ? bookFrame(tick).split("\n")
      : []
  const prop = Array.from({ length: 4 }, (_, index) => {
    const line = propLines[index] ?? " "
    const left = Math.max(0, Math.floor((SPRITE_WIDTH - Array.from(line).length) / 2))
    return `${" ".repeat(left)}${line}`.padEnd(SPRITE_WIDTH, " ")
  }).join("\n")
  return `${art}\n${foreground(FROG_ACCENT_COLOR)}${prop}${reset}`
}

function show(mood: Mood) {
  console.log(`\nfrog / ${mood}\n${coloredFrame(mood)}`)
}

if (play) {
  let moodIndex = 0
  let tick = 0
  const playMoods = requestedMood && moods.includes(requestedMood) ? [requestedMood] : moods
  const paint = () => {
    const mood = playMoods[moodIndex]
    process.stdout.write(`\u001b[2J\u001b[HOpenBuddy frog sampler — ${mood}\n${coloredFrame(mood, tick)}\n\nPress Ctrl+C to exit.`)
    tick++
    const duration = mood === "coding" ? 14 : mood === "idle" || mood === "sleeping" ? 8 : 4
    if (tick >= duration) {
      tick = 0
      moodIndex = (moodIndex + 1) % playMoods.length
    }
  }
  paint()
  setInterval(paint, 450)
} else if (requestedMood && moods.includes(requestedMood)) {
  show(requestedMood)
} else {
  for (const mood of moods) show(mood)
  console.log("\nUsage: bun run preview.ts [idle|thinking|coding|reading|running|waiting|permission|error|sleeping|victory]")
  console.log("       bun run preview.ts --play [mood]")
}
