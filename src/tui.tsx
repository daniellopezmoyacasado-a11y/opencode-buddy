import { Plugin } from "@opencode/plugin/tui"
import { createSignal } from "solid-js"
import { frame, spriteRows, type Mood } from "./animation"

export default Plugin.define({
  id: "openbuddy",
  setup(context) {
    const [mood, setMood] = createSignal<Mood>("idle")
    const [tick, setTick] = createSignal(0)
    let victoryTimer: ReturnType<typeof setTimeout> | undefined
    const clearVictoryTimer = () => {
      if (victoryTimer) clearTimeout(victoryTimer)
      victoryTimer = undefined
    }

    const stops = [
      context.data.on("session.execution.started", () => {
        clearVictoryTimer()
        setMood("thinking")
      }),
      context.data.on("session.tool.called", () => setMood("coding")),
      context.data.on("session.tool.success", () => setMood("thinking")),
      context.data.on("session.execution.succeeded", () => {
        setMood("victory")
        victoryTimer = setTimeout(() => {
          victoryTimer = undefined
          setMood("idle")
        }, 1800)
      }),
      context.data.on("session.execution.failed", () => {
        clearVictoryTimer()
        setMood("thinking")
      }),
      context.data.on("session.idle", () => {
        if (!victoryTimer) setMood("idle")
      }),
    ]

    const stopSlot = context.ui.slot({
      append: "sidebar.footer",
      render: () => <BuddyView mood={mood} tick={tick} />,
    })
    const interval = setInterval(() => setTick((value) => value + 1), 900)

    return () => {
      clearInterval(interval)
      clearVictoryTimer()
      stops.forEach((stop) => stop())
      stopSlot()
    }
  },
})

function BuddyView(props: { mood: () => Mood; tick: () => number }) {
  const sprite = () => frame("tree", props.mood(), props.tick())
  const color = (part: "body" | "eyes" | "feet") => part === "eyes" ? "#fff1bd" : part === "feet" ? "#5d9f3f" : "#88c85a"
  return (
    <box flexDirection="column" paddingLeft={1} paddingTop={1}>
      {spriteRows(sprite()).map((row) => (
        <box flexDirection="row">{row.map((segment) => <text fg={color(segment.part)}>{segment.text}</text>)}</box>
      ))}
      {props.mood() === "coding" && <text fg="#9a9a9a">{props.tick() % 2 ? "▁▃▁ [A] ▁▃▁" : "▁▃▁ [S] ▁▃▁"}</text>}
      <text fg="#9a9a9a">OpenBuddy frog · {props.mood()}</text>
    </box>
  )
}
