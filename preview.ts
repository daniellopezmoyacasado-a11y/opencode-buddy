import { frame, animals, type Animal, type Mood } from "./src/animation"

const args = process.argv.slice(2)
const play = args.includes("--play")
const positional = args.filter((arg) => arg !== "--play")
const requestedAnimal = positional[0] as Animal | undefined
const requestedMood = positional[1] as Mood | undefined
const animalNames = Object.keys(animals) as Animal[]
const moods: Mood[] = ["idle", "thinking", "victory"]
const ansi = { reset: "\u001b[0m", brown: "\u001b[38;5;179m", cyan: "\u001b[38;5;81m", red: "\u001b[38;5;203m" }

function show(animal: Animal, mood: Mood) {
  const color = animal === "dolphin" ? ansi.cyan : animal === "shark" ? ansi.red : ansi.brown
  console.log(`\n${animal} / ${mood}\n${color}${frame(animal, mood, 0)}${ansi.reset}`)
}

if (play) {
  const animal = requestedAnimal && animalNames.includes(requestedAnimal) ? requestedAnimal : "capybara"
  let tick = 0
  const paint = () => {
    const mood = moods[Math.floor(tick / 4) % moods.length]
    const color = animal === "dolphin" ? ansi.cyan : animal === "shark" ? ansi.red : ansi.brown
    process.stdout.write(`\u001b[2J\u001b[HOpenBuddy preview — ${animal} / ${mood}\n${color}${frame(animal, mood, tick)}${ansi.reset}\n\nPress Ctrl+C to exit.`)
    tick++
  }
  paint()
  setInterval(paint, 450)
} else if (requestedAnimal && requestedMood && animalNames.includes(requestedAnimal) && moods.includes(requestedMood)) {
  show(requestedAnimal, requestedMood)
} else {
  for (const animal of animalNames) for (const mood of moods) show(animal, mood)
  console.log("\nUsage: bun run preview.ts [capybara|dolphin|shark] [idle|thinking|victory]")
}
