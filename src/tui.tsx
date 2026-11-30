import type { RGBA, TuiPluginModule } from "@opencode-ai/plugin/tui"
import { createSignal } from "solid-js"
import { frame, type Animal, type Mood } from "./animation"

const validAnimals: readonly Animal[] = ["capybara", "dolphin", "shark"]

const openBuddy: TuiPluginModule = {
  id: "openbuddy",
  async tui(api, options) {
    const optionAnimal = options?.animal
    const animal: Animal = validAnimals.includes(optionAnimal as Animal)
      ? (optionAnimal as Animal)
      : "capybara"
    const [mood, setMood] = createSignal<Mood>("idle")
    const [tick, setTick] = createSignal(0)
    let victoryTimer: ReturnType<typeof setTimeout> | undefined
    const clearVictoryTimer = () => {
      if (victoryTimer) clearTimeout(victoryTimer)
      victoryTimer = undefined
    }

    const stopEvents = [
      api.event.on("session.next.step.started", () => {
        clearVictoryTimer()
        setMood("thinking")
      }),
      api.event.on("session.next.step.ended", () => {
        setMood("victory")
        victoryTimer = setTimeout(() => {
          victoryTimer = undefined
          setMood("idle")
        }, 1800)
      }),
      api.event.on("session.idle", () => {
        if (!victoryTimer) setMood("idle")
      }),
    ]
    const stopSlot = api.slots.register({
      slots: {
        sidebar_footer: () => (
          <BuddyView
            animal={animal}
            mood={mood}
            tick={tick}
            color={() => api.theme.current.primary}
            muted={() => api.theme.current.textMuted}
          />
        ),
      },
    })

    const interval = setInterval(() => setTick((value) => value + 1), 900)
    api.lifecycle.onDispose(() => {
      clearInterval(interval)
      clearVictoryTimer()
      stopEvents.forEach((stop) => stop())
      stopSlot()
    })
  },
}

function BuddyView(props: {
  animal: Animal
  mood: () => Mood
  tick: () => number
  color: () => RGBA
  muted: () => RGBA
}) {
  return (
    <box flexDirection="column" paddingLeft={1} paddingTop={1}>
      <text fg={props.color()}>{frame(props.animal, props.mood(), props.tick())}</text>
      <text fg={props.muted()}>OpenBuddy · {props.mood()}</text>
    </box>
  )
}

export default openBuddy
