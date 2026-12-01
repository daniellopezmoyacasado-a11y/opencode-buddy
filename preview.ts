import { bookFrame, frame, keyboardFrame, spriteRows, type Mood } from "./src/animation"

const args = process.argv.slice(2)
const play = args.includes("--play")
const positional = args.filter((arg) => arg !== "--play")
const requestedMood = positional[0] as Mood | undefined
const moods: Mood[] = ["idle", "thinking", "coding", "reading", "running", "permission", "error", "victory", "waiting", "sleeping"]
const green = "\u001b[38;5;114m"
const eyes = "\u001b[38;5;230m"
const feet = "\u001b[38;5;71m"
const reset = "\u001b[0m"

function coloredFrame(mood: Mood, tick = 0) {
  const art = spriteRows(frame(mood, tick)).map((row) => `${mood === "coding" || mood === "reading" ? "  " : ""}${row.map((segment) => `${segment.part === "eyes" ? eyes : segment.part === "feet" ? feet : green}${segment.text}`).join("")}`).join("\n")
  const prop = mood === "coding" ? keyboardFrame(tick) : mood === "reading" ? `  ${bookFrame(tick).replaceAll("\n", "\n  ")}` : ""
  return `${mood === "sleeping" ? "\n" : ""}${art}${prop ? `\n${prop}` : ""}${reset}`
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
    const duration = mood === "idle" || mood === "sleeping" ? 8 : 4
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
