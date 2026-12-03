import { Plugin } from "@opencode/plugin/tui"
import { createSignal } from "solid-js"
import { cpus, freemem, totalmem } from "node:os"
import { bookFrame, FROG_ACCENT_COLOR, frame, frogPalette, keyboardFrame, spriteColor, spriteRows, SPRITE_WIDTH, type FrogPalette, type Mood } from "./animation"
import { projectColorPreference } from "./project-color"

type BuddyProgress = {
  version: 1
  startedOn: string
  day: string
  dailyTokens: number
  dailyTasks: number
  dailyBugfixes: number
  totalTasks: number
  totalBugfixes: number
  totalXP: number
}

const LEVELS = [
  { name: "Novice", xp: 0 },
  { name: "Intermediate", xp: 100 },
  { name: "Advanced", xp: 300 },
  { name: "Expert", xp: 700 },
  { name: "Master", xp: 1500 },
  { name: "Legendary", xp: 3000 },
]
const DAILY_BASE_TOKENS = 5000
const DAILY_GROWTH_TOKENS = 250
const DAILY_MAX_TOKENS = 30000

function dateKey(date = new Date()) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`
}

function createProgress(): BuddyProgress {
  const today = dateKey()
  return { version: 1, startedOn: today, day: today, dailyTokens: 0, dailyTasks: 0, dailyBugfixes: 0, totalTasks: 0, totalBugfixes: 0, totalXP: 0 }
}

function normalizeProgress(value: BuddyProgress): BuddyProgress {
  const initial = createProgress()
  const progress = { ...initial, ...value }
  if (progress.day !== dateKey()) {
    progress.day = dateKey()
    progress.dailyTokens = 0
    progress.dailyTasks = 0
    progress.dailyBugfixes = 0
  }
  return progress
}

function dailyTarget(progress: BuddyProgress) {
  const start = new Date(`${progress.startedOn}T00:00:00`).getTime()
  const today = new Date(`${dateKey()}T00:00:00`).getTime()
  const elapsedDays = Number.isFinite(start) ? Math.max(0, Math.floor((today - start) / 86_400_000)) : 0
  const hash = [...dateKey()].reduce((value, char) => (value * 31 + char.charCodeAt(0)) >>> 0, 7)
  const variation = 0.9 + (hash % 201) / 1000
  return Math.min(DAILY_MAX_TOKENS, Math.round((DAILY_BASE_TOKENS + elapsedDays * DAILY_GROWTH_TOKENS) * variation))
}

function levelFor(xp: number) {
  let index = 0
  for (let i = 1; i < LEVELS.length; i++) if (xp >= LEVELS[i].xp) index = i
  const current = LEVELS[index]
  const next = LEVELS[index + 1]
  return { current, next, progress: next ? Math.min(100, Math.floor(((xp - current.xp) / (next.xp - current.xp)) * 100)) : 100 }
}

function formatTokens(value: number) {
  return value >= 1_000_000 ? `${(value / 1_000_000).toFixed(1)}M` : value >= 10_000 ? `${(value / 1000).toFixed(1)}k` : String(Math.floor(value))
}

function cpuSnapshot() {
  const cores = cpus()
  return cores.reduce((totals, core) => {
    const times = core.times
    return { idle: totals.idle + times.idle, total: totals.total + times.user + times.nice + times.sys + times.idle + times.irq }
  }, { idle: 0, total: 0 })
}

export default Plugin.define({
  id: "openbuddy",
  setup(context) {
    const defaultDirectory = (context.location ?? context.data.location.default()).directory
    const [agentSelections, setAgentSelections] = createSignal<Record<string, string>>({})
    const [progress, updateProgress] = context.storage.store("openbuddy.progress.v1", { initial: createProgress() })
    const [mood, setMood] = createSignal<Mood>("idle")
    const [tick, setTick] = createSignal(0)
    const [codingTick, setCodingTick] = createSignal(0)
    const [cpu, setCpu] = createSignal<number | undefined>()
    const [ram, setRam] = createSignal({ used: totalmem() - freemem(), total: totalmem() })
    const [activeAgents, setActiveAgents] = createSignal(0)
    const activeSessions = new Set<string>()
    let previousCPU = cpuSnapshot()
    let profileWrites = Promise.resolve()
    const mutateProgress = (mutate: (draft: BuddyProgress) => void) => {
      profileWrites = profileWrites.then(async () => {
        await updateProgress((draft) => {
          const current = normalizeProgress(draft as BuddyProgress)
          Object.assign(draft, current)
          mutate(draft as BuddyProgress)
        })
      }).catch(() => undefined)
      return profileWrites
    }
    const updateActive = (sessionID: string, active: boolean) => {
      if (active) activeSessions.add(sessionID)
      else activeSessions.delete(sessionID)
      setActiveAgents(activeSessions.size)
    }
    const awardTask = (bugfix: boolean) => mutateProgress((draft) => {
      draft.dailyTasks += 1
      draft.totalTasks += 1
      draft.totalXP += bugfix ? 75 : 25
      if (bugfix) {
        draft.dailyBugfixes += 1
        draft.totalBugfixes += 1
      }
    })
    let moodTimer: ReturnType<typeof setTimeout> | undefined
    let transitionTimer: ReturnType<typeof setTimeout> | undefined
    let idleTimer: ReturnType<typeof setTimeout> | undefined
    let sleepTimer: ReturnType<typeof setTimeout> | undefined
    let holdUntil = 0
    let queuedMood: { mood: Mood; duration: number; after?: () => void } | undefined
    const clearMoodTimer = () => {
      if (moodTimer) clearTimeout(moodTimer)
      moodTimer = undefined
    }
    const clearSleepTimer = () => {
      if (sleepTimer) clearTimeout(sleepTimer)
      sleepTimer = undefined
    }
    const clearIdleTimer = () => {
      if (idleTimer) clearTimeout(idleTimer)
      idleTimer = undefined
    }
    const clearQueuedMood = () => {
      if (transitionTimer) clearTimeout(transitionTimer)
      transitionTimer = undefined
      queuedMood = undefined
    }
    const minimumDisplay: Partial<Record<Mood, number>> = {
      thinking: 700,
      coding: 1000,
      running: 1000,
      reading: 1000,
      waiting: 800,
    }
    const showMood = (next: Mood, duration = 0, after?: () => void, force = false) => {
      const urgent = next === "permission" || next === "error" || next === "victory"
      if (mood() === "permission" && next !== "permission" && !force) return
      const remaining = holdUntil - Date.now()
      if (!force && !urgent && mood() !== next && remaining > 0) {
        queuedMood = { mood: next, duration, after }
        if (!transitionTimer) transitionTimer = setTimeout(() => {
          transitionTimer = undefined
          const queued = queuedMood
          queuedMood = undefined
          if (queued) showMood(queued.mood, queued.duration, queued.after)
        }, remaining)
        return
      }
      if (urgent || force) clearQueuedMood()
      clearMoodTimer()
      setMood(next)
      holdUntil = Date.now() + Math.max(minimumDisplay[next] ?? 0, duration)
      if (duration > 0) moodTimer = setTimeout(() => {
        moodTimer = undefined
        after?.()
      }, duration)
    }
    const waitForInput = () => {
      clearQueuedMood()
      clearMoodTimer()
      clearIdleTimer()
      setMood("waiting")
      holdUntil = Date.now() + (minimumDisplay.waiting ?? 0)
      idleTimer = setTimeout(() => {
        idleTimer = undefined
        if (mood() === "waiting") {
          setMood("idle")
          holdUntil = Date.now()
        }
      }, 3000)
      clearSleepTimer()
      sleepTimer = setTimeout(() => {
        sleepTimer = undefined
        if (mood() === "waiting" || mood() === "idle") setMood("sleeping")
      }, 60_000)
    }
    const wake = () => {
      clearMoodTimer()
      clearQueuedMood()
      clearIdleTimer()
      clearSleepTimer()
    }

    const stops = [
      context.data.on("session.agent.selected", (event) => {
        setAgentSelections((current) => ({ ...current, [event.data.sessionID]: event.data.agent }))
      }),
      context.data.on("session.execution.started", (event) => {
        updateActive(event.data.sessionID, true)
        wake()
        showMood("thinking", 0, undefined, true)
      }),
      context.data.on("session.tool.input.started", (event) => {
        wake()
        const toolName = event.data.name.toLowerCase()
        const reading = ["read", "glob", "grep", "webfetch", "websearch", "codesearch", "list", "lsp"].includes(toolName)
        showMood(reading ? "reading" : "coding")
      }),
      context.data.on("session.shell.started", () => {
        wake()
        showMood("running")
      }),
      context.data.on("session.shell.ended", () => showMood("thinking", 700)),
      context.data.on("session.tool.success", () => showMood("thinking", 700)),
      context.data.on("session.tool.failed", () => showMood("error", 1800, () => showMood("thinking", 0, undefined, true))),
      context.data.on("permission.asked", () => {
        wake()
        showMood("permission")
      }),
      context.data.on("permission.replied", () => showMood("thinking", 700, undefined, true)),
      context.data.on("session.step.ended", (event) => {
        const usage = event.data.tokens
        const used = usage.input + usage.output + usage.reasoning + usage.cache.read + usage.cache.write
        void mutateProgress((draft) => { draft.dailyTokens += used })
      }),
      context.data.on("session.step.failed", (event) => {
        const usage = event.data.tokens
        if (usage) {
          const used = usage.input + usage.output + usage.reasoning + usage.cache.read + usage.cache.write
          void mutateProgress((draft) => { draft.dailyTokens += used })
        }
        showMood("error", 2200, () => showMood("thinking", 0, undefined, true))
      }),
      context.data.on("session.execution.succeeded", (event) => {
        updateActive(event.data.sessionID, false)
        wake()
        showMood("victory", 1900, waitForInput)
      }),
      context.data.on("session.execution.failed", (event) => {
        updateActive(event.data.sessionID, false)
        wake()
        showMood("error", 2400, waitForInput)
      }),
      context.data.on("session.execution.interrupted", (event) => {
        updateActive(event.data.sessionID, false)
        waitForInput()
      }),
      context.data.on("session.idle", () => {
        if (mood() !== "victory" && mood() !== "permission" && mood() !== "error") waitForInput()
      }),
    ]

    const stopDashboard = context.ui.slot({
      append: "sidebar.content",
      render: () => <BuddyDashboard progress={progress} cpu={cpu} ram={ram} activeAgents={activeAgents} />,
    })
    const stopSlot = context.ui.slot({
      append: "sidebar.footer",
      render: ({ sessionID }) => {
        const palette = () => {
          const session = context.data.session.get(sessionID)
          const directory = session?.location.directory ?? defaultDirectory
          const agent = agentSelections()[sessionID] ?? session?.agent ?? "default"
          return frogPalette(directory, agent, projectColorPreference(directory))
        }
        return <BuddyView mood={mood} tick={tick} codingTick={codingTick} palette={palette} />
      },
    })
    context.keymap.layer(() => ({
      mode: "global",
      priority: 10,
      commands: [
        { id: "openbuddy.task.done", title: "OpenBuddy: Mark task complete (+25 XP)", group: "OpenBuddy", palette: true, slash: { name: "buddy-done" }, run: async () => {
          await awardTask(false)
          context.ui.toast.show({ message: "Task logged · +25 XP", variant: "success" })
        } },
        { id: "openbuddy.bugfix.done", title: "OpenBuddy: Log bug fixed (+75 XP)", group: "OpenBuddy", palette: true, slash: { name: "buddy-bugfix" }, run: async () => {
          await awardTask(true)
          context.ui.toast.show({ message: "Bug captured and fixed · +75 XP", variant: "success" })
        } },
      ],
      bindings: ["openbuddy.task.done", "openbuddy.bugfix.done"],
    }))
    const interval = setInterval(() => {
      setTick((value) => value + 1)
    }, 250)
    const codingInterval = setInterval(() => {
      if (mood() === "coding") setCodingTick((value) => value + 1)
    }, 150)
    const metricsInterval = setInterval(() => {
      const current = cpuSnapshot()
      const totalDelta = current.total - previousCPU.total
      const idleDelta = current.idle - previousCPU.idle
      if (totalDelta > 0) setCpu(Math.round(100 * (1 - idleDelta / totalDelta)))
      previousCPU = current
      const total = totalmem()
      setRam({ used: total - freemem(), total })
    }, 2000)

    return () => {
      clearInterval(interval)
      clearInterval(codingInterval)
      clearInterval(metricsInterval)
      clearMoodTimer()
      clearQueuedMood()
      clearIdleTimer()
      clearSleepTimer()
      stops.forEach((stop) => stop())
      stopSlot()
      stopDashboard()
    }
  },
})

function BuddyView(props: { mood: () => Mood; tick: () => number; codingTick: () => number; palette: () => FrogPalette }) {
  const animationTick = () => props.mood() === "coding" ? props.codingTick() : props.tick()
  const sprite = () => frame(props.mood(), animationTick())
  const centerLine = (line: string) => {
    const left = Math.max(0, Math.floor((SPRITE_WIDTH - Array.from(line).length) / 2))
    return `${" ".repeat(left)}${line}`.padEnd(SPRITE_WIDTH, " ")
  }
  const propLines = () => {
    const mood = props.mood()
    if (mood === "coding") return keyboardFrame(animationTick()).split("\n").map(centerLine)
    if (mood === "reading" || mood === "thinking") return bookFrame(animationTick()).split("\n").map(centerLine)
    return []
  }
  const color = (part: "body" | "eyes" | "feet") => spriteColor(part, props.palette())
  return (
    <box flexDirection="column" paddingLeft={1} paddingTop={1}>
      {spriteRows(sprite()).map((row) => (
        <box flexDirection="row">{row.map((segment) => <text fg={color(segment.part)}>{segment.text}</text>)}</box>
      ))}
      <box flexDirection="column">
        {Array.from({ length: 4 }, (_, index) => <text fg={FROG_ACCENT_COLOR}>{propLines()[index] ?? " "}</text>)}
      </box>
      <text fg={FROG_ACCENT_COLOR}>OpenBuddy frog · {props.mood()}</text>
    </box>
  )
}

function BuddyDashboard(props: {
  progress: BuddyProgress
  cpu: () => number | undefined
  ram: () => { used: number; total: number }
  activeAgents: () => number
}) {
  const profile = () => normalizeProgress(props.progress)
  const level = () => levelFor(profile().totalXP)
  const ramGB = (bytes: number) => (bytes / (1024 ** 3)).toFixed(1)
  return (
    <box flexDirection="column" paddingLeft={1} paddingTop={1}>
      <text fg="#c9d6b3">SYSTEM</text>
      <text fg="#9a9a9a">CPU {props.cpu() === undefined ? "--" : `${props.cpu()}%`} · RAM {ramGB(props.ram().used)}/{ramGB(props.ram().total)}G</text>
      <text fg="#9a9a9a">Agents active · {props.activeAgents()}</text>
      <text fg="#c9d6b3">FROG · {level().current.name} · {profile().totalXP} XP</text>
      <text fg="#9a9a9a">Next level · {level().next ? `${level().progress}% to ${level().next.name}` : "max level"}</text>
      <text fg="#9a9a9a">Today · {profile().dailyTasks} tasks · {profile().dailyBugfixes} bugs fixed</text>
      <text fg="#9a9a9a">Hunger · {formatTokens(profile().dailyTokens)}/{formatTokens(dailyTarget(profile()))} tokens</text>
      <text fg="#777777">/buddy-done · /buddy-bugfix</text>
    </box>
  )
}
