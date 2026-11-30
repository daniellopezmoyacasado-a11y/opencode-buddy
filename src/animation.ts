export type Animal = "capybara" | "dolphin" | "shark"
export type Mood = "idle" | "thinking" | "victory"

export const animals: Record<Animal, Record<Mood, readonly string[]>> = {
  capybara: {
    idle: ["  ▄██▄  \n ▟████▙ \n █◉  ◉█ \n ▀▘  ▝▀ ", "  ▄██▄  \n ▟████▙ \n █•  •█ \n ▀▘  ▝▀ "],
    thinking: ["  ▄██▄  \n ▟████▙ \n █◉  ◉█  ?\n ▀▘  ▝▀ "],
    victory: [" ✦ ▄██▄ ✦\n  ▟████▙ \n ♪█◉  ◉█♪\n  ▀▘  ▝▀ ", "  ▄██▄  ✦\n♪▟████▙ \n  █◉  ◉█\n ♪▀▘  ▝▀ "],
  },
  dolphin: {
    idle: ["   __    \n _/ o\\__ \n<___   __)\n    \\_/  ", "   __    \n _/ ·\\__ \n<___   __)\n    \\_/  "],
    thinking: ["   __    ?\n _/ o\\__ \n<___   __)\n    \\_/  "],
    victory: [" ✦ __ ✦  \n _/ o\\__♪\n<___   __)\n    \\_/ ♪", "♪  __    \n _/ o\\__ \n<___   __)✦\n    \\_/  "],
  },
  shark: {
    idle: ["   /\\    \n  /◉ ◉\\  \n /  ▿  \\\n/_______\\", "   /\\    \n  /• •\\  \n /  ▿  \\\n/_______\\"],
    thinking: ["   /\\   ?\n  /◉ ◉\\  \n /  ▿  \\\n/_______\\"],
    victory: [" ✦ /\\ ✦  \n♪ /◉ ◉\\  \n /  ▿  \\\n/_______\\ ♪", "  /\\   ♪ \n /◉ ◉\\ ✦\n /  ▿  \\\n/_______\\"],
  },
}

export function frame(animal: Animal, mood: Mood, tick = 0): string {
  const frames = animals[animal][mood]
  return frames[Math.abs(tick) % frames.length]
}
