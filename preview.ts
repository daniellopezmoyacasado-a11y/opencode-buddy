import { frame, spriteRows, frogStyleNames, type FrogStyle, type Mood } from "./src/animation"

const args = process.argv.slice(2)
const play = args.includes("--play")
const positional = args.filter((arg) => arg !== "--play")
const requestedStyle = positional[0] as FrogStyle | undefined
const requestedMood = positional[1] as Mood | undefined
const moods: Mood[] = ["idle", "thinking", "coding", "victory"]
const green = "\u001b[38;5;114m"
const eyes = "\u001b[38;5;230m"
const feet = "\u001b[38;5;71m"
const reset = "\u001b[0m"

function coloredFrame(style: FrogStyle, mood: Mood, tick = 0) {
  const art = spriteRows(frame(style, mood, tick)).map((row) => row.map((segment) => `${segment.part === "eyes" ? eyes : segment.part === "feet" ? feet : green}${segment.text}`).join("")).join("\n")
  return art + (mood === "coding" ? `\n${tick % 2 ? "▁▃▁ [A] ▁▃▁" : "▁▃▁ [S] ▁▃▁"}` : "") + reset
}

function show(style: FrogStyle, mood: Mood) {
  console.log(`\n${style} frog / ${mood}\n${coloredFrame(style, mood)}`)
}

if (play) {
  const style = requestedStyle && frogStyleNames.includes(requestedStyle) ? requestedStyle : "tree"
  let tick = 0
  const paint = () => {
    const mood = moods[Math.floor(tick / 4) % moods.length]
    process.stdout.write(`\u001b[2J\u001b[HOpenBuddy frog sampler — ${style} / ${mood}\n${coloredFrame(style, mood, tick)}\n\nPress Ctrl+C to exit.`)
    tick++
  }
  paint()
  setInterval(paint, 450)
} else if (requestedStyle && requestedMood && frogStyleNames.includes(requestedStyle) && moods.includes(requestedMood)) {
  show(requestedStyle, requestedMood)
} else {
  for (const style of frogStyleNames) {
    console.log(`\n=== ${style.toUpperCase()} FROG ===`)
    for (const mood of moods) show(style, mood)
  }
  console.log("\nUsage: bun run preview.ts [round|tree|pond] [idle|thinking|victory]")
  console.log("       bun run preview.ts --play [round|tree|pond]")
}
